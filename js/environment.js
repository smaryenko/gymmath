/**
 * GYM MATHEMATICS — Three.js Environment
 *
 * One continuous training hall. Each article has a bay, and the chapter
 * boundaries come from the same ordered articles that drive navigation.
 * Scroll progress controls depth only.
 *
 * API: window.GymMath.Environment
 *   start(container, papers) -> boolean
 *   setProgress(t)                position along the aisle, from 0 to 1
 *   setPaused(bool)               stop rendering (reading mode)
 */
(function () {
    'use strict';

    const isMobile = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
    const BAY = 6;
    const HALL_W = 12;
    const HALL_H = 4.9;
    const EYE = 1.52;
    const S = {
        renderer: null, scene: null, camera: null, mats: null,
        distance: 0, paused: false, bays: [], lights: [], frame: 0
    };

    function webglAvailable() {
        try {
            const c = document.createElement('canvas');
            return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
        } catch (e) {
            return false;
        }
    }

    // ------------------------------------------------------------------
    // Procedural textures (no external image files needed)
    // ------------------------------------------------------------------
    function canvasTexture(size, draw) {
        const c = document.createElement('canvas');
        c.width = c.height = size;
        draw(c.getContext('2d'), size);
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = 4;
        return tex;
    }

    function addNoise(g, size, variance) {
        const img = g.getImageData(0, 0, size, size);
        const d = img.data;
        for (let i = 0; i < d.length; i += 4) {
            const n = (Math.random() - 0.5) * variance;
            d[i] += n; d[i + 1] += n; d[i + 2] += n;
        }
        g.putImageData(img, 0, 0);
    }

    function concreteTexture() {
        return canvasTexture(512, (g, s) => {
            g.fillStyle = '#76767a';
            g.fillRect(0, 0, s, s);
            addNoise(g, s, 38);
            // Layer coarse and fine patches of aggregate. Wrap the samples
            // along both axes so neighbouring concrete panels meet cleanly.
            const image = g.getImageData(0, 0, s, s);
            for (const cells of [5, 15, 50]) {
                const noise = Array.from({length:cells*cells}, () => (Math.random()-.5)*24);
                const sample = (x,y) => noise[(y%cells)*cells+x%cells];
                for (let y=0; y<s; y++) {
                    const v=y*cells/s, j=Math.floor(v), fy=v-j;
                    for (let x=0; x<s; x++) {
                        const u=x*cells/s, i=Math.floor(u), fx=u-i;
                        const top=sample(i,j)*(1-fx)+sample(i+1,j)*fx;
                        const bottom=sample(i,j+1)*(1-fx)+sample(i+1,j+1)*fx;
                        const value=top*(1-fy)+bottom*fy;
                        const k=4*(y*s+x);
                        image.data[k]+=value;
                        image.data[k+1]+=value;
                        image.data[k+2]+=value;
                    }
                }
            }
            g.putImageData(image,0,0);
            // Formwork panel joints and tie holes
            g.strokeStyle = 'rgba(0,0,0,0.35)';
            g.lineWidth = 2;
            for (let y = 0; y <= s; y += s / 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(s, y); g.stroke(); }
            g.beginPath(); g.moveTo(s / 2, 0); g.lineTo(s / 2, s); g.stroke();
            g.fillStyle = 'rgba(0,0,0,0.5)';
            for (let x = s / 8; x < s; x += s / 4) {
                for (let y = s / 8; y < s; y += s / 4) { g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill(); }
            }
        });
    }

    function rubberTexture() {
        return canvasTexture(512, (g, s) => {
            g.fillStyle = '#353538';
            g.fillRect(0, 0, s, s);
            addNoise(g, s, 30);
            g.strokeStyle = '#0b0b0c';
            g.lineWidth = 3;
            for (let p = 0; p <= s; p += s / 3) {
                g.beginPath(); g.moveTo(p, 0); g.lineTo(p, s); g.stroke();
                g.beginPath(); g.moveTo(0, p); g.lineTo(s, p); g.stroke();
            }
        });
    }

    function makeMaterials(segLen) {
        const concrete = concreteTexture();
        concrete.repeat.set(1, 1);
        const rubber = rubberTexture();
        rubber.repeat.set(HALL_W / 3, segLen / 3);
        // r128 expects linear material colours. Keep the palette here in sRGB.
        const std = (o) => {
            const material = new THREE.MeshStandardMaterial(o);
            material.color.convertSRGBToLinear();
            return material;
        };
        return {
            wall: std({ map: concrete, color: 0xb7b5b0, bumpMap: concrete, bumpScale: 0.034, roughness: 0.95 }),
            floor: std({ map: rubber, color: 0xc3c5ca, bumpMap: rubber, bumpScale: 0.014, roughness: 0.7 }),
            ceiling: std({ color: 0x121214, roughness: 1 }),
            beam: std({ color: 0x2a2c30, metalness: 0.6, roughness: 0.5 }),
            steel: std({ color: 0x8a8d93, metalness: 0.55, roughness: 0.35 }),
            darkSteel: std({ color: 0x42454a, metalness: 0.48, roughness: 0.36 }),
            rubber: std({ color: 0x222225, roughness: 0.68 }),
            plateRed: std({ color: 0x972d2b, roughness: 0.42, metalness: 0.24 }),
            pad: std({ color: 0x1b1b1e, roughness: 0.65 }),
            wood: std({ color: 0x916b48, roughness: 0.8 }),
            inlay: std({color:0x9b9b93, roughness:0.74}),
            iron: std({color:0x313236, metalness:0.32, roughness:0.42}),
            duct: std({color:0x61646a, metalness:0.55, roughness:0.52}),
            shadow: softMap(false),
            glow: softMap(true),
            lamp: new THREE.MeshBasicMaterial({ color: 0xfff2dc }),
        };
    }

    // ------------------------------------------------------------------
    // Equipment builders. Local frame: floor at y=0, front faces +z.
    // ------------------------------------------------------------------
    const M = () => S.mats;

    function mesh(geo, mat, x, y, z) {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x || 0, y || 0, z || 0);
        return m;
    }

    function box(g, material, w,h,d, x,y,z) {
        const part = mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z);
        g.add(part);
        return part;
    }

    function rod(g, material, r, length, x,y,z, axis='y',segments=12) {
        const part = mesh(new THREE.CylinderGeometry(r,r,length,segments),material,x,y,z);
        if (axis === 'x') part.rotation.z = Math.PI/2;
        if (axis === 'z') part.rotation.x = Math.PI/2;
        g.add(part);
        return part;
    }

    // Recessed casting, turned rim and steel bushing, based on the local plate reference.
    function plate() {
        const g = new THREE.Group();
        const m = M();
        function lathe(profile, material) {
            const points=profile.map(([r,y])=>new THREE.Vector2(r,y));
            g.add(mesh(new THREE.LatheGeometry(points,isMobile?28:48),material));
        }
        lathe([[.035,.023],[.035,-.026],[.216,-.026],[.225,-.019],[.225,.023],
            [.218,.031],[.194,.031],[.188,.02],[.081,.02],[.07,.03],[.035,.03],[.035,.023]],m.iron);
        lathe([[.155,.019],[.155,.023],[.147,.023],[.147,.019]],m.plateRed);
        lathe([[.025,.032],[.025,-.027],[.04,-.027],[.04,.031],[.037,.034],[.025,.032]],m.steel);
        for(let i=0;i<4;i++) {
            const t=i*Math.PI/2;
            box(g,m.iron,.054,.013,.126,Math.sin(t)*.132,.026,Math.cos(t)*.132).rotation.y=t;
        }
        return g;
    }

    function barbell(count) {
        const g = new THREE.Group(), m=M();
        rod(g,m.steel,.015,2.2,0,0,0,'x');
        for(const side of [-1,1]) {
            rod(g,m.steel,.024,.41,side*.895,0,0,'x');
            rod(g,m.darkSteel,.037,.04,side*.705,0,0,'x');
            rod(g,m.duct,.016,.32,side*.365,0,0,'x');
            for(let j=0;j<count;j++){
                const x=side*(.759+.06*j);
                if (j<count-1) rod(g,m.rubber,.224,.057,x,0,0,'x',32);
                else {
                    const p=plate();
                    p.rotation.z=-side*Math.PI/2;
                    p.position.x=x;
                    g.add(p);
                }
            }
            rod(g,m.steel,.036,.044,side*(.753+.06*count),0,0,'x');
        }
        return g;
    }

    function powerRack() {
        const g = new THREE.Group();
        const post = new THREE.BoxGeometry(0.08, 2.4, 0.08);
        const barX = new THREE.BoxGeometry(1.3, 0.08, 0.08);
        const barZ = new THREE.BoxGeometry(0.08, 0.08, 1.3);
        for (const x of [-0.6, 0.6]) {
            for (const z of [-0.6, 0.6]) g.add(mesh(post, M().plateRed, x, 1.2, z));
            g.add(mesh(barZ, M().darkSteel, x, 2.36, 0));
            g.add(mesh(barZ, M().darkSteel, x, 0.04, 0));
        }
        for (const z of [-0.6, 0.6]) g.add(mesh(barX, M().darkSteel, 0, 2.36, z));
        for(const x of [-.6,.6]){
            for(const z of [-.6,.6]) {
                box(g,M().steel,.19,.02,.22,x,.055,z);
                for(let i=0;i<17;i++) rod(g,M().rubber,.013,.006,x,.5+i*.095,z+.041,'z',8);
                for(const y of [.24,2.15,2.26])rod(g,M().steel,.019,.02,x,y,z+.046,'z',6);
            }
            box(g,M().plateRed,.065,.072,1.19,x,.87,0);
            box(g,M().rubber,.068,.015,1.1,x,.914,0);
            box(g,M().plateRed,.085,.2,.086,x,2.18,.6);
            for(const y of [.42,1.04]){
                rod(g,M().steel,.025,.32,x,y,-.78,'z');
                rod(g,M().rubber,.21,.115,x,y,-.71,'z',28);
            }
        }
        rod(g,M().steel,.019,1.22,0,2.28,.6,'x');
        // J-hooks and loaded bar
        for (const x of [-0.6, 0.6]) g.add(mesh(new THREE.BoxGeometry(0.06, 0.12, 0.12), M().steel, x, 1.32, 0.68));
        const bb = barbell(3);
        bb.position.set(0, 1.4, 0.7);
        g.add(bb);
        g.add(mesh(new THREE.BoxGeometry(2.4, 0.04, 2.4), M().rubber, 0, 0.02, 0.2));
        return g;
    }

    function bench() {
        const g = new THREE.Group();
        g.add(mesh(new THREE.BoxGeometry(0.3, 0.09, 1.2), M().pad, 0, 0.46, 0.15));
        g.add(mesh(new THREE.BoxGeometry(0.08, 0.42, 1.0), M().darkSteel, 0, 0.21, 0.15));
        for (const z of [-0.4, 0.7]) g.add(mesh(new THREE.BoxGeometry(0.55, 0.05, 0.08), M().darkSteel, 0, 0.025, z));
        for (const x of [-0.55, 0.55]) g.add(mesh(new THREE.BoxGeometry(0.07, 1.15, 0.07), M().darkSteel, x, 0.575, -0.45));
        const bb = barbell(2);
        bb.position.set(0, 1.12, -0.45);
        g.add(bb);
        for(const x of [-.55,.55]) {
            box(g,M().darkSteel,.12,.08,1.16,x,.045,-.24);
            box(g,M().plateRed,.09,.06,.15,x,1.077,-.44);
            box(g,M().steel,.074,.27,.074,x,.91,-.45);
        }
        box(g,M().darkSteel,1.1,.07,.07,0,.1,-.45);
        return g;
    }

    function dumbbellRack() {
        const g = new THREE.Group();
        const rail = new THREE.BoxGeometry(2.7, 0.05, 0.32);
        g.add(mesh(rail, M().darkSteel, 0, 0.5, 0.1));
        g.add(mesh(rail, M().darkSteel, 0, 0.85, -0.15));
        for (const x of [-1.3, 1.3]) {
            g.add(mesh(new THREE.BoxGeometry(0.06, 0.9, 0.06), M().darkSteel, x, 0.45, 0.2));
            g.add(mesh(new THREE.BoxGeometry(0.06, 0.9, 0.06), M().darkSteel, x, 0.45, -0.25));
        }
        const handle = new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8);
        for (const [y, z] of [[0.525, 0.1], [0.875, -0.15]]) {
            for (let i = 0; i < 6; i++) {
                const size = 0.055 + i * 0.008;
                const head = new THREE.CylinderGeometry(size, size, 0.1, 6);
                const db = new THREE.Group();
                const h = mesh(handle, M().steel); h.rotation.x = Math.PI / 2; db.add(h);
                for (const s of [-1, 1]) {
                    const hd = mesh(head, M().rubber, 0, 0, s * 0.13);
                    hd.rotation.x = Math.PI / 2;
                    db.add(hd);
                }
                rod(db,M().duct,size*.48,.006,0,0,.182,'z',12);
                db.position.set(-1.1 + i * 0.44, y + size, z);
                g.add(db);
            }
        }
        return g;
    }

    function platform() {
        const g = new THREE.Group();
        g.add(mesh(new THREE.BoxGeometry(1.2, 0.06, 2.4), M().wood, 0, 0.03, 0));
        for (const x of [-0.9, 0.9]) g.add(mesh(new THREE.BoxGeometry(0.6, 0.06, 2.4), M().rubber, x, 0.03, 0));
        const bb = barbell(4);
        bb.position.set(0, 0.285, 0.2);
        g.add(bb);
        return g;
    }

    function kettlebells() {
        const g = new THREE.Group();
        g.add(mesh(new THREE.BoxGeometry(2.6, 0.04, 0.6), M().rubber, 0, 0.02, 0));
        for (let i = 0; i < 6; i++) {
            const r = 0.1 + i * 0.012;
            const kb = new THREE.Group();
            kb.add(mesh(new THREE.SphereGeometry(r, 20, 14), M().darkSteel, 0, r, 0));
            kb.add(mesh(new THREE.TorusGeometry(r * 0.6, 0.016, 8, 20, Math.PI), M().darkSteel, 0, r * 1.7, 0));
            kb.position.set(-1.1 + i * 0.44, 0.04, 0);
            g.add(kb);
        }
        return g;
    }


    function softMap(glow) {
        const map=canvasTexture(128,(g,s)=>{
            const gradient=g.createRadialGradient(64,64,0,64,64,64);
            const rgb=glow?'255,237,204':'0,0,0';
            for(const [t,a] of (glow?[[0,.54],[.28,.13],[1,0]]:[[0,.96],[.5,.76],[1,0]])) {
                gradient.addColorStop(t,`rgba(${rgb},${a})`);
            }
            g.fillStyle=gradient;
            g.fillRect(0,0,s,s);
        });
        return new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,
            blending:glow?THREE.AdditiveBlending:THREE.NormalBlending});
    }

    function plane(g,mat,w,h,x,y,z,rx=0,ry=0) {
        const part=mesh(new THREE.PlaneGeometry(w,h),mat,x,y,z);
        part.rotation.set(rx,ry,0);
        g.add(part);
        return part;
    }

    // One static draw per material per prototype. All copies share the buffers.
    function batch(group) {
        group.updateMatrixWorld(true);
        const buckets=new Map();
        group.traverse(part=>{
            if(!part.isMesh) return;
            const geometry=part.geometry.clone().applyMatrix4(part.matrixWorld);
            if(!buckets.has(part.material)) buckets.set(part.material,[]);
            buckets.get(part.material).push(geometry);
        });
        const result=new THREE.Group();
        for(const [material,list] of buckets) {
            const geo=new THREE.BufferGeometry();
            const vertices=list.reduce((n,g)=>n+g.attributes.position.count,0);
            for(const name of ['position','normal','uv']) {
                const size=name==='uv'?2:3;
                const array=new Float32Array(vertices*size);
                let offset=0;
                for(const g of list){
                    array.set(g.attributes[name].array,offset);
                    offset+=g.attributes[name].array.length;
                }
                geo.setAttribute(name,new THREE.BufferAttribute(array,size));
            }
            const indices=[];
            let offset=0;
            for(const g of list){
                const index=g.index;
                const n=g.attributes.position.count;
                for(let i=0;i<(index?index.count:n);i++)indices.push(offset+(index?index.array[i]:i));
                offset+=n;
            }
            geo.setIndex(indices);
            geo.computeBoundingSphere();
            const part=mesh(geo,material);
            const solid=material.isMeshStandardMaterial;
            part.castShadow=!!solid&&!isMobile&&![M().wall,M().floor,M().ceiling].includes(material);
            part.receiveShadow=!!solid&&!isMobile;
            result.add(part);
        }
        return result;
    }

    // A six-metre structural bay, floor at y = 0, aisle running towards -Z.
    function structure() {
        const g=new THREE.Group(), m=M(), h=HALL_H;
        plane(g,m.floor,HALL_W,BAY,0,0,0,-Math.PI/2);
        plane(g,m.ceiling,HALL_W,BAY,0,h,0,Math.PI/2);
        box(g,m.beam,12,.38,.18,0,h-.23,-2.85);
        for(const y of [h-.42,h-.055]) box(g,m.darkSteel,12,.045,.36,0,y,-2.85);
        for(const side of [-1,1]) {
            const x=side*5.58;
            plane(g,m.wall,BAY,h,side*6,h/2,0,0,-side*Math.PI/2);
            box(g,m.wall,.52,h,.49,x,h/2,-2.68);
            box(g,m.beam,.57,.66,.54,x,.33,-2.68);
            box(g,m.plateRed,.58,.115,.55,x,.72,-2.68);
            box(g,m.beam,.07,.28,BAY,side*5.965,.14,0);
            box(g,m.plateRed,.035,.115,BAY,side*5.977,1.27,0);
            // Perforated wall returns and a conduit run below the beam.
            box(g,m.darkSteel,.065,.69,2.24,side*5.94,3.04,.34);
            for(let i=0;i<8;i++){
                box(g,m.duct,.085,.027,2.1,side*5.886,2.77+i*.078,.34).rotation.z=side*.28;
            }
            rod(g,m.duct,.033,BAY,side*5.91,2.31,0,'z');
            rod(g,m.darkSteel,.045,2.26,side*5.89,1.17,1.84);
            box(g,m.darkSteel,.14,.31,.22,side*5.86,1.56,1.84);
            // Supply ducts, folded flanges and an exposed sprinkler main.
            rod(g,m.duct,.26,BAY,side*3.93,4.14,0,'z',24);
            for(const z of [-2,0,2]) rod(g,m.steel,.272,.045,side*3.93,4.14,z,'z',24);
            rod(g,m.plateRed,.054,BAY,side*4.52,4.18,0,'z');
            rod(g,m.darkSteel,.065,BAY,side*.73,4.31,0,'z');
            box(g,m.duct,1.35,.04,.08,side*4.15,3.84,0);
            for(const dx of [-.54,.54])rod(g,m.steel,.012,1.04,side*4.15+dx,4.37,0);
            // Twin strip lights and soft flare around the tubes.
            const lx=side*2.35;
            box(g,m.beam,.48,.14,2.7,lx,3.89,0);
            for(const z of [-1.12,1.12])rod(g,m.duct,.012,1,lx,4.4,z);
            for(const dx of [-.1,.1])rod(g,m.lamp,.038,2.55,lx+dx,3.805,0,'z');
            plane(g,m.glow,2.6,1.45,lx,3.8,1.29);
            // Worn edge lines outside the clear walking path.
            box(g,m.inlay,.035,.004,5.94,side*1.48,.002,0);
            box(g,m.plateRed,.075,.005,1.18,side*1.56,.002,-2.36);
            for(let i=0;i<6;i++)box(g,m.inlay,.13,.004,.03,side*1.61,.002,-1.7+i*.24);
        }
        return batch(g);
    }

    function signMaterial(number,name) {
        const canvas=document.createElement('canvas');
        canvas.width=1024;
        canvas.height=128;
        const g=canvas.getContext('2d');
        g.fillStyle='#18191b';
        g.fillRect(0,0,1024,128);
        g.fillStyle='#882625';
        g.fillRect(0,0,170,128);
        g.fillStyle='#ede8db';
        g.textAlign='center';
        g.textBaseline='middle';
        g.font='bold 83px Helvetica, Arial, sans-serif';
        g.fillText(String(number).padStart(2,'0'),85,69);
        g.font='bold 62px Helvetica, Arial, sans-serif';
        g.fillText(name,593,68,775);
        const map=new THREE.CanvasTexture(canvas);
        map.encoding=THREE.sRGBEncoding;
        map.anisotropy=4;
        return new THREE.MeshBasicMaterial({map,color:0xbbbdbe});
    }

    function entrance(section,index) {
        const g=new THREE.Group(),m=M();
        for(const side of [-1,1]) {
            const x=side*2.28;
            box(g,m.beam,.22,3.75,.28,x,1.875,0);
            box(g,m.plateRed,.235,.42,.3,x,1.36,0);
            box(g,m.duct,.36,.065,.51,x,.035,0);
            for(const y of [.12,.24,2.97,3.1])rod(g,m.steel,.037,.03,x,y,.148,'z',6);
            box(g,m.darkSteel,1.12,.13,.17,side*1.92,3.24,0).rotation.z=side*.82;
        }
        box(g,m.beam,4.92,.36,.34,0,3.56,0);
        plane(g,signMaterial(index+1,section.name),3.64,.455,0,3.52,.178);
        box(g,m.lamp,1.7,.025,.1,0,3.34,.03);
        return batch(g);
    }


    function heavyBag() {
        const g=new THREE.Group(),m=M();
        box(g,m.beam,.15,4.52,.15,0,2.26,-.97);
        box(g,m.darkSteel,.16,.15,1.56,0,3.54,-.38);
        box(g,m.beam,.1,.1,1.3,0,3.17,-.49).rotation.x=-.69;
        box(g,m.steel,.37,.05,.38,0,.025,-.97);
        rod(g,m.steel,.035,.16,0,3.4,.15);
        const bag=new THREE.Group();
        bag.position.set(0,0,.15);
        g.add(bag);
        rod(bag,m.pad,.255,1.59,0,1.46,0,'y',32);
        for(const y of [.68,.73,2.18,2.25])rod(bag,m.rubber,.26,.034,0,y,0,'y',32);
        rod(bag,m.plateRed,.259,.138,0,1.94,0,'y',32);
        for(let i=0;i<4;i++){
            const t=i*Math.PI/2;
            const strap=new THREE.Group();
            strap.rotation.y=t;
            strap.add(mesh(new THREE.BoxGeometry(.046,.27,.012),m.iron,0,2.16,.258));
            rod(strap,m.steel,.012,1.08,0,2.8,.128).rotation.x=-.23;
            strap.add(mesh(new THREE.TorusGeometry(.049,.01,6,14),m.steel,0,2.31,.252));
            bag.add(strap);
        }
        return g;
    }

    function treadmill() {
        const g=new THREE.Group(),m=M();
        box(g,m.iron,.93,.16,2.02,0,.15,0);
        box(g,m.rubber,.68,.045,1.94,0,.25,0);
        box(g,m.darkSteel,.97,.22,.35,0,.31,-.85);
        for(const x of [-.42,.42]){
            box(g,m.duct,.084,.085,1.84,x,.245,.07);
            box(g,m.iron,.09,1.17,.12,x,.84,-.63).rotation.x=.26;
            rod(g,m.steel,.027,.88,x,1.1,-.12,'z');
            rod(g,m.rubber,.035,.42,x,1.1,.12,'z');
            rod(g,m.darkSteel,.06,.22,x,.07,.8,'z');
        }
        box(g,m.iron,1.02,.37,.12,0,1.4,-.48).rotation.x=-.42;
        box(g,m.rubber,.47,.23,.015,0,1.42,-.408).rotation.x=-.42;
        rod(g,m.plateRed,.043,.036,0,1.25,-.345,'z');
        return g;
    }

    function link(g,material,r,a,b) {
        const start=new THREE.Vector3(...a), delta=new THREE.Vector3(...b).sub(start);
        const mid=start.addScaledVector(delta,.5);
        rod(g,material,r,delta.length(),mid.x,mid.y,mid.z)
            .quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    }

    function crossover() {
        const g=new THREE.Group(),m=M();
        box(g,m.beam,3.54,.18,.23,0,2.52,0);
        box(g,m.plateRed,3.5,.034,.017,0,2.56,.12);
        rod(g,m.steel,.025,1.42,0,2.36,.26,'x');
        for(const s of [-1,1]){
            const x=s*1.46, rail=s*1.17;
            link(g,m.darkSteel,.04,[s*.52,2.52,0],[s*.52,2.36,.26]);
            link(g,m.rubber,.035,[s*.7,2.36,.26],[s,2.22,.26]);
            for(const z of [-.39,.12])box(g,m.beam,.76,.1,.13,x,.06,z);
            box(g,m.darkSteel,.15,.11,1.39,x,.06,.02);
            box(g,m.darkSteel,.13,2.48,.15,s*1.76,1.28,-.24);
            box(g,m.beam,.76,.14,.56,x,2.48,-.14);
            for(const dx of [-.16,.16])rod(g,m.steel,.021,2.35,x+dx,1.26,-.16);
            for(let i=0;i<15;i++){
                const y=.16+i*.063;
                box(g,m.iron,.48,.055,.29,x,y,-.16);
                rod(g,i===8?m.plateRed:m.rubber,i===8 ? .032 : .014,.064,x,y,.005,'z');
            }
            box(g,m.steel,.089,2.36,.085,rail,1.27,.14);
            for(let i=0;i<21;i++)rod(g,m.rubber,.013,.012,rail,.24+i*.1,.185,'z',8);
            const h=s===1?1.87:1.55;
            box(g,m.plateRed,.17,.29,.21,rail,h,.17);
            for(const [u,v,z] of [[x,2.35,-.16],[rail,2.35,.14],[rail,h,.31]]){
                rod(g,m.rubber,.103,.08,u,v,z,'z',24);
                rod(g,m.steel,.063,.09,u,v,z,'z',24);
                rod(g,m.beam,.024,.11,u,v,z,'z');
            }
            const hook=[s*.82,h-.33,.48];
            const path=[[x,1.05,-.16],[x,2.44,-.16],[rail,2.44,.14],[rail-s*.09,h,.31],hook];
            path.slice(1).forEach((p,i)=>link(g,m.steel,.011,path[i],p));
            rod(g,m.rubber,.037,.07,...hook);
            for(const dx of [-.116,.116])link(g,m.darkSteel,.016,hook,[hook[0]+dx,h-.54,.48]);
            rod(g,m.steel,.026,.26,hook[0],h-.54,.48,'x');
            rod(g,m.rubber,.034,.18,hook[0],h-.54,.48,'x');
        }
        return g;
    }

    function boxingRing(){
        const g=new THREE.Group(),m=M();
        box(g,m.pad,3.64,.45,3.64,0,.225,0);
        box(g,m.duct,3.64,.055,3.64,0,.47,0);
        for(const s of [-1,1]){
            for(const t of [-1,1]){
                const x=s*1.68,z=t*1.68;
                rod(g,m.beam,.079,1.96,x,.98,z);
                box(g,s===t?m.plateRed:m.pad,.22,1.21,.22,x,1.22,z);
            }
            [m.plateRed,m.inlay,m.rubber,m.plateRed].forEach((mat,i)=>{
                rod(g,mat,.029,3.36,0,.78+i*.33,s*1.68,'x');
                rod(g,mat,.029,3.36,s*1.68,.78+i*.33,0,'z');
            });
            for(const t of [-.73,.73]){
                box(g,m.pad,.044,1.04,.07,t,1.27,s*1.68);
                box(g,m.pad,.07,1.04,.044,s*1.68,1.27,t);
            }
        }
        return g;
    }

    function fanBike(){
        const g=new THREE.Group(),m=M();
        for(const x of [-.63,.63])rod(g,m.darkSteel,.052,.77,x,.065,0,'z');
        for(const [a,b] of [[[-.63,.1,0],[.63,.1,0]],[[-.61,.1,0],[.28,.86,0]],
            [[-.4,1.06,0],[-.09,.1,0]],[[.63,.1,0],[.26,.94,0]]])link(g,m.beam,.055,a,b);
        box(g,m.pad,.37,.11,.24,-.41,1.07,0);
        rod(g,m.plateRed,.12,.27,.54,.48,0,'z');
        for(const s of [-1,1]){
            const rim=mesh(new THREE.TorusGeometry(.429,.034,8,40),m.darkSteel,.54,.48,s*.13);
            g.add(rim);
            for(let i=0;i<20;i++){
                const a=i*Math.PI/10;
                link(g,m.steel,.009,[.54,.48,s*.13],[.54+.43*Math.cos(a),.48+.43*Math.sin(a),s*.13]);
                if(s===1 && i%2===0)box(g,m.iron,.31,.05,.19,.54+.25*Math.cos(a),.48+.25*Math.sin(a),0).rotation.z=a;
            }
            link(g,m.steel,.035,[.54,.48,s*.17],[.18+s*.13,1.39,s*.26]);
            rod(g,m.rubber,.039,.22,.18+s*.13,1.39,s*.31,'z');
            rod(g,m.iron,.15,.045,-.1,.37,s*.1,'z');
            box(g,m.rubber,.18,.05,.19,-.1+s*.13,.37,s*.2);
        }
        return g;
    }

    function competitionDeck(){
        const g=platform(),m=M();
        for(const s of [-1,1]){
            for(let i=0;i<6;i++){
                const p=plate();
                p.position.set(s*.94,.1+i*.086,-.84);
                g.add(p);
            }
            box(g,m.plateRed,.025,.005,2.4,s*.59,.062,0);
            for(let j=0;j<3;j++){
                const x=s*(.68+j*.21);
                rod(g,m.steel,.016,2.18,x,1.16,-1.09);
                for(const y of [.29,2.03])rod(g,m.duct,.03,.43,x,y,-1.09);
                rod(g,m.beam,.053,.31,x,.22,-1.09);
            }
        }
        return g;
    }

    function plateTree() {
        const g=new THREE.Group(),m=M();
        box(g,m.iron,.11,1.83,.11,0,.915,0);
        box(g,m.iron,1.08,.085,.12,0,.05,0);
        for(const side of [-1,1]){
            box(g,m.darkSteel,.12,.08,.91,side*.48,.04,0);
            for(const y of [.41,1.01,1.61]){
                rod(g,m.steel,.022,.47,side*.235,y,0,'x');
                for(let i=0;i<3;i++)rod(g,m.rubber,.223,.057,side*(.097+i*.06),y,0,'x',24);
                const p=plate();
                p.position.set(side*.28,y,0);
                p.rotation.z=-side*Math.PI/2;
                g.add(p);
            }
        }
        return g;
    }

    // Chapter phase selects a physical area. Pairs are seen from the aisle.
    const ZONES = [
        {name:'POWER RACKS',pairs:[[powerRack,bench],[bench,powerRack]]},
        {name:'FREE WEIGHTS',pairs:[[dumbbellRack,plateTree],[kettlebells,dumbbellRack]]},
        {name:'BOXING',pairs:[[boxingRing,heavyBag],[heavyBag,heavyBag]]},
        {name:'CONDITIONING',pairs:[[fanBike,treadmill],[treadmill,fanBike]]},
        {name:'CABLE CROSSOVERS',pairs:[[crossover,crossover]]},
        {name:'LIFTING PLATFORMS',pairs:[[competitionDeck,platform],[platform,competitionDeck]]}
    ];

    function buildHall(scene,papers) {
        S.mats=makeMaterials(BAY);
        const m=M(), shell=structure(), templates=new Map();
        const getStation=builder=>{
            if(!templates.has(builder))templates.set(builder,batch(builder()));
            return templates.get(builder).clone();
        };
        function station(bay,builder,side,x,z,turn) {
            const object=getStation(builder);
            object.userData.equipment=builder.name;
            object.position.set(side*x,0,z);
            object.rotation.y=-side*turn;
            bay.add(object);
            plane(bay,m.shadow,3.9,3.65,side*x,.009,z,-Math.PI/2);
        }

        // A short extension behind the entry and beyond the last resting point
        // keeps the camera inside a furnished room even at either endpoint.
        let local=0;
        for(let i=-1;i<=papers.length;i++){
            const phase=papers[Math.max(0,Math.min(papers.length-1,i))].phase;
            const zone=ZONES[phase], bay=shell.clone();
            const begins=i>=0&&i<papers.length&&(i===0||papers[i-1].phase!==phase);
            if(begins)local=0;
            bay.position.z=-(i*BAY+3);
            if(begins){
                const gate=entrance(zone,phase);
                gate.position.set(0,0,-2.87);
                gate.scale.y=.94;
                bay.add(gate);
                bay.userData.entrance=phase+1;
            }
            const pair=zone.pairs[local%zone.pairs.length];
            for(const side of [-1,1]){
                const builder=pair[side===-1?0:1];
                if(builder===crossover){
                    station(bay,builder,side,3.52,-.43,Math.PI/2);
                } else if(builder===boxingRing){
                    station(bay,builder,side,3.75,-.55,0);
                } else if([treadmill,heavyBag,fanBike].includes(builder)){
                    for(const z of [.48,-1.65])station(bay,builder,side,3.12,z,builder===fanBike ? .23 : 1.42);
                } else {
                    if(phase===5)station(bay,builder,side,3.22,-1.38,-.24);
                    else station(bay,builder,side,3.25,-1.05,builder===plateTree ? 1.05 : .47);
                    if(builder===plateTree)station(bay,kettlebells,side,3.19,.39,.35);
                }
            }
            if(phase===3) {
                for(let j=0;j<3;j++)box(bay,m.inlay,.054,.005,.84,0,.002,2-2*j);
            }
            if(phase===2){
                for(const side of [-1,1]){
                    for(let j=0;j<4;j++)box(bay,j===2?m.plateRed:m.pad,.15,.78,1.33,side*5.87,.45,j*1.38-1.85);
                }
            }
            scene.add(bay);
            S.bays.push(bay);
            local++;
        }
        const end=-BAY*(papers.length+1);
        const wall=new THREE.Group();
        wall.position.z=end;
        plane(wall,m.wall,12,HALL_H,0,HALL_H/2,0);
        const emblem=plate();
        emblem.scale.setScalar(5.3);
        emblem.rotation.x=Math.PI/2;
        emblem.position.set(0,2.97,.16);
        wall.add(emblem);
        const stage=getStation(platform);
        stage.position.z=1.6;
        wall.add(stage);
        scene.add(wall);
        S.bays.push(wall);

    }


    function start(container,papers) {
        if(typeof THREE==='undefined'||!webglAvailable())return false;
        S.scene=new THREE.Scene();
        S.distance=papers.length*BAY;
        S.camera=new THREE.PerspectiveCamera(60,1,.08,44);
        S.camera.position.set(0,EYE,0);
        S.camera.lookAt(0,EYE-.35,-10);
        S.scene.background=new THREE.Color(0x0c0e11);
        S.scene.fog=new THREE.Fog(0x101216,5,28);

        try {
            S.renderer=new THREE.WebGLRenderer({antialias:!isMobile,powerPreference:'high-performance'});
        } catch(e) { return false; }
        S.renderer.setPixelRatio(Math.min(window.devicePixelRatio,isMobile?1.35:1.75));
        S.renderer.outputEncoding=THREE.sRGBEncoding;
        S.renderer.toneMapping=THREE.ACESFilmicToneMapping;
        S.renderer.toneMappingExposure=.84;
        S.renderer.shadowMap.enabled=!isMobile;
        S.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
        container.appendChild(S.renderer.domElement);
        S.scene.add(new THREE.HemisphereLight(0xb7c7df,0x72685e,.42));
        const rim=new THREE.DirectionalLight(0xc9d9f6,.46);
        rim.position.set(3,3,-6);
        S.scene.add(rim);

        // A fixed budget of lamps follows the visible bays. Each light remains
        // attached to a bay until its contribution has faded completely.
        for(let i=0;i<5;i++){
            const light=new THREE.PointLight(0xffe6c6,0,10,1.5);
            S.lights.push(light);
            S.scene.add(light);
        }
        S.spot=new THREE.SpotLight(0xfff0dc,1.8,17,.98,.69,1.35);
        S.spot.castShadow=!isMobile;
        S.spot.shadow.mapSize.set(1024,1024);
        S.spot.shadow.bias=-.0002;
        S.spot.shadow.normalBias=.018;
        S.scene.add(S.spot,S.spot.target);
        S.renderer.domElement.setAttribute('aria-hidden','true');
        S.renderer.domElement.addEventListener('webglcontextlost',()=>{
            document.body.classList.add('no-webgl');
        });
        S.renderer.domElement.addEventListener('webglcontextrestored',()=>{
            document.body.classList.remove('no-webgl');
            requestFrame();
        });
        buildHall(S.scene,papers);
        window.addEventListener('resize',onResize);
        onResize();
        return true;
    }

    function onResize() {
        const camera=S.camera;
        camera.aspect=window.innerWidth/window.innerHeight;
        const portraitFov=2*Math.atan(.39/camera.aspect)*180/Math.PI;
        camera.fov=Math.min(88,Math.max(60,portraitFov));
        camera.updateProjectionMatrix();
        S.renderer.setSize(window.innerWidth,window.innerHeight);
        requestFrame();
    }

    function draw() {
        const camera=S.camera;
        const d=-camera.position.z;
        for(const bay of S.bays){
            const ahead=-bay.position.z-d;
            bay.visible=ahead>=-6 && ahead<=44;
        }
        const first=Math.floor(d/BAY)-1;
        S.lights.forEach((light,i)=>{
            const index=first+i, z=-(index+.5)*BAY;
            const depth=-z-d;
            const fade=Math.min(1,(depth+9)/5,(21-depth)/6);
            light.position.set(index%2===0?-1.8:1.8,3.59,z);
            light.color.setHex(index%3===0?0xffead1:0xd9e6ff);
            light.intensity=index>=S.bays.length-2?0:Math.max(0,fade)*1.55;
        });
        S.spot.position.set(0,4.35,-d-2);
        S.spot.target.position.set(0,0,-d-5.3);
        S.renderer.render(S.scene,camera);
    }

    function requestFrame(){
        if(!S.paused&&!S.frame) S.frame=requestAnimationFrame(()=>{
            S.frame=0;
            if(!S.paused)draw();
        });
    }

    // main.js already eases the scroll position for each scene transition.
    function setProgress(t){
        const z=-S.distance*Math.max(0,Math.min(1,t));
        if(S.camera.position.z===z)return;
        S.camera.position.z=z;
        requestFrame();
    }

    function setPaused(paused){
        S.paused=paused;
        if(!paused)requestFrame();
    }

    window.GymMath=window.GymMath||{};
    window.GymMath.Environment={start,setProgress,setPaused};
})();

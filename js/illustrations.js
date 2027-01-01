// Static diagrams. Coordinates are SVG units, numerical inputs are Gym labels
// unless stated otherwise. Each figure follows a specific section (one-based).
(function () {
    const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
    const fmt = v => typeof v === 'number' ? String(+v.toFixed(3)).replace('-', '−') : v;
    const text = (x,y,v,cls='lbl',anchor='middle') =>
        `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${fmt(v)}</text>`;
    const line = (x,y,X,Y,cls='ax') =>
        `<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" class="${cls}"/>`;
    const box = (x,y,w,h,cls='cell',r=4) =>
        `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
    const dot = (x,y,r=5,cls='mark') =>
        `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
    const path = (d,cls='curve-red') => `<path d="${d}" class="${cls}"/>`;
    const plate = (x,y,r,hot=false) => dot(x,y,r,hot?'splate-red':'plate') +
        dot(x,y,r*.76,hot?'ring-red':'ring') + dot(x,y,r*.22,'hole');
    function arrow(x,y,X,Y,cls='curve-red') {
        const angle = Math.atan2(Y-y,X-x);
        const wing = a => `${X-10*Math.cos(a)},${Y-10*Math.sin(a)}`;
        return line(x,y,X,Y,cls)+path(`M${wing(angle-.55)} L${X},${Y} ${wing(angle+.55)}`,cls);
    }

    // One barbell per equation. Show the operands under the plates.
    function rack(rows) {
        return rows.map(([a,op,b,result],i)=>{
            const y = 52+115*i;
            return box(25,y-4,212,8,'bar',2)+box(20,y-12,7,24,'collar')+box(235,y-12,7,24,'collar')+
                plate(64,y,33)+plate(198,y,33,true)+text(131,y+6,op,'symbol')+
                text(64,y+58,a)+text(198,y+58,b)+text(274,y+7,'=','symbol')+
                box(308,y-30,150,60,i?'cell-hot':'cell')+text(383,y+8,result,'symbol');
        }).join('');
    }

    function table(headers, rows, highlight) {
        const w=468/headers.length, h=184/rows.length;
        return headers.map((v,j)=>text(6+w*(j+.5),24,v,'cap')).join('')+
            rows.map((row,i)=>row.map((v,j)=>{
                const x=6+j*w, y=40+i*h;
                return box(x,y,w-4,h-4,highlight(i,j)?'cell-hot':'cell')+text(x+w/2-2,y+h/2+5,v);
            }).join('')).join('');
    }

    // Each entry denotes the same position in two coordinate systems.
    function scales(top,bottom,labels,selected) {
        const x=i=>48+384*i/(top.length-1);
        return labels.map((name,j)=>{
            const y=68+120*j;
            return text(240,y-45,name,'cap')+box(16,y-3,448,6,'bar')+
                (j?bottom:top).map((v,i)=>plate(x(i),y,16,i===selected)+text(x(i),y+40,v)).join('');
        }).join('')+arrow(x(selected),116,x(selected),161);
    }

    // Linear axes. The caller supplies real tick positions, including any
    // shifted origin, and one or more sampled curves or discrete point sets.
    function plot(xt,yt,series) {
        const scale = (ticks,start,end) => v =>
            start+(end-start)*(v-ticks[0])/(ticks[ticks.length-1]-ticks[0]);
        const X=scale(xt,72,444), Y=scale(yt,193,25);
        let svg=xt.map(t=>line(X(t),25,X(t),193,'dash')+text(X(t),224,t)).join('')+
            yt.map(t=>line(72,Y(t),444,Y(t))+text(59,Y(t)+6,t,'lbl','end')).join('');
        for (const {fn,points=[],grey=false} of series) {
            if (fn) {
                const x0=xt[0], dx=(xt[xt.length-1]-x0)/96;
                svg+=path('M'+repeat(97,i=>{
                    const x=x0+i*dx;
                    return `${X(x).toFixed(2)},${Y(fn(x)).toFixed(2)} `;
                }),grey?'curve':'curve-red');
            }
            svg+=points.map(([x,y])=>dot(X(x),Y(y),6,grey?'dot':'mark')).join('');
        }
        return svg;
    }

    function grid(cols,rows,hot) {
        const step=Math.min(410/cols,198/rows,66);
        return repeat(rows,j=>repeat(cols,i=>plate(240+(i-(cols-1)/2)*step,
            118+(j-(rows-1)/2)*step,step*.39,hot(i,j))));
    }

    window.GymIllustrations = function ({a,c,s}) {
        const figures = {};
        const label = x => x-c;
        const gymZero = String.raw`\(0_G=${-c}\)`;
        const gymOne = String.raw`\(1_G=${1-c}\)`;
        const add = (x,y) => x+y+c;
        const mul = (x,y) => label((x+c)*(y+c));
        const half = x => label((x+c)/2);
        const z=-c, one=label(1), two=label(2);
        const seq = (n,f) => Array.from({length:n},(_,i)=>f(i));
        function addFigure(id,after,title,caption,art) {
            const svg = `<svg class="gm-fig proof-art" viewBox="0 0 480 242" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">${art}</svg>`;
            (figures[id] ||= []).push({after,title,caption,svg});
        }

        // Addition, products and inverses
        addFigure(1,4,'One step on either side',
            `Move one mark from the right input to the left. The two changes cancel, so the sum stays at ${s}.`,
            rack([[a,'⊕',a,s],[a+1,'⊕',a-1,s]]));
        addFigure(2,1,'Zero on the scoreboard',
            `Before the first set the display reads ${gymZero}. One set marked 0 is worth ${c} ordinary points. Two such sets are worth ${2*c}, so the display reads ${2*c} − ${c} = ${c}.`,
            table(['Sets logged','Display','Actual total'],seq(4,n=>[n,label(n*c),n*c]),(i,j)=>i===1&&j===1));
        addFigure(3,4,'Undoing a score',
            `Each row returns to ${gymZero}. The partner that undoes 0 is ${-2*c}, while ${z} is its own partner.`,
            rack([[0,'⊕',-2*c,z],[z,'⊕',z,z]]));
        addFigure(4,3,'Two different ones',
            `The top row means ${c+1} sets of ${c+1} reps. The bottom row means ${c+1} sets of one rep each, because a single rep displays as ${gymOne}.`,
            rack([[1,'⊗',1,mul(1,1)],[1,'⊗',one,1]]));
        addFigure(5,1,'The label for two',
            `The red plates line up a count of two with its label ${two}. Each step to the right adds one to both scales.`,
            scales([0,1,2,3,4],[0,1,2,3,4].map(label),['Ordinary count','Gym label'],2));
        addFigure(5,2,'Two pairs of shoes',
            `The top row adds printed 2s. The bottom row combines two actual pairs. Decode ${label(4)} and you get four shoes.`,
            rack([[2,'⊕',2,add(2,2)],[two,'⊕',two,label(4)]]));
        addFigure(6,3,'Why division stops here',
            `Which q makes 0 ⊗ q equal 0? Only ${gymOne} works. Now look at the last column. Multiplying by ${z} always gives ${z}, so the result cannot tell you which q you started with.`,
            table(['Try q',`0 ⊗ q`,`${fmt(z)} ⊗ q`],[z,one,0].map(q=>[q,mul(0,q),mul(z,q)]),(i,j)=>j===2));
        addFigure(7,3,'Two roots, one square',
            `The two inputs sit three marks on opposite sides of ${z}. Both square to the label of nine, ${label(9)}.`,
            rack([label(-3),label(3)].map(x=>[x,'⊗',x,mul(x,x)])));

        const d=c===20?3:2;
        const teams=(c+1)/d;
        addFigure(8,2,'Can everyone join a team?',
            `The label 1 stands for ${c+1} riders. Each column holds ${d}. Remove the red rider to get the class labelled 0, with ${d-1} riders left in the last column.`,
            grid(teams,d,(i,j)=>i===teams-1&&j===d-1));
        addFigure(8,3,'Which groups divide evenly?',
            `The red cells mark complete groups of ${d}. The remainder repeats every ${d} steps, starting at ${gymZero}.`,
            table(['Gym label','Riders','Remainder'],seq(5,i=>[i-2,c+i-2,(c+i-2)%d]),(i,j)=>j===2&&(c+i-2)%d===0));

        // Counting and geometry
        addFigure(25,1,'Counting from the empty room',
            `Start with ${gymZero}. The first counted locker has label ${gymOne}. Each addition of the Gym one advances a single mark.`,
            scales([0,1,2,3,4],[0,1,2,3,4].map(label),['Lockers counted','Gym label'],1));
        addFigure(25,3,'Find locker −7',
            `Read across the middle row. Locker −7 is ${c-7} steps from the empty count, placing it among the Gym naturals.`,
            table(['Locker label','Door number'],[-9,-8,-7,-6,-5].map(x=>[x,x+c]),i=>i===2));
        addFigure(26,3,'Order survives a lift',
            `Add the same Gym number 0 to both scores. Both move ${c} marks to the right. Their separation remains ten marks.`,
            rack([[z,'⊕',0,0],[z+10,'⊕',0,10]]));
        addFigure(27,2,'Fold at the Gym origin',
            `Input labels run across the bottom. The vertical scale gives the Gym magnitude. The bottom of the V is (${z}, ${z}).`,
            plot([-20,-10,0,10,20].map(label),[0,10,20].map(label),
                [{fn:x=>label(Math.abs(x+c)),points:[-10,10].map(v=>[label(v),label(10)])}]));
        addFigure(27,4,'Same distance, opposite sides',
            `Both outer labels lie ten marks from ${z}. Their common absolute value is ${label(10)}, the Gym label of ten.`,
            table(['Location','Steps walked','Distance label'],[-10,0,10].map(x=>[label(x),Math.abs(x),label(Math.abs(x))]),(i,j)=>i!==1&&j===2));

        addFigure(29,2,'Split the score',
            `Each half represents ${a+c} ordinary units. Joining the halves with ⊕ recovers the opening score of ${s}.`,
            text(240,26,'Full score','cap')+box(30,42,420,48)+text(240,73,s)+
            arrow(215,99,136,137)+arrow(265,99,344,137)+
            box(30,146,205,50,'cell-hot')+box(245,146,205,50,'cell-hot')+
            text(132,178,a)+text(348,178,a)+text(240,228,`${a} ⊕ ${a} = ${s}`));
        addFigure(29,4,'From zero to a full set',
            `The horizontal scale is the percentage of ${s}. The vertical scale shows the resulting Gym label. At 0% the display reads ${gymZero}.`,
            plot([0,25,50,75,100],[z,a,s],[{fn:x=>label(x*(s+c)/100),points:[[50,a]]}]));

        addFigure(9,3,'Which line contains the origin?',
            `Both lines pass through (0, 0). Only the diagonal y = x also passes through (${z}, ${z}), the zero vector required for a subspace.`,
            plot([z,0,c],[z,0,c],[{fn:()=>0,grey:true},{fn:x=>x,points:[[z,z],[0,0]]}]));
        addFigure(10,1,'Stretch along one direction',
            `From the Gym origin, the grey vector travels two across and one up. Multiplication by the Gym two, ${two}, doubles both displacements.`,
            repeat(5,i=>line(70+78*i,34,70+78*i,190,'dash'))+repeat(3,i=>line(70,34+78*i,382,34+78*i))+
            arrow(70,190,382,34)+arrow(70,190,226,112,'curve')+dot(70,190)+
            text(70,222,`(${fmt(z)}, ${fmt(z)})`)+text(224,149,`(${fmt(two)}, ${fmt(one)})`)+
            text(381,21,`(${fmt(label(4))}, ${fmt(two)})`));
        addFigure(10,3,'Which stretch leaves a vector fixed?',
            `Start two steps to the right of Gym zero, at ${two}. Scale by 0, 1 or 2 to finish zero, two or four steps from the start line. The middle row leaves you in place.`,
            table(['Gym factor','Scale by','New x label'],[0,1,2].map(n=>[label(n),n,mul(label(n),two)]),i=>i===1));
        addFigure(11,3,'Three lengths from one corner',
            `The straight route measures ${fmt(label(Math.SQRT2*(a+c)))} on the Gym scale. Both routes start at ${z}. The broken route reaches ${s} in two equal legs.`,
            ['First leg','Diagonal','Both legs'].map((name,i)=>{
                const v=[a+c,Math.SQRT2*(a+c),s+c][i], y=48+i*73, end=137+252*v/(s+c);
                return text(112,y+7,name,'lbl','end')+line(137,y,389,y,'dash')+
                    box(137,y-4,end-137,8,'bar')+plate(end,y,13,i===1)+text(end+21,y+6,label(v),'lbl','start');
            }).join('')+text(137,231,z,'cap'));
        addFigure(12,3,'Decode a circle',
            `On the ordinary scale, 2π ÷ 2 gives π. On the Gym scale, use ⊘ to divide the perimeter label by the diameter label. The answer π − ${c} is above Gym zero.`,
            table(['Measure','Ordinary','Gym label'],[['Radius',1,one],['Diameter',2,two],['Perimeter','2π',`2π − ${c}`],['Ratio','π',`π − ${c}`]],i=>i===3));


        // Probability and strategy
        addFigure(16,3,'Two disjoint outcomes',
            `Heads and tails each carry the label ${fmt(label(.5))}. Adding them with ⊕ gives certainty, ${gymOne}. The lower row checks the same rule with the impossible event.`,
            rack([[label(.5),'⊕',label(.5),one],[one,'⊕',z,one]]));
        const match=n=>{
            let miss=1;
            for(let k=1;k<n;k++) miss*=(365-k)/365;
            return 100*(1-miss);
        };
        addFigure(17,1,'When does a match become likely?',
            `Attendance labels run along the bottom. The vertical scale gives the chance of a shared birthday in percent. At label ${label(23)}, the chance first exceeds 50% (assuming independent, uniform birthdays).`,
            plot([0,12,23,35,46].map(label),[0,25,50,75,100],
                [{grey:true,fn:()=>50},{points:seq(47,n=>[label(n),match(n)])}]));
        addFigure(22,3,'The three prize locations',
            `You picked locker 1. Each of the first three rows is one possible prize location. Combine those rows with ⊕ to get the bottom row. Their ordinary average is ${c} points per game either way.`,
            table(['Prize locker','Stay','Switch'],[[1,s,z],[2,z,a],[3,z,a],['Total (⊕)',s,s]],(i,j)=>i===3&&j>0));
        addFigure(23,2,'A bet that balances',
            `The horizontal axis is player A’s label. The vertical axis is B’s. Each pair adds to ${gymZero} with ⊕, including the red example where A wins five marks.`,
            plot([-10,-5,0,5,10].map(label),[-10,0,10].map(label),
                [{fn:x=>-x-2*c,grey:true},{points:[[label(5),label(-5)]]}]));
        addFigure(23,3,'Two bets, same advantage',
            `Each payout is equally likely. Bet A averages (0 + 4) ÷ 2 = 2. Bet B averages (2 + 6) ÷ 2 = 4. Subtract ${c} from each average to fill the display column. B still leads by two.`,
            table(['Bet','Payouts','Average','Display'],[['A','0 or 4',2,label(2)],['B','2 or 6',4,label(4)]],i=>i===1));
        addFigure(18,4,'Convert the costs first',
            `Now treat the signs as ordinary distances. Route B covers 1 + 1 = 2, so the display reads 2 − ${c} = ${two}. Route C displays ${gymZero}, so it wins. Here we convert the distances before adding.`,
            table(['Route','Signs','Distance','Display'],[['A',c+5,c+5,5],['B','1 + 1',2,two],['C','0 + 0 + 0',0,z]],i=>i===2));

        // Limits and change
        addFigure(13,3,'Two approaches to one jump',
            `As the inputs approach ${z}, the two outputs stay two marks apart. The actual value at ${z} is ${z}, between them.`,
            table(['Input','Sign label'],[-1,-.01,0,.01,1].map(x=>[label(x),label(Math.sign(x))]),i=>i===2));
        addFigure(28,1,'Half the remaining distance',
            `Each row shows the full course. Grey marks earlier strides, red marks the latest one. The third stride reads ${fmt(half(half(a)))} even though the runner advances ${(s+c)/8} marks.`,
            repeat(3,i=>{
                const width=298/2**(i+1),y=50+68*i;
                return text(14,y+6,`${i+1}`,'cap','start')+box(46,y-10,298,20)+
                    box(46,y-10,298-2*width,20,'bar')+box(344-2*width,y-10,width,20,'splate-red')+
                    text(413,y+6,label((s+c)/2**(i+1)));
            })+text(413,18,'Stride','cap')+text(46,224,z)+text(344,224,s));
        addFigure(14,2,'A smaller step, a closer slope',
            `At input 0 the difference quotient for the Gym square is ${2*c} + h. Shrinking the step h toward zero brings the slope estimate toward ${2*c}.`,
            table(['Step h','Slope estimate'],[2,1,.1,.01].map(h=>[h,2*c+h]),i=>i===3));
        addFigure(14,3,'Slope of the Gym square',
            `Horizontal values are input labels. Vertical values are ordinary slopes. A flat tangent occurs at ${z}, and the slope reaches ${2*c} at the printed 0.`,
            plot([-2*c,z,0],[-2*c,0,2*c],[{fn:x=>2*(x+c),points:[[z,0],[0,2*c]]}]));
        addFigure(19,2,'The lowest possible score',
            `The red point is the unique minimum of x ⊗ x. The bottom axis gives x and the vertical axis gives its Gym square. Moving either way increases the score.`,
            plot([-4,-2,0,2,4].map(label),[0,4,9,16].map(label),[{fn:x=>mul(x,x),points:[[z,z]]}]));
        addFigure(19,3,'What if the minimum is out of reach?',
            `Allow only these four inputs. The unconstrained minimum at ${z} is excluded. The smallest allowed input, ${one}, now wins.`,
            table(['Input x','x ⊗ x'],[1,2,3,4].map(n=>[label(n),label(n*n)]),i=>i===0));
        addFigure(15,3,'Compounding over two intervals',
            `Join two intervals of one ordinary mark with ⊕. The corresponding growth factors combine with ⊗. The result is the label of e² in both cases.`,
            table(['Interval','Gym input','Growth label'],[['First',one,`e − ${c}`],['Second',one,`e − ${c}`],['Combined',two,`e² − ${c}`]],i=>i===2));
        addFigure(20,2,'Two roots of the Gym minus one',
            `The horizontal coordinate is the real part of a complex label. The two red points have real part ${z} and imaginary parts +1 and −1. Both square to ${z-1}.`,
            line(60,121,420,121,'edge')+line(240,15,240,226,'ax')+dot(240,121,77,'ring')+
            dot(240,44,7)+dot(240,198,7)+dot(240,121,5,'dot')+
            text(260,50,`${fmt(z)} + i`,'lbl','start')+text(260,204,`${fmt(z)} − i`,'lbl','start')+
            text(240,146,z)+text(60,109,'Real','cap'));
        addFigure(20,3,'Two quarter turns',
            `Each arrow represents multiplication by i on decoded values. Gym one (${gymOne}) starts on the right, and after two turns it reaches the Gym minus one on the left.`,
            dot(240,125,86,'ring')+line(117,125,363,125)+line(240,28,240,219)+
            path('M326 125 A86 86 0 0 0 240 39 M240 39 A86 86 0 0 0 154 125')+
            path('M264 31l-12 8 10 10 M147 96l7 13 11 -9')+
            dot(326,125,7)+dot(240,39,7)+dot(154,125,7)+text(355,133,one,'lbl','start')+
            text(125,133,z-1,'lbl','end')+text(240,19,`${fmt(z)} + i`)+text(240,149,z));
        addFigure(21,1,'Eight constant samples',
            `The bottom axis counts samples. The grey series shows a zero signal, labelled ${gymZero}. The red series decodes a display stuck at 0. Its eight values sum to ${8*c} at zero frequency.`,
            plot([1,2,3,4,5,6,7,8],[0,c/2,c],
                [{grey:true,points:seq(8,i=>[i+1,0])},{points:seq(8,i=>[i+1,c])}]));
        addFigure(24,1,'A full row doubles up',
            `Follow the arrows between locker labels. The first four members land at positions 2, 4, 6 and 8. The red doors between them are available for the queue.`,
            text(16,19,'Before','cap','start')+text(10,152,'After','cap','start')+
            repeat(4,i=>arrow(66+116*i,86,95+116*i,160,'curve'))+
            repeat(4,i=>box(42+116*i,30,48,53)+text(66+116*i,64,label(i+1)))+
            repeat(8,i=>box(13+58*i,165,48,56,i%2?'cell':'cell-hot')+text(37+58*i,200,label(i+1))));
        addFigure(24,3,'Is locker zero free?',
            `The row counts from position 1. After doubling positions, only even positions are occupied. Locker 0 is ${c%2?'free':'taken'} in this edition.`,
            table(['Locker','Position','After move'],[-2,-1,0,1,2].map(x=>[x,x+c,(x+c)%2?'Free':'Taken']),i=>i===2));


        // Logic, primes and powers
        addFigure(30,2,'One input, two demands',
            `The established rule and the temporary demand assign different outputs to the very same expression. They cannot both define one operation.`,
            box(156,8,168,50)+text(240,41,'0 ⊕ 0','symbol')+
            arrow(218,64,114,132,'curve')+arrow(262,64,366,132)+
            text(72,91,'Established','cap')+text(408,91,'Proposed','cap')+
            box(43,142,146,69)+box(291,142,146,69,'cell-hot')+
            text(116,185,c,'symbol')+text(365,185,0,'symbol')+text(240,185,'≠','symbol'));
        addFigure(31,1,'Test two supposed identities',
            'Apply one operation to the pair. If f leaves the left input alone and e leaves the right input alone, the two answers must coincide.',
            box(157,9,166,50)+text(240,42,'e ∘ f','symbol')+
            arrow(160,63,105,107,'curve')+arrow(320,63,375,107,'curve')+
            text(84,39,'f on right','cap')+text(396,39,'e on left','cap')+
            plate(90,144,31)+plate(390,144,31,true)+text(90,151,'e')+text(390,151,'f')+
            arrow(128,154,200,189)+arrow(352,154,280,189)+text(240,211,'e = f','symbol'));
        addFigure(31,2,'Two valid identities',
            `Hold the input at ${a} and change the operation. Ordinary addition needs 0 to leave it untouched. Gym addition needs ${z}.`,
            rack([[a,'+',0,a],[a,'⊕',z,a]]));
        addFigure(32,1,'What leaves a score alone?',
            `The upper row uses the true Gym identity, ${gymZero}. The lower row uses the printed 0 instead. The coach treats these two different inputs as interchangeable.`,
            rack([[0,'⊕',z,0],[0,'⊕',0,c]]));
        addFigure(32,2,'Five groups disappear',
            `Each column replaces ${c} with 0 using the coach’s false equality. These are ordinary sums of marks. The two rows should differ by ${s}.`,
            text(14,22,'Actual lead','cap','start')+text(14,165,'Coach’s claim','cap','start')+
            repeat(5,i=>{
                const x=42+i*72;
                return box(x-29,36,58,48)+text(x,67,c)+arrow(x,92,x,137)+
                    box(x-29,177,58,48,'cell-hot')+text(x,209,0);
            })+text(413,68,`= ${s}`,'symbol')+text(413,209,'= 0','symbol'));

        const prime = n => {
            if(n<2) return false;
            for(let k=2;k*k<=n;k++) if(n%k===0) return false;
            return true;
        };
        addFigure(33,3,'Sieve the printed labels',
            `Each plate shows a Gym label, with its ordinary value underneath. Red rings mark ordinary primes. For example, the label ${c===20?9:8} decodes to ${c===20?29:53}.`,
            repeat(10,i=>{
                const x=48+96*(i%5),y=i<5?50:169;
                return plate(x,y,35,prime(i+c))+text(x,y+7,i)+text(x,y+59,i+c,'cap');
            }));
        addFigure(34,3,'Check the remainders',
            `The Gym product plus ${gymOne} gives the label ${label(31)}. Decode it to 31 and divide by each original prime. Each row has one red plate left over.`,
            [2,3,5].map((p,i)=>{
                const y=45+i*76;
                return text(14,y+6,`÷ ${p}`,'lbl','start')+
                    repeat(30/p,g=>box(66+12.6*p*g,y-17,12.6*p-2,34,'cell',3))+
                    repeat(31,k=>dot(71+12.6*k,y,4.6,k===30?'mark':'dot'));
            }).join(''));
        addFigure(35,3,'Twin primes keep their gap',
            `The top row shows ordinary values. The bottom shows Gym labels. The red pairs differ by two, even though adding the Gym two means adding ${two} with ⊕.`,
            [0,1].map(j=>text(240,21+j*119,j?'Gym labels':'Ordinary values','cap')+
                line(42,65+j*119,438,65+j*119,'edge')+
                repeat(9,i=>plate(42+49.5*i,65+j*119,15,prime(11+i))+
                    text(42+49.5*i,107+j*119,11+i-j*c))).join(''));
        // Unpack a 5 × 5 × 5 cube into five layers. Fill them with the 91 blocks.
        addFigure(36,2,'Can 91 blocks fill a cube that holds 125?',
            `Each layer holds 25 blocks. The two smaller cubes fill three layers and 16 spots in the fourth. The red gaps show the 34 missing blocks. Both Gym scores subtract ${c}, so the gap stays 34.`,
            text(240,22,'3³ + 4³ = 27 + 64 = 91 blocks','lbl')+
            text(240,51,'5³ = 5 layers of 25 = 125 blocks','lbl')+
            repeat(125,i=>{
                const x=12+94*Math.floor(i/25)+16*(i%5);
                const y=70+16*(Math.floor(i/5)%5);
                return box(x,y,13,13,i<91?'dot':'cell-hot',2);
            })+
            text(240,176,'91 filled     ·     34 missing','cap')+
            text(122,207,'Gym score','cap')+text(358,207,'Gym target','cap')+
            text(122,233,`91 − ${c} = ${label(91)}`)+text(358,233,`125 − ${c} = ${label(125)}`));

        // Complex numbers, infinite sums and the two editions
        addFigure(37,3,'Bring the half turn home',
            `In the top row the ordinary values cancel. The second row combines the same values using Gym labels. This is the last step of Euler’s identity.`,
            rack([[-1,'+',1,0],[label(-1),'⊕',one,z]]));
        addFigure(38,2,'Inside the set or outside?',
            `Start at ordinary 0. Square the current value, then subtract 1 or add 2. Subtracting 1 cycles between 0 and −1. Adding 2 gives 2, 6, 38 and 1446. The table shows each result minus ${c}.`,
            table(['Step','Subtract 1','Add 2'],
                seq(5,i=>[i,label(i%2?-1:0),label([0,2,6,38,1446][i])]),(i,j)=>j===1&&i%2===0));
        const tail = exponent => {
            let sum=0;
            for(let n=2;n<=200;n++) sum+=n**(-exponent);
            return sum;
        };
        addFigure(39,3,'Zoom in on the gap above one',
            `At input 0, call the tiny gap above ${one} 100%. At input 1 about 50% remains. At input 2 about 25% remains. The graph tracks the gap, while the actual score stays just above ${one}.`,
            plot([0,1,2,3,4],[0,25,50,75,100],
                [{fn:x=>100*tail(x+c)/tail(c),points:seq(5,x=>[x,100*tail(x+c)/tail(c)])}]));
        addFigure(40,3,'Shift the strip, keep its width',
            `The two vertical boundaries are one mark apart on both scales. The conjectured line at ½ maps to ${fmt(label(.5))}. Only the real coordinate changes.`,
            box(76,41,328,158,'zone',0)+line(76,41,76,199,'edge')+line(404,41,404,199,'edge')+
            line(240,41,240,199,'cross')+line(40,66,440,66)+line(40,174,440,174)+
            text(240,26,'Ordinary real part','cap')+text(240,233,'Gym real part','cap')+
            [0,.5,1].map((v,i)=>dot(76+164*i,66,5,i===1?'mark':'dot')+dot(76+164*i,174,5,i===1?'mark':'dot')+
                text(76+164*i,94,v)+text(76+164*i,159,label(v))).join(''));
        addFigure(41,1,'The partial sums still climb',
            `The bottom axis counts terms. Adding the first n positive Gym naturals yields the triangular number n(n + 1)/2 minus ${c}. Even when the early labels are negative, each new term raises the total.`,
            plot([0,3,6,9,12],[0,26,52,78].map(label),
                [{points:seq(13,n=>[n,label(n*(n+1)/2)])}]));
        addFigure(42,2,'One answer across both gyms',
            `Multiply sets by reps per set. Use × for the top row and ⊗ for the two Gym rows. Read the results back as reps. Metric gives 22 + 20 = 42. Imperial gives −3 + 45 = 42.`,
            table(['Scale','Sets','Reps/set','Total'],[['Ordinary',6,7,42],['Metric',-14,-13,22],['Imperial',-39,-38,-3]],(i,j)=>i>0&&j===3));
        return figures;
    };
})();


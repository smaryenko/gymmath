/**
 * GYM MATHEMATICS — Main Application
 *
 * Builds one continuous journey: every paper is split into scenes (sections).
 *
 * Load order: paper-data.js, derivations.js, illustrations.js, stories.js, papers.js, environment.js, main.js.
 */
(function () {
    'use strict';

    const { Papers, Environment } = window.GymMath;

    // Turn slightly toward the equipment on the open side of a reading card.
    const MODE_KEY = 'gymmath-mode';

    const state = {
        papers: [],     // index entries + parsed content
        scenes: [],     // { el, t0, t1, paperIndex }
        current: -1,    // paper index in view
        webgl: false,
        ticking: false,
    };

    const $ = (id) => document.getElementById(id);
    const el = {
        canvas: $('canvas-container'),
        papers: $('papers'),
        current: $('current-paper'),
        progress: $('progress-bar'),
        menuToggle: $('menu-toggle'),
        nav: $('main-nav'),
        modeBtn: $('mode-btn'),
        archiveBtn: $('archive-btn'),
        archiveDialog: $('archive-dialog'),
        archiveSearch: $('archive-search'),
        archiveList: $('archive-list'),
        archiveCount: $('archive-count'),
        aboutBtn: $('about-btn'),
        aboutDialog: $('about-dialog'),
        aboutBody: $('about-body'),
        heroAxiom: $('hero-axiom'),
    };

    const PHASE_NAMES = {
        0: 'I · The rules',
        1: 'II · Numbers and shapes',
        2: 'III · Chance and strategy',
        3: 'IV · Change and infinity',
        4: 'V · Proof and paradox',
        5: 'VI · Beyond the familiar',
    };

    function escapeHtml(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // ------------------------------------------------------------------
    // Build the journey DOM
    // ------------------------------------------------------------------
    function buildPaper(p, i) {
        const N = state.papers.length;
        const article = document.createElement('article');
        article.className = 'paper';
        article.id = p.id;
        article.dataset.index = i;
        article.setAttribute('aria-labelledby', `${p.id}-title`);

        const phaseLabel = p.originalOpening
            ? `Phase I — Foundations · ${p.status}`
            : PHASE_NAMES[p.phase] || `Phase ${p.phase}`;
        const keywords = p.originalOpening
            ? `<ul class="keywords" aria-label="Keywords">${p.parsed.keywords.map(k => `<li>${escapeHtml(k)}</li>`).join('')}</ul>`
            : '';

        let html = `
            <header class="scene scene-opening">
                <div class="card">
                    <p class="paper-number">${escapeHtml(p.id)} <span>· ${escapeHtml(phaseLabel)}</span></p>
                    <h2 id="${p.id}-title">${escapeHtml(p.title)}</h2>
                    ${p.parsed.abstract ? `<div class="abstract">${p.originalOpening ? '<h3>Abstract</h3>' : ''}${Papers.markdownToHtml(p.parsed.abstract)}</div>` : ''}
                    ${keywords}
                </div>
            </header>`;

        // 1. Split long sections; 2. merge consecutive short pieces into one card while they
        // fit the budget; 3. place the figure right after the section that develops the paradox.
        // Numbered references: every other paper mentioned in this one gets a number, in order of
        // first mention. Mentions in the text become [n] links; "Related publications" lists them.
        const known = new Set(state.papers.map((q) => q.id));
        const refs = [];
        for (const m of (p.markdown || '').matchAll(/GM-\d{3}/g)) {
            if (m[0] !== p.id && known.has(m[0]) && !refs.includes(m[0])) refs.push(m[0]);
        }
        const cite = (id) => `<a href="#${id}" data-paper="${id}" class="cite" title="${escapeHtml(id)}">[${refs.indexOf(id) + 1}]</a>`;
        const linkRefs = (h) => h
            .replace(/(?<!REFITEM:)GM-\d{3}/g, (id) => (refs.includes(id) ? cite(id) : id))
            .replace(/REFITEM:(GM-\d{3})/g, (_, id) => {
                const q = state.papers.find((x) => x.id === id);
                return `${cite(id)} ${id} — ${escapeHtml(q ? q.title : '')}`;
            });

        const pieces = [];
        p.parsed.sections.forEach((s, sectionIndex) => {
            const heading = Papers.renderInline(s.heading.replace(/^\d+(\.\d+)*\.?\s+/, ''));
            const md = /related publications/i.test(s.heading) && refs.length
                ? refs.map((id) => `- REFITEM:${id}`).join('\n')
                : s.markdown;
            const chunks = chunkMarkdown(md);
            chunks.forEach((chunk, c) => pieces.push({
                label: s.heading, cost: blockCost(chunk) + 60,
                html: `<h3>${heading}${c > 0 ? ' <span class="cont">continued</span>' : ''}</h3>${linkRefs(Papers.markdownToHtml(chunk))}${c === chunks.length - 1 ? p.charts?.[sectionIndex] || '' : ''}`,
                illustration: c === chunks.length - 1
                    ? p.illustrations.find(f => f.after === sectionIndex + 1) : null,
                figureAfter: Boolean(p.figure) && /^3\.|main development|^Try it$/i.test(s.heading) && c === chunks.length - 1,
            }));
        });
        if (p.figure && !pieces.some((x) => x.figureAfter) && pieces.length) pieces[Math.min(2, pieces.length - 1)].figureAfter = true;

        const cards = [];
        let cur = null;
        for (const piece of pieces) {
            if (!p.charts && cur && cur.cost + piece.cost <= CHUNK_BUDGET && !cur.closed) {
                cur.html += piece.html; cur.cost += piece.cost; cur.labels.push(piece.label);
            } else {
                cur = { html: piece.html, cost: piece.cost, labels: [piece.label] };
                cards.push(cur);
            }
            if (p.demo && piece === pieces[0]) {
                cur.html += p.demo;
                cur.closed = true;
            }
            if (piece.figureAfter || piece.illustration) {
                cur.closed = true;
                if (piece.figureAfter) cards.push({figure:p.figure});
                if (piece.illustration) cards.push({figure:piece.illustration});
                cur = null;
            }
        }

        // Positions follow one fixed cycle after the centred opening: left, centre, right, ...
        // The figure takes its turn in the cycle like any other card; the poster is always centred.
        const SIDES = ['left', 'center', 'right', 'center'];
        cards.forEach((card, k) => {
            const side = SIDES[k % SIDES.length];
            if (card.figure) {
                const {title,svg,caption} = card.figure;
                html += `
            <section class="scene scene-figure scene-${side}" aria-label="${escapeHtml(p.id)} ${escapeHtml(title || 'figure')}">
                <figure class="card figure-card">
                    ${title ? `<h3>${escapeHtml(title)}</h3>` : ''}
                    ${svg}
                    <figcaption>${Papers.renderInline(caption)}</figcaption>
                </figure>
            </section>`;
                return;
            }
            html += `
            <section class="scene scene-${side}" aria-label="${escapeHtml([...new Set(card.labels)].join(' · '))}">
                <div class="card">${card.html}</div>
            </section>`;
        });

        if (p.poster) {
            const formula = window.katex
                ? katex.renderToString(p.poster.formula, { displayMode: true, throwOnError: false })
                : escapeHtml(p.poster.formula);
            html += `
            <section class="scene scene-poster" aria-label="${escapeHtml(p.id)} poster">
                <figure class="poster">
                    <span class="poster-tape poster-tape-l" aria-hidden="true"></span>
                    <span class="poster-tape poster-tape-r" aria-hidden="true"></span>
                    <p class="poster-id">${escapeHtml(p.id)}</p>
                    <div class="poster-formula">${formula}</div>
                    <figcaption class="poster-slogan">${escapeHtml(p.poster.slogan).replace(/\.\s+(?=\S)/g, '.<br>')}</figcaption>
                    <p class="poster-foot" aria-hidden="true">GYM MATHEMATICS · NO EXCUSES · NO AXIOMS SKIPPED</p>
                </figure>
            </section>`;
        }

        article.innerHTML = html;

        // Assign route slices. routeStart (0..1) from paper-index.json places the paper;
        // it is scaled so the last paper still has room to move.
        const base = (p.routeStart != null ? p.routeStart : i / (N - 1)) * (N - 1) / N;
        const span = 1 / N;
        const scenes = article.querySelectorAll('.scene');
        scenes.forEach((sceneEl, k) => {
            state.scenes.push({
                el: sceneEl,
                t0: base + span * (k / scenes.length),
                t1: base + span * ((k + 1) / scenes.length),
                paperIndex: i,
            });
        });
        return article;
    }

    /**
     * Split a section into card-sized chunks at paragraph boundaries, so a card never needs to
     * scroll. A paragraph block (text, display math, list) is never split internally.
     * Display math counts extra because it is tall.
     */
    const CHUNK_BUDGET = window.matchMedia('(max-width: 768px)').matches ? 520 : 900;
    /** Rough height of a Markdown block in "characters"; display math counts extra. */
    function blockCost(b) {
        return b.replace(/\\\[[\s\S]*?\\\]/g, (m) => 'x'.repeat(120 + m.length / 3)).length;
    }

    function chunkMarkdown(md) {
        const blocks = md.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
        const cost = blockCost;
        const chunks = [];
        let cur = [], used = 0;
        for (const b of blocks) {
            const c = cost(b);
            if (cur.length && used + c > CHUNK_BUDGET) { chunks.push(cur.join('\n\n')); cur = []; used = 0; }
            cur.push(b);
            used += c;
        }
        if (cur.length) chunks.push(cur.join('\n\n'));
        return chunks.length ? chunks : [md];
    }

    /**
     * Size each poster formula so its full width fits inside the poster:
     * start at the preferred size and scale down proportionally if it overflows.
     */
    const POSTER_FORMULA_MAX = 2.6; // rem
    function fitPosterFormulas() {
        document.querySelectorAll('.poster-formula').forEach((box) => {
            const katexEl = box.querySelector('.katex');
            if (!katexEl) return;
            box.style.setProperty('--poster-formula-size', `${POSTER_FORMULA_MAX}rem`);
            const available = box.clientWidth;
            const needed = katexEl.scrollWidth;
            if (available > 0 && needed > available) {
                const size = Math.max(0.9, POSTER_FORMULA_MAX * (available / needed) * 0.96);
                box.style.setProperty('--poster-formula-size', `${size}rem`);
            }
        });
    }

    /**
     * Shrink display formulas in paper cards that are wider than their card, so nothing
     * scrolls sideways on narrow screens. Formulas that fit keep their normal size.
     */
    const MIN_MATH_SCALE = 0.55;
    function fitDisplayMath() {
        document.querySelectorAll('.card .katex-display').forEach((box) => {
            box.style.fontSize = '';
            const available = box.clientWidth;
            const needed = box.scrollWidth;
            if (available > 0 && needed > available) {
                const scale = Math.max(MIN_MATH_SCALE, (available / needed) * 0.92);
                box.style.fontSize = `${(scale * 100).toFixed(1)}%`;
            }
        });
    }

    function fitAll() {
        fitPosterFormulas();
        fitDisplayMath();
        if (!state.ready) return;
        measureScenes();
        render(true);
    }

    function wrapInner(sceneEl) {
        const existing = sceneEl.querySelector(':scope > .scene-inner');
        if (existing) return existing;
        const inner = document.createElement('div');
        inner.className = 'scene-inner';
        while (sceneEl.firstChild) inner.appendChild(sceneEl.firstChild);
        sceneEl.appendChild(inner);
        return inner;
    }

    // Measure the rendered fonts, including subscripts, before sizing the cards.
    // SVG bounds omit the text outline, so leave space for it on every edge.
    function fitChartLabels(root) {
        const padding = 10;
        const changes = [];
        for (const svg of root.querySelectorAll('svg.gm-fig, .story-chart svg')) {
            const view = svg.viewBox.baseVal;
            const bounds = svg.getBBox();
            const left = Math.min(view.x, Math.floor(bounds.x - padding));
            const top = Math.min(view.y, Math.floor(bounds.y - padding));
            const right = Math.max(view.x + view.width, Math.ceil(bounds.x + bounds.width + padding));
            const bottom = Math.max(view.y + view.height, Math.ceil(bounds.y + bounds.height + padding));
            changes.push([svg, [left, top, right - left, bottom - top]]);
        }
        // Batch writes so each measurement can use the same layout pass.
        for (const [svg, box] of changes) svg.setAttribute('viewBox', box.join(' '));
    }

    /** (Re)build every paper for the current edition. Safe to call again after switching units. */
    function buildJourney() {
        el.papers.innerHTML = '';
        state.scenes = [];
        const frag = document.createDocumentFragment();
        state.papers.forEach((p, i) => frag.appendChild(buildPaper(p, i)));
        el.papers.appendChild(frag);
        fitChartLabels(el.papers);

        // Hero scene sits before the first paper at the route start.
        state.scenes.unshift({ el: document.querySelector('.hero'), t0: 0, t1: 0, paperIndex: -1 });

        // Wrap each scene's content in the layer that the depth animation transforms.
        for (const s of state.scenes) s.inner = wrapInner(s.el);

        const m = editionMeta();
        el.heroAxiom.innerHTML = window.katex
            ? katex.renderToString(`${m.a} \\oplus ${m.a} = ${m.s}`, { displayMode: true, throwOnError: false })
            : `${m.a} ⊕ ${m.a} = ${m.s}`;
        renderArchive(el.archiveSearch.value || '');
    }

    // ------------------------------------------------------------------
    // Units edition (Metric 40 ⊕ 40 = 100, Imperial 90 ⊕ 90 = 225)
    // ------------------------------------------------------------------
    const UNITS_KEY = 'gymmath-units';
    const EDITIONS = ['metric', 'imperial'];

    function editionMeta() {
        const all = window.GYM_EDITION_META || { metric: { a: 40, s: 100, c: 20, unit: 'kg', label: 'Metric' } };
        return all[state.edition] || all.metric;
    }

    function initialEdition() {
        const fromUrl = new URLSearchParams(location.search).get('units');
        if (EDITIONS.includes(fromUrl)) return fromUrl;
        try {
            const saved = localStorage.getItem(UNITS_KEY);
            if (EDITIONS.includes(saved)) return saved;
        } catch (e) { /* storage unavailable */ }
        return 'metric';
    }

    async function loadEdition(edition) {
        state.edition = edition;
        const index = await Papers.loadIndex(edition);
        state.papers = index.map((entry) => {
            const parsed = Papers.splitPaper(entry.markdown || '');
            return Object.assign({}, entry, {
                parsed,
                search: [entry.id, entry.title, parsed.keywords.join(' ')].join(' ').toLowerCase(),
            });
        });
        buildSearchDocs();
        document.documentElement.dataset.units = edition;
        document.querySelectorAll('[data-units-option]').forEach((b) => {
            b.setAttribute('aria-pressed', String(b.dataset.unitsOption === edition));
        });
    }

    /** Switch editions in place and stay on the same paper. */
    async function setEdition(edition) {
        if (edition === state.edition || !EDITIONS.includes(edition)) return;
        try { localStorage.setItem(UNITS_KEY, edition); } catch (e) { /* ignore */ }
        const keep = state.papers[state.current];
        await loadEdition(edition);
        buildJourney();
        renderAbout();
        fitPosterFormulas();
        fitDisplayMath();
        measureScenes();
        state.current = -2; // force header/title refresh
        if (!(keep && goToPaper(keep.id, true))) update();
    }

    // ------------------------------------------------------------------
    // Scroll → reading progress
    // ------------------------------------------------------------------
    const isReading = () => document.body.classList.contains('reading-mode');
    const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /*
     * Journey mode. Scenes are invisible scroll spacers; their content (.scene-inner) sits in a
     * fixed layer. One eased scroll position (state.smoothY) drives everything, so wheel steps
     * and trackpad jitter become continuous motion. A scene's progress p runs 0 → 1 across its
     * spacer; its card approaches before p = 0 and passes the camera after p = 1, overlapping
     * with its neighbours so one card flies past while the next arrives.
     */
    state.smoothY = 0;
    state.running = false;
    const SMOOTHING = 0.11;   // reading mode only: fraction of the remaining distance per frame
    // A card rests at p = 0.5. One step moves p by exactly 1, so the leaving card travels
    // 0.5 → 1.5 while the arriving card travels −0.5 → 0.5: both animate for the whole step.
    const HOLD_FROM = 0.47, HOLD_TO = 0.53;
    const APPROACH = 0.97;    // −0.5 → 0.47
    const PASS = 0.97;        // 0.53 → 1.5

    /*
     * Journey mode does not use the page's native scroll. The page is locked (no scrollbar,
     * no vertical movement) and state.vy is a virtual position along the scene spacers.
     */
    state.vy = 0;
    const position = () => (isReading() ? window.scrollY : state.vy);
    function setPosition(y) {
        if (isReading()) window.scrollTo({ top: y, behavior: 'instant' });
        else state.vy = y;
    }
    function lockPage(locked) {
        document.documentElement.classList.toggle('journey-locked', locked);
        if (locked) window.scrollTo(0, 0);
    }

    function measureScenes() {
        // Fragment navigation can scroll the locked body. Keep journey coordinates
        // relative to the hero even when the browser has moved the document.
        const y = isReading() ? window.scrollY : -state.scenes[0].el.getBoundingClientRect().top;
        for (const s of state.scenes) {
            const r = s.el.getBoundingClientRect();
            s.top = r.top + y;
            s.height = r.height || 1;
            s.fit = 1;
            if (s.inner && !isReading() && !s.el.classList.contains('scene-poster')) {
                // Cards never scroll: shrink a card that is still taller than the space available.
                const box = s.inner.firstElementChild;
                s.fit = 1;
                if (box) {
                    box.style.transform = '';
                    const free = window.innerHeight - headerHeight() - 32;
                    const h = box.offsetHeight;
                    if (h > free) s.fit = Math.max(0.5, (free / h) * 0.98);
                }
            }
        }
    }

    function progressAt(s, y) {
        return (y - s.top) / s.height;
    }

    function computeTarget(y) {
        if (isReading()) {
            // At the very top the page is still on the title, so no paper (and no #hash) yet.
            if (y < 1) return { t: 0, paperIndex: -1 };
            const probe = y + window.innerHeight * 0.5;
            let scene = state.scenes[0], frac = 0;
            for (const s of state.scenes) {
                if (s.top > probe) break;
                scene = s;
                frac = Math.min(Math.max((probe - s.top) / s.height, 0), 1);
            }
            return { t: scene.t0 + (scene.t1 - scene.t0) * frac, paperIndex: scene.paperIndex };
        }
        let scene = state.scenes[0], p = 0;
        for (const s of state.scenes) {
            const sp = progressAt(s, y);
            if (sp < 0) break;
            scene = s;
            p = Math.min(sp, 1);
        }
        return { t: scene.t0 + (scene.t1 - scene.t0) * p, paperIndex: scene.paperIndex };
    }

    const smooth = (k) => k * k * (3 - 2 * k);

    function depthStyle(p, isHero) {
        const start = HOLD_FROM - APPROACH, end = HOLD_TO + PASS;
        if (p <= start || p >= end) return null;
        if (p < HOLD_FROM) {
            if (isHero) return { scale: 1, opacity: 1 };
            const e = smooth((p - start) / APPROACH);
            return { scale: 0.35 + 0.65 * e, opacity: e };
        }
        if (p > HOLD_TO) {
            const k = (p - HOLD_TO) / PASS;
            return { scale: 1 + 2.2 * k * k, opacity: 1 - smooth(k) };
        }
        return { scale: 1, opacity: 1 };
    }

    function render(force) {
        const y = state.smoothY;
        const target = computeTarget(y);
        if (state.webgl) Environment.setProgress(target.t);
        el.progress.style.transform = `scaleX(${target.t.toFixed(4)})`;
        setCurrentPaper(target.paperIndex);

        const reading = isReading();
        const reduce = reduceMotion();
        for (const s of state.scenes) {
            const inner = s.inner;
            if (!inner) continue;
            if (reading) {
                if (force || inner.style.opacity !== '') {
                    inner.style.transform = inner.style.opacity = inner.style.visibility = inner.style.zIndex = '';
                }
                continue;
            }
            const st = depthStyle(progressAt(s, y), s.paperIndex < 0);
            if (!st || st.opacity < 0.005) {
                if (inner.style.visibility !== 'hidden') {
                    inner.classList.remove('in-view');
                    inner.style.visibility = 'hidden';
                    inner.style.opacity = '0';
                }
                continue;
            }
            const scale = (reduce ? 1 : st.scale) * (s.fit || 1);
            inner.classList.toggle('in-view', st.opacity > 0.4);
            inner.style.visibility = 'visible';
            inner.style.opacity = st.opacity.toFixed(3);
            inner.style.transform = `translate3d(0,0,0) scale(${scale.toFixed(4)})`;
            // The card that is arriving sits behind the one passing the camera.
            inner.style.zIndex = st.scale > 1 ? '2' : '1';
        }
    }

    // ------------------------------------------------------------------
    // Scene stepping (journey mode). Every gesture moves exactly one scene with the same
    // fixed-duration eased animation, so there is no half-way state and no speed variation.
    // ------------------------------------------------------------------
    const STEP_MS = 1000;           // duration of one scene transition
    const WHEEL_THRESHOLD = 2;      // ignore only tiny noise; the first real wheel event steps
    const MOMENTUM_EVENT_GAP_MS = 100; // momentum events arrive faster than this; a longer gap is a new action
    const FRESH_MIN_DELTA = 6;         // continuous scrolling must be at least this strong to count
    const SWIPE_PX = 24;            // finger travel that starts a step (during the swipe)

    const holdY = (s) => Math.round(s.top + s.height * 0.5);
    // Starts moving at once (no slow ramp-up) and settles gently.
    const easeOut = (k) => 1 - Math.pow(1 - k, 3);

    const stepState = { anim: null, lastWheel: 0, lastAbs: 0, touchY: null, touchUsed: false };

    function nearestScene(y) {
        let best = 0, dist = Infinity;
        state.scenes.forEach((s, i) => {
            const d = Math.abs(holdY(s) - y);
            if (d < dist) { dist = d; best = i; }
        });
        return best;
    }

    function animateTo(targetY, duration = STEP_MS) {
        const startY = position();
        if (Math.abs(targetY - startY) < 1) return;
        if (stepState.anim) cancelAnimationFrame(stepState.anim.raf);
        const t0 = performance.now();
        const a = { raf: 0, targetY, t0, duration };
        stepState.anim = a;
        const tick = (now) => {
            const k = Math.min(1, (now - t0) / duration);
            setPosition(startY + (targetY - startY) * easeOut(k));
            state.smoothY = position();
            render(false);
            if (k < 1 && stepState.anim === a) a.raf = requestAnimationFrame(tick);
            else if (stepState.anim === a) stepState.anim = null;
        };
        a.raf = requestAnimationFrame(tick);
    }

    /**
     * One scroll action moves exactly one scene. Input during a transition is ignored, so every
     * transition finishes on the next or previous block. Continued scrolling then moves again.
     */
    function requestStep(dir) {
        if (stepState.anim) return;
        step(dir);
    }

    function step(dir) {
        if (!state.scenes.length) return;
        const from = stepState.anim ? nearestScene(stepState.anim.targetY) : nearestScene(position());
        const to = Math.min(Math.max(from + dir, 0), state.scenes.length - 1);
        if (to === from && !stepState.anim) return;
        animateTo(to === 0 ? 0 : holdY(state.scenes[to]), reduceMotion() ? 1 : STEP_MS);
    }

    const journeyActive = () => !isReading() && state.ready && !document.querySelector('dialog[open]');

    function onWheel(e) {
        if (!journeyActive() || e.ctrlKey) return; // ctrl+wheel is pinch zoom
        e.preventDefault();
        const now = performance.now();
        const abs = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? Math.abs(e.deltaY) : 0;
        const gap = now - stepState.lastWheel;
        // Momentum = rapid events that keep getting weaker. Any event that is not part of such a
        // decaying run is a real scroll action (a new swipe, a wheel notch, continued scrolling).
        const decaying = gap < MOMENTUM_EVENT_GAP_MS && abs < stepState.lastAbs;
        // Fresh input: a new action after a pause, or scrolling that keeps its strength
        // (continuous wheel). Fading momentum and tiny jitter are never fresh.
        const fresh = gap >= MOMENTUM_EVENT_GAP_MS || (!decaying && abs >= FRESH_MIN_DELTA);
        stepState.lastWheel = now;
        stepState.lastAbs = abs;
        if (abs < WHEEL_THRESHOLD || !fresh) return;
        requestStep(e.deltaY > 0 ? 1 : -1);
    }

    function onTouchStart(e) {
        if (!journeyActive() || e.touches.length !== 1) return;
        stepState.touchY = e.touches[0].clientY;
        stepState.touchUsed = false;
    }
    function onTouchMove(e) {
        if (!journeyActive() || stepState.touchY === null) return;
        e.preventDefault();
        const dy = stepState.touchY - e.touches[0].clientY;
        // Start the transition as soon as the finger has clearly moved, not on release.
        if (!stepState.touchUsed && Math.abs(dy) >= SWIPE_PX) {
            stepState.touchUsed = true;
            requestStep(dy > 0 ? 1 : -1);
        }
    }
    function onTouchEnd() {
        stepState.touchY = null;
    }

    function onStepKey(e) {
        if (!journeyActive() || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.target.closest('input, textarea, select')) return;
        if (e.key === ' ' && e.target.closest('button, a')) return; // Space activates focused controls
        const down = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey);
        const up = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey);
        if (e.key === 'Home') { e.preventDefault(); animateTo(0); return; }
        if (!down && !up) return;
        e.preventDefault();
        requestStep(down ? 1 : -1);
    }

    function frame() {
        const y = window.scrollY;
        const diff = y - state.smoothY;
        if (stepState.anim || Math.abs(diff) < 0.5 || reduceMotion() || isReading()) {
            state.smoothY = y;
            state.running = false;
        } else {
            state.smoothY += diff * SMOOTHING;
            requestAnimationFrame(frame);
        }
        render(false);
    }

    function onScroll() {
        if (!isReading()) return; // journey mode ignores native scroll entirely
        if (!state.running) {
            state.running = true;
            requestAnimationFrame(frame);
        }
    }

    /** Jump the eased position straight to the real scroll position (deep links, jumps). */
    function update() {
        if (stepState.anim) { cancelAnimationFrame(stepState.anim.raf); stepState.anim = null; }
        state.smoothY = position();
        render(true);
    }

    function setCurrentPaper(i) {
        if (i === state.current) return;
        state.current = i;
        const p = state.papers[i];
        el.current.textContent = p ? `${p.id} · ${p.title}` : '';
        document.title = p ? `${p.id} — ${p.title} · Gym Mathematics` : 'Gym Mathematics';
        const hash = p ? `#${p.id}` : ' ';
        if (location.hash !== hash) history.replaceState(null, '', p ? hash : location.pathname + location.search);
    }

    // ------------------------------------------------------------------
    // Navigation
    // ------------------------------------------------------------------
    /**
     * Jump to a paper. Neighbouring papers scroll smoothly; anything further away
     * (or instant=true) jumps directly, with a short fade,
     * to the paper's first scene.
     */
    function goToPaper(id, instant) {
        const target = document.getElementById(id);
        if (!target || !target.classList.contains('paper')) return false;
        const distance = Math.abs(Number(target.dataset.index) - state.current);
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        // Journey mode always jumps (short fade) so the cards in between never flash past.
        // Reading mode scrolls smoothly to neighbouring papers.
        const jump = instant || reduce || distance > 1 || !isReading();
        const top = paperScrollTop(target);

        if (jump) {
            const settle = () => {
                setPosition(top);
                update();
            };
            if (instant || reduce) {
                settle();
            } else {
                document.body.classList.add('jumping');
                setTimeout(() => {
                    settle();
                    requestAnimationFrame(() => document.body.classList.remove('jumping'));
                }, 180);
            }
        } else if (isReading()) {
            window.scrollTo({ top, behavior: 'smooth' });
        } else {
            animateTo(top);
        }
        target.querySelector('h2').setAttribute('tabindex', '-1');
        target.querySelector('h2').focus({ preventScroll: true });
        return true;
    }

    /**
     * Scroll position that shows a paper's opening card centred in the area below the header.
     * In reading mode (no tall scenes) the article top is aligned under the header instead.
     */
    function paperScrollTop(article) {
        const header = headerHeight();
        if (document.body.classList.contains('reading-mode')) {
            return article.getBoundingClientRect().top + window.scrollY - header;
        }
        // Journey mode: land on the opening card's resting position (same point stepping uses).
        const scene = article.querySelector('.scene-opening') || article;
        return holdY(state.scenes.find(s => s.el === scene));
    }

    function headerHeight() {
        return document.querySelector('.site-header').offsetHeight;
    }

    function stepPaper(delta) {
        const i = Math.min(Math.max((state.current < 0 ? -1 : state.current) + delta, 0), state.papers.length - 1);
        goToPaper(state.papers[i].id);
    }

    function onDocumentClick(e) {
        const link = e.target.closest('a[data-paper]');
        if (link) {
            e.preventDefault();
            closeDialogs();
            goToPaper(link.dataset.paper);
            return;
        }
        if (e.target.closest('[data-archive]')) {
            e.preventDefault();
            openArchive();
        }
        if (e.target.closest('[data-close]')) {
            closeDialogs();
        }
    }

    function onKeydown(e) {
        if (e.target.closest('input, textarea, dialog')) return;
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === 'ArrowRight' || e.key === 'n') { e.preventDefault(); stepPaper(1); }
        if (e.key === 'ArrowLeft' || e.key === 'p') { e.preventDefault(); stepPaper(-1); }
    }

    // ------------------------------------------------------------------
    // Archive (search + phases)
    // ------------------------------------------------------------------
    // ------------------------------------------------------------------
    // Search: full text (titles, keywords, posters, every section, formulas)
    // ------------------------------------------------------------------
    const TEX_WORDS = {
        pi: 'π', oplus: '⊕', otimes: '⊗', oslash: '⊘', odot: '⊙', phi: 'φ', tau: 'τ', lambda: 'λ',
        omega: 'ω', delta: 'δ', infty: '∞', ne: '≠', le: '≤', ge: '≥', iff: '⇔', Rightarrow: '⇒',
        cdot: '·', times: '×', in: '∈', sum: 'Σ', int: '∫', exp: 'exp', log: 'log', ln: 'ln', square: '∎',
    };
    const SYMBOL_ALIASES = { 'π': 'pi', '⊕': 'oplus gym plus', '⊗': 'otimes gym times', '⊘': 'oslash gym divide division',
        'φ': 'phi', '∫': 'integral', 'Σ': 'sum', '÷': 'divide division', '×': 'times', '√': 'sqrt root' };

    /** Turn Markdown + LaTeX into readable plain text (used for snippets). */
    function plainText(md) {
        return md
            .replace(/\\(?:mathbb|mathcal|mathbf|operatorname|text)\s*\{([^}]*)\}/g, '$1')
            .replace(/\\([A-Za-z]+)/g, (m, w) => (TEX_WORDS[w] !== undefined ? TEX_WORDS[w] : ' '))
            .replace(/\\[()[\]]|\\[,;!\s]|[{}]|\^|_/g, ' ')
            .replace(/\*\*|`|^#+\s*|^[-*]\s+/gm, '')
            .replace(/(^|[\s(=,[])-(?=\d)/g, '$1−')
            .replace(/\s+/g, ' ')
            .trim();
    }

    /** Normalised form for matching: lowercase, no accents, symbols spelled out, one minus sign. */
    function norm(text) {
        let t = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[−–]/g, '-');
        for (const [sym, words] of Object.entries(SYMBOL_ALIASES)) t = t.split(sym).join(` ${sym} ${words} `);
        return t.replace(/\s+/g, ' ');
    }

    function buildSearchDocs() {
        for (const p of state.papers) {
            // Body text only: drop the title, status/phase lines, section headings and keyword list.
            const md = (p.markdown || '')
                .replace(/^#.*$/gm, '')
                .replace(/^\*\*(Status|Phase):?\*\*.*$/gm, '')
                .replace(/## Keywords[\s\S]*?(?=^## )/m, '');
            const body = plainText(md);
            const fields = {
                title: `${p.id} ${p.title}`,
                keywords: p.parsed.keywords.join(' '),
                poster: p.poster ? `${p.poster.slogan} ${plainText(`\\(${p.poster.formula}\\)`)}` : '',
                body,
            };
            p.searchDoc = { body, norm: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, norm(v)])) };
        }
    }

    const FIELD_WEIGHT = { title: 10, keywords: 6, poster: 4, body: 1 };

    function searchPapers(query) {
        const terms = norm(query).split(' ').filter(Boolean)
            .flatMap((t) => (t === 'pi' ? ['π'] : [t]));
        if (!terms.length) return state.papers.map((p) => ({ p, score: 0 }));
        const results = [];
        for (const p of state.papers) {
            let score = 0;
            let all = true;
            for (const term of terms) {
                let best = 0;
                for (const [field, text] of Object.entries(p.searchDoc.norm)) {
                    const idx = text.indexOf(term);
                    if (idx < 0) continue;
                    const wordStart = idx === 0 || /[\s(,.;:]/.test(text[idx - 1]);
                    best = Math.max(best, FIELD_WEIGHT[field] * (wordStart ? 2 : 1));
                }
                if (!best) { all = false; break; }
                score += best;
            }
            if (all) results.push({ p, score, terms });
        }
        return results.sort((x, y) => y.score - x.score || x.p.id.localeCompare(y.p.id));
    }

    function highlight(text, terms) {
        let html = escapeHtml(text);
        for (const term of terms) {
            const raw = term.replace(/-/g, '[-−]').replace(/[.*+?^${}()|[\]\\]/g, (c) => (c === '[' || c === ']' || c === '-' ? c : '\\' + c));
            try { html = html.replace(new RegExp(`(${raw})`, 'gi'), '<mark>$1</mark>'); } catch (e) { /* ignore odd input */ }
        }
        return html;
    }

    function snippet(p, terms) {
        const body = p.searchDoc.body;
        const lower = norm(body);
        let pos = -1;
        for (const t of terms) { pos = lower.indexOf(t); if (pos >= 0) break; }
        if (pos < 0) return '';
        // norm() can lengthen text around symbols; map back approximately by ratio.
        const at = Math.round(pos * (body.length / Math.max(lower.length, 1)));
        const start = Math.max(0, at - 60), end = Math.min(body.length, at + 110);
        return (start ? '…' : '') + body.slice(start, end).trim() + (end < body.length ? '…' : '');
    }

    function renderArchive(query) {
        const q = query.trim();
        const results = searchPapers(q);
        const searching = Boolean(q);

        if (searching) {
            el.archiveList.innerHTML = results.length
                ? `<ol class="archive-results">${results.map(({ p, terms }) => {
                    const snip = snippet(p, terms);
                    return `
                    <li><a href="#${p.id}" data-paper="${p.id}">
                        <span class="archive-id">${p.id}</span>
                        <span class="archive-text"><span class="archive-title">${highlight(p.title, terms)}</span>
                        ${p.poster ? `<span class="archive-slogan">${highlight(p.poster.slogan, terms)}</span>` : ''}
                        ${snip ? `<span class="archive-snippet">${highlight(snip, terms)}</span>` : ''}</span>
                    </a></li>`;
                }).join('')}</ol>`
                : `<p class="archive-empty">No article mentions “${escapeHtml(q)}”. Try a number such as 421, a symbol such as π or ⊕, or a word such as zero.</p>`;
        } else {
            const byPhase = {};
            results.forEach(({ p }) => { (byPhase[p.phase] = byPhase[p.phase] || []).push(p); });
            el.archiveList.innerHTML = Object.keys(byPhase).map((phase) => `
            <section class="archive-phase">
                <h3>${escapeHtml(PHASE_NAMES[phase] || `Phase ${phase}`)}</h3>
                <ol>${byPhase[phase].map((p) => `
                    <li><a href="#${p.id}" data-paper="${p.id}"${p.id === (state.papers[state.current] || {}).id ? ' aria-current="true"' : ''}><span class="archive-id">${p.id}</span><span class="archive-text"><span class="archive-title">${escapeHtml(p.title)}</span>${p.poster ? `<span class="archive-slogan">${escapeHtml(p.poster.slogan)}</span>` : ''}</span></a></li>`).join('')}
                </ol>
            </section>`).join('');
        }
        el.archiveCount.textContent = searching
            ? `${results.length} of ${state.papers.length} articles${results.length ? ' · Enter opens the first' : ''}`
            : `${state.papers.length} articles`;
    }

    function openArchive() {
        renderArchive(el.archiveSearch.value);
        el.archiveDialog.showModal();
        el.archiveSearch.focus();
    }

    function closeDialogs() {
        [el.archiveDialog, el.aboutDialog].forEach((d) => { if (d.open) d.close(); });
    }

    function renderAbout() {
        const { a, s, c, label } = editionMeta();
        el.aboutBody.innerHTML = Papers.markdownToHtml([
            `${label} edition. We start with one axiom. **${a} ⊕ ${a} = ${s}.** We extend it by requiring that changing either input by any amount changes the result by that amount. Later articles introduce multiplication and the other rules as we need them.`,
            String.raw`Adding Gym zero \(0_G=${-c}\) or multiplying by Gym one \(1_G=${1-c}\) leaves the score unchanged.`,
            String.raw`\[x\oplus0_G=x,\qquad x\otimes1_G=x.\]`,
            'Follow the 42 articles in order or open the archive. Use the up and down arrows for scenes, left and right for articles.',
        ].join('\n\n'));
    }

    // ------------------------------------------------------------------
    // Reading mode / menu
    // ------------------------------------------------------------------
    function setReadingMode(on) {
        const anchor = state.papers[state.current];
        document.body.classList.toggle('reading-mode', on);
        el.modeBtn.setAttribute('aria-pressed', String(on));
        el.modeBtn.textContent = on ? 'Journey mode' : 'Reading mode';
        if (state.webgl) Environment.setPaused(on);
        try { localStorage.setItem(MODE_KEY, on ? 'reading' : 'journey'); } catch (e) { /* storage unavailable */ }
        lockPage(!on);
        fitAll();
        if (anchor) goToPaper(anchor.id, true);
        else update();
    }

    function setupEvents() {
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('touchstart', onTouchStart, { passive: true });
        window.addEventListener('touchmove', onTouchMove, { passive: false });
        window.addEventListener('touchend', onTouchEnd, { passive: true });
        document.addEventListener('keydown', onStepKey);
        window.addEventListener('resize', onScroll);
        window.addEventListener('hashchange', () => goToPaper(location.hash.slice(1)));
        document.addEventListener('click', onDocumentClick);
        document.addEventListener('keydown', onKeydown);

        // Logo: back to the very beginning, without a #fragment in the URL.
        document.getElementById('home-link').addEventListener('click', (e) => {
            e.preventDefault();
            closeDialogs();
            history.replaceState(null, '', location.pathname + location.search);
            setPosition(0);
            update();
            document.getElementById('journey').focus({ preventScroll: true });
        });

        document.querySelectorAll('[data-units-option]').forEach((b) => {
            b.addEventListener('click', (e) => { e.stopPropagation(); setEdition(b.dataset.unitsOption); });
        });

        let resizeTimer = 0;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(fitAll, 150);
        });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);

        el.modeBtn.addEventListener('click', () => setReadingMode(!document.body.classList.contains('reading-mode')));
        el.archiveBtn.addEventListener('click', openArchive);
        el.aboutBtn.addEventListener('click', () => el.aboutDialog.showModal());
        el.archiveSearch.addEventListener('input', () => renderArchive(el.archiveSearch.value));
        el.archiveSearch.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const first = el.archiveList.querySelector('a[data-paper]');
                if (first) { e.preventDefault(); first.click(); }
            } else if (e.key === 'ArrowDown') {
                const first = el.archiveList.querySelector('a[data-paper]');
                if (first) { e.preventDefault(); first.focus(); }
            }
        });
        el.archiveList.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            const links = [...el.archiveList.querySelectorAll('a[data-paper]')];
            const i = links.indexOf(document.activeElement);
            if (i < 0) return;
            e.preventDefault();
            if (e.key === 'ArrowUp' && i === 0) el.archiveSearch.focus();
            else (links[i + (e.key === 'ArrowDown' ? 1 : -1)] || links[i]).focus();
        });
        el.current.addEventListener('click', openArchive);

        [el.archiveDialog, el.aboutDialog].forEach((d) => {
            d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); // backdrop click
        });

        el.menuToggle.addEventListener('click', () => {
            const open = el.nav.classList.toggle('open');
            el.menuToggle.setAttribute('aria-expanded', String(open));
            el.menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        });
        el.nav.addEventListener('click', () => {
            el.nav.classList.remove('open');
            el.menuToggle.setAttribute('aria-expanded', 'false');
        });
    }

    // ------------------------------------------------------------------
    // Init
    // ------------------------------------------------------------------
    async function init() {
        try {
            await loadEdition(initialEdition());
        } catch (err) {
            el.papers.innerHTML = `<p class="error">Could not load papers: ${escapeHtml(err.message)}</p>`;
            return;
        }

        buildJourney();
        renderAbout();

        state.webgl = Environment.start(el.canvas, state.papers);
        if (!state.webgl) document.body.classList.add('no-webgl');

        setupEvents();

        // Read the deep link before anything renders: rendering updates the URL hash.
        const id = location.hash.slice(1);

        let reading = false;
        try { reading = localStorage.getItem(MODE_KEY) === 'reading'; } catch (e) { /* ignore */ }
        if (reading) {
            document.body.classList.add('reading-mode');
            el.modeBtn.setAttribute('aria-pressed', 'true');
            el.modeBtn.textContent = 'Journey mode';
            if (state.webgl) Environment.setPaused(true);
        }

        lockPage(!reading);
        state.ready = true;
        fitPosterFormulas();
        fitDisplayMath();
        measureScenes();

        // Direct entry: start at the requested paper's first scene.
        if (!(id && goToPaper(id, true))) {
            setPosition(0);
            update();
        }
    }

    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

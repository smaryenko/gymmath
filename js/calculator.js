/**
 * GYM MATHEMATICS — Gym calculator
 * A pocket calculator that works in Gym arithmetic. The offset c is 20 in kg and 45 in lb.
 *   x ⊕ y = x + y + c        x ⊖ y = x − y − c
 *   x ⊗ y = (x+c)(y+c) − c   x ⊘ y = (x+c)/(y+c) − c, undefined for y = 0_G
 * Functions follow the rule from GM-005: f_G(x) = f(x + c) − c.
 * Constants are Gym labels of ordinary numbers: π_G = π − c, e_G = e − c.
 * Operations run left to right, like an ordinary pocket calculator.
 */
(function () {
    const OFFSET = { metric: 20, imperial: 45 };
    const OPS = {
        '⊕': (x, y, c) => x + y + c,
        '⊖': (x, y, c) => x - y - c,
        '⊗': (x, y, c) => (x + c) * (y + c) - c,
        '⊘': (x, y, c) => (y + c === 0 ? NaN : (x + c) / (y + c) - c),
    };
    const PLAIN = { '⊕': '+', '⊖': '−', '⊗': '×', '⊘': '÷' };
    // Parenthesise only compound operands: 5^⊗2, π_G^⊗2, but (√(5))^⊗2.
    const par = (s) => (/^(−?[\d.]+(e[−+]?\d+)?|[πe01]_G|[πe])$/.test(s) ? s : `(${s})`);
    // Ordinary functions applied to decoded values. `wrap` formats the expression text.
    const FUNCS = {
        sqrt: { f: Math.sqrt, wrap: (s) => `√(${s})`, error: 'Square root of a value below Gym zero' },
        sq: { f: (u) => u * u, wrap: (s) => `${par(s)}^⊗2`, plainWrap: (s) => `${par(s)}²` },
        cube: { f: (u) => u * u * u, wrap: (s) => `${par(s)}^⊗3`, plainWrap: (s) => `${par(s)}³` },
        inv: { f: (u) => 1 / u, wrap: (s) => `1_G ⊘ ${par(s)}`, plainWrap: (s) => `1 ÷ ${par(s)}`, error: 'Can’t divide by Gym zero' },
        ln: { f: Math.log, wrap: (s) => `ln(${s})`, error: 'Logarithm needs a value above Gym zero' },
        log: { f: Math.log10, wrap: (s) => `log(${s})`, error: 'Logarithm needs a value above Gym zero' },
    };
    const CONSTS = { pi: { value: Math.PI, name: 'π' }, e: { value: Math.E, name: 'e' } };
    const KEYS = [
        ['units', '0G', '1G', 'C'],
        ['pi', 'e', 'ln', 'log'],
        ['sqrt', 'sq', 'cube', 'inv'],
        ['7', '8', '9', '⊘'],
        ['4', '5', '6', '⊗'],
        ['1', '2', '3', '⊖'],
        ['0', '.', '⌫', '⊕'],
        ['='],
    ];
    const LABELS = {
        units: 'kg', '0G': '0<sub>G</sub>', '1G': '1<sub>G</sub>', pi: 'π', e: 'e', ln: 'ln', log: 'log',
        sqrt: '√x', sq: 'x<sup>⊗2</sup>', cube: 'x<sup>⊗3</sup>', inv: '1/x',
    };
    const NAMES = {
        units: 'Switch between kg and lb', '0G': 'Gym zero', '1G': 'Gym one', C: 'Clear', '⌫': 'Delete digit',
        pi: 'Gym pi', e: 'Gym e', ln: 'Gym natural logarithm', log: 'Gym base-10 logarithm',
        sqrt: 'Gym square root', sq: 'Gym square', cube: 'Gym cube', inv: 'Gym reciprocal',
        '⊕': 'Gym plus', '⊖': 'Gym minus', '⊗': 'Gym times', '⊘': 'Gym divide', '=': 'Equals',
    };
    const state = {
        units: 'metric', acc: null, accText: '', accPlain: '', op: null,
        entry: '0', entryText: null, entryPlain: null, fresh: true, pending: false, last: null, error: '',
    };
    let els;

    const c = () => OFFSET[state.units];
    const tidy = (v) => Number(v.toPrecision(12));
    const show = (v) => {
        if (!Number.isFinite(v)) return '—';
        const a = Math.abs(v);
        if (a !== 0 && (a >= 1e10 || a < 1e-6)) return v.toExponential(5).replace('-', '−');
        return String(Number(v.toPrecision(9))).replace('-', '−');
    };
    const entryValue = () => Number(state.entry);
    const entryText = () => state.entryText || show(entryValue());
    const entryPlain = () => state.entryPlain || show(entryValue() + c());

    function build() {
        const dialog = document.createElement('dialog');
        dialog.id = 'calc-dialog';
        dialog.className = 'panel calc-panel';
        dialog.setAttribute('aria-labelledby', 'calc-title');
        dialog.innerHTML = `
            <div class="panel-head">
                <h2 id="calc-title">Gym calculator</h2>
                <button type="button" class="panel-close" data-calc-close aria-label="Close calculator">×</button>
            </div>
            <div class="calc-screen">
                <p class="calc-expr" id="calc-expr"></p>
                <p class="calc-value" id="calc-value" aria-live="polite"></p>
                <p class="calc-decode" id="calc-decode"></p>
            </div>
            <div class="calc-keys">${KEYS.flat().map(keyHtml).join('')}</div>
            <p class="calc-note" id="calc-note"></p>`;
        document.body.appendChild(dialog);
        els = {
            dialog,
            expr: dialog.querySelector('#calc-expr'),
            value: dialog.querySelector('#calc-value'),
            decode: dialog.querySelector('#calc-decode'),
            note: dialog.querySelector('#calc-note'),
            units: dialog.querySelector('[data-key="units"]'),
        };
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog || e.target.closest('[data-calc-close]')) return dialog.close();
            const key = e.target.closest('[data-key]');
            if (key) press(key.dataset.key);
        });
        dialog.addEventListener('keydown', onKey);
    }

    function keyHtml(k) {
        const cls = k in OPS || k === '=' ? 'calc-op' : /^[\d.]$/.test(k) ? 'calc-digit' : 'calc-fn';
        const wide = k === '=' ? ' calc-full' : '';
        const aria = NAMES[k] ? ` aria-label="${NAMES[k]}"` : '';
        return `<button type="button" class="${cls}${wide}" data-key="${k}"${aria}>${LABELS[k] || k}</button>`;
    }

    function setEntry(value, text = null, plain = null) {
        state.entry = String(tidy(value));
        state.entryText = text;
        state.entryPlain = plain;
        state.fresh = true;
        state.pending = true;
    }

    function fail(message) {
        state.error = message;
        Object.assign(state, { acc: null, op: null, entry: '0', entryText: null, entryPlain: null,
            fresh: true, pending: false, last: null });
    }

    function press(k) {
        state.error = '';
        if (k === 'units') {
            state.units = state.units === 'metric' ? 'imperial' : 'metric';
            clear();
        } else if (k === 'C') clear();
        else if (/^\d$/.test(k)) {
            state.entry = state.fresh || state.entry === '0' ? k : state.entry + k;
            if (state.entry.length > 14) state.entry = state.entry.slice(0, 14);
            state.entryText = state.entryPlain = null;
            state.fresh = false; state.pending = true; state.last = null;
        } else if (k === '.') {
            if (state.fresh) state.entry = '0';
            if (!state.entry.includes('.')) state.entry += '.';
            state.entryText = state.entryPlain = null;
            state.fresh = false; state.pending = true; state.last = null;
        } else if (k === '⌫') {
            if (state.fresh) {
                // Erasing a result, constant or function value turns it into editable digits.
                const digits = String(Number(entryValue().toPrecision(9)));
                state.entry = /e/.test(digits) ? '0' : digits;
                state.entryText = state.entryPlain = null;
                state.fresh = false; state.pending = true; state.last = null;
            }
            state.entry = state.entry.slice(0, -1).replace(/^-?$/, '0');
        } else if (k === '0G' || k === '1G') {
            setEntry(k === '0G' ? -c() : 1 - c(), k === '0G' ? '0_G' : '1_G', k === '0G' ? '0' : '1');
            state.last = null;
        } else if (k in CONSTS) {
            const { value, name } = CONSTS[k];
            setEntry(value - c(), name + '_G', name);
            state.last = null;
        } else if (k in FUNCS) {
            applyFunc(k);
        } else if (k in OPS) {
            if (state.op && state.pending) compute();
            else if (!state.op) { state.acc = entryValue(); state.accText = entryText(); state.accPlain = entryPlain(); }
            if (!state.error) { state.op = k; state.fresh = true; state.pending = false; state.last = null; }
        } else if (k === '=') {
            if (state.op) compute();
        }
        render();
    }

    function applyFunc(k) {
        const fn = FUNCS[k];
        const u = entryValue() + c();
        const r = fn.f(u);
        if (!Number.isFinite(r)) return fail(`${fn.error} (${show(-c())})`);
        const text = fn.wrap(entryText());
        const plain = (fn.plainWrap || fn.wrap)(entryPlain());
        setEntry(r - c(), text, plain);
        // A function applied to a finished result starts a new expression.
        if (!state.op) state.last = null;
    }

    function compute() {
        const x = state.acc, y = entryValue(), op = state.op;
        const result = OPS[op](x, y, c());
        if (Number.isNaN(result)) return fail(`Can’t divide by Gym zero (${show(-c())})`);
        state.last = {
            text: `${state.accText} ${op} ${entryText()} =`,
            plain: `${state.accPlain} ${PLAIN[op]} ${entryPlain()} = ${show(result + c())}`,
            result,
        };
        state.acc = tidy(result);
        state.accText = show(state.acc);
        state.accPlain = show(state.acc + c());
        state.entry = String(state.acc);
        state.entryText = state.entryPlain = null;
        state.op = null;
        state.fresh = true;
        state.pending = false;
    }

    function clear() {
        Object.assign(state, { acc: null, accText: '', accPlain: '', op: null, entry: '0',
            entryText: null, entryPlain: null, fresh: true, pending: false, last: null });
    }

    function render() {
        const off = c(), unit = state.units === 'metric' ? 'kg' : 'lb';
        // Screen text is built only from digits and the calculator's own symbols.
        const sub = (s) => s.replace(/_G/g, '<sub>G</sub>').replace(/\^⊗(\d)/g, '<sup>⊗$1</sup>');
        if (state.error) {
            els.expr.textContent = '';
            els.value.textContent = 'Error';
            els.decode.textContent = state.error;
        } else if (state.last) {
            els.expr.innerHTML = sub(state.last.text);
            els.value.textContent = show(state.last.result);
            els.decode.textContent = `Ordinary: ${state.last.plain}`;
        } else {
            const value = state.fresh ? show(entryValue()) : state.entry.replace('-', '−');
            const shown = state.entryText ? entryText() : value;
            if (state.op && state.pending) {
                els.expr.innerHTML = sub(`${state.accText} ${state.op} ${shown}`);
                els.decode.textContent = `Ordinary: ${state.accPlain} ${PLAIN[state.op]} ${entryPlain()}`;
            } else if (state.op) {
                els.expr.innerHTML = sub(`${state.accText} ${state.op}`);
                els.decode.textContent = `Ordinary: ${state.accPlain} ${PLAIN[state.op]}`;
            } else {
                els.expr.innerHTML = state.entryText ? sub(state.entryText) + ' =' : '';
                const plain = entryPlain();
                const ordinary = show(entryValue() + off);
                els.decode.textContent = `Ordinary: ${plain === ordinary ? plain : plain + ' = ' + ordinary}`;
            }
            els.value.textContent = value;
        }
        els.units.textContent = unit;
        els.note.innerHTML = `0<sub>G</sub> = ${show(-off)} · 1<sub>G</sub> = ${show(1 - off)} · x ⊕ y = x + y + ${off}`;
    }

    function onKey(e) {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        const map = { '+': '⊕', '-': '⊖', '*': '⊗', 'x': '⊗', '/': '⊘', 'Enter': '=', '=': '=',
            'Backspace': '⌫', 'Delete': 'C', 'c': 'C', ',': '.', 'p': 'pi', 'e': 'e', 'r': 'sqrt',
            'l': 'ln', '^': 'sq' };
        const k = /^[\d.]$/.test(e.key) ? e.key : map[e.key];
        if (!k) return;
        // Let Enter activate a focused button instead of evaluating twice.
        if (e.key === 'Enter' && e.target.closest('button')) return;
        e.preventDefault();
        press(k);
    }

    function open() {
        if (!els) build();
        const site = document.documentElement.dataset.units;
        if (OFFSET[site] && site !== state.units) { state.units = site; clear(); }
        render();
        els.dialog.showModal();
        els.dialog.querySelector('[data-key="="]').focus();
    }

    function init() {
        const btn = document.getElementById('calc-btn');
        if (btn) btn.addEventListener('click', open);
    }
    if (typeof document === 'undefined') { /* loaded by the Node article tests */ }
    else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
    window.GymCalculator = { open, OPS, FUNCS, OFFSET };
})();

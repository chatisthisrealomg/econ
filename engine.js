/* Engine: random numbers, reading typed math, checking answers, LaTeX text, review schedule.
   Plain script. Everything hangs off E, so the tests can load this file in Node too. */
(function (G) {
'use strict';
const E = {};

/* ---------- seeded random numbers (so "New numbers" can be reproduced) ---------- */
E.rng = seed => {
  let s = (seed >>> 0) || 1;
  const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
  r.pick = a => a[r.int(0, a.length - 1)];
  r.nz = (a, b) => { let n; do n = r.int(a, b); while (!n); return n; };
  r.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return r;
};

/* ---------- reading typed math ---------- */
const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '-' };
const FN = ['arcsin', 'arccos', 'arctan', 'asin', 'acos', 'atan', 'sqrt', 'cbrt', 'abs', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'ln', 'log', 'exp'];
E.parse = str => {
  let s = String(str).replace(/^\s*[a-z]\s*['’′]*\s*(\(\s*[a-z]\s*\))?\s*=(?!=)/i, '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => '^(' + [...m].map(c => SUP[c]).join('') + ')')
    .replace(/[−–—]/g, '-').replace(/[×·⋅]/g, '*').replace(/÷/g, '/').replace(/√/g, 'sqrt').replace(/π/g, 'pi')
    .replace(/[[{]/g, '(').replace(/[\]}]/g, ')').replace(/\*\*/g, '^').replace(/\b(sin|cos|tan)\s*\^\s*(\(\s*-\s*1\s*\)|-\s*1)/gi, 'arc$1');
  const tk = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    let m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (m) { tk.push({ k: 'n', v: +m[0] }); i += m[0].length; continue; }
    if (/[a-zA-Z]/.test(c)) {
      const rest = s.slice(i).toLowerCase(), lb = /^log_?\(?(\d+|e)\)?(?=\s*\()/.exec(rest), f = FN.find(f => rest.startsWith(f));
      if (lb) { tk.push({ k: 'f', v: lb[1] === 'e' ? 'ln' : 'logb', b: +lb[1] }); i += lb[0].length; continue; }
      if (f) { tk.push({ k: 'f', v: f.replace('arc', 'a') }); i += f.length; continue; }
      if (rest.startsWith('pi')) { tk.push({ k: 'n', v: Math.PI, pi: 1 }); i += 2; continue; }
      if (c === 'e') { tk.push({ k: 'n', v: Math.E, e: 1 }); i++; continue; }
      tk.push({ k: 'v', v: c.toLowerCase() }); i++; continue;
    }
    if ('+-*/^()|'.includes(c)) { tk.push({ k: c }); i++; continue; }
    throw Error('I can’t read “' + c + '”');
  }
  if (!tk.length) throw Error('Nothing typed yet');
  let p = 0, bar = 0; const at = k => tk[p] && tk[p].k === k;
  const sum = () => { let a = prod(); while (at('+') || at('-')) { const t = tk[p++].k; a = { t, a, b: prod() }; } return a; };
  const starts = () => tk[p] && ('nvf('.includes(tk[p].k) || tk[p].k === '|' && !bar);
  const prod = () => {
    let a = unary();
    for (;;) {
      if (at('*') || at('/')) { const t = tk[p++].k; a = { t, a, b: unary() }; }
      else if (starts()) a = { t: '*', a, b: power(), im: 1 };
      else return a;
    }
  };
  const unary = () => { if (at('-')) { p++; return { t: 'neg', a: unary() }; } if (at('+')) { p++; return unary(); } return power(); };
  const power = () => { const a = atom(); if (at('^')) { p++; return { t: '^', a, b: unary() }; } return a; };
  const atom = () => {
    const x = tk[p++]; if (!x) throw Error('Something is missing at the end');
    if (x.k === 'n') return { t: 'n', v: x.v, pi: x.pi, e: x.e };
    if (x.k === 'v') return { t: 'v', n: x.v };
    if (x.k === '(') { const b0 = bar; bar = 0; const a = sum(); bar = b0; if (!at(')')) throw Error('A bracket isn’t closed'); p++; return { t: '()', a }; }
    if (x.k === '|') { const b0 = bar; bar = 1; const a = sum(); bar = b0; if (!at('|')) throw Error('A | isn’t closed'); p++; return { t: 'abs', a }; }
    if (x.k === 'f') { let e = null; if (at('^') && /^(sin|cos|tan|sec|csc|cot|ln|log)$/.test(x.v)) { p++; e = atom(); if (!(e.t === 'n' && e.v > 0)) throw Error('Write a power like sin^2(x). For one over sine, use csc(x)'); } const a = atom(), f = { t: x.v, a: a.t === '()' ? a.a : a, base: x.b }; return e ? { t: '^', a: f, b: e } : f; }
    throw Error('Unexpected “' + x.k + '”');
  };
  const r = sum(); if (p < tk.length) throw Error('Unexpected “' + (tk[p].v ?? tk[p].k) + '”');
  return r;
};
const ev = E.eval = (n, env) => {
  switch (n.t) {
    case 'n': return n.v; case 'v': return n.n in env ? env[n.n] : NaN; case '()': return ev(n.a, env); case 'neg': return -ev(n.a, env);
    case '+': return ev(n.a, env) + ev(n.b, env); case '-': return ev(n.a, env) - ev(n.b, env); case '*': return ev(n.a, env) * ev(n.b, env);
    case '/': { const d = ev(n.b, env); return Math.abs(d) < 1e-12 ? NaN : ev(n.a, env) / d; }
    case '^': { const a = ev(n.a, env), b = ev(n.b, env); return a === 0 && b <= 0 ? NaN : Math.pow(a, b); }
    case 'sqrt': return Math.sqrt(ev(n.a, env)); case 'cbrt': return Math.cbrt(ev(n.a, env)); case 'abs': return Math.abs(ev(n.a, env));
    case 'ln': return Math.log(ev(n.a, env)); case 'log': return Math.log10(ev(n.a, env)); case 'logb': return Math.log(ev(n.a, env)) / Math.log(n.base); case 'exp': return Math.exp(ev(n.a, env));
    case 'sec': case 'csc': case 'cot': { const v = ev(n.a, env), c = Math.cos(v), s = Math.sin(v), d = n.t === 'sec' ? c : s; return Math.abs(d) < 1e-12 ? NaN : (n.t === 'cot' ? c : 1) / d; }
    default: return Math[n.t](ev(n.a, env));
  }
};
E.f = src => { const a = E.parse(src); return x => ev(a, { x, t: x }); };
const vars = (n, s = new Set()) => { if (n.t === 'v') s.add(n.n); if (n.a) vars(n.a, s); if (n.b) vars(n.b, s); return s; };
const bare = n => n.t === '()' ? bare(n.a) : n;
E.toTex = n => {
  const T = E.toTex, w = x => { x = bare(x); return '+-'.includes(x.t) || x.t === 'neg' ? '\\left(' + T(x) + '\\right)' : T(x); };
  switch (n.t) {
    case 'n': return n.pi ? '\\pi' : n.e ? 'e' : String(n.v); case 'v': return n.n; case '()': return '\\left(' + T(n.a) + '\\right)'; case 'neg': return '-' + w(n.a);
    case '+': case '-': return T(n.a) + n.t + (n.t === '-' ? w(n.b) : T(n.b));
    case '*': { const l = bare(n.a).t === 'neg' && bare(bare(n.a).a).t === 'n' && n.a.t !== '()' ? T(n.a) : w(n.a), r = w(n.b); return l + (/^[\d.]/.test(r) ? '\\cdot ' : '\\,') + r; }
    case '/': return '\\dfrac{' + T(bare(n.a)) + '}{' + T(bare(n.b)) + '}';
    case '^': { const b = bare(n.a); if (/^(sin|cos|tan|sec|csc|cot)$/.test(b.t)) return '\\' + b.t + '^{' + T(bare(n.b)) + '}\\left(' + T(b.a) + '\\right)'; return (b.t === 'v' || b.t === 'n' ? T(b) : '\\left(' + T(b) + '\\right)') + '^{' + T(bare(n.b)) + '}'; }
    case 'sqrt': return '\\sqrt{' + T(n.a) + '}'; case 'cbrt': return '\\sqrt[3]{' + T(n.a) + '}'; case 'abs': return '\\left|' + T(n.a) + '\\right|';
    case 'logb': return '\\log_{' + n.base + '}\\left(' + T(n.a) + '\\right)'; case 'exp': return 'e^{' + T(n.a) + '}';
    default: return '\\' + n.t.replace(/^a(?=sin|cos|tan)/, 'arc') + '\\left(' + T(n.a) + '\\right)';
  }
};
const near = (a, b, tol = 1e-7) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
/* Two expressions match if they agree at many sample points. */
E.same = (a, b, o = {}) => {
  if (typeof a === 'string') a = E.parse(a); if (typeof b === 'string') b = E.parse(b);
  const vs = [...new Set([...vars(a), ...vars(b)])], r = E.rng(77); let good = 0;
  for (let i = 0; i < 200 && good < 14; i++) {
    const env = {}; vs.forEach(v => env[v] = (o.pos || r() < .5 ? 1 : -1) * (i % 3 === 2 ? .02 + r() * .96 : 0.31 + r() * (i % 2 ? 5.2 : 5.2 + i / 4)));
    const x = ev(a, env), y = ev(b, env), fx = Number.isFinite(x), fy = Number.isFinite(y);
    if (!fx && !fy) continue; if (fx !== fy || !near(x, y)) return false; good++;
  }
  return good >= 5;
};
/* Number of factors that contain a variable, counting powers. */
const nFactors = n => { n = bare(n); if (n.t === '*') return nFactors(n.a) + nFactors(n.b); if (n.t === 'neg') return nFactors(n.a); if (n.t === '^' && bare(n.b).t === 'n') return bare(n.b).v * nFactors(n.a); return vars(n).size ? 1 : 0; };
const has = (n, f) => !!n && (f(n) || has(n.a, f) || has(n.b, f));

E.CATS = { shift: 'Shift or movement', curve: 'Wrong curve', dir: 'Wrong direction', label: 'Label or axis', real: 'Real or nominal', arith: 'Arithmetic', setup: 'Setup or method', units: 'Units', concept: 'Idea mixed up', misread: 'Misread the question' };
const NONE = /^\s*(none|no|no solutions?|no real solutions?|∅|\{\s*\}|never|n\/a)\s*$/i;
const numOf = s => { const v = ev(E.parse(String(s).replace(/^\s*[a-z]\w?\s*(=|≠|!=|\\ne)\s*/i, '').replace(/^\s*≠\s*/, '').replace(/%\s*$/, '').replace(/^\s*(-?)\s*\$/, '$1').replace(/(\d),(?=\d{3}(\D|$))/g, '$1')), {}); if (!Number.isFinite(v)) throw Error('That should be a number'); return v; };
E.numOf = numOf;
/* intervals: "[0, inf)", "(-inf, 2] U (5, 7)", "x >= 2", "-1 < x <= 4", "all real numbers" -> [[lo, hi, loIncluded, hiIncluded], ...] */
E.interval = str => {
  const s = String(str).trim().replace(/≥|=>/g, '>=').replace(/≤|=</g, '<=').replace(/[−–—]/g, '-').replace(/∞|infinity|infty|\boo\b/gi, 'inf');
  if (/^(all( real)?( numbers)?|all reals?|reals?|ℝ|r)$/i.test(s)) return [[-Infinity, Infinity, false, false]];
  const n = t => { t = t.trim(); const m = /^([+-]?)\s*inf$/i.exec(t); return m ? (m[1] === '-' ? -Infinity : Infinity) : ev(E.parse(t), {}); }, ok = v => { if (Number.isNaN(v)) throw Error('An endpoint isn’t a number'); return v; }, out = [];
  for (const p of s.split(/\s*(?:∪|\bu\b|\bor\b)\s*/i)) {
    let m = /^([[(])(.+),(.+)([\])])$/.exec(p.trim());
    if (m) { out.push([ok(n(m[2])), ok(n(m[3])), m[1] === '[', m[4] === ']']); continue; }
    m = /^(.+?)(<=?)\s*[a-z]\s*(<=?)(.+)$/i.exec(p); if (m) { out.push([ok(n(m[1])), ok(n(m[4])), m[2] === '<=', m[3] === '<=']); continue; }
    m = /^\s*[a-z]\s*([<>]=?)(.+)$/i.exec(p); if (m) { const v = ok(n(m[2])), c = m[1].length > 1; out.push(m[1][0] === '>' ? [v, Infinity, c, false] : [-Infinity, v, false, c]); continue; }
    throw Error('Write an interval like [0, inf) or x >= 0');
  }
  return out.map(i => [i[0], i[1], i[2] && Number.isFinite(i[0]), i[3] && Number.isFinite(i[1])]).sort((a, b) => a[0] - b[0]);
};
const ntex = v => v === Infinity ? '\\infty' : v === -Infinity ? '-\\infty' : String(+v.toFixed(3));
E.ivTex = a => a.map(i => (i[2] ? '[' : '(') + ntex(i[0]) + ',\\,' + ntex(i[1]) + (i[3] ? ']' : ')')).join('\\cup ');
/* force diagrams: input is JSON [[force, direction], ...] */
E.fbdText = (p, input) => { let a; try { a = JSON.parse(input || '[]'); } catch (e) { a = []; } return a.map(([f, d]) => (p.forces.find(x => x[0] === f)?.[1] || f) + ' ' + (p.dirs.find(x => x[0] === d)?.[1] || '')).join('; ') || 'no forces'; };
/* graph answers. Each input is a small JSON value written by the chalkboard.
   shift {c, s}: curve c moved by s. mark {k: [x, y]}. shade [region ids]. build {slot: option}. chain [item numbers]. */
E.GQ = {
  shift(p, v, wrong) {
    if (!v || !v.c || !v.s) return { bad: 'Choose a curve, then move it.' };
    const nm = c => p.g.c[c].name || c, a = p.ans;
    if (a.c === 'none') return wrong('shift', p.none || `Nothing here shifts the ${nm(v.c)} curve. This is a movement along it.`);
    if (v.c !== a.c) return wrong('curve', (p.msg || {})[v.c] || `The ${nm(v.c)} curve isn’t the one that moves. Who changes their plans first?`);
    return Math.sign(v.s) === a.d ? { ok: true } : wrong('dir', p.dmsg || `Right curve, but it moves the other way.`);
  },
  mark(p, v, wrong) {
    if (!v || p.pts.some(q => !v[q.k])) return { bad: p.pts.length > 1 ? 'Place every point first.' : 'Place the point first.' };
    const g = p.g, tx = p.tx ?? (g.xr[1] - g.xr[0]) * .031, ty = p.ty ?? (g.yr[1] - g.yr[0]) * .031, at = (a, b) => Math.abs(a[0] - b[0]) <= tx && Math.abs(a[1] - b[1]) <= ty;
    for (const q of p.pts) { if (at(v[q.k], q.ans)) continue; const w = (q.wrongs || []).find(w => at(v[q.k], w.at)); return w ? wrong(w.cat || 'concept', w.msg) : wrong(p.cat || 'concept', (p.pts.length > 1 ? `Check “${q.lab}”. ` : '') + (q.msg || 'Which two curves should it sit on?')); }
    return { ok: true };
  },
  shade(p, v, wrong) {
    if (!v || !v.length) return { bad: 'Tap an area first.' }; const ex = v.find(x => !p.ans.includes(x)), mi = p.ans.find(x => !v.includes(x));
    if (ex) return wrong(p.cat || 'concept', (p.msg || {})[ex] || 'One of the areas you shaded doesn’t belong.'); return mi ? wrong(p.cat || 'concept', p.miss || 'What you shaded is right, but part of the area is missing.') : { ok: true };
  },
  build(p, v, wrong) {
    if (!v || p.slots.some(s => v[s.k] == null)) return { bad: 'Choose something for every part of the graph.' };
    const b = p.slots.find(s => v[s.k] !== s.ans); return b ? wrong(b.cat || 'label', (b.why || {})[v[b.k]] || `Check the ${b.lab.toLowerCase()}.`) : { ok: true };
  },
  chain(p, v, wrong) {
    const n = p.items.length; if (!v || !v.length) return { bad: 'Tap the steps in order first.' };
    const ex = v.find(i => i >= n); if (ex != null) return wrong('concept', (p.why || {})[ex - n] || `“${p.extra[ex - n]}” doesn’t belong in this chain.`);
    if (v.length < n) return wrong('concept', 'The chain is missing a step.'); const i = v.findIndex((x, j) => x !== j);
    return i < 0 ? { ok: true } : wrong('concept', `Step ${i + 1} is out of place. What has to happen before “${p.items[v[i]]}”?`);
  }
};
E.gqText = (p, input) => { let v; try { v = JSON.parse(input); } catch (e) { return 'left blank'; } if (!v) return 'left blank'; const c = p.g && p.g.c;
  return p.type === 'shift' ? (v.c ? `${c[v.c].name || v.c} ${v.s > 0 ? p.up || 'right' : p.down || 'left'}` : 'nothing moved') : p.type === 'mark' ? p.pts.map(q => v[q.k] ? `(${v[q.k].join(', ')})` : '?').join('; ') : p.type === 'shade' ? v.map(i => p.areas.find(a => a.id === i)?.lab).join(' and ') || 'nothing' : p.type === 'build' ? 'Your graph' : v.map(i => i < p.items.length ? p.items[i] : p.extra[i - p.items.length]).join(' → '); };
E.gqAns = p => p.type === 'shift' ? (p.ans.c === 'none' ? 'No curve shifts.' : `${p.g.c[p.ans.c].name || p.ans.c} shifts ${p.ans.d > 0 ? p.up || 'right' : p.down || 'left'}.`) : p.type === 'mark' ? p.pts.map(q => `${p.pts.length > 1 ? q.lab + ': ' : ''}(${q.ans.map(x => +x.toFixed(2)).join(', ')})`).join('; ') : p.type === 'shade' ? 'Area ' + p.ans.map(i => p.areas.find(a => a.id === i).lab).join(' and ') : p.type === 'build' ? p.slots.map(s => `${s.lab}: ${s.opts[s.ans]}`).join('; ') : p.items.join(' → ');
E.gqRight = p => JSON.stringify(p.type === 'shift' ? { c: p.ans.c, s: p.ans.d } : p.type === 'mark' ? Object.fromEntries(p.pts.map(q => [q.k, q.ans])) : p.type === 'shade' ? p.ans : p.type === 'build' ? Object.fromEntries(p.slots.map(s => [s.k, s.ans])) : p.items.map((_, i) => i));
/* limits: a number, 'inf', '-inf' or 'dne' */
E.limOf = s => { s = String(s).trim().replace(/[−–—]/g, '-').replace(/∞|infinity|infty/gi, 'inf'); if (/^(dne|d\.n\.e\.?|undefined|none|(it )?does(n[’']t| not) exist)$/i.test(s)) return 'dne'; const m = /^([+-]?)\s*inf$/i.exec(s); return m ? (m[1] === '-' ? '-inf' : 'inf') : numOf(s); };
const limTex = v => v === 'dne' ? '\\text{does not exist}' : v === 'inf' ? '\\infty' : v === '-inf' ? '-\\infty' : String(+(+v).toPrecision(4));
/* check one answer box. input: string, {v,u} for units, or option index. Returns {ok, cat, msg} or {bad} if unreadable. */
E.checkPart = (p, input) => {
  const wrong = (cat, msg) => ({ ok: false, cat, msg });
  try {
    if (p.type === 'mc') {
      if (input == null || input === '') return { bad: 'Pick an option first.' };
      return +input === p.ans ? { ok: true } : wrong(p.cats?.[input] || p.cat || 'concept', p.why?.[input]);
    }
    const txt = p.type === 'num' && p.units ? input?.v : input;
    if (txt == null || !String(txt).trim()) return { bad: 'Fill in every box first.' };
    if (p.type === 'num') {
      const v = numOf(txt), tol = p.tol ?? 0.015, close = (a, b) => Math.abs(a - b) <= Math.max(tol * Math.abs(b), p.abs ?? 1e-9);
      if (p.units && !input.u) return { bad: 'Choose a unit too.' };
      const uok = !p.units || input.u === p.unit;
      if (close(v, p.ans)) return uok ? { ok: true } : wrong('units', 'The number is right. Check the unit.');
      for (const w of p.wrongs || []) if (close(v, w.v)) return wrong(w.cat, w.msg);
      if (p.ans !== 0 && close(-v, p.ans)) return wrong('dir', 'The size is right. Check the sign.');
      return wrong(p.cat || 'setup');
    }
    if (E.GQ[p.type]) { let v; try { v = JSON.parse(txt); } catch (e) { return { bad: 'Work on the graph first.' }; } return E.GQ[p.type](p, v, wrong); }
    if (p.type === 'fbd') {
      const a = JSON.parse(txt); if (!a.length) return { bad: 'Add at least one force first.' };
      const nm = f => (p.forces.find(x => x[0] === f)?.[1] || f).toLowerCase(), extra = a.filter(([f]) => !p.ans.some(x => x[0] === f)), miss = p.ans.filter(x => !a.some(y => y[0] === x[0])), turn = a.filter(([f, d]) => p.ans.some(x => x[0] === f && x[1] !== d));
      if (!extra.length && !miss.length && !turn.length) return { ok: true };
      const out = []; if (extra.length) out.push(`Take another look at the ${nm(extra[0][0])}. ${p.forces.find(x => x[0] === extra[0][0])?.[2] || 'What object would be exerting it?'}`); if (miss.length) out.push(`${miss.length === 1 ? 'One force is' : miss.length + ' forces are'} missing. What touches the object, and what pulls on it from a distance?`); if (turn.length) out.push(`Check the direction of the ${nm(turn[0][0])}.`);
      return wrong(extra.length || miss.length ? 'concept' : 'sign', out.join(' '));
    }
    if (p.type === 'iv') {
      const g = E.interval(txt), eq = (x, y) => x === y || near(x, y, 1e-3), A = p.ans; if (g.length === A.length && g.every((i, j) => eq(i[0], A[j][0]) && eq(i[1], A[j][1]))) return p.loose || g.every((i, j) => i[2] === A[j][2] && i[3] === A[j][3]) ? { ok: true } : wrong('domain', 'The endpoints are right. Check whether each one is included.');
      for (const w of p.wrongs || []) { const b = w.i; if (g.length === b.length && g.every((i, j) => eq(i[0], b[j][0]) && eq(i[1], b[j][1]))) return wrong(w.cat, w.msg); }
      return wrong(p.cat || 'concept');
    }
    if (p.type === 'lim') {
      const v = E.limOf(txt), eq = (a, b) => typeof a === 'string' || typeof b === 'string' ? a === b : near(a, b, p.tol ?? 1e-3);
      if (eq(v, p.ans) || (p.alt || []).some(a => eq(v, a))) return { ok: true };
      for (const w of p.wrongs || []) if (eq(v, w.v)) return wrong(w.cat, w.msg);
      return wrong(p.cat || 'concept');
    }
    if (p.type === 'set') {
      const got = NONE.test(txt) ? [] : String(txt).replace(/\bx\s*(=|≠|!=)/g, ' ').replace(/≠/g, ' ').split(/,|;|\band\b|\bor\b/i).filter(s => s.trim()).map(numOf);
      const u = got.filter((x, i) => got.findIndex(y => near(x, y)) === i), tol = p.tol ?? 1e-3, eq = (a, b) => near(a, b, tol);
      const miss = p.ans.filter(a => !u.some(x => eq(x, a))), extra = u.filter(x => !p.ans.some(a => eq(x, a)));
      if (!miss.length && !extra.length) return { ok: true };
      for (const w of p.wrongs || []) if (extra.some(x => eq(x, w.v)) || (w.miss != null && miss.some(x => eq(x, w.miss)))) return wrong(w.cat, w.msg);
      if (!extra.length) return wrong(p.cat || 'arith', u.length ? 'What you have is right, but one is missing.' : p.none);
      return wrong(p.cat || 'arith', miss.length ? null : 'You found the right one, but there’s an extra value.');
    }
    if (p.type === 'expr') {
      const a = E.parse(txt), o = { pos: p.pos };
      if (p.plusC) { /* an antiderivative: right if it differs from ours by a constant, and a constant C is there */
        const B = E.parse(p.ans), hasC = vars(a).has('c'), r = E.rng(91), d = [], v = [...vars(B)][0] || 'x'; let miss = 0;
        for (let i = 0; i < 160 && d.length < 14; i++) { const x = (p.pos || r() < .5 ? 1 : -1) * (i % 3 === 2 ? .02 + r() * .96 : .3 + r() * 4), q = ev(a, { [v]: x, c: 2 }), w = ev(B, { [v]: x }); if (Number.isFinite(w) && !Number.isFinite(q)) miss++; if (Number.isFinite(w) && Number.isFinite(q)) d.push([q - w, Math.max(1, Math.abs(w), Math.abs(q))]); }
        const flat = d.length >= 5 && d.every(e => Math.abs(e[0] - d[0][0]) < 1e-6 * Math.max(e[1], d[0][1]));
        if (flat && miss) return wrong('domain', 'Right for positive inputs. Your answer has no value for negative ones, so use an absolute value inside the log.');
        if (flat) return hasC || p.plusC === 2 ? { ok: true } : wrong('concept', 'The function is right, but there’s a whole family of answers. Add + C.');
        for (const w of p.wrongs || []) if (E.same({ t: '-', a, b: hasC ? { t: 'v', n: 'c' } : { t: 'n', v: 0 } }, w.e, o)) return wrong(w.cat, w.msg);
        return wrong(p.cat || 'arith', p.msg || 'Differentiate your answer. Do you get the original back?');
      }
      if (p.exact && !vars(a).size && !E.same(a, p.ans, o) && Math.abs(ev(a, {}) - ev(E.parse(p.ans), {})) < .006) return wrong('form', 'That’s close, but it’s a rounded decimal. Give the exact value, with roots or fractions.');
      if (!E.same(a, p.ans, o)) {
        for (const w of p.wrongs || []) if (E.same(a, w.e, o)) return wrong(w.cat, w.msg);
        if (E.same({ t: 'neg', a }, p.ans, o)) return wrong('dir', 'Everything is right except one overall minus sign.');
        return wrong(p.cat || 'arith');
      }
      if (p.factors && nFactors(a) < p.factors) return wrong('form', 'That’s equal to the original, but it isn’t fully factored yet.');
      if (p.finiteAt && p.finiteAt.some(x => !Number.isFinite(ev(a, { x })))) return wrong('form', 'That’s equal, but a common factor can still cancel.');
      if (p.trigs != null) { const trigs = n => n ? (/^(sin|cos|tan|sec|csc|cot)$/.test(n.t) ? 1 : 0) + trigs(n.a) + trigs(n.b) : 0; if (trigs(a) > p.trigs) return wrong('form', 'That’s equal, but it can be simplified further.'); }
      if (p.oneFrac && has(a, n => (n.t === '+' || n.t === '-') && (has(n.a, m => m.t === '/') || has(n.b, m => m.t === '/')))) return wrong('form', 'That’s equal. Now write it as a single fraction.');
      if (p.noNeg && has(a, n => n.t === '^' && bare(n.b).t === 'neg')) return wrong('form', 'That’s equal. Now rewrite it with positive exponents only.');
      if (p.noRootBelow && has(a, n => n.t === '/' && has(n.b, m => m.t === 'sqrt' || m.t === '^' && !Number.isInteger(ev(m.b, {}))))) return wrong('form', 'That’s equal, but there’s still a root in the denominator.');
      if (p.rad) { const bad = has(a, n => n.t === 'sqrt' && bare(n.a).t === 'n' && [4, 9, 16, 25, 36, 49, 64, 81, 100].some(k => bare(n.a).v % k === 0)); if (bad || !has(a, n => n.t === 'sqrt')) return wrong('form', 'That’s equal, but the root can be simplified further.'); }
      const isLog = n => ['ln', 'log', 'logb'].includes(n.t), logs = n => n ? (isLog(n) ? 1 : 0) + logs(n.a) + logs(n.b) : 0;
      if (p.expand && has(a, n => isLog(n) && has(n.a, m => ['*', '/', '^', 'sqrt'].includes(m.t)))) return wrong('form', 'That’s equal, but a log can still be split up.');
      if (p.oneLog && (logs(a) !== 1 || !isLog(bare(a)))) return wrong('form', 'That’s equal. Now write it as a single log with nothing in front.');
      return { ok: true };
    }
  } catch (e) { return { bad: e.message }; }
  return { bad: 'Unknown question type' };
};
E.showAns = p => p.show ? p.show : E.GQ[p.type] ? E.gqAns(p) : p.type === 'lim' ? '$' + limTex(p.ans) + '$' : p.type === 'fbd' ? E.fbdText(p, JSON.stringify(p.ans)) : p.type === 'iv' ? '$' + E.ivTex(p.ans) + '$' : p.type === 'mc' ? p.opts[p.ans] : p.type === 'set' ? (p.ans.length ? '$' + p.ans.map(x => (p.cat === 'domain' ? 'x\\neq ' : '') + +x.toFixed(4)).join(',\\; ') + '$' : 'none') : p.type === 'num' ? (p.ans < 0 ? '−' : '') + (p.pre || '') + Math.abs(+p.ans.toFixed(p.dp ?? 2)).toLocaleString('en-US') + (p.post || '') : '$' + E.toTex(E.parse(p.ans)) + (p.plusC === 1 ? '+C' : '') + '$';

/* ---------- LaTeX and text ---------- */
/* Colour and tap tags: \qD demand or benefit, \qS supply or cost, \qP price or the answer, \qQ quantity,
   \qG gain, \qL loss. \mv{key}{...} marks a term that slides between steps. */
const Q = { D: 1, S: 1, P: 1, Q: 1, G: 1, L: 1 };
const MAC = { '\\mv': '\\htmlClass{mv mv-#1}{#2}' };
for (const k in Q) MAC['\\q' + k] = '\\htmlClass{qq q-' + k + '}{#1}';
const PLAIN = { '\\mv': '#2' }; for (const k in Q) PLAIN['\\q' + k] = '#1';
const esc = E.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
E.tex = (src, display, mine = true) => G.katex.renderToString(src, { displayMode: !!display, throwOnError: !!E.strict, strict: false, trust: mine, macros: { ...(mine ? MAC : PLAIN) } });
/* Remove the colour tags so copied LaTeX works anywhere. */
E.plainTex = s => { let m; const re = /\\(mv|q[DSPQGL])\s*\{/; while ((m = re.exec(s))) { const grab = i => { let d = 1, j = i; while (d && j < s.length) { const c = s[j++]; if (c === '{') d++; else if (c === '}') d--; } return [s.slice(i, j - 1), j]; }; let [b, e] = grab(m.index + m[0].length); if (m[1] === 'mv') [b, e] = grab(s.indexOf('{', e) + 1); const l = s.slice(0, m.index); s = l + (/\\[a-z]+$/i.test(l) && /^[a-z]/i.test(b) ? ' ' : '') + b + s.slice(e); } return s; };
/* plain words for logs: formula marks go, money signs stay */
E.flat = s => E.plainTex(String(s)).replace(/\$(?!\.?\d)/g, '').replace(/\*\*/g, '');
/* Small text format: $inline$, $$display$$, **bold**, "- " lists, | a | b | tables, blank line = new paragraph. Always escapes. */
E.md = (src, mine = true) => {
  const keep = [], hold = h => '\u0001' + (keep.push(h) - 1) + '\u0002';
  let s = String(src ?? '').replace(/[\u0001\u0002]/g, '');
  if (!mine) s = s.replace(/\\\[([\s\S]+?)\\\]/g, '$$$$$1$$$$').replace(/\\\(([\s\S]+?)\\\)/g, '$$$1$$');
  const tx = (t, d) => { try { return hold(d ? '<span class="eq scroll">' + E.tex(t, 1, mine) + '</span>' : E.tex(t, 0, mine)); } catch (e) { if (E.strict) throw e; return hold('<code>' + esc(t) + '</code>'); } };
  /* a dollar sign right before a digit is money, so $5 needs no escaping and formulas never start with a digit */
  s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => tx(t, 1)).replace(/\\\$|\$(?=\d|\.\d)/g, () => hold('$')).replace(/\$([^$\n]+?)\$/g, (_, t) => tx(t, 0));
  s = esc(s).replace(/(^|[\s(*])-(?=\d)/g, '$1−').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^#{1,4} +(.+)$/gm, '<b>$1</b>');
  s = s.split(/\n\s*\n/).map(b => { const L = b.trim().split('\n'); if (!L[0]) return ''; if (L.length > 2 && L.every(l => /^\s*\|.*\|\s*$/.test(l)) && /^[\s|:-]+$/.test(L[1])) { const row = (l, t) => '<tr>' + l.trim().slice(1, -1).split('|').map((c, i) => i && t === 'td' ? `<td>${c.trim()}</td>` : `<th scope="${t === 'th' ? 'col' : 'row'}">${c.trim()}</th>`).join('') + '</tr>'; return '<div class="scroll"><table class="tb">' + row(L[0], 'th') + L.slice(2).map(l => row(l, 'td')).join('') + '</table></div>'; } const out = []; let li = []; const fl = () => { if (li.length) { out.push('<ul>' + li.map(x => '<li>' + x + '</li>').join('') + '</ul>'); li = []; } }; let tx = []; const ft = () => { if (tx.length) { out.push('<p>' + tx.join('<br>') + '</p>'); tx = []; } }; for (const l of L) { const m = /^\s*(?:[-*]|\d+\.)\s+(.*)/.exec(l); if (m) { ft(); li.push(m[1]); } else { fl(); tx.push(l); } } fl(); ft(); return out.join(''); }).join('');
  const block = i => keep[i].startsWith('<span class="eq');
  s = s.replace(/&#39;/g, '’').replace(/(\d) (m|s|h|km|cm|cm\/s|m\/s|km\/h)(?![\w²/])/g, '$1\u00a0$2');
  s = s.replace(/<br>\u0001(\d+)\u0002/g, (m, i) => block(i) ? m.slice(4) : m).replace(/\u0001(\d+)\u0002<br>/g, (m, i) => block(i) ? m.slice(0, -4) : m);
  /* punctuation after an equation goes inside its last unbreakable piece, so it can't start a line alone */
  s = s.replace(/\u0001(\d+)\u0002((?:’s)?[.,;:!?)]*)/g, (m, i, q) => q && !block(i) && /<\/span><\/span><\/span>$/.test(keep[i]) ? keep[i].slice(0, -21) + '<span class="pq">' + q + '</span></span></span></span>' : m);
  return s.replace(/\u0001(\d+)\u0002/g, (_, i) => keep[i]);
};
E.mi = (s, mine) => E.md(s, mine).replace(/^<p>([\s\S]*)<\/p>$/, (m, a) => a.includes('<p>') ? m : a);

/* one line of a solution: a formula, or plain words when it starts with ~ */
E.ln = t => { if (t[0] === '~') return E.md(t.slice(1)); try { return E.tex(t, 1); } catch (e) { if (E.strict) throw e; return '<code>' + esc(t) + '</code>'; } };

/* ---------- dates and review schedule ---------- */
E.day = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const toD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
E.date = toD; E.add = (s, n) => { const d = toD(s); d.setDate(d.getDate() + n); return E.day(d); };
E.diff = (a, b) => Math.round((toD(b) - toD(a)) / 864e5);
/* Work out one skill's state from its attempts alone. Only first tries count; a hint makes it assisted.
   Miss: retry next day, then 3, 7 and 21 days. Demonstrated: two independent correct answers, 7+ days apart, no later miss. */
const GAPS = [1, 3, 7, 21];
E.skill = list => {
  const L = list.slice().sort((a, b) => a.at - b.at), s = { n: L.length, ind: 0, status: 'none', due: null, why: '', sure: false, open: null, first: null };
  let step = -1, firstOk = null, dem = false;
  for (const a of L) {
    const ind = a.ok && !a.hint;
    if (ind) s.ind++;
    if (!ind) { step = 0; s.due = E.add(a.day, 1); s.open = a; s.sure = !a.ok && a.conf === 2; s.why = a.ok ? 'You needed a hint last time' : s.sure ? 'You were certain, and it was wrong' : 'You missed this last time'; firstOk = null; dem = false; continue; }
    if (firstOk && E.diff(firstOk, a.day) >= 7) dem = true; if (!firstOk) firstOk = a.day;
    if (step >= 0) { if (a.day >= s.due) { step++; s.sure = false; if (step < GAPS.length) { s.due = E.add(a.day, GAPS[step]); s.why = 'Spaced check after a correct retry'; } else { step = -1; s.due = null; } if (step >= 1 || step < 0) s.open = null; } }
    else if (!dem) { s.due = E.add(firstOk, 7); s.why = 'Confirm it still holds a week later'; }
    else s.due = null;
  }
  s.status = !L.length ? 'none' : dem ? 'demonstrated' : s.open ? 'repair' : 'learning';
  return s;
};
G.E = E; if (typeof module !== 'undefined') module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);

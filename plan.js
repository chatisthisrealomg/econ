/* The schedule: every lesson with its topic number and date, the weeks, the units and the exam dates.
   Lessons fall on Mondays, Wednesdays and Fridays, one Micro and one Macro. */
{
const U = {
  micro: ['', 'Basic economic concepts', 'Supply and demand', 'Production, cost and perfect competition', 'Imperfect competition', 'Factor markets', 'Market failure and government'],
  macro: ['', '', 'Economic indicators and the business cycle', 'National income and price determination', 'Financial sector', 'Long-run consequences of stabilization policies', 'Open economy: trade and finance'] };
const T = {
  u: ['1.1 Scarcity', '1.2 Who decides what gets made', '1.3 The production possibilities curve', '1.4 Comparative advantage and trade', '1.5 Weighing costs and benefits', '1.6 Thinking at the margin'],
  mi: ['2.1 Demand', '2.2 Supply', '2.3 Price elasticity of demand', '2.4 Price elasticity of supply', '2.5 Income and cross-price elasticity', '2.6 Equilibrium and surplus', '2.7 When markets change', '2.8 Price controls, taxes and quotas', '2.9 Trade and tariffs', 'D2 Unit 2 graph drill',
    '3.1 The production function', '3.2 Short-run costs', '3.3 Long-run costs', '3.4 Two kinds of profit', '3.5 Where profit is largest', '3.6 Shut down, stay or enter', '3.7 Perfect competition', 'D3 Unit 3 graph drill',
    '4.1 When firms can set prices', '4.2 Monopoly', '4.3 Price discrimination', '4.4 Monopolistic competition', '4.5 Oligopoly and game theory', 'D4 Unit 4 graph drill',
    '5.1 Hiring and factor markets', '5.2 Shifts in labor markets', '5.3 How many workers to hire', '5.4 Monopsony', 'D5 Unit 5 graph drill',
    '6.1 When markets get it right', '6.2 Externalities', '6.3 Public and private goods', '6.4 Fixing monopoly and market failure', '6.5 Inequality', 'D6 Unit 6 graph drill', 'DX All of Micro, mixed graphs'],
  ma: ['2.1 The circular flow and GDP', '2.2 What GDP leaves out', '2.3 Unemployment', '2.4 Price indexes and inflation', '2.5 Who inflation hurts', '2.6 Real and nominal GDP', '2.7 The business cycle',
    '3.1 Aggregate demand', '3.2 Multipliers', '3.3 Short-run aggregate supply', '3.4 Long-run aggregate supply', '3.5 AD–AS equilibrium and gaps', '3.6 Shocks in the short run', '3.7 Long-run self-adjustment', '3.8 Fiscal policy', '3.9 Automatic stabilizers',
    '4.1 Financial assets', '4.2 Real and nominal interest rates', '4.3 What counts as money', '4.4 How banks create money', '4.5 The money market', '4.6 Monetary policy', '4.7 The loanable funds market',
    '5.1 Policy mixes in the short run', '5.2 The Phillips curve', '5.3 Money growth and inflation', '5.4 Deficits and the national debt', '5.5 Crowding out', '5.6 Economic growth', '5.7 Policies for growth',
    '6.1 Balance of payments', '6.2 Exchange rates', '6.3 The foreign exchange market', '6.4 What moves exchange rates', '6.5 Exchange rates and net exports', '6.6 Interest rates and capital flows'] };
const days = []; for (let d = '2026-12-30'; d <= '2027-05-07'; d = E.add(d, 1)) if ([1, 3, 5].includes(E.date(d).getDay()) && d !== '2027-01-01') days.push(d);
const P = window.PLAN = []; let n = 0;
const add = (pre, subj, list, from, per) => list.forEach((t, i) => { const [code, ...w] = t.split(' '), set = /^D/.test(code); P.push({ id: pre + code.replace('.', '').toLowerCase(), code: set ? '' : code, title: w.join(' '), subj, unit: set ? (code === 'DX' ? 0 : +code[1]) : +code[0], day: days[from + Math.floor(i / per)], shared: pre === 'u' ? 1 : 0, set: set ? 1 : 0, n: n++ }); });
add('u', 'micro', T.u, 0, 2); add('mi', 'micro', T.mi, 3, 1); add('ma', 'macro', T.ma, 3, 1);
/* a lesson file gives the content; the plan gives the number, title and date */
window.LESSONS = []; window.SKILLS = {}; window.SETS = [];
window.LESSON = o => { const p = P.find(p => p.id === o.id); if (!p) throw Error('No plan for ' + o.id); const l = { ...p, set: undefined, skills: [o.id], sym: {}, forms: [], ...o }; LESSONS.push(l);
  const W = l.pool; SKILLS[l.id] = { id: l.id, name: o.skill || l.title, subj: l.subj, unit: l.unit, day: l.day, nudge: l.nudge, size: W.length, g: (r, lv) => { const q = W[Math.floor(r() * W.length)], z = typeof q === 'function' ? q(r, lv) : q; return { ...z }; } };
  l.prac.forEach(q => { if (!q.g) q.skill = q.skill || l.id; }); };
const EX = { '2027-05-04': ['AP Microeconomics exam', 'micro', 'Session 2, usually 12 noon'], '2027-05-07': ['AP Macroeconomics exam', 'macro', 'Session 2, usually 12 noon'] };
const weeks = []; [...new Set([...days, ...Object.keys(EX)])].sort().forEach(d => { const m = E.add(d, -((E.date(d).getDay() + 6) % 7)); let w = weeks.find(w => w.m === m); if (!w) weeks.push(w = { m, days: [] }); w.days.push({ d }); });
const sh = d => E.date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
weeks.forEach((w, i) => { w.n = i + 1; const a = w.days[0].d, b = w.days[w.days.length - 1].d; w.range = a === b ? sh(a) : a.slice(5, 7) === b.slice(5, 7) ? `${sh(a)} to ${+b.slice(8)}` : `${sh(a)} to ${sh(b)}`; const u = s => [...new Set(P.filter(p => p.subj === s && p.unit && w.days.some(d => d.d === p.day)).map(p => p.unit))], a1 = u('micro'), b1 = u('macro'); w.title = !a1.length && !b1.length ? (a >= '2027-05-03' ? 'Exam week' : a >= '2027-03-29' ? 'Practice and mock exams' : '') : a1[0] === 1 && !b1.length ? 'Unit 1, for both courses' : [a1.length ? (a1[0] === 1 ? 'Unit 1' : 'Micro Unit ' + a1.join(' and ')) : '', b1.length ? 'Macro Unit ' + b1.join(' and ') : ''].filter(Boolean).join(', '); });
window.CALENDAR = { weeks, units: U, exams: EX, days };
}
/* short ways to write questions. MC: right answer first in the list; the order is shuffled the same way every time. */
const MC = (prompt, opts, why = [], o = {}) => { const k = opts.map((_, i) => i); let h = 11; for (const c of prompt + opts[0]) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; const m = E.rng(Math.abs(h)).shuffle(k); return { prompt, parts: [{ type: 'mc', opts: m.map(i => opts[i]), ans: m.indexOf(0), why: m.map(i => i ? why[i - 1] || '' : ''), cat: o.cat }], hint: o.hint || '', sol: o.sol || '', ...(o.fig ? { fig: o.fig } : {}), ...(o.tag ? { tag: o.tag } : {}) }; };
const N = (label, ans, o = {}) => ({ label, type: 'num', ans, tol: .006, ...o });
const Q = (prompt, parts, sol, o = {}) => ({ prompt, parts: [].concat(parts), sol, hint: '', ...o });
const ask = (label, ans, o) => N(label, ans, o);
const GRAPHS = window.GRAPHS = [], GR = (id, subj, name, l, g, say, labels) => GRAPHS.push({ id, subj, name, l, g, say, labels });

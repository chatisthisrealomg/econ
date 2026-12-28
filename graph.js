/* The chalkboard. FIGS[name](host, options) draws a figure into host.
   FIGS.model is the main one: a graph described by data (curves, points, areas) with sliders, buttons and dragging.
   FIGS.graph is the same thing standing still. GQ draws the graph questions: shift, mark, shade, build and chain.
   A graph spec: { x, y: axis names, xr, yr: [from, to], tx, ty: numbers to print, c: { D: curve }, areas, pts, notes }.
   A curve: { k: colour, lab, name, f: x => y | pts: [[x, y], ...] | v: x (vertical) | hz: y (flat), s: shift, r: [from, to], ghost, dash, at }.
   Colours: D demand and benefit, S supply and cost, P price and answers, M marginal revenue, A averages, W white. */
(function () {
'use strict';
const F = window.FIGS = {}, esc = t => E.esc(t);
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), snap = (v, s) => Math.round(v / s) * s;
const f1 = (n, d = 1) => { let s = (+n).toFixed(d); if (s.includes('.')) s = s.replace(/\.?0+$/, ''); return s === '-0' ? '0' : s.replace(/\B(?=(\d{3})+(?!\d))/, ','); };
const usd = (n, d = 2) => (n < -1e-9 ? '−' : '') + '$' + (Math.abs(n - Math.round(n)) < 1e-9 ? f1(Math.abs(n), 0) : Math.abs(n).toFixed(d));
const mn = t => String(t).replace(/-(?=\d)/g, '−');
let uid = 0;
/* chalk text: P_1 prints a small 1 below the line */
const sub = t => esc(mn(t)).replace(/_(?:\{([^}]+)\}|(\w))/g, (_, a, b) => `<tspan dy="5" font-size=".68em">${a || b}</tspan><tspan dy="-5">\u200b</tspan>`);
const plain = t => String(t).replace(/[_{}]/g, '');
const wide = (t, z) => plain(t).length * z * .47 + 4;
const text = (x, y, t, k = 'W', an = 'middle', z = 20) => `<text class="ch t${k}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${an}" style="font-size:${z}px">${sub(t)}</text>`;
const chalk = (d, k, w = 5, x = '') => `<path class="s${k}" d="${d}" stroke-width="${w}" ${x}/>` + (x.includes('dash') || w < 3 ? '' : `<path class="dust" d="${d}" stroke-width="${(w / 4).toFixed(1)}"/>`);
const arrow = (x1, y1, x2, y2, k = 'P', w = 4) => { const L = Math.hypot(x2 - x1, y2 - y1); if (L < 5) return ''; const u = (x2 - x1) / L, v = (y2 - y1) / L, h = 11; return chalk(`M${x1} ${y1}L${x2} ${y2}`, k, w) + chalk(`M${x2 - u * h - v * h * .7} ${y2 - v * h + u * h * .7}L${x2} ${y2}L${x2 - u * h + v * h * .7} ${y2 - v * h - u * h * .7}`, k, w); };

/* ---------- curves ---------- */
const val = (c, x) => { const s = c.s || 0; if (c.hz != null) return c.hz + (c.up || 0); if (c.f) return c.f(x - s) + (c.up || 0); const p = c.pts; x -= s; if (!p) return NaN; let i = 1; while (i < p.length - 1 && x > p[i][0]) i++; const [a, b] = [p[i - 1], p[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) + (c.up || 0); };
const line = (x1, y1, x2, y2) => ({ pts: [[x1, y1], [x2, y2]] });
/* where two curves cross, between x = a and x = b */
const cross = (c, d, a = 0, b = 100) => { if (c.v != null) return [c.v + (c.s || 0), val(d, c.v + (c.s || 0))]; if (d.v != null) return cross(d, c); const g = x => val(c, x) - val(d, x); let lo = a, hi = b, gl = g(lo); if (gl * g(hi) > 0) return null; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (g(m) * gl <= 0) hi = m; else { lo = m; gl = g(m); } } return [(lo + hi) / 2, val(c, (lo + hi) / 2)]; };
const range = (c, g) => { if (c.r) return [c.r[0] + (c.s || 0), c.r[1] + (c.s || 0)]; if (c.pts) return [c.pts[0][0] + (c.s || 0), c.pts[c.pts.length - 1][0] + (c.s || 0)]; return g.xr; };

/* ---------- one graph in a box ---------- */
const frame = (g, w, h, ox = 0) => { const num = (g.ty || []).length, L = ox + (num ? 48 : 34), R = ox + w - 16, T = g.title ? 58 : 34, B = h - ((g.tx || []).length ? 50 : 32), [x0, x1] = g.xr, [y0, y1] = g.yr; return { L, R, T, B, X: x => L + (x - x0) / (x1 - x0) * (R - L), Y: y => B - (y - y0) / (y1 - y0) * (B - T), ix: p => x0 + (p - L) / (R - L) * (x1 - x0), iy: p => y0 + (B - p) / (B - T) * (y1 - y0) }; };
const paint = (g, w, h, ox = 0) => {
  const a = frame(g, w, h, ox), id = 'cl' + ++uid, box = []; let o = `<clipPath id="${id}"><rect x="${a.L}" y="${a.T - 6}" width="${a.R - a.L + 4}" height="${a.B - a.T + 6}"/></clipPath>`, under = '', mid = '', dots = '', top = '', labs = [];
  /* a label takes the first spot that touches no other label and no line; failing that, the spot that touches least */
  const ink = [], put = (x, y, t, k, tries, z = 20) => { const W = wide(t, z), H = z; let best = null; for (const [dx, dy, an] of tries) { const l = an === 'end' ? x + dx - W : an === 'middle' ? x + dx - W / 2 : x + dx, u = y + dy - H * .78, b = [l, u, l + W, u + H], out = l < ox + 1 || l + W > ox + w - 1 || u < 0 || u + H > h, hit = box.filter(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]).length, on = ink.filter(p => p[0] > l - 2 && p[0] < l + W + 2 && p[1] > u - 1 && p[1] < u + H + 1).length, bad = (out ? 200 : 0) + hit * 40 + on; if (!best || bad < best.bad) best = { bad, b, dx, dy, an }; if (!bad) break; } box.push(best.b); top += text(x + best.dx, y + best.dy, t, k, best.an, z); };
  if (g.title) { top += text((a.L + a.R) / 2, 22, g.title, 'W', 'middle', 22); box.push([a.L, 0, a.R, 26]); }
  const yw = wide(g.y, 18); top += text(ox + 6, a.T - 14, g.y, 'W', 'start', 18); box.push([ox + 6, a.T - 30, ox + 6 + yw, a.T - 10]);
  top += text(a.R, h - 6, g.x, 'W', 'end', 18); box.push([a.R - wide(g.x, 18), h - 22, a.R, h]);
  (g.tx || []).forEach(t => { const [v, s] = Array.isArray(t) ? t : [t, f1(t, 2)], x = a.X(v); o += `<path class="sW" d="M${x} ${a.B}v5" stroke-width="2"/>`; top += `<text class="nm" x="${x}" y="${a.B + 19}" text-anchor="middle">${mn(s)}</text>`; box.push([x - s.length * 4, a.B + 8, x + s.length * 4, a.B + 21]); });
  (g.ty || []).forEach(t => { const [v, s] = Array.isArray(t) ? t : [t, (g.pre || '') + f1(t, 2) + (g.post || '')], y = a.Y(v); o += `<path class="sW" d="M${a.L - 5} ${y}h5" stroke-width="2"/>`; top += `<text class="nm" x="${a.L - 8}" y="${y + 5}" text-anchor="end">${mn(s)}</text>`; box.push([a.L - 10 - s.length * 8, y - 8, a.L - 4, y + 8]); });
  (g.areas || []).forEach(q => { if (!q || q.p.length < 3) return; const d = 'M' + q.p.map(p => `${a.X(p[0]).toFixed(1)} ${a.Y(p[1]).toFixed(1)}`).join('L') + 'Z'; under += `<path class="ar a${q.k || 'P'}${q.on ? ' on' : ''}" d="${d}" ${q.id ? `data-area="${q.id}"` : ''}/>`; if (q.lab) { const n = q.p.length, c = q.at || [q.p.reduce((s, p) => s + p[0], 0) / n, q.p.reduce((s, p) => s + p[1], 0) / n], x = a.X(c[0]), y = a.Y(c[1]); labs.push(() => put(x, y + 7, q.lab, 'W', [[0, 0, 'middle'], [0, -12, 'middle'], [0, 14, 'middle'], [-16, 0, 'middle'], [18, 0, 'middle']], q.z || 18)); } });
  for (const key in g.c || {}) {
    const c = g.c[key]; if (!c || c.hide) continue; const k = c.k || 'W', w0 = c.w || (c.ghost ? 2 : 5), ex = c.ghost || c.dash ? 'stroke-dasharray="7 8"' : ''; let d = '', P = [];
    if (c.v != null) { const x = c.v + (c.s || 0); P = [[x, c.r ? c.r[0] : g.yr[0]], [x, c.r ? c.r[1] : g.yr[1] * .97 + g.yr[0] * .03]]; }
    else if (c.pts && !c.f) { P = c.pts.map(p => [p[0] + (c.s || 0), p[1] + (c.up || 0)]); }
    else { const [r0, r1] = range(c, g), n = c.hz != null ? 1 : 70; for (let i = 0; i <= n; i++) { const x = r0 + (r1 - r0) * i / n, y = val(c, x); if (Number.isFinite(y)) P.push([x, y]); } }
    d = 'M' + P.map(p => `${a.X(p[0]).toFixed(1)} ${a.Y(clamp(p[1], g.yr[0] - (g.yr[1] - g.yr[0]), g.yr[1] * 2 + 1)).toFixed(1)}`).join('L');
    for (let i = 1; i < P.length; i++) { const x1 = a.X(P[i - 1][0]), y1 = a.Y(P[i - 1][1]), x2 = a.X(P[i][0]), y2 = a.Y(P[i][1]), n = Math.min(60, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 6)); for (let j = 0; j <= n; j++) ink.push([x1 + (x2 - x1) * j / n, y1 + (y2 - y1) * j / n]); }
    mid += `<g ${c.ghost ? 'opacity=".75"' : ''}>${chalk(d, k, w0, ex)}</g>`; if (c.drag) mid += `<path d="${d}" class="hit" data-c="${key}"/>`;
    if (c.lab) { const PP = P.length > 9 ? P : P.flatMap((p, i) => i ? Array.from({ length: 40 }, (_, j) => [P[i - 1][0] + (p[0] - P[i - 1][0]) * (j + 1) / 40, P[i - 1][1] + (p[1] - P[i - 1][1]) * (j + 1) / 40]) : [p]), I = PP.filter(p => p[0] >= g.xr[0] - 1e-9 && p[0] <= g.xr[1] + 1e-9 && p[1] >= g.yr[0] - 1e-9 && p[1] <= g.yr[1] * 1.0001), e = c.at === 'start' ? I[0] : I[I.length - 1]; if (e) { const x = a.X(e[0]), y = a.Y(e[1]), Z = c.ghost ? 16 : 20; labs.push(() => put(x, y, c.lab, k, c.v != null ? [[8, 16, 'start'], [-8, 16, 'end'], [8, 34, 'start'], [-8, 34, 'end']] : c.at === 'start' ? [[8, -10, 'start'], [8, 24, 'start'], [26, -8, 'start'], [26, 26, 'start'], [8, -28, 'start'], [8, 44, 'start'], [50, -10, 'start']] : [[-2, -9, 'end'], [-2, 23, 'end'], [-20, -12, 'end'], [-20, 27, 'end'], [8, -8, 'start'], [8, -26, 'start'], [-2, -30, 'end'], [-2, 42, 'end'], [-46, -10, 'end'], [-46, 28, 'end'], [10, -44, 'start'], [-70, -22, 'end']], Z)); } }
  }
  (g.pts || []).forEach(p => { if (!p) return; const x = a.X(p.x), y = a.Y(p.y), k = p.k || 'P'; if (p.drop !== 0) { if (p.drop !== 'x') under += `<path class="s${k}" d="M${a.L} ${y}H${x}" stroke-width="2" stroke-dasharray="4 6"/>`; if (p.drop !== 'y') under += `<path class="s${k}" d="M${x} ${y}V${a.B}" stroke-width="2" stroke-dasharray="4 6"/>`; }
    dots += p.h ? `<g data-h="${p.h}" class="knob"><circle cx="${x}" cy="${y}" r="17" class="halo f${k}"/><circle cx="${x}" cy="${y}" r="8" class="f${k}"/></g>` : p.dot === 0 ? '' : `<circle cx="${x}" cy="${y}" r="${p.r || 6.5}" class="f${k}"/>`; box.push([x - 8, y - 8, x + 8, y + 8]);
    if (p.lab) labs.push(() => put(x, y, p.lab, k, p.side === 'l' ? [[-11, -8, 'end'], [-11, 22, 'end'], [12, -8, 'start']] : [[12, -8, 'start'], [12, 24, 'start'], [-11, -8, 'end'], [-11, 24, 'end'], [0, -20, 'middle'], [0, 34, 'middle']]));
    if (p.yl) labs.unshift(() => put(a.L, y, p.yl, k, [[-6, 6, 'end'], [6, -6, 'start'], [6, 18, 'start']], 17)); if (p.xl) labs.unshift(() => put(x, a.B, p.xl, k, [[0, 19, 'middle'], [0, 22, 'middle'], [8, -7, 'start'], [-8, -7, 'end']], 17)); });
  (g.arrows || []).forEach(q => { if (q) mid += arrow(a.X(q[0]), a.Y(q[1]), a.X(q[2]), a.Y(q[3]), q[4] || 'P'); });
  (g.notes || []).forEach(q => { if (q) labs.push(() => put(a.X(q.x), a.Y(q.y), q.t, q.k || 'P', [[0, 0, q.an || 'middle'], [0, -18, q.an || 'middle'], [0, 20, q.an || 'middle']], q.z || 18)); });
  for (let y = a.T; y < a.B; y += 7) ink.push([a.L, y]); for (let x = a.L; x < a.R; x += 7) ink.push([x, a.B]);
  labs.forEach(f => f());
  return { a, html: o + `<g clip-path="url(#${id})">${under}</g>` + chalk(`M${a.L} ${a.T - 4}V${a.B}H${a.R + 4}`, 'W', 3.5) + `<g clip-path="url(#${id})">${mid}</g>` + dots + top };
};
/* one or two graphs; two sit side by side when there is room */
const panels = (G, w, h1) => { const gs = Array.isArray(G) ? G : [G], n = gs.length, row = n > 1 && w >= 520, pw = row ? (w - 14 * (n - 1)) / n : w, H = row || n === 1 ? h1 : h1 * n + 14; let html = '', A = []; gs.forEach((g, i) => { const ox = row ? i * (pw + 14) : 0, r = paint(g, pw, h1, ox); html += row || !i ? r.html : `<g transform="translate(0 ${i * (h1 + 14)})">${r.html}</g>`; A.push({ ...r.a, g, ox, oy: row ? 0 : i * (h1 + 14), w: pw, h: h1 }); }); return { html, A, H }; };
const boxH = w => w < 420 ? 268 : w < 700 ? 300 : 340;

/* ---------- a live figure: state, sliders, buttons, dragging, a line of reading ---------- */
function live(host, o) {
  const s = { ...o.state }, id = 'fg' + ++uid; let raf = 0, dead = false, A = [];
  host.innerHTML = `<div class="board">${o.html != null ? '<div class="bh"></div>' : `<svg role="img" aria-label="${esc(o.alt || 'Graph')}"></svg>`}${o.ctl || o.btns ? `<div class="ledge">${(o.ctl || []).map(c => `<label for="${id + c.k}"><span>${c.label}</span><output id="${id + c.k}o"></output><input type="range" class="c${c.c || 'W'}" id="${id + c.k}" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.step || 1}"></label>`).join('')}${o.btns ? `<div class="btns">${o.btns.map((_, i) => `<button type="button" class="soft" data-b="${i}"></button>`).join('')}</div>` : ''}</div>` : ''}</div>${o.read ? '<div class="read" aria-live="polite"></div>' : ''}`;
  const svg = host.querySelector('svg'), rd = host.querySelector('.read'), bh = host.querySelector('.bh'), bd = host.firstChild; let last = '';
  const draw = () => {
    if (dead) return; const w = Math.max(250, bd.clientWidth - 20);
    if (bh) { const h = o.html(s, w); if (h !== last) { const f = document.activeElement, k = f && bh.contains(f) && f.dataset.f; bh.innerHTML = last = h; if (k) { const e = bh.querySelector(`[data-f="${k}"]`); e && e.focus({ preventScroll: true }); } } }
    else { let H, inner; if (o.g) { const r = panels(o.g(s, w), w, typeof o.h === 'function' ? o.h(w) : o.h || boxH(w)); A = r.A; H = r.H; inner = r.html; } else { H = typeof o.h === 'function' ? o.h(w) : o.h; inner = o.draw(s, w, H); } svg.setAttribute('viewBox', `0 0 ${w} ${H}`); svg.style.height = H + 'px'; svg.innerHTML = inner; }
    (o.ctl || []).forEach(c => { const i = host.querySelector('#' + id + c.k); if (+i.value !== s[c.k]) i.value = s[c.k]; const t = (c.fmt || (v => f1(v, 2) + (c.unit || '')))(s[c.k], s); host.querySelector('#' + id + c.k + 'o').textContent = mn(t); i.setAttribute('aria-valuetext', t); i.disabled = !!(c.off && c.off(s)); });
    (o.btns || []).forEach((b, i) => { const el = host.querySelector(`[data-b="${i}"]`); el.textContent = typeof b.t === 'function' ? b.t(s) : b.t; el.hidden = !!(b.hide && b.hide(s)); if (b.on) el.setAttribute('aria-pressed', !!b.on(s)); });
    if (rd) rd.innerHTML = E.md(o.read(s));
  };
  const change = f => { const old = { ...s }; f(); o.change && o.change(s, old); draw(); o.onset && o.onset(s); };
  host.addEventListener('input', e => { const k = e.target.dataset.k; if (k && e.target.type === 'range') { cancelAnimationFrame(raf); change(() => s[k] = +e.target.value); } });
  const play = (dur, step, done) => { cancelAnimationFrame(raf); if (calm()) { step(1); done && done(); draw(); return; } const t0 = performance.now(), go = t => { if (dead || !host.isConnected) return; const u = clamp((t - t0) / dur, 0, 1); step(u); if (u === 1) done && done(); draw(); if (u < 1) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); };
  /* glide to new values, so a shift is seen and not just swapped */
  const to = (goal, dur = 900) => { const from = { ...s }, z = u => u * u * (3 - 2 * u); play(dur, u => { for (const k in goal) s[k] = typeof goal[k] === 'number' ? from[k] + (goal[k] - from[k]) * z(u) : goal[k]; }); };
  host.addEventListener('click', e => { const b = e.target.closest('[data-b]'), f = e.target.closest('[data-f]'); if (b) { cancelAnimationFrame(raf); o.btns[b.dataset.b].f(s, play, to); o.change && o.change(s, s); draw(); o.onset && o.onset(s); } else if (f && o.tap) change(() => o.tap(s, f.dataset.f)); });
  if (svg && (o.drags || o.move)) {
    let h = null; svg.style.touchAction = 'pan-y'; svg.classList.add('drag');
    const at = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, pan = (x, y) => A.find(a => x >= a.ox - 7 && x <= a.ox + a.w + 7 && y >= a.oy && y <= a.oy + a.h) || A[0];
    svg.addEventListener('pointerdown', e => { const [x, y] = at(e); let best = null, bd2 = 34; svg.querySelectorAll('[data-h]').forEach(n => { const r = n.getBoundingClientRect(), R = svg.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - R.left - x, r.top + r.height / 2 - R.top - y); if (d < bd2) { bd2 = d; best = { h: n.dataset.h }; } });
      if (!best) { const c = e.target.closest('[data-c]'); if (c) best = { c: c.dataset.c }; } if (!best) return; cancelAnimationFrame(raf); const dk = best.c && (o.drags || {})[best.c]; if (dk && dk.pick) change(() => dk.pick(s)); h = { ...best, x, y, s: { ...s }, a: pan(x, y) }; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    svg.addEventListener('pointermove', e => { if (!h) return; const [x, y] = at(e), a = h.a; change(() => { if (h.h && o.move) o.move(s, h.h, a.ix(x), a.iy(y - a.oy), a); const d = h.c && (o.drags || {})[h.c]; if (d) { const c = (o.ctl || []).find(c => c.k === d.k) || d, v = d.y ? h.s[d.k] + (a.iy(y) - a.iy(h.y)) * (d.m || 1) : h.s[d.k] + (a.ix(x) - a.ix(h.x)) * (d.m || 1); s[d.k] = clamp(snap(v, c.step || 1), c.min, c.max); } }); });
    const up = () => h = null; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up); svg.addEventListener('touchmove', e => { if (h) e.preventDefault(); }, { passive: false });
  }
  if (svg && o.area) svg.addEventListener('click', e => { const a = e.target.closest('[data-area]'); a && change(() => o.area(s, a.dataset.area)); });
  const ro = new ResizeObserver(() => { if (!host.isConnected) { dead = true; ro.disconnect(); return; } draw(); }); ro.observe(bd); draw();
  return { s, draw, to, set: ch => { Object.assign(s, ch); draw(); } };
}
F.model = (h, o) => live(h, { alt: o.alt, ...o });
F.graph = (h, o) => live(h, { alt: o.alt || 'Graph', state: {}, g: () => o.g || o, h: o.h });
/* a table on the board: rows of cells, first row is the head */
F.table = (h, o) => { h.innerHTML = `<div class="board"><div class="scroll"><table class="bt">${o.cap ? `<caption>${esc(o.cap)}</caption>` : ''}${o.rows.map((r, i) => `<tr>${r.map((c, j) => !i || !j && o.side !== 0 ? `<th scope="${i ? 'row' : 'col'}">${E.mi(String(c))}</th>` : `<td>${E.mi(String(c))}</td>`).join('')}</tr>`).join('')}</table></div></div>`; };

/* ---------- graph questions ---------- */
/* v is the saved answer (a JSON string); set(string) saves a new one; off = already answered */
window.GQ = (h, p, v0, set, off) => {
  let v; try { v = JSON.parse(v0); } catch (e) { v = null; } const save = x => set(JSON.stringify(x));
  if (p.type === 'shift') {
    const g = p.g, ks = p.pick || Object.keys(g.c).filter(k => !g.c[k].ghost && !g.c[k].fix), W = g.xr[1] - g.xr[0], st = { c: v ? v.c : '', s: v ? v.s : 0 }, max = W * .3, step = W * .02;
    if (off && v && !v.s) st.s = 0;
    return live(h, { alt: p.alt || 'Graph with curves you can move', state: st, onset: s => save(s.c ? { c: s.c, s: +s.s.toFixed(4) } : null),
      g: s => ({ ...g, c: Object.fromEntries(Object.entries(g.c).flatMap(([k, c]) => { const on = s.c === k, y = c.hz != null || p.vert, n = { ...c, drag: !off && ks.includes(k) ? 1 : 0, w: on ? 7 : c.w }; if (on && s.s) { const sh = y ? { up: (c.up || 0) + s.s / W * (g.yr[1] - g.yr[0]) } : { s: (c.s || 0) + s.s }; return [[k + '0', { ...c, ghost: 1, lab: c.lab + '_1' }], [k, { ...n, ...sh, lab: c.lab + '_2' }]]; } return [[k, n]]; })) }),
      btns: off ? null : [...ks.map(k => ({ t: g.c[k].name ? g.c[k].name[0].toUpperCase() + g.c[k].name.slice(1) : g.c[k].lab, on: s => s.c === k, f: s => { if (s.c !== k) { s.c = k; s.s = 0; } } })), { t: p.vert ? 'Move down' : 'Move left', hide: s => !s.c, f: s => s.s = clamp(s.s - step * 5, -max, max) }, { t: p.vert ? 'Move up' : 'Move right', hide: s => !s.c, f: s => s.s = clamp(s.s + step * 5, -max, max) }],
      drags: off ? null : Object.fromEntries(ks.map(k => [k, { k: 's', min: -max, max, step, y: g.c[k].hz != null || p.vert, m: g.c[k].hz != null || p.vert ? W / (g.yr[1] - g.yr[0]) : 1, pick: s => { if (s.c !== k) { s.c = k; s.s = 0; } } }])) });
  }
  if (p.type === 'mark') {
    const g = p.g, sx = p.sx || (g.xr[1] - g.xr[0]) / 40, sy = p.sy || (g.yr[1] - g.yr[0]) / 40, st = {}; p.pts.forEach((q, i) => { const a = v && v[q.k]; st[q.k + 'x'] = a ? a[0] : snap(g.xr[0] + (g.xr[1] - g.xr[0]) * (.12 + i * .1), sx); st[q.k + 'y'] = a ? a[1] : snap(g.yr[0] + (g.yr[1] - g.yr[0]) * (.12 + i * .1), sy); st[q.k + 'm'] = a ? 1 : 0; });
    const out = s => save(p.pts.every(q => s[q.k + 'm']) || 1 ? Object.fromEntries(p.pts.filter(q => s[q.k + 'm']).map(q => [q.k, [+s[q.k + 'x'].toFixed(4), +s[q.k + 'y'].toFixed(4)]])) : null);
    return live(h, { alt: p.alt || 'Graph with points to place', state: st, onset: out, change: (s, old) => p.pts.forEach(q => { if (s[q.k + 'x'] !== old[q.k + 'x'] || s[q.k + 'y'] !== old[q.k + 'y']) s[q.k + 'm'] = 1; }),
      g: s => ({ ...g, pts: [...(g.pts || []), ...p.pts.map(q => ({ x: s[q.k + 'x'], y: s[q.k + 'y'], lab: q.short || q.k, k: q.c || 'P', h: off ? null : q.k }))] }),
      ctl: off ? null : p.pts.flatMap(q => [{ k: q.k + 'x', c: q.c || 'P', label: `${p.pts.length > 1 ? (q.short || q.k) + ', ' : ''}${g.xn || g.x}`, min: g.xr[0], max: g.xr[1], step: sx }, { k: q.k + 'y', c: q.c || 'P', label: `${p.pts.length > 1 ? (q.short || q.k) + ', ' : ''}${g.yn || g.y}`, min: g.yr[0], max: g.yr[1], step: sy }]),
      move: (s, k, x, y) => { s[k + 'x'] = clamp(snap(x, sx), ...g.xr); s[k + 'y'] = clamp(snap(y, sy), ...g.yr); s[k + 'm'] = 1; } });
  }
  if (p.type === 'shade') {
    const tog = (s, i) => { if (off) return; const L = s.on.includes(i) ? s.on.filter(x => x !== i) : [...s.on, i]; s.on = L; };
    return live(h, { alt: p.alt || 'Graph with areas to shade', state: { on: v || [] }, onset: s => save(s.on), area: tog,
      g: s => ({ ...p.g, areas: p.areas.map(q => ({ ...q, k: 'P', on: s.on.includes(q.id) })) }), btns: off ? null : p.areas.map(q => ({ t: 'Area ' + q.lab, on: s => s.on.includes(q.id), f: s => tog(s, q.id) })) });
  }
  if (p.type === 'build') {
    const st = v || {}; const w = document.createElement('div'); w.className = 'bld'; h.append(w); const pic = document.createElement('div'), form = document.createElement('div'); form.className = 'bsl'; w.append(pic, form);
    const L = live(pic, { alt: 'The graph you are building', state: st, g: s => { const c = {}, pts = []; let G = { x: '?', y: '?', xr: p.xr || [0, 10], yr: p.yr || [0, 10] }; p.slots.forEach(q => { const i = s[q.k]; if (i == null) return; if (q.k === 'x' || q.k === 'y') G[q.k] = q.opts[i]; const d = (q.draw || [])[i]; if (d) { if (d.c) Object.assign(c, d.c); if (d.pts) pts.push(...d.pts); if (d.areas) G.areas = [...(G.areas || []), ...d.areas]; } }); return { ...G, c, pts }; } });
    form.innerHTML = p.slots.map((q, j) => `<label><span>${esc(q.lab)}</span><select data-j="${j}" ${off ? 'disabled' : ''}><option value="">Choose</option>${q.opts.map((t, i) => `<option value="${i}" ${st[q.k] === i ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`).join('');
    form.onchange = e => { const q = p.slots[e.target.dataset.j]; if (!q) return; e.stopPropagation(); L.set({ [q.k]: e.target.value === '' ? null : +e.target.value }); save(Object.fromEntries(p.slots.map(q => [q.k, L.s[q.k] ?? null]))); }; return L;
  }
  if (p.type === 'chain') {
    const all = [...p.items, ...(p.extra || [])], ord = E.rng(all.join('').length * 7 + all.length).shuffle(all.map((_, i) => i)); let on = v || [];
    if (ord.slice(0, p.items.length).every((x, i) => x === i)) ord.reverse();
    const draw = f => { h.innerHTML = `<div class="chain"><ol>${on.map(i => `<li><button type="button" data-i="${i}" ${off ? 'disabled' : ''}>${E.mi(all[i])}</button></li>`).join('') || '<li class="mt">Tap a step below to start the chain.</li>'}</ol>${off ? '' : `<div class="pool">${ord.filter(i => !on.includes(i)).map(i => `<button type="button" class="soft" data-i="${i}">${E.mi(all[i])}</button>`).join('')}</div>`}</div>`; if (f != null) { const b = h.querySelector(`[data-i="${f}"]`); b && b.focus({ preventScroll: true }); } };
    h.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || off) return; const i = +b.dataset.i; on = on.includes(i) ? on.filter(x => x !== i) : [...on, i]; save(on); draw(i); }; draw();
  }
};
window.KIT = { live, paint, panels, text, chalk, arrow, val, line, cross, f1, usd, mn, clamp, snap, boxH, wide, calm };
})();

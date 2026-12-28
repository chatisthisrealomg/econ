/* Things you do on the page: scratch paper, peel-off hints, step ordering, flip cards and the pencil timer.
   Everything that can be dragged also works with a button, a slider or the keyboard. */
(function () {
'use strict';
const { mi, md, esc } = E;
const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, cl = (v, a, b) => Math.min(b, Math.max(a, v)), wait = ms => calm() ? 0 : ms;
/* pen strokes that draw themselves; still = already drawn */
window.INK = { tick: 'M5 19L15 29L35 5', cross: 'M7 6L33 29M33 6L7 29' };
window.inkMark = (d, still, delay = 0, box = '0 0 40 34') => `<svg class="ink" viewBox="${box}" ${box === '0 0 40 34' ? '' : 'preserveAspectRatio="none"'} aria-hidden="true"><path pathLength="1" d="${d}" style="${still ? 'animation:none;stroke-dashoffset:0' : `animation-delay:${delay}s`}"/></svg>`;
let uid = 0;

/* ---------- scratch paper: key saves it, null keeps it only while the page is open ---------- */
window.Scratch = (h, key) => {
  const sv = key && Store.get('ink-' + key), n = sv && sv.s && sv.s.length, id = 'sp' + ++uid; h.className = 'scratch'; h.innerHTML = `<button type="button" class="txt" aria-expanded="false" aria-controls="${id}">${n ? 'Open your scratch paper' : 'Scratch paper'}</button><div id="${id}" hidden></div>`;
  const b = h.firstChild, box = h.lastChild; let up = false;
  const open = () => {
    up = true; box.innerHTML = `<canvas aria-label="Scratch paper. Draw with a finger, mouse or stylus."></canvas><div class="btns"><button type="button" class="soft" data-t="pen" aria-pressed="true">Pencil</button><button type="button" class="soft" data-t="rub" aria-pressed="false">Eraser</button><button type="button" class="soft" data-t="undo">Undo</button><button type="button" class="soft" data-t="new">New sheet</button></div>`;
    const cv = $('canvas', box), cx = cv.getContext('2d'); let D = sv ? JSON.parse(JSON.stringify(Store.get('ink-' + key))) : { s: [], w: 0 }, cur = null, rub = false, tm = 0; const hist = [], k = () => D.w && cv.clientWidth < D.w ? cv.clientWidth / D.w : 1;
    const paint = () => { const d = devicePixelRatio || 1, w = cv.clientWidth, H = cv.clientHeight; if (!w) return; if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(H * d); } cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, w, H); cx.scale(k(), k()); cx.lineCap = cx.lineJoin = 'round'; cx.strokeStyle = cx.fillStyle = getComputedStyle(cv).color; for (const s of cur && !rub ? [...D.s, cur] : D.s) { if (s.length === 1) { cx.beginPath(); cx.arc(s[0][0], s[0][1], 1.6, 0, 7); cx.fill(); } for (let i = 1; i < s.length; i++) { cx.beginPath(); cx.lineWidth = 1.2 + (s[i][2] || .45) * 3; cx.moveTo(s[i - 1][0], s[i - 1][1]); cx.lineTo(s[i][0], s[i][1]); cx.stroke(); } } };
    const pt = e => { const r = cv.getBoundingClientRect(), q = [Math.round((e.clientX - r.left) / k() * 2) / 2, Math.round((e.clientY - r.top) / k() * 2) / 2]; if (e.pointerType === 'pen' && e.pressure) q.push(+e.pressure.toFixed(1)); return q; }, erase = p => D.s = D.s.filter(s => !s.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 13)), size = () => D.s.reduce((a, s) => a + s.length, 0), save = () => { clearTimeout(tm); tm = setTimeout(() => key && Store.set('ink-' + key, D), 500); };
    cv.onpointerdown = e => { if (!rub && size() > 9000) return $('.full', box) || box.insertAdjacentHTML('beforeend', '<p class="full mut">This sheet is full. Start a new one or erase something.</p>'); if (!D.s.length) D.w = cv.clientWidth; cv.setPointerCapture(e.pointerId); hist.push(D.s.slice()); cur = [pt(e)]; if (rub) erase(cur[0]); paint(); };
    cv.onpointermove = e => { if (!cur) return; const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const v of ev.length ? ev : [e]) { const p = pt(v), l = cur[cur.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 1.5) continue; cur.push(p); if (rub) erase(p); } paint(); }; cv.onpointerup = cv.onpointercancel = () => { if (!cur) return; if (!rub) D.s = [...D.s, cur]; cur = null; paint(); save(); };
    box.onclick = e => { const t = e.target.dataset.t; if (!t) return; if (t === 'pen' || t === 'rub') { rub = t === 'rub'; $$('[aria-pressed]', box).forEach(x => x.setAttribute('aria-pressed', x.dataset.t === t)); } if (t === 'undo' && hist.length) D.s = hist.pop(); if (t === 'new') { hist.push(D.s); D.s = []; } if (t === 'undo' || t === 'new') { const f = $('.full', box); f && f.remove(); paint(); save(); } };
    const ro = new ResizeObserver(() => cv.isConnected ? paint() : ro.disconnect()); ro.observe(cv); paint(); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', paint);
  };
  b.onclick = () => { box.hidden = !box.hidden; b.setAttribute('aria-expanded', !box.hidden); b.textContent = box.hidden ? 'Open your scratch paper' : 'Put the scratch paper away'; if (!up) open(); };
};

/* ---------- peel-off hints: list of [name, html]; seen = how many are already off ---------- */
window.Peel = (h, list, seen, onPeel) => {
  h.className = 'peel'; h.innerHTML = list.map(([n, t], i) => i < seen ? `<div class="hh seen"><div class="md">${t()}</div></div>` : `<div class="hh"><div class="md"></div><button type="button" class="stk" data-i="${i}" ${i > seen ? 'disabled' : ''}>${n}</button></div>`).join('');
  h.onclick = e => { const b = e.target.closest('.stk'); if (!b || b.disabled) return; const i = +b.dataset.i, w = b.parentNode, m = $('.md', w), n = $$('.hh', h)[i + 1]; b.disabled = true; m.innerHTML = list[i][1](); w.classList.add('seen'); m.tabIndex = -1; m.focus({ preventScroll: true }); if (n) $('.stk', n).disabled = false; b.classList.add('off'); setTimeout(() => b.remove(), wait(540)); onPeel(i + 1); };
};
/* ---------- put the steps in order ---------- */
window.Order = (h, steps) => {
  let O; const n = steps.length, mix = s => { const r = E.rng(s); do O = r.shuffle([...Array(n).keys()]); while (O.every((k, i) => k === i)); }; mix(n * 7 + steps[0].t.length);
  h.innerHTML = `<h3>Now put the steps in order</h3><p>The solution got mixed up. Drag the steps or use the arrows, then check them.</p><ol class="ord"></ol><div class="btns"><button type="button" data-c>Check the order</button><button type="button" class="soft" data-m>Mix them up</button></div><p class="read" role="status"></p>`; const ol = $('ol', h), msg = $('.read', h);
  const draw = () => ol.innerHTML = O.map((k, i) => `<li data-k="${k}"><span class="grip" aria-hidden="true"></span><div><p>${mi(steps[k].s)}</p><div class="ln scroll">${E.ln(steps[k].t)}</div></div><span class="ud"><button type="button" class="soft" data-d="-1" aria-label="Move up" ${i ? '' : 'disabled'}>↑</button><button type="button" class="soft" data-d="1" aria-label="Move down" ${i < n - 1 ? '' : 'disabled'}>↓</button></span></li>`).join('');
  const flip = (f, skip) => { const was = {}; $$('li', ol).forEach(x => was[x.dataset.k] = x.getBoundingClientRect().top); f(); if (!calm()) $$('li', ol).forEach(x => { if (x.dataset.k === skip) return; const d = was[x.dataset.k] - x.getBoundingClientRect().top; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 200, easing: 'ease-out' }); }); }, clear = () => { msg.textContent = ''; $$('.ink', ol).forEach(x => x.remove()); };
  ol.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const k = b.closest('li').dataset.k, i = O.indexOf(+k), j = i + +b.dataset.d; flip(() => { [O[i], O[j]] = [O[j], O[i]]; draw(); }); msg.textContent = ''; const x = $(`li[data-k="${k}"] [data-d="${b.dataset.d}"]`, ol); (x.disabled ? $(`li[data-k="${k}"] button:not(:disabled)`, ol) : x).focus({ preventScroll: true }); });
  let H = null; ol.addEventListener('pointerdown', e => { const g = e.target.closest('.grip'); if (!g) return; const x = g.closest('li'); H = { y: e.clientY, x }; x.classList.add('held'); ol.setPointerCapture(e.pointerId); e.preventDefault(); clear(); });
  ol.addEventListener('pointermove', e => { if (!H) return; const x = H.x, put = () => x.style.transform = `translateY(${e.clientY - H.y}px)`; put(); const c = x.getBoundingClientRect(), mid = c.top + c.height / 2, L = $$('li', ol), i = L.indexOf(x), a = L[i - 1], b = L[i + 1], mv = f => { const t = x.offsetTop; flip(f, x.dataset.k); H.y += x.offsetTop - t; put(); }, half = r => r.top + r.height / 2; if (b && mid > half(b.getBoundingClientRect())) return mv(() => b.after(x)); if (a && mid < half(a.getBoundingClientRect())) mv(() => a.before(x)); });
  const drop = () => { if (!H) return; O = $$('li', ol).map(x => +x.dataset.k); H = null; draw(); }; ol.addEventListener('pointerup', drop); ol.addEventListener('pointercancel', drop);
  $('[data-c]', h).onclick = () => { clear(); let ok = 0; $$('li', ol).forEach((x, i) => { const y = +x.dataset.k === i; ok += y; x.insertAdjacentHTML('beforeend', inkMark(y ? INK.tick : INK.cross, 0, i * .12)); }); msg.textContent = ok === n ? 'All in order. That’s the whole solution.' : `${ok} of ${n} match the worked example. Which step needs something from an earlier one? Sometimes two steps can trade places and still be right.`; };
  $('[data-m]', h).onclick = () => { clear(); flip(() => { mix(Date.now()); draw(); }); }; draw();
};

/* ---------- flip cards: [{front, back}] ---------- */
/* equations that are too wide for their box get smaller before they have to scroll; checked again when the maths fonts arrive */
window.fitEq = (h = document) => [['.crd .scroll', .55], ['.set .eq.scroll,.set .fr .scroll', .7]].forEach(([sel, min]) => h.querySelectorAll(sel).forEach(x => { x.style.fontSize = ''; const k = x.clientWidth / x.scrollWidth; if (x.scrollWidth > x.clientWidth + 3) x.style.fontSize = Math.max(min, k * .985) + 'em'; }));
if (document.fonts) document.fonts.addEventListener('loadingdone', () => fitEq());
window.Deck = (h, cards) => {
  let Q = E.rng(Date.now()).shuffle(cards), miss = 0; h.innerHTML = '<div class="deck"></div><div class="btns"><button type="button" data-g="1">Got it</button><button type="button" class="soft" data-g="0">Again</button><span class="mut" role="status"></span></div>'; const d = $('.deck', h), st = $('[role=status]', h), bs = $$('[data-g]', h);
  const draw = () => { bs.forEach(b => b.disabled = !Q.length); st.textContent = Q.length ? `${Q.length} left` : ''; if (!Q.length) { d.innerHTML = `<div class="dn"><p><b>${miss ? `Done. You asked to see ${miss === 1 ? 'one card' : miss + ' cards'} again.` : 'Done, all on the first try.'}</b></p><button type="button">Deal them again</button></div>`; $('button', d).onclick = () => { Q = E.rng(Date.now()).shuffle(cards); miss = 0; draw(); }; return; } d.innerHTML = `${Q.length > 1 ? '<i class="under"></i>' : ''}<button type="button" class="crd" aria-label="Flip the card"><span>${Q[0].front}</span><span aria-hidden="true">${Q[0].back}</span></button>`; fitEq(d); $('.crd', d).onclick = e => { const c = e.currentTarget, o = c.classList.toggle('flip'); $$('.crd>span', d).forEach((s, i) => s.setAttribute('aria-hidden', (i === 1) !== o)); }; };
  const send = g => { const c = $('.crd', d); if (!c || c.dataset.go) return; c.dataset.go = 1; const w = document.createElement('div'); w.className = 'out'; w.style.cssText = `--dx:${g ? 130 : -130}px;--dr:${g ? 9 : -9}deg`; c.replaceWith(w); w.append(c); setTimeout(() => { const f = Q.shift(); if (!g) { Q.push(f); miss++; } draw(); }, wait(320)); }; bs.forEach(b => b.onclick = () => send(b.dataset.g === '1')); draw();
};

/* ---------- pencil timer: one timer, shown wherever there's a [data-timer] ---------- */
const TK = 'ectimer', LEN = 25 * 60; let tick = 0; const rd = () => { try { return JSON.parse(localStorage.getItem(TK)) || {}; } catch (e) { return Timer.m || {}; } }, wr = v => { Timer.m = v; try { localStorage.setItem(TK, JSON.stringify(v)); } catch (e) {} };
const left = s => s.end ? Math.max(0, (s.end - Date.now()) / 1000) : s.left ?? LEN;
window.Timer = { m: null, show() {
  clearTimeout(tick); const s = rd(), t = left(s), run = !!s.end && t > 0, W = 132, L = 40 + (W - 42) * t / LEN, m = Math.ceil(t / 60);
  if (s.end && t <= 0) { wr({ left: 0 }); Timer.done && Timer.done(); }
  $$('[data-timer]', document).forEach(h => { if (!h.firstChild) { h.innerHTML = '<button type="button" class="tim"><svg viewBox="0 0 132 26" aria-hidden="true"></svg><span></span></button><button type="button" class="txt" data-reset hidden>Reset</button>'; h.firstChild.onclick = () => { const s = rd(), t = left(s); wr(s.end && t > 0 ? { left: t } : { end: Date.now() + (t > 0 ? t : LEN) * 1000 }); Timer.show(); }; h.lastChild.onclick = () => { wr({}); Timer.show(); h.firstChild.focus({ preventScroll: true }); }; }
    $('svg', h).innerHTML = `<path d="M1 4h10v18H1a3 3 0 0 1 0-18Z" fill="#f7b9c4"/><path d="M11 4h6v18h-6Z" fill="#b9c1c9"/><path d="M17 4H${L - 20}V22H17Z" fill="#f6b51e"/><path d="M17 10H${L - 20}M17 16H${L - 20}" stroke="#c98a00"/><path d="M${L - 20} 4L${L} 13L${L - 20} 22Z" fill="#f2d3a4"/><path d="M${L - 6} 10.300L${L} 13L${L - 6} 15.700Z" fill="#17224d"/>`; $('.tim span', h).textContent = t <= 0 || s.left === 0 ? 'Time’s up' : run ? `${m} min left` : s.left != null ? `Paused, ${m} min` : '25 min timer'; h.firstChild.setAttribute('aria-label', (run ? 'Pause' : 'Start') + ' the study timer. ' + $('.tim span', h).textContent); h.lastChild.hidden = !s.end && s.left == null; });
  if (run) tick = setTimeout(Timer.show, 1000 - (Date.now() % 1000) + 5);
} };
addEventListener('storage', e => e.key === TK && Timer.show()); document.addEventListener('visibilitychange', () => document.hidden || Timer.show());
})();

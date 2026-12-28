/* Saved work. Every value lives in this browser at once, and is copied to the viewer's private account storage when available.
   Keys: att-DATE (attempts), les-ID (lesson place), note-ID, chk-N-SUBJ (weekly checks), ink-ID-SLOT (scratch paper), set (settings). */
(function () {
'use strict';
const P = 'ec:', mem = new Map(), dirty = new Set(), busy = new Set(), subs = []; let col = null, ready = false, timer = 0;
const S = window.Store = { mode: 'wait' };
const ls = f => { try { return f(localStorage); } catch (e) { return null; } };
ls(l => { for (let i = 0; i < l.length; i++) { const k = l.key(i); if (k.startsWith(P)) try { mem.set(k.slice(P.length), JSON.parse(l.getItem(k))); } catch (e) {} } });
const put = (k, r) => { mem.set(k, r); ls(l => l.setItem(P + k, JSON.stringify(r))); };
S.get = (k, d) => mem.has(k) ? mem.get(k).v : d;
S.keys = p => [...mem.keys()].filter(k => k.startsWith(p)).sort();
S.set = (k, v) => { put(k, { v, u: Date.now() }); dirty.add(k); clearTimeout(timer); timer = setTimeout(flush, 700); };
S.on = f => subs.push(f);
/* attempts from two devices are joined; everything else keeps the newest copy, and a finished lesson stays finished */
const merge = (k, a, b) => {
  if (!a) return b; if (!b) return a;
  if (k.startsWith('att-')) { const m = new Map(); [...(a.u <= b.u ? [a, b] : [b, a])].forEach(r => r.v.forEach(x => m.set(x.id, x))); return { v: [...m.values()].sort((x, y) => x.at - y.at), u: Math.max(a.u, b.u) }; }
  const n = b.u > a.u ? b : a, o = n === a ? b : a; if (k.startsWith('les-') && o.v.done && !n.v.done) return { v: { ...n.v, done: o.v.done }, u: n.u }; return n;
};
const same = (a, b) => a && b && JSON.stringify(a.v) === JSON.stringify(b.v);
async function flush() {
  if (!col || !ready) return;
  for (const k of [...dirty]) {
    if (busy.has(k)) continue; dirty.delete(k); busy.add(k); const r = mem.get(k);
    col.doc(k).set({ j: JSON.stringify(r.v), u: r.u }).then(() => { busy.delete(k); mode('account'); if (dirty.size) flush(); }, e => { busy.delete(k); dirty.add(k); mode('stuck'); if (e && (e.code === 'unavailable' || e.code === 'resource_exhausted')) setTimeout(flush, 8000 + Math.random() * 4000); });
  }
}
S.flush = flush;
const mode = m => { if (S.mode !== m) { S.mode = m; subs.forEach(f => f('mode')); } };
S.connect = async () => {
  if (!window.claude || !claude.use) { mode('device'); return; }
  const slow = setTimeout(() => { if (S.mode === 'wait') mode('device'); }, 10000);
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = user && await user.id();
    if (!db || !id) { clearTimeout(slow); mode('device'); return; }
    col = db.collection('data/users/' + id);
    col.onSnapshot(sn => {
      let ch = false; const seen = new Set();
      sn.docs.forEach(d => { const x = d.data(), k = d.id; seen.add(k); let r; try { r = { v: JSON.parse(x.j), u: x.u }; } catch (e) { return; } const mine = mem.get(k), m = merge(k, mine, r); if (!same(m, mine)) { put(k, m); ch = true; } if (!same(m, r) && !dirty.has(k) && !busy.has(k)) dirty.add(k); });
      if (!sn.metadata.fromCache) { clearTimeout(slow); if (!ready) { ready = true; for (const k of mem.keys()) if (!seen.has(k)) dirty.add(k); } mode('account'); flush(); }
      if (ch) subs.forEach(f => f('data'));
    }, () => { clearTimeout(slow); col = null; mode('device'); });
  } catch (e) { clearTimeout(slow); mode('device'); }
};
S.dump = () => JSON.stringify({ app: 'micro-and-macro', saved: new Date().toISOString(), data: Object.fromEntries(mem) });
S.restore = txt => { const o = JSON.parse(txt); if (o.app !== 'micro-and-macro' || !o.data) throw Error('That isn’t a backup from this site'); let n = 0; for (const [k, r] of Object.entries(o.data)) { if (!/^(att|les|note|chk|set|ink)/.test(k) || !r || typeof r.u !== 'number') continue; const m = merge(k, mem.get(k), r); if (!same(m, mem.get(k))) { put(k, m); dirty.add(k); n++; } } flush(); subs.forEach(f => f('data')); return n; };

/* attempts */
S.attempts = () => S.keys('att-').flatMap(k => S.get(k));
S.addAttempt = a => { const k = 'att-' + a.day; S.set(k, [...S.get(k, []), a]); };
S.editAttempt = (id, day, ch) => { const k = 'att-' + day; S.set(k, S.get(k, []).map(a => a.id === id ? { ...a, ...ch } : a)); };
S.lesson = id => S.get('les-' + id, {});
S.saveLesson = (id, ch) => S.set('les-' + id, { ...S.lesson(id), ...ch });
S.cfg = () => S.get('set', {}); S.setCfg = ch => S.set('set', { ...S.cfg(), ...ch });
addEventListener('pagehide', flush);
})();

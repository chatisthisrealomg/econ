/* Drawings: the parts every cartoon is made of, the shopfront on the Today page, and one cover per lesson.
   Covers are 240 x 170 and run off the edges of the book. */
{
const cob = '#1746c7', ver = '#d62f1f', yel = '#f5b700', pink = '#ffc2d4', grn = '#0f8b6d', nav = '#14213d', w = '#fff', sky = '#8fb4ff', org = '#ef7d2d', wood = '#a9703c', ln = `stroke="${nav}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const at = (x, y, k, s, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${k})">${s}</g>`;
const R = (x, y, a, b, f, o = 1) => `<rect x="${x}" y="${y}" width="${a}" height="${b}" fill="${f}" ${o ? ln : ''}/>`;
const C = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o ? ln : ''}/>`;
const P = (d, f = 'none', o = 1) => `<path d="${d}" fill="${f}" ${o ? ln : ''}/>`;
const L = (d, c = nav, k = 9, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const tx = (x, y, t, z = 26, f = nav, an = 'middle') => `<text x="${x}" y="${y}" text-anchor="${an}" style="font:900 ${z}px 'Hanken Grotesk',sans-serif;fill:${f}">${t}</text>`;
/* eyes and mouth: 1 happy, 0 flat, -1 sad, 2 surprised */
const face = (x, y, k = 1, m = 1) => at(x, y, k, `<circle cx="-9" cy="-4" r="3.4" fill="${nav}"/><circle cx="9" cy="-4" r="3.4" fill="${nav}"/>` + (m === 2 ? `<circle cy="9" r="5" fill="${nav}"/>` : L(m > 0 ? 'M-8 5Q0 14 8 5' : m < 0 ? 'M-8 11Q0 3 8 11' : 'M-7 8H7', nav, 4)));
const cup = (x, y, k = 1, r = 0, m = 1) => at(x, y, k, P('M28-20q22 2 0 24') + P('M-30-30h60v26q0 28-30 28t-30-28z', w) + face(0, -8, 1, m), r);
const steam = (x, y) => L(`M${x - 10} ${y}q-7-9 0-18M${x + 8} ${y}q-7-9 0-18`, w, 4);
const coin = (x, y, r = 20, t = '$') => C(x, y, r, yel) + tx(x, y + r * .42, t, r * 1.2);
const bill = (x, y, k = 1, r = 0, c = '#bfe3c9') => at(x, y, k, R(-38, -20, 76, 40, c) + C(0, 0, 11, w) + tx(0, 6, '$', 17), r);
const tag = (x, y, t, k = 1, r = 0, c = w) => at(x, y, k, P('M-34 0L-18-17H36V17H-18Z', c) + `<circle cx="-17" r="4" fill="${nav}"/>` + tx(12, 7, t, 20), r);
const house = (x, y, k = 1, c = w, roof = ver) => at(x, y, k, R(-26, -36, 52, 36, c) + P('M-34-34L0-62L34-34Z', roof) + R(-8, -22, 16, 22, nav, 0) + R(-22, -30, 9, 10, sky, 0) + R(13, -30, 9, 10, sky, 0));
const fac = (x, y, k = 1, c = w, sm = 1) => at(x, y, k, R(22, -76, 14, 40, c) + P('M-40 0V-44L-18-30V-44L4-30V-44L40-28V0Z', c) + each(3, i => R(-30 + i * 22, -18, 11, 11, yel, 0)) + (sm ? `<g fill="${w}"><circle cx="34" cy="-88" r="8"/><circle cx="46" cy="-98" r="10"/></g>` : ''));
const bank = (x, y, k = 1, c = w) => at(x, y, k, P('M-46-46L0-76L46-46Z', c) + each(4, i => R(-38 + i * 21, -44, 12, 38, c)) + R(-48, -8, 96, 9, c) + C(0, -57, 6, yel, 0));
const shp = (x, y, k = 1, c = w, aw = ver) => at(x, y, k, R(-30, -50, 60, 50, c) + R(-20, -26, 18, 18, sky) + R(6, -28, 15, 28, nav, 0) + each(5, i => `<path d="M${-34 + i * 13.6}-54h13.600v13a6.800 5 0 0 1-13.600 0z" fill="${i % 2 ? w : aw}"/>`) + P('M-34-54h68'));
const man = (x, y, k = 1, c = ver, m = 1, sk = '#c98d62', hat = '') => at(x, y, k, P('M-26 34Q-26 0 0 0T26 34Z', c) + C(0, -18, 19, sk) + face(0, -16, .8, m) + hat);
const cap = c => P('M-19-24Q-18-42 0-42T19-24Z', c), hair = c => P('M-19-20Q-22-40 0-40T19-20Q8-30-19-20Z', c), hard = P('M-22-24Q-20-44 0-44T22-24Z', yel) + L('M-25-23H25', nav, 5);
const box = (x, y, s = 40, c = wood) => R(x, y, s, s * .8, c) + L(`M${x} ${y + s * .27}h${s}M${x} ${y + s * .54}h${s}`, nav, 2.5);
const ship = (x, y, k = 1, c = ver) => at(x, y, k, P('M-60-18H64L48 14H-44Z', c) + each(3, i => R(-44 + i * 24, -40, 22, 22, [yel, w, sky][i])) + R(32, -52, 20, 34, w));
const sea = (y, c = cob) => `<path d="M-4 ${y}q15-10 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0V190H-4Z" fill="${c}"/>`;
const arr = (x1, y1, x2, y2, c = nav, k = 9) => { const q = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / q, v = (y2 - y1) / q, h = k * 2; return L(`M${x1} ${y1}L${x2} ${y2}M${x2 - u * h - v * h} ${y2 - v * h + u * h}L${x2} ${y2}L${x2 - u * h + v * h} ${y2 - v * h - u * h}`, c, k); };
const axes = (c = nav) => L('M30 14V150H224', c, 7), tree = (x, y, k = 1, c = grn) => at(x, y, k, R(-5, -20, 10, 20, wood) + C(0, -40, 26, c));
const apple = (x, y, r = 18, c = ver) => C(x, y, r, c) + L(`M${x} ${y - r}q2-10 10-12`, grn, 5), bub = (x, y, t, k = 1, c = w) => at(x, y, k, P('M-40-26H40V16H4L-10 32V16H-40Z', c) + tx(0, 4, t, 22));
const bag = (x, y, k = 1, c = yel, t = '$') => at(x, y, k, P('M-12-26Q-40 4-30 24Q0 40 30 24Q40 4 12-26Z', c) + P('M-16-38Q0-30 16-38L12-26H-12Z', c) + tx(0, 14, t, 24)), pig = (x, y, k = 1) => at(x, y, k, P('M-26 22v16M22 22v16') + `<ellipse rx="44" ry="30" fill="${pink}" ${ln}/>` + P('M-20-26l-6-14 18 6', pink) + C(44, 2, 9, pink) + `<circle cx="22" cy="-8" r="4" fill="${nav}"/>` + R(-10, -34, 20, 5, nav, 0));
const K = window.CART = { cob, ver, yel, pink, grn, nav, w, sky, org, wood, each, at, R, C, P, L, tx, face, cup, steam, coin, bill, tag, house, fac, bank, shp, man, cap, hair, hard, box, ship, sea, arr, axes, tree, apple, bub, bag, pig };

const gr = y => `<rect x="-4" y="${y}" width="250" height="${174 - y}" fill="${nav}"/>`;
window.COVERS = {
  u11: [grn, w, 'Scarcity', R(60, 120, 120, 60, w) + apple(120, 96, 24) + man(34, 120, 1, yel, 2, '#e8b48a', hair(nav)) + man(206, 120, 1, ver, 2, '#8a5a3c', cap(cob)) + L('M58 128Q76 104 92 100M182 128Q164 104 148 100', nav, 8)],
  u12: [cob, w, 'Who decides?', P('M120 40V170', 'none') + R(110, 50, 20, 130, wood) + P('M130 58h70l18 18-18 18h-70z', yel) + P('M110 100H40l-18 18 18 18h70z', pink) + tx(168, 84, 'market', 20) + tx(72, 126, 'plan', 20)],
  u13: [yel, nav, 'Trade-offs', axes() + L('M32 34Q168 36 184 148', ver, 12) + C(150, 74, 13, w) + apple(64, 118, 16) + box(92, 100, 36, w)],
  u14: [ver, w, 'Trade', sea(134) + ship(74, 116, .9, w) + ship(190, 146, .7, yel) + arr(118, 54, 182, 54, w) + arr(150, 82, 86, 82, yel)],
  u15: [pink, nav, 'Costs and benefits', L('M120 46V150M84 152H156M50 66L190 50', nav, 8) + P('M22 98Q50 128 78 98Z', w) + P('M162 82Q190 112 218 82Z', w) + L('M50 66L24 96M50 66L76 96M190 50L164 80M190 50L216 80', nav, 4) + coin(50, 84, 15) + cup(190, 66, .5)],
  u16: [cob, w, 'One more?', each(3, i => cup(38 + i * 56, 132 - i * 0, .72, 0, [1, 1, 0][i])) + `<g opacity=".55">${cup(206, 132, .72, 0, 2)}</g>` + tx(206, 88, '?', 44, yel)],
  mi21: [yel, nav, 'Demand', P('M-4 60L250 176H-4Z', cob) + cup(104, 78, 1, 24) + tag(178, 118, '$2', .9, 24) + L('M44 34l-16-8M56 22l-8-14', nav, 5)],
  mi22: [ver, w, 'Supply', gr(150) + fac(64, 150, 1.05) + each(4, i => box(120 + i * 30, 126 - (i > 1 ? 0 : 0), 26, yel)) + each(3, i => box(134 + i * 30, 103, 26, yel)) + each(2, i => box(150 + i * 30, 80, 26, w))],
  mi23: [pink, nav, 'Price elasticity', L('M20 92H70q8-22 14 0t14 0 14 0 14 0 14 0 14 0h60', ver, 10) + man(28, 120, .9, cob, 0) + man(214, 120, .9, yel, 2) + tag(118, 48, '+10%', .95)],
  mi24: [cob, w, 'Elastic supply', gr(152) + tree(56, 152, 1.3, grn) + apple(44, 92, 9) + apple(70, 108, 9) + C(176, 82, 44, w) + L('M176 82V54M176 82l20 12', nav, 7) + tx(176, 164, 'later', 22, w)],
  mi25: [grn, w, 'Substitutes', cup(66, 104, 1.05, -8) + at(176, 96, 1, P('M-32-34h64l-8 62h-48z', yel) + L('M6-34L20-66', w, 7) + face(0, -4, 1, 1)) + tx(121, 110, 'or', 26, w)],
  mi26: [nav, w, 'Equilibrium', L('M24 30L216 150', sky, 13) + L('M24 150L216 30', '#ff8a73', 13) + C(120, 90, 30, yel) + face(120, 90, 1.1)],
  mi27: [org, nav, 'Markets move', L('M26 34L150 150', w, 7, 'stroke-dasharray="4 16"') + L('M80 24L214 150', cob, 13) + arr(78, 92, 126, 92, nav, 9) + L('M40 152L208 26', ver, 10)],
  mi28: [cob, w, 'Price controls', R(-6, 34, 252, 26, w) + tx(120, 55, 'no higher than $5', 21) + house(66, 160, 1.3, yel) + man(140, 134, .8, ver, -1) + man(182, 134, .8, pink, -1) + man(224, 134, .8, w, -1)],
  mi29: [yel, nav, 'Tariffs', sea(132) + ship(72, 114, .95) + R(168, 56, 18, 100, w) + P('M176 66L72 40', 'none') + L('M176 64L92 40', ver, 12) + L('M150 57L130 51', w, 12) + man(214, 126, .9, nav, 0, '#c98d62', cap(ver))],
  mi31: [grn, w, 'Making more', gr(152) + R(60, 98, 120, 54, w) + each(5, i => man(26 + i * 47, 120, .72, [ver, yel, cob, pink, org][i], i > 3 ? -1 : i > 2 ? 0 : 1, ['#e8b48a', '#8a5a3c', '#c98d62', '#e8b48a', '#8a5a3c'][i], at(0, 0, 1, P('M-16-34Q-26-56 0-54T16-34Z', w))))],
  mi32: [ver, w, 'Short-run costs', axes(w) + L('M46 60Q90 188 212 30', yel, 11) + L('M46 34Q110 128 214 76', w, 11) + bill(178, 128, .7, -8)],
  mi33: [nav, w, 'Growing bigger', gr(156) + `<rect x="-4" y="152" width="250" height="24" fill="${grn}"/>` + shp(34, 152, .75, w) + shp(102, 152, 1.15, yel, cob) + shp(194, 152, 1.75, pink)],
  mi34: [pink, nav, 'Two profits', man(120, 126, 1.35, cob, 1) + coin(38, 60, 24) + coin(200, 60, 24) + at(38, 128, 1, bub(0, 0, 'books', .8)) + at(202, 128, 1, bub(0, 0, 'real', .8))],
  mi35: [yel, nav, 'Peak profit', P('M10 176Q70 150 120 50Q170 150 230 176Z', grn) + L('M120 52V14', nav, 6) + P('M120 14h44l-10 12 10 12h-44z', ver) + man(80, 100, .55, cob, 1) + tx(188, 62, 'MR=MC', 15)],
  mi36: [cob, w, 'Shut down?', shp(120, 166, 2.1, w, yel) + at(154, 118, 1, R(-30, -16, 60, 30, ver) + tx(0, 7, 'Closed', 17, w), -8)],
  mi37: [org, nav, 'Perfect competition', gr(150) + each(4, i => shp(32 + i * 59, 150, .82, w, [ver, cob, grn, yel][i])) + each(4, i => tag(32 + i * 59, 66, '$2', .6))],
  mi41: [nav, w, 'Price makers', each(7, i => C(24 + i * 32, 142, 9, sky)) + at(120, 70, 1, C(0, 0, 40, yel) + face(0, 2, 1.5, 0) + P('M-30-34L-30-62-14-46 0-68 14-46 30-62 30-34Z', ver))],
  mi42: [ver, w, 'Monopoly', gr(156) + R(66, 26, 108, 130, w) + each(3, i => each(3, j => R(80 + j * 30, 40 + i * 30, 18, 18, yel))) + R(106, 128, 28, 28, nav, 0) + P('M66 26L74-2 98 14 120-8 142 14 166-2 174 26Z', yel) + man(24, 128, .7, sky, -1) + man(216, 128, .7, pink, -1)],
  mi43: [grn, w, 'Different prices', man(46, 114, 1.05, yel, 1) + man(122, 114, 1.05, w, 0, '#8a5a3c', hair(nav)) + man(198, 114, 1.05, ver, -1, '#e8b48a', cap(nav)) + tag(48, 46, '$6', .8) + tag(124, 46, '$9', .8) + tag(200, 46, '$14', .8)],
  mi44: [pink, nav, 'Almost the same', gr(154) + shp(46, 154, 1.1, w, ver) + shp(122, 154, 1.1, yel, grn) + shp(198, 154, 1.1, sky, cob) + tx(46, 82, 'Burger', 17) + tx(122, 82, 'Taco', 17) + tx(198, 82, 'Pizza', 17)],
  mi45: [cob, w, 'Game theory', R(30, 20, 180, 130, w) + L('M120 20V150M30 85H210', nav, 5) + face(76, 54, 1.2, 1) + face(166, 54, 1.2, -1) + face(76, 118, 1.2, -1) + C(166, 116, 26, yel) + face(166, 118, 1.2, 0)],
  mi51: [yel, nav, 'Hiring', R(60, 26, 124, 56, w) + tx(122, 63, 'Help wanted', 19) + man(44, 128, 1, cob, 1, '#e8b48a', hard) + man(122, 134, 1, ver, 1, '#8a5a3c', hard) + man(200, 128, 1, grn, 1, '#c98d62', hard)],
  mi52: [ver, w, 'Labor shifts', L('M30 40L150 156', w, 7, 'stroke-dasharray="4 16"') + L('M84 26L216 150', sky, 12) + L('M30 152L200 30', yel, 12) + arr(84, 96, 130, 96, w)],
  mi53: [nav, w, 'How many hires?', each(4, i => man(34 + i * 56, 122, .95, i < 3 ? [yel, ver, cob][i] : '#5a6684', i < 3 ? 1 : 2, i < 3 ? '#c98d62' : '#93a0bd', hard)) + tx(202, 56, '?', 44, yel)],
  mi54: [grn, w, 'One employer', gr(156) + fac(120, 156, 1.75, yel) + each(3, i => man(18 + i * 26, 138, .5, w, 0)) + each(3, i => man(172 + i * 26, 138, .5, w, 0))],
  mi61: [sky, nav, 'Efficient', P('M24 150L24 30L128 90Z', cob) + P('M24 150L128 90', 'none') + P('M24 30L24 90H128Z', yel) + P('M24 150V90H128Z', ver) + man(194, 120, 1.15, grn, 1)],
  mi62: [org, nav, 'Side effects', gr(152) + fac(62, 152, 1.15, w, 0) + `<g fill="${nav}" opacity=".75"><circle cx="102" cy="44" r="16"/><circle cx="130" cy="34" r="20"/><circle cx="164" cy="42" r="18"/><circle cx="194" cy="54" r="14"/></g>` + house(194, 152, .9, yel) + man(150, 134, .55, cob, -1)],
  mi63: [cob, w, 'Public goods', P('M96 160L104 44H136L144 160Z', w) + R(100, 80, 40, 18, ver) + R(102, 118, 38, 18, ver) + R(102, 22, 36, 24, yel) + P('M100 22L120 4L140 22Z', ver) + `<path d="M138 30L250 6V70Z" fill="${yel}" opacity=".7"/>` + sea(150, sky) + ship(204, 144, .42, ver)],
  mi64: [pink, nav, 'Fixing markets', at(120, 92, 1.2, C(0, 0, 40, yel) + each(8, i => at(0, 0, 1, R(-7, -54, 14, 16, yel), i * 45)) + C(0, 0, 22, w)) + at(180, 124, 1, R(-9, -64, 18, 80, ver) + P('M-20-92Q-22-58 0-58T20-92L8-78H-8Z', w), 38)],
  mi65: [nav, w, 'Inequality', at(0, 0, 1, C(120, 92, 66, w) + P('M120 92L120 26A66 66 0 1 1 58 114Z', yel) + P('M120 92L58 114A66 66 0 0 1 72 46Z', ver)) + man(36, 136, .7, sky, -1) + man(208, 136, .9, grn, 1)],
  ma21: [ver, w, 'Measuring GDP', gr(156) + fac(68, 156, .8, w) + bank(128, 156, .62, sky) + house(184, 156, .8, yel) + P('M10 120H230L212 164H28Z', w) + L('M16 134H224M22 148H218M80 120l6 42M150 120l-4 42', nav, 4)],
  ma22: [grn, w, 'What GDP misses', R(28, 30, 100, 120, w) + L('M44 56H112M44 80H112M44 104H88', nav, 6) + man(180, 112, 1.2, pink, 1, '#8a5a3c', hair(nav)) + C(206, 148, 15, w) + tx(180, 50, '$0', 30, yel)],
  ma23: [cob, w, 'Unemployment', R(20, 34, 200, 30, w) + tx(120, 56, 'Job center', 21) + each(5, i => man(24 + i * 48, 120, .8, [yel, ver, pink, grn, org][i], [0, -1, 0, -1, 0][i], ['#c98d62', '#e8b48a', '#8a5a3c', '#c98d62', '#e8b48a'][i], i % 2 ? hair(nav) : ''))],
  ma24: [pink, nav, 'Inflation', at(120, 76, 1, C(0, 0, 58, ver) + P('M-8 58h16l6 12h-28z', ver) + tx(0, 14, '$', 56, w)) + L('M120 146Q108 160 122 176', nav, 4) + arr(208, 130, 208, 40, nav)],
  ma25: [yel, nav, 'Winners, losers', pig(76, 98, 1.1) + L('M54 88l14 14-12 12 16 14', ver, 6) + man(186, 122, 1.15, cob, 1) + bill(186, 48, .75, -8)],
  ma26: [nav, w, 'Real or nominal', R(30, 100, 60, 56, sky) + R(30, 50, 60, 50, ver) + R(146, 82, 60, 74, sky) + tx(60, 82, 'prices', 17, w) + tx(60, 134, 'stuff', 18) + tx(176, 126, 'stuff', 18)],
  ma27: [org, nav, 'Business cycle', L('M-6 132C40 132 44 40 88 44S132 134 168 112S206 20 250 22', nav, 13) + at(88, 22, .8, P('M-24-14H22L12 4H-14Z', ver) + C(-12, 6, 6, w) + C(10, 6, 6, w))],
  ma31: [cob, w, 'Aggregate demand', L('M36 24L214 152', w, 14) + house(52, 160, .72, yel) + fac(108, 160, .6, ver) + bank(172, 66, .62, w) + ship(200, 160, .38, org)],
  ma32: [grn, w, 'Multipliers', each(4, i => coin(34 + i * 54 + i * 2, 120 - i * 14, 14 + i * 7)) + L('M34 84Q60 50 88 78M92 66Q122 26 146 56', w, 5)],
  ma33: [ver, w, 'Short-run supply', L('M30 150Q150 140 206 24', w, 14) + fac(62, 104, .9, yel) + tag(178, 134, 'wages', .85)],
  ma34: [yel, nav, 'Long-run supply', L('M140 -6V176', ver, 14) + man(54, 124, 1, cob, 1, '#8a5a3c', hard) + fac(200, 164, .72, w) + tx(74, 58, 'full', 24) + tx(74, 82, 'employment', 19)],
  ma35: [nav, w, 'Output gaps', L('M148 0V176', yel, 10) + L('M20 34L196 156', sky, 12) + L('M20 156L196 40', '#ff8a73', 12) + C(104, 96, 14, w) + arr(116, 24, 140, 24, w, 6)],
  ma36: [pink, nav, 'Shocks', at(120, 86, 1.1, P('M-10-70L-44 8H-10L-24 70L46-22H8L28-70Z', yel)) + fac(38, 160, .7, w) + house(206, 160, .8, w)],
  ma37: [cob, w, 'Self-adjustment', at(120, 92, 1, L('M-62 10A62 62 0 0 1 48-40', yel, 13) + L('M62-10A62 62 0 0 1-48 40', w, 13) + P('M58-62L62-26 28-36Z', yel) + P('M-58 62L-62 26-28 36Z', w)) + tx(120, 101, 'wages', 21, w)],
  ma38: [grn, w, 'Fiscal policy', P('M66 92Q66 26 120 26T174 92Z', w) + L('M120 26V8', w, 6) + R(54, 92, 132, 14, w) + each(5, i => R(64 + i * 24, 106, 13, 40, w)) + R(48, 146, 144, 14, w) + bill(30, 56, .62, -14) + bill(212, 56, .62, 14)],
  ma39: [org, nav, 'Auto stabilizers', L('M-6 120q32-34 64 0t64 0 64 0 64 0', w, 7) + at(120, 86, 1, P('M-60 0H60L44 28H-44Z', ver) + L('M0 0V-62', nav, 7) + P('M4-60L46-12H4Z', w)) + sea(134)],
  ma41: [yel, nav, 'Financial assets', at(74, 90, 1, R(-46, -54, 92, 108, w) + tx(0, -26, 'Bond', 22) + L('M-30-6H30M-30 12H30M-30 30H8', nav, 4)) + at(178, 94, 1, R(-40, -46, 80, 92, sky) + tx(0, -20, 'Stock', 20) + L('M-26 28L-8 8 6 18 28-6', nav, 6))],
  ma42: [ver, w, 'Real interest', R(26, 30, 84, 126, w) + tx(68, 82, '7%', 36) + tx(68, 112, 'on paper', 17) + R(134, 84, 84, 72, yel) + tx(176, 126, '4%', 36) + tx(176, 147, 'real', 18)],
  ma43: [grn, w, 'What is money?', bill(80, 62, 1.15, -8) + coin(178, 60, 28) + at(82, 130, 1, R(-42, -24, 84, 48, cob) + R(-42, -14, 84, 10, nav, 0)) + cup(180, 136, .72, 0, 2)],
  ma44: [cob, w, 'Banks make money', bank(120, 100, 1.1, w) + bill(40, 132, .66, -8) + arr(74, 134, 98, 134, yel, 7) + bill(140, 132, .66) + bill(148, 142, .66) + bill(206, 128, .5) + bill(212, 146, .5)],
  ma45: [pink, nav, 'Money market', axes() + L('M46 28Q74 120 214 132', cob, 12) + L('M132 20V148', ver, 12) + coin(196, 48, 22)],
  ma46: [nav, w, 'Monetary policy', bank(120, 118, 1.25, w) + at(120, 146, 1, R(-70, -8, 140, 16, yel) + C(28, 0, 14, ver)) + tx(26, 152, '−', 34, w) + tx(214, 152, '+', 34, w)],
  ma47: [org, nav, 'Loanable funds', pig(62, 60, .9) + arr(112, 74, 146, 96, nav, 8) + fac(192, 160, 1, w) + bill(60, 134, .7, -6)],
  ma51: [grn, w, 'Policy mixes', at(76, 92, 1, L('M0 50V-26', w, 9) + C(0, -34, 16, ver) + R(-34, 46, 68, 16, nav)) + at(166, 92, 1, L('M0 50L26-22', w, 9) + C(30, -32, 16, yel) + R(-34, 46, 68, 16, nav))],
  ma52: [ver, w, 'Phillips curve', axes(w) + L('M44 26Q72 128 214 136', w, 12) + L('M120 20V148', yel, 10) + C(120, 119, 11, nav)],
  ma53: [yel, nav, 'Too much money', each(4, i => bill(44 + i * 50, 30 + (i % 2) * 34, .72, [-14, 10, -8, 14][i])) + R(40, 108, 160, 34, ver) + R(20, 138, 200, 24, w) + tx(120, 133, 'print', 22, w)],
  ma54: [pink, nav, 'Deficits, debt', P('M10 160L84 160L84 126L140 126L140 88L190 88L190 44L240 44V180H10Z', cob) + man(54, 124, .7, yel, -1) + bag(212, 22, .6, ver)],
  ma55: [cob, w, 'Crowding out', bank(74, 156, 1.35, yel) + fac(184, 156, .7, w) + arr(134, 104, 164, 104, ver) + man(214, 120, .6, pink, -1)],
  ma56: [nav, w, 'Growth', gr(156) + `<rect x="-4" y="150" width="250" height="30" fill="${wood}"/>` + tree(36, 150, .7) + tree(100, 150, 1.15) + tree(186, 150, 1.75) + coin(172, 74, 11) + coin(202, 96, 11)],
  ma57: [org, nav, 'Policies for growth', at(120, 96, 1, P('M-80-30Q-40-46 0-26Q40-46 80-30V44Q40 28 0 48Q-40 28-80 44Z', w) + L('M0-26V46', nav, 5)) + at(120, 38, 1, P('M-34 0L0-16L34 0L0 16Z', nav) + L('M26 4V24', nav, 5))],
  ma61: [grn, w, 'Balance of payments', R(20, 24, 200, 128, w) + L('M120 24V152M20 56H220', nav, 5) + tx(70, 48, 'in', 21) + tx(170, 48, 'out', 21) + bill(70, 88, .8) + coin(70, 128, 13) + ship(168, 114, .5, ver)],
  ma62: [pink, nav, 'Exchange rates', coin(74, 88, 44) + coin(170, 88, 44, '€') + L('M104 30Q122 18 140 30M138 146Q120 158 102 146', nav, 6)],
  ma63: [ver, w, 'Foreign exchange', at(120, 92, 1, C(0, 0, 60, sky) + P('M-46-26Q-20-44-6-22T-30 14Q-50 0-46-26Z', grn) + P('M8 8Q40-10 46 16T10 46Q0 28 8 8Z', grn)) + coin(34, 44, 20, '¥') + coin(208, 140, 20)],
  ma64: [cob, w, 'Why rates move', L('M14 128L70 92L118 112L178 48L228 62', yel, 12) + at(178, 48, 1, C(0, 0, 18, w) + face(0, 0, .8, 2)) + coin(48, 44, 20, '£')],
  ma65: [yel, nav, 'Cheaper dollar', sea(130) + ship(150, 110, 1.05, ver) + tag(50, 52, 'on sale', .95, -8) + arr(84, 92, 34, 92, nav, 7)],
  ma66: [nav, w, 'Capital flows', bank(46, 152, .8, sky) + bank(194, 152, .8, yel) + tx(46, 78, '2%', 27, w) + tx(194, 78, '6%', 27, yel) + L('M50 46Q120 -2 184 40', w, 7) + P('M178 22L196 46L166 48Z', w) + bill(120, 34, .5)]
};
/* drill, timed-set and mock covers */
const setArt = l => { const b = l.subj === 'micro' ? cob : ver, k = l.kind; return k === 'mock' ? [nav, w, l.short, R(60, 26, 120, 134, w) + L('M80 58H160M80 84H160M80 110H132', nav, 6) + at(178, 126, 1, R(-7, -58, 14, 84, yel) + P('M-7 26L0 44L7 26Z', w), 28)] : k === 'report' ? [grn, w, l.short, each(4, i => R(42 + i * 42, 122 - i * 26, 28, 30 + i * 26, [yel, w, pink, sky][i]))] : k === 'drill' ? ['#1d4a3e', w, l.short, R(24, 20, 192, 126, '#1d4a3e') + L('M56 34V124H196', w, 6) + L('M72 48L176 112', '#9fd4ff', 8) + L('M72 112L176 48', '#ff9d8a', 8) + R(40, 142, 160, 10, wood)] : [b, w, l.short, C(120, 90, 58, w) + L('M120 90V52M120 90l28 16', nav, 8) + L('M120 22V32M188 90h-10M120 158v-10M52 90h10', nav, 6)]; };
window.finishCovers = () => { for (const l of SETS) COVERS[l.id] = setArt(l); };
window.coverArt = id => COVERS[id] ? `<svg viewBox="0 0 240 170" aria-hidden="true" preserveAspectRatio="xMidYMax slice">${COVERS[id][3]}</svg>` : '';

/* ---------- the shopfront: 1200 x 430, cropped evenly from both sides on a phone ---------- */
const lines = (t, m) => { const o = ['']; t.split(' ').forEach(x => { if ((o[o.length - 1] + ' ' + x).trim().length > m && o[o.length - 1]) o.push(x); else o[o.length - 1] = (o[o.length - 1] + ' ' + x).trim(); }); return o; };
window.shopfront = (win, o) => {
  const mo = new Date().getMonth(), cold = mo === 11 || mo < 2, spring = mo >= 2 && mo < 5, one = win.length === 1;
  const flat = (x, y, a, c, n) => `<rect x="${x}" y="${y}" width="${a}" height="${404 - y}" class="${c}"/>` + (cold ? `<path d="M${x - 5} ${y - 6}h${a + 10}v8q-${a / 8} 9-${a / 4} 0t-${a / 4} 0-${a / 4} 0-${a / 4} 0l-10 0z" class="snow"/>` : '') + each(Math.max(1, Math.floor((370 - y) / 58)), j => each(n, i => `<rect x="${x + 18 + i * (a - 36 - 24) / Math.max(1, n - 1)}" y="${y + 26 + j * 58}" width="24" height="34" class="pane${(i * 3 + j * 5 + n) % 4 ? '' : ' lit'}"/>`));
  const trunk = (x, k) => `<g transform="translate(${x} 404) scale(${k})"><path d="M-6 0V-70H6V0Z" class="bark"/>${cold ? '<path d="M0-66L-30-112M0-70L26-118M0-60L0-130M-16-90L-40-92M14-94L38-92" class="twig"/>' : `<circle cy="-96" r="42" class="${spring ? 'blos' : 'leaf'}"/><circle cx="-26" cy="-78" r="24" class="${spring ? 'blos' : 'leaf'}"/><circle cx="28" cy="-80" r="22" class="${spring ? 'blos' : 'leaf'}"/>`}</g>`;
  const bk = (l, x) => { const c = o.cover(l), T = lines(c[2], 11), z = T.some(t => t.length > 11) ? 17 : T.length > 2 ? 18 : 21, h = 30 + T.length * z; return `<a href="${o.href(l)}" data-bk="${l.id}" class="wb" aria-label="${E.esc(o.sub(l) + ': ' + l.title)}"><rect x="${x + 6}" y="184" width="142" height="180" fill="#0004"/><rect x="${x}" y="178" width="142" height="180" fill="${c[0]}" stroke="${nav}" stroke-width="4"/><svg x="${x + 2}" y="${176 + h}" width="138" height="${180 - h}" viewBox="0 0 240 170" preserveAspectRatio="xMidYMax slice">${c[3]}</svg><rect x="${x}" y="178" width="8" height="180" fill="#0003"/>${T.map((t, i) => tx(x + 17, 178 + 24 + i * (z + 1), t, z, c[1], 'start')).join('')}<rect x="${x}" y="178" width="142" height="180" fill="none" stroke="${nav}" stroke-width="4"/>${o.done(l) ? `<circle cx="${x + 132}" cy="184" r="19" fill="#fff" stroke="${nav}" stroke-width="4"/><path d="M${x + 123} 184l7 8 12-15" fill="none" stroke="${ver}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}<text x="${x + 71}" y="382" text-anchor="middle" class="card">${o.sub(l)}</text></a>`; };
  return `<svg class="shop" viewBox="0 0 1200 430" preserveAspectRatio="xMidYMax slice" role="group" aria-label="The bookshop window"><rect width="1200" height="430" class="sky"/><circle cx="1010" cy="78" r="38" class="sun"/>${each(14, i => `<circle cx="${(i * 283) % 1200}" cy="${18 + (i * 67) % 120}" r="2.5" class="star"/>`)}
  ${flat(-10, 176, 124, 'b1', 3)}${flat(114, 118, 112, 'b2', 2)}${flat(890, 150, 118, 'b2', 3)}${flat(1008, 206, 96, 'b3', 2)}${flat(1104, 132, 110, 'b1', 2)}${trunk(292, 1)}${trunk(1052, 1.1)}
  <rect y="402" width="1200" height="30" class="walk"/><rect y="418" width="1200" height="14" class="curb"/>
  <rect x="346" y="62" width="508" height="342" class="front"/><rect x="334" y="48" width="532" height="16" class="trim"/>${cold ? '<path d="M330 42h540v10q-34 12-67 0t-68 0-67 0-68 0-67 0-68 0-68 0-67 0z" class="snow"/>' : ''}
  <text x="600" y="106" text-anchor="middle" class="sign">The Margin Bookshop</text>${each(16, i => `<path d="M${346 + i * 31.75} 122h31.750v24a15.870 11 0 0 1-31.750 0z" fill="${i % 2 ? '#fff' : yel}"/>`)}<path d="M346 122H854" stroke="${nav}" stroke-width="4"/>
  <rect x="368" y="166" width="346" height="224" class="glass"/>${win.length ? win.map((l, i) => bk(l, one ? 470 : 386 + i * 168)).join('') : `<text x="541" y="286" text-anchor="middle" class="card" style="font-size:24px">Every book is read</text>`}
  <rect x="738" y="178" width="94" height="226" class="door"/><rect x="750" y="192" width="70" height="116" class="glass" style="stroke-width:3"/><rect x="757" y="232" width="56" height="28" rx="3" fill="${ver}"/><text x="785" y="252" text-anchor="middle" class="open">Open</text><circle cx="820" cy="326" r="5" fill="${yel}"/>
  <g class="aboard"><path d="M250 410L262 288H336L348 410Z" fill="${wood}"/><path d="M261 398L271 298H327L337 398Z" fill="#1d4a3e"/><text x="299" y="342" text-anchor="middle" class="ch tW" style="font-size:27px">${E.esc(o.board[0])}</text><text x="299" y="372" text-anchor="middle" class="ch tP" style="font-size:27px">${E.esc(o.board[1])}</text></g>
  <path d="M884 404q-6-44 18-48l2-14 10 9h10l10-9 1 18q9 8 0 18q14 14 4 26z" class="cat"/><circle cx="915" cy="362" r="3" fill="${nav}"/><circle cx="929" cy="362" r="3" fill="${nav}"/><path d="M884 402q-24 2-22-18" fill="none" class="tail"/></svg>`;
};
}

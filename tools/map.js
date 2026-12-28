/* Turns OpenStreetMap files into js/map.js: real streets around Gandhipuram at true size.
     node tools/map.js <folder with streets.json and places.json>
   Map data (c) OpenStreetMap contributors, ODbL. 1 unit = 1 metre, x east, z south, 0,0 = the Gandhipuram roundana area. */
const fs = require('fs'), path = require('path');
const dir = process.argv[2], load = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).elements;
const M = p => [(p.lon - 76.9669) * 109270, (11.0168 - p.lat) * 110574];
const BOX = [-2150, 1350, -900, 2200], inBox = p => p[0] > BOX[0] && p[0] < BOX[1] && p[1] > BOX[2] && p[1] < BOX[3];
/* road class: 0 trunk, 1 primary, 2 secondary, 3 tertiary, 4 side street */
const CLASS = h => /^trunk/.test(h) ? 0 : /^primary/.test(h) ? 1 : /^secondary/.test(h) ? 2 : /^tertiary/.test(h) ? 3 : /^(residential|unclassified|living_street)$/.test(h) ? 4 : -1;
const ALIAS = { 'Bharathiyar Road': 'Bharathiar Road', 'Sathy Road': 'Sathy Main Road', 'Sathi Road': 'Sathy Main Road', 'Diwan Bhadur Road': 'DB Road', 'Diwan Bahadur Road': 'DB Road', 'Dr Nanjappa Road': 'Nanjappa Road' };

/* 1. every way as points about 12 m apart */
const P = [], S = [], seen = new Map();
const point = (x, z, lv) => { const k = lv + ':' + Math.round(x * 2) + ',' + Math.round(z * 2); let i = seen.get(k); if (i === undefined) { i = P.push({ x, z, lv }) - 1; seen.set(k, i); } return i; };
for (const w of load('streets.json')) {
  const t = w.tags, c = CLASS(t.highway); if (c < 0 || !w.geometry) continue;
  const lv = t.bridge && t.bridge !== 'no' ? 1 : 0, g = w.geometry.map(M), name = ALIAS[t.name] || t.name || '', one = t.oneway === 'yes' && c < 4 && !/_link$/.test(t.highway) && t.junction !== 'roundabout';
  for (let i = 1; i < g.length; i++) {
    const [ax, az] = g[i - 1], [bx, bz] = g[i]; if (!inBox(g[i - 1]) || !inBox(g[i])) continue;
    const l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 12)); let a = point(ax, az, lv);
    for (let j = 1; j <= n; j++) { const b = point(ax + (bx - ax) * j / n, az + (bz - az) * j / n, lv); if (a !== b) S.push({ a, b, c, name, one, lv }); a = b; }
  }
}
/* a flyover touches the ground where its way ends: join those points */
const ground = new Map(P.map((p, i) => [p.lv ? null : Math.round(p.x * 2) + ',' + Math.round(p.z * 2), i]));
const same = i => { const p = P[i]; if (!p.lv) return i; const g = ground.get(Math.round(p.x * 2) + ',' + Math.round(p.z * 2)); return g === undefined ? i : g; };
for (const s of S) { s.a = same(s.a); s.b = same(s.b); }

/* 2. the two one-way halves of a divided road become one middle line */
const CELL = 40, grid = new Map(), key = (x, z) => Math.floor(x / CELL) * 10000 + Math.floor(z / CELL);
for (const s of S) if (s.one) { const a = P[s.a], b = P[s.b], k = key((a.x + b.x) / 2, (a.z + b.z) / 2); (grid.get(k) || grid.set(k, []).get(k)).push(s); }
const move = P.map(() => null);
for (const s of S) if (s.one) for (const i of [s.a, s.b]) {
  const p = P[i], a = P[s.a], b = P[s.b], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; let best = 34, to = null;
  for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (const o of grid.get(key(p.x + u * CELL, p.z + v * CELL)) || []) {
    if (o.lv !== s.lv || o.c > s.c + 1 || o.name && s.name && o.name !== s.name) continue;
    const A = P[o.a], B = P[o.b], ex = B.x - A.x, ez = B.z - A.z, m = Math.hypot(ex, ez) || 1; if ((ex * dx + ez * dz) / m / l > -.8) continue;
    const t = Math.max(0, Math.min(1, ((p.x - A.x) * ex + (p.z - A.z) * ez) / m / m)), qx = A.x + ex * t, qz = A.z + ez * t, d = Math.hypot(qx - p.x, qz - p.z);
    if (d < best) { best = d; to = [(p.x + qx) / 2, (p.z + qz) / 2]; }
  }
  if (to) move[i] = to;
}
move.forEach((m, i) => { if (m) { P[i].x = m[0]; P[i].z = m[1]; } });

/* 3. points that now sit together become one */
const root = P.map((_, i) => i), find = i => root[i] === i ? i : (root[i] = find(root[i])), pg = new Map();
const used = new Set(S.flatMap(s => [s.a, s.b]));
for (const i of used) {
  const p = P[i]; let hit = null;
  for (let u = -1; u <= 1 && hit === null; u++) for (let v = -1; v <= 1 && hit === null; v++) for (const j of pg.get(key(p.x + u * CELL, p.z + v * CELL)) || []) if (P[j].lv === p.lv && Math.hypot(P[j].x - p.x, P[j].z - p.z) < 8.5) { hit = j; break; }
  if (hit === null) { const k = key(p.x, p.z); (pg.get(k) || pg.set(k, []).get(k)).push(i); } else root[i] = find(hit);
}
let adj = new Map();
const link = (a, b, o) => { if (a === b) return; const A = adj.get(a) || adj.set(a, new Map()).get(a), B = adj.get(b) || adj.set(b, new Map()).get(b), old = A.get(b); if (old && old.c <= o.c) { if (!old.name) old.name = o.name; return; } const e = { c: o.c, name: o.name || (old && old.name) || '', lv: o.lv }; A.set(b, e); B.set(a, e); };
for (const s of S) link(find(s.a), find(s.b), s);
const drop = (a, b) => { adj.get(a).delete(b); adj.get(b).delete(a); for (const n of [a, b]) if (!adj.get(n).size) adj.delete(n); };

/* 4. keep the piece that holds the bus stand, and cut tiny dead ends */
const walkFrom = s => { const got = new Set([s]), todo = [s]; while (todo.length) for (const n of adj.get(todo.pop()).keys()) if (!got.has(n)) { got.add(n); todo.push(n); } return got; };
const nearest = (x, z) => { let b = null, d = 1e9; for (const [i, A] of adj) { if (![...A.values()].some(e => e.c < 4)) continue; const m = Math.hypot(P[i].x - x, P[i].z - z); if (m < d) { d = m; b = i; } } return b; };
const keep = walkFrom(nearest(0, 0)); for (const n of [...adj.keys()]) if (!keep.has(n)) adj.delete(n);
const chains = () => {
  const done = new Set(), out = [], ek = (a, b) => a < b ? a + '_' + b : b + '_' + a;
  const run = (a, b) => { const o = adj.get(a).get(b), line = [a, b]; done.add(ek(a, b));
    for (;;) { const n = line[line.length - 1], A = adj.get(n); if (A.size !== 2) break; const nx = [...A.keys()].find(q => q !== line[line.length - 2]), e = A.get(nx); if (done.has(ek(n, nx)) || e.lv !== o.lv || (e.c > 3) !== (o.c > 3) || e.name && o.name && e.name !== o.name) break; done.add(ek(n, nx)); if (!o.name) o.name = e.name; o.c = Math.min(o.c, e.c); line.push(nx); }
    return { line, c: o.c, name: o.name, lv: o.lv }; };
  for (const pass of [1, 0]) for (const [a, A] of adj) if (!pass || A.size !== 2) for (const b of A.keys()) if (!done.has(ek(a, b))) out.push(run(a, b));
  return out;
};
const len = l => l.reduce((s, n, i) => i ? s + Math.hypot(P[n].x - P[l[i - 1]].x, P[n].z - P[l[i - 1]].z) : 0, 0);
for (let pass = 0; pass < 3; pass++) for (const C of chains()) { const a = C.line[0], b = C.line[C.line.length - 1]; if (len(C.line) < 45 && (adj.get(a) && adj.get(a).size === 1 || adj.get(b) && adj.get(b).size === 1)) for (let i = 1; i < C.line.length; i++) if (adj.get(C.line[i - 1]) && adj.get(C.line[i - 1]).has(C.line[i])) drop(C.line[i - 1], C.line[i]); }

/* 5. thin out the points, lift the flyovers */
const simplify = (pts, tol) => { if (pts.length < 3) return pts; const a = pts[0], b = pts[pts.length - 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); let m = 0, at = 0; for (let i = 1; i < pts.length - 1; i++) { const d = l < 1 ? Math.hypot(pts[i][0] - a[0], pts[i][1] - a[1]) : Math.abs((pts[i][0] - a[0]) * dz - (pts[i][1] - a[1]) * dx) / l; if (d > m) { m = d; at = i; } } return m > tol ? [...simplify(pts.slice(0, at + 1), tol).slice(0, -1), ...simplify(pts.slice(at), tol)] : [a, b]; };
const all = chains();
/* height of a junction: along flyovers, climbing 6 m in every 100 from where they meet the ground */
const H = new Map(), deck = all.filter(C => C.lv), high = new Set(deck.flatMap(C => C.line));
const low = new Set(all.filter(C => !C.lv).flatMap(C => C.line));
const queue = [...high].filter(n => low.has(n)); queue.forEach(n => H.set(n, 0));
const next = new Map(); for (const C of deck) for (let i = 1; i < C.line.length; i++) for (const [a, b] of [[C.line[i - 1], C.line[i]], [C.line[i], C.line[i - 1]]]) (next.get(a) || next.set(a, []).get(a)).push(b);
while (queue.length) { const a = queue.shift(); for (const b of next.get(a) || []) { if (low.has(b)) continue; const h = Math.min(8, H.get(a) + Math.hypot(P[b].x - P[a].x, P[b].z - P[a].z) * .065); if (!H.has(b) || h < H.get(b) - .01) { H.set(b, h); queue.push(b); } } }
const height = n => low.has(n) ? 0 : H.has(n) ? H.get(n) : 8;

const ids = new Map(), nodes = [], node = n => { let i = ids.get(n); if (i === undefined) { i = nodes.push([Math.round(P[n].x), Math.round(P[n].z), +height(n).toFixed(1)]) - 1; ids.set(n, i); } return i; };
const names = [''], nameId = s => { let i = names.indexOf(s); return i < 0 ? names.push(s) - 1 : i; };
const roads = [];
for (const C of all) {
  const L = C.line.filter((n, i) => i === 0 || adj.get(C.line[i - 1]) && adj.get(C.line[i - 1]).has(n)); if (L.length < 2 || !adj.get(L[0]) || !adj.get(L[0]).has(L[1])) continue;
  /* a loop back to itself is cut in two */
  const parts = L[0] === L[L.length - 1] ? [L.slice(0, Math.ceil(L.length / 2)), L.slice(Math.ceil(L.length / 2) - 1)] : [L];
  for (const p of parts) if (p.length > 1) {
    const pts = simplify(p.map(n => [Math.round(P[n].x), Math.round(P[n].z), +height(n).toFixed(1)]), 1.6), a = node(p[0]), b = node(p[p.length - 1]); if (a === b) continue;
    roads.push([a, b, C.c, nameId(C.name), C.lv, pts.slice(1, -1).flatMap(q => C.lv ? q : q.slice(0, 2))]);
  }
}
/* long roads are cut into pieces of about 150 m, so the game can build the town piece by piece */
for (let i = roads.length - 1; i >= 0; i--) {
  const [a, b, c, nm, lv, mid] = roads[i], W = lv ? 3 : 2, pts = [nodes[a], ...Array.from({ length: mid.length / W }, (_, k) => mid.slice(k * W, k * W + W)), nodes[b]].map(p => [p[0], p[1], p[2] || 0]);
  const cum = [0]; for (let j = 1; j < pts.length; j++) cum.push(cum[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]));
  const total = cum[cum.length - 1], n = Math.ceil(total / 160); if (n < 2) continue;
  const at = s => { let j = 1; while (j < cum.length - 1 && cum[j] < s) j++; const t = (s - cum[j - 1]) / (cum[j] - cum[j - 1] || 1); return pts[j - 1].map((v, q) => +(v + (pts[j][q] - v) * t).toFixed(1)); };
  roads.splice(i, 1); let from = a;
  for (let k = 0; k < n; k++) { const s0 = total * k / n, s1 = total * (k + 1) / n, to = k === n - 1 ? b : nodes.push(at(s1)) - 1; roads.push([from, to, c, nm, lv, pts.filter((p, j) => cum[j] > s0 + 2 && cum[j] < s1 - 2).flatMap(q => lv ? q : q.slice(0, 2))]); from = to; }
}
/* 6. named places and traffic lights */
const places = [], signals = [];
for (const e of load('places.json')) {
  const t = e.tags || {}, c = e.center || e; if (c.lat === undefined) continue; const [x, z] = M(c).map(Math.round); if (!inBox([x, z])) continue;
  if (t.highway === 'traffic_signals') signals.push([x, z]); else if (t.name) places.push([t.name, t.amenity || t.shop && 'shop' || t.tourism || t.leisure || t.railway || t.man_made || t.junction && 'junction' || 'other', x, z]);
}
fs.writeFileSync(path.join(__dirname, '../js/map.js'), '/* Made by tools/map.js. Streets and places (c) OpenStreetMap contributors (ODbL).\n   roads: [from, to, class, name, flyover, points between]. 1 unit = 1 metre. */\nconst MAP = ' + JSON.stringify({ names, nodes, roads, signals, places: places.filter(p => p[1] !== 'other') }) + ';\n');
const km = c => (roads.filter(r => r[2] === c).reduce((s, r) => { const q = [nodes[r[0]], ...Array.from({ length: r[5].length / (r[4] ? 3 : 2) }, (_, i) => r[5].slice(i * (r[4] ? 3 : 2))), nodes[r[1]]]; return s + q.reduce((t, p, i) => i ? t + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0, 0); }, 0) / 1000).toFixed(1);
console.log('junctions', nodes.length, 'roads', roads.length, 'flyover pieces', roads.filter(r => r[4]).length, 'km by class', [0, 1, 2, 3, 4].map(km).join(' '), 'signals', signals.length, 'places', places.length);

/* Kovai: roads, buildings, signs, trees, landmarks, sky and weather.
   Road layout is laid by hand from OpenStreetMap shapes (c) OpenStreetMap contributors, with distances shortened.
   Metres. x = east, z = south, y = up. A road heading (dx, dz) has its left side at (dz, -dx). India drives on the left. */

const City = (() => {
  const SCALE = 1.5, WALK = 3.4;
  /* seeded random, so the city is the same every time */
  let seed = 641012;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pickR = a => a[Math.floor(rnd() * a.length)], range = (a, b) => a + rnd() * (b - a);

  /* ---------- road map ---------- */
  /* Junctions, x east and z south from the Gandhipuram roundana (one unit is about 3 real metres).
     Cross Cut, Nanjappa, Sathy, 100 Feet, Bharathiar and Avinashi Roads are placed from OpenStreetMap; change a street here. */
  const P = {
    G: [0, 0], N1: [-33, 198], U: [-61, 511], CC1: [-119, -6], CC2: [-239, -2], CC3: [-354, 5],
    H1: [83, -136], H2: [-119, -99], H3: [-239, -77], H4: [-305, -70], B1: [200, 22], B2: [390, 75],
    A1: [140, 452], AS: [424, 262], F0: [-6, 524], F1: [110, 516, 8], F2: [292, 420, 8], F3: [390, 328],
    D1: [-420, 120], D2: [-420, 250], D3: [-420, 380], M1: [-260, 90], M2: [-260, 240], M3: [-260, 380],
    W1: [-560, 140], W2: [-560, 260], W3: [-560, 380]
  };
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P['R' + i] = [300 - 150 * Math.cos(a), 620 - 80 * Math.sin(a)]; }
  const nodes = {};
  for (const k in P) nodes[k] = { id: k, x: P[k][0] * SCALE, z: P[k][1] * SCALE, y: P[k][2] || 0, out: [], hw: 0 };

  const ROADS = [
    { n: ['G', 'N1', 'U'], hw: 8, style: 'city', name: ['நஞ்சப்பா ரோடு', 'NANJAPPA ROAD'] },
    { n: ['G', 'CC1', 'CC2', 'CC3'], hw: 6.6, style: 'shop', name: ['கிராஸ் கட் ரோடு', 'CROSS CUT ROAD'] },
    { n: ['G', 'H1'], hw: 7.5, style: 'city', name: ['சத்தி ரோடு', 'SATHY ROAD'] },
    { n: ['H1', 'H2', 'H3', 'H4'], hw: 8, style: 'city', name: ['100 அடி ரோடு', '100 FEET ROAD'] },
    { n: ['CC1', 'H2'], hw: 5.5, style: 'shop' }, { n: ['CC2', 'H3'], hw: 5.5, style: 'shop' }, { n: ['CC3', 'H4'], hw: 5.5, style: 'city' },
    { n: ['G', 'B1', 'B2'], hw: 7.5, style: 'city', name: ['பாரதியார் ரோடு', 'BHARATHIAR ROAD'] },
    { n: ['B2', 'AS'], hw: 7, style: 'city' },
    { n: ['U', 'A1', 'AS'], hw: 8, style: 'city', name: ['அவிநாசி ரோடு', 'AVINASHI ROAD'] },
    { n: ['U', 'F0', 'F1', 'F2', 'F3', 'AS'], hw: 6.5, style: 'fly', name: ['ஜி.டி. நாயுடு மேம்பாலம்', 'GD NAIDU FLYOVER'] },
    { n: ['R0', 'R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R0'], hw: 7, style: 'race', name: ['ரேஸ் கோர்ஸ்', 'RACE COURSE'] },
    { n: ['U', 'R0'], hw: 6.5, style: 'race' }, { n: ['AS', 'R3'], hw: 6.5, style: 'race' },
    { n: ['D1', 'D2', 'D3'], hw: 6.6, style: 'shop', name: ['டி.பி. ரோடு', 'DB ROAD'] },
    { n: ['M1', 'M2', 'M3'], hw: 5.8, style: 'house', name: ['ஆர்.எஸ். புரம்', 'RS PURAM'] },
    { n: ['W1', 'W2', 'W3'], hw: 5.8, style: 'house' },
    { n: ['W1', 'D1', 'M1'], hw: 5.4, style: 'house' }, { n: ['W2', 'D2', 'M2'], hw: 5.4, style: 'shop' }, { n: ['W3', 'D3', 'M3'], hw: 5.4, style: 'house' },
    { n: ['M1', 'CC1'], hw: 6, style: 'city' }, { n: ['M2', 'N1'], hw: 6.2, style: 'city' }, { n: ['M3', 'U'], hw: 6.5, style: 'city' },
    { n: ['W1', 'CC3'], hw: 5.8, style: 'house' }, { n: ['D1', 'CC2'], hw: 6.4, style: 'shop' }
  ];
  const edges = [], byId = {}, segs = [];
  const smooth = (p0, p1, p2, p3, t) => .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
  for (const r of ROADS) {
    const N = r.n.map(k => nodes[k]), loop = N[0] === N[N.length - 1];
    for (let i = 0; i < N.length - 1; i++) {
      const a = N[i], b = N[i + 1], p = i ? N[i - 1] : loop ? N[N.length - 2] : { x: 2 * a.x - b.x, z: 2 * a.z - b.z, y: a.y };
      const q = i < N.length - 2 ? N[i + 2] : loop ? N[1] : { x: 2 * b.x - a.x, z: 2 * b.z - a.z, y: b.y };
      const steps = Math.max(2, Math.round(Math.hypot(b.x - a.x, b.z - a.z) / 14)), pts = [];
      for (let j = 0; j <= steps; j++) { const t = j / steps, e = t * t * (3 - 2 * t); pts.push({ x: smooth(p.x, a.x, b.x, q.x, t), z: smooth(p.z, a.z, b.z, q.z, t), y: a.y + (b.y - a.y) * e }); }
      const e = { id: a.id + '-' + b.id, a: a.id, b: b.id, hw: r.hw, style: r.style, name: r.name, road: r, pts, cum: [0], len: 0, closed: false };
      for (let j = 1; j < pts.length; j++) { const A = pts[j - 1], B = pts[j], l = Math.hypot(B.x - A.x, B.z - A.z); segs.push({ x: A.x, z: A.z, dx: (B.x - A.x) / l, dz: (B.z - A.z) / l, l, y0: A.y, y1: B.y, hw: r.hw, e, s: e.len }); e.len += l; e.cum.push(e.len); }
      edges.push(e); byId[e.id] = byId[b.id + '-' + a.id] = e; a.out.push(e); b.out.push(e); a.hw = Math.max(a.hw, r.hw); b.hw = Math.max(b.hw, r.hw);
    }
  }
  /* point and direction at distance s along a road */
  function at(e, s, o = {}) {
    s = Math.max(0, Math.min(e.len, s)); let i = 1; while (i < e.cum.length - 1 && e.cum[i] < s) i++;
    const A = e.pts[i - 1], B = e.pts[i], l = e.cum[i] - e.cum[i - 1], t = (s - e.cum[i - 1]) / l;
    o.x = A.x + (B.x - A.x) * t; o.z = A.z + (B.z - A.z) * t; o.y = A.y + (B.y - A.y) * t; o.dx = (B.x - A.x) / l; o.dz = (B.z - A.z) / l; o.slope = (B.y - A.y) / l; return o;
  }
  /* the round stone-paved square of RS Puram, with the post clock in its middle */
  const plaza = { x: nodes.D2.x, z: nodes.D2.z, r: 12.4, post: 1.5, id: 'D2' }; nodes.D2.hw = plaza.r / 1.12;
  /* the Gandhipuram roundana, crossed just before the town bus stand */
  const gandhi = { x: nodes.G.x, z: nodes.G.z, r: 13.5, post: 3.4, id: 'G' }, rounds = [plaza, gandhi]; nodes.G.hw = gandhi.r / 1.12;
  /* closest road to a point. d = metres to the left of the road's own direction */
  const GRID = 40, cells = new Map();
  for (const g of segs) { const r = g.hw + 30, x0 = Math.min(g.x, g.x + g.dx * g.l) - r, x1 = Math.max(g.x, g.x + g.dx * g.l) + r, z0 = Math.min(g.z, g.z + g.dz * g.l) - r, z1 = Math.max(g.z, g.z + g.dz * g.l) + r; for (let i = Math.floor(x0 / GRID); i <= Math.floor(x1 / GRID); i++) for (let j = Math.floor(z0 / GRID); j <= Math.floor(z1 / GRID); j++) { const k = i * 1000 + j; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(g); } }
  function near(x, z, o = {}, all) {
    let best = 1e9; const some = !all && cells.get(Math.floor(x / GRID) * 1000 + Math.floor(z / GRID));
    for (const g of some || segs) {
      if (g.e.closed) continue;
      const px = x - g.x, pz = z - g.z;
      const t = Math.max(0, Math.min(g.l, px * g.dx + pz * g.dz)), qx = px - g.dx * t, qz = pz - g.dz * t, m = Math.hypot(qx, qz) - g.hw;
      if (m < best) { best = m; o.e = g.e; o.s = g.s + t; o.d = qx * g.dz - qz * g.dx; o.over = m; o.dx = g.dx; o.dz = g.dz; o.y = g.y0 + (g.y1 - g.y0) * t / g.l; o.slope = (g.y1 - g.y0) / g.l; o.cx = g.x + g.dx * t; o.cz = g.z + g.dz * t; }
    }
    for (const P of rounds) { const pm = Math.hypot(x - P.x, z - P.z) - P.r; if (pm < (o.over === undefined ? best : Math.min(best, o.over))) { o.over = pm; o.cx = P.x; o.cz = P.z; } }
    return some && best > 25 ? near(x, z, o, true) : o; // far from every road in this square: look everywhere
  }
  const clear = (x, z, far) => Math.min(roadGap(x, z, far), ...rounds.map(P => Math.hypot(x - P.x, z - P.z) - P.r)), roadGap = (x, z, far) => { let m = 1e9; for (const g of far ? segs : cells.get(Math.floor(x / GRID) * 1000 + Math.floor(z / GRID)) || []) { const px = x - g.x, pz = z - g.z; if (px > 90 || px < -90 || pz > 90 || pz < -90) continue; const t = Math.max(0, Math.min(g.l, px * g.dx + pz * g.dz)); m = Math.min(m, Math.hypot(px - g.dx * t, pz - g.dz * t) - g.hw); } return m; };

  /* place = [start, end, how far 0-1, side: -1 left / 1 right] */
  function place(p) {
    const e = byId[p[0] + '-' + p[1]], fwd = e.a === p[0], s = (fwd ? p[2] : 1 - p[2]) * e.len, side = (fwd ? 1 : -1) * -p[3], c = at(e, s);
    const L = { x: c.dz * side, z: -c.dx * side };
    return { e, s, side, x: c.x + L.x * (e.hw - 2.2), z: c.z + L.z * (e.hw - 2.2), y: c.y, px: c.x + L.x * (e.hw + 1.6), pz: c.z + L.z * (e.hw + 1.6), lx: L.x, lz: L.z, face: Math.atan2(-L.x, -L.z), dx: c.dx * side, dz: c.dz * side };
  }

  /* shortest way to one place. Ask next(e, s) from anywhere */
  function route(target, closed = []) {
    edges.forEach(e => e.closed = closed.includes(e.id) || closed.includes(e.b + '-' + e.a));
    const D = {}, T = target.e, todo = new Set(Object.keys(nodes)); for (const k in nodes) D[k] = Infinity;
    D[T.a] = target.s; D[T.b] = T.len - target.s;
    while (todo.size) { let k = null; for (const n of todo) if (k === null || D[n] < D[k]) k = n; todo.delete(k); if (D[k] === Infinity) break;
      for (const e of nodes[k].out) { if (e.closed) continue; const o = e.a === k ? e.b : e.a; if (D[k] + e.len < D[o]) D[o] = D[k] + e.len; } }
    const onward = (n, from) => { let b = null, c = Infinity; for (const e of nodes[n].out) { if (e.closed || (e === from && e !== T)) continue; const v = e === T ? (e.a === n ? target.s : e.len - target.s) : e.len + D[e.a === n ? e.b : e.a]; if (v < c) { c = v; b = e; } } return b; };
    return {
      target, D,
      dist(e, s) { const w = Math.min(s + D[e.a], e.len - s + D[e.b]); return e === T ? Math.min(w, Math.abs(s - target.s)) : w; },
      dir(e, s) { if (e === T && Math.abs(s - target.s) <= Math.min(s + D[e.a], e.len - s + D[e.b]) + .01) return target.s > s ? 1 : -1; return e.len - s + D[e.b] < s + D[e.a] ? 1 : -1; },
      /* the road ahead as steps: [{e, s0, s1}] */
      walk(e, s, dir, max = 400) {
        const out = []; let left = max, first = true;
        while (left > 0 && out.length < 12) {
          const goal = e === T && (dir > 0 ? target.s >= s : target.s <= s) && (!first || this.dir(e, s) === dir), end = goal ? target.s : dir > 0 ? e.len : 0;
          out.push({ e, s0: s, s1: end, dir }); left -= Math.abs(end - s); if (goal) break;
          const n = dir > 0 ? e.b : e.a, nx = onward(n, e); if (!nx) break; e = nx; dir = e.a === n ? 1 : -1; s = dir > 0 ? 0 : e.len; first = false;
        }
        return out;
      }
    };
  }

  /* ---------- drawing helpers ---------- */
  const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const texture = (c, repeat) => { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  class Mesher {
    constructor() { this.p = []; this.n = []; this.t = []; this.c = []; }
    quad(a, b, c, d, n, uv, k) {
      for (const q of [a, b, c, a, c, d]) { this.p.push(q[0], q[1], q[2]); this.n.push(n[0], n[1], n[2]); this.c.push(k.r, k.g, k.b); }
      const [u0, v0, u1, v1] = uv; this.t.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
    }
    /* upright wall seen from the side n points to */
    wall(x, z, nx, nz, w, y0, y1, uv, k) { const rx = nz * w / 2, rz = -nx * w / 2; this.quad([x - rx, y0, z - rz], [x + rx, y0, z + rz], [x + rx, y1, z + rz], [x - rx, y1, z - rz], [nx, 0, nz], uv, k); }
    mesh(mat) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); return new THREE.Mesh(g, mat);
    }
  }
  const FONT = '"Baloo Thambi 2", "Nirmala UI", sans-serif';
  function fit(g, text, weight, size, max) { do g.font = `${weight} ${size}px ${FONT}`; while (g.measureText(text).width > max && --size > 8); }
  /* many signboards on one picture. Each is 4 times as wide as it is tall */
  function signSheet(list, paint) {
    const cols = 3, rows = Math.ceil(list.length / 3), w = 680, h = 170;
    const c = canvas(cols * w, rows * h, g => list.forEach((s, i) => { g.save(); g.translate((i % cols) * w, Math.floor(i / cols) * h); g.beginPath(); g.rect(0, 0, w, h); g.clip(); paint(g, s, i, w, h); g.restore(); }));
    const t = texture(c); return { t, uv: i => { const x = i % cols, y = Math.floor(i / cols), e = .002; return [x / cols + e, 1 - (y + 1) / rows + e, (x + 1) / cols - e, 1 - y / rows - e]; } };
  }
  const BOARD = [['#8e1a1f', '#f3d98a', '#eee5d2'], ['#173f66', '#f2efe6', '#e4c25a'], ['#e3b93a', '#7d1518', '#222'], ['#17523a', '#efeade', '#e4c25a'], ['#efeade', '#8e1a1f', '#2b2b2e'], ['#43204f', '#e6c36a', '#eee'], ['#1b1c20', '#e2a34a', '#ddd'], ['#efeade', '#173f66', '#8e1a1f'], ['#b5521e', '#f6f0e2', '#f3dfa8'], ['#1d6166', '#f2efe6', '#e4c25a']];

  /* ---------- everything on screen ---------- */
  const api = { plaza, rounds, SCALE, WALK, nodes, edges, byId, at, near, place, route, signals: [], teaStalls: [], crowd: [], sky: null };
  let scene, chunks = {}, things = [], mats = {}, group, night = [], pools, sun, hemi, dome, hills, rain, fountain, low = false, viewFar = 340, barriers;
  const CH = 170, chunk = (x, z) => { const k = Math.floor(x / CH) + ',' + Math.floor(z / CH); return chunks[k] || (chunks[k] = {}); };
  const mesher = (x, z, m) => { const c = chunk(x, z); return c[m] || (c[m] = m === 'kit' ? new Kit() : new Mesher()); };
  const WHITE = { r: 1, g: 1, b: 1 };

  /* copies of one shape, split into areas so far ones are skipped */
  function scatter(geo, mat, list, shadow, onlyNight, far = 999) {
    const bins = {}, C = far < 100 ? 62 : CH; list.forEach(o => { const k = Math.floor(o.x / C) + ',' + Math.floor(o.z / C); (bins[k] = bins[k] || []).push(o); });
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new V3(0, 1, 0);
    for (const k in bins) {
      const b = bins[k], g = new THREE.BufferGeometry(); for (const n in geo.attributes) g.setAttribute(n, geo.attributes[n]); if (geo.index) g.setIndex(geo.index);
      const mesh = new THREE.InstancedMesh(g, mat, b.length); let cx = 0, cz = 0;
      b.forEach((o, i) => { cx += o.x / b.length; cz += o.z / b.length; const s = o.s || 1; mesh.setMatrixAt(i, m4.compose(new V3(o.x, o.y || 0, o.z), q.setFromAxisAngle(up, o.r || 0), new V3(s, o.sy || s, s))); });
      let r = 0; b.forEach(o => r = Math.max(r, Math.hypot(o.x - cx, o.z - cz))); g.boundingSphere = new THREE.Sphere(new V3(cx, 4, cz), r + 12);
      mesh.castShadow = !!shadow; if (mat.userData.depth) mesh.customDepthMaterial = mat.userData.depth; mesh.userData = { cx, cz, r, far }; things.push(mesh); group.add(mesh); if (onlyNight) night.push(mesh);
    }
  }

  function makeMaterials() {
    const K = low ? 1 : 2, bay = 128, dirt = Surf.grime(low ? 256 : 512), stain = (g, w, h, a = 1) => { if (!Surf.real) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.globalCompositeOperation = 'multiply'; for (let x = 0; x < w; x += dirt.width) for (let y = 0; y < h; y += dirt.height) g.drawImage(dirt, x, y); g.restore(); };
    /* five kinds of front: 0 plaster flats, 1 glass office, 2 old house, 3 metal panels, 4 showroom lattice */
    const facade = kind => {
      const lit = canvas(512, 512, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); }), L2 = lit.getContext('2d'), rgh = kind === 1 ? canvas(512, 512, g => { g.fillStyle = '#0ff'; g.fillRect(0, 0, 512, 512); }) : null, R2 = rgh && rgh.getContext('2d');
      const c = canvas(512 * K, 512 * K, g => {
        g.scale(K, K); g.fillStyle = ['#f4f1ea', '#c9ced0', '#f4efe4', '#b9babb', '#1f2536'][kind]; g.fillRect(0, 0, 512, 512); const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, grad = (x, y, w, h, a, b) => { const q = g.createLinearGradient(x, y, x, y + h); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(x, y, w, h); };
        if (kind === 4) { /* folded metal triangles over a dark wall, with small lamps for the evening */
          for (let y = 0; y < 16; y++) for (let x = -1; x < 16; x++) { const X = x * 32 + (y % 2) * 16, Y = y * 32, up = (x + y * 3) % 4 !== 0, q = g.createLinearGradient(X, Y, X + 32, Y + 32); q.addColorStop(0, up ? '#d9b04e' : '#3a4258'); q.addColorStop(.55, up ? '#a97b27' : '#2b3247'); q.addColorStop(1, up ? '#6e4d17' : '#1c2133'); g.fillStyle = q; g.beginPath(); g.moveTo(X + 16, Y + 3); g.lineTo(X + 30, Y + 28); g.lineTo(X + 2, Y + 28); g.fill(); g.fillStyle = 'rgba(255,240,200,.28)'; g.beginPath(); g.moveTo(X + 16, Y + 3); g.lineTo(X + 18, Y + 28); g.lineTo(X + 2, Y + 28); g.fill(); if (up) { L2.fillStyle = '#ffcf70'; L2.beginPath(); L2.arc(X + 16, Y + 19, 3.4, 0, 7); L2.fill(); } }
          stain(g, 512 * K, 512 * K, .35); return;
        }
        if (kind === 3) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = 150 + rnd() * 34; box(x * 64, y * 64, 63, 63, `rgb(${v},${v * 1.005},${v * 1.02})`); box(x * 64, y * 64 + 62, 64, 2, 'rgba(20,22,26,.55)'); box(x * 64 + 62, y * 64, 2, 64, 'rgba(20,22,26,.55)'); }
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
          const X = x * bay, Y = y * bay, on = rnd() < .4, warm = pickR(['#ffd9a0', '#ffe9c4', '#dbe8f5', '#ffcb85']);
          if (kind === 1) { for (const q of [0, 1]) { const a = 26 + rnd() * 26; grad(X + 3 + q * 63, Y + 14, 60, 98, `rgb(${a + 26},${a + 44},${a + 56})`, `rgb(${a},${a + 12},${a + 20})`); R2.fillStyle = 'rgb(0,18,70)'; R2.fillRect(X + 3 + q * 63, Y + 14, 60, 98); if (rnd() < .3) box(X + 4 + q * 63, Y + 14, 58, 20 + rnd() * 50, 'rgba(205,200,188,.42)'); if (on) { L2.fillStyle = warm; L2.fillRect(X + 4 + q * 63, Y + 16, 58, 92); } } box(X, Y + 112, bay, 16, '#8e9698'); box(X, Y + 112, bay, 2, 'rgba(255,255,255,.4)'); continue; }
          if (kind === 3) { grad(X, Y + 32, bay, 56, '#38454e', '#1a2126'); for (let q = 0; q < 4; q++) box(X + q * 32, Y + 32, 2.5, 56, '#5e6468'); box(X, Y + 30, bay, 3, 'rgba(0,0,0,.5)'); if (on) { L2.fillStyle = warm; L2.fillRect(X + 2, Y + 34, bay - 4, 52); } continue; }
          const old = kind === 2, w = old ? 40 : 58, h = old ? 66 : 58, wx = X + (bay - w) / 2, wy = Y + 38;
          grad(wx - 3, wy + h + 6, w + 6, 34, 'rgba(60,52,40,.26)', 'rgba(60,52,40,0)'); box(wx - 7, wy - 7, w + 14, h + 14, old ? '#5a3a24' : '#d8d2c6'); box(wx - 2, wy - 2, w + 4, h + 4, '#151517'); grad(wx, wy, w, h, '#46545c', '#1c2428');
          if (rnd() < .55) { const hue = pickR(['176,160,128', '120,60,54', '70,92,110', '196,186,166']), cw = w * (.25 + rnd() * .35); box(wx + 1, wy + 1, cw, h - 2, `rgba(${hue},.75)`); for (let q = 2; q < cw; q += 5) box(wx + q, wy + 1, 1.6, h - 2, 'rgba(0,0,0,.25)'); }
          grad(wx, wy, w, 12, 'rgba(0,0,0,.65)', 'rgba(0,0,0,0)'); if (on) { L2.fillStyle = warm; L2.fillRect(wx + 1, wy + 3, w - 2, h - 3); L2.fillStyle = 'rgba(0,0,0,.8)'; for (let i = 1; i < 6; i++) L2.fillRect(wx + w * i / 6, wy, 1.4, h); }
          if (old) for (const q of [wx - 21, wx + w + 7]) { box(q, wy - 3, 14, h + 6, '#3f5b4d'); for (let i = 0; i < 12; i++) box(q + 2, wy + 1 + i * 5.4, 10, 1.6, 'rgba(0,0,0,.4)'); } else { box(wx + w / 2 - 1.5, wy, 3, h, '#c8c2b5'); }
          for (let i = 1; i < 7; i++) { box(wx + w * i / 7, wy, 1.1, h, '#0e0f11'); box(wx + w * i / 7 + 1.1, wy, .6, h, 'rgba(255,255,255,.22)'); } for (const q of [.3, .68]) box(wx, wy + h * q, w, 1.2, '#0e0f11');
          box(wx - 9, wy + h + 6, w + 18, 4, '#cfc8ba'); box(wx - 9, wy + h + 10, w + 18, 3, 'rgba(0,0,0,.32)');
          if (!old && rnd() < .3) { const ax = X + 4, ay = Y + 84; box(ax, ay, 30, 21, '#d6d6d1'); box(ax, ay + 21, 30, 4, 'rgba(0,0,0,.35)'); g.fillStyle = '#3a3d40'; g.beginPath(); g.arc(ax + 11, ay + 10.5, 8, 0, 7); g.fill(); g.strokeStyle = '#8a8d8e'; g.lineWidth = .8; for (let q = 2; q < 9; q += 2) { g.beginPath(); g.arc(ax + 11, ay + 10.5, q, 0, 7); g.stroke(); } grad(ax + 6, ay + 24, 12, 22, 'rgba(50,44,36,.35)', 'rgba(50,44,36,0)'); }
          if (x === 3) { box(X + 118, Y, 4, bay, '#a7a397'); box(X + 121, Y, 1.5, bay, 'rgba(0,0,0,.4)'); }
        }
        stain(g, 512 * K, 512 * K, kind === 1 ? .3 : kind === 3 ? .5 : .85);
      });
      const o = { map: texture(c, true), vertexColors: true, emissive: 0xffffff, emissiveMap: texture(lit, true), emissiveIntensity: 0 };
      if (kind === 1) { const r = new THREE.CanvasTexture(rgh); r.wrapS = r.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ ...o, roughnessMap: r, metalnessMap: r, roughness: 1, metalness: 1, envMapIntensity: .9 }); }
      return new THREE.MeshLambertMaterial(o);
    };
    for (let i = 0; i < 5; i++) mats['wall' + i] = facade(i);
    /* ground-floor shops */
    const front = canvas(2048 * K, 256 * K, g => {
      g.scale(K, K); const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, grad = (x, y, w, h, a, b) => { const q = g.createLinearGradient(x, y, x, y + h); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(x, y, w, h); }, cloth = ['#6b3340', '#3d574d', '#9a8049', '#4a4460', '#7d4c40', '#46607a', '#614253', '#8a8064'];
      /* a look into a real room: side walls, ceiling, floor and goods at different depths. 0 sarees, 4 medicines, 5 groceries, 7 phones */
      const room = (X, i) => {
        const poly = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], j) => j ? g.lineTo(X + x, y) : g.moveTo(X + x, y)); g.fill(); }, ell = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(X + x, y, a, b, 0, 0, 7); g.fill(); };
        const [wall, sideA, floor] = { 0: ['#cdb68c', '#8e7852', '#6d5236'], 4: ['#dfe3e0', '#a9b3b0', '#8b8f8d'], 5: ['#a8946c', '#6c5b3f', '#58492f'], 7: ['#3c4654', '#252c36', '#2f3338'] }[i];
        poly([[8, 14], [248, 14], [206, 50], [50, 50]], i === 7 ? '#1c2128' : '#b3a78e'); poly([[8, 14], [50, 50], [50, 184], [8, 256]], sideA); poly([[248, 14], [206, 50], [206, 184], [248, 256]], sideA); poly([[8, 256], [50, 184], [206, 184], [248, 256]], floor); grad(X + 50, 50, 156, 134, wall, sideA);
        for (const x of [78, 142]) poly([[x - 6, 24], [x + 42, 24], [x + 38, 32], [x, 32]], '#fffdf2');
        if (i === 0) {
          for (let r = 0; r < 3; r++) { for (let s = 0; s < 6; s++) for (let q = 0; q < 5; q++) { box(X + 56 + s * 24.5, 78 - q * 4.4 + r * 31, 20, 4, cloth[(s * 3 + q * 5 + r * 2) % 8]); box(X + 56 + s * 24.5, 81 - q * 4.4 + r * 31, 20, 1, 'rgba(0,0,0,.4)'); } box(X + 52, 83 + r * 31, 152, 3, '#5c4630'); }
          for (const [x, w0, c] of [[13, 13, 0], [29, 10, 5], [217, 10, 3], [230, 14, 4]]) { const o = x < 128 ? x : 248 - x, y0 = 42 + (x < 128 ? 30 - x : x - 226) * -.5, h = 120 + (x < 20 || x > 225 ? 30 : 0); grad(X + x, y0, w0, h, cloth[c], '#241713'); for (let q = 3; q < w0; q += 4) box(X + x + q, y0, 1.2, h, 'rgba(0,0,0,.28)'); box(X + x, y0 + h - 12, w0, 5, '#b98f3e'); }
          for (const [x, c] of [[78, 0], [180, 3]]) { ell(x, 116, 6.5, 9, '#a57f66'); poly([[x - 4, 122], [x + 4, 122], [x + 14, 132], [x + 11, 166], [x + 19, 234], [x - 19, 234], [x - 11, 166], [x - 14, 132]], cloth[c]); poly([[x - 12, 130], [x - 5, 127], [x + 13, 164], [x + 10, 172]], '#c39b4b'); for (const q of [-9, -3, 3, 9]) box(X + x + q, 178, 1.4, 55, 'rgba(0,0,0,.3)'); box(X + x - 19, 227, 38, 5, '#b98f3e'); }
        } else if (i === 4) {
          for (let r = 0; r < 7; r++) { for (let x = 54; x < 200;) { const w0 = 4 + rnd() * 8, h = 6 + rnd() * 6; box(X + x, 68 + r * 16 - h, w0, h, `hsl(${pickR([200, 210, 150, 20, 350, 40])},${12 + rnd() * 26}%,${62 + rnd() * 26}%)`); x += w0 + .8; } box(X + 51, 68 + r * 16, 154, 2, '#8f9995'); }
          grad(X + 26, 172, 204, 72, '#eef1ee', '#98a09c'); box(X + 26, 172, 204, 5, '#ffffff'); box(X + 26, 196, 204, 7, '#3b8c5a'); ell(128, 122, 9, 12, '#8d5a3a'); ell(128, 114, 9.5, 7, '#15100e'); poly([[106, 172], [110, 140], [122, 134], [134, 134], [146, 140], [150, 172]], '#e6e6e2');
        } else if (i === 5) {
          for (let r = 0; r < 3; r++) { for (let s = 0; s < 9; s++) { box(X + 56 + s * 16.4, 84 + r * 30, 12, 17, ['#8a5a2a', '#b98a3c', '#6f3b22', '#c9b487', '#7c7a3c'][(s + r * 2) % 5]); box(X + 56 + s * 16.4, 81 + r * 30, 12, 4, ['#a8322a', '#d8d4c8', '#2f5f86'][(s + r) % 3]); box(X + 58 + s * 16.4, 86 + r * 30, 2, 13, 'rgba(255,255,255,.35)'); } box(X + 51, 101 + r * 30, 154, 3, '#4b3a24'); }
          for (let s = 0; s < 9; s++) { const x = 20 + s * 26; for (let q = 0; q < 6 + s % 3; q++) { box(X + x, 28 + q * 9, 11, 8, ['#a83a32', '#c79a35', '#3c6f9a', '#4f8a54', '#8a4a7a'][s % 5]); box(X + x + 2, 30 + q * 9, 7, 2, 'rgba(255,255,255,.6)'); } }
          for (let s = 0; s < 5; s++) { const x = 36 + s * 46; poly([[x - 20, 250], [x - 17, 206], [x + 17, 206], [x + 20, 250]], ['#b7a27a', '#c4b28c'][s % 2]); ell(x, 206, 18, 6.5, '#8d7a55'); ell(x, 205, 15, 5, ['#d9cfa8', '#a8602c', '#c9a23c', '#6d4a2c', '#e4ddc8'][s]); }
        } else {
          for (const [x, a, b] of [[58, '#5c7fa8', '#22344f'], [108, '#a8705c', '#47222a'], [158, '#5c9a8a', '#1f4440']]) { grad(X + x, 60, 40, 62, a, b); box(X + x + 13, 70, 14, 34, '#0f1216'); grad(X + x + 14, 72, 12, 29, '#dfe8ef', '#7f9fc0'); box(X + x + 8, 110, 24, 3, 'rgba(255,255,255,.75)'); }
          for (const x of [14, 212]) for (let q = 0; q < 5; q++) { box(X + x + 4, 62 + q * 24, 24, 15, '#10141a'); box(X + x + 6, 64 + q * 24, 20, 11, ['#6e93b8', '#b88a6e', '#7ab89c'][q % 3]); }
          grad(X + 24, 168, 208, 74, 'rgba(190,215,225,.75)', '#4a535c'); box(X + 24, 168, 208, 3, '#ffffff'); for (let r = 0; r < 2; r++) for (let s = 0; s < 14; s++) { box(X + 32 + s * 14, 178 + r * 24, 8, 15, '#14171c'); box(X + 33 + s * 14, 180 + r * 24, 6, 11, '#54708c'); }
          ell(86, 132, 8, 11, '#a56d47'); ell(86, 125, 8.5, 6.5, '#15100e'); poly([[66, 168], [70, 148], [81, 143], [91, 143], [102, 148], [106, 168]], '#2f4f78');
        }
        for (const x of [8, 244]) box(X + x, 14, 4, 242, '#8e9296'); if (i === 7 || i === 0) { g.fillStyle = 'rgba(225,238,245,.1)'; g.beginPath(); g.moveTo(X + 30, 256); g.lineTo(X + 120, 14); g.lineTo(X + 165, 14); g.lineTo(X + 75, 256); g.fill(); box(X + 126, 14, 3, 242, '#9da2a6'); }
        grad(X + 8, 14, 240, 34, 'rgba(0,0,0,.45)', 'rgba(0,0,0,0)'); grad(X + 8, 210, 240, 46, 'rgba(0,0,0,0)', 'rgba(0,0,0,.35)');
      };
      for (let i = 0; i < 8; i++) {
        const X = i * 256; box(X, 0, 256, 256, '#6d675d'); grad(X, 0, 256, 20, '#2c2a27', '#4a4640');
        if (i === 6 || i === 3) { const a = i === 6 ? '#8c9093' : '#54707c'; box(X + 10, 16, 236, 240, a); for (let y = 16; y < 250; y += 7) { box(X + 10, y, 236, 2, 'rgba(255,255,255,.22)'); box(X + 10, y + 4, 236, 2.4, 'rgba(0,0,0,.34)'); } grad(X + 10, 16, 236, 60, 'rgba(0,0,0,.5)', 'rgba(0,0,0,0)'); grad(X + 10, 190, 236, 66, 'rgba(90,70,45,0)', 'rgba(90,70,45,.5)'); box(X + 116, 226, 24, 6, '#222'); if (i === 3) { g.fillStyle = 'rgba(240,235,220,.75)'; g.font = '700 26px sans-serif'; g.fillText('TO LET', X + 80, 130); } continue; }
        if (i === 0 || i === 4 || i === 5 || i === 7) { room(X, i); continue; }
        grad(X + 8, 14, 240, 242, '#d8c9a4', '#5c4c38'); box(X + 8, 14, 240, 12, '#26231f'); for (const q of [50, 150]) { box(X + q, 28, 58, 4, '#fffbee'); grad(X + q - 14, 32, 86, 44, 'rgba(255,250,225,.55)', 'rgba(255,250,225,0)'); }
        if (i % 4 === 0) { for (let r = 0; r < 3; r++) { for (let s = 0; s < 26; s++) { const c = cloth[Math.floor(rnd() * 8)]; box(X + 14 + s * 9, 46 + r * 30, 8, 24, c); box(X + 14 + s * 9, 46 + r * 30, 2, 24, 'rgba(255,255,255,.16)'); } box(X + 12, 70 + r * 30, 234, 4, '#4a3520'); } for (let s = 0; s < 3; s++) { const x = X + 44 + s * 82, c = cloth[(i + s * 3) % 8]; grad(x - 15, 126, 30, 92, c, '#1d1512'); box(x + 4, 128, 5, 88, '#c49a45'); g.fillStyle = '#c7a184'; g.beginPath(); g.ellipse(x, 113, 7, 10, 0, 0, 7); g.fill(); } }
        else if (i === 1) { grad(X + 8, 26, 240, 230, '#39454c', '#14191c'); for (const [s, c] of [[0, '#8d7a62'], [1, '#57626d'], [2, '#77505a'], [3, '#b1a78f']]) { const x = X + 38 + s * 60; grad(x - 13, 92, 26, 62, c, '#1b1a1a'); g.fillStyle = '#9b8674'; g.beginPath(); g.ellipse(x, 80, 6.5, 9, 0, 0, 7); g.fill(); box(x - 7, 154, 5.5, 60, '#23262b'); box(x + 2, 154, 5.5, 60, '#23262b'); } box(X + 172, 44, 62, 88, '#c9c2b2'); box(X + 176, 48, 54, 52, '#8a6f5c'); box(X + 180, 106, 46, 5, '#444'); box(X + 180, 116, 34, 4, '#777'); }
        else if (i % 4 === 1) { for (let r = 0; r < 5; r++) { for (let s = 0; s < 19; s++) box(X + 14 + s * 12.3, 44 + r * 27 + (s * 7 % 5), 10, 21 - (s * 7 % 5), `hsl(${(r * 90 + s * 47) % 360},${10 + rnd() * 22}%,${28 + rnd() * 30}%)`); box(X + 12, 65 + r * 27, 234, 3.5, '#3c3833'); } }
        else if (i % 4 === 2) { box(X + 12, 40, 234, 80, '#9a8f7c'); for (let s = 0; s < 7; s++) { g.fillStyle = s % 2 ? '#b08a2c' : '#6d8a34'; g.beginPath(); g.ellipse(X + 34 + s * 31, 66, 8, 21, .1, 0, 7); g.fill(); box(X + 33 + s * 31, 32, 1.4, 16, '#222'); } grad(X + 24, 110, 66, 50, '#b7bcbf', '#5b6063'); g.fillStyle = '#2b2622'; g.beginPath(); g.ellipse(X + 57, 112, 30, 6, 0, 0, 7); g.fill(); box(X + 104, 118, 124, 42, 'rgba(160,195,205,.5)'); for (let s = 0; s < 16; s++) { g.fillStyle = s % 3 ? '#b77b35' : '#8a4a24'; g.beginPath(); g.arc(X + 112 + (s % 8) * 15, 140 + Math.floor(s / 8) * 12, 6.5, 0, 7); g.fill(); } }
        else for (let s = 0; s < 3; s++) box(X + 20 + s * 76, 44, 62, 100, '#777');
        if (i === 1) { grad(X + 8, 214, 240, 42, '#4a4743', '#2c2a28'); for (const q of [0, 80, 160, 236]) box(X + 8 + q, 20, 4, 200, '#a9adaf'); g.fillStyle = 'rgba(220,235,240,.1)'; g.beginPath(); g.moveTo(X + 20, 214); g.lineTo(X + 90, 26); g.lineTo(X + 150, 26); g.lineTo(X + 80, 214); g.fill(); grad(X + 8, 14, 240, 40, 'rgba(0,0,0,.5)', 'rgba(0,0,0,0)'); continue; } grad(X + 12, 160, 234, 96, '#6b5136', '#2e2218'); box(X + 12, 160, 234, 5, 'rgba(255,255,255,.3)'); for (let q = 0; q < 6; q++) box(X + 12 + q * 39, 165, 1.5, 91, 'rgba(0,0,0,.4)'); if (i % 2) { box(X + 150, 60, 84, 196, 'rgba(170,200,205,.24)'); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(X + 160, 256); g.lineTo(X + 200, 60); g.lineTo(X + 222, 60); g.lineTo(X + 182, 256); g.fill(); box(X + 190, 60, 3, 196, '#b5b9ba'); }
        grad(X + 8, 14, 240, 46, 'rgba(0,0,0,.5)', 'rgba(0,0,0,0)'); g.fillStyle = 'rgba(28,22,18,.55)'; if (rnd() < .6) { const x = X + 40 + rnd() * 160; g.beginPath(); g.ellipse(x, 128, 8, 11, 0, 0, 7); g.fill(); g.fillRect(x - 13, 138, 26, 40); }
      }
      stain(g, 2048 * K, 256 * K, .55);
    });
    const ft = texture(front); mats.front = new THREE.MeshLambertMaterial({ map: ft, vertexColors: true, emissive: 0xffffff, emissiveMap: ft, emissiveIntensity: 0 });
    api.boards = signSheet(SIGNS, (g, s, i, w, h) => {
      const [bg, a, b] = BOARD[i % BOARD.length]; g.fillStyle = bg; g.fillRect(0, 0, w, h); const sh = g.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, 'rgba(255,255,255,.12)'); sh.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = sh; g.fillRect(0, 0, w, h); g.fillStyle = b; g.fillRect(0, h - 8, w, 8);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(0,0,0,.3)'; fit(g, s[0], 800, 82, w - 60); g.fillText(s[0], w / 2 + 4, 70); g.fillStyle = a; g.fillText(s[0], w / 2, 66); g.fillStyle = b; fit(g, s[1], 700, 36, w - 90); g.fillText(s[1], w / 2, 133); if (Surf.real) { g.globalAlpha = .4; g.globalCompositeOperation = 'multiply'; g.drawImage(dirt, 0, 0, w, h); }
    });
    /* tall signs that stand out from the wall, one letter under the other */
    { const n = SIGNS.length, w = 84, h = 640, c = canvas(n * w, h, g => SIGNS.forEach((s, i) => { const [bg, a, b] = BOARD[(i * 3 + 1) % BOARD.length], T = s[1].split(' ').slice(0, 2).join(' '); g.fillStyle = bg; g.fillRect(i * w, 0, w, h); g.strokeStyle = b; g.lineWidth = 4; g.strokeRect(i * w + 5, 5, w - 10, h - 10); g.fillStyle = a; g.textAlign = 'center'; g.textBaseline = 'middle'; const st = Math.min(52, 600 / T.length); g.font = `800 ${Math.round(st * 1.02)}px ${FONT}`; [...T].forEach((ch, j) => g.fillText(ch, i * w + w / 2, h / 2 + (j - (T.length - 1) / 2) * st)); })); const t = texture(c); api.blade = i => [(i + .01) / n, 0, (i + .99) / n, 1]; mats.blade = new THREE.MeshLambertMaterial({ map: t, vertexColors: true, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0 }); }
    mats.sign = new THREE.MeshLambertMaterial({ map: api.boards.t, vertexColors: true, emissive: 0xffffff, emissiveMap: api.boards.t, emissiveIntensity: 0 });
    /* road names and landmark boards */
    const NAMES = ROADS.filter(r => r.name).map(r => r.name).concat([['காந்திபுரம் பேருந்து நிலையம்', 'GANDHIPURAM BUS STAND', '#fff5dd', '#b3121d'], ['ஹோட்டல் ரூஃப்டாப் மச்சான்', 'HOTEL ROOFTOP MACHAAN', '#1b0b2e', '#ff5cc8'], ['அண்ணா சிலை', 'ANNA STATUE'], ['சாலை மூடப்பட்டுள்ளது', 'ROAD CLOSED', '#ffd21f', '#17181c'], ['கோவை உங்களை வரவேற்கிறது', 'WELCOME TO KOVAI'], ['காந்திபுரம்', 'GANDHIPURAM'], ['ஆர்.எஸ். புரம்', 'RS PURAM'], ['உப்பிலிபாளையம்', 'UPPILIPALAYAM']]);
    api.names = signSheet(NAMES, (g, s, i, w, h) => { g.fillStyle = s[2] || '#0b6b3a'; g.fillRect(0, 0, w, h); g.strokeStyle = s[3] || '#fff'; g.lineWidth = 6; g.strokeRect(9, 9, w - 18, h - 18); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = s[3] || '#fff'; fit(g, s[0], 700, 74, w - 60); g.fillText(s[0], w / 2, 64); fit(g, s[1], 700, 44, w - 80); g.fillText(s[1], w / 2, 130); });
    api.nameIndex = en => NAMES.findIndex(n => n[1] === en);
    mats.name = new THREE.MeshLambertMaterial({ map: api.names.t, vertexColors: true, emissive: 0xffffff, emissiveMap: api.names.t, emissiveIntensity: 0 });
    const flat = { depthWrite: false }, S = low ? 512 : 1024, bump = c => { if (!c) return null; const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }, sharp = c => { const t = texture(c, true); t.anisotropy = low ? 4 : 12; return t; };
    mats.ground = new THREE.MeshLambertMaterial({ map: sharp(Surf.earth(512).color), ...flat }); mats.ground.map.repeat.set(420, 420);
    const pv = Surf.paving(low ? 256 : 512), tar = Surf.asphalt(S); mats.walk = new THREE.MeshLambertMaterial({ map: sharp(pv.color), ...flat }); mats.wave = new THREE.MeshLambertMaterial({ map: sharp(Surf.waves(low ? 256 : 512).color), ...flat });
    mats.road = new THREE.MeshStandardMaterial({ map: sharp(tar.color), normalMap: bump(tar.normal), roughness: .9, metalness: 0, envMapIntensity: .3, ...flat });
    { const N = low ? 1024 : 2048, c = canvas(N, N, g => { g.scale(N / 2048, N / 2048); g.fillStyle = '#403d39'; g.fillRect(0, 0, 2048, 2048); const M = 1024, px = M / 12.4; /* rings of small dark granite blocks, with paler bands and eight leaf shapes */
        for (let r = 1.4; r < 12.5; r += .17) { const n = Math.round(r * 6.283 / .24), off = rnd(); for (let i = 0; i < n; i++) { const a = (i + off) / n * 6.2832, b = (i + 1 + off) / n * 6.2832, q = Math.cos((a + b) / 2 * 8), leaf = r > 4.2 && r < 10.6 && q > -.25 + Math.abs(r - 7.4) * .3, band = Math.abs(r - 3.7) < .28 || Math.abs(r - 11.2) < .28 || leaf && q < .02 + Math.abs(r - 7.4) * .3; const v = (band ? 128 : leaf ? 72 : 92) + (rnd() - .5) * 34; g.fillStyle = `rgb(${v},${v * .985},${v * .965})`; g.beginPath(); g.arc(M, M, (r + .148) * px, a + .012 / r, b - .03 / r); g.arc(M, M, (r + .01) * px, b - .03 / r, a + .012 / r, true); g.fill(); } }
        g.globalAlpha = .5; if (Surf.real) { g.globalCompositeOperation = 'multiply'; g.drawImage(dirt, 0, 0, 2048, 2048); } }); const t = texture(c); t.anisotropy = low ? 4 : 12; mats.sett = new THREE.MeshStandardMaterial({ map: t, roughness: .8, envMapIntensity: .35, ...flat }); }
    mats.deck = mats.road.clone(); mats.deck.depthWrite = true;
    /* dry roads use a much cheaper material; the shiny one is only for rain and wet nights */
    for (const k of ['road', 'deck', 'sett']) mats[k].userData.dry = new THREE.MeshLambertMaterial({ map: mats[k].map, depthWrite: mats[k].depthWrite });
    /* dust that collects along the edges, and the painted kerb */
    const edge = canvas(256, 64, g => { const q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, 'rgba(118,102,78,.85)'); q.addColorStop(.35, 'rgba(110,96,74,.38)'); q.addColorStop(1, 'rgba(110,96,74,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 64); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${90 + rnd() * 60},${80 + rnd() * 50},60,${rnd() * .5})`; g.fillRect(rnd() * 256, rnd() ** 2 * 60, 1 + rnd() * 3, 1 + rnd() * 2); } });
    mats.dust = new THREE.MeshLambertMaterial({ map: texture(edge, true), transparent: true, ...flat }); mats.dust.map.wrapT = THREE.ClampToEdgeWrapping;
    mats.kerb = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, map: texture(canvas(128, 32, g => { g.fillStyle = '#c9b257'; g.fillRect(0, 0, 64, 32); g.fillStyle = '#2b2a28'; g.fillRect(64, 0, 64, 32); for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(${100 + rnd() * 60},${92 + rnd() * 50},72,${rnd() * .7})`; g.fillRect(rnd() * 128, rnd() * 32, 1 + rnd() * 5, 1 + rnd() * 3); } }), true) });
    const worn = c => new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: .8, map: texture(canvas(256, 256, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); if (Surf.real) { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.globalAlpha = .2 + rnd() * .6; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 1 + rnd() * 7, 1 + rnd() * 3, rnd() * 3, 0, 7); g.fill(); } } })), ...flat }); mats.mark = worn('#d8d4c8'); mats.yellow = worn('#c79a35');
    mats.deckmark = new THREE.MeshLambertMaterial({ color: '#d8d4c8', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    mats.kit = MAT.skin;
    { const t = texture(canvas(256, 256, g => { g.fillStyle = '#1c1d20'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#2c2722'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#f3eedd'; g.beginPath(); g.arc(128, 128, 114, 0, 7); g.fill(); g.fillStyle = '#231f1b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 25px Georgia, serif'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { const a = i / 12 * Math.PI * 2; g.save(); g.translate(128 + Math.sin(a) * 91, 128 - Math.cos(a) * 91); g.rotate(a); g.fillText(n, 0, 0); g.restore(); }); for (let i = 0; i < 60; i++) { g.save(); g.translate(128, 128); g.rotate(i / 60 * Math.PI * 2); g.fillRect(-.8, -112, i % 5 ? 1.4 : 3, 7); g.restore(); } for (const [a, l, w] of [[5.24, 50, 8], [.9, 80, 5]]) { g.save(); g.translate(128, 128); g.rotate(a); g.beginPath(); g.moveTo(-w, 12); g.lineTo(0, -l); g.lineTo(w, 12); g.fill(); g.restore(); } g.beginPath(); g.arc(128, 128, 8, 0, 7); g.fill(); }));
      mats.clock = new THREE.MeshLambertMaterial({ map: t, vertexColors: true, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0 }); }
    const glow = texture(canvas(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
    api.glow = glow; mats.pool = new THREE.MeshBasicMaterial({ map: glow, color: '#ffb45e', transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending });
  }

  const roads = [];
  /* flat strips that follow a road */
  function ribbon(e, half, y, u) {
    const p = [], t = [], n = [], idx = []; const N = e.pts.length;
    for (let i = 0; i < N; i++) {
      const A = e.pts[Math.max(0, i - 1)], B = e.pts[Math.min(N - 1, i + 1)], l = Math.hypot(B.x - A.x, B.z - A.z), lx = (B.z - A.z) / l, lz = -(B.x - A.x) / l, q = e.pts[i];
      p.push(q.x + lx * half, q.y + y, q.z + lz * half, q.x - lx * half, q.y + y, q.z - lz * half); n.push(0, 1, 0, 0, 1, 0); t.push(0, e.cum[i] / u, half * 2 / u, e.cum[i] / u);
      if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(idx); return g;
  }
  const addFlat = (g, m, order, y = 0) => { const o = new THREE.Mesh(g, m); o.renderOrder = order; o.receiveShadow = true; o.position.y = y; o.matrixAutoUpdate = false; o.updateMatrix(); group.add(o); if (m.userData.dry) { o.userData.wet = m; roads.push(o); } return o; };
  function strip(M, e, s0, s1, d, w, y = 0) { const a = at(e, s0), b = at(e, s1), f = (q, k) => [q.x + q.dz * k, q.y + y, q.z - q.dx * k]; M.quad(f(a, d + w / 2), f(a, d - w / 2), f(b, d - w / 2), f(b, d + w / 2), [0, 1, 0], [0, 0, 1, 1], WHITE); }

  function buildRoads() {
    const G = new THREE.PlaneGeometry(5200, 5200); G.rotateX(-Math.PI / 2); addFlat(G, mats.ground, -20);
    const dust = new Mesher(), marks = new Mesher(), yellow = new Mesher(), deckMarks = new Mesher();
    for (const e of edges) {
      const fly = e.style === 'fly' && !(e.a === 'U' || e.b === 'AS');
      if (!fly) addFlat(ribbon(e, e.hw + WALK, 0, 4), e.style === 'race' ? mats.wave : mats.walk, -19); addFlat(ribbon(e, e.hw, 0, 9), fly ? mats.deck : mats.road, fly ? 0 : -17);
      const M = fly ? deckMarks : marks, y = fly ? .03 : 0, r0 = fly ? 0 : nodes[e.a].hw + 1.5, r1 = fly ? 0 : nodes[e.b].hw + 1.5;
      for (let s = r0 + 4; s < e.len - r1 - 5; s += 9) strip(M, e, s, s + 4, 0, .16, y);
      if (e.hw > 7) for (let s = r0 + 6; s < e.len - r1 - 4; s += 9) for (const d of [e.hw / 2, -e.hw / 2]) strip(M, e, s, s + 2, d, .11, y);
      for (let s = r0; s < e.len - r1 - 1; s += 7) { const t = Math.min(s + 7, e.len - r1); for (const d of [e.hw - .35, .35 - e.hw]) strip(fly ? deckMarks : yellow, e, s, t, d, .13, y); }
      if (!fly && e.style !== 'fly') for (const [n, sgn, s0] of [[e.a, 1, 0], [e.b, -1, e.len]]) if (nodes[n].out.length > 2) { const c = s0 + sgn * (nodes[n].hw + 1.2); for (let d = -e.hw + .8; d < e.hw - .4; d += 1.1) strip(marks, e, Math.min(c, c + sgn * 2.6), Math.max(c, c + sgn * 2.6), d, .55); }
      if (!fly) for (const side of [1, -1]) for (let s = r0 + 1; s < e.len - r1 - 1; s += 5) {
        const t = Math.min(s + 5, e.len - r1 - 1), a = at(e, s), b = at(e, t), f = (q, k, y) => [q.x + q.dz * k * side, q.y + y, q.z - q.dx * k * side], w = e.hw, n = [-a.dz * side, 0, a.dx * side], U = [s / 1.8, 0, t / 1.8, 1], ku = mesher(a.x, a.z, 'kerb');
        const A = f(a, w - .02, 0), B = f(b, w - .02, 0); if (clear(...[f(a, w + .3, 0), f(b, w + .3, 0)].flatMap(q => [q[0], q[2]]).slice(0, 2)) < .2 || clear(f(b, w + .3, 0)[0], f(b, w + .3, 0)[2]) < .2) continue;
        const F = [A, B, f(b, w - .02, .16), f(a, w - .02, .16)], P = [f(a, w - .02, .16), f(b, w - .02, .16), f(b, w + .24, .16), f(a, w + .24, .16)]; if (side > 0) { ku.quad(F[1], F[0], F[3], F[2], n, U, WHITE); ku.quad(P[1], P[0], P[3], P[2], [0, 1, 0], U, WHITE); } else { ku.quad(...F, n, U, WHITE); ku.quad(...P, [0, 1, 0], U, WHITE); }
        const D = [f(a, w, 0), f(b, w, 0), f(b, w - 1.5, 0), f(a, w - 1.5, 0)], V = [s / 6, 1, t / 6, 0]; side > 0 ? dust.quad(D[3], D[2], D[1], D[0], [0, 1, 0], [s / 6, 0, t / 6, 1], WHITE) : dust.quad(...D, [0, 1, 0], V, WHITE);
      }
      if (fly) flyoverDeck(e);
    }
    for (const k in nodes) {
      const n = nodes[k]; if (n.y || /^F/.test(k)) continue;
      const c = (r, m, o) => { const g = new THREE.CircleGeometry(r, 28); g.rotateX(-Math.PI / 2); g.translate(n.x, 0, n.z); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, g.attributes.position.getX(i) / (o < -18 ? 4 : 9), g.attributes.position.getZ(i) / (o < -18 ? 4 : 9)); addFlat(g, m, o); };
      c(n.hw * 1.12 + WALK, mats.walk, -18.5); c(n.hw * 1.12, mats.road, -16); if (n === nodes.D2) paveSquare();
    }
    addFlat(dust.mesh().geometry, mats.dust, -15.5); addFlat(marks.mesh().geometry, mats.mark, -15); addFlat(yellow.mesh().geometry, mats.yellow, -15); addFlat(deckMarks.mesh().geometry, mats.deckmark, 1);
  }
  function paveSquare() {
    const g = new THREE.CircleGeometry(plaza.r, 48); g.rotateX(-Math.PI / 2); g.translate(plaza.x, 0, plaza.z); addFlat(g, mats.sett, -15.2);
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, b = (i + 1) / 48 * Math.PI * 2, f = (q, r, y) => [plaza.x + Math.cos(q) * r, y, plaza.z + Math.sin(q) * r], m = f((a + b) / 2, plaza.r + .3, 0); if (roadGap(m[0], m[2]) < .3) continue; const K = mesher(plaza.x, plaza.z, 'kerb'), U = [i * .9, 0, i * .9 + .9, 1]; K.quad(f(a, plaza.r, 0), f(b, plaza.r, 0), f(b, plaza.r, .16), f(a, plaza.r, .16), [-Math.cos(a), 0, -Math.sin(a)], U, WHITE); K.quad(f(a, plaza.r, .16), f(b, plaza.r, .16), f(b, plaza.r + .26, .16), f(a, plaza.r + .26, .16), [0, 1, 0], U, WHITE); }
  }
  function flyoverDeck(e) {
    const c = new THREE.Color('#c9c2b4').convertSRGBToLinear(), d2 = new THREE.Color('#8f887b').convertSRGBToLinear();
    for (let i = 1; i < e.pts.length; i++) {
      const A = e.pts[i - 1], B = e.pts[i], M = mesher(A.x, A.z, 'plain'), l = Math.hypot(B.x - A.x, B.z - A.z), lx = (B.z - A.z) / l, lz = -(B.x - A.x) / l;
      for (const s of [1, -1]) {
        const w = e.hw * s, o = (w + s * .35), q = (p, k, y) => [p.x + lx * k, p.y + y, p.z + lz * k], drop = p => -Math.min(p.y, 1.4);
        const inn = [q(A, w, 0), q(B, w, 0), q(B, w, 1), q(A, w, 1)], out = [q(A, o, drop(A)), q(B, o, drop(B)), q(B, o, 1), q(A, o, 1)], top = [q(A, w, 1), q(B, w, 1), q(B, o, 1), q(A, o, 1)];
        const put = (f, n, k) => { if (s < 0) M.quad(f[1], f[0], f[3], f[2], n, [0, 0, 1, 1], k); else M.quad(...f, n, [0, 0, 1, 1], k); };
        put(inn.map((p, j) => inn[[1, 0, 3, 2][j]]), [-lx * s, 0, -lz * s], c); put(out, [lx * s, 0, lz * s], c); put(top, [0, 1, 0], c); put([top[3], top[2], top[1], top[0]], [0, 1, 0], c);
      }
      if (A.y > 1.5) { const k = e.hw + .35, f = (p, s) => [p.x + lx * k * s, p.y - 1.4, p.z + lz * k * s]; M.quad(f(A, 1), f(B, 1), f(B, -1), f(A, -1), [0, -1, 0], [0, 0, 1, 1], d2); M.quad(f(A, -1), f(B, -1), f(B, 1), f(A, 1), [0, -1, 0], [0, 0, 1, 1], d2); }
      if (A.y > 3 && i % 2 === 0) { const K = mesher(A.x, A.z, 'kit'); K.add(CYL, '#b5ad9e', A.x, (A.y - 1.4) / 2, A.z, 0, 0, 0, .9, A.y - 1.4, .9); K.add(BOX, '#a8a091', A.x, A.y - 1.8, A.z, 0, Math.atan2(lx, lz), 0, 1.6, .8, e.hw * 1.7); }
      if (i % 3 === 1) lamps.push({ x: A.x + lx * (e.hw + .2), z: A.z + lz * (e.hw + .2), y: A.y, r: Math.atan2(-lx, -lz) });
    }
  }
  /* Gandhipuram's two flyovers pass overhead. They are scenery only */
  function overhead(points, y, half) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new V3(p[0] * SCALE, p[2] || y, p[1] * SCALE))), N = Math.round(curve.getLength() / 13), k = new THREE.Color('#d3ccbd').convertSRGBToLinear(), dk = new THREE.Color('#8d867a').convertSRGBToLinear();
    let pr = null;
    for (let i = 0; i <= N; i++) {
      const p = curve.getPointAt(i / N), t = curve.getTangentAt(i / N), l = Math.hypot(t.x, t.z), c = { x: p.x, y: p.y, z: p.z, lx: t.z / l, lz: -t.x / l };
      if (pr) {
        const M = mesher(p.x, p.z, 'plain'), f = (q, s, yy) => [q.x + q.lx * half * s, q.y + yy, q.z + q.lz * half * s];
        for (const s of [1, -1]) { const w = [f(pr, s, -1.5), f(c, s, -1.5), f(c, s, 1), f(pr, s, 1)], n = [c.lx * s, 0, c.lz * s]; M.quad(...(s > 0 ? w : [w[1], w[0], w[3], w[2]]), n, [0, 0, 1, 1], k); M.quad(...(s < 0 ? w : [w[1], w[0], w[3], w[2]]), n, [0, 0, 1, 1], k); }
        const u = [f(pr, 1, -1.5), f(c, 1, -1.5), f(c, -1, -1.5), f(pr, -1, -1.5)]; M.quad(u[3], u[2], u[1], u[0], [0, -1, 0], [0, 0, 1, 1], dk); M.quad(...u, [0, -1, 0], [0, 0, 1, 1], dk);
      }
      if (i % 3 === 1) { const h = p.y - 1.5, K = mesher(p.x, p.z, 'kit'), one = clear(p.x, p.z); if (one > 1.6) K.add(CYL, '#beb6a7', p.x, h / 2, p.z, 0, 0, 0, 1, h, 1); else for (let w = 5; w < 16; w += .8) { const a = [p.x + c.lx * w, p.z + c.lz * w], b = [p.x - c.lx * w, p.z - c.lz * w]; if (clear(...a) > .9 && clear(...b) > .9) { for (const q of [a, b]) K.add(CYL, '#beb6a7', q[0], h / 2, q[1], 0, 0, 0, .7, h, .7); K.add(BOX, '#aaa294', p.x, h - .5, p.z, 0, Math.atan2(c.lx, c.lz), 0, 1.5, 1, w * 2 + 1.6); break; } } }
      pr = c;
    }
  }

  /* where the G.D. Naidu flyover begins: a tall green direction board, yellow guard rails, striped blocks and two stone pillars. Our own drawing */
  function flyoverStart() {
    const e = byId['U-F0'], up = byId['F0-F1'], yellow = '#eab21a', black = '#1b1b1d', steel = '#9a9fa5', stone = '#8f8a7c';
    const put = (ed, s, k, f) => { const c = at(ed, s), x = c.x + c.dz * k, z = c.z - c.dx * k; f(x, c.y || 0, z, Math.atan2(c.dx, c.dz), mesher(x, z, 'kit'), c); };
    for (const side of [1, -1]) {
      for (let s = 3; s < e.len - 1; s += 1.5) put(e, s, side * (e.hw + .5), (x, y, z, r, K) => { if (clear(x, z) < .3) return; const i = Math.round(s / 1.5); K.add(BOX, i % 2 ? yellow : black, x, .3, z, 0, r, 0, .34, .34, 1.48); K.add(CYL, black, x, .8, z, 0, 0, 0, .045, .7, .045); for (const h of [.7, 1.02]) K.add(BOX, yellow, x, h, z, 0, r, 0, .09, .2, 1.5); });
      for (let s = 1; s < up.len * .6; s += 1.6) { const a = at(up, s), b = at(up, s + 1.6); put(up, s + .8, side * (up.hw + .18), (x, y, z, r, K) => { const tilt = -Math.atan2((b.y || 0) - (a.y || 0), 1.6); K.add(BOX, Math.round(s / 1.6) % 2 ? yellow : black, x, y + 1.08, z, tilt, r, 0, .4, .18, 1.62); }); }
      put(e, e.len - 1, side * (e.hw + 1.15), (x, y, z, r, K) => { K.add(BOX, stone, x, .45, z, 0, r, 0, 1.1, .9, 1.1); K.add(BOX, '#a39e8e', x, .98, z, 0, r, 0, 1.3, .16, 1.3); K.add(CYL, stone, x, 2.1, z, 0, 0, 0, .3, 2.1, .3); for (const [h, w] of [[1.2, .42], [2.95, .4], [3.2, .52]]) K.add(CYL, '#a39e8e', x, h, z, 0, 0, 0, w, .14, w); K.add(CYL, stone, x, 3.45, z, 0, 0, 0, .3, .36, .3); K.add(CONE, '#a39e8e', x, 3.92, z, 0, 0, 0, .34, .6, .34); });
    }
    const c = at(e, e.len * .72), r = Math.atan2(-c.dx, -c.dz), W = e.hw * 2 + 1.4, H = W * 200 / 1024, y = 5.4 + H / 2, K = mesher(c.x, c.z, 'kit');
    for (const side of [1, -1]) { const x = c.x + c.dz * side * (e.hw + .8), z = c.z - c.dx * side * (e.hw + .8); for (const q of [-.3, .3]) K.add(CYL, steel, x + c.dx * q, (y + H / 2) / 2, z + c.dz * q, 0, 0, 0, .09, y + H / 2, .09); for (let h = .8; h < y; h += 1) K.add(BOX, steel, x, h, z, 0, r, 0, .06, .06, .62); }
    const face = flat(1024, 200, g => { g.fillStyle = '#0d6b45'; g.fillRect(0, 0, 1024, 200); g.strokeStyle = '#eef5ef'; g.lineWidth = 5; g.strokeRect(8, 8, 1008, 184);
      [['விமான நிலையம்', 'Airport', 'அவிநாசி', 'Avinashi'], ['ஈரோடு', 'Erode', 'சேலம்', 'Salem'], ['பெங்களூரு', 'Bengaluru', 'சென்னை', 'Chennai']].forEach((col, i) => { const x = 150 + i * 341; words(g, col[0], 30, '#ffffff', x, 42, 230); words(g, col[1], 24, '#ffffff', x, 72, 230); words(g, col[2], 30, '#ffffff', x, 126, 230); words(g, col[3], 24, '#ffffff', x, 158, 230); words(g, '↑', 74, '#ffffff', x + 145, 102, 60); if (i) { g.fillStyle = '#eef5ef'; g.fillRect(i * 341 - 8, 24, 4, 152); } }); });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(W, H), face); plate.position.set(c.x - c.dx * .2, y, c.z - c.dz * .2); plate.rotation.y = r; group.add(plate);
    K.add(BOX, steel, c.x, y, c.z, 0, r, 0, W + .1, H + .1, .14);
  }

  /* a planted island with a striped kerb and a tall lamp mast; traffic goes round it */
  function roundana() {
    const { x, z, post } = gandhi, k = new Kit(), R = post + .15;
    for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; k.add(BOX, i % 2 ? '#f2b91c' : '#1b1b1d', x + Math.cos(a) * R, .22, z + Math.sin(a) * R, 0, -a + Math.PI / 2, 0, R * .2, .44, .34); }
    k.add(CYL, '#4d7a3a', x, .24, z, 0, 0, 0, R - .12, .36, R - .12); k.add(CYL, '#d9d4c7', x, .55, z, 0, 0, 0, 1.25, .5, 1.25);
    for (let i = 0; i < 70; i++) { const a = i * 2.4, q = 1.6 + (i % 7) * .24; k.add(BALL, ['#e8423a', '#ffd23c', '#4f9a3c', '#3f7f34', '#ff7ab0'][i % 5], x + Math.cos(a) * q, .5, z + Math.sin(a) * q, 0, 0, 0, .17, .15, .17); }
    k.add(CYL, '#8d9298', x, 5.5, z, 0, 0, 0, .2, 10, .2); k.add(CYL, '#8d9298', x, 10.6, z, 0, 0, 0, .9, .16, .9); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; k.add(BOX, '#fff6d0', x + Math.cos(a) * .85, 10.45, z + Math.sin(a) * .85, 0, -a, 0, .3, .16, .24); }
    const o = k.mesh(MAT.paint); o.castShadow = o.receiveShadow = true; group.add(o);
  }

  /* ---------- buildings ---------- */
  const placed = [], lamps = [], poles = [], trees = [[], [], [], []], stalls = { flower: [], tea: [], fruit: [] }, parked = { taxi: [], scooter: [], auto: [], car: [], bus: [] }, folk = [];
  const reserved = [];
  const TINT = { city: ['#e6dcc8', '#d8c3a2', '#c6cbc4', '#d9b795', '#cfcac4', '#ece7dc', '#c3c9b4', '#d3aaa0'], shop: ['#e3cfa0', '#cfa088', '#bccac4', '#e6dbbd', '#cbb2b4', '#b4bfca', '#ebe2cc', '#d5b67c'], house: ['#e4d5aa', '#bfd0c0', '#dfbfac', '#c8cdd6', '#eee6d5', '#d3c6cc', '#cdd3b0'], race: ['#ece7dc', '#d6dbd6', '#ddd2bf', '#dad4cc'] };
  const free = (x, z, w, d, ux, uz) => { const r = Math.hypot(w, d) / 2; for (const b of reserved) if (Math.hypot(b.x - x, b.z - z) < b.r + r * .8) return false; for (const b of placed) { const dx = b.x - x, dz = b.z - z; if (dx * dx + dz * dz > (b.r + r) ** 2) continue; let gap = false; for (const [ax, az] of [[ux, uz], [-uz, ux], [b.ux, b.uz], [-b.uz, b.ux]]) { const s = Math.abs(dx * ax + dz * az), h = (W, D, X, Z) => Math.abs(X * ax + Z * az) * W / 2 + Math.abs(-Z * ax + X * az) * D / 2; if (s > h(w, d, ux, uz) + h(b.w, b.d, b.ux, b.uz) - .3) { gap = true; break; } } if (!gap) return false; } return true; };

  /* a few fixed buildings, so the square and the Race Course corner are easy to recognise */
  const seen = { sq: 0, race: 0 }, aframes = [], special = (x, z, style) => { if (style === 'shop' && Math.hypot(x - plaza.x, z - plaza.z) < 55 && seen.sq < 2) return [{ kind: 1, floors: 3, shop: true, tint: '#4a505a', bill: true }, { kind: 0, floors: 3, shop: true, tint: '#4d80bd' }][seen.sq++]; if (style === 'race' && Math.hypot(x - nodes.R0.x, z - nodes.R0.z) < 80 && !seen.race++) return { kind: 2, floors: 2, shop: false, tint: '#f1efe8', awn: true }; return null; };
  function building(e, s, side, style, w) {
    const d = range(9, 14), c = at(e, s), lx = c.dz * side, lz = -c.dx * side, set = style === 'house' ? range(1.5, 4) : style === 'race' ? range(6, 12) : range(.1, .8), f = e.hw + WALK + set;
    const x = c.x + lx * (f + d / 2), z = c.z + lz * (f + d / 2);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (clear(x + c.dx * w / 2 * i + lx * d / 2 * j, z + c.dz * w / 2 * i + lz * d / 2 * j) < WALK + .05) return false;
    if (!free(x, z, w, d, c.dx, c.dz)) return false;
    placed.push({ x, z, w, d, ux: c.dx, uz: c.dz, r: Math.hypot(w, d) / 2 });
    const big = e.road.name && e.road.name[1] === 'CROSS CUT ROAD' && w > 11.5 && rnd() < .62; if (big) return showroom(e, s, side, w, d, c, x, z, lx, lz, f);
    let shop = style === 'shop' || style === 'city' && rnd() < .82 || style === 'house' && rnd() < .22; const near = special(x, z, style); let floors = style === 'house' ? 1 + Math.floor(rnd() * 2) : style === 'race' ? 2 + Math.floor(rnd() * 3) : style === 'shop' ? 2 + Math.floor(rnd() * 3) : 2 + Math.floor(rnd() * rnd() * 7);
    if (near) { floors = near.floors; shop = near.shop; }
    const kind = near ? near.kind : style === 'house' ? pickR([0, 2, 2]) : pickR([0, 0, 0, 0, 1, 3]), h = floors * 3.4 + (shop ? .6 : 0), base = shop ? 4 : 0, tint = new THREE.Color(near ? near.tint : pickR(TINT[style] || TINT.city)).convertSRGBToLinear(), M = mesher(x, z, 'wall' + kind), K = mesher(x, z, 'kit');
    const fx = c.x + lx * f, fz = c.z + lz * f, bays = Math.max(1, Math.round(w / 3.3)), off = Math.floor(rnd() * 4) / 4, lift = shop ? .6 : 0, uv = (n, y0) => [off, (y0 - lift) / 13.6 + off, off + n / 4, (h - lift) / 13.6 + off];
    const db = Math.max(1, Math.round(d / 3.3)), plain = mesher(x, z, 'plain'), tone = tint.clone().multiplyScalar(.72);
    M.wall(fx, fz, -lx, -lz, w, base, h, uv(bays, base), tint); if (base) plain.wall(fx, fz, -lx, -lz, w, 0, base, [0, 0, 1, 1], tone);
    M.wall(fx + lx * d, fz + lz * d, lx, lz, w, 0, h, uv(bays, 0), tint);
    M.wall(x + c.dx * w / 2, z + c.dz * w / 2, c.dx, c.dz, d, 0, h, uv(db, 0), tint); M.wall(x - c.dx * w / 2, z - c.dz * w / 2, -c.dx, -c.dz, d, 0, h, uv(db, 0), tint);
    const ry = Math.atan2(-c.dz, c.dx), hex = '#' + new THREE.Color(near ? near.tint : pickR(TINT[style] || TINT.city)).getHexString();
    const at2 = (a, b) => [x + c.dx * a + lx * b, z + c.dz * a + lz * b], soft = '#' + new THREE.Color(hex).multiplyScalar(.86).getHexString();
    /* floor edges, sun shades, balconies and pillars */
    for (let y = base || 3.4; y < h - .4; y += 3.4) { K.add(BOX, soft, fx - lx * .1, y, fz - lz * .1, 0, ry, 0, w + .1, .2, .5); if (kind === 0 || kind === 2) { const balcony = rnd() < .45 ? Math.floor(rnd() * bays) : -1;
      for (let b = 0; b < bays; b++) { const a = -w / 2 + (b + .5) * w / bays, X = fx + c.dx * a, Z = fz + c.dz * a; if (b === balcony) { K.add(BOX, soft, X - lx * .75, y + .05, Z - lz * .75, 0, ry, 0, w / bays - .2, .16, 1.4); K.add(BOX, '#3a3d42', X - lx * 1.42, y + 1.08, Z - lz * 1.42, 0, ry, 0, w / bays - .2, .06, .06); for (let q = 0; q < 9; q++) { const o = (q / 8 - .5) * (w / bays - .3); K.add(BOX, '#3a3d42', X - lx * 1.42 + c.dx * o, y + .6, Z - lz * 1.42 + c.dz * o, 0, ry, 0, .035, .95, .035); } if (rnd() < .5) for (let q = 0; q < 3; q++) K.add(BOX, pickR(['#8a3a44', '#d9d3c4', '#3f5f86', '#a98a3d', '#4e6e57']), X - lx * 1.2 + c.dx * (q - 1) * .7, y + 1.45, Z - lz * 1.2 + c.dz * (q - 1) * .7, 0, ry, 0, .5, .8, .03); } else if (kind === 0) K.add(BOX, soft, X - lx * .3, y + 2.62, Z - lz * .3, 0, ry, 0, w / bays * .66, .09, .62); } } }
    if (kind !== 1) for (const q of [-1, 1]) K.add(BOX, soft, fx - lx * .08 + c.dx * q * (w / 2 - .18), h / 2, fz - lz * .08 + c.dz * q * (w / 2 - .18), 0, ry, 0, .34, h, .3);
    if (floors > 2 && rnd() < .55) { const [tx, tz] = at2(w * .22, d * .15); K.add(BOX, soft, tx, h + 1.25, tz, 0, ry, 0, 3, 2.5, 3.4); K.add(BOX, hex, tx, h + 2.55, tz, 0, ry, 0, 3.4, .16, 3.8); }
    if (floors > 3 && rnd() < .16) mast(K, ...at2(-w * .2, d * .1), h);
    if (shop && floors > 1 && rnd() < .5) blade(fx, fz, c, lx, lz, (rnd() < .5 ? 1 : -1) * (w / 2 - .7), 4.6, Math.min(h - 4.4, range(3.4, 7)), x, z);
    if (style === 'house' && floors === 1 && rnd() < .7) { /* Mangalore tile roof */
      const g = new THREE.CylinderGeometry(.72, .72, 1, 4, 1); K.add(new THREE.CylinderGeometry(.001, 1, 1, 4), '#b4532f', x, h + 1.3, z, 0, ry + Math.PI / 4, 0, Math.max(w, d) * .78, 2.6, Math.max(w, d) * .78 * Math.min(w, d) / Math.max(w, d));
    } else {
      plain.quad([...at2(-w / 2, -d / 2)].reduce((a, v, i) => (a[i * 2] = v, a), [0, h, 0]), [...at2(w / 2, -d / 2)].reduce((a, v, i) => (a[i * 2] = v, a), [0, h, 0]), [...at2(w / 2, d / 2)].reduce((a, v, i) => (a[i * 2] = v, a), [0, h, 0]), [...at2(-w / 2, d / 2)].reduce((a, v, i) => (a[i * 2] = v, a), [0, h, 0]), [0, 1, 0], [0, 0, 1, 1], tone);
      K.add(BOX, hex, ...[fx + lx * .1, h + .35, fz + lz * .1], 0, ry, 0, w, .75, .25); for (const q of [-1, 1]) K.add(BOX, hex, x + c.dx * q * (w / 2 - .1), h + .35, z + c.dz * q * (w / 2 - .1), 0, ry, 0, .25, .75, d);
      if (rnd() < .6) { const [tx, tz] = at2(range(-w * .3, w * .3), range(0, d * .3)); K.add(CYL, '#222327', tx, h + 1.5, tz, 0, 0, 0, .8, 1.5, .8); K.add(BOX, '#8b857a', tx, h + .4, tz, 0, 0, 0, 1.5, .8, 1.5); }
    }
    if (near && near.awn) { K.add(BOX, '#2a5ca8', fx - lx * 1.3, 3.05, fz - lz * 1.3, 0, ry, 0, w * .8, .08, 2.5); for (let i = 0; i < 15; i++) { const a = (i / 14 - .5) * w * .77; K.add(BOX, i % 2 ? '#e8e6df' : '#2a5ca8', fx - lx * 2.54 + c.dx * a, 2.9, fz - lz * 2.54 + c.dz * a, 0, ry, 0, w * .8 / 15, .34, .04); } for (const q of [-1, -.33, .33, 1]) K.add(CYL, '#d9d7d0', fx - lx * 2.4 + c.dx * q * w * .38, 1.5, fz - lz * 2.4 + c.dz * q * w * .38, 0, 0, 0, .06, 3, .06); K.add(BOX, '#26323c', fx - lx * .06, 1.45, fz - lz * .06, 0, ry, 0, w * .66, 2.5, .1); for (let i = 0; i < 6; i++) K.add(BOX, '#e8e6df', fx - lx * .13 + c.dx * (i / 5 - .5) * w * .66, 1.45, fz - lz * .13 + c.dz * (i / 5 - .5) * w * .66, 0, ry, 0, .09, 2.5, .06); }
    if (shop) {
      const n = Math.max(1, Math.round(w / 6.2)), sw = w / n;
      for (let i = 0; i < n; i++) {
        const a = -w / 2 + sw * (i + .5), px = fx + c.dx * a, pz = fz + c.dz * a, k = Math.floor(rnd() * 8), sign = Math.floor(rnd() * SIGNS.length), S = mesher(x, z, 'sign'), bw = Math.min(sw - .3, 8), bh = Math.min(1.7, bw / 4);
        mesher(x, z, 'front').wall(px - lx * .06, pz - lz * .06, -lx, -lz, sw - .4, 0, 3.05, [k / 8 + .004, 0, (k + 1) / 8 - .004, 1], WHITE);
        K.add(BOX, '#26282c', px - lx * .2, 3.95, pz - lz * .2, 0, ry, 0, bw + .12, bh + .12, .4); S.wall(px - lx * .42, pz - lz * .42, -lx, -lz, bw, 3.95 - bh / 2, 3.95 + bh / 2, api.boards.uv(sign), WHITE);
        if (rnd() < .5) { const ac = pickR(['#7f2c26', '#355b66', '#8f9092', '#3f5f48', '#b3a88f', '#8d9298']); K.add(BOX, ac, px - lx * .9, 2.98, pz - lz * .9, 0, ry, 0, sw - .5, .05, 1.7); K.add(BOX, ac, px - lx * 1.74, 2.88, pz - lz * 1.74, 0, ry, 0, sw - .5, .2, .03); for (const q of [-1, 1]) K.add(BOX, '#4a4c50', px - lx * 1.7 + c.dx * q * (sw / 2 - .35), 1.45, pz - lz * 1.7 + c.dz * q * (sw / 2 - .35), 0, ry, 0, .05, 2.9, .05); }
        if (rnd() < .3 && floors > 1) { const q = fx + c.dx * (a + sw * .42), r = fz + c.dz * (a + sw * .42), v = (sign + 7) % SIGNS.length; for (const m of [1, -1]) S.wall(q - lx * 1.15 + c.dx * .07 * m, r - lz * 1.15 + c.dz * .07 * m, c.dx * m, c.dz * m, 2.2, 5.3, 5.85, api.boards.uv(v), WHITE); }
      }
      if (floors > 2 && (near && near.bill || rnd() < .3)) { const S = mesher(x, z, 'sign'), bw = Math.min(w * .9, 12), v = Math.floor(rnd() * SIGNS.length); S.wall(fx + lx * .6, fz + lz * .6, -lx, -lz, bw, h + 1.4, h + 1.4 + bw / 4, api.boards.uv(v), WHITE); K.add(BOX, '#3b3d42', fx + lx * .85, h + 1.4 + bw / 8, fz + lz * .85, 0, ry, 0, bw, bw / 4, .2); for (const q of [-.35, .35]) K.add(BOX, '#3b3d42', fx + lx * .85 + c.dx * bw * q, h + .8, fz + lz * .85 + c.dz * bw * q, 0, ry, 0, .15, 1.6, .15); }
    } else if (style === 'house') { /* compound wall and gate */
      const gx = c.x + lx * (e.hw + WALK + .2), gz = c.z + lz * (e.hw + WALK + .2); K.add(BOX, hex, gx - c.dx * w * .32, .6, gz - c.dz * w * .32, 0, ry, 0, w * .36, 1.2, .2); K.add(BOX, hex, gx + c.dx * w * .32, .6, gz + c.dz * w * .32, 0, ry, 0, w * .36, 1.2, .2); K.add(BOX, '#2d4a6b', gx, .55, gz, 0, ry, 0, w * .26, 1.1, .06);
      K.add(BOX, '#6b4327', fx - lx * .05, 1.1, fz - lz * .05, 0, ry, 0, 1.1, 2.2, .1);
    }
    return true;
  }

  function mast(K, x, z, h) { for (const [a, b] of [[.5, .5], [-.5, .5], [.5, -.5], [-.5, -.5]]) for (let i = 0; i < 4; i++) K.add(BOX, i % 2 ? '#a34038' : '#d6d4cd', x + a, h + 1.6 + i * 3, z + b, 0, 0, 0, .08, 3, .08); for (let i = 0; i < 8; i++) { K.add(BOX, '#b9b7b0', x, h + .8 + i * 1.5, z + .5, 0, 0, i % 2 ? .95 : -.95, .05, 1.75, .05); K.add(BOX, '#b9b7b0', x + .5, h + .8 + i * 1.5, z, i % 2 ? .95 : -.95, 0, 0, .05, 1.75, .05); } for (let i = 0; i < 3; i++) K.add(BOX, '#dedcd5', x + Math.cos(i * 2.1) * .75, h + 11, z + Math.sin(i * 2.1) * .75, 0, -i * 2.1, 0, .12, 1.8, .3); }
  /* a tall sign that stands out over the footpath */
  function blade(fx, fz, c, lx, lz, a, y, H, cx, cz) { const v = Math.floor(rnd() * SIGNS.length), W = Math.min(1.35, H / 5), q = fx + c.dx * a - lx * (W / 2 + .25), r = fz + c.dz * a - lz * (W / 2 + .25), M = mesher(cx, cz, 'blade'); for (const m of [1, -1]) M.wall(q + c.dx * .13 * m, r + c.dz * .13 * m, c.dx * m, c.dz * m, W, y, y + H, api.blade(v), WHITE); mesher(cx, cz, 'kit').add(BOX, '#2b2c30', q, y + H / 2, r, 0, Math.atan2(-c.dz, c.dx), 0, .22, H + .1, W + .06); }
  /* the big textile and jewel showrooms of Cross Cut Road: rounded corners, patterned metal, tall signs. Names are invented */
  function showroom(e, s, side, w, d, c, x, z, lx, lz, f) {
    const floors = 5 + Math.floor(rnd() * 3), h = floors * 3.4 + .6, kind = pickR([4, 3, 1, 4, 3]), zoom = pickR([1, .62]), M = mesher(x, z, 'wall' + kind), K = mesher(x, z, 'kit'), plain = mesher(x, z, 'plain'), k = new THREE.Color(kind === 4 ? pickR(['#ffffff', '#dba58f', '#b9c6d4', '#e4d6bd']) : pickR(['#ffffff', '#d9cbb4', '#c9b9a8'])).convertSRGBToLinear(), R = 2.6, ry = Math.atan2(-c.dz, c.dx), pt = (a, b) => [x + c.dx * a + lx * b, z + c.dz * a + lz * b], stone = new THREE.Color('#6a625a').convertSRGBToLinear();
    const line = [[-w / 2, d / 2], [-w / 2, -d / 2 + R]]; for (let i = 1; i <= 6; i++) { const q = i / 6 * Math.PI / 2; line.push([-w / 2 + R - Math.cos(q) * R, -d / 2 + R - Math.sin(q) * R]); } line.push([w / 2 - R, -d / 2]); for (let i = 1; i <= 6; i++) { const q = i / 6 * Math.PI / 2; line.push([w / 2 - R + Math.sin(q) * R, -d / 2 + R - Math.cos(q) * R]); } line.push([w / 2, d / 2], [-w / 2, d / 2]);
    let u = 0; for (let i = 1; i < line.length; i++) { const [a0, b0] = line[i - 1], [a1, b1] = line[i], l = Math.hypot(a1 - a0, b1 - b0), A = pt((a0 + a1) / 2, (b0 + b1) / 2); let na = (b1 - b0) / l, nb = -(a1 - a0) / l; const nx = c.dx * na + lx * nb, nz = c.dz * na + lz * nb, q = Math.sign(nx * (A[0] - x) + nz * (A[1] - z)) || 1; const du = l / 13.6, U = kind === 4 ? [u * zoom, 0, (u + du) * zoom, (h - 4.6) / 13.6 * zoom] : [u, 0, u + du, (h - 4.6) / 13.6]; M.wall(A[0], A[1], nx * q, nz * q, l + .02, 4.6, h, U, k); plain.wall(A[0], A[1], nx * q, nz * q, l + .02, 0, 4.6, [0, 0, 1, 1], stone); plain.wall(A[0], A[1], nx * q, nz * q, l + .02, h, h + 1.2, [0, 0, 1, 1], stone); u += du; }
    const fx = c.x + lx * f, fz = c.z + lz * f, n = Math.max(2, Math.round((w - 5) / 4)), sw = (w - 4.6) / n; for (let i = 0; i < n; i++) { const a = -w / 2 + 2.3 + sw * (i + .5), g = pickR([0, 4, 5, 1]); mesher(x, z, 'front').wall(fx + c.dx * a - lx * .06, fz + c.dz * a - lz * .06, -lx, -lz, sw - .2, 0, 3.3, [g / 8 + .004, 0, (g + 1) / 8 - .004, 1], WHITE); K.add(BOX, '#8a857d', fx + c.dx * (a - sw / 2) - lx * .2, 1.75, fz + c.dz * (a - sw / 2) - lz * .2, 0, ry, 0, .34, 3.5, .5); }
    const v = Math.floor(rnd() * SIGNS.length), bw = Math.min(w - 4.8, 9), S = mesher(x, z, 'sign'); K.add(BOX, '#26272b', fx - lx * .3, 4.5, fz - lz * .3, 0, ry, 0, w - 4.4, 2, .5); S.wall(fx - lx * .57, fz - lz * .57, -lx, -lz, bw, 4.5 - bw / 8, 4.5 + bw / 8, api.boards.uv(v), WHITE); K.add(BOX, '#9a958c', fx - lx * 1.1, 3.42, fz - lz * 1.1, 0, ry, 0, w - 4, .14, 2.2);
    const rw = Math.min(w * .8, 11); S.wall(fx + lx * 2.4, fz + lz * 2.4, -lx, -lz, rw, h + 1.5, h + 1.5 + rw / 4, api.boards.uv(v), WHITE); K.add(BOX, '#2b2c30', fx + lx * 2.62, h + 1.5 + rw / 8, fz + lz * 2.62, 0, ry, 0, rw, rw / 4, .3); for (const q of [-.35, 0, .35]) K.add(BOX, '#4a4c50', fx + lx * 2.8 + c.dx * rw * q, h + .9, fz + lz * 2.8 + c.dz * rw * q, 0, ry, 0, .14, 1.8, .14);
    blade(fx, fz, c, lx, lz, w / 2 - 2.8, 5.8, Math.min(h - 6.2, 11), x, z); if (rnd() < .5) blade(fx, fz, c, lx, lz, -w / 2 + 2.8, 5.8, Math.min(h - 7, 8), x, z); if (rnd() < .45) mast(K, x, z, h); return true;
  }

  /* the long corner building of RS Puram, curved round the square and covered in shop boards. Every name is invented */
  function cornerBlock() {
    const q0 = -Math.PI / 4, R = plaza.r + WALK + .6, D = 9, H = 3.5, n = 6, half = .43, f = (q, r) => [plaza.x + Math.cos(q) * r, plaza.z + Math.sin(q) * r], brick = new THREE.Color('#8d4b38').convertSRGBToLinear(), pale = new THREE.Color('#ded5c2').convertSRGBToLinear(); let v = 3;
    const [mx, mz] = f(q0, R + D / 2); placed.push({ x: mx, z: mz, w: 20, d: D + 3, ux: -Math.sin(q0), uz: Math.cos(q0), r: 12 }); reserved.push({ x: mx, z: mz, r: 10 });
    const K = mesher(mx, mz, 'kit'), M = mesher(mx, mz, 'plain'), W = mesher(mx, mz, 'wall0'), S = mesher(mx, mz, 'sign'), FR = mesher(mx, mz, 'front');
    for (let i = 0; i < n; i++) { const a = q0 - half + i * half * 2 / n, b = a + half * 2 / n, c = (a + b) / 2, w = 2 * R * Math.sin((b - a) / 2) * (1), nx = -Math.cos(c), nz = -Math.sin(c), r = Math.atan2(nx, nz), P = (d, t = 0) => { const [x, z] = f(c, R * Math.cos((b - a) / 2) + d); return [x - Math.sin(c) * t, z + Math.cos(c) * t]; };
      FR.wall(...P(.04), nx, nz, w - .3, 0, 3, [([0, 4, 6, 1, 5, 2][i]) / 8 + .004, 0, ([0, 4, 6, 1, 5, 2][i] + 1) / 8 - .004, 1], WHITE);
      M.wall(...P(.06), nx, nz, w + .05, 0, H * 3 + .5, [0, 0, 1, 1], brick); W.wall(...P(.03), nx, nz, w - .5, H + .5, H * 3 - .2, [i * .25, .02, i * .25 + .25, .5], pale);
      for (let k = 1; k <= 3; k++) { const y = k * H; K.add(BOX, '#7b3f2f', ...((p) => [p[0], y, p[1]])(P(-.35)), 0, r, 0, w + .25, .22, 1.1); if ((i + k) % 2) { const bw = w * 1.92, y0 = k === 1 ? y - .62 : y + .3; K.add(BOX, '#2b2c30', ...((p) => [p[0], y0 + bw / 8, p[1]])(P(-.92, w / 2)), 0, r, 0, bw + .08, bw / 4 + .08, .1); S.wall(...P(-.985, w / 2), nx, nz, bw, y0, y0 + bw / 4, api.boards.uv(v % SIGNS.length), WHITE); v += 5; } }
      K.add(BOX, '#8d4b38', ...((p) => [p[0], H * 1.5, p[1]])(P(-.1, w / 2)), 0, r, 0, .34, H * 3, .5); const [bx, bz] = P(D / 2 + .1), bk = P(D + .2); K.add(BOX, '#a8968a', bx, H * 1.5 + .2, bz, 0, r, 0, w * 1.12, H * 3, D - .3); K.add(BOX, '#d3c8b4', ...((p) => [p[0], H * 3 + .8, p[1]])(P(0)), 0, r, 0, w + .1, .8, .2); }
    const [tx, tz] = f(q0 + .12, R + 5), r = Math.atan2(-Math.cos(q0), -Math.sin(q0)); K.add(BOX, '#d9d0be', tx, H * 3 + 1.9, tz, 0, r, 0, 4.6, 3.2, 3.6);
    const [gx, gz] = f(q0 - .16, R + 3), gn = [-Math.cos(q0), -Math.sin(q0)]; S.wall(gx, gz, ...gn, 9, H * 3 + 2, H * 3 + 4.25, api.boards.uv(9), WHITE); K.add(BOX, '#33353a', gx - gn[0] * .2, H * 3 + 3.12, gz - gn[1] * .2, 0, r, 0, 9.2, 2.4, .2); for (const s of [-3.6, -1.2, 1.2, 3.6]) K.add(BOX, '#55585e', gx - gn[0] * .4 + gn[1] * s, H * 3 + 1.4, gz - gn[1] * .4 - gn[0] * s, 0, r, 0, .1, 2.6, .1);
  }

  /* plain blocks behind the streets, so the city does not end at the first row */
  function backdrop() {
    for (let i = 0, n = 0; i < 9000 && n < 760; i++) {
      const x = range(-980, 760), z = range(-520, 980), c = clear(x, z, true); if (c < 24 || c > 89) continue; const w = range(9, 20), d = range(9, 18), h = (1 + Math.floor(rnd() * rnd() * 7)) * 3.4, a = rnd() * .5; const ux = Math.cos(a), uz = Math.sin(a);
      if (!free(x, z, w + 1, d + 1, ux, uz)) continue; n++; placed.push({ x, z, w, d, ux, uz, r: Math.hypot(w, d) / 2 }); const kind = pickR([0, 0, 1, 2]), M = mesher(x, z, 'wall' + kind), k = new THREE.Color(pickR(TINT.city)).convertSRGBToLinear(), o = Math.floor(rnd() * 4) / 4;
      for (const [nx, nz, W, q] of [[ux, uz, d, w / 2], [-ux, -uz, d, w / 2], [-uz, ux, w, d / 2], [uz, -ux, w, d / 2]]) M.wall(x + nx * q, z + nz * q, nx, nz, W, 0, h, [o, o, o + Math.max(1, Math.round(W / 3.3)) / 4, o + h / 13.6], k);
      const P = (s, t) => [x + ux * w / 2 * s - uz * d / 2 * t, h, z + uz * w / 2 * s + ux * d / 2 * t]; mesher(x, z, 'plain').quad(P(-1, 1), P(1, 1), P(1, -1), P(-1, -1), [0, 1, 0], [0, 0, 1, 1], k.clone().multiplyScalar(.7));
      if (rnd() < .4) trees[pickR([0, 2])].push({ x: x + ux * (w / 2 + 4), z: z + uz * (w / 2 + 4), r: rnd() * 6, s: range(.8, 1.2) });
    }
  }
  function buildBlocks() {
    const at3 = (id, t, side, off, r) => { const e = byId[id], c = at(e, e.len * t); reserved.push({ x: c.x + c.dz * side * (e.hw + off), z: c.z - c.dx * side * (e.hw + off), r }); };
    at3('G-N1', .24, 1, 22, 27); at3('G-N1', .06, 1, 16, 17); at3('G-N1', .12, 1, 16, 17); at3('R2-R3', .5, 1, 18, 15); reserved.push({ x: 300 * SCALE, z: 620 * SCALE, r: 60 }); cornerBlock();
    for (const e of edges) {
      if (e.style === 'fly') continue;
      for (const side of [1, -1]) {
        if (e.road.n[0] === 'R0' && side < 0) continue;
        let s = nodes[e.a].hw + 4;
        while (s < e.len - nodes[e.b].hw - 4) { const w = e.style === 'house' ? range(9, 13) : e.style === 'race' ? range(13, 20) : range(8, 17); if (building(e, s + w / 2, side, e.style, w)) s += w + (e.style === 'house' ? range(1.5, 4) : e.style === 'race' ? range(5, 12) : rnd() < .2 ? 2.5 : .15); else s += 4; }
      }
    }
    shade();
    /* taxis waiting near the square, and red boards on the footpath */
    nodes.D2.out.forEach((e, i) => { for (let j = 0; j < 5; j++) { const s = 24 + j * 5.2, c = at(e, e.a === 'D2' ? s : e.len - s), side = i % 2 ? 1 : -1, a = c.dz * side, b = -c.dx * side, o = j < 2 ? 1.5 : 1.1, X = c.x + a * (e.hw + o), Z = c.z + b * (e.hw + o); if (clear(X, Z) < .45) continue; j < 2 ? parked.taxi.push({ x: X, z: Z, r: Math.atan2(-a, -b) + Math.PI / 2 * side }) : aframes.push({ x: X, z: Z, r: Math.atan2(-a, -b) + .3 * (j - 3) }); } });
    for (const e of edges) if (e.style === 'shop') for (let s = 31, i = 0; s < e.len - 20; s += 43, i++) { const c = at(e, s), side = i % 2 ? 1 : -1, X = c.x + c.dz * side * (e.hw + 1), Z = c.z - c.dx * side * (e.hw + 1); if (clear(X, Z) > .45) aframes.push({ x: X, z: Z, r: Math.atan2(c.dx, c.dz) + .2 }); }
    /* street furniture */
    for (const e of edges) {
      if (e.style === 'fly') continue; const r0 = nodes[e.a].hw + 7, r1 = e.len - nodes[e.b].hw - 7; let prev = {};
      for (let s = r0, i = 0; s < r1; s += 26, i++) for (const side of [1, -1]) {
        const c = at(e, s), lx = c.dz * side, lz = -c.dx * side, put = (o, ds = 0, x = 0) => { const q = at(e, Math.min(r1, s + ds)), a = q.dz * side, b = -q.dx * side; const X = q.x + a * (e.hw + o), Z = q.z + b * (e.hw + o); return clear(X, Z) > .45 ? { x: X, z: Z, r: Math.atan2(-a, -b) + x } : null; };
        const push = (L, o) => o && L.push(o), l = (i % 2 === (side > 0 ? 0 : 1));
        if (l) push(lamps, put(.7)); else if (e.style !== 'race') { const p = put(.6); if (p) { poles.push(p); if (prev[side] && Math.hypot(prev[side].x - p.x, prev[side].z - p.z) < 70) for (const [h, o] of [[7.4, .5], [7.4, -.5], [6.7, .4], [6.7, -.4]]) wires.push(prev[side].x, h, prev[side].z + o * .4, p.x, h, p.z + o * .4); prev[side] = p; } }
        const tree = e.style === 'race' ? .95 : e.style === 'house' ? .6 : e.road.name && e.road.name[1] === 'DB ROAD' ? .62 : .22;
        if (rnd() < tree) { const p = put(1.3, 8 + rnd() * 4); if (p && mediaFar(p.x, p.z) > 27) trees[e.style === 'race' ? pickR([0, 3, 0, 1]) : pickR([0, 0, 1, 1, 2])].push({ ...p, r: rnd() * 6, s: range(1, 1.6) }); }
        if (e.style === 'race' && rnd() < .8) { const p = put(range(9, 20), 15); if (p && mediaFar(p.x, p.z) > 27) trees[0].push({ ...p, s: range(.9, 1.4) }); }
        if (e.style !== 'race') {
          if (rnd() < (e.style === 'shop' ? .75 : .4)) { const p = put(1.7, 14), k = pickR(['flower', 'tea', 'fruit']); if (p) { stalls[k].push(p); folk.push({ x: p.x + Math.sin(p.r + 1.2) * 1.8, z: p.z + Math.cos(p.r + 1.2) * 1.8, r: p.r + 3.6 }); } }
          if (rnd() < .6) for (let j = 0; j < 3 + rnd() * 3; j++) push(parked.scooter, put(1.3, 18 + j * .95, .35 + rnd() * .2));
          if (rnd() < .1) push(parked.auto, put(1.2, 23, Math.PI / 2 * side)); if (rnd() < .06) push(parked.car, put(1.5, 23, Math.PI / 2 * side));
        }
        const n = e.style === 'shop' ? 3.4 : e.style === 'city' ? 1.8 : 1.1; for (let j = 0; j < n * rnd() * 1.8; j++) push(folk, put(range(.8, 3), rnd() * 26, rnd() * 6.3));
      }
    }
  }
  const mediaFar = (x, z) => Math.hypot(x - nodes.R0.x - 20, z - nodes.R0.z);
  const wires = [];
  /* the old rain trees that shade the square */
  const shade = () => { for (const q of [.55, 1.0, 2.1, 2.62, 3.72, 4.1, 5.0]) { const x = plaza.x + Math.cos(q) * (plaza.r + 2.5), z = plaza.z + Math.sin(q) * (plaza.r + 2.5); if (roadGap(x, z) > .9) trees[q % 1 > .5 ? 1 : 0].push({ x, z, r: q * 5, s: 1.7 + q % .3 }); } };

  /* ---------- landmarks ---------- */
  const board = (en, x, z, r, w, y, both) => { const uv = api.names.uv(api.nameIndex(en)), nx = Math.sin(r), nz = Math.cos(r), M = mesher(x, z, 'name'), K = mesher(x, z, 'kit'); M.wall(x + nx * .12, z + nz * .12, nx, nz, w, y - w / 8, y + w / 8, uv, WHITE); if (both) M.wall(x - nx * .12, z - nz * .12, -nx, -nz, w, y - w / 8, y + w / 8, uv, WHITE); K.add(BOX, '#3b3d42', x, y, z, 0, r, 0, w + .2, w / 4 + .2, .2); };
  /* the lattice tower of Race Course: a trumpet of steel tubes on a planted island. Our own design, seen from the junction */
  function mediaTower() {
    const n = nodes.R0, x = n.x + 7 + WALK + 9.5, z = n.z, k = new Kit(), steel = '#6d655c', N = 24, base = 1.7, top = 19, A = new V3(), B = new V3(), up = new V3(0, 1, 0), e = new THREE.Euler(), q = new THREE.Quaternion(); api.media = { x, z };
    const R = h => { const t = (h - base) / (top - base); return 2.05 - .35 * Math.sin(Math.min(1, t * 2.2) * Math.PI) * .8 + 5.4 * Math.pow(t, 2.5); }, P = (i, h) => { const a = i / N * Math.PI * 2; return [x + Math.cos(a) * R(h), h, z + Math.sin(a) * R(h)]; };
    const bar = (a, b, w, c = steel) => { A.set(...a); B.set(...b); const l = A.distanceTo(B); e.setFromQuaternion(q.setFromUnitVectors(up, B.clone().sub(A).normalize())); k.add(BOX, c, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2, e.x, e.y, e.z, w, l, w); };
    const L = [base]; while (L[L.length - 1] < 16) L.push(Math.min(16, L[L.length - 1] + .95 + L.length * .055)); L.forEach((h, j) => { const g = L[j + 1]; for (let i = 0; i < N; i++) { bar(P(i, h), P(i + 1, h), .1); if (g) { bar(P(i, h), P(i, g), .13); if (!low || i % 2) bar(P(i + (j % 2), h), P(i + 1 - (j % 2), g), .075, '#7a7268'); } } });
    const ring = [[R(16) - .12, 16], [R(19) + .15, 19]], G = new THREE.CylinderGeometry(ring[1][0], ring[0][0], 3, 48, 1, true); k.add(G, '#75716c', x, 17.5, z); const I = new THREE.CylinderGeometry(ring[1][0] - .15, ring[0][0] - .1, 3, 48, 1, true), ni = I.attributes.normal; for (let i = 0; i < ni.count * 3; i++) ni.array[i] *= -1; I.index.array.reverse(); k.add(I, '#2b2a2b', x, 17.5, z); for (const [r, h] of ring) k.add(new THREE.TorusGeometry(r, .09, 6, 48), '#4a4846', x, h, z, Math.PI / 2);
    k.add(new THREE.CylinderGeometry(2.5, 2.6, 1.7, 32), '#8d8a84', x, .85, z); k.add(new THREE.CylinderGeometry(6, 6.1, .75, 44), '#3a3b3d', x, .37, z); k.add(new THREE.CylinderGeometry(5.7, 5.7, .1, 44), '#5b6b38', x, .76, z); for (let i = 0; i < 46; i++) { const a = rnd() * 6.3, r = range(3, 5.4); k.add(BALL, pickR(['#4e6330', '#3d5229', '#66753c', '#7d3b2a']), x + Math.cos(a) * r, .9, z + Math.sin(a) * r, 0, a, 0, range(.2, .5), range(.15, .4), range(.2, .5)); }
    const m = k.mesh(MAT.skin); m.receiveShadow = true; group.add(m); const g = new THREE.CircleGeometry(11, 48); g.rotateX(-Math.PI / 2); g.translate(x, 0, z); addFlat(g, mats.sett, -12);
  }
  function landmarks() {
    /* town bus stand: a white entrance arch with blue lettering, an open tarmac yard, parked buses, waiting people and a green stall. Our own drawing */
    { const p = place(['G', 'N1', .24, -1]), o = 20, x = p.x + p.lx * o, z = p.z + p.lz * o, K = mesher(x, z, 'kit'), r = p.face, q = (a, b) => [x + Math.cos(r) * a + Math.sin(r) * b, z - Math.sin(r) * a + Math.cos(r) * b], white = '#ecebe4', blue = '#1d3f8f';
      const g = new THREE.PlaneGeometry(40, 34); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 40 / 9, uv.getY(i) * 34 / 9); g.rotateY(r); const [yx, yz] = q(0, -4.4); g.translate(yx, 0, yz); addFlat(g, mats.road, -16.5);
      for (const a of [-4.6, 9]) { const [px, pz] = q(a, 7.6); K.add(BOX, white, px, 3.1, pz, 0, r, 0, .75, 6.2, .75); K.add(BOX, '#8f887b', px, .45, pz, 0, r, 0, .9, .9, .9); }
      const [sx, sz] = q(0, 7.6); K.add(BOX, white, sx, 7, sz, 0, r, 0, 25, 1.7, .5); K.add(BOX, blue, sx, 7.92, sz, 0, r, 0, 25.3, .14, .62); K.add(BOX, blue, sx, 6.08, sz, 0, r, 0, 25.3, .14, .62);
      const face = flat(2048, 140, c2 => { c2.fillStyle = '#ecebe4'; c2.fillRect(0, 0, 2048, 140); words(c2, 'காந்திபுரம்', 34, '#1d3f8f', 480, 30, 800); words(c2, 'நகர பேருந்து நிலையம்', 72, '#1d3f8f', 480, 94, 880); words(c2, 'GANDHIPURAM', 34, '#1d3f8f', 1568, 30, 800); words(c2, 'TOWN BUS STAND', 82, '#1d3f8f', 1568, 94, 880); c2.fillStyle = '#8a3b2a'; c2.fillRect(954, 0, 140, 140); c2.fillStyle = '#f0c64a'; c2.beginPath(); c2.arc(1024, 70, 46, 0, 7); c2.fill(); words(c2, 'கோவை', 26, '#5a2418', 1024, 72, 84); });
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(24.8, 1.7), face), [fx, fz] = q(0, 7.87); plate.position.set(fx, 7, fz); plate.rotation.y = r; group.add(plate);
      [[-13, -3, null], [-8.5, -6, '#3fae3a'], [-1.5, -5, null], [3, -8, '#c3322b'], [7.5, -4, null], [13, -7, null]].forEach(([a, b, paint]) => { const [px, pz] = q(a, b); parked.bus.push({ x: px, z: pz, r: r + Math.PI, paint }); });
      for (let i = 0; i < 34; i++) { const [px, pz] = q(range(-3, 17), range(1.5, 10)); folk.push({ x: px, z: pz, r: rnd() * 6 }); }
      { const [gx, gz] = q(16.5, 3); K.add(BOX, '#3f8f6a', gx, 1.1, gz, 0, r, 0, 3.4, 2.2, 2.2); K.add(BOX, '#7fc9a4', gx, 2.55, gz, 0, r, 0, 4.2, .16, 3.2); const [bx, bz] = q(16.5, 4.12); K.add(BOX, '#20242a', bx, 1.35, bz, 0, r, 0, 2.6, 1, .06); }
      for (const [a, b] of [[-17, -19], [-9, -20], [-1, -19], [7, -20], [15, -19], [20, -10], [-20, -8], [20, 2]]) { const [tx, tz] = q(a, b); trees[pickR([0, 1])].push({ x: tx, z: tz, r: rnd() * 6, s: range(1.3, 1.8) }); } }
    /* Anna Statue */
    { const n = nodes.AS, x = n.x + 13.5, z = n.z + 3, K = mesher(x, z, 'kit'), g = '#c89a3a', r = -Math.PI / 2; api.statue = { x, z };
      K.add(CYL, '#a8322a', x, .35, z, 0, 0, 0, 3.2, .7, 3.2); K.add(CYL, '#efe6d2', x, .9, z, 0, 0, 0, 2.5, .6, 2.5); K.add(BOX, '#efe6d2', x, 2.7, z, 0, 0, 0, 1.9, 3.2, 1.9); K.add(BOX, '#a8322a', x, 4.4, z, 0, 0, 0, 2.3, .3, 2.3);
      K.add(LIMB, g, x, 6.6, z, 0, 0, 0, 1.05, 2.1, .8); K.add(BALL, g, x, 6.9, z, 0, 0, 0, .55, .8, .4); K.add(BALL, g, x, 8.05, z, 0, 0, 0, .33, .4, .36); K.add(LIMB, g, x, 7.4, z + .5, 0, 0, 0, .3, 1.3, .3); K.add(LIMB, g, x - .05, 7.3, z - .5, 0, 0, -2.2, .3, 1.3, .3); K.add(BOX, g, x - .25, 7.1, z, 0, 0, .1, .1, 1.6, .5);
      board('ANNA STATUE', x - 1, z, r, 2.2, 2.7); reserved.push({ x, z, r: 6 }); }
    { const { x, z } = plaza, k = new Kit(), iron = '#1c1d20', soft = '#2a2b2f', gold = '#8f7434', M = mesher(x, z, 'clock'), turn = (n, f) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; f(Math.cos(a), Math.sin(a), a, i); } }; api.tower = { x, z };
      /* round stone kerb, square iron base, turned post, ring of lanterns, clock with four faces */
      k.add(new THREE.CylinderGeometry(1, 1, 1, 40), '#26272a', x, .19, z, 0, 0, 0, 1.45, .38, 1.45); k.add(new THREE.CylinderGeometry(1, 1.02, 1, 40), '#3a3b3f', x, .41, z, 0, 0, 0, 1.5, .08, 1.5); turn(16, (a, b, q, i) => i % 2 && k.add(BOX, '#d9d6cc', x + a * 1.452, .2, z + b * 1.452, 0, -q + Math.PI / 2, 0, .3, .12, .02));
      k.add(BOX, soft, x, .6, z, 0, 0, 0, 1.5, .36, 1.5); k.add(BOX, iron, x, 1.12, z, 0, 0, 0, 1.24, .8, 1.24); k.add(BOX, soft, x, 1.56, z, 0, 0, 0, 1.42, .1, 1.42); k.add(BOX, soft, x, 1.65, z, 0, 0, 0, 1.16, .1, 1.16);
      turn(4, (a, b, q) => { const r = -q + Math.PI / 2; for (const s of [.42, -.42]) k.add(BOX, gold, x + a * .628 - b * s, 1.12, z + b * .628 + a * s, 0, r, 0, .015, .56, .01); for (const y of [.84, 1.4]) k.add(BOX, gold, x + a * .628, y, z + b * .628, 0, r, 0, .85, .015, .01); k.add(TUBE, gold, x + a * .63, 1.12, z + b * .63, 0, r, 0, .17, .17, .1); k.add(BALL, gold, x + a * .63, 1.12, z + b * .63, 0, r, 0, .07, .07, .02); });
      let y = 1.7; for (const [h, a, b] of [[.18, .44, .5], [.3, .5, .36], [.1, .42, .42], [.42, .3, .34], [.08, .38, .38], [.5, .19, .27], [.08, .25, .25], [1.45, .105, .15], [.07, .19, .19], [.3, .1, .13], [.08, .2, .2], [.75, .075, .1], [.1, .17, .13], [.14, .3, .1]]) { k.add(new THREE.CylinderGeometry(a, b, h, 18), h < .11 ? soft : iron, x, y + h / 2, z); y += h; }
      turn(8, (a, b, q) => k.add(LIMB, soft, x + a * .3, 2.55, z + b * .3, 0, -q, .12, .05, .62, .05)); turn(10, (a, b) => k.add(CYL, soft, x + a * .135, 4, z + b * .135, 0, 0, 0, .016, 1.4, .016));
      turn(4, (a, b, q0) => { const q = q0 + Math.PI / 4, A = Math.cos(q), B = Math.sin(q), at = (r, h) => [x + A * r, h, z + B * r]; let p = at(.1, 4.75); for (const [r, h] of [[.24, 4.6], [.42, 4.56], [.58, 4.64], [.68, 4.8], [.7, 4.98]]) { const n = at(r, h), d = Math.hypot(n[0] - p[0], n[1] - p[1], n[2] - p[2]); k.add(CYL, iron, (n[0] + p[0]) / 2, (n[1] + p[1]) / 2, (n[2] + p[2]) / 2, 0, -q, Math.atan2(-(r - (p.r || .1)), n[1] - p[1]), .026, d + .02, .026); p = n; p.r = r; }
        k.add(TUBE, iron, ...at(.32, 4.76), 0, -q, 0, .12, .12, .16); const [lx, , lz] = at(.7, 0); k.add(new THREE.CylinderGeometry(.09, .05, .1, 6), iron, lx, 5.02, lz); k.add(new THREE.CylinderGeometry(.2, .2, .04, 6), iron, lx, 5.43, lz); k.add(new THREE.CylinderGeometry(.04, .2, .17, 6), iron, lx, 5.53, lz); k.add(BALL, iron, lx, 5.66, lz, 0, 0, 0, .035, .06, .035);
        for (let i = 0; i < 6; i++) { const e = i / 6 * Math.PI * 2, n = [Math.cos(e), Math.sin(e)]; M.wall(lx + n[0] * .125, lz + n[1] * .125, n[0], n[1], .15, 5.07, 5.42, [.48, .72, .5, .74], WHITE); k.add(CYL, iron, lx + Math.cos(e + .52) * .15, 5.24, lz + Math.sin(e + .52) * .15, 0, 0, 0, .012, .38, .012); } });
      const cy = y + .56; api.clockTop = cy; k.add(BOX, iron, x, cy - .5, z, 0, 0, 0, .98, .1, .98); k.add(BOX, iron, x, cy, z, 0, 0, 0, .9, .92, .9); turn(4, (a, b, q) => { k.add(new THREE.CylinderGeometry(1, 1, 1, 32), soft, x + a * .46, cy + .02, z + b * .46, b ? Math.PI / 2 : 0, 0, a && Math.abs(a) > .5 ? Math.PI / 2 : 0, .43, .05, .43); k.add(BALL, iron, x + (a - b) * .43, cy + .56, z + (b + a) * .43, 0, 0, 0, .05, .09, .05); });
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) M.wall(x + a * .489, z + b * .489, a, b, .78, cy - .37, cy + .41, [0, 0, 1, 1], WHITE);
      k.add(new THREE.CylinderGeometry(1, 1, 1, 28), iron, x, cy + .44, z, 0, 0, Math.PI / 2, .24, .94, .45); k.add(new THREE.CylinderGeometry(1, 1, 1, 28), iron, x, cy + .44, z, Math.PI / 2, 0, 0, .45, .94, .24); k.add(new THREE.CylinderGeometry(.08, .2, .22, 12), iron, x, cy + .75, z); k.add(BALL, iron, x, cy + .95, z, 0, 0, 0, .09); k.add(CONE, iron, x, cy + 1.14, z, 0, 0, 0, .04, .32, .04);
      /* street lamps, posts and benches round the square, and a pair of wings for photos */
      const out = (q, r) => [x + Math.cos(q) * r, z + Math.sin(q) * r]; for (let i = 0; i < 40; i++) { const q = i / 40 * Math.PI * 2, [X, Z] = out(q, plaza.r + .55); if (roadGap(X, Z) < 1.2) continue; if (i % 5 === 0 || i % 5 === 3) { k.add(CYL, iron, X, .55, Z, 0, 0, 0, .07, .8, .07); k.add(BALL, iron, X, .98, Z, 0, 0, 0, .085); } }
      for (let i = 0; i < 4; i++) { const q = Math.PI / 4 + i * Math.PI / 2; for (const s of [.2, -.2]) { const [X, Z] = out(q + s, plaza.r + 1.05); if (roadGap(X, Z) < 1) continue; k.add(CYL, iron, X, .25, Z, 0, 0, 0, .15, .5, .15); k.add(CYL, iron, X, 2.2, Z, 0, 0, 0, .05, 3.6, .05); k.add(TUBE, soft, X, 3.6, Z, Math.PI / 2, 0, 0, .09, .09, .12); k.add(new THREE.CylinderGeometry(.09, .05, .1, 6), iron, X, 4.03, Z); k.add(new THREE.CylinderGeometry(.04, .24, .2, 6), iron, X, 4.55, Z); for (let j = 0; j < 6; j++) { const e = j / 6 * 6.2832; M.wall(X + Math.cos(e) * .13, Z + Math.sin(e) * .13, Math.cos(e), Math.sin(e), .16, 4.08, 4.45, [.48, .72, .5, .74], WHITE); } }
        const [X, Z] = out(q, plaza.r + 1.5); k.add(BOX, iron, X, .45, Z, 0, -q + Math.PI / 2, 0, 2, .09, .4); for (const s of [.8, -.8]) k.add(BOX, iron, X - Math.sin(q) * s, .2, Z + Math.cos(q) * s, 0, -q + Math.PI / 2, 0, .09, .4, .36); }
      { const q = Math.PI * 1.25, [X, Z] = out(q, plaza.r + 3), ux = -Math.sin(q), uz = Math.cos(q), r = -q + Math.PI / 2; k.add(CYL, '#cfcac0', X, .2, Z, 0, 0, 0, .5, .4, .5); k.add(CYL, '#cfcac0', X, 1, Z, 0, 0, 0, .09, 1.4, .09); for (const s of [1, -1]) for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const f = i / 8, L = (1.25 - row * .36) * (.55 + f * .5), a = .25 + f * 1.05, bx = .16 + f * .75, by = 1.35 + f * .45, tx = bx + Math.sin(a + .35) * L * .5, ty = by + Math.cos(a + .35) * L * .5 - f * .25 - .1; k.add(LIMB, row ? '#e9e6de' : '#d8d4ca', X + ux * s * tx - Math.cos(q) * row * .04, ty, Z + uz * s * tx - Math.sin(q) * row * .04, 0, r, s * (a + .35) * (Math.cos(q) * 0 + 1), .17, L, .04); } }
      /* yellow and green barricades parked along the edge */
      for (const q of [.62, .95, 2.2, 2.5, 3.75]) { const [X, Z] = out(q, plaza.r + .95), r = -q + Math.PI / 2, ux = -Math.sin(q), uz = Math.cos(q); if (roadGap(X, Z) < .8) continue; for (const [h, col1] of [[1.08, '#c9a227'], [.82, '#2f6b47'], [.42, '#c9a227']]) k.add(BOX, col1, X, h, Z, 0, r, 0, 1.7, .16, .04); for (const s of [.8, -.8]) { k.add(BOX, '#c9a227', X + ux * s, .6, Z + uz * s, 0, r, 0, .06, 1.2, .06); k.add(BOX, '#8a8d92', X + ux * s, .04, Z + uz * s, 0, r, 0, .07, .06, .6); } M.wall(X - Math.cos(q) * .04, Z - Math.sin(q) * .04, -Math.cos(q), -Math.sin(q), .8, .5, .74, [.47, .72, .5, .74], WHITE); }
      const o = k.mesh(MAT.paint); o.castShadow = o.receiveShadow = true; group.add(o); }
    /* Race Course garden and fountain */
    { const x = 300 * SCALE, z = 620 * SCALE, K = mesher(x, z, 'kit'), g = new THREE.CircleGeometry(1, 48); g.rotateX(-Math.PI / 2); g.scale(150 * SCALE - 11, 1, 80 * SCALE - 11); g.translate(x, 0, z);
      addFlat(g, new THREE.MeshLambertMaterial({ color: '#7d8f55', map: (() => { const t = mats.ground.map.clone(); t.repeat.set(26, 14); t.needsUpdate = true; return t; })(), depthWrite: false }), -14); const path = new THREE.RingGeometry(.86, .9, 60); path.rotateX(-Math.PI / 2); path.scale(150 * SCALE, 1, 80 * SCALE); path.translate(x, 0, z); addFlat(path, new THREE.MeshLambertMaterial({ color: '#c98a62', depthWrite: false }), -13);
      K.add(CYL, '#d9d0bf', x, .4, z, 0, 0, 0, 9, .8, 9); K.add(CYL, '#4fa6c4', x, .82, z, 0, 0, 0, 8.3, .05, 8.3); K.add(CYL, '#d9d0bf', x, 1.6, z, 0, 0, 0, .7, 2.6, .7); K.add(CYL, '#d9d0bf', x, 2.9, z, 0, 0, 0, 2.6, .3, 2.6);
      const N = 420, p = new Float32Array(N * 3), v = []; for (let i = 0; i < N; i++) v.push({ a: rnd() * 6.3, k: range(1.5, 3.4), t: rnd() * 1.8, h: range(6, 9) }); const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.BufferAttribute(p, 3)); fountain = new THREE.Points(f, new THREE.PointsMaterial({ color: '#eaf8ff', size: .22, transparent: true, opacity: .85 })); fountain.position.set(x, 3, z); fountain.userData.v = v; fountain.frustumCulled = false; group.add(fountain);
      mediaTower(); for (let i = 0; i < 90; i++) { const a = rnd() * 6.3, r = range(.18, .8); if (Math.hypot(x + Math.cos(a) * r * 150 * SCALE - api.media.x, z + Math.sin(a) * r * 80 * SCALE - api.media.z) < 16) continue; trees[pickR([0, 3, 1, 2])].push({ x: x + Math.cos(a) * r * 150 * SCALE, z: z + Math.sin(a) * r * 80 * SCALE, r: a, s: range(.8, 1.5) }); }
      for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + rnd() * .08; folk.push({ x: x + Math.cos(a) * .88 * 150 * SCALE, z: z + Math.sin(a) * .88 * 80 * SCALE, r: -a + (i % 2) * Math.PI }); } }
    /* the party hotel (invented) */
    { const p = place(['R2', 'R3', .5, -1]), x = p.x + p.lx * 20, z = p.z + p.lz * 20, K = mesher(x, z, 'kit'), r = p.face, W = 22, D = 16, H = 27.2, M = mesher(x, z, 'wall1'), nx = Math.sin(r), nz = Math.cos(r), k = new THREE.Color('#e9d9ff').convertSRGBToLinear();
      api.hotel = { x, z, r, H, fx: x + nx * D / 2, fz: z + nz * D / 2 };
      for (const [a, b, w] of [[nx, nz, W], [-nx, -nz, W], [nz, -nx, D], [-nz, nx, D]]) { const o = w === W ? D / 2 : W / 2; M.wall(x + a * o, z + b * o, a, b, w, 0, H, [0, 0, Math.round(w / 3.3) / 4, 2], k); }
      K.add(BOX, '#2a1840', x, H + .2, z, 0, r, 0, W + 1, .5, D + 1); K.add(BOX, '#ff5cc8', x + nx * (D / 2 + .4), H + .9, z + nz * (D / 2 + .4), 0, r, 0, W + 1, .25, .2); K.add(BOX, '#3ce0ff', x + nx * (D / 2 + .4), H + 1.4, z + nz * (D / 2 + .4), 0, r, 0, W + 1, .15, .2);
      K.add(BOX, '#2a1840', x + nx * (D / 2 + 2), 4.6, z + nz * (D / 2 + 2), 0, r, 0, 10, .4, 4.4); for (const s of [-1, 1]) K.add(CYL, '#d4a53a', x + nx * (D / 2 + 3.6) + nz * s * 4.4, 2.3, z + nz * (D / 2 + 3.6) - nx * s * 4.4, 0, 0, 0, .2, 4.6, .2);
      board('HOTEL ROOFTOP MACHAAN', x + nx * (D / 2 + .5), z + nz * (D / 2 + .5), r, 17, H - 3.2); board('HOTEL ROOFTOP MACHAAN', x + nx * (D / 2 + 4.3), z + nz * (D / 2 + 4.3), r, 8, 5.7);
      for (let i = 0; i < 14; i++) K.add(CYL, '#d4a53a', x + nx * (D / 2 + 1 + (i % 7) * .9) + nz * (i < 7 ? 2 : -2), .5, z + nz * (D / 2 + 1 + (i % 7) * .9) - nx * (i < 7 ? 2 : -2), 0, 0, 0, .06, 1, .06); }
    /* road-name boards over the road */
    const gantry = (id, t, dir, en) => { const e = byId[id], c = at(e, e.len * t), r = Math.atan2(-c.dx * dir, -c.dz * dir), K = mesher(c.x, c.z, 'kit'), lx = c.dz * dir, lz = -c.dx * dir, w = e.hw + .9, o = e.hw * .5; for (const s of [1, -1]) K.add(CYL, '#8d9298', c.x + lx * w * s, 3.4, c.z + lz * w * s, 0, 0, 0, .16, 6.8, .16); K.add(BOX, '#8d9298', c.x, 6.7, c.z, 0, r, 0, w * 2, .22, .22); board(en, c.x + lx * o - c.dx * dir * .25, c.z + lz * o - c.dz * dir * .25, r, 5.6, 6.1); };
    gantry('G-CC1', .14, 1, 'CROSS CUT ROAD'); gantry('CC2-CC3', .86, -1, 'CROSS CUT ROAD'); gantry('H1-H2', .12, 1, '100 FEET ROAD'); gantry('H3-H4', .5, -1, '100 FEET ROAD'); gantry('G-N1', .62, 1, 'NANJAPPA ROAD'); gantry('N1-U', .5, -1, 'GANDHIPURAM'); gantry('N1-U', .62, 1, 'UPPILIPALAYAM');
    gantry('G-B1', .16, 1, 'BHARATHIAR ROAD'); gantry('U-A1', .16, 1, 'AVINASHI ROAD'); gantry('U-R0', .4, 1, 'RACE COURSE'); gantry('AS-R3', .3, 1, 'RACE COURSE'); gantry('D1-CC2', .6, -1, 'RS PURAM'); gantry('M2-N1', .5, -1, 'RS PURAM'); gantry('D1-D2', .15, 1, 'DB ROAD'); gantry('F3-AS', .3, -1, 'GD NAIDU FLYOVER'); gantry('M3-U', .4, -1, 'RS PURAM');
    flyoverStart(); roundana();
    overhead([[-60, -420], [-24, -260], [-10, -150], [-2, -60], [34, -14], [110, -26], [200, -24], [310, 4], [520, 90]], 9.2, 4.6);
    overhead([[40, -430], [14, -250], [14, -110], [40, 10], [90, 90], [190, 150], [360, 170], [560, 200]], 15.5, 4.6);
  }

  function buildProps() {
    const T = f => { const k = new Kit(); f(k); return k.geo(); };
    const cards = (list, n, size) => { const p = [], N = [], uv = [], c = [], a = new V3(), b = new V3(), q = new V3(), o = new V3(); let h = 5; const r = () => (h = (h * 16807) % 2147483647) / 2147483647; const top = Math.max(...list.map(l => l[1] + l[3])), bot = Math.min(...list.map(l => l[1] - l[3]));
      for (const [x, y, z, R] of list) for (let i = 0; i < n; i++) { const f = i * 2.39996, t = 1 - 2 * (i + .5) / n, s = Math.sqrt(1 - t * t); q.set(Math.cos(f) * s, t, Math.sin(f) * s); const rr = R * (.5 + r() * .68); o.set(x + q.x * rr, y + q.y * rr * .8, z + q.z * rr); a.set(r() - .5, r() - .5, r() - .5).cross(q).normalize(); b.crossVectors(q, a).addScaledVector(q, (r() - .5) * .9).normalize(); const S = size * (.75 + r() * .5), k = .42 + .58 * Math.min(1, Math.max(0, (o.y - bot) / (top - bot))) * (.75 + r() * .35); const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [o.x + (a.x * u + b.x * v) * S, o.y + (a.y * u + b.y * v) * S, o.z + (a.z * u + b.z * v) * S, (u + 1) / 2, (v + 1) / 2]); for (const j of [0, 1, 2, 0, 2, 3]) { const v = C[j]; p.push(v[0], v[1], v[2]); N.push(q.x * .7, q.y * .7 + .5, q.z * .7); uv.push(v[3], v[4]); c.push(k, k, k); } }
      const g = new THREE.BufferGeometry(); for (const [m, v, s] of [['position', p, 3], ['normal', N, 3], ['uv', uv, 2], ['color', c, 3]]) g.setAttribute(m, new THREE.Float32BufferAttribute(v, s)); return g; };
    const leafy = (c, flat) => { const t = texture(c), m = new THREE.MeshLambertMaterial({ map: t, vertexColors: true, alphaTest: .42, side: THREE.DoubleSide }); m.userData.depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: .42, side: THREE.DoubleSide }); return m; };
    const n = low ? 10 : 13, core = (k, B, f) => B.forEach(([x, y, z, R]) => k.add(BALL, f, x, y, z, 0, x, 0, R * .74, R * .6, R * .74)), bark = (k, h, r, limbs) => { k.add(new THREE.CylinderGeometry(.62, 1.15, 1, 9), '#6e5a45', 0, h / 2, 0, 0, 0, 0, r, h, r); for (const [x, y, z] of limbs) { const l = Math.hypot(x, y - h * .8, z); k.add(CYL, '#665340', x / 2, (y + h * .8) / 2, z / 2, Math.atan2(z, y - h * .8), 0, -Math.atan2(x, y - h * .8), r * .42, l, r * .42); } };
    const B0 = [[.2, 6.3, .1, 1.7], [2, 5.1, .9, 1.4], [-1.9, 5.5, -.7, 1.5], [.7, 5, -2.1, 1.3], [-.8, 4.8, 2, 1.35], [1.1, 6.4, -1.2, 1.1]], B1 = [[0, 5.5, 0, 1.6], [1.4, 4.9, .5, 1.3], [-1.2, 5.2, -.7, 1.3], [0, 4.8, 1.2, 1.1]];
    scatter(T(k => { bark(k, 3.6, .24, B0); core(k, B0, '#2c3a1a'); }), MAT.skin, trees[0], true, false, 230); scatter(cards(B0, n, 1.2), leafy(Surf.leaves()), trees[0], true, false, 150);
    scatter(T(k => { bark(k, 3.8, .17, B1); core(k, B1, '#35401c'); }), MAT.skin, trees[1], true, false, 230); scatter(cards(B1, n, 1.05), leafy(Surf.flowers()), trees[1], true, false, 150);
    scatter(T(k => { bark(k, 3.7, .19, B1); core(k, B1, '#44331c'); }), MAT.skin, trees[3], true, false, 230); scatter(cards(B1, n, 1.1), leafy(Surf.flowers(true)), trees[3], true, false, 150);
    scatter(T(k => { for (let i = 0; i < 9; i++) k.add(new THREE.CylinderGeometry(.9, 1.05, 1, 9), i % 2 ? '#857661' : '#786a56', .0 + i * i * .006, .42 + i * .84, 0, 0, 0, -.02 * i / 9, .2 - i * .008, .86, .2 - i * .008); for (let i = 0; i < 6; i++) k.add(BALL, '#8a6a2c', .5 + Math.cos(i) * .24, 7.35, Math.sin(i) * .24, 0, 0, 0, .13, .17, .13); }), MAT.skin, trees[2], true, false, 230);
    { const p = [], N = [], uv = [], c = []; for (let i = 0; i < 15; i++) { const a = i * 2.4, up = .75 - i * .075, L = 3.1; let x = 0, y = 7.7, ang = up; const pts = []; for (let j = 0; j <= 5; j++) { pts.push([x, y]); x += Math.cos(ang) * L / 5; y += Math.sin(ang) * L / 5; ang -= .3; } for (let j = 0; j < 5; j++) { const f = (q, s) => [.5 + Math.cos(a) * pts[q][0] - Math.sin(a) * s * .5, pts[q][1] - Math.abs(s) * .1, Math.sin(a) * pts[q][0] + Math.cos(a) * s * .5, q / 5, (s + 1) / 2], Q = [f(j, -1), f(j + 1, -1), f(j + 1, 1), f(j, 1)], k = .62 + (15 - i) / 15 * .38; for (const v of [0, 1, 2, 0, 2, 3].map(q => Q[q])) { p.push(v[0], v[1], v[2]); N.push(0, 1, 0); uv.push(v[3], v[4]); c.push(k, k, k); } } }
      const g = new THREE.BufferGeometry(); for (const [m, v, s] of [['position', p, 3], ['normal', N, 3], ['uv', uv, 2], ['color', c, 3]]) g.setAttribute(m, new THREE.Float32BufferAttribute(v, s)); scatter(g, leafy(Surf.frond()), trees[2], true, false, 230); }
    scatter(T(k => { k.add(CYL, '#7d838a', 0, 3.6, 0, 0, 0, 0, .09, 7.2, .09); k.add(BOX, '#7d838a', 0, 7.1, .9, -.08, 0, 0, .1, .1, 2); k.add(BOX, '#d9dde0', 0, 7.12, 1.9, 0, 0, 0, .3, .12, .7); }), MAT.skin, lamps, false, false, 200);
    scatter(T(k => { k.add(BALL, '#ffe2a6', 0, 7.02, 1.9, 0, 0, 0, .26, .1, .42); }), MAT.glow, lamps, false, true);
    { const g = new THREE.PlaneGeometry(13, 13); g.rotateX(-Math.PI / 2); g.translate(0, .02, 3.4); scatter(g, mats.pool, lamps, false, true); }
    scatter(T(k => { k.add(CYL, '#9a9488', 0, 4, 0, 0, 0, 0, .14, 8, .14); k.add(BOX, '#6e6a62', 0, 7.4, 0, 0, Math.PI / 2, 0, .12, .12, 1.7); k.add(BOX, '#6e6a62', 0, 6.7, 0, 0, Math.PI / 2, 0, .12, .12, 1.4); }), MAT.skin, poles, false, false, 170);
    const shade = (k, a, b) => { for (let i = 0; i < 6; i++) k.add(BOX, i % 2 ? a : b, -1.05 + i * .42, 2.5, .1, .2, 0, 0, .42, .05, 2); for (const x of [-1.15, 1.15]) for (const z of [-.7, .8]) k.add(CYL, '#6b4a30', x, 1.25, z, 0, 0, 0, .035, 2.5, .035); };
    scatter(T(k => { shade(k, '#93475f', '#cfc3a8'); k.add(BOX, '#7a5233', 0, .5, .2, 0, 0, 0, 2.2, .9, 1); for (let i = 0; i < 16; i++) k.add(BALL, ['#ffb300', '#ffffff', '#ff6d00', '#e91e63'][i % 4], -.95 + (i % 8) * .27, 1.02, i < 8 ? .02 : .42, 0, 0, 0, .15, .11, .15); for (let i = 0; i < 6; i++) k.add(CYL, i % 2 ? '#ffb300' : '#fff', -.9 + i * .36, 1.95, .85, 0, 0, 0, .05, .8, .05); }), MAT.skin, stalls.flower, true, false, 120);
    scatter(T(k => { shade(k, '#2f5c69', '#cbc0a6'); k.add(BOX, '#a33327', 0, .55, .2, 0, 0, 0, 2.2, 1.1, .9); k.add(CYL, '#c9ccd2', -.6, 1.4, .1, 0, 0, 0, .24, .6, .24); k.add(CYL, '#d8a83a', 0, 1.25, .1, 0, 0, 0, .2, .35, .2); for (let i = 0; i < 5; i++) k.add(CYL, '#b06a35', .4 + (i % 3) * .16, 1.17, .1 + (i > 2 ? .2 : 0), 0, 0, 0, .05, .13, .05); for (let i = 0; i < 6; i++) k.add(BALL, '#e6a93c', .25 + (i % 3) * .25, 1.16, .45, 0, 0, 0, .1, .06, .1); k.add(BOX, '#7a5233', 0, .4, 1.5, 0, 0, 0, 1.8, .07, .35); }), MAT.skin, stalls.tea, true, false, 120); api.teaStalls = stalls.tea;
    scatter(T(k => { shade(k, '#476b4b', '#cdb873'); k.add(BOX, '#7a5233', 0, .5, .2, .12, 0, 0, 2.2, .8, 1.1); for (let i = 0; i < 24; i++) k.add(BALL, ['#ff8f1f', '#d8332f', '#7fb63c', '#f4d03f'][Math.floor(i % 8 / 2)], -.95 + (i % 8) * .27, 1.02 + .04 * Math.floor(i / 8), .55 - Math.floor(i / 8) * .3, 0, 0, 0, .13); }), MAT.skin, stalls.fruit, true, false, 120);
    ['#3a6ea5', '#8f2a30', '#30343c', '#c9ccd2'].forEach((c, i) => { /* same scooter without a rider */
      scatter(T(k => { Kit.tiny = true; scooterBody(k, c); Kit.tiny = false; k.shade(.4); }), MAT.skin, parked.scooter.filter((_, j) => j % 4 === i), false, false, 90); });
    scatter(VEH.auto().k.geo(), MAT.paint, parked.auto, true, false, 95); scatter(VEH.car('#c9d3da').k.geo(), MAT.paint, parked.car, true, false, 95); scatter(VEH.car('taxi').k.geo(), MAT.paint, parked.taxi, true, false, 95); scatter(T(k => { for (const s of [1, -1]) { k.add(BOX, '#a8232c', 0, .5, s * .17, s * -.3, 0, 0, .62, 1.02, .03); k.add(BOX, '#e9e5da', 0, .58, s * .165, s * -.3, 0, 0, .5, .6, .045); for (let i = 0; i < 4; i++) k.add(BOX, i ? '#3a3d44' : '#a8232c', 0, .78 - i * .13, s * (.128 + i * .04), s * -.3, 0, 0, i ? .36 - i * .05 : .42, i ? .035 : .07, .03); } }), MAT.skin, aframes, false, false, 70); parked.bus.forEach((b, i) => scatter(VEH.bus(b.paint).k.geo(), MAT.paint, [b], true, false, 180));
    parked.bus.forEach((b, i) => { if (b.paint) return; const s = routeBoard(i + 2); s.position.set(b.x, 0, b.z); s.rotation.y = b.r; group.add(s); });
    /* standing people, cheap enough to draw by the hundred */
    const looks = [['#9c4a3c', '#2b3040'], ['#d9d2c2', '#e6e1d4', 1], ['#5d3a78', '#5d3a78', 2], ['#4d7359', '#3d4250'], ['#93344f', '#93344f', 2], ['#b08d3c', '#20242e'], ['#46698f', '#e6e1d4', 1], ['#2f6a6c', '#2f6a6c', 2]];
    looks.forEach(([a, b, t], i) => scatter(T(k => { const s = SKIN[i % 5], step = i % 3 ? .02 : .2; Kit.lite = false; k.add(TORSO, a, 0, .87, 0, 0, 0, 0, .98, 1, .68); k.add(BALL, s, 0, 1.6, .005, 0, 0, 0, .092, .128, .112); k.add(CYL, s, 0, 1.46, 0, 0, 0, 0, .05, .1, .05); k.add(BALL, '#15100e', 0, 1.645, -.022, 0, 0, 0, .1, .105, .112); Kit.lite = Kit.tiny = true; if (t) k.add(new THREE.CylinderGeometry(.16, .22, .84, 12), b, 0, .46, 0); else for (const x of [1, -1]) k.add(LIMB, b, x * .085, .92, 0, x * step, 0, 0, .15, .88, .16); for (const x of [1, -1]) { k.add(LIMB, a, x * .215, 1.37, 0, x * step * 1.4, 0, x * .06, .11, .3, .11); k.add(LIMB, s, x * .232, 1.1, x * -step * .3, x * step * 1.4 - .15, 0, x * .02, .075, .34, .075); k.add(BALL, '#2b211b', x * .085, .035, .04 - x * step * .8, 0, 0, 0, .045, .035, .12); } if (t === 2) { k.add(LIMB, '#15100e', 0, 1.6, -.09, .05, 0, 0, .06, .42, .05); k.add(BOX, '#b8923a', .03, 1.2, .13, 0, 0, .62, .05, .5, .02); k.add(BOX, a, .13, 1.02, -.13, 0, 0, .08, .16, .7, .02); }  Kit.tiny = false; }), MAT.skin, folk.filter((_, j) => j % 8 === i), false, false, 80));
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); group.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#2b2b2e', transparent: true, opacity: .55 })));
  }

  /* ---------- signals ---------- */
  function buildSignals() {
    for (const id of ['U', 'AS', 'CC2', 'D2', 'N1']) {
      const n = nodes[id], arms = n.out.map(e => { const fwd = e.b === id, c = at(e, fwd ? e.len : 0), dx = fwd ? c.dx : -c.dx, dz = fwd ? c.dz : -c.dz; return { e, fwd, dx, dz, group: Math.abs(dx) > Math.abs(dz) ? 0 : 1 }; });
      const sig = { id, x: n.x, z: n.z, t: rnd() * 18, green: 0, arms, stop: n.hw + 5 };
      for (const a of arms) { const q = at(a.e, a.fwd ? a.e.len - sig.stop : sig.stop), lx = a.dz, lz = -a.dx, X = q.x + lx * (a.e.hw + .7), Z = q.z + lz * (a.e.hw + .7), K = mesher(X, Z, 'kit'), r = Math.atan2(-a.dx, -a.dz); if (a.e.style === 'fly') continue;
        for (let y = 0; y < 8; y++) K.add(CYL, y % 2 ? '#17181c' : '#ffd21f', X, .25 + y * .5, Z, 0, 0, 0, .09, .5, .09); K.add(BOX, '#17181c', X, 4.7, Z, 0, r, 0, .5, 1.5, .32);
        const l = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), new THREE.MeshBasicMaterial()); l.position.set(X - a.dx * .16, 5.15, Z - a.dz * .16); a.light = l; group.add(l); a.x = X; a.zz = Z; }
      api.signals.push(sig);
    }
  }
  const isRed = (node, e) => { const s = api.signals.find(q => q.id === node); if (!s) return false; const a = s.arms.find(q => q.e === e); return a && (s.green !== a.group || s.t % 11 > 9.2); };

  /* ---------- sky and weather ---------- */
  const SKY = {
    morning: { top: '#6f9dc4', low: '#efd9bb', fog: '#dfcfb8', sun: '#ffd9a8', si: 1.75, hemi: ['#c9d8ea', '#8f7c62', .62], dir: [.75, .5, -.35], cloud: .5, exp: 1.02 },
    noon: { top: '#4f86bd', low: '#cddbe2', fog: '#c9d3d6', sun: '#fff3df', si: 1.95, hemi: ['#cfdeee', '#9a876b', .66], dir: [.3, .85, .42], cloud: .46, exp: .9 },
    sunset: { top: '#54698c', low: '#efc08d', fog: '#cfa584', sun: '#ffac66', si: 1.75, hemi: ['#c9bdb8', '#80685a', .6], dir: [-.85, .26, .12], cloud: .62, exp: 1.02 },
    rain: { top: '#68737b', low: '#a3adb1', fog: '#8f999d', sun: '#c2ccd2', si: .5, hemi: ['#b3bfc7', '#65635f', .85], dir: [.2, .9, .2], cloud: .95, wet: 1, lamp: .55, exp: 1 },
    night: { top: '#0a0e20', low: '#33284a', fog: '#1f1c33', sun: '#8ea2e6', si: .35, hemi: ['#5b689c', '#3a2e38', .7], dir: [-.4, .7, -.4], cloud: .3, night: 1, lamp: 1, wet: .4, exp: 1.12 }
  };
  function buildSky() {
    hemi = new THREE.HemisphereLight(0xffffff, 0x888888, .6); sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const c = sun.shadow.camera; c.left = c.bottom = -42; c.right = c.top = 42; c.near = 10; c.far = 260; sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; scene.add(hemi, sun, sun.target);
    dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, dir: { value: new V3(0, 1, 0) }, cloud: { value: .5 }, night: { value: 0 }, time: { value: 0 } },
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform vec3 top,low,sunC,dir;uniform float cloud,night,time;
        float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(low,top,pow(y,.55));float s=max(dot(v,normalize(dir)),0.);
        c+=sunC*(pow(s,7.)*.28+(night>.5?smoothstep(.9988,.9992,s)*1.6:smoothstep(.9975,.999,s)*1.5));
        if(v.y>.02){vec2 p=v.xz/(v.y+.16)*1.6+time*.006;float f=n(p)*.55+n(p*2.1)*.28+n(p*4.3)*.17;float k=smoothstep(1.-cloud*.72,1.08-cloud*.2,f+.12)*smoothstep(.02,.2,v.y);c=mix(c,mix(low,vec3(1.),night>.5?.02:.55)*(night>.5?.8:1.),k*.85);
        if(night>.5){vec3 q=floor(v*150.);float a=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453),r=fract(a*917.31);c+=step(.9975,a)*(1.-k)*r*smoothstep(.62,.2,length(fract(v*150.)-.5))*1.4;}}
        gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
gl_FragColor=LinearToOutput(gl_FragColor);}`.replace('LinearToOutput', 'linearToOutputTexel') })); dome.renderOrder = -30; dome.frustumCulled = false; scene.add(dome);
    /* Western Ghats on the west side */
    hills = new THREE.Group(); [[700, 95, '#5f7f8a', 0], [640, 62, '#4f7a5c', 9]].forEach(([r, H, c, o]) => { const p = [], N = 90; for (let i = 0; i < N; i++) { const f = j => { const a = Math.PI * (.52 + j / N * .98), t = j / N, e = Math.sin(t * Math.PI) ** .6; return [Math.cos(a) * r * 1, (18 + H * (.45 + .3 * Math.sin(j * .31 + o) + .2 * Math.sin(j * .83 + o * 2) + .1 * Math.sin(j * 1.9))) * e, -Math.sin(a + Math.PI) * r * 1]; }; const A = f(i), B = f(i + 1); p.push(A[0], -5, A[2], B[0], -5, B[2], B[0], B[1], B[2], A[0], -5, A[2], B[0], B[1], B[2], A[0], A[1], A[2]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, fog: false, depthWrite: false })); m.userData.c = new THREE.Color(c); m.renderOrder = -29 + o * .01; m.frustumCulled = false; hills.add(m); }); hills.rotation.y = -Math.PI * .5 + Math.PI * .5; scene.add(hills);
    const N = 900, p = new Float32Array(N * 6), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#dbe8f0', transparent: true, opacity: .45, depthWrite: false })); rain.frustumCulled = false; rain.visible = false; rain.userData.d = Array.from({ length: N }, () => [range(-16, 16), range(0, 14), range(-16, 16), range(20, 28)]); scene.add(rain);
  }
  let gl = null, pm = null, envs = {};
  /* the sky as seen in paint, glass and wet roads */
  function reflect(name) {
    if (!gl || !gl.capabilities) return; if (!pm) pm = new THREE.PMREMGenerator(gl);
    if (!envs[name]) { const s = new THREE.Scene(), d = new THREE.Mesh(dome.geometry, dome.material), t = gl.toneMapping, g = new THREE.Mesh(new THREE.CircleGeometry(800, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(SKY[name].night ? '#171522' : '#6e675c').convertSRGBToLinear() })); d.frustumCulled = false; g.position.y = -6; s.add(d, g); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, h = 8 + (i * 7 % 5) * 5, b = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: new THREE.Color(SKY[name].night ? (i % 3 ? '#1c1a2c' : '#c98f4a') : ['#b8a88c', '#8f8a80', '#c9bda4'][i % 3]).convertSRGBToLinear().multiplyScalar(.7) })); b.position.set(Math.cos(a) * 34, h / 2 - 3, Math.sin(a) * 34); b.scale.set(11, h, 11); s.add(b); } gl.toneMapping = THREE.NoToneMapping; envs[name] = pm.fromScene(s, .02, .1, 2000).texture; gl.toneMapping = t; }
    for (const m of [MAT.paint, MAT.body, mats.road, mats.deck, mats.sett, mats.walk, mats.wall1, mats.wall3, mats.wall4]) if (m.isMeshStandardMaterial) { if (!m.envMap) m.needsUpdate = true; m.envMap = envs[name]; }
  }
  function setSky(name) {
    const s = SKY[name], C = c => new THREE.Color(c).convertSRGBToLinear(), u = dome.material.uniforms; api.sky = { name, ...s };
    u.top.value = C(s.top); u.low.value = C(s.low); u.sunC.value = C(s.sun); u.dir.value.set(...s.dir); u.cloud.value = s.cloud; u.night.value = s.night ? 1 : 0;
    scene.fog = new THREE.Fog(C(s.fog), viewFar * (s.wet === 1 ? .1 : .28), viewFar * (s.wet === 1 ? .8 : 1)); hemi.color = C(s.hemi[0]); hemi.groundColor = C(s.hemi[1]); hemi.intensity = s.hemi[2] * 1.1; sun.color = C(s.sun); sun.intensity = s.si;
    hills.children.forEach((m, i) => m.material.color.copy(C('#' + m.userData.c.getHexString())).lerp(C(s.fog), s.night ? .8 : .45 - i * .15)); rain.visible = s.wet === 1;
    const l = s.lamp || 0; night.forEach(m => m.userData.on = l > 0); mats.pool.opacity = .42 * l; for (let i = 0; i < 5; i++) mats['wall' + i].emissiveIntensity = l * (i === 4 ? 1.5 : .85); mats.blade.emissiveIntensity = l * 1.1; mats.clock.emissiveIntensity = l * .9; mats.sign.emissiveIntensity = l * .75; mats.front.emissiveIntensity = l * .7; mats.name.emissiveIntensity = l * .7;
    const w = s.wet || 0; for (const m of [mats.road, mats.deck, mats.sett]) { m.roughness = .92 - w * .62; m.envMapIntensity = .3 + w * .55; m.color.setScalar(1 - w * .66); m.normalScale.setScalar(1 - w * .6); } roads.forEach(o => { o.material = w ? o.userData.wet : o.userData.wet.userData.dry; }); if (gl) gl.toneMappingExposure = s.exp; reflect(name);
  }

  /* where to put the barricade: past the point where neighbouring roads split away */
  function gate(e, end) { const k = end ? 'g1' : 'g0'; if (e[k]) return e[k]; const n = nodes[end ? e.b : e.a], o = n.out.filter(q => q !== e); let s = n.hw + 1; for (; s < e.len * .45; s += 2) { const p = at(e, end ? e.len - s : s); let ok = true; for (const q of o) for (let t = 0; t < 90; t += 4) { const c = at(q, q.a === n.id ? t : q.len - t); if (Math.hypot(c.x - p.x, c.z - p.z) < e.hw + q.hw + 1) { ok = false; break; } } if (ok) break; } return e[k] = s; }
  api.gate = gate;
  /* barricades on closed roads */
  function showClosed() {
    while (barriers.children.length) barriers.remove(barriers.children[0]);
    for (const e of edges) if (e.closed) for (const s of [gate(e, 0), e.len - gate(e, 1)]) {
      const c = at(e, s), r = Math.atan2(c.dx, c.dz), k = new Kit(); for (let x = -e.hw; x < e.hw; x += 1) { k.add(BOX, Math.round(x + e.hw) % 2 ? '#fff' : '#e0202c', x + .5, 1, 0, 0, 0, 0, 1, .3, .1); k.add(BOX, Math.round(x + e.hw) % 2 ? '#e0202c' : '#fff', x + .5, .5, 0, 0, 0, 0, 1, .3, .1); } for (let x = -e.hw; x <= e.hw; x += e.hw / 2) k.add(BOX, '#3b3d42', x, .6, 0, 0, 0, 0, .12, 1.3, .3);
      const m = k.mesh(MAT.skin); m.position.set(c.x, c.y, c.z); m.rotation.y = r; const M = new Mesher(), uv = api.names.uv(api.nameIndex('ROAD CLOSED')); M.wall(0, .15, 0, 1, 7, 1.5, 3.25, uv, WHITE); M.wall(0, -.15, 0, -1, 7, 1.5, 3.25, uv, WHITE); m.add(M.mesh(mats.name)); barriers.add(m);
    }
  }
  /* prepare every sky and both road materials while loading, so nothing stutters on the road */
  api.warm = cam => { if (!gl || !gl.capabilities) return; for (const s of ['noon', 'sunset', 'night', 'rain', 'morning']) { setSky(s); if (s !== 'rain' && s !== 'morning') continue; /* draw everything once, very small, so shapes, pictures and shaders are already on the graphics chip */
    const L = []; scene.traverse(m => { L.push([m, m.visible, m.frustumCulled]); m.visible = true; m.frustumCulled = false; }); const v = new THREE.Vector4(); gl.getViewport(v); gl.setViewport(0, 0, 16, 9); gl.shadowMap.needsUpdate = true; gl.render(scene, cam); gl.setViewport(v); L.forEach(([m, a, b]) => { m.visible = a; m.frustumCulled = b; }); } };
  api.showClosed = showClosed; api.setSky = setSky; api.isRed = isRed; api.clear = clear;

  api.build = (sc, isLow, renderer) => {
    Kit.lite = true; gl = renderer;
    scene = sc; low = isLow; if (low) viewFar = 300; group = new THREE.Group(); scene.add(group); barriers = new THREE.Group(); scene.add(barriers);
    makeMaterials(); mats.plain = new THREE.MeshLambertMaterial({ vertexColors: true }); buildSky(); buildRoads(); buildBlocks(); landmarks(); backdrop(); buildSignals(); buildProps();
    for (const k in chunks) for (const m in chunks[k]) { const o = m === 'kit' ? chunks[k][m].mesh(MAT.skin) : chunks[k][m].mesh(mats[m]); o.castShadow = /wall|kit|plain|blade/.test(m); o.receiveShadow = m !== 'sign'; o.geometry.computeBoundingSphere(); const b = o.geometry.boundingSphere; o.userData = { cx: b.center.x, cz: b.center.z, r: b.radius }; o.matrixAutoUpdate = false; things.push(o); group.add(o); if (m === 'kit') chunks[k][m] = null; }
    chunks = {}; Kit.lite = false; setSky('morning');
  };
  api.setFar = f => { viewFar = f; if (api.sky) setSky(api.sky.name); };
  api.shadows = on => { sun.castShadow = on; };
  const LAMP = { red: new THREE.Color('#ff2a1a'), amber: new THREE.Color('#ffb020'), green: new THREE.Color('#2dff6a') };
  let clock = 0;
  api.tick = dt => { for (const s of api.signals) { s.t += dt; if (s.t > 11) { s.t = 0; s.green = 1 - s.green; } for (const a of s.arms) if (a.light) { const st = s.green !== a.group ? 'red' : s.t > 9.2 ? 'amber' : 'green'; if (a.st !== st) { a.st = st; a.light.material.color = LAMP[st]; a.light.position.y = st === 'red' ? 5.15 : st === 'amber' ? 4.7 : 4.25; } } } };
  /* once per picture */
  api.update = (dt, cam, focus) => {
    clock += dt; dome.position.copy(cam.position); dome.material.uniforms.time.value = clock; hills.position.set(cam.position.x, 0, cam.position.z);
    for (const m of things) { const u = m.userData; m.visible = u.on !== false && Math.hypot(u.cx - cam.position.x, u.cz - cam.position.z) - u.r < Math.min(viewFar, u.far || 999); }
    const d = api.sky.dir; sun.position.set(focus.x + d[0] * 120, focus.y + Math.max(d[1], .3) * 120, focus.z + d[2] * 120); sun.target.position.copy(focus);
    if (rain.visible) { const p = rain.geometry.attributes.position, a = p.array; rain.userData.d.forEach((r, i) => { r[1] -= r[3] * dt; if (r[1] < -4) r[1] += 15; const x = cam.position.x + r[0], y = cam.position.y - 5 + r[1], z = cam.position.z + r[2]; a.set([x, y, z, x + .05, y + .6, z + .05], i * 6); }); p.needsUpdate = true; }
    if (Math.hypot(cam.position.x - fountain.position.x, cam.position.z - fountain.position.z) < 300) { const p = fountain.geometry.attributes.position; fountain.userData.v.forEach((v, i) => { v.t = (v.t + dt) % 1.8; p.setXYZ(i, Math.cos(v.a) * v.k * v.t, v.h * v.t - 5 * v.t * v.t, Math.sin(v.a) * v.k * v.t); }); p.needsUpdate = true; }
  };
  return api;
})();

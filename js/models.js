/* Bike, people, vehicles and animals, all modelled in code.
   All models face +z and stand on y = 0. */

const V3 = THREE.Vector3, col = c => new THREE.Color(c).convertSRGBToLinear();

const FLAT = new WeakMap(), KM = new THREE.Matrix4(), KN = new THREE.Matrix3(), KP = new V3(), KS = new V3(), KQ = new THREE.Quaternion(), KE = new THREE.Euler();
/* roughness and metal for parts that are not painted: glass, chrome, rubber, cloth */
const SHINE = { '#18242e': [.06, .35], '#16222c': [.06, .35], '#9cc4d4': [.08, .3], '#d6d9de': [.16, 1], '#b9bcc2': [.3, .9], '#b9bec4': [.35, .9], '#c9ccd2': [.25, .9], '#8d9298': [.45, .8], '#777c84': [.4, .9], '#17171b': [.95, 0], '#15151a': [.95, 0], '#17181c': [.7, 0], '#15161a': [.85, 0], '#111111': [.2, .1], '#fff6d0': [.1, .2], '#fff8dc': [.1, .2] };
/* Kit joins many small shapes into one mesh so phones can draw it fast */
class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.g = []; this.matte = false; }
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    if (Kit.tiny) geo = TINY.get(geo) || geo; else if (Kit.lite) geo = geo === BALL ? BALL_LITE : geo === CYL ? CYL_LITE : geo === LIMB ? LIMB_LITE : geo === TUBE ? TUBE_LITE : geo; // fewer triangles for background things
    let g = FLAT.get(geo); if (!g) { g = geo.index ? geo.toNonIndexed() : geo; FLAT.set(geo, g); }
    KM.compose(KP.set(x, y, z), KQ.setFromEuler(KE.set(rx, ry, rz)), KS.set(sx, sy, sz)); KN.getNormalMatrix(KM);
    const P = g.attributes.position.array, N = g.attributes.normal.array, k = col(color), s = SHINE[color] || (this.matte ? MATTE : PAINT_SHINE), Y = (k.r * .3 + k.g * .59 + k.b * .11) * .26; k.setRGB(k.r * .74 + Y, k.g * .74 + Y, k.b * .74 + Y); // real paint and cloth are never pure colours
    for (let i = 0; i < P.length; i += 3) { KP.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(KM); this.p.push(KP.x, KP.y, KP.z); KP.set(N[i], N[i + 1], N[i + 2]).applyMatrix3(KN).normalize(); this.n.push(KP.x, KP.y, KP.z); this.c.push(k.r, k.g, k.b); this.g.push(s[0], s[1]); }
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('gloss', new THREE.Float32BufferAttribute(this.g, 2));
    return g;
  }
  /* soft dark under the body, as if light cannot reach there */
  shade(h = .55) { const { p, n, c } = this; for (let i = 0; i < p.length; i += 3) { const k = (n[i + 1] < -.3 ? .45 : 1) * (.5 + .5 * Math.min(1, Math.max(0, p[i + 1] / h))); c[i] *= k; c[i + 1] *= k; c[i + 2] *= k; } return this; }
  mesh(mat = MAT.paint) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = true; return m; }
}
const PAINT_SHINE = [.27, .3], MATTE = [.86, 0];
const MAT = {
  /* bike and vehicle paint: every part keeps its own shine */
  paint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: .8 }),
  skin: new THREE.MeshLambertMaterial({ vertexColors: true }),
  body: new THREE.MeshLambertMaterial({ vertexColors: true }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true })
};
MAT.bend = MAT.body.clone(); MAT.bend.skinning = true;
MAT.paint.onBeforeCompile = s => { s.vertexShader = 'attribute vec2 gloss;varying vec2 vGloss;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGloss=gloss;'); s.fragmentShader = 'varying vec2 vGloss;\n' + s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vGloss.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vGloss.y;'); };

const BOX = new THREE.BoxGeometry(1, 1, 1), BALL = new THREE.SphereGeometry(1, 14, 10), CYL = new THREE.CylinderGeometry(1, 1, 1, 14), CONE = new THREE.ConeGeometry(1, 1, 12);
const TUBE_LITE = new THREE.TorusGeometry(1, .16, 5, 14), BALL_LITE = new THREE.SphereGeometry(1, 8, 6), CYL_LITE = new THREE.CylinderGeometry(1, 1, 1, 7), LIMB_LITE = (() => { const g = new THREE.CylinderGeometry(.42, .42, 1, 6); g.translate(0, -.5, 0); return g; })();
const TUBE = new THREE.TorusGeometry(1, .16, 8, 22);
/* rounded limb of length 1 pointing down from 0 */
const LIMB = (() => { const p = []; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; p.push(new THREE.Vector2(Math.sin(a) * .5, -1 + .16 - Math.cos(a) * .16)); }
  for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; p.push(new THREE.Vector2(Math.cos(a) * .5, -.16 + Math.sin(a) * .16)); } return new THREE.LatheGeometry(p, 10); })();
/* body seen from the side, pushed out to a width, with soft edges */
function profile(pts, width, bevel = .08) {
  const s = new THREE.Shape(pts.map(a => new THREE.Vector2(a[0], a[1])));
  const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 4 });
  g.translate(0, 0, -(width - bevel * 2) / 2); g.rotateY(-Math.PI / 2); return g;
}

/* smooth body from rings placed along z. ring = [z, half width, bottom, top, squareness] */
function loft(rings, n = 24) { if (Kit.lite) n = Math.max(Kit.tiny ? 8 : 10, Math.round(n * (Kit.tiny ? .4 : .6)));
  const p = [], ix = []; for (const [z, w, y0, y1, q = 4] of rings) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = 2 / q; p.push(Math.sign(c) * Math.abs(c) ** e * w, (y0 + y1) / 2 + Math.sign(s) * Math.abs(s) ** e * (y1 - y0) / 2, z); }
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; ix.push(a, b, a + n, b, b + n, a + n); }
  for (const [r, f] of [[0, 1], [rings.length - 1, 0]]) { const c = p.length / 3, [z, , y0, y1] = rings[r]; p.push(0, (y0 + y1) / 2, z); for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; f ? ix.push(c, b, a) : ix.push(c, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

/* very light shapes for crowds and rows of parked scooters */
const TINY = new Map([[BALL, new THREE.SphereGeometry(1, 7, 4)], [CYL, new THREE.CylinderGeometry(1, 1, 1, 6)], [LIMB, LIMB_LITE], [TUBE, new THREE.TorusGeometry(1, .16, 4, 11)]]);

/* ---------- people ---------- */
const HEAD = .59; /* heads are modelled large and scaled to a natural size */
const TORSO = new THREE.LatheGeometry([[0, -.05], [.165, -.045], [.172, .04], [.165, .14], [.178, .24], [.2, .34], [.206, .42], [.185, .49], [.12, .54], [.065, .575], [0, .58]].map(a => new THREE.Vector2(...a)), 20);
const HAIR = new THREE.SphereGeometry(1, 20, 10, 0, 7, 0, 1.5);
const SKIN = ['#8d5a3a', '#a56d47', '#74462c', '#b98055', '#5f3824'];
/* one sculpted head: brow, eye sockets, nose, cheeks, lips and chin are all part of the same smooth skin */
const bump = (x, y, cx, cy, sx, sy) => Math.exp(-(((Math.abs(x) - cx) / sx) ** 2) - ((y - cy) / sy) ** 2), soft01 = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
function headPoint(a, t) {
  const st = Math.sin(t), dz = Math.cos(a) * st, f = Math.max(0, dz), low = q => Math.min(1, Math.max(0, (.2 - q) / .2)); let x = Math.sin(a) * st * .149, y = .2 + Math.cos(t) * .205, z = -.008 + dz * .185; const l = low(y);
  x *= 1 - .3 * Math.pow(l, 1.7); if (dz < 0) z *= 1 - .34 * l; z += .046 * f * Math.pow(l, 1.4); if (f <= 0) return [x, y, z];
  z += f * (-.017 * bump(x, y, .06, .222, .029, .017) + .008 * bump(x, y, .052, .258, .045, .013) + .01 * bump(x, y, .08, .165, .03, .026) + .011 * bump(x, y, 0, .1, .036, .019) - .008 * bump(x, y, 0, .1, .042, .004) - .007 * bump(x, y, 0, .068, .035, .009) + .01 * bump(x, y, 0, .036, .032, .018) + .011 * bump(x, y, .02, .153, .011, .011));
  const u = Math.min(1, Math.max(0, (.246 - y) / .09)), k = u * (y < .152 ? Math.exp(-(((.152 - y) / .01) ** 2)) : 1); z += .04 * k * Math.exp(-((x / (.011 + .012 * u)) ** 2)); return [x, y, z];
}
const HEADS = {};
function headShape(kind) {
  if (HEADS[kind]) return HEADS[kind]; const NU = 44, p = [], ix = [], T = [0]; while (T[T.length - 1] < Math.PI - .05) { const t = T[T.length - 1], c = Math.cos(t); T.push(t + (c < .42 && c > -.78 ? .052 : .115)); } T[T.length - 1] = Math.PI;
  for (const t of T) for (let i = 0; i <= NU; i++) { const q = -Math.PI + i / NU * Math.PI * 2, a = q - .45 * Math.sin(q), v = headPoint(a, t);
    if (kind !== 'skin') { /* the hair is the same head, pushed out above the hair line */ const A = Math.abs(a), line = A < .75 ? .314 - .02 * Math.cos(a * 5) : A < 1.32 ? .33 - (A - .75) * .24 : A < 1.62 ? .19 : .19 - (A - 1.62) * .075; let s = soft01(-.012, .022, v[1] - line); if (kind === 'bald') s *= 1 - soft01(.235, .275, v[1]);
      const wave = Math.sin(a * 13 + v[1] * 30) * .0025 + Math.sin(a * 29) * .0015, top = kind === 'short' ? .017 * soft01(.28, .4, v[1]) * (1 + .5 * Math.cos(a)) : 0, out = -.013 + s * (.027 + top + wave), st = Math.sin(t); v[0] += Math.sin(a) * st * out; v[1] += Math.cos(t) * out; v[2] += Math.cos(a) * st * out; }
    p.push(...v); }
  for (let r = 0; r < T.length - 1; r++) for (let i = 0; i < NU; i++) { const a = r * (NU + 1) + i, b = a + NU + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return HEADS[kind] = g;
}
const faceZ = (x, y) => { const P = headShape('skin').attributes.position.array; let d = 9, z = 0; for (let i = 0; i < P.length; i += 3) if (P[i + 2] > 0) { const q = (P[i] - x) ** 2 + (P[i + 1] - y) ** 2; if (q < d) { d = q; z = P[i + 2]; } } return z; };
/* adds a shape and lets a function shade it point by point */
function tinted(k, geo, color, f) { const n = k.c.length; k.add(geo, color); for (let i = n; i < k.c.length; i += 3) { const [r, g, b] = f(k.p[i], k.p[i + 1], k.p[i + 2]); k.c[i] *= r; k.c[i + 1] *= g; k.c[i + 2] *= b; } }
let EYE_Z, LIP_Z, TASH_Z;
function headKit(o) {
  const k = new Kit(), s = o.skin || SKIN[0], hair = o.hair || '#15100e', dark = '#' + new THREE.Color(s).multiplyScalar(.8).getHexString(), man = !(o.saree || o.long); k.matte = true; if (!EYE_Z) { EYE_Z = faceZ(.06, .222); LIP_Z = faceZ(0, .1); TASH_Z = faceZ(.022, .124); }
  tinted(k, headShape('skin'), s, (x, y, z) => { let r = 1, g = 1, b = 1; if (z > .02) { const eye = 1 - .2 * bump(x, y, .06, .218, .034, .02), beard = man ? 1 - .13 * soft01(.135, .1, y) * soft01(.03, .1, z) : 1, m = eye * beard * (1 - .16 * bump(x, y, .013, .143, .008, .006)); r = g = b = m; g *= 1 - .05 * bump(x, y, .085, .165, .035, .03); const lip = (x / .037) ** 2 + ((y - .1) / .0145) ** 2; if (lip < 1 && z > .1) { r *= man ? .84 : .95; g *= man ? .66 : .48; b *= man ? .66 : .5; if (Math.abs(y - .1) < .004) { r *= .7; g *= .7; b *= .7; } } } return [r, g, b]; });
  for (const x of [1, -1]) {
    k.add(BALL, s, x * .15, .185, -.015, 0, x * .3, 0, .015, .044, .03); k.add(BALL, dark, x * .158, .187, -.012, 0, x * .3, 0, .009, .028, .018);
    k.add(BALL, '#d9d2c8', x * .06, .221, EYE_Z - .013, 0, x * .22, 0, .0265, .0145, .018); k.add(BALL, '#26170e', x * .0595, .2215, EYE_Z + .0035, 0, 0, 0, .0112, .0118, .0042); k.add(BALL, '#ffffff', x * .0595 + .004, .2255, EYE_Z + .0072, 0, 0, 0, .0022);
    k.add(BALL, dark, x * .06, .2325, EYE_Z - .012, .15, x * .22, 0, .0295, .0095, .0195); k.add(BALL, dark, x * .06, .2085, EYE_Z - .0135, 0, x * .22, 0, .027, .006, .0175); k.add(BALL, '#120d0a', x * .0605, .2292, EYE_Z - .0095, .1, x * .22, x * -.05, .028, man ? .0025 : .004, .0175);
    const bz = faceZ(.045, .258), be = faceZ(.085, .26); k.add(BALL, hair, x * .047, .2595, bz - .001, 0, x * .12, x * .1, .024, man ? .0068 : .0042, .006); k.add(BALL, hair, x * .08, .2605, be, 0, x * .5, x * -.2, .02, man ? .005 : .003, .0055);
  }
  if (o.moustache) { const c = o.moustache === true ? hair : o.moustache; for (const x of [1, -1]) { k.add(BALL, c, x * .019, .1245, TASH_Z + .001, 0, x * .25, x * -.12, .0235, .009, .0085); k.add(BALL, c, x * .045, .1185, TASH_Z - .008, 0, x * .5, x * -.45, .017, .006, .007); } }
  if (o.smile) { k.add(BALL, '#5a2320', 0, .099, LIP_Z - .004, 0, 0, 0, .034, .0125, .011); k.add(BALL, '#ece6da', 0, .102, LIP_Z - .001, 0, 0, 0, .029, .0065, .0095); }
  if (o.glasses) { for (const x of [-.063, .063]) k.add(TUBE, '#111111', x, .219, EYE_Z + .016, 0, 0, 0, .037, .031, .025); k.add(BOX, '#111111', 0, .226, EYE_Z + .02, 0, 0, 0, .03, .005, .005); for (const x of [1, -1]) k.add(BOX, '#111111', x * .127, .225, .075, 0, x * .32, 0, .005, .007, .18); }
  if (o.shades) { for (const x of [-.062, .062]) k.add(BALL, '#111111', x, .218, EYE_Z + .008, 0, x * 2.5, 0, .046, .032, .014); k.add(BOX, '#111111', 0, .234, EYE_Z + .018, 0, 0, 0, .06, .008, .008); for (const x of [1, -1]) k.add(BOX, '#111111', x * .13, .229, .075, 0, x * .32, 0, .006, .011, .18); }
  if (o.bottu) k.add(BALL, o.bottu, 0, .277, faceZ(0, .277), 0, 0, 0, .009, .009, .005);
  const mane = kind => tinted(k, headShape(kind), hair, (x, y, z) => { const a = Math.atan2(x, z), q = .85 + .55 * Math.pow(Math.abs(Math.sin(a * 19 + y * 9) * Math.sin(a * 7.3 + 1)), 2) + .35 * soft01(.3, .42, y); return [q, q, q]; });
  if (o.helmet) {
    const h = new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * .56); k.matte = false; k.add(h, o.helmet, 0, .2, -.02, -.4, 0, 0, .222, .25, .252); k.add(h, o.stripe || '#ffffff', 0, .2, -.02, -.4, 0, 0, .035, .2535, .2555);
    for (const x of [1, -1]) k.add(BALL, o.helmet, x * .155, .13, -.03, .2, 0, 0, .066, .15, .15); k.add(BALL, '#15161a', 0, .335, .2, .14, 0, 0, .165, .013, .1); k.add(BALL, '#15161a', 0, .05, -.1, 0, 0, 0, .16, .045, .14); k.add(TUBE, '#15161a', 0, .1, .02, .25, 0, 0, .13, .15, .06);
  } else if (o.cap) { mane('bald'); k.add(new THREE.SphereGeometry(1, 24, 12, 0, 7, 0, 1.45), o.cap, 0, .25, -.01, 0, 0, 0, .176, .186, .212); k.add(BALL, o.cap, 0, .268, .185, .12, 0, 0, .125, .012, .095); }
  else if (o.bald) mane('bald');
  else { mane(o.long ? 'long' : 'short'); if (o.long) { k.add(BALL, hair, 0, .13, -.165, 0, 0, 0, .075, .085, .05); k.add(LIMB, hair, 0, .08, -.175, .1, 0, 0, .078, .66, .07); for (let i = 0; i < 7; i++) k.add(BALL, i % 3 ? '#f6efe0' : '#e58a2b', -.09 + i * .03, .185 - Math.abs(i - 3) * .012, -.215 + Math.abs(i - 3) * .008, 0, 0, 0, .019); } }
  return k;
}
/* one smooth body whose elbows, knees and shoulders bend. ring = [x, y, z, half width, half depth, colour, joint a, joint b, share of b] */
class Skin {
  constructor() { this.p = []; this.c = []; this.i = []; this.w = []; this.x = []; }
  tube(rings, n = 14, fold = .012) {
    let last = -1; rings.forEach(([x, y, z, a, b, color, j0, j1 = j0, t = 0], r) => { const put = q => { const s = this.p.length / 3, k = col(q), Y = (k.r * .3 + k.g * .59 + k.b * .11) * .22; for (let i = 0; i < n; i++) { const f = i / n * Math.PI * 2, v = Math.sin(f * 3 + y * 47) * Math.sin(y * 71 + f), e = 1 + v * fold; this.p.push(x + Math.cos(f) * a * e, y, z + Math.sin(f) * b * e); const h = 1 + v * fold * 9; this.c.push((k.r * .78 + Y) * h, (k.g * .78 + Y) * h, (k.b * .78 + Y) * h); this.i.push(j0, j1, 0, 0); this.w.push(1 - t, t, 0, 0); } return s; };
      if (last >= 0) { const from = rings[r - 1][5] !== color ? put(color) : -1; if (from >= 0) { /* cloth ends here: start the new colour on the same ring as the old one */ const o = rings[r - 1]; for (let i = 0; i < n; i++) { const f = i / n * Math.PI * 2; this.p[(from + i) * 3] = o[0] + Math.cos(f) * Math.min(o[3], a * 1.02); this.p[(from + i) * 3 + 1] = o[1] + .004; this.p[(from + i) * 3 + 2] = o[2] + Math.sin(f) * Math.min(o[4], b * 1.02); } last = from; } const s = put(color); for (let i = 0; i < n; i++) { const q = (i + 1) % n; if (rings[0][1] > rings[rings.length - 1][1]) this.x.push(last + i, last + q, s + i, last + q, s + q, s + i); else this.x.push(last + i, s + i, last + q, last + q, s + i, s + q); } last = s; } else last = put(color); });
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.i, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.w, 4)); g.setIndex(this.x); g.computeVertexNormals(); return g; }
}
/* o: shirt, pants, veshti, saree, skin ... returns a group with moving parts */
function makePerson(o = {}) {
  const g = new THREE.Group(), skin = o.skin || SKIN[0], shirt = o.shirt || '#d8432f', pants = o.pants || '#2b3348', J = {}, tone = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
  const joint = (name, parent, x, y, z) => { const j = new THREE.Bone(); j.position.set(x, y, z); parent.add(j); J[name] = j; return j; }, put = (parent, k, m) => parent.add(k.mesh(m || MAT.body));
  const fat = o.fat || 1, belly = Math.max(0, fat - 1), top = o.saree ? (o.blouse || '#7a1240') : shirt, skirt = o.saree || o.veshti, hips = joint('hips', g, 0, .86, 0), head = joint('head', hips, 0, .592, .006); head.scale.set(HEAD * 1.12, HEAD * 1.02, HEAD * 1.07); put(head, headKit(o));
  const bones = [hips]; for (const s of [1, -1]) { const n = s > 0 ? 'L' : 'R', a = joint('arm' + n, hips, s * .19, .458, -.005); bones.push(a, joint('fore' + n, a, s * .012, -.265, 0)); } if (!skirt) for (const s of [1, -1]) { const n = s > 0 ? 'L' : 'R', a = joint('leg' + n, hips, s * .092, 0, 0); bones.push(a, joint('shin' + n, a, 0, -.41, 0)); }
  const S = new Skin(), wst = o.saree ? skin : top, W = (y, a, b, f = 0, c = top) => [0, y, f + belly * .14 * Math.max(0, 1 - Math.abs(y - .15) / .24), a + belly * .13 * Math.max(0, 1 - Math.abs(y - .14) / .28), b + belly * .2 * Math.max(0, 1 - Math.abs(y - .15) / .26), c, 0];
  const low = o.saree || top; S.tube([...(o.saree ? [W(-.078, .15, .1, 0, low), W(0, .152, .1, 0, low), W(.07, .15, .1, 0, low)] : [W(-.078, .172, .118), W(-.07, .184, .13), W(0, .177, .123)]), W(.08, .152, .104, .002, wst), W(.16, .15, .102, .004, wst), W(.25, .163, .108, .006), W(.33, .177, .114, .008), W(.4, .186, .112, .004), W(.45, .182, .1), W(.49, .158, .086, -.006), W(.52, .108, .07, -.008), W(.54, .066, .058, -.004), [0, .545, -.002, .05, .05, skin, 0], [0, .6, .004, .046, .049, skin, 0], [0, .67, .014, .05, .054, skin, 0]], 22, .014);
  for (const s of [1, -1]) {
    const A = s > 0 ? 1 : 3, F = A + 1, X = s * .19, lower = o.sleeve ? top : skin; /* arm: shoulder, elbow, wrist, hand */
    S.tube([[s * .12, .462, -.005, .018, .045, top, 0], [s * .145, .466, -.005, .038, .058, top, 0, A, .1], [X - s * .012, .45, -.005, .05, .061, top, 0, A, .5], [X - s * .002, .42, -.004, .053, .06, top, 0, A, .85], [X + s * .006, .37, 0, .053, .057, top, A], [X + s * .008, .3, 0, .052, .056, top, A], [X + s * .01, .268, 0, .056, .06, top, A], [X + s * .01, .262, 0, .04, .043, lower, A], [X + s * .012, .235, 0, .038, .041, lower, A, F, .2], [X + s * .012, .205, 0, .037, .04, lower, A, F, .5], [X + s * .012, .175, 0, .039, .041, lower, A, F, .8], [X + s * .012, .13, 0, .039, .041, lower, F], [X + s * .012, .06, .002, .032, .034, lower, F], [X + s * .012, -.005, .004, .022, .026, lower, F], [X + s * .012, -.03, .006, .018, .032, skin, F], [X + s * .011, -.065, .009, .0165, .039, skin, F], [X + s * .009, -.1, .011, .0145, .037, skin, F], [X + s * .007, -.118, .012, .009, .032, skin, F], [X + s * .006, -.124, .012, .002, .02, skin, F]], 12, .01);
    if (skirt) continue; const L = s > 0 ? 5 : 7, K = L + 1, x = s * .092; /* leg: hip, knee, ankle */
    S.tube([[x * .8, .05, 0, .055, .08, pants, 0], [x * .9, .0, 0, .07, .094, pants, 0, L, .35], [x * .97, -.05, 0, .08, .1, pants, 0, L, .75], [x, -.13, 0, .081, .094, pants, L], [x, -.25, .002, .07, .08, pants, L], [x, -.35, .003, .062, .07, pants, L, K, .15], [x, -.41, .003, .06, .068, pants, L, K, .5], [x, -.47, 0, .058, .066, pants, L, K, .85], [x, -.56, -.006, .057, .066, pants, K], [x, -.68, -.004, .053, .06, pants, K], [x, -.79, 0, .053, .06, pants, K], [x, -.815, 0, .05, .057, pants, K]], 14, .014);
    const f = new Kit(); f.add(loft([[-.075, .025, .012, .075, 2.5], [-.05, .037, .006, .1, 2.6], [.02, .041, .004, .09, 2.6], [.09, .046, .003, .062, 2.8], [.15, .04, .003, .046, 2.8], [.185, .018, .006, .03, 2.4]], 14), o.shoe || '#3b2c22', 0, -.45, 0); f.add(BOX, '#17110d', 0, -.447, .05, 0, 0, 0, .08, .014, .22); put(J['shin' + (s > 0 ? 'L' : 'R')], f);
  }
  /* cloth details that move with the body */
  const t = new Kit(), z = y => .11 + belly * .28 * Math.max(0, 1 - Math.abs(y - .15) / .26); t.matte = true;
  if (!o.saree) { for (const s of [1, -1]) t.add(BOX, tone(top, .92), s * .038, .528, .054, .85, s * .55, s * -.5, .075, .008, .045); for (let i = 0; i < 6; i++) { const y = .02 + i * .085; t.add(BALL, '#ddd5c4', 0, y, z(y) + .0035, 0, 0, 0, .0058, .0058, .003); }
    if (!o.veshti) { t.add(CYL, '#241810', 0, -.062, 0, 0, 0, 0, .19 + belly * .06, .026, .1365 + belly * .1); t.add(BOX, '#b9bec4', 0, -.062, .138 + belly * .1, 0, 0, 0, .034, .024, .006); } }
  if (o.sparkle) for (let i = 0; i < 170; i++) { const a = i * 2.399, y = -.02 + (i % 23) * .02, r = y > .28 ? [.179, .114] : [.156, .108]; t.add(BALL, i % 2 ? '#fff3c4' : '#e8c878', Math.sin(a) * r[0], y, Math.cos(a) * r[1] + .004, 0, 0, 0, .0034); }
  if (o.saree) { const D = new Skin(); D.tube([[-.1, .02, .015, .075, .115, o.saree, 0], [-.04, .16, .018, .07, .105, o.saree, 0], [.03, .3, .02, .07, .108, o.saree, 0], [.095, .43, .008, .06, .1, o.saree, 0], [.12, .487, -.01, .05, .085, o.saree, 0], [.125, .505, -.02, .02, .04, o.saree, 0]], 14, .05); t.p.push(...D.geo().toNonIndexed().attributes.position.array); const q = D.geo().toNonIndexed(); t.n.push(...q.attributes.normal.array); t.c.push(...q.attributes.color.array); for (let i = 0; i < q.attributes.position.count; i++) t.g.push(...MATTE);
    t.add(BOX, o.saree, .115, .12, -.13, .05, .1, .06, .15, .72, .012); t.add(BOX, '#a88343', .125, -.215, -.148, .05, .1, .06, .15, .045, .014); for (let i = 0; i < 11; i++) t.add(BALL, '#cfa548', Math.sin(i * .3 - 1.5) * .062, .497 - Math.cos(i * .3 - 1.5) * .06, .088, 0, 0, 0, .007); }
  if (skirt) { const D = new Skin(), c = skirt, b = belly; D.tube([[0, .06, .004, .158 + b * .13, .11 + b * .18, c, 0], [0, -.03, .004, .172 + b * .1, .124 + b * .16, c, 0], [0, -.15, .002, .18 + b * .06, .135 + b * .08, c, 0], [0, -.35, 0, .178, .138, c, 0], [0, -.55, 0, .186, .15, c, 0], [0, -.73, 0, .2, .168, c, 0], [0, -.755, 0, .203, .17, o.border || '#a88343', 0], [0, -.79, 0, .206, .172, o.border || '#a88343', 0]], 26, .045); const q = D.geo().toNonIndexed(); t.p.push(...q.attributes.position.array); t.n.push(...q.attributes.normal.array); t.c.push(...q.attributes.color.array); for (let i = 0; i < q.attributes.position.count; i++) t.g.push(...MATTE);
    for (let i = 0; i < 6; i++) t.add(BOX, tone(c, .93), -.035 + i * .012, -.37, .137 + i * .003 + b * .05, -.05, 0, 0, .009, .72, .012); for (const s of [1, -1]) { t.add(BALL, skin, s * .085, -.83, .075, 0, 0, 0, .036, .026, .09); t.add(BOX, '#3a2517', s * .085, -.852, .07, 0, 0, 0, .075, .012, .2); } }
  if (o.bag) { t.add(BOX, o.bag, .205, -.02, .05, 0, .15, 0, .07, .17, .2); for (const q of [.118, -.112]) t.add(BOX, '#1b1b22', .02, .25, q, 0, 0, -.62, .02, .56, .006); }
  if (o.towel) { t.add(BOX, o.towel, .115, .5, -.005, 0, 0, -.42, .085, .014, .17); t.add(BOX, o.towel, .13, .31, .115 + belly * .1, -.03, .1, 0, .08, .4, .01); t.add(BOX, o.towel, .13, .36, -.115, .04, 0, 0, .08, .3, .01); }
  put(hips, t); g.updateMatrixWorld(true); const hand = s => { const w = new Kit(); w.matte = true; [[.027, .056], [.0095, .065], [-.008, .061], [-.0245, .048]].forEach(([z, l], i) => w.add(LIMB, skin, s * -.004, -.308 - (i === 1 ? .003 : 0), .012 + z, 0, 0, s * -.2, .0165, l, .0165)); w.add(LIMB, skin, s * -.004, -.262, .036, -.62, 0, s * -.12, .018, .056, .019); return w; }, wrist = hand(1); wrist.add(TUBE, '#a88343', 0, -.205, .004, Math.PI / 2, 0, 0, .024, .028, .03); put(J.foreL, wrist); { const w2 = hand(-1); if (o.saree) for (let i = 0; i < 4; i++) w2.add(TUBE, i % 2 ? '#a83a45' : '#b9973f', 0, -.17 - i * .01, .004, Math.PI / 2, 0, 0, .029, .031, .025); put(J.foreR, w2); }
  /* the skin is modelled around the hips, so bind it from there */
  const G = S.geo(), mesh = new THREE.SkinnedMesh(G, MAT.bend); mesh.castShadow = true; mesh.frustumCulled = false; hips.add(mesh); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones), mesh.matrixWorld); g.J = J; g.scale.setScalar(o.size || 1); return g;
}
const pose = (p, name, x = 0, y = 0, z = 0) => { const j = p.J[name]; if (j) j.rotation.set(x, y, z); };
function poseRide(p, driver) {
  p.J.hips.rotation.x = driver ? .22 : .06;
  for (const s of ['L', 'R']) { const k = s === 'L' ? 1 : -1;
    pose(p, 'leg' + s, driver ? -1.18 : -1.12, 0, k * (driver ? .3 : .42)); pose(p, 'shin' + s, driver ? 1.42 : 1.5, 0, -k * .16);
    if (driver) { pose(p, 'arm' + s, -.98, 0, k * .22); pose(p, 'fore' + s, -.52, 0, -k * .1); } else { pose(p, 'arm' + s, -.85, 0, -k * .08); pose(p, 'fore' + s, -.55, 0, -k * .3); }
  }
  p.J.head.rotation.x = driver ? -.18 : -.04;
}
/* t = time, style changes the steps */
function dance(p, t, style = 0) {
  const b = t * 7.5, s = Math.sin(b), c = Math.cos(b), J = p.J, up = Math.abs(s);
  J.hips.position.y = .86 - up * .05; J.hips.rotation.set(0, 0, 0);
  if (style === 0) { J.hips.rotation.z = s * .16; pose(p, 'armL', -2.7 + c * .3, 0, .3 + s * .3); pose(p, 'armR', -2.7 - c * .3, 0, -.3 + s * .3); pose(p, 'foreL', -.3); pose(p, 'foreR', -.3); }
  else if (style === 1) { J.hips.rotation.y = s * .45; pose(p, 'armL', -1.4, .3, .5 + s * .5); pose(p, 'armR', -1.4, -.3, -.5 + s * .5); pose(p, 'foreL', -1.5 + c * .3); pose(p, 'foreR', -1.5 - c * .3); }
  else if (style === 2) { J.hips.rotation.z = s * .1; const h = Math.floor(t * 1.9) % 2; pose(p, 'armL', h ? -2.9 : -.2, 0, h ? .2 : .9); pose(p, 'armR', h ? -.2 : -2.9, 0, h ? -.9 : -.2); pose(p, 'foreL', h ? 0 : -1.3); pose(p, 'foreR', h ? -1.3 : 0); }
  else { J.hips.rotation.x = .12 + up * .12; pose(p, 'armL', -1.1 - s * .7, 0, .2); pose(p, 'armR', -1.1 + s * .7, 0, -.2); pose(p, 'foreL', -1.2); pose(p, 'foreR', -1.2); }
  pose(p, 'legL', -Math.max(0, s) * .6, 0, .1); pose(p, 'shinL', Math.max(0, s) * .9); pose(p, 'legR', -Math.max(0, -s) * .6, 0, -.1); pose(p, 'shinR', Math.max(0, -s) * .9);
  J.head.rotation.set(up * .16, s * .3, s * .12);
}
function wave(p, t) { pose(p, 'armR', -2.7, 0, -.35 + Math.sin(t * 8) * .3); pose(p, 'foreR', -.35); pose(p, 'armL', -.1, 0, .14); p.J.hips.rotation.y = Math.sin(t * 2) * .06; }

const PEOPLE = {
  rider: { skin: SKIN[1], shirt: '#3f6f7a', pants: '#2b3040', helmet: '#a3221c', stripe: '#ffffff', moustache: true },
  friend: { skin: SKIN[0], shirt: '#ff3d8b', sparkle: true, pants: '#c9bda3', helmet: '#d9a21b', stripe: '#1a1a22', smile: true },
  Shop: { skin: SKIN[2], shirt: '#f7f3e8', veshti: '#ffffff', border: '#1b7f4d', moustache: true, fat: 1.35, bald: true, towel: '#d8432f' },
  Office: { skin: SKIN[1], shirt: '#a9c7e8', pants: '#20242e', glasses: true, shoe: '#17120f' },
  "Bride's": { skin: SKIN[3], saree: '#b3123f', blouse: '#1c7a4c', long: true, bottu: '#d11', fat: 1.1 },
  Birthday: { skin: SKIN[3], shirt: '#4c8a63', pants: '#38507f', size: .68, cap: '#ffc21c', smile: true },
  Cricket: { skin: SKIN[2], shirt: '#ffffff', pants: '#ffffff', cap: '#1b3f8f', moustache: true },
  Grandfather: { skin: SKIN[3], shirt: '#efe6cf', veshti: '#fdfbf4', border: '#7a3b1a', hair: '#e9e6e0', moustache: '#e9e6e0', bald: true, glasses: true },
  Hostel: { skin: SKIN[0], shirt: '#54407f', pants: '#444a58', smile: true },
  Nervous: { skin: SKIN[1], shirt: '#fff3cf', veshti: '#fff8e4', border: '#d4a017', moustache: true, towel: '#d4a017' },
  uncle: { skin: SKIN[2], shirt: '#e9ddc3', veshti: '#ffffff', border: '#123c8c', bald: true, moustache: '#8b8680', hair: '#8b8680', fat: 1.4, glasses: true },
  conductor: { skin: SKIN[1], shirt: '#b48a4e', pants: '#6b4a24', moustache: true, bag: '#4a2f1a' },
  auto: { skin: SKIN[2], shirt: '#c79a3a', pants: '#3a3a40', moustache: true, cap: '#3a3a40' },
  dad: { skin: SKIN[1], shirt: '#8fb7d9', pants: '#4a4238', moustache: '#4b4643', hair: '#4b4643', glasses: true, fat: 1.2 },
  dude: { skin: SKIN[0], shirt: '#b5442a', pants: '#1d2433', shades: true },
  lady: { skin: SKIN[3], saree: '#7a2fb5', blouse: '#ffc21c', long: true, bottu: '#d11' },
  police: { skin: SKIN[1], shirt: '#c2a26a', pants: '#a5854f', cap: '#8a2a20', moustache: true, shoe: '#5a2f1a' }
};

/* ---------- the bike ---------- */
function makeBike(paint = '#c81e2d', flash = '#ffd23c') {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.body = body;
  const k = new Kit(), red = paint, chrome = '#d6d9de', black = '#17181c', eng = '#8d9298';
  k.add(profile([[-.62, .72], [-.45, .86], [-.05, .9], [.02, .82], [-.1, .74], [-.45, .7]], .3, .05), black);           // seat
  k.add(loft([[-.06, .085, .8, .92, 3], [.02, .115, .77, .97, 3], [.16, .15, .75, 1.04, 2.8], [.32, .165, .77, 1.08, 2.6], [.46, .15, .82, 1.07, 2.6], [.55, .1, .88, 1.02, 2.4]]), red); for (const s of [1, -1]) k.add(loft([[.06, .006, .87, .91, 2], [.2, .012, .87, .95, 2], [.42, .012, .9, .98, 2], [.5, .004, .93, .96, 2]]), flash, s * .152, 0, 0, 0, s * .1, 0);
  k.add(CYL, chrome, 0, 1.085, .34, .1, 0, 0, .045, .03, .045);
  k.add(loft([[-.98, .05, .74, .8, 3], [-.9, .085, .68, .82, 3], [-.68, .115, .6, .82, 3], [-.4, .12, .56, .78, 3], [-.24, .09, .58, .72, 3]]), red); for (const s of [1, -1]) { k.add(TUBE, chrome, s * .1, .82, -.78, 0, Math.PI / 2, 0, .1, .045, .05); k.add(BALL, '#e08a1e', s * .15, .72, -.92, 0, 0, 0, .034, .026, .026); }                          // tail
  k.add(BALL, '#c22016', 0, .745, -.975, 0, 0, 0, .075, .036, .03);
  k.add(BOX, black, 0, .62, -1.0, -.5, 0, 0, .1, .2, .03); k.add(BOX, '#e9e8e2', 0, .55, -1.075, .18, 0, 0, .23, .11, .012); for (let i = 0; i < 7; i++) k.add(BOX, '#26272b', -.075 + i * .025, .55 + (i % 2) * .002, -1.083, .18, 0, 0, .013, .045, .008);                                                         // number plate
  k.add(BOX, eng, 0, .5, .1, 0, 0, 0, .24, .26, .32); for (let i = 0; i < 5; i++) k.add(BOX, '#b9bec4', 0, .6 + i * .042, .16, .15, 0, 0, .27, .018, .25);
  k.add(CYL, chrome, .14, .44, .02, 0, 0, Math.PI / 2, .13, .06, .13); k.add(CYL, chrome, -.14, .44, .02, 0, 0, Math.PI / 2, .13, .06, .13);
  k.add(CYL, chrome, -.17, .37, -.45, Math.PI / 2 - .06, 0, 0, .055, .95, .055); k.add(CYL, chrome, -.16, .47, .27, .6, 0, 0, .028, .32, .028);       // silencer
  for (const x of [.09, -.09]) { k.add(CYL, black, x, .62, -.3, .9, 0, 0, .02, .7, .02); k.add(CYL, black, x, .47, -.42, 1.47, 0, 0, .022, .6, .022); k.add(CYL, chrome, x * 1.35, .6, -.62, -.25, 0, 0, .036, .34, .036); }
  k.add(BOX, black, .22, .36, .1, 0, 0, 0, .16, .03, .06); k.add(BOX, black, -.22, .36, .1, 0, 0, 0, .16, .03, .06); k.add(BOX, black, .2, .42, -.33, 0, 0, 0, .14, .03, .06); k.add(BOX, black, -.2, .42, -.33, 0, 0, 0, .14, .03, .06);
  k.add(new THREE.TorusGeometry(.38, .05, 6, 14, 2.2), red, 0, .35, -.7, 0, Math.PI / 2, .0);
  /* rear shock springs, chain case, grab rail, crash guard, stand, indicators and side panels */
  for (const x of [.15, -.15]) { k.add(CYL, chrome, x, .58, -.64, -.28, 0, 0, .016, .44, .016); for (let i = 0; i < 9; i++) k.add(TUBE, i < 5 ? '#c9ccd2' : black, x, .43 + i * .034, -.597 - i * .0097, Math.PI / 2 - .28, 0, 0, .034, .034, .06); }
  k.add(loft([[-.74, .018, .31, .4, 3], [-.45, .022, .32, .45, 3], [-.12, .02, .34, .48, 3]]), black, .15, 0, 0);
  for (const s of [1, -1]) { k.add(CYL, chrome, s * .14, .92, -.62, Math.PI / 2 - .06, 0, 0, .014, .44, .014); k.add(CYL, chrome, s * .13, .86, -.82, -.5, 0, s * .1, .012, .14, .012);
    k.add(CYL, black, s * .17, .5, .36, .5, 0, 0, .014, .34, .014); k.add(CYL, black, s * .14, .36, .42, 0, 0, Math.PI / 2, .014, .1, .014); k.add(CYL, black, s * .16, .72, -.9, 0, 0, Math.PI / 2, .012, .16, .012); k.add(BALL, '#e08a1e', s * .25, .72, -.9, 0, 0, 0, .038, .028, .05);
    k.add(loft([[-.46, .008, .6, .76, 3], [-.34, .03, .55, .8, 3], [-.14, .032, .54, .78, 3], [-.04, .008, .6, .7, 3]]), red, s * .125, 0, 0); k.add(BOX, '#f4f1ea', s * .16, .69, -.26, .12, 0, 0, .004, .022, .24); k.add(BOX, flash, s * .161, .655, -.25, .12, 0, 0, .004, .012, .22); }
  k.add(BOX, black, -.17, .24, -.12, .35, 0, .3, .03, .34, .03); k.add(CYL, black, 0, .98, .5, 0, 0, Math.PI / 2, .035, .2, .035);
  body.add(k.mesh());
  const fork = new THREE.Group(); fork.position.set(0, .98, .56); body.add(fork); g.fork = fork;
  const f = new Kit();
  for (const x of [.085, -.085]) f.add(CYL, chrome, x, -.32, .13, -.36, 0, 0, .026, .74, .026);
  f.add(CYL, black, 0, .1, -.05, 0, 0, Math.PI / 2, .018, .34, .018);
  for (const s of [1, -1]) { f.add(CYL, black, s * .27, .12, -.12, 0, s * .5, Math.PI / 2, .018, .26, .018); f.add(CYL, '#2a2a30', s * .37, .12, -.19, 0, s * .5, Math.PI / 2, .028, .13, .028);
    f.add(CYL, chrome, s * .24, .27, -.09, 0, 0, s * -.3, .008, .28, .008); f.add(BALL, chrome, s * .29, .41, -.09, 0, 0, 0, .08, .055, .02); f.add(BALL, '#ff9a1a', s * .17, -.02, .1, 0, 0, 0, .035); }
  f.add(BALL, black, 0, 0, .1, 0, 0, 0, .125, .125, .13); f.add(BALL, chrome, 0, 0, .14, 0, 0, 0, .118, .118, .1); f.add(BALL, '#fff8dc', 0, 0, .175, 0, 0, 0, .1, .1, .075);
  f.add(new THREE.TorusGeometry(.38, .045, 6, 14, 1.7), red, 0, -.63, .24, 0, Math.PI / 2, .75);
  f.add(CYL, black, 0, .17, .02, -.5, 0, 0, .075, .07, .075); f.add(CYL, '#eef2f4', 0, .208, 0, -.5, 0, 0, .058, .008, .058); f.add(BOX, '#c22016', .01, .214, -.006, -.5, .7, 0, .005, .004, .05);
  for (const x of [.085, -.085]) { f.add(CYL, black, x, -.47, .185, -.36, 0, 0, .037, .3, .037); f.add(CYL, chrome, x, -.04, .03, -.36, 0, 0, .034, .2, .034); } f.add(BOX, '#e9e8e2', 0, -.12, .23, -.1, 0, 0, .2, .085, .012); f.add(BOX, black, .1, -.6, .2, -.36, 0, 0, .03, .09, .06);
  /* lemon and chilli for luck */
  f.add(BALL, '#e6e022', 0, -.17, .2, 0, 0, 0, .03, .035, .03); f.add(CONE, '#2f9a35', .012, -.24, .2, Math.PI, 0, .2, .012, .09, .012); f.add(CONE, '#2f9a35', -.012, -.24, .2, Math.PI, 0, -.2, .012, .09, .012);
  fork.add(f.mesh());
  const wheel = () => { const w = new Kit(), alloy = '#b9bec4'; w.add(new THREE.TorusGeometry(.295, .06, 14, 44), '#15151a', 0, 0, 0, 0, Math.PI / 2, 0); w.add(new THREE.TorusGeometry(.298, .052, 6, 44), '#101012', 0, 0, 0, 0, Math.PI / 2, 0, 1.07, 1.07, .8); for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; w.add(BOX, '#2a2a30', 0, Math.cos(a) * .353, Math.sin(a) * .353, a, 0, 0, .085, .012, .016); }
    for (const x of [.028, -.028]) w.add(new THREE.TorusGeometry(.232, .013, 6, 44), chrome, x, 0, 0, 0, Math.PI / 2, 0); w.add(new THREE.CylinderGeometry(.233, .233, .05, 44, 1, true), alloy, 0, 0, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, x = i % 2 ? .03 : -.03; w.add(CYL, chrome, x / 2, Math.cos(a) * .118, Math.sin(a) * .118, a, 0, 0, .0038, .232, .0038); }
    w.add(CYL, eng, 0, 0, 0, 0, 0, Math.PI / 2, .048, .13, .048); w.add(CYL, chrome, 0, 0, 0, 0, 0, Math.PI / 2, .018, .2, .018); w.add(new THREE.TorusGeometry(.12, .024, 4, 30), '#8d9298', .052, 0, 0, 0, Math.PI / 2, 0, 1, 1, .25); for (let i = 0; i < 5; i++) w.add(BOX, '#8d9298', .05, 0, 0, i * Math.PI / 5, 0, 0, .008, .23, .02); return w.mesh(); };
  g.w1 = wheel(); g.w1.position.set(0, -.63, .25); fork.add(g.w1); g.w2 = wheel(); g.w2.position.set(0, .35, -.7); body.add(g.w2);
  return g;
}

/* ---------- traffic ---------- */
const wheels = (k, r, w, zs, x) => zs.forEach(z => [x, -x].forEach(s => { k.add(CYL, '#17171b', s, r, z, 0, 0, Math.PI / 2, r, w, r); k.add(CYL, '#777c84', s * 1.015, r, z, 0, 0, Math.PI / 2, r * .62, w, r * .62); k.add(CYL, '#b9bcc2', s * 1.02, r, z, 0, 0, Math.PI / 2, r * .22, w, r * .22); for (let i = 0; i < 5; i++) k.add(BOX, '#b9bcc2', s * 1.02 + Math.sign(s) * w * .47, r, z, i * 1.257, 0, 0, .02, r * 1.1, r * .14); }));
const seat = (k, o, x, y, z, s = 1) => { const m = k.matte, c = o.shirt || '#ddd', sk = o.skin || SKIN[0]; k.matte = true; k.add(TORSO, c, x, y + .02 * s, z, 0, 0, 0, s, s, .7 * s); for (const q of [1, -1]) k.add(BALL, c, x + q * .17 * s, y + .45 * s, z, 0, 0, 0, .062 * s, .07 * s, .07 * s); k.add(CYL, sk, x, y + .6 * s, z, 0, 0, 0, .05 * s, .12 * s, .055 * s); k.add(BALL, sk, x, y + .755 * s, z + .008, 0, 0, 0, .1 * s, .135 * s, .12 * s); if (o.hel) { k.matte = false; k.add(BALL, o.hel, x, y + .79 * s, z - .012, 0, 0, 0, .142 * s, .15 * s, .165 * s); k.add(BALL, '#18242e', x, y + .77 * s, z + .07, 0, 0, 0, .115 * s, .06 * s, .095 * s); } else k.add(BALL, o.hair || '#15100e', x, y + .795 * s, z - .022, 0, 0, 0, .107 * s, .115 * s, .122 * s); k.matte = m; };
/* a town scooter: rounded back, front shield, flat floor */
function scooterBody(k, c) {
  k.add(loft([[-.95, .05, .66, .74, 3], [-.86, .13, .54, .8, 3], [-.6, .185, .4, .82, 3], [-.3, .18, .38, .8, 3], [-.12, .13, .34, .7, 3]], 18), c); k.add(loft([[-.84, .09, .82, .88, 3], [-.6, .14, .8, .9, 3], [-.2, .13, .79, .87, 3], [-.06, .08, .78, .83, 3]], 16), '#17181c');
  k.add(loft([[-.2, .17, .3, .37, 5], [.36, .17, .29, .35, 5]], 16), '#2a2c30'); const f = loft([[-.42, .13, -.05, .03, 3], [-.2, .2, -.05, .04, 3], [.12, .21, -.05, .05, 3], [.34, .15, -.05, .05, 3], [.42, .08, -.04, .03, 3]], 18); k.add(f, c, 0, .68, .5, -1.38, 0, 0); k.add(BALL, c, 0, 1.08, .43, 0, 0, 0, .13, .08, .1); k.add(BALL, c, 0, .47, .7, .15, 0, 0, .085, .07, .2);
  k.add(CYL, '#17181c', 0, 1.11, .38, 0, 0, Math.PI / 2, .016, .66, .016); for (const s of [1, -1]) { k.add(CYL, '#17171b', s * .3, 1.11, .37, 0, 0, Math.PI / 2, .024, .11, .024); k.add(CYL, '#c9ccd2', s * .22, 1.2, .4, 0, 0, s * -.35, .006, .2, .006); k.add(BALL, '#c9ccd2', s * .26, 1.3, .4, 0, 0, 0, .06, .042, .014); k.add(CYL, '#8d9298', s * .07, .4, .67, -.3, 0, 0, .018, .42, .018); }
  k.add(BALL, '#fff6d0', 0, 1.08, .52, 0, 0, 0, .075, .055, .03); k.add(BALL, '#c22016', 0, .72, -.93, 0, 0, 0, .09, .035, .03); k.add(BOX, '#e9e8e2', 0, .54, -.95, .15, 0, 0, .2, .1, .012); k.add(CYL, '#8d9298', -.17, .3, -.5, Math.PI / 2 - .1, 0, 0, .04, .5, .04);
  for (const z of [.72, -.6]) { k.add(TUBE, '#17171b', 0, .235, z, 0, Math.PI / 2, 0, .185, .185, .38); k.add(CYL, '#777c84', 0, .235, z, 0, 0, Math.PI / 2, .15, .05, .15); }
}
const VEH = {
  /* a low-floor city bus: purple roof and skirt, sky-blue waist, orange line, white sweep, dark glass. Our own drawing, no company name */
  bus(paint) {
    const k = new Kit(), purple = paint || '#8a63d2', blue = paint || '#63cfe6', white = '#f4f3ee', orange = '#f59a1c', black = '#121317', glass = '#2f4656', silver = '#c9ccd2';
    k.add(profile([[-4.75, .36], [-4.75, 1.02], [4.78, 1.02], [4.8, .36]], 2.5, .07), purple);
    k.add(profile([[-4.75, 1.02], [-4.75, 1.62], [4.78, 1.62], [4.8, 1.02]], 2.49, .04), blue);
    k.add(profile([[-4.72, 1.62], [-4.72, 2.8], [4.66, 2.8], [4.76, 1.62]], 2.42, .05), glass);
    k.add(profile([[-4.75, 2.8], [-4.6, 3.1], [-4.3, 3.16], [4.25, 3.16], [4.66, 2.98], [4.74, 2.8]], 2.5, .09), purple);
    k.add(BOX, silver, 0, 3.2, -.6, 0, 0, 0, 1.7, .1, 4.6);
    for (const s of [1, -1]) { const x = s * 1.25;
      k.add(BOX, orange, x, 1.62, 0, 0, 0, 0, .03, .07, 9.5); k.add(BOX, black, x, 2.79, 0, 0, 0, 0, .03, .06, 9.45); k.add(BOX, black, x, 2.45, -.6, 0, 0, 0, .025, .05, 7.9);
      for (let i = 0; i < 8; i++) k.add(BOX, black, x, 2.2, -4.6 + i * 1.13, 0, 0, 0, .035, 1.16, .1); for (const y of [1.84, 2.0]) k.add(BOX, silver, x * 1.008, y, -2.2, 0, 0, 0, .012, .022, 4.6);
      k.add(BOX, white, x, .98, .3, 0, 0, 0, .025, .1, 7.9); k.add(BOX, white, x, 1.2, -4.15, .42, 0, 0, .025, .12, 1.1); k.add(BOX, white, x, 1.04, 4.55, -.2, 0, 0, .025, .1, .7);
      for (const z of [-3, 3]) { k.add(CYL, black, s * 1.255, .5, z, 0, 0, Math.PI / 2, .65, .04, .65); }
    }
    /* light on the glass */
    for (const s of [1, -1]) for (let i = 0; i < 7; i++) k.add(BOX, '#5d7b8e', s * 1.232, 2.6, -4.05 + i * 1.13, 0, 0, 0, .006, .2, .96);
    k.add(BOX, '#5d7b8e', .5, 2.3, 4.828, -.035, 0, -.6, .12, .8, .006); k.add(BOX, '#5d7b8e', .78, 2.3, 4.828, -.035, 0, -.6, .05, .8, .006);
    /* doors on the kerb side */
    for (const z of [3.9, -.2]) { k.add(BOX, black, 1.262, 1.6, z, 0, 0, 0, .03, 2.34, 1.1); for (const q of [-.27, .27]) { k.add(BOX, glass, 1.28, 2.05, z + q, 0, 0, 0, .012, 1.2, .46); k.add(BOX, glass, 1.28, .92, z + q, 0, 0, 0, .012, .8, .46); } for (const q of [-.55, 0, .55]) k.add(BOX, purple, 1.285, 1.6, z + q, 0, 0, 0, .014, 2.34, .05); k.add(BOX, silver, 1.295, 1.6, z + .08, 0, 0, 0, .02, .6, .03); }
    /* front: one big windscreen, slim lamps, bumper */
    k.add(BOX, black, 0, 2.22, 4.79, -.035, 0, 0, 2.38, 1.56, .04); k.add(BOX, glass, 0, 2.08, 4.815, -.035, 0, 0, 2.22, 1.16, .02); k.add(BOX, black, 0, 2.93, 4.8, -.09, 0, 0, 2.26, .34, .03);
    for (const s of [.45, -.55]) k.add(BOX, black, s, 1.72, 4.86, 0, 0, s > 0 ? .5 : .62, .85, .022, .02);
    k.add(BOX, black, 0, 1.46, 4.845, 0, 0, 0, 2.36, .24, .03); k.add(BOX, blue, 0, 1.12, 4.84, 0, 0, 0, 2.3, .42, .04); k.add(BOX, white, 0, .9, 4.855, 0, 0, 0, 2.42, .05, .03); k.add(BOX, purple, 0, .6, 4.84, 0, 0, 0, 2.46, .48, .08);
    for (const s of [.88, -.88]) { k.add(BOX, black, s, .83, 4.87, 0, 0, 0, .56, .2, .05); for (let i = 0; i < 3; i++) k.add(BALL, i === 2 ? '#e08a1e' : '#fff6d0', s + (i - 1) * .16, .83, 4.895, 0, 0, 0, .058, .058, .02); k.add(BALL, silver, s * 1.05, .52, 4.87, 0, 0, 0, .06, .06, .03); }
    k.add(BOX, black, 0, .42, 4.87, 0, 0, 0, 1.4, .1, .05);
    for (const s of [1, -1]) { k.add(CYL, black, s * 1.42, 2.86, 4.92, .3, 0, s * -1.25, .028, .44, .028); k.add(CYL, black, s * 1.6, 2.55, 5.02, 0, 0, 0, .026, .55, .026); k.add(BOX, black, s * 1.6, 2.22, 5.02, 0, 0, 0, .2, .44, .1); k.add(BALL, '#f59a1c', s * .95, 3.16, 4.45, 0, 0, 0, .05, .045, .07); }
    /* back */
    k.add(BOX, black, 0, 2.2, -4.79, 0, 0, 0, 2.3, 1.2, .03); k.add(BOX, glass, 0, 2.2, -4.81, 0, 0, 0, 2.1, .96, .02); k.add(BOX, orange, 0, 1.62, -4.81, 0, 0, 0, 2.44, .07, .02); k.add(BOX, black, 0, .95, -4.82, 0, 0, 0, 1.5, .5, .02); for (let i = 0; i < 4; i++) k.add(BOX, '#5b5e66', 0, .78 + i * .11, -4.835, 0, 0, 0, 1.4, .025, .01);
    for (const s of [1, -1]) { k.add(BOX, '#c22016', s * 1.02, 1.1, -4.83, 0, 0, 0, .16, .4, .03); k.add(BOX, '#e08a1e', s * 1.02, .8, -4.83, 0, 0, 0, .16, .12, .03); }
    wheels(k, .52, .34, [-3, 3], 1.15); k.shade(.7); return { k, L: 9.8, W: 2.5 };
  },
  auto(c = '#e3b110') {
    const k = new Kit();
    k.add(profile([[-1.35, .35], [-1.4, 1.0], [-1.25, 1.12], [.55, 1.0], [.95, .95], [1.28, .55], [1.2, .32]], 1.3, .1), c);
    k.add(profile([[-1.35, 1.55], [-1.2, 1.78], [.4, 1.82], [.72, 1.68], [.7, 1.6], [-1.3, 1.45]], 1.3, .07), '#15161a');
    k.add(BOX, '#15161a', 0, 1.35, -1.3, .06, 0, 0, 1.24, .62, .06); k.add(BOX, '#3a2416', 0, 1.05, -.8, -.2, 0, 0, 1.1, .55, .16);
    k.add(BOX, '#9cc4d4', 0, 1.32, .84, -.36, 0, 0, 1.08, .64, .03); for (const s of [.56, -.56]) { k.add(CYL, '#15161a', s, 1.32, .84, -.36, 0, 0, .025, .7, .025); k.add(CYL, '#15161a', s * 1.08, 1.4, -.3, 0, 0, 0, .025, .8, .025); }
    k.add(BALL, '#15161a', 0, .5, 1.25, 0, 0, 0, .26, .22, .28); k.add(BALL, '#fff6d0', 0, .82, 1.13, 0, 0, 0, .12, .12, .08); for (const s of [.5, -.5]) k.add(BOX, '#ff2a1a', s, .8, -1.46, 0, 0, 0, .14, .16, .05);
    seat(k, { shirt: '#c79a3a', skin: SKIN[2] }, 0, .72, .22, .95); seat(k, { shirt: '#d63d7a', skin: SKIN[3] }, -.3, .82, -.68, .9); seat(k, { shirt: '#3f8fd6', skin: SKIN[0] }, .3, .82, -.68, .9);
    wheels(k, .24, .14, [-.95], .58); k.add(CYL, '#17171b', 0, .24, 1.12, 0, 0, Math.PI / 2, .24, .13, .24); k.shade(.5); return { k, L: 2.8, W: 1.4 };
  },
  car(c = '#e9eaec') {
    const taxi = c === 'taxi'; if (taxi) c = '#e9eaec'; const k = new Kit(), g = '#18242e', plate = taxi ? '#e2b52a' : '#efeee8', tall = '#b3222e#8f979e'.includes(c) ? 1.1 : 1, B = '#15161a', Y = y => .3 + (y - .3) * tall;
    k.add(loft([[-2.0, .6, .5, .84], [-1.93, .76, .36, .98], [-1.55, .83, .3, 1.02], [-.4, .86, .27, 1.0], [.7, .86, .27, .97], [1.35, .85, .28, .9], [1.76, .81, .3, .81], [1.92, .74, .34, .74], [1.99, .6, .4, .64]].map(r => [r[0], r[1], r[2], Y(r[3]), 4.5]), 32), c);
    k.add(loft([[-1.86, .6, .9, .99], [-1.62, .67, .85, 1.33], [-1.2, .69, .8, 1.49], [-.3, .69, .8, 1.52], [.2, .665, .8, 1.45], [.72, .64, .8, 1.14], [1.05, .58, .8, .95]].map(r => [r[0], r[1], r[2], Y(r[3]), 4]), 28), g); k.add(loft([[-1.6, .5, 1.36, 1.39], [-1.25, .63, 1.42, 1.52], [-.35, .64, 1.44, 1.55], [.16, .6, 1.41, 1.47]].map(r => [r[0], r[1], Y(r[2]), Y(r[3]), 3.4]), 28), taxi ? '#a8232c' : c); if (taxi) { k.add(BOX, '#e2b52a', 0, 1.6, -.35, 0, 0, 0, .42, .13, .14); k.add(BOX, '#17181c', 0, 1.6, -.277, 0, 0, 0, .3, .06, .01); }
    for (const s of [1, -1]) { k.add(BOX, c, s * .672, Y(1.22), -.42, 0, 0, s * .1, .035, .5 * tall, .085); k.add(BOX, c, s * .655, Y(1.22), -1.42, -.35, 0, s * .1, .04, .52 * tall, .16); k.add(BOX, c, s * .62, Y(1.2), .55, -1.02, 0, s * .1, .04, .74, .05); k.add(BOX, B, s * .864, .62, -.42, 0, 0, 0, .006, .62, .012); k.add(BOX, B, s * .864, .62, .55, 0, 0, 0, .006, .6, .012); for (const z of [-.75, .22]) k.add(BOX, '#c9ccd2', s * .872, .82, z, 0, 0, 0, .012, .022, .14);
      k.add(BALL, '#18242e', s * .62, .665, 1.87, .1, s * .42, 0, .185, .082, .075); k.add(BALL, '#fff6d0', s * .6, .665, 1.9, .1, s * .42, 0, .12, .05, .06); k.add(BALL, '#c9ccd2', s * .6, .42, 1.95, 0, 0, 0, .06, .05, .03); k.add(BALL, '#c22016', s * .66, Y(.84), -1.9, 0, s * -.5, 0, .1, .13, .07); k.add(BALL, c, s * .93, Y(1.0), .62, 0, 0, 0, .1, .07, .06); for (const z of [-1.2, 1.2]) k.add(CYL, B, s * .775, .33, z, 0, 0, Math.PI / 2, .37, .19, .37); }
    k.add(BOX, B, 0, .47, 1.955, -.12, 0, 0, .95, .17, .06); k.add(BOX, B, 0, .645, 1.965, 0, 0, 0, .7, .05, .05); k.add(BOX, '#c9ccd2', 0, .645, 1.99, 0, 0, 0, .5, .02, .03); k.add(BOX, plate, 0, .5, 1.995, 0, 0, 0, .42, .1, .02); k.add(BOX, plate, 0, .68, -2.0, 0, 0, 0, .44, .1, .02); k.add(BOX, B, 0, .42, -1.93, 0, 0, 0, 1.3, .16, .1); seat(k, { shirt: '#5a6470' }, -.33, .62, -.2, .82);
    wheels(k, .31, .18, [-1.2, 1.2], .755); k.shade(.5); return { k, L: 4.1, W: 1.75 };
  },
  scooter(c = '#3a6ea5', o) {
    const k = new Kit(); o = o || { shirt: '#e7a51f', skin: SKIN[1], hel: '#31343c' };
    scooterBody(k, c);
    seat(k, o, 0, .85, -.25, 1.05); for (const s of [1, -1]) { k.matte = true; k.add(LIMB, o.shirt, s * .235, 1.36, -.22, -1.05, 0, s * -.05, .105, .42, .108); k.add(LIMB, o.skin || SKIN[1], s * .245, 1.17, .1, -1.2, 0, s * -.03, .072, .42, .074); k.add(LIMB, o.pants || '#2b3348', s * .13, .95, -.2, -1.2, 0, 0, .165, .5, .17); k.add(LIMB, o.pants || '#2b3348', s * .15, .85, .26, -.1, 0, 0, .125, .5, .13); k.add(BALL, '#3a2a20', s * .15, .37, .34, 0, 0, 0, .05, .04, .12); k.matte = false; }
    return { k, L: 1.9, W: .8 };
  },
  uncle() { const v = VEH.scooter('#7fae8a', { shirt: '#e9ddc3', skin: SKIN[2], hair: '#8b8680', pants: '#ffffff' }); v.k.add(BALL, '#e9ddc3', 0, 1.08, -.1, 0, 0, 0, .3, .28, .26); v.k.add(BALL, '#8b8680', 0, 1.6, -.06, 0, 0, 0, .11, .03, .03); v.k.add(BOX, '#d6b04c', 0, .6, .33, 0, 0, 0, .34, .4, .2); return v; },
  racer() { const v = VEH.scooter('#111318', { shirt: '#111318', skin: SKIN[0], pants: '#3a4562' }), k = v.k; k.add(profile([[-.1, .4], [-.15, 1.05], [.3, 1.12], [.75, .8], [.55, .35]], .4, .08), '#39e639'); seat(k, { shirt: '#ff2f7e', skin: SKIN[1] }, 0, .98, -.72, 1); for (let i = 0; i < 5; i++) k.add(CONE, '#e8b52a', -.1 + i * .05, 1.98 - Math.abs(i - 2) * .03, -.3, -.3, 0, 0, .035, .2, .035); return v; },
  truck(c = '#e07a1f') {
    const k = new Kit(); k.add(profile([[.7, .5], [.7, 2.2], [1.9, 2.2], [2.35, 1.4], [2.4, .5]], 1.75, .1), c); k.add(BOX, '#18242e', 0, 1.75, 2.13, -.5, 0, 0, 1.5, .72, .05);
    k.add(BOX, '#2457a6', 0, 1.35, -1, 0, 0, 0, 1.85, 1, 3.3); k.add(BOX, '#f4c21c', 0, 1.8, -1, 0, 0, 0, 1.9, .12, 3.35); k.add(BOX, '#4a3a2a', 0, .72, -.6, 0, 0, 0, 1.2, .2, 4.4);
    for (let i = 0; i < 10; i++) k.add(BALL, i % 3 ? '#4f9a3a' : '#7fb63c', -.55 + (i % 3) * .55, 2.0, -2.2 + i * .28, 0, 0, 0, .34, .28, .3);
    for (const s of [.65, -.65]) { k.add(BALL, '#fff6d0', s, .85, 2.45, 0, 0, 0, .14); k.add(BOX, '#ff2a1a', s, .9, -2.68, 0, 0, 0, .2, .18, .05); } wheels(k, .4, .24, [-1.7, 1.6], .8); k.shade(.8); return { k, L: 5, W: 1.95 };
  }
};
const VCACHE = {};
function makeVehicle(type, color) {
  const key = type + (color || ''); if (!VCACHE[key]) { const v = VEH[type](color); VCACHE[key] = { geo: v.k.geo(), L: v.L, W: v.W }; }
  const c = VCACHE[key], m = new THREE.Mesh(c.geo, MAT.paint); m.castShadow = true; m.L = c.L; m.W = c.W; return m;
}

/* route boards on the front, back and both sides of a town bus. Areas are real, numbers are invented */
const ROUTES = [['3D', 'காந்திபுரம் ⇄ ஆர்.எஸ்.புரம்', 'GANDHIPURAM - R.S.PURAM'], ['11B', 'உக்கடம் ⇄ பீளமேடு', 'UKKADAM - PEELAMEDU'], ['7A', 'ரேஸ் கோர்ஸ் ⇄ காந்திபுரம்', 'RACE COURSE - GANDHIPURAM'], ['21', 'சிங்காநல்லூர் ⇄ வடவள்ளி', 'SINGANALLUR - VADAVALLI'], ['5C', 'சாய்பாபா காலனி ⇄ டவுன் ஹால்', 'SAIBABA COLONY - TOWN HALL']];
const BOARDS = [], DECALS = {};
const flat = (w, h, f) => { const t = new THREE.CanvasTexture(Surf.canvas(w, h, f)); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return new THREE.MeshBasicMaterial({ map: t }); };
const words = (g, text, size, color, x, y, max) => { g.fillStyle = color; g.font = `800 ${size}px "Baloo Thambi 2", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y, max); };
function routeBoard(n) {
  const i = n % ROUTES.length; if (!BOARDS[i]) { const [no, ta, en] = ROUTES[i]; BOARDS[i] = flat(512, 80, g => { g.fillStyle = '#0b0b09'; g.fillRect(0, 0, 512, 80); words(g, no, 46, '#ffae1a', 46, 42, 80); words(g, ta, 36, '#ffae1a', 298, 27, 404); words(g, en, 21, '#ffd27a', 298, 62, 404); }); }
  if (!DECALS.glass) { DECALS.glass = flat(512, 48, g => { g.fillStyle = '#121317'; g.fillRect(0, 0, 512, 48); words(g, 'கோவை நகரப் பேருந்து', 34, '#ffd21f', 256, 26, 490); }); DECALS.waist = flat(512, 80, g => { g.fillStyle = '#63cfe6'; g.fillRect(0, 0, 512, 80); words(g, 'KOVAI CITY', 26, '#22303a', 256, 22, 400); words(g, 'தாழ்தள நகரப் பேருந்து', 32, '#15324a', 256, 57, 480); }); DECALS.plate = flat(128, 64, g => { g.fillStyle = '#f6c11a'; g.fillRect(0, 0, 128, 64); words(g, 'KOVAI', 24, '#111', 64, 19, 120); words(g, '2026', 28, '#111', 64, 47, 120); }); }
  const g = new THREE.Group(), add = (mat, w, h, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); g.add(m); };
  add(BOARDS[i], 2.05, .32, 0, 2.93, 4.835, 0, -.09); add(DECALS.glass, 2.2, .206, 0, 1.46, 4.866); add(DECALS.waist, 1.6, .25, 0, 1.14, 4.866); add(DECALS.plate, .42, .21, 0, .6, 4.888);
  add(BOARDS[i], 1.9, .3, 0, 2.95, -4.86, Math.PI); add(DECALS.plate, .42, .21, -.0, 1.36, -4.83, Math.PI); for (const s of [1, -1]) { add(BOARDS[i], 1.8, .28, s * 1.262, 2.62, 1.6, s * Math.PI / 2); add(DECALS.waist, 2.0, .31, s * 1.262, 1.33, -1.9, s * Math.PI / 2); } return g;
}

/* ---------- animals and props ---------- */
function makeCow() {
  const k = new Kit(), w = '#d8cebd', b = '#6b4a35';
  k.add(BALL, w, 0, 1.05, 0, 0, 0, 0, .42, .46, .85); k.add(BALL, b, .18, 1.2, -.2, 0, 0, 0, .28, .3, .36); k.add(BALL, w, 0, 1.45, .35, 0, 0, 0, .26, .28, .28);
  k.add(LIMB, w, 0, 1.25, .62, 2.2, 0, 0, .34, .62, .34); k.add(BALL, w, 0, 1.55, 1.1, .5, 0, 0, .19, .2, .32); k.add(BALL, '#d9a08e', 0, 1.43, 1.34, 0, 0, 0, .14, .12, .12);
  for (const s of [1, -1]) { k.add(BALL, '#111', s * .15, 1.62, 1.18, 0, 0, 0, .035); k.add(BALL, w, s * .28, 1.62, .95, 0, 0, s * -.3, .15, .06, .08); k.add(CONE, '#3f6fd0', s * .13, 1.88, .95, 0, 0, s * -.35, .05, .32, .05); k.add(CYL, '#ffd23c', s * .13, 1.78, .95, 0, 0, s * -.35, .055, .04, .055);
    k.add(LIMB, w, s * .22, .85, .5, 0, 0, 0, .19, .86, .19); k.add(LIMB, w, s * .22, .85, -.55, 0, 0, 0, .19, .86, .19); }
  k.add(LIMB, b, 0, 1.35, -.82, .2, 0, 0, .06, .85, .06); for (let i = 0; i < 10; i++) k.add(BALL, i % 2 ? '#ff8a1a' : '#ffd92e', Math.sin(i * .63) * .24, 1.3 + Math.cos(i * .63) * .26, .72, 0, 0, 0, .06);
  return k.mesh(MAT.skin);
}
function makeDog(c) {
  const k = new Kit(); k.add(BALL, c, 0, .45, 0, 0, 0, 0, .14, .16, .32); k.add(BALL, c, 0, .66, .33, 0, 0, 0, .13, .13, .15); k.add(BALL, c, 0, .61, .47, 0, 0, 0, .06, .055, .1); k.add(BALL, '#111', 0, .63, .56, 0, 0, 0, .025); k.add(BALL, '#ff6f7e', .02, .55, .5, .4, 0, 0, .03, .015, .06);
  for (const s of [1, -1]) { k.add(CONE, c, s * .08, .81, .3, 0, 0, s * -.3, .045, .12, .03); k.add(BALL, '#111', s * .06, .7, .44, 0, 0, 0, .02); k.add(LIMB, c, s * .08, .4, .2, .3, 0, 0, .07, .4, .07); k.add(LIMB, c, s * .08, .4, -.2, -.3, 0, 0, .07, .4, .07); }
  k.add(LIMB, c, 0, .52, -.3, 2.5, 0, 0, .05, .3, .05); return k.mesh(MAT.skin);
}
const PARCELS = {
  'Tea and bajji': k => { k.add(CYL, '#c9ccd2', -.09, .16, 0, 0, 0, 0, .1, .32, .1); k.add(BOX, '#e8d6a8', .13, .1, 0, 0, .2, 0, .2, .2, .2); },
  'Forgotten lunch box': k => { for (let i = 0; i < 3; i++) k.add(CYL, i % 2 ? '#c9ccd2' : '#e2e5ea', 0, .07 + i * .13, 0, 0, 0, 0, .13, .12, .13); k.add(TUBE, '#8d9298', 0, .42, 0, 0, 0, 0, .1); },
  'Wedding saree': k => { k.add(BOX, '#b3123f', 0, .1, 0, 0, 0, 0, .36, .16, .26); k.add(BOX, '#f2c14a', 0, .1, 0, 0, 0, 0, .07, .17, .27); },
  'Birthday cake': k => { k.add(CYL, '#ffb3cf', 0, .1, 0, 0, 0, 0, .18, .2, .18); k.add(CYL, '#fff', 0, .21, 0, 0, 0, 0, .185, .04, .185); k.add(new THREE.SphereGeometry(1, 16, 8, 0, 7, 0, 1.6), '#ffc21c', 0, .24, 0, 0, 0, 0, .21, .2, .22); },
  'Cricket trophy': k => { k.add(BOX, '#3a2416', 0, .05, 0, 0, 0, 0, .2, .1, .2); k.add(CYL, '#ffcf33', 0, .18, 0, 0, 0, 0, .03, .2, .03); k.add(new THREE.CylinderGeometry(.17, .07, .28, 14), '#ffcf33', 0, .4); k.add(TUBE, '#ffcf33', .17, .42, 0, 0, 0, 0, .08); k.add(TUBE, '#ffcf33', -.17, .42, 0, 0, 0, 0, .08); },
  'Urgent medicine': k => { k.add(BOX, '#fff', 0, .13, 0, 0, 0, 0, .28, .26, .2); k.add(BOX, '#e0202c', 0, .14, .1, 0, 0, 0, .15, .045, .02); k.add(BOX, '#e0202c', 0, .14, .1, 0, 0, 0, .045, .15, .02); },
  'Hot biryani': k => { k.add(BALL, '#b5672f', 0, .16, 0, 0, 0, 0, .2, .17, .2); k.add(CYL, '#8a4a20', 0, .3, 0, 0, 0, 0, .15, .05, .15); k.add(CYL, '#d8432f', 0, .345, 0, 0, 0, 0, .17, .03, .17); },
  'Wedding ring': k => { k.add(BOX, '#7a1240', 0, .07, 0, 0, 0, 0, .16, .13, .16); k.add(TUBE, '#ffd23c', 0, .2, 0, 0, 0, 0, .06); k.add(BALL, '#dff6ff', 0, .28, 0, 0, 0, 0, .035); }
};
const makeParcel = name => { const k = new Kit(); PARCELS[name](k); return k.mesh(); };

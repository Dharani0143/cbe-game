/* The realism sample: the hero, his bike and one auto, rebuilt with rounded bodies, glossy paint, dusk light, shadows
   and a wet road. Our own shapes, no brands. The game still uses the old models until this look is approved. */
const Real = (() => {
  let stop = null;
  const V = (x, y, z) => new THREE.Vector3(x, y, z), lin = c => new THREE.Color(c).convertSRGBToLinear();

  function materials() {
    const std = (c, roughness = .5, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color: lin(c), roughness, metalness, ...extra });
    const paint = c => new THREE.MeshPhysicalMaterial({ color: lin(c), roughness: .32, metalness: .25, clearcoat: 1, clearcoatRoughness: .08 });
    /* woven cloth and pored skin, drawn here */
    const grain = (base, dots, a, size) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 128, 128); let h = 7; const r = () => (h = (h * 16807) % 2147483647) / 2147483647; for (let i = 0; i < dots; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},${r() * a})`; g.fillRect(r() * 128, r() * 128, size, size); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.encoding = THREE.sRGBEncoding; return t; };
    const cloth = c => std('#ffffff', .85, 0, { map: grain(c, 5200, .16, 1) });
    return {
      red: paint('#b3121b'), yellow: paint('#f1ac0c'), teal: paint('#12857f'), black: std('#0d0e10', .42, .2), rubber: std('#101012', .93), canvas: std('#16171a', .72),
      chrome: std('#dfe3e8', .12, 1), alloy: std('#9aa0a6', .35, .9), engine: std('#4a4d52', .42, .85), seat: std('#141316', .62),
      glass: new THREE.MeshPhysicalMaterial({ color: lin('#a9c4cc'), roughness: .04, metalness: .1, transparent: true, opacity: .28, side: THREE.DoubleSide }),
      lamp: std('#fff6dc', .2, 0, { emissive: lin('#ffe7b0'), emissiveIntensity: 1.6 }), amber: std('#ff9d1c', .25, 0, { emissive: lin('#ff7a00'), emissiveIntensity: .7 }), tail: std('#c0121a', .25, 0, { emissive: lin('#8a0008'), emissiveIntensity: .8 }),
      skin: std('#ffffff', .58, 0, { map: grain('#a96f4c', 2600, .07, 2) }), lip: std('#8a4a40', .5), hair: std('#120d0b', .5, .1), white: std('#e9e7e2', .35), iris: std('#20130c', .15),
      shirt: cloth('#6b4592'), tee: cloth('#33282c'), jeans: cloth('#2c4263'), khaki: cloth('#8a7a4c'), sandal: std('#4a2c1b', .7)
    };
  }

  const add = (to, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; to.add(m); return m; };
  const ball = (to, mat, x, y, z, rx, ry = rx, rz = rx) => { const m = add(to, new THREE.SphereGeometry(1, 28, 20), mat, x, y, z); m.scale.set(rx, ry, rz); return m; };
  /* a tapering rounded limb from a to b */
  const limb = (to, mat, a, b, r0, r1) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), m = add(to, new THREE.CylinderGeometry(r1, r0, d.length(), 20, 1, true), mat); m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); ball(to, mat, ...a, r0); ball(to, mat, ...b, r1); };
  const pipe = (to, mat, pts, r) => add(to, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), 40, r, 12), mat);
  /* a side view pushed out to a width, with rounded edges. points are [z forward, y up] */
  const slab = (to, mat, pts, width, bevel, x = 0, holes = []) => {
    const draw = (p, P) => { p.forEach((q, i) => { if (!i) P.moveTo(q[0], q[1]); else if (q.length === 4) P.quadraticCurveTo(q[2], q[3], q[0], q[1]); else P.lineTo(q[0], q[1]); }); return P; };
    const s = draw(pts, new THREE.Shape()); holes.forEach(h => s.holes.push(draw(h, new THREE.Path())));
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.002, width - bevel * 2), bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 5, curveSegments: 24 });
    g.rotateY(-Math.PI / 2); g.translate(x + (width - bevel * 2) / 2, 0, 0); return add(to, g, mat);
  };

  function wheel(to, M, x, y, z, R, tyre, spokes) {
    const w = new THREE.Group(); w.position.set(x, y, z); to.add(w);
    add(w, new THREE.TorusGeometry(R - tyre, tyre, 20, 56), M.rubber, 0, 0, 0, 0, Math.PI / 2);
    add(w, new THREE.TorusGeometry(R - tyre * 2.1, .016, 12, 56), M.alloy, 0, 0, 0, 0, Math.PI / 2);
    add(w, new THREE.CylinderGeometry(.055, .055, tyre * 2.4, 20), M.alloy, 0, 0, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < spokes; i++) { const a = i / spokes * Math.PI * 2; limb(w, M.black, [0, Math.cos(a) * .04, Math.sin(a) * .04], [0, Math.cos(a + .25) * (R - tyre * 2.1), Math.sin(a + .25) * (R - tyre * 2.1)], .014, .01); }
  }

  /* commuter motorcycle, nose towards +z */
  function bike(M) {
    const g = new THREE.Group();
    wheel(g, M, 0, .31, .66, .31, .05, 7); wheel(g, M, 0, .31, -.64, .31, .062, 7);
    for (const s of [-1, 1]) {
      pipe(g, M.chrome, [[s * .085, .31, .66], [s * .09, .62, .55], [s * .095, .93, .44]], .026); pipe(g, M.black, [[s * .085, .42, .63], [s * .09, .6, .56]], .037);
      pipe(g, M.black, [[s * .06, .86, .42], [s * .11, .46, .08], [s * .11, .4, -.2]], .024); pipe(g, M.black, [[s * .08, .78, .28], [s * .11, .7, -.2], [s * .11, .74, -.78]], .022);
      pipe(g, M.black, [[s * .11, .4, -.2], [s * .1, .31, -.64]], .026); pipe(g, M.chrome, [[s * .13, .72, -.52], [s * .12, .4, -.64]], .03);
      for (let i = 0; i < 7; i++) add(g, new THREE.TorusGeometry(.043, .008, 8, 18), M.alloy, s * .128, .68 - i * .038, -.53 - i * .0143, Math.PI / 2 - .35);
      pipe(g, M.black, [[s * .03, 1.0, .41], [s * .2, 1.05, .37], [s * .34, 1.04, .34]], .015); limb(g, M.rubber, [s * .29, 1.042, .347], [s * .41, 1.038, .335], .024, .024);
      pipe(g, M.chrome, [[s * .27, 1.035, .39], [s * .37, 1.025, .385]], .008); pipe(g, M.black, [[s * .2, 1.05, .37], [s * .27, 1.2, .34], [s * .3, 1.22, .33]], .007);
      ball(g, M.black, s * .31, 1.23, .33, .075, .048, .022); ball(g, M.chrome, s * .31, 1.23, .306, .066, .041, .006);
      pipe(g, M.black, [[s * .06, .85, .6], [s * .2, .86, .6]], .012); ball(g, M.amber, s * .22, .86, .6, .045, .032, .05);
      pipe(g, M.black, [[s * .06, .74, -.72], [s * .17, .74, -.76]], .012); ball(g, M.amber, s * .19, .74, -.76, .038, .028, .045);
      pipe(g, M.chrome, [[s * .1, .74, -.55], [s * .15, .8, -.74], [0, .81, -.93]], .012);
      limb(g, M.rubber, [s * .12, .34, .06], [s * .27, .34, .06], .02, .02);
    }
    slab(g, M.red, [[-.05, .73], [.36, .77], [.43, .87, .46, .77], [.27, .98, .42, .97], [.04, .95, .16, 1.0], [-.05, .84, -.06, .93]], .3, .085);
    slab(g, M.black, [[-.66, .8], [-.05, .78], [.03, .86, .03, .79], [-.3, .87, -.12, .86], [-.66, .9]], .24, .07);
    slab(g, M.seat, [[-.66, .86], [-.04, .84], [-.1, .9, -.02, .9], [-.62, .93]], .2, .06);
    for (const s of [-1, 1]) slab(g, M.red, [[-.36, .56], [-.02, .62], [.03, .76], [-.34, .78], [-.46, .68, -.46, .76]], .035, .014, s * .125);
    slab(g, M.red, [[-.92, .8], [-.62, .76], [-.52, .83], [-.66, .87], [-.93, .86]], .2, .06);
    ball(g, M.tail, 0, .81, -.93, .07, .035, .025);
    slab(g, M.red, [[.47, .82], [.64, .86], [.66, 1.02, .7, .92], [.53, 1.13, .63, 1.12], [.45, 1.0, .45, 1.1]], .27, .09);
    ball(g, M.chrome, 0, .96, .645, .112, .082, .03); ball(g, M.lamp, 0, .96, .662, .095, .067, .022);
    slab(g, M.red, [[.36, .57], [.5, .69, .38, .68], [.8, .66, .66, .76], [.97, .5, .93, .63], [.79, .61, .9, .57], [.54, .63, .66, .7], [.41, .54, .47, .61]], .16, .05);
    slab(g, M.red, [[-.97, .56], [-.8, .67, -.92, .65], [-.5, .66, -.64, .72], [-.62, .63], [-.88, .57, -.82, .66]], .15, .05);
    /* engine with cooling fins, side covers and the silencer */
    ball(g, M.engine, 0, .41, .05, .12, .12, .17); add(g, new THREE.CylinderGeometry(.075, .075, .24, 28), M.chrome, .0, .39, -.03, 0, 0, Math.PI / 2);
    for (let i = 0; i < 8; i++) add(g, new THREE.CylinderGeometry(.105 - i * .002, .105 - i * .002, .012, 24), M.engine, 0, .46 + i * .025, .1 + i * .012, .45);
    pipe(g, M.chrome, [[.08, .52, .2], [.13, .36, .24], [.16, .27, .02], [.17, .29, -.3]], .028); limb(g, M.chrome, [.17, .29, -.3], [.19, .36, -.86], .052, .066); ball(g, M.black, .19, .361, -.875, .048, .048, .02);
    slab(g, M.white, [[.66, .72], [.675, .72], [.675, .8], [.66, .8]], .2, .006);
    return g;
  }

  /* a face looking towards +z, centred on the head */
  function head(M, moustache) {
    const h = new THREE.Group();
    ball(h, M.skin, 0, .0, 0, .098, .118, .106); ball(h, M.skin, 0, -.052, .022, .074, .062, .082);
    for (const s of [-1, 1]) { ball(h, M.skin, s * .099, -.005, -.008, .016, .032, .022); ball(h, M.white, s * .036, .012, .091, .017, .0105, .012); ball(h, M.iris, s * .035, .012, .1015, .0078, .0078, .005); pipe(h, M.hair, [[s * .014, .034, .103], [s * .04, .043, .101], [s * .064, .033, .088]], .0055); pipe(h, M.skin, [[s * .018, .022, .1], [s * .038, .028, .103], [s * .056, .019, .094]], .0045); }
    limb(h, M.skin, [0, .018, .1], [0, -.026, .118], .009, .015); for (const s of [-1, 1]) ball(h, M.skin, s * .012, -.029, .108, .009);
    pipe(h, M.lip, [[-.03, -.054, .095], [0, -.051, .106], [.03, -.054, .095]], .0065); pipe(h, M.lip, [[-.026, -.063, .095], [0, -.068, .103], [.026, -.063, .095]], .0062);
    if (moustache) pipe(h, M.hair, [[-.044, -.05, .092], [-.02, -.04, .108], [0, -.042, .11], [.02, -.04, .108], [.044, -.05, .092]], .0078);
    return h;
  }
  /* open-face helmet with a raised visor */
  function helmet(M) {
    const h = new THREE.Group(), shell = (mat, r, p0, p1, t0, t1) => { const m = add(h, new THREE.SphereGeometry(r, 48, 32, p0, p1, t0, t1), mat); m.scale.set(1, 1.02, 1.08); return m; };
    M.teal.side = THREE.DoubleSide; shell(M.teal, .138, 0, Math.PI * 2, 0, 1.12); shell(M.teal, .138, Math.PI / 2 + .9, Math.PI * 2 - 1.8, 1.12, 1.12);
    shell(M.glass, .152, Math.PI / 2 - 1.05, 2.1, .62, .5);
    for (const s of [-1, 1]) { ball(h, M.black, s * .14, .012, -.005, .014, .026, .026); pipe(h, M.black, [[s * .112, -.07, .02], [s * .07, -.125, .055], [0, -.14, .065]], .007); }
    return h;
  }
  const hand = (to, M, p, dir) => { ball(to, M.skin, p[0], p[1], p[2], .04, .028, .048); for (let i = -1.5; i <= 1.5; i++) limb(to, M.skin, [p[0] + i * .017, p[1] + .012, p[2] + .02 * dir], [p[0] + i * .018, p[1] - .035, p[2] + .045 * dir], .0095, .0085); };

  /* the hero sitting on the bike: violet shirt open over a dark T-shirt */
  function rider(M) {
    const g = new THREE.Group();
    /* torso: a lathed shape, flattened front to back and leaning to the bars */
    const chest = new THREE.Group(); chest.position.set(0, .93, -.2); chest.rotation.x = .24; g.add(chest);
    const turn = (mat, pts, from, len, grow) => { const m = add(chest, new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * grow, y)), 48, from, len), mat); m.scale.set(1, 1, .66); return m; };
    const body = [[.001, -.02], [.128, 0], [.122, .12], [.14, .26], [.172, .38], [.175, .45], [.13, .52], [.055, .545]];
    turn(M.tee, body, 0, Math.PI * 2, 1); M.shirt.side = THREE.DoubleSide; turn(M.shirt, body.slice(1), .3, Math.PI * 2 - .6, 1.045);
    for (const s of [-1, 1]) pipe(chest, M.shirt, [[s * .034, .55, .042], [s * .08, .5, .09], [s * .048, .41, .118]], .013);
    limb(chest, M.skin, [0, .53, 0], [0, .63, .015], .048, .043);
    const top = new THREE.Group(); top.position.set(0, .73, .025); top.rotation.x = -.22; chest.add(top); top.add(head(M, true)); const hat = helmet(M); hat.position.y = .022; top.add(hat);
    for (const s of [-1, 1]) {
      const sh = [s * .175, 1.37, -.085], el = [s * .29, 1.15, .06], wr = [s * .33, 1.065, .3];
      limb(g, M.shirt, sh, el, .066, .047); limb(g, M.shirt, el, [s * .306, 1.12, .15], .047, .044); limb(g, M.skin, [s * .306, 1.12, .15], wr, .037, .026); hand(g, M, [s * .338, 1.058, .342], 1);
      const hip = [s * .085, .93, -.2], knee = [s * .19, .8, .2], foot = [s * .205, .42, .09];
      limb(g, M.jeans, hip, knee, .098, .065); limb(g, M.jeans, knee, foot, .064, .046);
      slab(g, M.sandal, [[.03, .355], [.23, .355], [.225, .385, .25, .37], [.04, .39]], .1, .022, s * .208); limb(g, M.skin, [s * .206, .42, .09], [s * .208, .392, .17], .034, .026);
    }
    ball(g, M.jeans, 0, .925, -.2, .135, .085, .115); ball(g, M.black, 0, .965, -.195, .128, .022, .098);
    return g;
  }

  /* one auto rickshaw with a black hood, nose towards +z */
  function auto(M) {
    const g = new THREE.Group();
    wheel(g, M, 0, .25, 1.0, .25, .068, 5); for (const s of [-1, 1]) wheel(g, M, s * .6, .25, -.72, .25, .068, 5);
    /* rear body with the passenger opening */
    for (const s of [-1, 1]) {
      slab(g, M.yellow, [[-1.18, .34], [-.99, .3], [-.72, .57, -.99, .57], [-.45, .3, -.45, .57], [-.3, .3], [-.3, 1.03], [-1.16, 1.03], [-1.18, .9, -1.2, 1.0]], .06, .025, s * .65);
      slab(g, M.black, [[-1.0, .29], [-.72, .59, -1.01, .59], [-.43, .29, -.43, .59], [-.49, .29], [-.72, .53, -.49, .53], [-.94, .29, -.95, .53]], .09, .02, s * .65);
      pipe(g, M.black, [[s * .64, 1.0, -.3], [s * .63, 1.5, -.33], [s * .6, 1.7, -.4]], .028); pipe(g, M.chrome, [[s * .66, .62, -.29], [s * .66, 1.03, -.29]], .014);
      pipe(g, M.black, [[s * .52, .98, .74], [s * .55, 1.42, .66], [s * .54, 1.66, .5]], .028);
      pipe(g, M.black, [[s * .54, 1.25, .72], [s * .72, 1.32, .76]], .01); ball(g, M.black, s * .74, 1.34, .76, .055, .085, .022);
      slab(g, M.yellow, [[-.34, .34], [.62, .34], [.66, .52, .7, .4], [-.34, .52]], .05, .02, s * .6);
    }
    slab(g, M.yellow, [[-1.2, .34], [-1.08, .34], [-1.08, 1.03], [-1.2, 1.0]], 1.3, .05);
    slab(g, M.black, [[-1.05, .32], [.75, .32], [.75, .42], [-1.05, .42]], 1.18, .03);
    /* the rounded nose, its mask and lamps */
    slab(g, M.yellow, [[.62, .52], [.9, .5], [1.17, .66, 1.12, .5], [1.08, 1.02, 1.2, .88], [.82, 1.09, .98, 1.1], [.66, 1.0]], .98, .2);
    slab(g, M.black, [[1.03, .72], [1.2, .74], [1.17, .96, 1.22, .86], [1.04, .98]], .5, .08);
    for (const s of [-1, 1]) { ball(g, M.chrome, s * .33, .85, 1.11, .09, .09, .05); ball(g, M.lamp, s * .33, .85, 1.145, .068, .068, .03); ball(g, M.amber, s * .45, .98, 1.02, .05, .025, .04); ball(g, M.tail, s * .55, .72, -1.2, .055, .09, .025); }
    slab(g, M.yellow, [[.76, .34], [.9, .52, .78, .52], [1.18, .5, 1.06, .57], [1.28, .36, 1.26, .48], [1.12, .44, 1.24, .42], [.92, .45, 1.0, .5], [.82, .32, .86, .44]], .2, .07);
    for (const s of [-1, 1]) pipe(g, M.chrome, [[s * .1, .26, 1.0], [s * .11, .5, .93], [s * .11, .65, .85]], .026);
    /* windscreen, wiper and black hood */
    const glass = add(g, new THREE.PlaneGeometry(1.0, .6), M.glass, 0, 1.36, .72, -.21); glass.castShadow = false;
    pipe(g, M.black, [[-.52, 1.06, .79], [.52, 1.06, .79]], .022); pipe(g, M.black, [[-.53, 1.66, .655], [.53, 1.66, .655]], .022); pipe(g, M.black, [[.0, 1.66, .66], [-.2, 1.3, .75]], .008);
    slab(g, M.canvas, [[-1.19, 1.0], [-1.19, 1.62], [-.98, 1.84, -1.18, 1.82], [.28, 1.86, -.35, 1.93], [.68, 1.66, .64, 1.83], [.3, 1.73, .55, 1.74], [-.9, 1.72, -.3, 1.78], [-1.06, 1.56, -1.06, 1.7], [-1.06, 1.0]], 1.32, .12);
    slab(g, M.canvas, [[-1.19, 1.02], [-1.07, 1.02], [-1.07, 1.7], [-1.19, 1.62]], 1.28, .05);
    slab(g, M.yellow, [[.31, 1.66], [.69, 1.62], [.68, 1.69], [.33, 1.76]], 1.14, .03);
    slab(g, M.white, [[1.2, .62], [1.215, .62], [1.205, .71], [1.19, .71]], .26, .004);
    /* driver's seat, passenger seat and handlebar */
    slab(g, M.seat, [[-1.06, .62], [-.62, .62], [-.62, .76], [-1.06, .78]], 1.1, .06); slab(g, M.seat, [[-1.07, .76], [-.93, .76], [-.98, 1.22], [-1.08, 1.2]], 1.1, .05);
    slab(g, M.seat, [[-.14, .6], [.22, .6], [.22, .72], [-.14, .73]], .52, .05); slab(g, M.black, [[-.3, .42], [-.08, .42], [-.08, .6], [-.3, .6]], .7, .04);
    pipe(g, M.black, [[-.3, 1.08, .42], [0, 1.02, .56], [.3, 1.08, .42]], .018); limb(g, M.black, [0, .6, .72], [0, 1.02, .56], .04, .03);
    /* the driver in khaki */
    limb(g, M.khaki, [0, .76, .0], [0, 1.2, .07], .13, .16); limb(g, M.skin, [0, 1.27, .08], [0, 1.36, .1], .047, .043);
    const d = head(M, true); d.position.set(0, 1.45, .11); g.add(d); ball(d, M.hair, 0, .045, -.016, .108, .093, .115);
    for (const s of [-1, 1]) { limb(g, M.khaki, [s * .17, 1.19, .07], [s * .27, 1.02, .2], .06, .045); limb(g, M.skin, [s * .27, 1.02, .2], [s * .27, 1.075, .41], .036, .026); hand(g, M, [s * .28, 1.085, .43], 1); limb(g, M.khaki, [s * .08, .76, 0], [s * .15, .76, .38], .085, .062); limb(g, M.khaki, [s * .15, .76, .38], [s * .16, .46, .46], .06, .045); ball(g, M.sandal, s * .16, .43, .5, .05, .03, .1); }
    return g;
  }

  /* dusk all round: what the glossy paint and the wet road reflect */
  function dusk(renderer) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256);
    [[0, '#101a33'], [.3, '#33466e'], [.44, '#c98a68'], [.5, '#f2b877'], [.53, '#3a2c2c'], [1, '#0e0d10']].forEach(([a, b]) => q.addColorStop(a, b)); g.fillStyle = q; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? '#ffd48a' : '#cfe4ff'; g.fillRect(i * 21 + (i * 37) % 11, 104 + (i * 13) % 26, 5, 6 + (i % 4) * 3); }
    const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.encoding = THREE.sRGBEncoding;
    const pm = new THREE.PMREMGenerator(renderer), env = pm.fromEquirectangular(t).texture; pm.dispose(); return env;
  }

  function open(back) {
    close();
    UI.screen('realview', `<canvas></canvas><div class="bar"><button class="who">Show: all</button><button class="shut">✕ Close</button></div><p>Realism sample: hero, bike, one auto. Drag to turn, pinch or wheel to zoom.</p>`, { '.shut': () => { close(); back(); }, '.who': (e, b) => { view = (view + 1) % 3; b.textContent = 'Show: ' + ['all', 'hero and bike', 'auto'][view]; frame(); } });
    let view = 0, spin = .65, tilt = .2, dist = 4.6, idle = true, run = 0;
    const cv = document.querySelector('#realview canvas'); let R;
    try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); } catch (e) { return; }
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, .1, 80), M = materials(), env = dusk(R);
    scene.environment = env; scene.background = lin('#1b2036'); scene.fog = new THREE.Fog(lin('#1b2036'), 9, 24);
    const sun = new THREE.DirectionalLight(lin('#ffb873'), 2.1); sun.position.set(-4, 4.2, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
    const rim = new THREE.DirectionalLight(lin('#7fa6ff'), 1.2); rim.position.set(4, 2.5, -4); scene.add(sun, rim, new THREE.HemisphereLight(lin('#8ea4d6'), lin('#3a2a24'), .55));
    const hero = new THREE.Group(); hero.add(bike(M), rider(M)); const car = auto(M), stage = new THREE.Group(); stage.add(hero, car); scene.add(stage);
    /* the reflection in the wet road is the same scene upside down, seen through a dark, nearly clear road */
    const mirror = stage.clone(); mirror.scale.y = -1; mirror.traverse(o => { o.castShadow = o.receiveShadow = false; }); scene.add(mirror);
    const rough = document.createElement('canvas'); rough.width = rough.height = 256; { const g = rough.getContext('2d'); g.fillStyle = '#d0d0d0'; g.fillRect(0, 0, 256, 256); let h = 11; const r = () => (h = (h * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const x = r() * 256, y = r() * 256, q = g.createRadialGradient(x, y, 2, x, y, 14 + r() * 26); q.addColorStop(0, '#141414'); q.addColorStop(1, 'rgba(20,20,20,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); } for (let i = 0; i < 4000; i++) { g.fillStyle = r() < .5 ? '#ffffff30' : '#00000030'; g.fillRect(r() * 256, r() * 256, 2, 2); } }
    const rt = new THREE.CanvasTexture(rough); rt.wrapS = rt.wrapT = THREE.RepeatWrapping; rt.repeat.set(5, 5);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: lin('#23252b'), roughness: 1, roughnessMap: rt, metalness: .35, transparent: true, opacity: .84 })); road.rotation.x = -Math.PI / 2; road.receiveShadow = true; scene.add(road);
    for (let z = -12; z <= 12; z += 2.4) add(scene, new THREE.PlaneGeometry(.12, 1.2), new THREE.MeshStandardMaterial({ color: lin('#d8d4c4'), roughness: .4 }), -2.1, .002, z, -Math.PI / 2).castShadow = false;
    function frame() {
      for (const s of [stage, mirror]) { const [h, a] = s.children; h.visible = view !== 2; a.visible = view !== 1; h.position.set(view ? 0 : .95, 0, view ? 0 : .35); a.position.set(view ? 0 : -.85, 0, view ? 0 : -.45); }
      dist = view === 1 ? 3.4 : view === 2 ? 4.4 : 5.2;
    }
    frame();
    const held = new Map(); let gap = 0;
    cv.onpointerdown = e => { idle = false; held.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); gap = 0; };
    cv.onpointerup = cv.onpointercancel = e => { held.delete(e.pointerId); gap = 0; };
    cv.onpointermove = e => { const was = held.get(e.pointerId); if (!was) return; held.set(e.pointerId, [e.clientX, e.clientY]);
      if (held.size === 1) { spin -= (e.clientX - was[0]) * .008; tilt = Math.max(.02, Math.min(1.1, tilt + (e.clientY - was[1]) * .005)); }
      else { const [a, b] = [...held.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) dist = Math.max(1.4, Math.min(8, dist * gap / d)); gap = d; } };
    cv.onwheel = e => { e.preventDefault(); dist = Math.max(1.4, Math.min(8, dist * (e.deltaY < 0 ? .9 : 1.11))); };
    (function loop() {
      if (!cv.isConnected) return close();
      run = requestAnimationFrame(loop); const w = innerWidth, h = innerHeight; if (cv.width !== Math.floor(w * R.getPixelRatio()) || cv.height !== Math.floor(h * R.getPixelRatio())) { R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      if (idle) spin += .003; const d = dist * (w < h ? 1.7 : 1); cam.position.set(Math.sin(spin) * Math.cos(tilt) * d, .7 + Math.sin(tilt) * d, Math.cos(spin) * Math.cos(tilt) * d); cam.lookAt(0, .82, 0); R.render(scene, cam);
    })();
    stop = () => { cancelAnimationFrame(run); env.dispose(); R.dispose(); };
  }
  function close() { if (stop) { const s = stop; stop = null; s(); } }
  return { open, close, bike, rider, auto, materials };
})();

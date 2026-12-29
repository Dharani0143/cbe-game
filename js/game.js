/* Riding, pickups, drops, OUT and the ending */

const Game = (() => {
  const VMAX = 16.5, STEP = 1 / 60, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; }, pick = a => a[Math.floor(Math.random() * a.length)];
  const low = { v: UI.isTouch || (navigator.hardwareConcurrency || 8) < 4 };
  let R, scene, cam, state = 'load', before = null, clock = 0;
  const b = { x: 0, z: 0, y: 0, h: 0, vh: 0, v: 0, steer: 0, lean: 0, e: null, s: 0, d: 0, dir: 1, off: false, slope: 0, safe: 0 };
  const run = { i: 0, time: ORDER_TIME, money: 0, tips: 0, anger: 0, hoarse: false, has: false, hits: 0, crash: 0, hold: 0, freeze: 0, turn: null, said: {}, after: 0, order: null };
  let rig, rider, friend, zone, beam, ring, customer, helper, chev = [], fans = [], dogs = [], cone, blob, path = null, steps = [], tNext = 0, mapNext = 0, wrong = 0, room = 0, point = 0, pointT = 0, grab = 0, danceT = 0, camH = 0, camP = new V3(), camL = new V3(), shake = 0, wind = 0, spin = 0, talkQ = null, lesson = null, away = null, taxi = null;

  /* ---------- garage ---------- */
  const SHOP = [
    { id: 'bike', title: 'Bike colour', list: [{ id: 'red', name: 'Bus red', cost: 0, color: '#c81e2d', f: '#ffd23c' }, { id: 'blue', name: 'Sky blue', cost: 60, color: '#1769c4', f: '#ffffff' }, { id: 'green', name: 'Parrot green', cost: 90, color: '#1f9a4c', f: '#ffd23c' }, { id: 'black', name: 'Night black', cost: 140, color: '#1b1c22', f: '#ff8a1f' }] },
    { id: 'shirt', title: "Rider's shirt", list: [{ id: 'violet', name: 'TRAPIDO violet', cost: 0, color: '#6a2fd0' }, { id: 'pink', name: 'Disco pink', cost: 80, color: '#ff3d8b' }, { id: 'gold', name: 'Gold rush', cost: 80, color: '#d99a00' }, { id: 'lime', name: 'Lime juice', cost: 150, color: '#63b81c' }] },
    { id: 'horn', title: 'Horn', list: [{ id: 'classic', name: 'Classic', cost: 0 }, { id: 'peacock', name: 'Peacock', cost: 70 }, { id: 'bus', name: 'Bus air horn', cost: 120 }, { id: 'melody', name: 'Melody', cost: 160 }] }
  ];
  const own = UI.save.get('own', ['red', 'violet', 'classic']), wear = UI.save.get('wear', { bike: 'red', shirt: 'violet', horn: 'classic' }), bank = { tips: UI.save.get('tips', 0) };
  const using = g => { const L = SHOP.find(s => s.id === g).list; return L.find(i => i.id === wear[g]) || L[0]; };
  function garage() {
    state = 'garage'; UI.garage(SHOP.map(g => ({ ...g, list: g.list.map(i => ({ ...i, own: own.includes(i.id), on: wear[g.id] === i.id })) })), bank.tips, {
      back: menu, pick(g, id) { const i = SHOP.find(s => s.id === g).list.find(q => q.id === id); if (!own.includes(id)) { if (bank.tips < i.cost) { UI.flash(`${UI.rupee(i.cost - bank.tips)} more tips needed`); return; } bank.tips -= i.cost; own.push(id); UI.save.set('own', own); UI.save.set('tips', bank.tips); Sound.coin(); } wear[g] = id; UI.save.set('wear', wear); if (g === 'horn') Sound.preview(id); makeRig(); garage(); }
    });
  }

  /* ---------- the bike, its one rider, and the customer behind ---------- */
  const look = () => ({ ...PEOPLE.rider, shirt: using('shirt').color, check: null });
  function makeRig() {
    if (rig) scene.remove(rig); const p = using('bike'), c = run.order ? run.order.look : ['Hostel', {}]; rig = makeBike(p.color, p.f); rider = makePerson(look()); friend = makePerson({ ...PEOPLE[c[0]], ...c[1] }); rider.position.set(0, .03, -.1); friend.position.set(0, .1, -.54); poseRide(rider, true); poseRide(friend, false); friend.visible = run.has; rig.body.add(rider, friend);
    scene.add(rig); blob = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: City.glow, color: 0, transparent: true, opacity: .55, depthWrite: false })); blob.position.y = .035; rig.add(blob);
    const cg = new THREE.PlaneGeometry(5.5, 13); cg.rotateX(-Math.PI / 2); cone = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ map: City.glow, color: '#ffe2a8', transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending })); cone.position.set(0, .045, 7.2); cone.visible = !!(City.sky && City.sky.lamp); rig.add(cone);
  }
  function carry(on) { run.has = on; if (friend) friend.visible = on; }
  /* the opening picture: the two friends circling the RS Puram clock on the way to the party */
  let loop = 2.2; const LOOP = 6.4;
  /* which part of town the rider is in: each has its own bus song */
  const AREAS = [[260, 40], [-400, -80], [-300, -380], [800, 40], [60, 1500], [1000, 1180], [1000, 1700], [-1750, 760], [-1500, 500], [-800, 1200]];
  const areaAt = () => AREAS.reduce((best, [x, z], i) => { const d = Math.hypot(x - b.x, z - b.z); return d < best[1] ? [i, d] : best; }, [0, 1e9])[0];
  function parade(dt) { loop += dt * .3; const c = City.tower; b.x = c.x + Math.cos(loop) * LOOP; b.z = c.z + Math.sin(loop) * LOOP; b.y = 0; b.slope = 0; b.dir = 1; b.h = b.vh = Math.atan2(-Math.sin(loop), Math.cos(loop)); b.v = 6; b.steer = .3; }
  function animate(dt) {
    if (state === 'menu') parade(dt);
    const t = clock, r = b.v / VMAX; rig.position.set(b.x, b.y, b.z); rig.rotation.set(-Math.atan(b.slope * b.dir), b.h, 0, 'YXZ'); const lean = clamp(-b.steer * r * .62, -.6, .6); b.lean += (lean - b.lean) * Math.min(1, dt * 9);
    rig.body.rotation.z = -b.lean * -1 + (run.crash > 0 ? 0 : Math.sin(t * 23) * .003 * r); rig.body.position.y = Math.abs(Math.sin(t * 17)) * .012 * r; rig.fork.rotation.y = -b.steer * .32 * (1 - r * .6); rig.w1.rotation.x += b.v * dt / .35; rig.w2.rotation.x += b.v * dt / .35;
    poseRide(rider, true); poseRide(friend, false); rider.J.hips.rotation.z = -b.lean * .15; friend.J.hips.rotation.z = -b.lean * .35; friend.J.head.rotation.y = -b.steer * .3; rider.J.head.rotation.y = -b.steer * .35;
    grab += ((UI.read().brake && b.v > 4 ? 1 : 0) - grab) * Math.min(1, dt * 8); if (grab > .05) { friend.J.hips.rotation.x += grab * .28; pose(friend, 'armL', -1.15 - grab * .25, 0, -.35 * grab); pose(friend, 'armR', -1.15 - grab * .25, 0, .35 * grab); }
    pointT -= dt; if (pointT > 0 && point) { pose(friend, point > 0 ? 'armR' : 'armL', -1.35, 0, point > 0 ? -1.05 : 1.05); pose(friend, point > 0 ? 'foreR' : 'foreL', 0); }
    danceT -= dt; if (danceT > 0) { const s = Math.sin(t * 9); pose(friend, 'armL', -2.6 + s * .4, 0, .4 + s * .3); pose(friend, 'armR', -2.6 - s * .4, 0, -.4 + s * .3); friend.J.hips.rotation.z = s * .2; friend.J.head.rotation.z = s * .2; }
    if (run.crash > 0) { const k = 1 - run.crash / 3; const up = Math.sin(clamp(k * 1.6, 0, 1) * Math.PI); rig.body.rotation.z = k < .75 ? clamp(k * 5, 0, 1) * 1.25 : (1 - k) * 5; rig.rotation.y += spin * clamp(k * 2, 0, 1); friend.position.y = .1 + up * 1.5; friend.rotation.x = -clamp(k * 1.6, 0, 1) * TAU; rider.position.y = .03 + up * .8; pose(friend, 'armL', -2.8, 0, .7); pose(friend, 'armR', -2.8, 0, -.7); } else { friend.position.y = .1; friend.rotation.x = 0; rider.position.y = .03; }
  }

  /* ---------- speech ---------- */
  const headOf = p => o => { p.J.head.getWorldPosition(o); o.y += .55; }; let quiet = 0, chat = null, talks = [];
  function say(l, sec = 2.8, force = false, cls = '') { if (!force && quiet > 0) return false; quiet = UI.bubble('rider', l, sec, o => headOf(rider)(o), cls + (state === 'ride' || state === 'learn' ? ' side' : '')) || sec; return true; }
  /* waits for the voice that is speaking now, then answers */
  const answer = (f, ms = 0) => { const w = Math.max(ms, Math.min(4500, Voice.left * 1000 + 60 * (Voice.left > 0))), order = run.order; if (w) setTimeout(() => { if ((state === 'ride' || state === 'learn') && run.order === order) f(); }, w); else f(); };

  /* ---------- places and route ---------- */
  function setTarget(p, color) { path = City.route(p, (run.order && run.order.closed) || []); zone = p; run.color = color; for (const m of [beam, ring]) { m.visible = true; m.material.color.copy(col(color)); m.position.set(p.x, p.y + (m === ring ? .06 : 7), p.z); } tNext = 0; }
  const pickAt = o => City.place(o.pick);
  function person(key, p, slot) { const old = slot === 'c' ? customer : helper; if (old) scene.remove(old); const q = makePerson(PEOPLE[key]); q.position.set(p.px, p.y, p.pz); q.rotation.y = p.face; q.traverse(m => { m.castShadow = false; }); scene.add(q); if (slot === 'c') customer = q; else helper = q; return q; }
  function setBike(e, s, dir, lat) { const c = City.at(e, s), dx = c.dx * dir, dz = c.dz * dir; b.x = c.x + dz * lat; b.z = c.z - dx * lat; b.y = c.y; b.h = b.vh = Math.atan2(dx, dz); b.e = e; b.s = s; b.dir = dir; b.d = lat * dir; b.slope = c.slope; b.v = 0; b.steer = 0; }
  const faceRoute = () => { const dir = path.dir(b.e, b.s); setBike(b.e, b.s, dir, b.e.hw * .34); };

  function plan(dt) {
    tNext -= dt; if (tNext > 0 || !path) return; tNext = .12; const dir = path.dir(b.e, b.s); steps = path.walk(b.e, b.s, dir); let d = 0; run.turn = null; room = 0; let straight = true;
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i]; d += Math.abs(s.s1 - s.s0); const n = steps[i + 1]; if (!n) break; const A = City.at(s.e, s.s1), x = A.dx * s.dir, z = A.dz * s.dir, B = City.at(n.e, n.s0), a = -wrap(Math.atan2(B.dx * n.dir, B.dz * n.dir) - Math.atan2(x, z)) * 57.3;
      if (Math.abs(a) > 30) { if (!run.turn && d < 170) run.turn = { a, d, id: s.e.id + n.e.id }; if (straight) room = d; straight = false; }
    }
    if (straight) room = d; run.left = d; if (b.dir !== dir && b.v > 4 && path.dist(b.e, b.s) > 35) { wrong += .12; run.turn = { a: 180, d: 0, id: 'back' }; if (wrong > 1.6 && wrong < 1.73) say(LINES.back, 2.6, true); if (wrong > 8) wrong = 0; } else wrong = 0;
    const u = run.turn; if (u && u.id !== 'back' && u.d < 62 && u.d > 8 && run.spoke !== u.id) { run.spoke = u.id; point = u.a > 0 ? 1 : -1; pointT = 3; if (Math.abs(u.a) > 48) say(u.a > 0 ? LINES.right : LINES.left, 2.2); }
  }

  /* ---------- one step of riding ---------- */
  function ride(dt) {
    const o = run.order, wet = City.sky.wet === 1, i = UI.read(), free = run.crash <= 0 && run.hold <= 0 && run.freeze <= 0; b.safe -= dt;
    if (run.crash > 0) { run.crash -= dt; b.v = Math.max(0, b.v - 26 * dt); move(dt, true); if (run.crash <= 0) { run.crash = 0; const s = clamp(b.s, 6, b.e.len - 6), dir = path ? path.dir(b.e, b.s) : b.dir; setBike(b.e, s, dir, b.e.hw * .34); b.v = 5; b.safe = 2.2; } return; }
    if (run.freeze > 0) run.freeze -= dt;
    const want = free ? i.steer : 0; b.steer += (want - b.steer) * Math.min(1, dt * (wet ? 6 : 10)); const r = b.v / VMAX;
    b.h = wrap(b.h - b.steer * (2.3 - r * .85) * clamp(b.v / 3, .55, 1) * dt);
    if (Math.abs(i.steer) < .06 && b.e) { const c = City.at(b.e, b.s), end = Math.min(b.s, b.e.len - b.s); if (end > City.nodes[b.s < b.e.len / 2 ? b.e.a : b.e.b].hw * .8) { let g = Math.atan2(c.dx, c.dz), q = wrap(g - b.h); if (Math.abs(q) > Math.PI / 2) q = wrap(q + Math.PI); if (Math.abs(q) < .75) b.h = wrap(b.h + q * Math.min(1, dt * 2.6)); } }
    /* boost: about three seconds of it, back in nine */
    const boosting = i.boost && !i.brake && free && run.boost > (run.boosting ? 0 : .2); if (boosting && !run.boosting) Sound.boost(); run.boosting = boosting; run.boost = clamp((run.boost === undefined ? 1 : run.boost) + (boosting ? -dt / 3 : dt / 9), 0, 1); UI.boost(run.boost, boosting);
    let max = VMAX * (boosting ? 1.35 : 1) * (1 - Math.abs(b.steer) * .16) * (wet ? .94 : 1); const f = state === 'ride' || state === 'learn' ? Traffic.blocker() : null; if (f) max = Math.min(max, Math.max(0, f.v + (f.gap - 1.6) * 1.5)); if (!free) max = 0;
    if (i.brake && free) { b.v = Math.max(0, b.v - (wet ? 9 : 15) * dt); if (!run.skid && b.v > 9) { run.skid = 1; Sound.skid(); } } else { run.skid = 0; if (b.v < max) b.v = Math.min(max, b.v + (boosting ? 9 : Math.max(2, 5.8 - r * 3)) * dt); else b.v = Math.max(max, b.v - (free ? f ? 22 : 7 : 24) * dt); }
    move(dt, false);
  }
  const N = {};
  function move(dt, tumbling) {
    const wet = City.sky.wet === 1, o = run.order; b.vh = wrap(b.vh + wrap(b.h - b.vh) * Math.min(1, dt * (wet ? 4.2 : 18))); b.x += Math.sin(b.vh) * b.v * dt; b.z += Math.cos(b.vh) * b.v * dt;
    if (o && o.wind && b.e.style === 'fly' && b.y > 2.5 && !tumbling) { wind = Math.sin(clock * .9) > -.25 ? 1 : 0; const c = City.at(b.e, b.s); b.x += c.dz * wind * 2.1 * dt; b.z -= c.dx * wind * 2.1 * dt; if (!run.said.wind) { run.said.wind = 1; UI.flash('Side wind! Steer against it'); } } else wind = 0;
    N.level = b.y; N.prefer = steps.length ? new Set(steps.slice(0, 3).map(q => q.e)) : null; City.near(b.x, b.z, N); /* a flyover overhead is not the road. Closed roads count as walls */
    const over = N.over + .55; b.off = over > -1; if (over > 0) {
      let nx = b.x - N.cx, nz = b.z - N.cz; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; b.x -= nx * over; b.z -= nz * over; const into = Math.sin(b.vh) * nx + Math.cos(b.vh) * nz;
      if (into > 0 && !tumbling) { if (into > .8 && b.v > 12 && b.safe <= 0) crash(); else { b.v = Math.max(1.5, b.v - (4 + into * 60) * dt); let g = Math.atan2(N.dx, N.dz), q = wrap(g - b.h); if (Math.abs(q) > Math.PI / 2) q = wrap(q + Math.PI); b.h = wrap(b.h + q * Math.min(1, dt * 5)); if (b.v > 6) shake = Math.max(shake, .1); } }
    }
    b.e = N.e; b.s = N.s; b.d = N.d; b.y += (N.y - b.y) * Math.min(1, dt * 20); b.slope = N.slope; b.dir = Math.sin(b.h) * N.dx + Math.cos(b.h) * N.dz >= 0 ? 1 : -1;
    if (tumbling || b.safe > 0) return; const h = Traffic.hit(b.x, b.z, b.h); if (!h) return; b.x += h.nx * (h.deep + .02); b.z += h.nz * (h.deep + .02); if (h.speed <= 0) return;
    if (h.speed > 7.5 && !(h.v && h.v.ctrl)) { run.hitBy = h.cow ? 'cow' : h.post ? 'clock' : h.v.type + ' v' + Math.round(h.v.v) + (h.v.turn ? ' turning' : '') + ' at ' + Math.round(h.speed); return crash(); } if (h.post) { let g = Math.atan2(h.nx, h.nz) + Math.PI / 2, q = wrap(g - b.h); if (Math.abs(q) > Math.PI / 2) q = wrap(q + Math.PI); b.h = wrap(b.h + q * .3); b.v = Math.max(5, b.v * .97); /* slide round the clock */ } else if (h.side) { b.v *= .88; b.h = wrap(b.h + wrap(Math.atan2(h.nx, h.nz) - b.h) * .06); } else b.v = Math.min(b.v, h.v ? Math.max(0, h.v.v * .8) : 0); if (h.cow) { b.h = wrap(b.h + .5); b.v = 2; } bump(h.speed);
  }
  function bump(v) { if (run.bumped > clock) return; run.bumped = clock + .7; if (v < 1.5) return; Sound.bump(); shake = .22; }
  function crash() { if (run.crash > 0) return; run.crash = 3; spin = Math.random() < .5 ? 1.6 : -1.6; shake = .8; Sound.crash(); Sound.crowd(0); if (Traffic.ev) { Traffic.answer(true); UI.askOff(); } say(pick(LINES.crash), 2.7, true, 'loud'); if (navigator.vibrate) try { navigator.vibrate(120); } catch (e) { /* ignore */ } }

  /* ---------- shouting ---------- */
  const bag = [[], [], []];
  function shoutLine(l, kind) { const L = SHOUTS[l], ok = x => !(x === SHOUTS[0][2] && kind !== 'uncle') && !(x === SHOUTS[0][0] && kind === 'uncle') && !(x === SHOUTS[1][3] && kind !== 'phone'); let p = bag[l].filter(ok); if (!p.length) { bag[l] = [...L].sort(() => Math.random() - .5); p = bag[l].filter(ok); } bag[l] = bag[l].filter(x => x !== p[0]); return p[0]; }
  function shout(l) {
    if (state !== 'ride' && state !== 'learn' || run.crash > 0) return; const v = Traffic.ev, asking = v && v.ctrl && v.ctrl.asking; if (run.hoarse) { say(LINES.angry, 2.4, true); return; } if (!asking && run.shoutT > clock) return; run.shoutT = clock + 1.2;
    const words = shoutLine(l, v && v.kind); say(words, 2.2, true, l ? 'loud' : ''); if (!Voice.has(words)) Sound.shout(l); run.anger = Math.min(1, run.anger + [.03, .2, .3][l]); if (run.anger >= 1) { run.hoarse = true; setTimeout(() => state === 'ride' && say(LINES.angry, 2.6, true), 1500); }
    const cop = Traffic.policeNear(); if (cop && l > 0) { const p = Traffic.police.reduce((a, q) => q.position.distanceTo(rig.position) < a.position.distanceTo(rig.position) ? q : a); answer(() => UI.bubble('cop', LINES.police, 2.6, headOf(p), 'them')); run.freeze = 1.8; Sound.bad(); UI.flash('Police! Only polite is safe here'); if (asking) { UI.askOff(); Traffic.answer(false); } return; }
    if (!asking) return; const k = v.ctrl.ask / Traffic.ASK, D = DRIVERS[v.kind], ok = k >= UI.ZONE[0] && k <= UI.ZONE[1] && (l === D.best || cop && l === 0); UI.askOff(); Traffic.answer(ok);
    const spot = o => { o.set(v.x, v.y + (v.type === 'bus' ? 3.4 : 2.4), v.z); }; if (ok) setTimeout(() => Sound.good(), 500); answer(() => { UI.bubble('them', pick(ok ? D.ok : D.reply), 2.4, spot, 'them'); if (!ok) Sound.bad(); }, 650);
    if (ok) { UI.flash('Perfect shout!'); run.good = (run.good || 0) + 1; if (lesson && lesson.n === 2) lesson.done = true; } else UI.flash(l === D.best ? 'Bad timing!' : 'Wrong shout!');
  }

  /* ---------- fans, signals and the clock ---------- */
  function cheer(mode) { const s = steps[0]; if (!s) return; const far = Math.min(Math.abs(s.s1 - s.s0) - 8, 12); if (far < 8 || s.e.style === 'fly') return; fans.forEach((f, i) => { const q = City.at(s.e, clamp(s.s0 + s.dir * (far + (i >> 1) * 2.4), 4, s.e.len - 4)), side = i % 2 ? 1 : -1; f.p.position.set(q.x + q.dz * side * (s.e.hw + 1), q.y, q.z - q.dx * side * (s.e.hw + 1)); f.p.rotation.y = Math.atan2(-q.dz * side, q.dx * side) - side * s.dir * .5; f.t = 7; f.mode = mode; f.p.visible = true; }); Sound.crowd(1); }
  function extras(dt) {
    let any = false; for (const f of fans) { if (f.t > 0) { any = true; f.t -= dt; dance(f.p, clock + f.o, f.mode === 'dance' ? 0 : f.o * 10 % 2 < 1 ? 2 : 0); if (f.t <= 0) f.p.visible = false; } } if (!any && state === 'ride') Sound.crowd(b.e.style === 'shop' ? .35 : .08);
    if (customer && customer.visible) wave(customer, clock);
  }
  function story(dt) {
    const s = run.said, t = run.time; quiet -= dt; run.anger = Math.max(0, run.anger - dt * .035); if (run.hoarse && run.anger < .4) run.hoarse = false;
    if (t <= 60 && !s.half) { s.half = 1; say(LINES.half, 2.4, true); } if (t <= 30 && !s.thirty) { s.thirty = 1; say(LINES.thirty, 2.4, true); Sound.music('hurry'); } if (t <= 10 && !s.ten) { s.ten = 1; say(LINES.ten, 2.4, true, 'loud'); } if (t <= 10 && Math.ceil(t) !== s.tick) { s.tick = Math.ceil(t); Sound.beep(t <= 3); }
  }

  /* ---------- the flow of one game ---------- */
  function fresh() { away = null; Drama.stopAll(); Object.assign(run, { i: 0, money: 0, tips: 0, anger: 0, hoarse: false, has: false, order: null, caught: false }); }
  /* a new sequence for every game; the ride where they make peace is always last */
  let seq = ORDERS.map((_, i) => i), firstWas = -1;
  function deal() { seq = ORDERS.map((_, i) => i); if (!api.shuffle) return; const n = seq.length - 1; do for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [seq[i], seq[j]] = [seq[j], seq[i]]; } while (seq[0] === firstWas); firstWas = seq[0]; }
  function begin() { fresh(); deal(); camH = b.h; nextOrder(); }
  function person(who, p) { if (customer) scene.remove(customer); customer = makePerson({ ...PEOPLE[who[0]], ...who[1] }); customer.position.set(p.px, p.y, p.pz); customer.rotation.y = p.face; customer.traverse(m => { m.castShadow = false; }); scene.add(customer); }
  function nextOrder() {
    const o = ORDERS[seq[run.i]], at = City.place(o.start); run.order = o; b.e = at.e; b.s = at.s; b.v = 0; Object.assign(run, { boost: 1, boosting: false, time: o.time || ORDER_TIME, has: false, caught: false, crash: 0, hold: 0, freeze: 0, said: {}, turn: null, spoke: null, bumped: 0 }); chat = null; state = 'order'; UI.clearBubble(); UI.ride(false); Traffic.clear(); City.setSky(o.sky); makeRig(); Traffic.night(!!City.sky.lamp); cone.visible = !!City.sky.lamp; Sound.rain(City.sky.wet === 1 ? 1 : 0); Sound.music('ride'); Sound.ring();
    setTarget(City.place(o.pick), '#2fd06f'); person(o.look, zone); Drama.setStand(o);
    City.showClosed(); faceRoute(); snap(); UI.order(o, run.i, () => { Sound.start(); Traffic.reset(o); Traffic.night(!!City.sky.lamp); state = 'ride'; UI.screen(); UI.ride(true); tNext = 0; plan(1); });
  }
  function arrive() {
    const o = run.order; if (Math.hypot(b.x - zone.x, b.z - zone.z) > 8.6 || Math.abs(b.y - zone.y) > 2 || run.crash > 0) return;
    if (!run.has) { run.hold = 2; Sound.pick(); carry(true); customer.visible = false; const sneaky = Drama.pickup(); UI.flash(sneaky ? 'Sneaked out! Now go!' : 'Spotted! Go go go!'); setTarget(City.place(o.drop), '#ff4b33'); run.spoke = null; const order = run.order; setTimeout(() => { if (state === 'ride' && run.order === order) say(run.i === 0 ? STAND.hush : run.i === 1 ? STAND.otp : o.talk[1][1], 2.6, true); }, 2200); return; } door();
  }
  function door() {
    state = 'door'; const o = run.order, pay = run.caught ? 0 : o.pay; run.money += pay; Drama.clear(); UI.ride(false); UI.clearBubble(); Traffic.clear(); beam.visible = ring.visible = false; chev.forEach(c => { c.visible = false; }); Sound.coin(); Sound.crowd(0); UI.flash('Dropped safely!'); carry(false); person(o.look, zone);
    b.x = zone.x - zone.lx * .6; b.z = zone.z - zone.lz * .6; b.h = b.vh = Math.atan2(zone.dx, zone.dz); b.v = 0; b.steer = 0; danceT = 0; let i = -1;
    const next = () => { i++; UI.clearBubble(); if (i >= o.end.length) { const left = Math.floor(run.time), tip = Math.max(0, left - 5) * 2; run.tips += tip; bank.tips += tip; UI.save.set('tips', bank.tips); const n = run.i + 1; if (n > UI.save.get('best', 0)) UI.save.set('best', n); state = 'done'; talkQ = null; UI.delivered(run.caught ? { ...o, lost: true } : o, n, left, tip, run.money, () => { run.i++; nextOrder(); }); Voice.say(NOTE[n]); return; } const [w, l] = o.end[i]; UI.bubble(w === 'cust' ? 'cust' : 'rider', l, 60, headOf(w === 'cust' ? customer : rider), w === 'cust' ? 'them' : ''); if (talkQ) talkQ.t = Math.max(3.6, Voice.left + .8); };
    talkQ = { next, t: 1.1 }; UI.talk(() => i >= 0 && next());
  }
  /* the last ride: caught, tea, peace, and both go to work */
  function meet() {
    state = 'peace'; const o = run.order; UI.ride(false); UI.clearBubble(); Traffic.clear(); beam.visible = ring.visible = false; chev.forEach(c => { c.visible = false; }); if (customer) customer.visible = false; carry(false); City.setSky('sunset'); cone.visible = false; Sound.music('off'); Sound.rain(0);
    Drama.peace(() => { state = 'home'; run.money += o.pay; UI.save.set('best', ORDERS.length); City.setSky('sunset'); Sound.music('party'); Sound.crowd(.8); Drama.drive(); const show = () => UI.ending(run, { again: begin, home: menu, share: () => UI.share(UI.card(run.money, PEACE[6][1], grabPhoto(), true), UI.shareText(run.money, true), show) }); show(); });
  }
  /* the minute before the game */
  function intro() { fresh(); makeRig(); state = 'story'; UI.clearBubble(); UI.ride(false); City.setSky('morning'); Sound.music('menu'); cone.visible = false; beam.visible = ring.visible = false; Drama.story(menu); }
  function finish(why) {
    if (state !== 'ride') return; Drama.clear(); state = 'out'; run.time = Math.max(0, run.time); const n = run.i, line = pick(LINES.out), photo = grabPhoto(); UI.ride(false); UI.clearBubble(); Sound.music('off'); Sound.out(); Sound.crowd(0); if (n > UI.save.get('best', 0)) UI.save.set('best', n); const r = { n, money: run.money, best: Math.max(n, UI.save.get('best', 0)) };
    const show = () => UI.out(why, line, r, { again: begin, home: menu, share: () => UI.share(UI.card(run.money, line, photo, false), UI.shareText(run.money, false), show) }); show(); setTimeout(() => state === 'out' && Voice.say(line), 1100);
  }
  function grabPhoto() { R.render(scene, cam); const c = document.createElement('canvas'), w = R.domElement.width, h = R.domElement.height, k = Math.min(1, 1080 / w); c.width = w * k; c.height = h * k; c.getContext('2d').drawImage(R.domElement, 0, 0, c.width, c.height); return c; }

  /* ---------- practice ---------- */
  const LEARN = [[-850, -10, -1], [600, 40, -1]];
  function learn(then) {
    fresh(); makeRig(); City.setSky('morning'); Traffic.clear(); const e = City.place([-250, -90, -1]).e; setBike(e, e.len * .2, 1, e.hw * .34); path = City.route(City.place(LEARN[0])); City.showClosed(); zone = null; beam.visible = ring.visible = false; run.order = null; Object.assign(run, { crash: 0, hold: 0, freeze: 0, said: {}, turn: null, time: ORDER_TIME, spoke: null }); state = 'learn'; Sound.start(); Sound.music('ride'); UI.ride(true); snap();
    const end = () => { lesson = null; UI.save.set('learned', true); Traffic.clear(); then(); }; lesson = { n: -1, t: 0, l: 0, r: 0, end, done: true };
  }
  function teach(dt) {
    const L = lesson, i = UI.read(); L.t += dt; quiet -= dt; if (L.done) { L.done = false; L.n++; L.t = 0; if (L.n > 0) Sound.pick(); const T = UI.isTouch; if (L.n === 0) UI.learn('Steer left and right', T ? 'Slide your left thumb, or tilt the phone if tilt steering is on. Hold BOOST for speed.' : 'Use A and D or the arrow keys. Hold Shift to boost.', L.end); if (L.n === 1) UI.learn('Now brake', T ? 'Hold the red button.' : 'Hold S or the down arrow.', L.end); if (L.n === 2) UI.learn('Ready!', 'Pick up quietly at the auto stand. Then run!', L.end); }
    if (L.n === 0) { if (i.steer < -.3) L.l += dt; if (i.steer > .3) L.r += dt; if (L.l > .25 && L.r > .25) L.done = true; } if (L.n === 1 && i.brake && b.v < 6) L.done = true; if (L.n === 2 && L.t > 2.2) L.end();
    if (path.dist(b.e, b.s) < 40) path = City.route(City.place(LEARN[path.target.x < -300 ? 1 : 0]));
  }

  /* ---------- menu and pause ---------- */
  function menu() {
    fresh(); makeRig(); state = 'menu'; lesson = null; Traffic.clear(); UI.clearBubble(); UI.ride(false); City.edges.forEach(e => { e.closed = false; }); City.showClosed(); City.setSky('night'); R.toneMappingExposure = 2.5; Sound.rain(0); Sound.crowd(0); Sound.music('menu'); cone.visible = false; beam.visible = ring.visible = false; chev.forEach(c => { c.visible = false; }); if (customer) customer.visible = false; path = null;
    parade(0); camP.set(0, -99, 0); UI.start({ play: () => { Sound.start(); UI.save.get('learned', false) ? begin() : learn(begin); }, learn: () => learn(menu), shop: garage, story: () => { Sound.start(); intro(); }, credits: () => { state = 'credits'; UI.credits(menu); } }, UI.save.get('best', 0));
  }
  function pause() { if (state !== 'ride' && state !== 'learn') return; before = state; state = 'pause'; Sound.engine(0, 1, 0, false); Sound.pause(true); UI.paused({ go: resume, home: () => { Sound.pause(false); menu(); } }); }
  function resume() { Sound.pause(false); state = before; UI.screen(); if (lesson) { lesson.n--; lesson.done = true; } }

  /* ---------- camera ---------- */
  function snap() { camH = b.h; camP.set(0, -99, 0); City.stream(b.x, b.z, true); }
  function camera(dt) {
    if (state === 'story' || state === 'peace' || state === 'home') { const tall = innerWidth < innerHeight, v = Drama.view; if (v.cam) { cam.position.set(...v.cam); cam.fov = tall ? 62 : 50; cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); cam.lookAt(...v.look); camP.copy(cam.position); } return; }
    const tall = innerWidth < innerHeight, live = ['ride', 'learn', 'pause', 'order', 'out'].includes(state), want = new V3(), at = new V3(); shake = Math.max(0, shake - dt * 1.4);
    if (live) { camH = wrap(camH + wrap(b.h - camH) * Math.min(1, dt * 4.2)); const hot = Drama.chase && Drama.chase.t > 0 && Drama.chase.t < 16 ? 1 : 0, D = (tall ? 6.6 : 6) + b.v * .07 + hot * 1.6, H = (tall ? 3.5 : 2.75) + hot * 1.3, s = Math.sin(camH), c = Math.cos(camH); want.set(b.x - s * D, b.y + H + b.slope * -b.dir * 0, b.z - c * D); at.set(b.x + s * 5, b.y + (tall ? 1.1 : 1.25) + b.slope * b.dir * 4, b.z + c * 5); }
    else if (state === 'door' || state === 'done') { const z = zone; want.set(z.x - z.lx * 4.6 + z.dx * 3.4, z.y + 2.25, z.z - z.lz * 4.6 + z.dz * 3.4); at.set(z.x + z.lx * 1.9, z.y + 1.35, z.z + z.lz * 1.9); }
    else if (state === 'menu') { const c = City.tower, q = loop + .5 + Math.sin(clock * .21) * .05, D = tall ? 11.4 : 9.6; want.set(c.x + Math.cos(q) * D, tall ? 1.7 : 1.3, c.z + Math.sin(q) * D); let fx = b.x - want.x, fz = b.z - want.z; const l = Math.hypot(fx, fz), side = tall ? 0 : 2.5; fx /= l; fz /= l; at.set(b.x + fz * side, tall ? 1.1 : 2.15, b.z - fx * side); camP.copy(want); camL.copy(at); }
    else { const a = b.h + .62 + Math.sin(clock * .16) * .28, D = tall ? 5.4 : 4.7; want.set(b.x + Math.sin(a) * D, 1.65, b.z + Math.cos(a) * D); at.set(b.x, tall ? .75 : .95, b.z); if (!tall && state === 'menu') { const r = 1.55; at.x -= Math.cos(a) * r; at.z += Math.sin(a) * r; } }
    if (camP.y < -50) { camP.copy(want); camL.copy(at); } const k = live ? 1 : Math.min(1, dt * 3.5); if (live && dt) { camP.x = want.x; camP.z = want.z; camP.y += (want.y - camP.y) * Math.min(1, dt * 9); camL.copy(at); } else { camP.lerp(want, k); camL.lerp(at, k); }
    cam.position.copy(camP); if (shake > 0) { cam.position.x += Math.sin(clock * 71) * shake * .16; cam.position.y += Math.sin(clock * 93) * shake * .13; } cam.fov += ((tall ? 70 : 57) + (live ? b.v / VMAX * 9 : 0) - cam.fov) * Math.min(1, dt * 4 + .02); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); cam.lookAt(camL);
  }
  function guide() {
    const on = state === 'ride' || state === 'learn'; chev.forEach((c, i) => { c.visible = false; if (!on || !steps.length) return; let far = 11 + i * 12 + (clock * 9 % 12); for (const s of steps) { const l = Math.abs(s.s1 - s.s0); if (far <= l) { const q = City.at(s.e, s.s0 + s.dir * far), lat = s.e.hw * .3 * s.dir; c.position.set(q.x + q.dz * lat, q.y + .07, q.z - q.dx * lat); c.rotation.set(-Math.atan(q.slope * s.dir), Math.atan2(q.dx * s.dir, q.dz * s.dir), 0, 'YXZ'); c.visible = true; break; } far -= l; } });
    if (zone && beam.visible) { const d = Math.hypot(zone.x - cam.position.x, zone.z - cam.position.z); beam.material.opacity = clamp((d - 6) / 40, .04, .28); ring.scale.setScalar(1 + Math.sin(clock * 5) * .07); }
  }

  /* ---------- main loop ---------- */
  function step(dt) {
    clock += dt; City.tick(dt);
    if (state === 'ride') {
      run.time -= dt; if (run.time <= 0) { run.time = 0; UI.hud(hudData()); return finish('The clock hit 0:00.'); } if (run.hold > 0) run.hold -= dt; ride(dt); if (state !== 'ride') return; if (Drama.ride(dt) === 'catch') return meet(); plan(dt); Traffic.update(dt, clock, steps, room); story(dt); if (state === 'ride' && run.hold <= 0) arrive();
    } else if (state === 'learn') { ride(dt); plan(dt); Traffic.update(dt, clock, null, 0); teach(dt); }
    const v = Traffic.ev; if (v && v.ctrl && v.ctrl.asking) UI.askTime(v.ctrl.ask / Traffic.ASK);
  }
  const hudData = () => ({ time: run.time, dest: state === 'learn' ? 'Practice' : (run.has ? 'Drop: ' + run.order.to : 'Pick up: ' + run.order.from), money: run.money, anger: run.anger, hoarse: run.hoarse, v: b.v, cake: null, turn: run.turn });
  let last = 0, acc = 0, slow = 0, frames = 0, level = 0;
  function frame(now) {
    requestAnimationFrame(frame); const real = Math.min(.25, (now - last) / 1000 || 0); last = now; if (state === 'load' || api.manual) return; tickAll(real); pace(real);
  }
  function tickAll(real) {
    if (state === 'pause') return; acc += real; let n = 0; while (acc >= STEP && n++ < 16) { acc -= STEP; step(STEP); } if (talkQ) { talkQ.t -= real; if (talkQ.t <= 0) talkQ.next(); } picture(real);
  }
  function picture(dt) {
    const w = R.domElement.clientWidth, h = R.domElement.clientHeight; if (w !== size.w || h !== size.h) { size.w = w; size.h = h; R.setSize(w, h, false); }
    Drama.play(dt);
    if (state === 'menu') { Sound.engine(0, 1, 0, false); return; } /* the Start page is a picture; nothing 3D behind it */
    animate(dt); if (state === 'ride' || state === 'learn') { extras(dt); UI.hud(hudData()); mapNext -= dt; if (mapNext <= 0) { mapNext = .07; UI.map(b, steps, zone && { x: zone.x, z: zone.z, color: run.color }, Traffic.list); } } else if (state === 'door') extras(dt);
    const live = state === 'ride' || state === 'learn'; Sound.engine(b.v, VMAX, !UI.read().brake, live && run.crash <= 0); Sound.busSong(state === 'ride' ? Traffic.busNear() : 0, areaAt()); camera(dt); guide(); City.update(dt, cam, rig.position); R.shadowMap.needsUpdate = (shadowTick = !shadowTick); R.render(scene, cam); UI.placeBubbles(dt, cam);
  }
  const size = { w: 0, h: 0 };
  /* drop detail when the device cannot keep up */
  let shadowTick = false;
  function pace(dt) { if (state !== 'ride' || document.hidden) return; frames++; slow += dt; if (frames < 80) return; const ms = slow / frames * 1000; frames = slow = 0; if (ms > 24 && level < 4) { level++; const p = R.getPixelRatio(); if (level === 1) R.setPixelRatio(Math.min(p, 1)); if (level === 2) R.setPixelRatio(Math.min(p, .8)); if (level === 3) City.setFar(230); if (level === 4) R.setPixelRatio(.65); size.w = 0; } }

  async function boot() {
    try { await Promise.race([Promise.all([400, 700, 800].map(w => document.fonts.load(`${w} 40px "Baloo Thambi 2"`, 'மச்சான் ABC ₹'))), new Promise(r => setTimeout(r, 4000))]); } catch (e) { /* falls back to the system Tamil font */ } await new Promise(r => setTimeout(r, 30));
    try { R = new THREE.WebGLRenderer({ canvas: document.getElementById('view'), antialias: !low.v, powerPreference: 'high-performance' }); } catch (e) { UI.screen('load', '<div><b>3D is switched off</b><p>This game needs WebGL. Try a current Chrome, Edge, Safari or Firefox.</p></div>'); return; }
    R.outputEncoding = THREE.sRGBEncoding; R.setPixelRatio(Math.min(devicePixelRatio || 1, low.v ? 1 : 1.5)); const sharp = R.capabilities && R.capabilities.getMaxAnisotropy ? Math.min(8, R.capabilities.getMaxAnisotropy()) : 1; R.shadowMap.enabled = !low.v; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(60, 1, .3, 1000); R.shadowMap.autoUpdate = false; City.build(scene, low.v, R); if (low.v) City.shadows(false);
    const bg = new THREE.CylinderGeometry(2.6, 2.6, 14, 28, 1, true), ba = bg.attributes.uv; beam = new THREE.Mesh(bg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { color: { value: new THREE.Color() }, opacity: { value: .4 } }, vertexShader: 'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;uniform vec3 color;uniform float opacity;void main(){gl_FragColor=linearToOutputTexel(vec4(color,opacity*pow(1.-v,1.6)));}' })); beam.material.color = beam.material.uniforms.color.value; Object.defineProperty(beam.material, 'opacity', { get() { return this.uniforms.opacity.value; }, set(v) { if (this.uniforms) this.uniforms.opacity.value = v; } });
    ring = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.9, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: .9, depthWrite: false })); scene.add(beam, ring); beam.visible = ring.visible = false;
    const a = new THREE.Shape([[0, 3], [1.5, 0], [1.5, -2], [0, 1], [-1.5, -2], [-1.5, 0]].map(p => new THREE.Vector2(p[0], p[1]))), ag = new THREE.ShapeGeometry(a); ag.rotateX(-Math.PI / 2); ag.rotateY(Math.PI); const am = new THREE.MeshBasicMaterial({ color: col('#ffd21f'), transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide }); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(ag, am); m.visible = false; chev.push(m); scene.add(m); }
    ['lady', 'Hostel', 'auto', 'Office', 'dude', "Bride's"].forEach((k, i) => { const p = makePerson(PEOPLE[k]); p.visible = false; p.traverse(m => { m.castShadow = false; }); scene.add(p); fans.push({ p, t: 0, o: i * .13 }); });
    makeRig(); Drama.init({ scene, b, run, bubble: (...a) => UI.bubble(...a), look, hurry: on => Sound.music(on ? 'hurry' : 'ride'), get rider() { return rider; }, get friend() { return friend; } }); Traffic.init(scene, b, { low: () => low.v, ask: v => { const D = DRIVERS[v.kind], cop = Traffic.policeNear(); UI.ask(D.name, cop ? 'Police nearby. Only POLITE is safe' : D.hint); }, missed: v => { UI.askOff(); UI.bubble('them', pick(DRIVERS[v.kind].reply), 2.2, o => o.set(v.x, v.y + (v.type === 'bus' ? 3.4 : 2.4), v.z), 'them'); }, cancel: () => UI.askOff(), cow: c => { Sound.moo(); say(LINES.cow, 2.6, true); }, horn: k => Sound.traffic(k) });
    UI.onShout = shout; UI.actions = { horn, pause: () => state === 'pause' ? resume() : pause(), act: () => Drama.act(), key(c, e) { if (c === 'KeyE') Drama.act(); if (state === 'peace' && /Enter|Space/.test(c)) e.preventDefault(); if (c === 'Escape' || c === 'KeyP') { state === 'pause' ? resume() : pause(); } if (state === 'ride' || state === 'learn') { if (c === 'KeyH') horn(); const n = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[c]; if (n !== undefined) shout(n); } if (talkQ && /Enter|Space/.test(c)) { e.preventDefault(); talkQ.next(); } } };
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); Sound.away(document.hidden); }); addEventListener('pagehide', () => Sound.away(true)); addEventListener('pageshow', () => Sound.away(document.hidden)); addEventListener('pointerdown', () => { if (state === 'menu') { Sound.start(); Sound.music('menu'); } }); addEventListener('keydown', () => { if (state === 'menu') Sound.start(); }); addEventListener('dragstart', e => e.preventDefault());
    scene.traverse(m => { const t = m.material && m.material.map; if (t && t.anisotropy !== sharp) { t.anisotropy = sharp; t.needsUpdate = !!t.image; } }); City.warm(cam); await new Promise(r => setTimeout(r, Math.max(0, 3800 - performance.now()))); UI.loaded(intro); requestAnimationFrame(t => { last = t; frame(t); });
  }
  function horn() { Sound.horn(wear.horn); Drama.horn(); const s = Math.sin(b.h), c = Math.cos(b.h); for (const v of Traffic.list) if (v.e && !v.ctrl) { const dx = v.x - b.x, dz = v.z - b.z, f = dx * s + dz * c; if (f > 0 && f < 22 && Math.abs(dx * c - dz * s) < 2.5 && Math.cos(v.h - b.h) > .5 && !v.turn) v.tlat = Math.min(v.e.hw - v.W / 2 - .4, v.lat + 2.4); } }

  const api = { boot, shuffle: true, manual: false, step, tickAll, picture, b, run, get state() { return state; }, get steps() { return steps; }, get path() { return path; }, get zone() { return zone; }, get room() { return room; }, shout, begin, menu, intro, nextOrder, meet, finish, hurt: crash, get R() { return R; }, get cam() { return cam; }, get scene() { return scene; }, get level() { return level; }, low };
  return api;
})();
Game.boot();

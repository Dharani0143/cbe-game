/* Ordinary traffic, the five bad drivers, people crossing, the cow and the police.
   p = metres travelled along a road, lat = metres to the left of the middle line as the driver sees it. */

const Traffic = (() => {
  const PAINT = { car: ['#e9eaec', '#b3222e', '#27507d', '#8f979e', '#ece9e0', '#22252b', 'taxi', 'taxi'], auto: ['#e3b110', '#d9801f'], scooter: ['#3a6ea5', '#8f2a30', '#30343c', '#c9ccd2'], bus: [undefined], truck: ['#b8662a', '#3f7a50'], uncle: [undefined], racer: [undefined] };
  const PACE = { car: 9, auto: 7.5, scooter: 8.5, bus: 7.5, truck: 6.5 };
  let busNo = 0; const list = [], tmp = {}, R = Math.random, pick = a => a[Math.floor(R() * a.length)];
  let scene, player, order = null, blob, headMat, tailMat, headGeo, blinkMat, blinkGeo, isNight = false, ev = null, evWait = 9, evQueue = [], cow, cowAt = null, crossers = [], police = [], hooks = {}, quiet = false;

  function init(sc, bike, h) {
    scene = sc; player = bike; hooks = h;
    blob = { g: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m: new THREE.MeshBasicMaterial({ map: City.glow, color: 0x000000, transparent: true, opacity: .5, depthWrite: false }) };
    headMat = new THREE.MeshBasicMaterial({ map: City.glow, color: '#fff0c2', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .75 }); tailMat = new THREE.MeshBasicMaterial({ map: City.glow, color: '#ff2a1a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .8 });
    headGeo = new THREE.PlaneGeometry(1, 1); blinkGeo = new THREE.SphereGeometry(.13, 8, 6); blinkMat = new THREE.MeshBasicMaterial({ color: '#ff9a00' });
    cow = makeCow(); cow.visible = false; scene.add(cow);
    for (const k of ['Office', 'lady', 'Hostel', 'conductor']) { const p = makePerson(PEOPLE[k]); p.visible = false; scene.add(p); crossers.push({ p, on: false, wait: 3 + R() * 6 }); }
    for (const s of City.signals) { const a = s.arms.find(q => q.light); const p = makePerson(PEOPLE.police); p.position.set(a.x + a.dz * .9, 0, a.zz - a.dx * .9); p.rotation.y = Math.atan2(s.x - a.x, s.z - a.zz); scene.add(p); police.push(p); }
  }
  function make(type) {
    const c = pick(PAINT[type]); Kit.lite = true; const m = makeVehicle(type, c); Kit.lite = false; const g = new THREE.Group(); g.add(m); if (type === 'bus') g.add(routeBoard(busNo++));
    const b = new THREE.Mesh(blob.g, blob.m); b.scale.set(m.W * 1.7, 1, m.L * 1.35); b.position.y = .03; g.add(b);
    const two = m.W > 1.2, lights = new THREE.Group(); for (const s of two ? [m.W * .34, -m.W * .34] : [0]) { const h = new THREE.Mesh(headGeo, headMat), t = new THREE.Mesh(headGeo, tailMat); h.position.set(s, .85, m.L / 2 + .12); h.scale.setScalar(1.5); t.position.set(s, .85, -m.L / 2 - .12); t.rotation.y = Math.PI; t.scale.setScalar(.9); lights.add(h, t); } lights.visible = isNight; g.add(lights);
    const bl = []; for (const s of [1, -1]) { const q = new THREE.Group(); for (const z of [m.L / 2 - .1, -m.L / 2 - .05]) { const o = new THREE.Mesh(blinkGeo, blinkMat); o.position.set(s * m.W * .46, 1, z); q.add(o); } q.visible = false; g.add(q); bl.push(q); }
    scene.add(g);
    return { type, g, m, L: m.L, W: m.W, lights, bl, e: null, dir: 1, p: 0, lat: 0, tlat: 0, v: 0, vmax: PACE[type] || 8, turn: null, stuck: 0, ghost: 0, halt: 0, x: 0, z: 0, h: 0, blink: 0, ctrl: null };
  }
  const kill = v => { scene.remove(v.g); const i = list.indexOf(v); if (i >= 0) list.splice(i, 1); };
  /* nothing on wheels gets in the rider's way: every vehicle keeps to the kerb, never cuts in, and cannot knock the rider down */
  const soft = () => true;
  const lane = (v, e) => { const w = e.hw; if (soft(v)) return w - v.W / 2 - .4; if (v.W > 1.9) return w > 7 ? w * .6 : w * .48; if (w < 6.4) return w * .5; return v.type === 'scooter' ? w * (R() < .5 ? .78 : .5) : w * (R() < .5 ? .28 : .68); };
  const put = v => { const c = City.at(v.e, v.dir > 0 ? v.p : v.e.len - v.p, tmp), dx = c.dx * v.dir, dz = c.dz * v.dir; v.x = c.x + dz * v.lat; v.z = c.z - dx * v.lat; v.y = c.y; v.h = Math.atan2(dx, dz); v.pitch = -Math.atan(c.slope * v.dir); };

  function respawn(v, near) {
    const nearby = City.around(player.x, player.z, 210);
    for (let tries = 0; tries < 30; tries++) {
      const e = pick(nearby.length ? nearby : City.edges); if (e.closed || v.W > 1.9 && e.hw < 6 || e.cls === 4 && R() < .8) continue; const dir = R() < .5 ? 1 : -1, r = City.nodes[dir > 0 ? e.a : e.b].hw + 4, p = r + R() * Math.max(1, e.len - r * 2 - 6), c = City.at(e, dir > 0 ? p : e.len - p, tmp), d = Math.hypot(c.x - player.x, c.z - player.z);
      const ahead = (c.x - player.x) * Math.sin(player.h) + (c.z - player.z) * Math.cos(player.h) > 0;
      if (d > 210 || d < (near ? 28 : ahead ? 110 : 60)) continue;
      v.e = e; v.dir = dir; v.p = p; v.lat = v.tlat = lane(v, e); v.v = v.vmax * .8; v.turn = null; v.stuck = 0; put(v);
      if (list.some(o => o !== v && Math.hypot(o.x - v.x, o.z - v.z) < 9)) continue; v.g.visible = true; return true;
    }
    v.g.visible = false; v.e = null; return false;
  }

  function reset(o, wantCow = true) {
    order = o; ev = null; evWait = 8 + R() * 3; while (list.length) kill(list[0]);
    evQueue = [...(o.bad || [])].sort(() => R() - .5);
    const bus = (o.bad || []).includes('bus') ? .2 : .08, n = Math.round(o.traffic * (hooks.low() ? .75 : 1));
    for (let i = 0; i < n; i++) { const r = R(), v = make(r < bus ? 'bus' : r < bus + .07 ? 'truck' : r < .48 ? 'auto' : 'car'); list.push(v); respawn(v, true); }
    cow.visible = false; cowAt = null; crossers.forEach(c => { c.on = false; c.p.visible = false; c.wait = 3 + R() * 6; });
  }
  const night = on => { isNight = on; list.forEach(v => v.lights.visible = on); };

  /* pick the next road and a smooth curve into it */
  function startTurn(v) {
    const n = v.dir > 0 ? v.e.b : v.e.a, opts = City.nodes[n].out.filter(e => e !== v.e && !e.closed && !(v.W > 1.9 && e.hw < 6)), e = opts.length ? pick(opts) : v.e, dir = e.a === n ? 1 : -1, p = Math.min(e.len * .4, City.nodes[n].hw + 3), lat = lane(v, e), c = City.at(e, dir > 0 ? p : e.len - p, tmp), dx = c.dx * dir, dz = c.dz * dir;
    const x2 = c.x + dz * lat, z2 = c.z - dx * lat, d = Math.hypot(x2 - v.x, z2 - v.z), k = d * .42, h = v.h;
    const cross = Math.sin(h) * dz - Math.cos(h) * dx; v.blink = Math.abs(cross) > .4 ? (cross < 0 ? 1 : -1) : 0;
    /* go round the clock in the middle of the square, not through it */
    let sx = 0, sz = 0; const P = City.rounds.find(q => q.id === n); if (P) { const need = P.post + v.W / 2 + .5, ux = (z2 - v.z) / (d || 1), uz = -(x2 - v.x) / (d || 1); for (const q of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8]) { let m = 99; for (let t = 0; t <= 1; t += .05) m = Math.min(m, Math.hypot(bez([v.x, v.x + Math.sin(h) * k + ux * q, x2 - dx * k + ux * q, x2], t) - P.x, bez([v.z, v.z + Math.cos(h) * k + uz * q, z2 - dz * k + uz * q, z2], t) - P.z)); if (m > need) { sx = ux * q; sz = uz * q; break; } } }
    v.turn = { t: 0, len: d * 1.1, x: [v.x, v.x + Math.sin(h) * k + sx, x2 - dx * k + sx, x2], z: [v.z, v.z + Math.cos(h) * k + sz, z2 - dz * k + sz, z2], y0: v.y, y1: c.y, e, dir, p, lat };
  }
  const bez = (a, t) => { const u = 1 - t; return u * u * u * a[0] + 3 * u * u * t * a[1] + 3 * u * t * t * a[2] + t * t * t * a[3]; }, dbez = (a, t) => { const u = 1 - t; return 3 * u * u * (a[1] - a[0]) + 6 * u * t * (a[2] - a[1]) + 3 * t * t * (a[3] - a[2]); };

  function gapAhead(v) {
    const s = Math.sin(v.h), c = Math.cos(v.h); let g = 99;
    const look = (x, z, L, W, h) => { const dx = x - v.x, dz = z - v.z, f = dx * s + dz * c, l = dx * c - dz * s; if (f > 0 && f < 30 && Math.abs(l) < (v.W + W) / 2 + .35 && Math.cos(h - v.h) > -.6) g = Math.min(g, f - (v.L + L) / 2); };
    if (v.ghost <= 0) for (const o of list) if (o !== v && o.e && Math.abs(o.x - v.x) < 32 && Math.abs(o.z - v.z) < 32) look(o.x, o.z, o.L, o.W, o.h);
    look(player.x, player.z, 2.2, .9, player.h); if (cow.visible) look(cow.position.x, cow.position.z, 2, 2, v.h); return g;
  }

  function drive(v, dt) {
    if (!v.e) { if (R() < dt * 2) respawn(v); return; }
    const dist = Math.hypot(v.x - player.x, v.z - player.z); if (dist > 235 && !v.ctrl) { respawn(v); return; }
    if (v.ctrl) return control(v, dt);
    let want = v.vmax; const g = gapAhead(v); if (g < 14) want = Math.min(want, Math.max(0, (g - 1.8) * .9));
    if (v.halt > 0) { v.halt -= dt; want = 0; v.blink = 1; if (v.halt <= 0) v.blink = 0; }
    else if (!v.turn && (v.type === 'bus' || v.type === 'auto') && R() < dt * .035 && v.p > 25 && v.e.len - v.p > 40) v.halt = 2.5 + R() * 2;
    const n = !v.turn && (v.dir > 0 ? v.e.b : v.e.a);
    if (n && City.isRed(n, v.e)) { const stop = v.e.len - City.nodes[n].hw - 5 - v.L / 2 - v.p; if (stop > -1 && stop < 26) want = Math.min(want, Math.max(0, stop * .75)); }
    if (want < .3 && g < 3 && v.halt <= 0) v.stuck += dt; else v.stuck = Math.max(0, v.stuck - dt * 2); v.ghost -= dt; if (v.stuck > 5) { v.stuck = 0; v.ghost = 3; if (dist > 90) return respawn(v); }
    v.v += Math.max(-11 * dt, Math.min(3 * dt, want - v.v)); if (v.v < 0) v.v = 0;
    if (v.turn) {
      const t = v.turn; t.t += v.v * dt / t.len; const u = Math.min(1, t.t); v.x = bez(t.x, u); v.z = bez(t.z, u); v.y = t.y0 + (t.y1 - t.y0) * u; v.h = Math.atan2(dbez(t.x, u), dbez(t.z, u)); v.pitch = 0;
      if (t.t >= 1) { v.e = t.e; v.dir = t.dir; v.p = t.p; v.lat = v.tlat = t.lat; v.turn = null; v.blink = 0; }
    } else { v.p += v.v * dt; v.lat += Math.max(-1.6 * dt, Math.min(1.6 * dt, v.tlat - v.lat)); put(v); if (v.p > v.e.len - City.nodes[v.dir > 0 ? v.e.b : v.e.a].hw - 3) { const n = City.nodes[v.dir > 0 ? v.e.b : v.e.a]; /* let the rider cross the junction first */ if (soft(v) && dist > 3 && Math.hypot(player.x - n.x, player.z - n.z) < 34) { v.p -= v.v * dt; v.v = 0; v.stuck = 0; } else startTurn(v); } }
  }
  const show = (v, t) => { v.g.position.set(v.x, v.y, v.z); v.g.rotation.set(v.pitch || 0, v.h, 0, 'YXZ'); const on = t % .7 < .36; v.bl[0].visible = v.blink > 0 && on; v.bl[1].visible = v.blink < 0 && on; if (v.type === 'phone' || v.ctrl && v.ctrl.lean) v.m.rotation.z = Math.sin(t * 3) * .02; };

  /* ---------- bad drivers ---------- */
  const mine = () => ({ e: player.e, dir: player.dir, p: player.dir > 0 ? player.s : player.e.len - player.s, lat: player.d * player.dir });
  /* the joking drivers ride along at the side, talk, and leave */
  function startChat(kind) {
    const q = mine(), hw = q.e.hw, v = make(kind === 'uncle' ? 'uncle' : kind === 'boys' ? 'racer' : DRIVERS[kind].model), un = kind === 'uncle'; v.kind = kind; v.e = q.e; v.dir = un ? -q.dir : q.dir; v.p = un ? v.e.len - (q.p + 80) : kind === 'boys' ? q.p - 12 : q.p + 32; v.lat = un ? -(hw - .8) : hw - v.W / 2 - .4; v.v = un ? 2 : player.v;
    if (!un && v.p < 1) { kill(v); return false; } list.push(v); v.ctrl = { st: 'enter', t: 0, tries: 0, chat: true }; put(v); ev = v; if (hooks.horn) hooks.horn(kind); return true;
  }
  function chatDrive(v, dt) {
    const c = v.ctrl, q = mine(), un = v.kind === 'uncle', hw = v.e.hw, same = q.e === v.e, gap = un ? (v.e.len - v.p) - q.p : v.p - q.p, end = v.e.len - v.p - City.nodes[v.dir > 0 ? v.e.b : v.e.a].hw - 5; c.t += dt;
    /* always at least a bike's width away from the rider, on whichever side is free */
    const me = un ? -q.lat : q.lat, kerb = un ? -(hw - .8) : hw - v.W / 2 - .4, room = 1.5 + v.W / 2, near = same && Math.abs(gap) < 16 && Math.abs(kerb - me) < room, to = near ? me - Math.sign(kerb) * (room + .6) : kerb; v.lat += Math.max(-7 * dt, Math.min(7 * dt, to - v.lat));
    if (c.st !== 'yield' && (!same || end < 4 || un && gap < -3 || c.t > 14)) { if (c.asking) hooks.cancel(v); c.asking = false; c.st = 'yield'; c.t = 0; }
    if (c.st === 'yield') { v.v += ((un ? 5 : 4) - v.v) * Math.min(1, dt * 2); if (c.t > 3) { v.ctrl = null; v.tlat = v.lat; v.wrong = un; v.vmax = 7; if (ev === v) { ev = null; evWait = 7 + R() * 5; } } }
    else {
      v.v = un ? 2 : Math.max(3, Math.min(player.v + 8, player.v - (gap - 9) * .7)); if (c.st === 'enter' && (un ? gap < 62 : gap > 3 && gap < 18)) { c.st = 'block'; ask(v); }
      if (c.asking) { c.ask += dt; if (c.ask > ASK) { c.asking = false; c.hold = 1.4; c.tries++; hooks.missed(v); } } else if (c.st === 'block') { c.hold -= dt; if (c.hold <= 0) { if (c.tries >= 2) { c.st = 'yield'; c.t = 0; } else ask(v); } }
    }
    v.p += Math.max(0, v.v) * dt; if (v.p > v.e.len - 6) { v.ctrl = null; if (ev === v) { ev = null; evWait = 7 + R() * 5; } put(v); startTurn(v); return; } put(v);
  }
  function startEvent(kind) {
    return startChat(kind);
    const D = DRIVERS[kind], q = mine(), hw = q.e.hw; if (kind === 'bus' && hw < 6) return false;
    const v = make(kind === 'uncle' ? 'uncle' : kind === 'boys' ? 'racer' : D.model); v.kind = kind; v.e = q.e; list.push(v);
    if (kind === 'uncle') { v.dir = -q.dir; v.p = v.e.len - (q.p + 62); v.lat = -q.lat; v.v = 5; } else { v.dir = q.dir; v.p = kind === 'boys' ? q.p - 13 : q.p + (kind === 'bus' ? 40 : 34); v.lat = kind === 'boys' ? q.lat + (q.lat > 0 ? -2.6 : 2.6) : q.lat > hw * .4 ? hw * .1 : hw * .72; v.v = player.v; }
    for (const o of [...list]) if (o !== v && !o.ctrl && o.e === v.e) { const f = o.dir === q.dir ? o.p : o.e.len - o.p; if (f > q.p + 4 && f < q.p + 64) respawn(o); }
    v.ctrl = { st: 'enter', t: 0, tries: 0, lean: true }; put(v); ev = v; if (hooks.horn) hooks.horn(kind); return true;
  }
  function control(v, dt) {
    if (v.ctrl.chat) return chatDrive(v, dt);
    const c = v.ctrl, q = mine(), hw = v.e.hw, same = q.e === v.e; c.t += dt;
    const pp = v.dir === q.dir ? q.p : v.e.len - q.p, gap = v.kind === 'uncle' ? (v.e.len - v.p) - q.p : v.p - q.p, plat = v.kind === 'uncle' ? -q.lat : q.lat, lim = hw - v.W / 2 - .3, edgeLeft = v.e.len - v.p - City.nodes[v.dir > 0 ? v.e.b : v.e.a].hw - 6;
    const follow = (lat, r) => { lat = Math.max(-lim, Math.min(lim, lat)); const d = Math.max(-r * dt, Math.min(r * dt, lat - v.lat)); v.blink = Math.abs(lat - v.lat) > .5 ? Math.sign(lat - v.lat) : v.blink; v.lat += d; };
    if (c.st !== 'yield' && (!same || edgeLeft < 4 || gap < -16 && v.kind !== 'boys')) { if (c.st === 'block' && c.asking) hooks.cancel(v); c.st = 'yield'; c.t = 0; c.to = lim; }
    if (c.st === 'enter') {
      if (v.kind === 'uncle') { v.v = gap > 24 ? 6 : 3; follow(plat, 2.4); if (gap < 30) block(v); }
      else if (v.kind === 'boys') { v.v = gap < 11 ? player.v + 9 : Math.max(5, player.v * .5); if (gap > 5) follow(plat, 6); if (gap > 9 && Math.abs(plat - v.lat) < 1.2) block(v); if (c.t > 7) { c.st = 'yield'; c.t = 0; c.to = lim; } }
      else { v.v = Math.max(3, player.v - Math.max(-2, Math.min(7, (gap - 10) * .45))); if (gap < 26) follow(plat, 3.2); if (gap < 15 && Math.abs(plat - v.lat) < 1.3) block(v); if (c.t > 9) { c.st = 'yield'; c.t = 0; c.to = lim; } }
    } else if (c.st === 'block') {
      if (v.kind === 'uncle') { v.v = Math.max(0, Math.min(3, (gap - 6) * .6)); follow(plat, 1.8); }
      else { const D = DRIVERS[v.kind].speed * .62; v.v += (Math.max(1.5, D + (gap < 7 ? 3 : gap > 13 ? -2 : 0)) - v.v) * Math.min(1, dt * 4); follow(plat + (v.kind === 'phone' ? Math.sin(c.t * 2.2) * .9 : 0), 2.3); }
      if (c.asking) { c.ask += dt; if (c.ask > ASK) { c.asking = false; c.hold = 1.2; c.tries++; hooks.missed(v); } }
      else { c.hold -= dt; if (c.hold <= 0) { if (c.tries >= 3) leave(v); else ask(v); } }
    } else { v.v += ((v.kind === 'uncle' ? 5 : 3.2) - v.v) * Math.min(1, dt * 3); follow(c.to, 4.2); if (c.t > 3.5) { v.ctrl = null; v.blink = 0; v.tlat = v.lat; v.vmax = 7; v.wrong = v.kind === 'uncle'; if (ev === v) { ev = null; evWait = 7 + R() * 5; } } }
    if (v.wrong && !v.ctrl) { v.dir = v.dir; v.tlat = lane(v, v.e); }
    v.p += v.v * dt; if (v.p > v.e.len - 6) { v.ctrl = null; if (ev === v) { ev = null; evWait = 7 + R() * 5; } put(v); startTurn(v); return; } put(v);
  }
  const ASK = 2.4;
  const block = v => { v.ctrl.st = 'block'; v.ctrl.t = 0; ask(v); }, ask = v => { v.ctrl.asking = true; v.ctrl.ask = 0; hooks.ask(v); };
  const leave = v => { const q = mine(), hw = v.e.hw, me = v.kind === 'uncle' ? -q.lat : q.lat; v.ctrl.st = 'yield'; v.ctrl.t = 0; v.ctrl.asking = false; v.ctrl.to = v.kind === 'uncle' ? (me < 0 ? hw - 1 : me - 3.4 < -hw ? hw - 1 : me - 3.6) : me < hw - 3.6 - v.W / 2 ? hw - v.W / 2 - .3 : me - v.W / 2 - 1.8; };
  /* the game tells us how the shout went */
  function answer(ok) { const v = ev; if (!v || !v.ctrl) return; v.ctrl.asking = false; v.ctrl.tries++; if (ok && v.ctrl.chat) { v.ctrl.st = 'yield'; v.ctrl.t = 0; } else if (ok) leave(v); else v.ctrl.hold = 3; }

  /* ---------- people and the cow ---------- */
  function walk(p, t) { const s = Math.sin(t * 7); pose(p, 'legL', s * .55); pose(p, 'legR', -s * .55); pose(p, 'shinL', Math.max(0, -s) * .7); pose(p, 'shinR', Math.max(0, s) * .7); pose(p, 'armL', -s * .5, 0, .12); pose(p, 'armR', s * .5, 0, -.12); p.J.hips.position.y = .86 - Math.abs(s) * .03; }
  function people(dt, t, steps) {
    const ahead = steps && steps[0];
    for (const c of []) { /* nobody steps into the road */
      if (!c.on) { c.wait -= dt; if (c.wait < 0 && ahead && player.v > 8 && !quiet) { let far = 48 + R() * 26, st = null; for (const s of steps) { const l = Math.abs(s.s1 - s.s0); if (far < l) { st = s; break; } far -= l; } c.wait = 2.5 + R() * 5; if (!st || st.e.style === 'fly') continue; const s = st.s0 + st.dir * far; if (s < 22 || s > st.e.len - 22) continue; const q = City.at(st.e, s), side = R() < .5 ? 1 : -1; Object.assign(c, { on: true, lat: (st.e.hw + 1.5) * side, side, q, hw: st.e.hw, v: 1.5 + R() * .7, jump: 0, life: 0 }); c.p.visible = true; } continue; }
      c.life += dt; const X = c.q.x + c.q.dz * c.lat, Z = c.q.z - c.q.dx * c.lat, dx = player.x - X, dz = player.z - Z, d = Math.hypot(dx, dz);
      if (d < 3.2 + player.v * .42 && c.jump <= 0 && player.v > 2) { c.jump = .75; const l = (player.x - c.q.x) * c.q.dz - (player.z - c.q.z) * c.q.dx; c.away = c.lat > l ? 1 : -1; if (hooks.dodge) hooks.dodge(c.p); }
      if (c.jump > 0) { c.jump -= dt; c.lat += c.away * 6 * dt; c.p.position.y = c.q.y + Math.sin((1 - c.jump / .75) * Math.PI) * .9; pose(c.p, 'armL', -2.8, 0, .4); pose(c.p, 'armR', -2.8, 0, -.4); }
      else { const stop = c.lat * c.side > c.hw * .1 && d < 22 && player.v > 9; if (!stop) c.lat -= c.side * c.v * dt; c.p.position.y = c.q.y; walk(c.p, stop ? 0 : t); }
      c.p.position.x = X; c.p.position.z = Z; c.p.rotation.y = Math.atan2(-c.q.dz * c.side, c.q.dx * c.side);
      if (Math.abs(c.lat) > c.hw + 2 && c.life > 2 || c.life > 22 || d > 120) { c.on = false; c.p.visible = false; c.wait = 3 + R() * 6; }
    }
    if (cowAt === 'wait' && steps && player.v > 9 && !ev) { let far = 95; for (const s of steps) { const l = Math.abs(s.s1 - s.s0); if (far < l) { if (l - far > 25 && far > 25 && s.e.style !== 'fly') { const S = s.s0 + s.dir * far, q = City.at(s.e, S), lat = s.dir * s.e.hw * .5; cow.position.set(q.x + q.dz * lat, q.y, q.z - q.dx * lat); cow.rotation.y = Math.atan2(q.dx, q.dz) + 1.3; cow.visible = true; cowAt = 'there'; } break; } far -= l; } }
    if (cow.visible) { cow.rotation.z = Math.sin(t * 1.3) * .012; if (cowAt === 'there' && Math.hypot(cow.position.x - player.x, cow.position.z - player.z) < 40) { cowAt = 'seen'; hooks.cow(cow); } }
    for (const p of police) { const d = Math.hypot(p.position.x - player.x, p.position.z - player.z); p.visible = d < 170; if (d < 60) { pose(p, 'armR', -1.6 + Math.sin(t * 2.4) * .5, 0, -.3); pose(p, 'armL', -.2, 0, .5); } }
  }

  function update(dt, t, steps, room) {
    for (const v of [...list]) { drive(v, dt); if (v.e) show(v, t); v.g.visible = !!v.e; }
    if (order && !ev && !quiet && evQueue.length) { evWait -= dt; if (evWait < 0 && player.v > 8 && !player.off) { const q = mine(), left = q.e.len - q.p; if (left > 105 && q.p > 14 && room > 95 && q.e.style !== 'fly') { const k = evQueue.shift(); evQueue.push(k); if (!startEvent(k)) evWait = 1; } } }
    people(dt, t, steps);
  }

  /* what is the bike touching? */
  function hit(x, z, h) {
    for (const v of list) {
      if (!v.e || Math.abs(v.x - x) > 9 || Math.abs(v.z - z) > 9 || Math.abs((v.y || 0) - player.y) > 3) continue; const s = Math.sin(v.h), c = Math.cos(v.h), dx = x - v.x, dz = z - v.z, f = dx * s + dz * c, l = dx * c - dz * s, a = Math.abs(Math.cos(h - v.h)), hl = v.L / 2 + .35 + a * .75, hw = v.W / 2 + .35 + (1 - a) * .75;
      if (Math.abs(f) < hl && Math.abs(l) < hw) { const pf = hl - Math.abs(f), pl = hw - Math.abs(l), side = pl < pf, sx = side ? Math.sign(l) || 1 : 0, sf = side ? 0 : Math.sign(f) || 1, nx = c * sx + s * sf, nz = -s * sx + c * sf; const rv = (player.v * Math.sin(h) - v.v * s) * nx + (player.v * Math.cos(h) - v.v * c) * nz; if (soft(v)) return { soft: true, v, nx, nz, deep: Math.min(.06, side ? pl : pf), speed: 0 }; return { v, nx, nz, deep: side ? pl : pf, speed: -rv, side }; }
    }
    for (const P of City.rounds) { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz), r = P.post + .5; if (d < r) { const nx = dx / (d || 1), nz = dz / (d || 1); return { post: true, side: true, nx, nz, deep: r - d, speed: Math.min(3.5, -player.v * (Math.sin(h) * nx + Math.cos(h) * nz)) }; } }
    if (cow.visible) { const dx = x - cow.position.x, dz = z - cow.position.z, d = Math.hypot(dx, dz); if (d < 1.75) return { cow: true, nx: dx / d, nz: dz / d, deep: 1.75 - d, speed: -(player.v * Math.sin(h) * dx / d + player.v * Math.cos(h) * dz / d) }; }
    return null;
  }
  /* slow vehicle straight ahead of the bike during an argument */
  const blocker = () => { if (!ev || !ev.ctrl || soft(ev) || ev.ctrl.st === 'yield') return null; const s = Math.sin(player.h), c = Math.cos(player.h), dx = ev.x - player.x, dz = ev.z - player.z, f = dx * s + dz * c - ev.L / 2 - 1.1, l = Math.abs(dx * c - dz * s); return f > -1 && f < 12 && l < ev.W / 2 + .9 ? { gap: f, v: ev.kind === 'uncle' ? 0 : ev.v } : null; };
  /* how close the nearest bus is, from 0 (not heard) to 1 (beside you) */
  const busNear = () => { let k = 0; for (const v of list) if (v.type === 'bus') k = Math.max(k, 1 - (Math.hypot(v.x - player.x, v.z - player.z) - 8) / 34); return Math.min(1, k); };
  return { busNear, soft, init, reset, update, night, hit, blocker, answer, startEvent, respawn, list, ASK, walk, get ev() { return ev; }, get cow() { return cow; }, police, policeNear: () => police.some(p => Math.hypot(p.position.x - player.x, p.position.z - player.z) < 34), quiet: q => { quiet = q; }, clear() { while (list.length) kill(list[0]); ev = null; order = null; cow.visible = false; crossers.forEach(c => { c.on = false; c.p.visible = false; }); } };
})();

/* Everything that makes this a bike taxi comedy: the opening story, the auto stand at each pickup,
   the sneaking meter, the chase, and the last ride's tea-stall peace talk. */
const Drama = (() => {
  let C, stand = [], stage = null, chase = null, spy = null, scene3 = null;
  const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k)), view = { cam: null, look: null };
  const head = p => o => { p.J.head.getWorldPosition(o); o.y += .55; }, over = m => o => { o.set(m.position.x, m.position.y + 2.5, m.position.z); };
  const at = (p, a, b) => ({ x: p.px + p.dx * a + p.lx * b, z: p.pz + p.dz * a + p.lz * b });
  const init = c => { C = c; };
  function actor(look, p, a, b, ry, list) { const q = makePerson(look), w = at(p, a, b); q.position.set(w.x, p.y, w.z); q.rotation.y = ry; q.traverse(m => { m.castShadow = false; }); C.scene.add(q); list.push(q); return q; }
  function prop(o, p, a, b, ry, list) { const w = at(p, a, b); o.position.set(w.x, p.y, w.z); o.rotation.y = ry; C.scene.add(o); list.push(o); return o; }
  const drop = list => { list.forEach(o => C.scene.remove(o)); list.length = 0; };
  const annaLook = { ...PEOPLE.auto }, anna2Look = { ...PEOPLE.auto, shirt: '#b98a2a', cap: undefined, bald: true, fat: 1.25 };

  /* ---------- the auto stand beside the pickup ---------- */
  function setStand(o) {
    clear(); const p = City.place(o.pick), road = Math.atan2(p.dx, p.dz), face = p.face;
    prop(makeVehicle('auto'), p, 6, -1.4, road, stand); prop(makeVehicle('auto'), p, 9.8, -1.4, road, stand);
    actor(annaLook, p, 4, 1.1, face, stand); actor(anna2Look, p, 6.6, 1.7, face + .7, stand); actor(annaLook, p, -4.5, 1.4, face - .5, stand);
    spy = { p, seen: 0, t: 0, busy: true, spotted: false, acted: false };
  }
  function clear() { if (!C) return; drop(stand); if (chase) { drop(chase.autos); chase = null; } spy = null; UI.spy(null); }

  /* ---------- sneaking up ---------- */
  const near = () => spy && !C.run.has && Math.hypot(C.b.x - spy.p.px, C.b.z - spy.p.pz) < 36;
  function sneak(dt) {
    if (!near()) return UI.spy(null);
    spy.t -= dt; if (spy.t <= 0) { spy.busy = !spy.busy; spy.t = 2 + Math.random() * 2; }
    const v = C.b.v, rise = spy.busy ? -.15 : v > 9 ? .55 : v < 1.2 ? .25 : -.1; spy.seen = Math.max(0, Math.min(1, spy.seen + rise * dt));
    if (spy.seen >= 1 && !spy.spotted) { spy.spotted = true; C.bubble('anna', STAND.spotted, 2.6, head(stand[2]), 'them'); }
    UI.spy({ seen: spy.seen, busy: spy.busy, acted: spy.acted });
  }
  function horn() { if (near()) spy.seen = Math.min(1, spy.seen + .3); }
  function act() {
    if (!near() || spy.acted || spy.spotted) return; spy.acted = true; spy.seen = Math.max(0, spy.seen - .6);
    C.bubble('rider', STAND.act, 2.4, head(C.rider), 'rider');
  }

  /* ---------- the chase: the autos follow the path you took ---------- */
  function pickup() {
    const sneaky = spy && !spy.spotted; UI.spy(null);
    const o = C.run.order; C.bubble('friend', C.run.i ? o.talk[0][1] : { ...STAND.hello, who: o.who }, 2, head(C.friend), 'them');
    const autos = [0, 1].map(() => { const m = makeVehicle('auto'); m.visible = false; C.scene.add(m); return m; }), from = stand[0] ? stand[0].position : { x: C.b.x, y: C.b.y, z: C.b.z };
    const trail = [{ x: from.x, y: from.y, z: from.z, s: 0 }, { x: C.b.x, y: C.b.y, z: C.b.z, s: Math.hypot(C.b.x - from.x, C.b.z - from.z) }];
    drop(stand.splice(0, 2));
    chase = { t: -4.5, autos, trail, pos: [0, 0], speed: [0, 0], stop: 0, say: 0, n: 0, escaped: false, gap: 15 };
    return sneaky;
  }
  function sample(T, s) { let i = T.length - 1; while (i > 1 && T[i - 1].s > s) i--; const a = T[i - 1], b = T[i], k = Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s || 1))); return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), h: Math.atan2(b.x - a.x, b.z - a.z) }; }
  function follow(dt) {
    const c = chase, T = c.trail, L = T[T.length - 1], b = C.b, run = C.run, o = run.order; c.t += dt;
    if (c.say === 0 && !c.started) { c.started = true; C.hurry(true); C.bubble('anna', STAND.doubt, 3, over(c.autos[0]), 'them'); c.say = 3.4; }
    const d = Math.hypot(b.x - L.x, b.z - L.z); if (d > .7) T.push({ x: b.x, y: b.y, z: b.z, s: L.s + d });
    const total = T[T.length - 1].s; if (c.t < 0) return; const waiting = b.v < 1.2 && run.crash <= 0 && run.hold <= 0 && run.freeze <= 0; c.stop = waiting && !c.escaped ? c.stop + dt : 0;
    c.gap = Math.max(2.8, (c.t < 8 ? lerp(15, 3.8, c.t / 8) : 3.8 + Math.sin(c.t * 5) * .5) - c.stop * 6);
    c.autos.forEach((m, i) => {
      if (c.t < 12 && !c.escaped) { const want = total - c.gap - i * 4.6, next = Math.max(c.pos[i], Math.min(c.pos[i] + 24 * dt, want)); c.speed[i] = (next - c.pos[i]) / (dt || 1); c.pos[i] = next; }
      else { c.speed[i] = Math.max(0, c.speed[i] - 6 * dt); c.pos[i] = Math.min(total - 4, c.pos[i] + c.speed[i] * dt); } /* out of breath: slower and slower */
      const q = sample(T, c.pos[i]), side = i ? -1.1 : 1.1; m.visible = c.t < 19; m.position.set(q.x + Math.cos(q.h) * side, q.y, q.z - Math.sin(q.h) * side); m.rotation.set(0, q.h, 0);
    });
    if (o.final && c.t > 9) return 'catch';
    if (!c.escaped && !o.final && c.stop > 2 && c.gap < 4.5) { c.escaped = true; run.caught = true; C.bubble('anna', CAUGHT, 3.2, over(c.autos[0]), 'them'); UI.flash('Caught! This fare is gone'); c.t = 16; C.hurry(false); }
    if (!c.escaped && c.t >= 15) { c.escaped = true; C.bubble('anna', ESCAPE[Math.floor(Math.random() * ESCAPE.length)], 3, over(c.autos[0]), 'them'); UI.flash('Escaped!'); C.hurry(false); }
    c.say -= dt; if (!c.escaped && c.say <= 0 && c.t < 12) { const [w, l] = CHASE[(c.n++ + run.i) % CHASE.length]; c.say = 3.4; const who = w === 'cust' ? C.friend : w === 'hero' ? C.rider : null; C.bubble(w === 'cust' ? 'friend' : w === 'hero' ? 'rider' : w, l, 2.8, who ? head(who) : over(c.autos[w === 'anna2' ? 1 : 0]), who ? '' : 'them'); }
    if (c.t > 19) { drop(c.autos); chase = null; }
  }
  function ride(dt) { sneak(dt); if (chase) return follow(dt); }

  /* ---------- the stage: a tea stall on 100 Feet Road ---------- */
  function build() {
    unbuild(); const p = City.place(['H1', 'H2', .5, -1]), road = Math.atan2(p.dx, p.dz), face = p.face, list = [];
    const k = new Kit(); k.add(BOX, '#7a4a2a', 0, .5, -.9, 0, 0, 0, 2.4, 1, .7); k.add(BOX, '#d8432f', 0, 2.5, -.9, .18, 0, 0, 3.2, .12, 1.7); for (const x of [-1.45, 1.45]) k.add(CYL, '#555a60', x, 1.25, -.3, 0, 0, 0, .04, 2.5, .04);
    k.add(CYL, '#c9ccd2', -.7, 1.3, -.9, 0, 0, 0, .22, .6, .22); for (let i = 0; i < 4; i++) k.add(CYL, '#b06a35', .1 + i * .25, 1.1, -.75, 0, 0, 0, .07, .16, .07);
    k.add(BOX, '#8a5a32', 0, .74, .9, 0, 0, 0, 2.6, .12, .55); for (const x of [-1.15, 1.15]) k.add(BOX, '#5a3a22', x, .34, .9, 0, 0, 0, .12, .68, .45);
    const stall = new THREE.Group(); stall.add(k.mesh()); prop(stall, p, 0, 1.6, face, list); /* local -z is away from the road */
    prop(makeVehicle('auto'), p, -4.6, -1.5, road, list);
    const anna = actor(annaLook, p, -2.4, .3, face + .3, list), anna2 = actor(anna2Look, p, -5.6, 1.2, face - .2, list);
    stage = { p, road, face, list, anna, anna2 }; return stage;
  }
  function unbuild() { if (stage) { drop(stage.list); stage = null; } }
  function park(a, b, v) { const p = stage.p, w = at(p, a, b), r = C.b; r.x = w.x; r.z = w.z; r.y = p.y; r.h = r.vh = stage.road; r.v = v || 0; r.slope = 0; r.steer = 0; r.lean = 0; r.dir = 1; }
  const SHOTS = { wide: [1, -10, 3.3, -.5, .4, 1.2], anna: [-1.2, -3.8, 1.9, -2.4, .3, 1.45], auto: [-8.6, -4.6, 2.3, -3.6, -.4, 1.2], hero: [1.4, -4.6, 2, 3.6, -1.3, 1.35], bike: [7.4, -4, 1.4, 3.6, -1.4, 1], talk: [.2, -5.6, 1.9, 0, .7, 1.2] };
  function aim(name, drift) { const s = SHOTS[name], p = stage.p, far = innerWidth < innerHeight ? 1.7 : 1, c = at(p, s[3] + (s[0] - s[3]) * far + drift, s[4] + (s[1] - s[4]) * far), l = at(p, s[3], s[4]); view.cam = [c.x, p.y + s[2] * (far > 1 ? 1.15 : 1), c.z]; view.look = [l.x, p.y + s[5], l.z]; }

  /* the minute before the game */
  function story(done) {
    build(); park(3.6, -1.4); const total = STORY.reduce((a, s) => a + s[3], 0);
    scene3 = { kind: 'story', i: -1, t: 0, all: 0, total, done }; UI.story(() => end());
  }
  /* the last ride */
  function peace(done) {
    clear(); build(); park(4.4, -1.4); const p = stage.p, sit = (q, a) => { const w = at(p, a, .7); q.position.set(w.x, p.y + .05, w.z); q.rotation.y = stage.face; };
    const hero = actor({ ...C.look(), helmet: undefined }, p, .7, .7, stage.face, stage.list); C.rider.visible = false; stage.hero = hero; stage.sit = sit;
    scene3 = { kind: 'peace', i: -1, t: 0, all: 0, done };
  }
  function end() { const s = scene3; if (!s) return; scene3 = null; UI.clearBubble(); UI.screen(); unbuild(); C.rider.visible = true; s.done(); }
  function play(dt) {
    const s = scene3; if (!s) return; s.t -= dt; s.all += dt; const list = s.kind === 'story' ? STORY : PEACE;
    if (s.t <= 0) {
      s.i++; if (s.i >= list.length) return end(); UI.clearBubble(); const row = list[s.i], who = row[0], line = s.kind === 'story' ? row[2] : row[1];
      s.t = s.kind === 'story' ? row[3] : 4.6; s.len = s.t; s.shot = s.kind === 'story' ? row[4] : 'talk';
      if (s.kind === 'story') UI.storyCard(row[1]); else if (s.i === 2) { stage.sit(stage.anna, -.7); stage.sit(stage.hero, .7); }
      C.bubble(who === 'hero' ? 'rider' : 'anna', line, s.t - .3, head(who === 'hero' ? stage.hero || C.rider : stage.anna), who === 'hero' ? '' : 'them');
    }
    if (s.kind === 'story') UI.storyBar(s.all / s.total);
    else if (s.i >= 2) { poseRide(stage.anna, false); poseRide(stage.hero, false); }
    pose(stage.anna, 'armR', -.7 + Math.sin(s.all * 4) * .3, 0, -.2); wave(stage.anna2, s.all);
    aim(s.shot, (1 - s.t / s.len) * .5);
  }
  /* after the peace: the bike and the auto go to work side by side */
  function drive() { build(); park(-8, -2, 6); const m = makeVehicle('auto'); C.scene.add(m); stage.list.push(m); scene3 = { kind: 'drive', t: 0, m, done() {} }; }
  function roll(dt) {
    const s = scene3; s.t += dt; const a = -14 + (s.t * 5) % 40, p = stage.p; park(a, -2.2, 6); const w = at(p, a + 1.2, -5.2); s.m.position.set(w.x, p.y, w.z); s.m.rotation.y = stage.road;
    const c = at(p, a + 9, -9), l = at(p, a, -3); view.cam = [c.x, p.y + 2.8, c.z]; view.look = [l.x, p.y + 1.4, l.z];
  }
  function stopAll() { scene3 = null; unbuild(); clear(); if (C) C.rider.visible = true; }

  return { init, setStand, clear, stopAll, pickup, ride, horn, act, story, peace, drive, skip: end, play: dt => { if (scene3) scene3.kind === 'drive' ? roll(dt) : play(dt); }, view, get chase() { return chase; }, get playing() { return scene3 && scene3.kind; } };
})();

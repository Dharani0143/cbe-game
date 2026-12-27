/* Test rider. Paste into the console, or load with a script tag, then:  Bot.playAll()
   Rides every order through the real game code, without drawing, and reports the time left. */
const Bot = (() => {
  const inp = { steer: 0, brake: false }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), human = UI.read; let latNow = 0;
  const pt = (steps, far, k) => { for (const s of steps) { const l = Math.abs(s.s1 - s.s0); if (far <= l || s === steps[steps.length - 1]) { const q = City.at(s.e, s.s0 + s.dir * Math.min(far, l)), lat = s.e.hw * k * s.dir; return { x: q.x + q.dz * lat, z: q.z - q.dx * lat, s }; } far -= l; } };
  function think() {
    const b = Game.b, S = Game.steps; if (!S.length) { inp.steer = 0; return; } const hw = b.e.hw, me = b.d * b.dir; let want = .34;
    const sn = Math.sin(b.h), cs = Math.cos(b.h); let best = null; const cand = [.34, .08, .62, -.3, .85, -.6];
    const things = Traffic.list.filter(v => v.e && !Traffic.soft(v) && !(v.ctrl && v.ctrl.st !== 'yield')).map(v => ({ x: v.x, z: v.z, v: v.v, h: v.h, W: v.W, L: v.L, on: v.e === b.e && !v.turn ? { f: ((v.dir > 0 ? v.p : v.e.len - v.p) - b.s) * b.dir, l: v.lat * v.dir * b.dir } : null })); if (Math.hypot(City.plaza.x - b.x, City.plaza.z - b.z) < 40) things.push({ x: City.plaza.x, z: City.plaza.z, v: 0, h: 0, W: City.plaza.post * 2, L: 3, on: null }); if (Traffic.cow.visible) things.push({ x: Traffic.cow.position.x, z: Traffic.cow.position.z, v: 0, h: 0, W: 2.6, L: 2.6, on: (n => n.e === b.e ? { f: (n.s - b.s) * b.dir, l: n.d * b.dir } : null)(City.near(Traffic.cow.position.x, Traffic.cow.position.z)) });
    const cost = k => { let c = Math.abs(k - .34) * 2 + Math.abs(k * hw - me) * .25 + (k < 0 ? 1.5 : 0); for (const o of things) { const dx = o.x - b.x, dz = o.z - b.z, f = o.on ? o.on.f : dx * sn + dz * cs, l = o.on ? o.on.l - me : dx * cs - dz * sn, rel = b.v - o.v * Math.cos(o.h - b.h); if (f < -2 || rel < 1 && f > 0 || f > Math.max(14, rel * 2.6)) continue; if (Math.abs(l - (k * hw - me)) < o.W / 2 + 1) c += 30 / (1 + Math.max(0, f - o.L / 2) * .12); } return c; };
    for (const k of cand) { const c = cost(k); if (best === null || c < best) { best = c; want = k; } } const t = Game.run.turn, near = t && t.id !== 'back' && t.d < 20; if (near) want = Math.max(.1, want);
    if (Game.zone && Math.hypot(Game.zone.x - b.x, Game.zone.z - b.z) < 30) want = .55; const p = pt(S, 7 + b.v * .42, want), a = wrap(Math.atan2(p.x - b.x, p.z - b.z) - b.h); inp.steer = Math.max(-1, Math.min(1, -a * 2.6)); inp.brake = t && t.id !== 'back' && Math.abs(t.a) > 45 && t.d < 24 && b.v > 9.5 || Math.abs(a) > .8 && b.v > 6 || best > 12 && b.v > 5;
    const v = Traffic.ev; if (v && v.ctrl && v.ctrl.asking && v.ctrl.ask / Traffic.ASK > .4) Game.shout(Traffic.policeNear() ? 0 : DRIVERS[v.kind].best);
  }
  function order(i, max = 130) {
    const r = Game.run; Game.shuffle = false; UI.read = () => inp; Game.manual = true; if (i) { const p = City.place(ORDERS[i - 1].drop); Game.b.e = p.e; Game.b.s = p.s; } r.i = i; r.money = ORDERS.slice(0, i).reduce((a, o) => a + o.pay, 0); Game.nextOrder(); document.querySelector('#order .big').click(); let t = 0, got = 0, crashes = 0, was = 0, slow = 0, lost = {}, shouts = r.good || 0, log = [];
    while (Game.state === 'ride' && t < max) { think(); Game.step(1 / 60); t += 1 / 60; if (Game.b.v < 9 && r.crash <= 0) { const k = r.freeze > 0 ? 'police' : r.hold > 0 ? 'pickup' : Traffic.ev && Traffic.ev.ctrl ? Traffic.ev.kind : 'other'; lost[k] = (lost[k] || 0) + 1 / 60; } if (r.has && !got) got = t; if (Game.b.v < 3 && r.crash <= 0) { slow += 1 / 60; if (slow > 2.5) { slow = -99; log.push(['stuck', Math.round(t), Game.b.e.id, Math.round(Game.b.s), Traffic.ev ? Traffic.ev.kind + (Traffic.ev.ctrl || {}).st : '']); } } else slow = 0; if (r.crash > 0 && !was) { crashes++; log.push([Math.round(t), Game.b.e.id, r.hitBy]); r.hitBy = 'wall'; } was = r.crash > 0; }
    return { order: i + 1, state: Game.state, used: +t.toFixed(1), left: +r.time.toFixed(1), pickup: +got.toFixed(1), crashes, at: log, shouts: (r.good || 0) - shouts, hits: r.hits, lost: Object.entries(lost).map(q => q[0] + ' ' + q[1].toFixed(0)).join(', ') };
  }
  /* finish the door scene so the next order starts from the right place */
  const settle = () => { for (let i = 0; i < 6 && Game.state === 'door'; i++) document.querySelector('#talk') ? document.querySelector('#talk').click() : 0; };
  /* several tries of each order: time used on rides without a crash, and how often it is finished */
  function table(n = 5) { return ORDERS.map((o, i) => { if (!i) Game.begin(); const L = Array.from({ length: n }, () => order(i)), clean = L.filter(x => !x.crashes && x.state !== 'out'); return { order: i + 1, clean: clean.map(x => x.used), withCrash: L.filter(x => x.crashes).map(x => [x.used, x.crashes, x.state, ...x.at.map(a => a.join('@'))]) }; }); }
  function playAll(from = 0) { const out = []; for (let i = from; i < 9; i++) { const o = order(i); out.push(o); if (o.state === 'out' || o.state === 'ride') break; settle(); } return out; }
  return { order, playAll, table, think, inp, settle, free() { UI.read = human; Game.manual = false; } };
})();

/* Plays the real game code with no browser and no drawing:  node tests/sim.js [tries]
   Prints the time a clean ride takes on each order, and checks the fixed rules. */
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..'), part = process.argv[2] === '--part' ? process.argv[3] : null, tries = +process.argv[part ? 4 : 2] || 6;
if (!part) { /* run the parts side by side */
  const { execFile } = require('child_process'), jobs = [...ORDER_PARTS(), 'rules', 'game', 'shout'], out = {}; let left = jobs.length, fail = 0; const queue = [...jobs];
  const next = () => { const j = queue.shift(); if (j) execFile(process.execPath, [__filename, '--part', j, tries], { timeout: 150000 }, (e, so, se) => { out[j] = so + se; if (e) fail++; left--; if (!left) { jobs.forEach(k => process.stdout.write(out[k])); console.log(fail ? '\n' + fail + ' part(s) failed' : '\nAll checks passed'); process.exit(fail ? 1 : 0); } next(); }); };
  for (let i = 0; i < Math.max(1, Math.min(6, require('os').cpus().length - 1)); i++) next(); return;
}
function ORDER_PARTS() { return ['1', '2', '3', '4', '5', '6', '7', '8', '9']; }
const any = () => { const f = function () {}; return new Proxy(f, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k === 'width' || k === 'height' || /^(offset|client)/.test(String(k)) ? 100 : k === Symbol.iterator ? function* () {} : k in t && k !== 'name' && k !== 'length' ? t[k] : (t[k] = any()), set: (t, k, v) => { t[k] = v; return true; }, apply: () => any(), construct: () => any() }); };
const el = () => { const e = any(); e.querySelectorAll = () => []; e.toggle = () => {}; return e; }, els = {}, store = {};
const doc = { querySelector: q => els[q] || (els[q] = el()), getElementById: q => el(), createElement: () => el(), addEventListener() {}, documentElement: {}, body: el(), hidden: false, fonts: { load: async () => [] } };
const g = { console, Math, document: doc, performance, navigator: { hardwareConcurrency: 8 }, matchMedia: () => ({ matches: false }), localStorage: { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = v; } }, addEventListener() {}, requestAnimationFrame() {}, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, location: { href: '', host: '' }, setTimeout: (f, t) => t < 100 ? setTimeout(f, t) : 0, clearTimeout, setInterval: () => 0, URL, Event: class {} }; g.window = g.self = g; const ctx = vm.createContext(g), run = (code, name) => vm.runInContext(code, ctx, { filename: name }), file = f => run(fs.readFileSync(path.join(root, f), 'utf8'), f);
file('lib/three.min.js'); run(`THREE.WebGLRenderer = function () { return { domElement: { clientWidth: 1280, clientHeight: 720, width: 1280, height: 720 }, shadowMap: {}, setPixelRatio() {}, getPixelRatio: () => 1, setSize() {}, getSize: v => v.set(1280, 720), render() {} }; };`);
for (const f of ['data', 'surfaces', 'models', 'city', 'traffic', 'audio', 'voice', 'ui', 'party']) file('js/' + f + '.js');
run(`var LOG = {}; UI.order = (o, i, go) => { LOG.go = go; }; UI.talk = f => { LOG.next = f; }; UI.delivered = (o, n, left, tip, money, go) => { LOG.done = { n, left, tip, money, go }; }; UI.out = (why, l, r) => { LOG.out = { why, r }; }; UI.ending = () => { LOG.ending = true; }; UI.screen = UI.start = UI.learn = UI.flash = UI.map = UI.bubble = UI.placeBubbles = UI.hud = () => {}; UI.askTime = () => {};`);
file('js/game.js'); run('Game.shuffle = ' + (part === 'game')); // the whole game is played in a random order
setTimeout(() => {
  run(fs.readFileSync(path.join(root, 'tests/bot.js'), 'utf8').replace("document.querySelector('#order .big').click()", 'LOG.go()'), 'bot.js');
  let bad = 0; const check = (ok, text) => { if (!ok) bad++; console.log((ok ? 'PASS  ' : 'FAIL  ') + text); };
  if (+part) { const rows = run(`[${part - 1}].map(i => Array.from({ length: ${tries} }, () => { if (!i) Game.begin(); return Bot.order(i); }))`);
  rows.forEach(L => { const i = part - 1; const clean = L.filter(x => !x.crashes && x.state !== 'out'); console.log(`${i + 1}  clean: ${clean.map(x => x.used).join(' ') || 'none'}   other: ${L.filter(x => !clean.includes(x)).map(x => `${x.used} ${x.state} [${x.at.map(a => a.join('@')).join(', ')}] slow: ${x.lost}`).join('; ')}`); if (clean.length) { const m = clean.map(x => x.left).sort((a, b) => a - b)[clean.length >> 1]; check(m >= 15 && m <= 45, `order ${i + 1}: usual clean ride leaves ${m} s (wanted 15 to 45)`); } else check(false, `order ${i + 1}: no clean ride`); }); }
  if (part === 'rules') {
  check(run('ORDERS.reduce((a, o) => a + o.pay, 0) === TICKET'), 'the eight orders pay exactly 3,000');
  const T = run(`(() => { Game.begin(); LOG.go(); UI.read = () => ({ steer: 0, brake: true }); LOG.out = null; let n = 0; while (Game.state === 'ride' && n < 9000) { Game.step(1 / 60); n++; } return { n, s: Game.state, t: Game.run.time }; })()`); check(T.s === 'out' && T.t === 0 && Math.abs(T.n / 60 - 120) < .03, `OUT at 0:00 after ${(T.n / 60).toFixed(2)} s`);
  }
  if (part === 'game') {
  const W = run(`(() => { let best = 0; for (let a = 0; a < 12 && !LOG.ending; a++) { Game.begin(); LOG.out = null; UI.read = () => Bot.inp; for (let k = 0; k < 9; k++) { LOG.go(); let n = 0; while (Game.state === 'ride' && n++ < 9000) { Bot.think(); Game.step(1 / 60); } if (Game.state === 'out') break; best = Math.max(best, k + 1); if (Game.state === 'party') { for (let i = 0; i < 6000 && !LOG.ending; i++) Game.tickAll(1 / 60); break; } for (let i = 0; i < 2000 && Game.state === 'door'; i++) Game.tickAll(1 / 60); if (Game.state !== 'done') return 'stuck at the door of ' + (k + 1); LOG.money = LOG.done.money; LOG.done.go(); } LOG.tries = a + 1; } return LOG.ending ? 'finished' : 'best ' + best; })()`);
  check(W === 'finished', `one whole game from order 1 to the going-home scene: ${W}, attempt ${run('LOG.tries')}, jar ${run('LOG.money')}`);
  }
  if (part === 'rules') {
  const C = run(`(() => { const r = Game.run, p = City.place(ORDERS[2].drop); Game.b.e = p.e; Game.b.s = p.s; r.i = 3; Game.nextOrder(); LOG.go(); r.has = true; LOG.out = null; let n = 0; for (let k = 0; k < 3 && Game.state === 'ride'; k++) { Game.hurt(); while (r.crash > 0 && Game.state === 'ride') Game.step(1 / 60); n++; } return n + ' ' + Game.state; })()`); check(C === '3 out', `cake: OUT after ${C}`);
  }
  if (part === 'shout') {
  const S = run(`(() => { const out = {}; Game.begin(); Game.manual = true; for (const k in DRIVERS) for (const l of [0, 1, 2]) { let ok = 0, seen = 0; for (let a = 0; a < 4 && !seen; a++) { Game.begin(); Game.b.e = City.byId['CC1-CC2']; Game.b.s = 30; Game.nextOrder(); LOG.go(); UI.read = () => Bot.inp; Traffic.clear(); let n = 0; while (Game.b.v < 10 && n++ < 600) { Bot.think(); Game.step(1 / 60); } Game.run.good = 0; Traffic.startEvent(k); n = 0; while (n++ < 900 && Game.state === 'ride') { const v = Traffic.ev; if (v && v.ctrl && v.ctrl.asking && v.ctrl.ask > 1) { seen = 1; Game.shout(l); break; } const real = Game.shout; Bot.inp.steer = 0; Bot.inp.brake = false; Game.step(1 / 60); } ok = Game.run.good || 0; } out[k + SHOUT_NAMES[l]] = seen ? ok : 'not asked'; } return out; })()`);
  for (const k of ['bus', 'auto', 'uncle', 'phone', 'boys']) { const best = run(`DRIVERS.${k}.best`), r = run('SHOUT_NAMES').map(n => S[k + n]); check(r.every((v, i) => v === (i === best ? 1 : 0)), `${k}: Polite ${r[0]}, Hot ${r[1]}, Full fire ${r[2]}`); }
  }
  process.exit(bad ? 1 : 0);
}, 400);

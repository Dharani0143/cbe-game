/* Spoken lines. Every line in data.js has one speaker, and a file made for it by tools/voices.js (voice/ai).
   A recording of your own (voice/own) replaces the computer voice. voice/list.js lists what exists. */

const Voice = (() => {
  const book = [], byText = new Map();   // book = every spoken line: { id, who, line }
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const add = (who, l) => { if (!l || byText.has(l.ta)) return; const e = { id: who + '-' + hash(l.ta), who, line: l }; byText.set(l.ta, e); book.push(e); };
  SHOUTS.forEach(x => x.forEach(l => add('hero', l)));
  for (const k in DRIVERS) { const w = k === 'bus' ? 'conductor' : k; DRIVERS[k].reply.forEach(l => add(w, l)); DRIVERS[k].ok.forEach(l => add(w, l)); }
  ORDERS.forEach(o => [...o.talk, ...o.end].forEach(([w, l]) => add(w === 'cust' ? o.who : w, l)));
  for (const k in LINES) [].concat(LINES[k]).forEach(l => add(k === 'police' ? 'police' : 'hero', l));
  for (const k in NOTE) add('hero', NOTE[k]);
  STORY.forEach(([w, , l]) => add(w, l)); PEACE.forEach(([w, l]) => add(w, l));
  add('student', STAND.hello); add('hero', STAND.hush); add('anna', STAND.doubt); add('hero', STAND.act); add('anna', STAND.spotted); add('hero', STAND.otp);
  CHASE.forEach(([w, l]) => add(w === 'cust' ? 'student' : w, l)); ESCAPE.forEach(l => add('anna', l)); add('anna', CAUGHT);

  const files = typeof VOICE_FILES === 'undefined' ? {} : VOICE_FILES, ready = {}, asked = {}; let on = true, now = null;
  try { on = localStorage.getItem('mve-voice') !== '0'; } catch (e) { /* private window */ }
  const find = l => { const e = l && byText.get(l.ta); return e && files[e.id] ? e.id : null; };
  function fetchOne(id) {
    return asked[id] || (asked[id] = fetch('voice/' + files[id][0]).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => Sound.decode(b)).then(b => { ready[id] = b; return b; }).catch(() => null));
  }
  /* after the first tap: fetch every voice quietly, three at a time */
  let started = false; function load() { if (started || !on) return; started = true; const q = book.map(e => e.id).filter(id => files[id]), next = () => { const id = q.shift(); if (id) fetchOne(id).then(next); }; for (let i = 0; i < 3; i++) next(); }
  function stop() { if (!now) return; const n = now; now = null; if (n.src) n.src.stop(); Sound.duck(false); }
  /* speaks the line and returns how many seconds it lasts, or 0 when there is no voice for it */
  function say(l, phone) {
    if (!l || !on || !Sound.on || !Sound.live) { if (l) stop(); return 0; } const id = find(l); stop(); if (!id) return 0;
    const sec = files[id][1], me = now = { src: null, end: Sound.time + sec };
    const over = () => { if (now === me) stop(); }, play = buf => { if (now !== me) return; if (!buf) { stop(); return; } me.end = Sound.time + buf.duration; Sound.duck(true); me.src = Sound.speak(buf, phone, over); };
    if (ready[id]) play(ready[id]); else { const t = Sound.time; fetchOne(id).then(x => Sound.time - t < .8 ? play(x) : over()); } return sec;
  }
  return { book, files, say, stop, load, has: l => !!(on && Sound.on && Sound.live && find(l)), get left() { return now ? Math.max(0, now.end - Sound.time) : 0; }, get any() { return Object.keys(files).length > 0; }, get on() { return on; },
    toggle() { on = !on; try { localStorage.setItem('mve-voice', on ? '1' : '0'); } catch (e) { /* ignore */ } if (on) load(); else stop(); return on; } };
})();

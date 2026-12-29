/* Screens, timer, jar, map, speech bubbles and touch buttons */

const UI = (() => {
  const $ = q => document.querySelector(q), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const save = { get(k, d) { try { const v = localStorage.getItem('trp-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('trp-' + k, JSON.stringify(v)); } catch (e) { /* private window */ } } };
  let script = save.get('script', 'ta');
  const words = l => script === 'ta' ? l.ta : l.tl, rupee = n => '₹' + Number(n).toLocaleString('en-IN');
  const isTouch = matchMedia('(pointer: coarse)').matches; if (isTouch) document.body.classList.add('touch');

  /* ---------- screens ---------- */
  function screen(id, html, on = {}, cls = '') {
    $('#screens').innerHTML = id ? `<section class="scr ${cls}" id="${id}">${html}</section>` : ''; const s = $('#screens .scr'); if (!s) return null;
    for (const k in on) s.querySelectorAll(k).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); on[k](e, b); })); const f = s.querySelector('.big'); if (f && !isTouch) f.focus({ preventScroll: true }); return s;
  }
  const say = l => `<div class="say"><b>${esc(words(l))}</b><small>${esc(l.en)}</small></div>`;
  const voiceBtn = c => Voice.any ? `<button class="${c} vce">Voices: ${Voice.on ? 'on' : 'off'}</button>` : '', flipVoice = (e, b) => { b.textContent = 'Voices: ' + (Voice.toggle() ? 'on' : 'off'); };
  /* TRAPIDO's own mark: a violet tile with a T made of handlebars */
  const LOGO = '<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="18" fill="#5b2bd1"/><path d="M13 21h38M32 21v30" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="13" cy="21" r="6" fill="#35e0b0"/><circle cx="51" cy="21" r="6" fill="#35e0b0"/></svg>';
  const load = t => screen('load', `<div><b>${esc(t)}</b></div>`);
  /* loading: our picture, the Coimbatore Local board and a count from 0 to 100, then straight to the story.
     Browsers play nothing before a tap, so a tap any time while loading turns sound on; without one, we ask at 100 */
  const heading = () => `<header><h1>${LOGO}<span data-t="TRAPIDO">TRAPIDO</span></h1><p class="tag">Coimbatore’s bike taxi comedy</p></header>`;
  function loaded(done) {
    const s = $('#splash'); if (!s || !s.addEventListener) return done();
    const num = s.querySelector('.num'), bar = s.querySelector('.loader i'), bike = s.querySelector('.loader svg'), hint = s.querySelector('p'); s.querySelector('h1').innerHTML = LOGO + '<span data-t="TRAPIDO">TRAPIDO</span>';
    let tapped = false, full = false, over = false; const t0 = performance.now();
    const go = () => { if (over) return; over = true; removeEventListener('keydown', tap); setTimeout(() => { s.remove(); done(); }, 200); };
    const tap = () => { Sound.start(); if (!Sound.on) Sound.toggle(); if (!Voice.on) Voice.toggle(); tapped = true; if (full) go(); else hint.textContent = '🔊 Sound is on'; };
    s.addEventListener('pointerdown', tap); addEventListener('keydown', tap);
    const id = setInterval(() => { const n = Math.min(100, Math.floor((performance.now() - t0) / 40)); num.innerHTML = '<b>' + n + '</b>%'; bar.style.width = n + '%'; bike.style.left = `calc(${n}% - ${n * .9}px)`; if (n < 100) return; clearInterval(id); full = true; if (tapped) go(); else { hint.textContent = '🔊 Tap to watch the story'; hint.className = 'ask'; } }, 40);
  }
  /* the opening story: a card on top, a bar for the minute, and Skip */
  function story(skip) {
    const s = screen('story', `<p class="chap"></p><div class="sbar"><i></i></div><p class="tapme">${Sound.live ? '' : '🔊 Tap for sound'}</p><button class="big skip">Skip ⏭</button>`, { '.skip': () => { Sound.start(); skip(); } });
    s.addEventListener('pointerdown', () => { Sound.start(); const t = s.querySelector('.tapme'); if (t) t.textContent = ''; });
  }
  const storyCard = t => { const e = $('#story .chap'); if (e) e.textContent = t; };
  const storyBar = k => { const e = $('#story .sbar i'); if (e) e.style.width = Math.min(100, k * 100) + '%'; };
  /* how suspicious the auto drivers are while you sneak up */
  let spied = '';
  function spy(d) {
    const e = $('#spy'), key = d ? Math.round(d.seen * 40) + '' + d.busy + d.acted : ''; if (key === spied) return; spied = key; e.hidden = !d; if (!d) return;
    e.querySelector('i').style.width = d.seen * 100 + '%'; e.querySelector('span').textContent = d.seen >= 1 ? 'Spotted!' : d.busy ? 'Busy with tea. Go in!' : 'They are looking. Slow!'; e.querySelector('button').disabled = d.acted || d.seen >= 1;
  }
  /* the Start page: the same picture, one big Start, and the rest kept small */
  function start(on, best) {
    const ta = script === 'ta';
    screen('title', `<img class="bg" alt="" src="img/title.jpg"><div class="side">${heading()}<div class="menu"><button class="big play"><i>▶</i> START RIDE</button>
      <nav><button class="realbtn">✨ Real sample</button><button class="themap">🗺 Full map</button><button class="learn">Practice</button><button class="how">How to play</button><button class="again">Story</button><button class="shop">Garage</button><button class="cred">Credits</button></nav>
      <nav class="set"><button data-s="ta" aria-pressed="${ta}">Lines: Tamil script</button><button data-s="tl" aria-pressed="${!ta}">Lines: English letters</button><button class="snd">Sound: ${Sound.on ? 'on' : 'off'}</button>${isTouch ? `<button class="tlt">Tilt steering: ${tiltOn || save.get('tilt', false) ? 'on' : 'off'}</button>` : ''}${voiceBtn('link')}${best ? `<span>Best: ${best} of 6 rides</span>` : ''}</nav>
      <small>This is only a game. Ride safely and wear a helmet.</small></div></div>`,
      { '.play': () => { if (isTouch && !tiltOn && save.get('tilt', false)) tiltStart(); on.play(); }, '.tlt': (e, b) => { flipTilt(); b.textContent = 'Tilt steering: ' + (save.get('tilt', false) ? 'on' : 'off'); }, '.learn': () => { if (isTouch && !tiltOn && save.get('tilt', false)) tiltStart(); on.learn(); }, '.themap': () => MapView.open(() => start(on, best)), '.realbtn': () => Real.open(() => start(on, best)), '.shop': on.shop, '.cred': on.credits, '.again': on.story, '.how': () => how(() => start(on, best)), '.snd': (e, b) => { b.textContent = 'Sound: ' + (Sound.toggle() ? 'on' : 'off'); }, '.vce': flipVoice, '[data-s]': (e, b) => { script = b.dataset.s; save.set('script', script); start(on, best); } });
  }
  const how = back => screen('how', `<div class="card"><header><h2>How to play</h2><p>Six rides. Do not let the auto drivers catch you.</p></header><div class="in"><div class="rows"><div><span>Each ride</span><b>Pick up and drop in 2:00</b></div><div><span>At the auto stand</span><b>Slow is safe. Fast, horn or waiting is noticed</b></div><div><span>Act</span><b>${isTouch ? 'Tap the button' : 'E or click'}, once a ride</b></div><div><span>Chase</span><b>Keep riding for 15 seconds. Do not stop</b></div><div><span>Steer</span><b>${isTouch ? 'Tilt, or slide left thumb' : 'A D or arrow keys'}</b></div><div><span>Boost</span><b>${isTouch ? 'Hold BOOST' : 'Shift or W'}</b></div><div><span>Brake</span><b>${isTouch ? 'Hold the red button' : 'S or down arrow'}</b></div></div><div class="btns"><button class="big">Got it</button></div></div></div>`, { '.big': back }, 'dim');
  const credits = back => screen('credits', `<div class="card"><header><h2>Credits</h2></header><div class="in"><ul><li>Road layout based on map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>, ODbL. Streets and flyovers are at their real places and size; buildings and shops are invented.</li><li>3D engine: Three.js r128, MIT licence.</li><li>Font: Baloo Thambi 2 by EkType, SIL Open Font License.</li><li>The computer-made voices use <a href="https://huggingface.co/sulabhkatiyar/indic-tiny-tts-tamil" target="_blank" rel="noopener">Indic Tiny TTS Tamil</a> by Sulabh Katiyar, trained on the <a href="https://huggingface.co/datasets/ai4bharat/Rasa" target="_blank" rel="noopener">Rasa</a> recordings by AI4Bharat, both <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Pitch and speed were changed for each character. No real person is speaking or being copied.</li><li>Bike, people, vehicles, buildings, sounds and music were made for this game.</li><li>All shop names, the hotel and the people are invented.</li></ul><div class="btns"><button class="big">Back</button></div></div></div>`, { '.big': back }, 'dim');
  const garage = (items, tips, on) => screen('garage', `<div class="card"><header><h2>Garage</h2><p>Tips saved: <b>${rupee(tips)}</b>. Fast deliveries earn tips.</p></header><div class="in"><div class="items">${items.map(g => `<div><h3>${g.title}</h3><div class="opts">${g.list.map(i => `<button class="opt ${i.own ? '' : 'lock'}" data-g="${g.id}" data-i="${i.id}" aria-pressed="${i.on}">${i.color ? `<i style="background:${i.color}"></i>` : ''}<span>${i.name}${i.own ? '' : `<br>${rupee(i.cost)}`}</span></button>`).join('')}</div></div>`).join('')}</div><div class="btns"><button class="big">Done</button></div></div></div>`, { '.big': on.back, '.opt': (e, b) => on.pick(b.dataset.g, b.dataset.i) }, 'dim');
  const order = (o, i, go) => screen('order', `<div class="card"><header><p>${LOGO}TRAPIDO · Ride ${i + 1} of 6. New request!</p><h2>${esc(o.name)}</h2></header><div class="in"><div class="trip"><i></i><div><span>Pick up · ${esc(o.man)}</span><b>${esc(o.from)}</b></div><i class="to"></i><div><span>Drop</span><b>${esc(o.to)}</b></div></div>${say(o.talk[0][1])}<div class="pay"><b>${rupee(o.pay)}</b><span>${esc(o.note)}</span></div><div class="btns"><button class="big">Accept ride</button></div></div></div>`, { '.big': go }, 'dim');
  const delivered = (o, n, left, tip, money, go) => { const paid = o.pay && !o.lost; screen('done', `<div class="card"><header><h2>${paid ? 'Ride done! ★★★★★' : 'Ride done, fare gone!'}</h2><p>${esc(o.name)}, with ${left} seconds to spare</p></header><div class="in"><div class="rows"><div><span>Fare</span><b>+${rupee(paid ? o.pay : 0)}</b></div><div><span>Speed tip for the garage</span><b>+${rupee(tip)}</b></div><div><span>Earned today</span><b>${rupee(money)}</b></div></div>${say(NOTE[n])}<div class="btns"><button class="big">Next ride</button></div></div></div>`, { '.big': go }, 'dim'); };
  const out = (why, line, r, on) => screen('out', `<div class="card"><header><h2>OUT!</h2><p>${esc(why)}</p></header><div class="in">${say(line)}<div class="rows"><div><span>Rides finished</span><b>${r.n} of 6</b></div><div><span>Earned</span><b>${rupee(r.money)}</b></div><div><span>Best so far</span><b>${r.best} of 6</b></div></div><div class="btns"><button class="big">Try again</button><button class="sec share">Share</button><button class="sec home">Home</button></div></div></div>`, { '.big': on.again, '.share': on.share, '.home': on.home });
  const paused = on => screen('paused', `<div class="card"><header><h2>Paused</h2><p>The clock has stopped too.</p></header><div class="in"><div class="rows"><div><span>Steer</span><b>${isTouch ? 'Slide left thumb' : 'A D or arrow keys'}</b></div><div><span>Brake</span><b>${isTouch ? 'Hold the red button' : 'S or down arrow'}</b></div><div><span>Horn</span><b>${isTouch ? 'Tap horn' : 'H'}</b></div><div><span>Shout</span><b>${isTouch ? 'Tap a button' : '1, 2, 3'}</b></div></div><div class="btns"><button class="big">Carry on</button><button class="sec snd">Sound: ${Sound.on ? 'on' : 'off'}</button>${voiceBtn('sec')}<button class="sec home">Quit</button></div></div></div>`, { '.big': on.go, '.home': on.home, '.vce': flipVoice, '.snd': (e, b) => { b.textContent = 'Sound: ' + (Sound.toggle() ? 'on' : 'off'); } }, 'solid');
  const learn = (t, sub, skip) => screen('learn', `<div><b>${esc(t)}</b>${esc(sub)}<br><button class="sec">Skip practice</button></div>`, { button: skip });
  const talk = next => { const s = screen('talk', `<p>${isTouch ? 'Tap' : 'Click or press Enter'} to continue</p>`); s.addEventListener('click', next); return s; };
  const ending = (r, on) => screen('ending', `<div><h2>Friends at last!</h2><p>Bike and auto go to work together. You earned ${rupee(r.money)} today.</p><div class="btns"><button class="big share">Share</button><button class="sec again">Play again</button><button class="sec home">Home</button></div></div>`, { '.share': on.share, '.again': on.again, '.home': on.home });
  function share(cv, text, back) {
    const s = screen('share', `<div class="card"><header><h2>Share</h2></header><div class="in"><img alt="Your share card" src="${cv.toDataURL('image/jpeg', .88)}"><div class="btns"><button class="big">Share</button><button class="sec save">Save picture</button><button class="sec back">Back</button></div></div></div>`, {
      '.big': (e, b) => cv.toBlob(async bl => { const file = new File([bl], 'trapido.png', { type: 'image/png' }), d = { text, files: [file] }; try { if (navigator.canShare && navigator.canShare(d)) await navigator.share(d); else if (navigator.share && isTouch) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); b.textContent = 'Text copied'; } } catch (x) { if (x.name !== 'AbortError') b.textContent = 'Use Save picture'; } }),
      '.save': () => { const a = document.createElement('a'); a.download = 'trapido.png'; a.href = cv.toDataURL('image/png'); a.click(); }, '.back': back }, 'dim'); return s;
  }

  /* ---------- share picture ---------- */
  function wrap(g, t, x, y, w, lh) { let line = ''; for (const k of t.split(' ')) { if (g.measureText(line + k).width > w && line) { g.fillText(line.trim(), x, y); y += lh; line = ''; } line += k + ' '; } g.fillText(line.trim(), x, y); return y + lh; }
  function card(money, line, photo, won) {
    const c = document.createElement('canvas'); c.width = c.height = 1080; const g = c.getContext('2d'), F = '"Baloo Thambi 2","Nirmala UI",sans-serif'; g.fillStyle = '#b3121d'; g.fillRect(0, 0, 1080, 1080); g.fillStyle = '#fff5dd'; g.fillRect(0, 610, 1080, 330); g.fillStyle = '#ffd21f'; g.fillRect(0, 590, 1080, 24); g.fillRect(0, 936, 1080, 14);
    if (photo) { const s = Math.max(1080 / photo.width, 590 / photo.height), w = photo.width * s, h = photo.height * s; g.save(); g.beginPath(); g.rect(0, 0, 1080, 590); g.clip(); g.drawImage(photo, (1080 - w) / 2, (590 - h) / 2, w, h); g.restore(); }
    g.lineJoin = 'round'; g.textBaseline = 'alphabetic'; g.font = `800 84px ${F}`; g.strokeStyle = '#6f0a13'; g.lineWidth = 20; const T = 'TRAPIDO'; g.strokeText(T, 44, 566); g.fillStyle = '#ffd21f'; g.fillText(T, 44, 566);
    g.fillStyle = '#1c1210'; g.font = `800 54px ${F}`; let y = wrap(g, won ? 'I rode all day and made friends with the autos. Can you?' : `I earned ${rupee(money)} before I was out. Can you do better?`, 48, 690, 984, 58); g.fillStyle = '#b3121d'; g.font = `700 42px ${F}`; wrap(g, '“' + words(line) + '”', 48, y + 22, 984, 50);
    g.fillStyle = '#fff5dd'; g.font = `700 38px ${F}`; g.fillText(/^https?:/.test(location.href) && !/localhost|127\.0/.test(location.host) ? location.host + location.pathname.replace(/\/(index\.html)?$/, '') : 'A Kovai bike comedy', 48, 1030); return c;
  }
  const shareText = (money, won) => (won ? 'I rode all day in TRAPIDO and made friends with the autos. Can you?' : `I earned ${rupee(money)} in TRAPIDO. Can you do better?`) + (/^https?:/.test(location.href) ? ' ' + location.origin + location.pathname : '');

  /* ---------- ride display ---------- */
  const E = { hud: $('#hud'), time: $('#time'), board: $('#board'), dest: $('#destword'), money: $('#money'), fill: $('#jarfill'), anger: $('#anger'), au: $('#anger u'), turn: $('#turn'), ta: $('#turn svg'), tb: $('#turn b'), speed: $('#speed b'), cake: $('#cake'), touch: $('#touch') };
  const last = {}, put = (k, v, f) => { if (last[k] !== v) { last[k] = v; f(v); } };
  function hud(d) {
    const s = Math.ceil(d.time); put('t', s, v => { E.time.textContent = Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0'); }); put('low', d.time < 30, v => E.board.classList.toggle('low', v)); put('dest', d.dest, v => { E.dest.textContent = v; });
    put('m', d.money, v => { E.money.textContent = rupee(v); E.fill.setAttribute('y', 75 - 59 * Math.min(1, v / TICKET)); }); put('a', Math.round(d.anger * 50), v => { E.au.style.width = v * 2 + '%'; E.anger.classList.toggle('full', d.hoarse); });
    put('v', Math.round(d.v * 3.6), v => { E.speed.textContent = v; }); put('ck', d.cake, v => { E.cake.hidden = v === null; if (v !== null) E.cake.textContent = 'Cake: ' + (v ? v + (v > 1 ? ' hits left' : ' hit left') : 'ruined'); });
    put('tr', d.turn ? Math.round(d.turn.a / 5) + ',' + Math.round(d.turn.d / 5) : '', () => { E.turn.style.opacity = d.turn ? 1 : 0; if (d.turn) { E.ta.style.transform = `rotate(${d.turn.a}deg)`; E.tb.textContent = d.turn.d > 8 ? Math.round(d.turn.d / 5) * 5 + ' m' : ''; } });
  }
  const mapC = $('#map'), mg = mapC.getContext('2d');
  function map(b, steps, mark, others) {
    const k = 300 / 330, W = 300; mg.setTransform(1, 0, 0, 1, 0, 0); mg.fillStyle = '#39523b'; mg.fillRect(0, 0, W, W); mg.translate(W / 2, W * .62); mg.rotate(b.h - Math.PI); mg.scale(k, k); mg.translate(-b.x, -b.z); mg.lineCap = mg.lineJoin = 'round';
    const line = (e, s0, s1) => { mg.beginPath(); const n = Math.max(1, Math.ceil(Math.abs(s1 - s0) / 14)); for (let i = 0; i <= n; i++) { const c = City.at(e, s0 + (s1 - s0) * i / n); i ? mg.lineTo(c.x, c.z) : mg.moveTo(c.x, c.z); } mg.stroke(); };
    const seen = City.edges.filter(e => { const p = e.pts[e.pts.length >> 1]; return Math.hypot(p.x - b.x, p.z - b.z) < 260 + e.len / 2; }); mg.strokeStyle = '#e9e0cc'; for (const e of seen) { mg.lineWidth = e.hw * 1.9; line(e, 0, e.len); } mg.strokeStyle = '#e0202c'; for (const e of seen) if (e.closed) { mg.lineWidth = 7; line(e, 12, e.len - 12); }
    mg.strokeStyle = '#1769ff'; mg.lineWidth = 11; if (steps) for (const s of steps) line(s.e, s.s0, s.s1); mg.fillStyle = '#5a5148'; for (const o of others) if (o.e) { mg.beginPath(); mg.arc(o.x, o.z, 4, 0, 7); mg.fill(); }
    if (mark) { let dx = mark.x - b.x, dz = mark.z - b.z; const d = Math.hypot(dx, dz), m = Math.min(1, 118 / d); mg.fillStyle = mark.color; mg.strokeStyle = '#1c1210'; mg.lineWidth = 4; mg.beginPath(); mg.arc(b.x + dx * m, b.z + dz * m, 15, 0, 7); mg.fill(); mg.stroke(); }
    mg.setTransform(1, 0, 0, 1, W / 2, W * .62); mg.fillStyle = '#c81e2d'; mg.strokeStyle = '#fff'; mg.lineWidth = 4; mg.beginPath(); mg.moveTo(0, -17); mg.lineTo(12, 13); mg.lineTo(0, 7); mg.lineTo(-12, 13); mg.closePath(); mg.fill(); mg.stroke();
  }

  /* ---------- speech bubbles: each follows somebody on screen ---------- */
  const bubs = {}, v3 = new THREE.Vector3();
  function bubble(who, l, sec, anchor, cls = '') {
    clearBubble(who); sec = Math.max(sec, Voice.say(l) + .3); const d = document.createElement('div'); d.className = 'bub ' + cls; d.innerHTML = `<div><b>${esc(words(l))}</b><small>${esc(l.en)}</small></div>`; d.style.visibility = 'hidden'; $('#bubbles').append(d); bubs[who] = { d, t: sec, anchor, side: /side/.test(cls), w: d.offsetWidth, h: d.offsetHeight }; return sec;
  }
  function clearBubble(who) { if (!who) Voice.stop(); for (const k in bubs) if (!who || k === who) { bubs[k].d.remove(); delete bubs[k]; } }
  function placeBubbles(dt, cam) {
    const W = innerWidth, H = innerHeight, done = []; for (const k in bubs) { const b = bubs[k]; b.t -= dt; if (b.t <= 0) { clearBubble(k); continue; }
      b.anchor(v3); v3.project(cam); let x = (v3.x * .5 + .5) * W, y = (-v3.y * .5 + .5) * H; if (v3.z > 1) { x = W - x; y = H * .4; } const top = W < 900 || H < 520 ? 118 : 140; let X = Math.max(10, Math.min(W - b.w - 10, x - b.w / 2)), Y = Math.max(top, Math.min(H - b.h - 24, y - b.h - 18));
      if (b.side) { if (W > H) { X = Math.max(10, x - b.w - (H < 520 ? 44 : 74)); Y = y - b.h * .15; } else { X = (W - b.w) / 2; Y = 176; } }
      for (const o of done) if (X < o.X + o.w + 6 && X + b.w + 6 > o.X && Y < o.Y + o.h + 12 && Y + b.h + 12 > o.Y) { Y = o.Y - b.h - 16; if (Y < top) Y = o.Y + o.h + 16; } done.push({ X, Y, w: b.w, h: b.h });
      b.d.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; b.d.style.setProperty('--tail', Math.max(18, Math.min(b.w - 18, x - X)) + 'px'); b.d.style.visibility = 'visible'; }
  }

  /* ---------- shout buttons ---------- */
  let onShout = () => {}; const sh = $('#shout'), mark = $('#timing u'), ZONE = [.18, .78];
  $('#three').innerHTML = SHOUT_NAMES.map((n, i) => `<button data-i="${i}">${n}<kbd>${i + 1}</kbd></button>`).join(''); $('#three').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) { e.preventDefault(); onShout(+b.dataset.i); } });
  const ask = (name, hint) => { sh.hidden = false; $('#who b').textContent = name; $('#who span').textContent = hint; }, askTime = k => { mark.style.left = `calc(${Math.min(1, k) * 100}% - 3px)`; }, askOff = () => { sh.hidden = true; };

  let ft = null; function flash(t) { const f = $('#flash'); f.textContent = t; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
  function shutter() { const w = $('#white'); w.style.transition = 'none'; w.style.opacity = 1; requestAnimationFrame(() => requestAnimationFrame(() => { w.style.transition = 'opacity .7s'; w.style.opacity = 0; })); }
  function phone(who, l) { const c = $('#call'); c.hidden = !l; if (l) { c.children[0].textContent = who; c.children[1].textContent = words(l); Voice.say(l, true); } }
  const ride = on => { if (on) level(); E.hud.hidden = !on; E.touch.hidden = !on || !isTouch; if (!on) { askOff(); phone(); spy(null); } };

  /* ---------- controls ---------- */
  const keys = {}, input = { steer: 0, brake: false, boost: false }, pad = $('#steer'), knob = $('#steer i'); let touchX = 0, padId = null, touchBrake = false, touchBoost = false, actions = {};
  /* tilt steering: the phone is the handlebar. However it is held when a ride starts is straight ahead */
  let tiltOn = false, tiltX = 0, zero = null, readings = 0;
  const angle = () => (((screen.orientation ? screen.orientation.angle : window.orientation) || 0) + 360) % 360, level = () => { zero = null; tiltX = 0; };
  function onTilt(e) {
    if (e.beta === null || e.gamma === null) return; readings++;
    const k = Math.PI / 180, gx = Math.cos(e.beta * k) * Math.sin(e.gamma * k), gy = -Math.sin(e.beta * k), a = angle(), right = a === 90 ? -gy : a === 270 ? gy : a === 180 ? -gx : gx;
    const roll = Math.asin(Math.max(-1, Math.min(1, right))) / k; if (zero === null) zero = Math.max(-12, Math.min(12, roll));
    const d = roll - zero, x = Math.min(1, Math.max(0, Math.abs(d) - 2.5) / 22); tiltX = Math.sign(d) * Math.pow(x, 1.2);
  }
  addEventListener('orientationchange', level);
  const showTilt = () => { document.body.classList.toggle('tilting', tiltOn); document.querySelectorAll('.tlt').forEach(b => { b.textContent = 'Tilt steering: ' + (tiltOn ? 'on' : 'off'); }); };
  function tiltOff(why) { tiltOn = false; tiltX = 0; removeEventListener('deviceorientation', onTilt); showTilt(); if (why) flash(why); }
  async function tiltStart() {
    const D = window.DeviceOrientationEvent; if (!window.isSecureContext) return tiltOff('Tilt needs an https page'); if (!D) return tiltOff('No tilt sensor here');
    try { if (D.requestPermission && await D.requestPermission() !== 'granted') return tiltOff('Motion access was not allowed'); } catch (e) { return tiltOff('Motion access was not allowed'); }
    tiltOn = true; readings = 0; level(); addEventListener('deviceorientation', onTilt); showTilt(); setTimeout(() => { if (tiltOn && !readings) tiltOff('No tilt signal, using touch'); }, 1500);
  }
  const flipTilt = () => { if (tiltOn) { save.set('tilt', false); tiltOff(); } else { save.set('tilt', true); tiltStart(); } };
  if (isTouch) { const t = $('#tiltbtn'); t.hidden = false; t.addEventListener('click', flipTilt); }
  addEventListener('keydown', e => { if (e.repeat && !/Arrow/.test(e.code)) return; keys[e.code] = true; if (/Arrow|Space/.test(e.code) && !E.hud.hidden) e.preventDefault(); if (actions.key) actions.key(e.code, e); }); addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; touchBrake = touchBoost = false; touchX = 0; });
  const slide = e => { const r = pad.getBoundingClientRect(), x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2 - 34))); touchX = Math.abs(x) < .08 ? 0 : Math.sign(x) * Math.pow(Math.abs(x), 1.25); knob.style.transform = `translateX(${x * (r.width / 2 - 40)}px)`; };
  pad.addEventListener('pointerdown', e => { padId = e.pointerId; try { pad.setPointerCapture(padId); } catch (x) { /* ignore */ } slide(e); }); pad.addEventListener('pointermove', e => { if (e.pointerId === padId) slide(e); }); for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, () => { padId = null; touchX = 0; knob.style.transform = ''; });
  const hold = (q, f) => { const b = $(q); b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('on'); f(true); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => { b.classList.remove('on'); f(false); }); }; hold('#brake', v => { touchBrake = v; }); hold('#horn', v => { if (v && actions.horn) actions.horn(); }); hold('#boost', v => { touchBoost = v; });
  $('#spy button').addEventListener('pointerdown', e => { e.preventDefault(); if (actions.act) actions.act(); }); $('#pause').addEventListener('click', () => actions.pause && actions.pause()); addEventListener('contextmenu', e => e.preventDefault());
  const root = document.documentElement, goFull = root.requestFullscreen || root.webkitRequestFullscreen; if (!goFull) $('#full').hidden = true; $('#full').addEventListener('click', () => { if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { const p = goFull.call(root); if (p && p.catch) p.catch(() => {}); } });
  function read() { const k = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0); input.steer = k || touchX || (tiltOn ? tiltX : 0); input.brake = !!(keys.KeyS || keys.ArrowDown || touchBrake); input.boost = !!(keys.ShiftLeft || keys.ShiftRight || keys.KeyW || keys.ArrowUp || touchBoost); return input; }
  /* how full the boost is, on the button itself */
  const boost = (charge, active) => { const b = $('#boost'); b.style.setProperty('--fill', Math.round(charge * 100) + '%'); b.classList.toggle('live', active); };

  return { screen, load, loaded, story, storyCard, storyBar, spy, start, credits, garage, order, delivered, out, paused, learn, talk, ending, share, card, shareText, hud, map, bubble, clearBubble, placeBubbles, ask, askTime, askOff, ZONE, flash, shutter, phone, ride, read, boost, save, words, rupee, isTouch, set onShout(f) { onShout = f; }, set actions(a) { actions = a; } };
})();

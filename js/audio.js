/* All sound is made in the browser. The tune is original, with a Kovai folk (6/8) beat. No recordings, no film songs. */

const Sound = (() => {
  let held = false, away = false, ac = null, master, music, fx, talk, noise, engine = null, rainG, crowdG, on = true, tempo = .165, step = 0, next = 0, mode = 'off', timer = null;
  try { on = localStorage.getItem('mve-sound') !== '0'; } catch (e) { /* private window */ }
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
  /* silent while the game is paused, or while its tab is hidden or closed */
  const settle = () => { if (!ac || ac.state === 'closed') return; const p = held || away ? ac.suspend() : ac.resume(); if (p && p.catch) p.catch(() => {}); };
  function start() {
    if (ac) { settle(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); if (ac.state === 'suspended') ac.resume();
    master = gain(on ? .8 : 0, ac.destination); const comp = ac.createDynamicsCompressor(); comp.connect(master); music = gain(.3, comp); fx = gain(.8, comp); talk = gain(1.25, comp);
    const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noise = b;
    const loop = (freq, q, type) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = gain(0, fx); s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; s.connect(f); f.connect(g); s.start(); return g; };
    rainG = loop(2600, .3, 'highpass'); crowdG = loop(520, .8, 'bandpass');
    const g = gain(0, fx), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; f.connect(g); const o1 = ac.createOscillator(), o2 = ac.createOscillator(), th = ac.createOscillator(), tg = gain(0, g.gain); o1.type = 'sawtooth'; o2.type = 'square'; th.type = 'square'; o1.connect(f); o2.connect(gain(.5, f)); th.connect(tg); o1.start(); o2.start(); th.start(); engine = { g, f, o1, o2, th, tg };
    next = ac.currentTime + .1; timer = setInterval(tick, 40); if (typeof Voice !== 'undefined') Voice.load();
  }
  const env = (g, t, a, v, d) => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  function tone(f0, f1, d, v, type = 'sine', t = ac.currentTime, to = fx, a = .005) { const o = ac.createOscillator(), g = gain(0, to); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + d); env(g, t, a, v, d); o.connect(g); o.start(t); o.stop(t + a + d + .05); return o; }
  function burst(freq, q, d, v, type = 'bandpass', t = ac.currentTime, to = fx) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = gain(0, to); s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q; env(g, t, .002, v, d); s.connect(f); f.connect(g); s.start(t, Math.random()); s.stop(t + d + .1); }

  /* folk drums: low thavil side, sharp parai side, small cymbals */
  const LOW = t => { tone(150, 62, .2, .95, 'sine', t, music); burst(180, 1, .05, .3, 'lowpass', t, music); }, HIGH = (t, v = .5) => { tone(430, 300, .07, v * .5, 'triangle', t, music); burst(1500, 1.4, .07, v, 'bandpass', t, music); }, TING = (t, v = .1) => burst(7800, 5, .06, v, 'bandpass', t, music);
  const SA = 293.66, N = n => SA * Math.pow(2, n / 12);
  /* original melody, steps above Sa. null = hold */
  const TUNE = [[0, , 4, 5, , 7, 9, , 7, 5, 4, 5], [7, , 7, 9, 12, , 9, 7, 5, 4, , 0], [12, , 12, 14, , 12, 9, , 7, 9, 12, 9], [7, 5, 4, 5, , 4, 0, , -3, 0, , null], [0, 4, 7, 9, , 7, 5, 7, 5, 4, , 0], [9, , 12, 14, 16, 14, 12, , 9, 7, , 9], [16, , 14, 12, , 14, 12, 9, 7, 9, , 7], [5, 7, 5, 4, , -3, 0, , 0, , , null]];
  const BASS = [0, 0, 9, 0, 5, 9, 7, 0];
  function reed(n, t, d) { const f = N(n), o = ac.createOscillator(), o2 = ac.createOscillator(), b = ac.createBiquadFilter(), g = gain(0, music), l = ac.createOscillator(), lg = gain(f * .012, o.frequency); o.type = 'sawtooth'; o2.type = 'square'; o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + .05); o2.frequency.value = f * 2.003; b.type = 'bandpass'; b.frequency.value = 1500; b.Q.value = .8; l.frequency.value = 5.8; l.connect(lg); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.24, t + .03); g.gain.setValueAtTime(.2, t + d * .7); g.gain.linearRampToValueAtTime(.0001, t + d); o.connect(b); o2.connect(gain(.25, b)); b.connect(g); for (const x of [o, o2, l]) { x.start(t); x.stop(t + d + .05); } }
  /* the songs government buses play: ten tunes of our own, one for each part of town, heard through a small speaker.
     step = seconds, notes are steps above Sa (an empty place holds), kick / clap = beats out of 16 */
  let busG = null, busAt = 0, busStep = 0, busLevel = 0, song = 0;
  const BEAT = { kuthu: [[0, 4, 8, 11, 12], [3, 6, 10, 13, 14]], dappan: [[0, 3, 6, 8, 11, 14], [4, 12]], melody: [[0, 8, 10], [4, 12]], folk: [[0, 6, 8, 14], [2, 4, 10, 12]] };
  const SONGS = [
    { step: .125, beat: 'kuthu', wave: 'sawtooth', notes: [12, , 12, 14, 16, , 14, 12, 9, , 9, 12, 14, , , , 16, , 16, 19, 16, 14, 12, , 14, 12, 9, 7, 9, , , ,] },
    { step: .17, beat: 'melody', wave: 'triangle', notes: [4, , , 7, 9, , 12, , 11, , 9, , 7, , , , 9, , , 12, 14, , 16, , 14, 12, 9, , 12, , , ,] },
    { step: .115, beat: 'dappan', wave: 'square', notes: [0, 0, 3, 5, , 5, 7, , 5, 3, 0, , -2, 0, , , 7, 7, 10, 12, , 12, 10, 7, 5, 7, 3, , 0, , , ,] },
    { step: .14, beat: 'folk', wave: 'sawtooth', notes: [7, 9, 7, 4, 2, , 4, 7, 9, , 12, 9, 7, , , , 2, 4, 2, 0, -3, , 0, 2, 4, , 7, 4, 2, , 0,] },
    { step: .155, beat: 'melody', wave: 'sawtooth', notes: [0, , 3, , 5, 8, , 10, 12, , , 10, 8, , 5, , 3, , 5, 8, 10, , 8, 5, 3, , 0, , , , , ,] },
    { step: .12, beat: 'kuthu', wave: 'square', notes: [12, 11, 9, , 12, 11, 9, , 7, , 9, 11, 12, , , , 16, 14, 12, , 14, 12, 11, , 9, 7, 9, 11, 12, , 12,] },
    { step: .13, beat: 'dappan', wave: 'sawtooth', notes: [5, , 9, 12, , 9, 5, , 7, , 10, 14, , 10, 7, , 9, , 12, 16, 17, , 16, 12, 14, , 12, 9, 5, , , ,] },
    { step: .16, beat: 'folk', wave: 'triangle', notes: [9, , 7, 9, 12, , , , 14, 12, 9, 7, 4, , , , 7, , 4, 7, 9, , 12, 9, 7, 4, 2, 4, 0, , , ,] },
    { step: .108, beat: 'kuthu', wave: 'sawtooth', notes: [0, 4, 7, , 0, 4, 7, , 9, 7, 4, , 2, 4, 0, , 12, 9, 7, , 12, 9, 7, , 16, 14, 12, 9, 12, , , ,] },
    { step: .145, beat: 'dappan', wave: 'square', notes: [7, , 8, 7, 5, , 4, 5, 7, , 12, , 8, 7, , , 5, , 7, 5, 4, , 1, 4, 5, 4, 1, , 0, , , ,] }];
  function busTick() {
    if (!busG || busLevel < .03 || ac.state !== 'running') return; if (busAt < ac.currentTime) busAt = ac.currentTime + .05; const S = SONGS[song], T = S.step, [kick, clap] = BEAT[S.beat];
    while (busAt < ac.currentTime + .16) {
      const t = busAt, s = busStep % 16, n = S.notes[busStep % 32];
      if (kick.includes(s)) tone(140, 55, .14, 1, 'sine', t, busG); if (clap.includes(s)) burst(1700, 1.6, .06, .7, 'bandpass', t, busG); if (s % 2) burst(7600, 5, .03, .18, 'bandpass', t, busG);
      if (n !== undefined) { const f = N(n); tone(f * .97, f, T * 1.7, S.wave === 'triangle' ? .55 : .3, S.wave, t, busG, .02); tone(f * 2, f * 2, T, .07, 'square', t, busG); }
      if (s % 4 === 2) { const f = N([0, 0, 5, 7][Math.floor(busStep / 16) % 4] - 24); tone(f, f, .18, .5, 'triangle', t, busG); }
      busStep++; busAt += T;
    }
  }
  function busSong(k, area = 0) {
    if (!ac) return; if (!busG) { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .45; f.connect(master); busG = gain(0, f); }
    k = Math.max(0, k); if (busLevel < .03 && k >= .03) { song = area % SONGS.length; busStep = 0; } /* a new bus starts its own song */
    if (Math.abs(k - busLevel) < .02 && k !== 0) return; if (k === busLevel) return; busLevel = k; busG.gain.setTargetAtTime(k * .75, ac.currentTime, .25); music.gain.setTargetAtTime(.3 * (1 - k * .85), ac.currentTime, .3);
  }
  function tick() {
    if (ac) busTick();
    if (mode === 'off' || mode === 'ride' || ac.state !== 'running') /* on the road the only song is the one from a government bus */ { next = Math.max(next, ac.currentTime + .05); return; } if (next < ac.currentTime - .3) next = ac.currentTime + .05;
    const T = mode === 'party' ? .148 : mode === 'hurry' ? .14 : tempo;
    while (next < ac.currentTime + .16) {
      const bar = Math.floor(step / 12) % 16, s = step % 12, t = next, party = mode === 'party';
      if (s === 0 || s === 6 || (s === 10 && bar % 2)) LOW(t); if ([2, 3, 5, 8, 9, 11].includes(s)) HIGH(t, [3, 9].includes(s) ? .55 : .28); if (s % 3 === 0 || party) TING(t, s % 3 ? .05 : .12); if (bar % 4 === 3 && s > 6) HIGH(t + T / 2, .3);
      if (party && s % 3 === 0) { tone(120, 45, .16, .9, 'sine', t, music); }
      if (s % 6 === 0) tone(N(BASS[bar % 8] - 24), N(BASS[bar % 8] - 24), T * 4, .5, 'triangle', t, music);
      const play = party || mode === 'menu'; if (play) { const n = TUNE[bar % 8][s]; if (n !== undefined && n !== null) { let k = 1; while (s + k < 12 && TUNE[bar % 8][s + k] === undefined) k++; reed(n, t, T * k * .95); } }
      step++; next += T;
    }
  }
  const safe = f => (...a) => { if (ac && ac.state === 'running') f(...a); };
  const chord = (fs, d, v, type = 'sawtooth', bend = 1) => fs.forEach(f => tone(f, f * bend, d, v / fs.length, type, ac.currentTime, fx, .015));
  const HORNS = { classic: () => chord([415, 523], .28, .5, 'square'), peacock: () => { tone(620, 1150, .16, .3, 'sawtooth'); tone(1150, 700, .32, .3, 'sawtooth', ac.currentTime + .17); }, bus: () => ['0', '4', '7', '4', '0'].forEach((n, i) => tone(N(+n), N(+n), .13, .3, 'sawtooth', ac.currentTime + i * .13)), melody: () => [0, 4, 7, 12, 9, 12].forEach((n, i) => tone(N(n), N(n), .1, .28, 'square', ac.currentTime + i * .1)) };
  /* voices: music and engine drop while somebody talks */
  function duck(d) { if (!ac) return; const t = ac.currentTime; music.gain.setTargetAtTime(d ? .09 : .3, t, d ? .05 : .25); fx.gain.setTargetAtTime(d ? .42 : .8, t, d ? .05 : .25); }
  function speak(buf, phone, done, rate = 1) {
    const s = ac.createBufferSource(), g = gain(1, talk); s.buffer = buf; if (rate !== 1) s.playbackRate.value = rate; if (phone) { const h = ac.createBiquadFilter(), l = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 420; l.type = 'lowpass'; l.frequency.value = 2900; s.connect(h); h.connect(l); l.connect(g); } else s.connect(g);
    s.onended = done; s.start(); return { stop() { s.onended = null; const t = ac.currentTime; g.gain.setTargetAtTime(0, t, .015); try { s.stop(t + .08); } catch (e) { /* already over */ } } };
  }
  /* funny cartoon babble, made here: one beep-voice per syllable of the line, shaped like its vowels. [pitch in Hz, talking speed, waveform] */
  const TOON = { hero: [330, 1.2, 'sawtooth'], anna: [105, .9, 'sawtooth'], anna2: [160, 1.3, 'square'], student: [430, 1.35, 'square'], akka: [390, 1.25, 'sawtooth'], paati: [290, .85, 'triangle'], talker: [235, 1.4, 'square'], maama: [130, .8, 'square'], machi: [205, 1.05, 'sawtooth'],
    conductor: [190, 1.35, 'square'], auto: [120, 1, 'sawtooth'], uncle: [140, .8, 'triangle'], phone: [225, 1.25, 'square'], boys: [285, 1.35, 'sawtooth'], police: [95, .9, 'square'] };
  const MOUTH = { a: [850, 1250], e: [520, 1900], i: [320, 2350], o: [520, 920], u: [360, 800] };
  function babble(who, text, done) {
    const [base, speed, wave] = TOON[who] || TOON.hero, out = gain(.9, talk), list = String(text).toLowerCase().match(/[^aeiou]*[aeiou]+|[.!?,…]+/g) || ['ha'], ask = /\?/.test(text), shout = /!/.test(text);
    let t = ac.currentTime + .03, last = null, n = 0;
    list.slice(0, 34).forEach((s, i) => {
      if (/^[.!?,…]/.test(s)) { t += .16 / speed; return; } if (/\s/.test(s)) t += .045 / speed;
      const v = MOUTH[s.slice(-1)] || MOUTH.a, long = /([aeiou])\1/.test(s), d = (long ? .17 : .095) / speed, c = s.charCodeAt(0), end = i >= list.length - 3;
      const f = base * (1 + ((c * 7 + i * 13) % 9 - 4) * .045) * (shout && i < 4 ? 1.18 : 1), o = ac.createOscillator(), g = gain(0, out); o.type = wave;
      o.frequency.setValueAtTime(f * (c % 2 ? .86 : 1.16), t); o.frequency.linearRampToValueAtTime(end && ask ? f * 1.7 : end ? f * .7 : f, t + d);
      for (const [k, q] of [[v[0], 5], [v[1], 8]]) { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = k; b.Q.value = q; o.connect(b); b.connect(g); }
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(1.5, t + .016); g.gain.linearRampToValueAtTime(.9, t + d * .65); g.gain.linearRampToValueAtTime(.0001, t + d);
      o.start(t); o.stop(t + d + .02); last = o; t += d + .012; n++;
      if (/[ktpd]/.test(s[0])) burst(2600, 2, .025, .25, 'bandpass', t - d - .012, out);
    });
    if (last) last.onended = done;
    return { sec: t - ac.currentTime, stop() { if (last) last.onended = null; out.gain.setTargetAtTime(0, ac.currentTime, .012); setTimeout(() => out.disconnect && out.disconnect(), 120); } };
  }
  return {
    duck, speak, babble, decode: b => new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); }), get live() { return !!ac && ac.state === 'running'; }, get time() { return ac ? ac.currentTime : 0; },
    start, get on() { return on; }, toggle() { on = !on; try { localStorage.setItem('mve-sound', on ? '1' : '0'); } catch (e) { /* ignore */ } if (master) master.gain.value = on ? .8 : 0; return on; },
    music(m) { if (m !== mode) { if (mode === 'off' || m === 'party') step = 0; mode = m; } }, get playing() { return mode; },
    engine(v, max, gas, live) { if (!engine) return; const t = ac.currentTime, r = v / max, gear = Math.min(3, Math.floor(r * 4)), k = r * 4 - gear, f = 38 + gear * 7 + k * 26 + r * 14; engine.o1.frequency.setTargetAtTime(f, t, .06); engine.o2.frequency.setTargetAtTime(f * .5, t, .06); engine.th.frequency.setTargetAtTime(f * .5, t, .06); engine.f.frequency.setTargetAtTime(260 + r * 750 + (gas ? 160 : 0), t, .1); engine.g.gain.setTargetAtTime(live ? .1 + r * .07 : 0, t, .08); engine.tg.gain.setTargetAtTime(live ? .05 : 0, t, .08); },
    rain(v) { if (rainG) rainG.gain.setTargetAtTime(v * .13, ac.currentTime, .4); }, crowd(v) { if (crowdG) crowdG.gain.setTargetAtTime(v * .12, ac.currentTime, .4); },
    busSong, horn: safe(k => (HORNS[k] || HORNS.classic)()), preview(k) { start(); setTimeout(() => ac && ac.state === 'running' && (HORNS[k] || HORNS.classic)(), 30); },
    traffic: safe(kind => { if (kind === 'bus') chord([233, 294, 349], .7, .5); else if (kind === 'auto') { chord([540], .1, .25, 'square'); setTimeout(() => chord([540], .16, .25, 'square'), 150); } else if (kind === 'boys') chord([700, 880], .4, .25, 'sawtooth', 1.2); else if (kind === 'uncle') chord([480], .5, .2, 'square'); else chord([392, 494], .35, .35); }),
    crash: safe(() => { burst(300, .6, .5, 1, 'lowpass'); burst(2800, 2, .3, .5); tone(190, 50, .4, .7, 'square'); for (let i = 0; i < 4; i++) tone(1300 - i * 170, 1250 - i * 170, .09, .14, 'triangle', ac.currentTime + .25 + i * .09); }),
    bump: safe(() => { burst(420, 1, .14, .6, 'lowpass'); tone(140, 70, .12, .5); }), skid: safe(() => burst(2100, 6, .3, .16)),
    coin: safe(() => [9, 12, 16, 21].forEach((n, i) => tone(N(n + 12), N(n + 12), .16, .24, 'triangle', ac.currentTime + i * .07))), pick: safe(() => [0, 7, 12].forEach((n, i) => tone(N(n), N(n), .12, .3, 'triangle', ac.currentTime + i * .07))),
    good: safe(() => { [0, 4, 7, 12].forEach((n, i) => tone(N(n + 12), N(n + 12), .1, .2, 'square', ac.currentTime + i * .05)); laugh(); }), bad: safe(() => { tone(220, 150, .3, .35, 'sawtooth'); tone(170, 110, .4, .3, 'sawtooth', ac.currentTime + .2); }),
    beep: safe(h => tone(h ? 1250 : 880, h ? 1250 : 880, .09, .3, 'square')), ring: safe(() => { for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) tone(i % 2 ? 1180 : 940, i % 2 ? 1180 : 940, .05, .15, 'square', ac.currentTime + j * .9 + i * .06); }),
    out: safe(() => [7, 5, 4, 0].forEach((n, i) => tone(N(n - 12), N(n - 12) * (i === 3 ? .7 : .98), i === 3 ? .9 : .25, .35, 'sawtooth', ac.currentTime + i * .27))), bark: safe(() => { tone(520, 260, .09, .22, 'sawtooth'); tone(560, 280, .09, .2, 'sawtooth', ac.currentTime + .16); }), moo: safe(() => { tone(150, 110, 1.1, .4, 'sawtooth', ac.currentTime, fx, .15); }), shutter: safe(() => { burst(3500, 1, .05, .5); burst(1800, 1, .06, .5, 'bandpass', ac.currentTime + .09); }),
    shout: safe(l => { const b = [210, 260, 320][l]; for (let i = 0; i < 4 + l; i++) { const f = b * (1 + Math.random() * .35); tone(f, f * .85, .09, .16 + l * .05, 'sawtooth', ac.currentTime + i * .11); } }), pause(p) { held = p; settle(); }, away(p) { away = p; settle(); }
  };
  function laugh() { for (let i = 0; i < 5; i++) { burst(900 - i * 40, 3, .07, .2, 'bandpass', ac.currentTime + .15 + i * .12); burst(620, 3, .07, .16, 'bandpass', ac.currentTime + .2 + i * .13); } }
})();

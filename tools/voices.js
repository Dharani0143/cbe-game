/* Makes computer voices for the lines in js/data.js, on this computer, free and offline:
     node tools/voices.js              only lines that have no voice file yet
     node tools/voices.js --all        every line again
     node tools/voices.js --who uncle  every line of one character
   The voice is Indic Tiny TTS Tamil (CC BY 4.0). It lives outside the game, in  <your user folder>/.cbe-game-voice */
const fs = require('fs'), path = require('path'), os = require('os'), V = require('./voicelist.js'), home = process.env.CBE_VOICE || path.join(os.homedir(), '.cbe-game-voice'), model = path.join(home, 'model');
const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1] || true; };

/* v = woman (F) or man (M), pitch above 1 is higher, speed above 1 is faster, fx = colour of the voice */
const CAST = {
  hero: { v: 'M', pitch: 1.12, speed: 1.12 }, anna: { v: 'M', pitch: .86, speed: 1, fx: 'loud' }, anna2: { v: 'M', pitch: .98, speed: 1.12, fx: 'nose' },
  student: { v: 'M', pitch: 1.18, speed: 1.12 }, akka: { v: 'F', pitch: .98, speed: 1.08 }, paati: { v: 'F', pitch: .9, speed: .9, fx: 'old' }, talker: { v: 'M', pitch: 1.04, speed: 1.16 },
  maama: { v: 'M', pitch: .93, speed: .92, fx: 'old' }, machi: { v: 'M', pitch: 1.06, speed: 1.06 },
  conductor: { v: 'M', pitch: 1.03, speed: 1.2, fx: 'nose' }, auto: { v: 'M', pitch: .9, speed: 1.08 }, uncle: { v: 'M', pitch: .93, speed: .92, fx: 'old' }, phone: { v: 'M', pitch: 1.04, speed: 1.08 }, boys: { v: 'M', pitch: 1.2, speed: 1.2 }, police: { v: 'M', pitch: .81, speed: 1, fx: 'loud' }
};

const N = 1024, HOP = 256, REV = Array.from({ length: N }, (_, i) => { let r = 0; for (let b = 0; b < 10; b++) r |= (i >> b & 1) << (9 - b); return r; }), WIN = Float64Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N));
function inverse(re, im) { const a = new Float64Array(N), b = new Float64Array(N); for (let i = 0; i < N; i++) { a[REV[i]] = re[i]; b[REV[i]] = im[i]; } for (let n = 2; n <= N; n <<= 1) for (let h = n >> 1, k = 0; k < h; k++) { const c = Math.cos(2 * Math.PI * k / n), s = Math.sin(2 * Math.PI * k / n); for (let i = k; i < N; i += n) { const j = i + h, x = a[j] * c - b[j] * s, y = a[j] * s + b[j] * c; a[j] = a[i] - x; b[j] = b[i] - y; a[i] += x; b[i] += y; } } return a.map(x => x / N); }
function wave(re, im, T) {
  const y = new Float64Array(N + HOP * (T - 1)), env = new Float64Array(y.length), a = new Float64Array(N), b = new Float64Array(N); for (let t = 0; t < T; t++) { for (let k = 0; k <= N / 2; k++) { a[k] = re[k * T + t]; b[k] = k && k < N / 2 ? im[k * T + t] : 0; if (k && k < N / 2) { a[N - k] = a[k]; b[N - k] = -b[k]; } } const f = inverse(a, b); for (let i = 0; i < N; i++) { y[t * HOP + i] += f[i] * WIN[i]; env[t * HOP + i] += WIN[i] ** 2; } }
  return Float32Array.from(y.subarray(N / 2, y.length - N / 2), (v, i) => Math.max(-1, Math.min(1, v / env[i + N / 2])));
}
function randomNormal(seed) { let s = seed >>> 0; const u = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); }

async function voice() {
  if (!fs.existsSync(path.join(model, 'onnx/vocoder.onnx'))) throw new Error(`The free Tamil voice is not in ${home}. See "Voices" in README.md.`);
  const need = m => require(require.resolve(m, { paths: [path.join(home, 'run')] })), ort = need('onnxruntime-web'); ort.env.wasm.numThreads = 2; ort.env.logLevel = 'error'; const cfg = JSON.parse(fs.readFileSync(path.join(model, 'config.json'), 'utf8')), S = {}; for (const g of ['text_encoder', 'flow_decoder', 'vocoder']) S[g] = await ort.InferenceSession.create(new Uint8Array(fs.readFileSync(path.join(model, 'onnx', g + '.onnx'))), { executionProviders: ['wasm'] });
  const ids = new Map(cfg.vocab.symbols.map((s, i) => [s, i])), i64 = (a, d = [a.length]) => new ort.Tensor('int64', BigInt64Array.from(a, BigInt), d), f32 = (a, d) => new ort.Tensor('float32', a, d);
  async function sentence(text, spk, speed, rnd) {
    const tok = [0]; for (const c of text) { const i = ids.get('c:' + c); if (i === undefined) throw new Error(`The voice cannot read "${c}" in: ${text}`); tok.push(i, 0); }
    const e = await S.text_encoder.run({ tokens: i64(tok, [1, tok.length]), token_lengths: i64([tok.length]), language: i64([cfg.ids.language]), speaker: i64([cfg.ids.speakers[spk]]), style: i64([0]) }), L = tok.length, mu = e.mu_x.data, scale = cfg.synthesis.length_scale[spk] / speed;
    const cum = []; let sum = 0; for (const w of e.logw.data) cum.push(sum += Math.ceil(Math.exp(w)) * scale); const n = Math.max(1, Math.floor(sum)), T = n + n % 2, m = new Float32Array(100 * T), mask = new Float32Array(T); for (let j = 0, i = 0; j < n; j++) { while (i < L - 1 && cum[i] <= j) i++; mask[j] = 1; for (let c = 0; c < 100; c++) m[c * T + j] = mu[c * L + i]; }
    let x = Float32Array.from({ length: 100 * T }, () => rnd() * cfg.synthesis.temperature); const K = cfg.synthesis.n_timesteps; for (let k = 0; k < K; k++) { const v = (await S.flow_decoder.run({ x: f32(x, [1, 100, T]), mask: f32(mask, [1, 1, T]), mu: f32(m, [1, 100, T]), t: f32(Float32Array.of(k / K), [1]), cond: e.cond })).v.data; x = x.map((q, i) => q + v[i] / K); }
    const mel = new Float32Array(100 * n); for (let c = 0; c < 100; c++) for (let j = 0; j < n; j++) mel[c * n + j] = x[c * T + j] * cfg.mel_stats[1] + cfg.mel_stats[0]; const o = await S.vocoder.run({ mel: f32(mel, [1, 100, n]) }); return wave(o.real.data, o.imag.data, n);
  }
  const speak = async (text, v = 'M', speed = 1, seed = 1, gap = .1) => { text = text.replace(/EMI/g, 'ஈஎம்ஐ').replace(/TRAPIDO/g, 'டிராபிடோ').replace(/OTP/g, 'ஓடிபி').replace(/…/g, ', '); const rnd = randomNormal(seed), out = []; for (const s of text.normalize('NFC').split(/(?<=[?!.])\s+/)) { if (out.length) out.push(new Float32Array(Math.round(24000 * gap))); out.push(await sentence(s, 'ta_' + v, speed, rnd)); } return Float32Array.from(out.flatMap(a => [...a])); };
  const enc = await need('wasm-media-encoders').createMp3Encoder(); const mp3 = d => { enc.configure({ sampleRate: 24000, channels: 1, bitrate: 64 }); const a = Buffer.from(enc.encode([d])); return Buffer.concat([a, Buffer.from(enc.finalize())]); }; return { speak, mp3 };
}

/* turn one plain voice into a character */
function act(d, c) {
  const n = Math.floor((d.length - 1) / c.pitch), o = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * c.pitch, k = Math.floor(x), t = x - k, p = d[k - 1] || 0, q = d[k], r = d[k + 1] || 0, s = d[k + 2] || 0; o[i] = q + .5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p))); }
  let lo = 0, hi = 0; if (c.fx === 'nose') for (let i = 0; i < n; i++) { lo += (o[i] - lo) * .1; const h = o[i] - lo; hi += (h - hi) * .62; o[i] = hi * 1.5 + lo * .25; } if (c.fx === 'old') for (let i = 0; i < n; i++) o[i] *= 1 - .2 * (.5 + .5 * Math.sin(i / 24000 * 2 * Math.PI * 6.2));
  let e = 0; for (const v of o) e = Math.max(e, Math.abs(v)); const drive = c.fx === 'loud' || c.shout ? 2.6 : 1.5; for (let i = 0; i < n; i++) o[i] = Math.tanh(o[i] / (e || 1) * drive) / Math.tanh(drive);
  let a = 0, z = n - 1; while (a < n && Math.abs(o[a]) < .02) a++; while (z > a && Math.abs(o[z]) < .02) z--; const r = o.slice(Math.max(0, a - 480), Math.min(n, z + 1900)); let s = 0, m = 0; for (const v of r) if (Math.abs(v) > .03) { s += v * v; m++; } const g = Math.min(1.4, .24 / Math.sqrt(s / (m || 1))); for (let i = 0; i < r.length; i++) r[i] = Math.max(-.97, Math.min(.97, r[i] * g)) * Math.min(1, i / 120, (r.length - 1 - i) / 480); return r;
}
module.exports = { voice, act, CAST };

if (require.main === module) (async () => {
  const who = arg('--who'), dir = path.join(V.dir, 'ai'), book = V.book(), part = (arg('--part') || '0/1').split('/').map(Number), loud = new Set(new Function(fs.readFileSync(path.join(V.dir, '../js/data.js'), 'utf8') + ';return [...SHOUTS[1], ...SHOUTS[2]].map(l => l.ta)')()); if (who && !CAST[who]) throw new Error('Characters: ' + Object.keys(CAST).join(', '));
  const todo = book.filter(e => who ? e.who === who : arg('--all') || !fs.existsSync(path.join(dir, e.id + '.mp3'))).filter((_, i) => i % part[1] === part[0]); if (todo.length) { fs.mkdirSync(dir, { recursive: true }); const t = await voice(); let n = 0; for (const e of todo) { const c = { ...CAST[e.who], shout: loud.has(e.line.ta) }; if (c.shout) { c.pitch *= 1.04; c.speed *= 1.05; } const d = act(await t.speak(e.line.ta, c.v, c.speed / c.pitch, parseInt(e.id.split('-')[1], 36)), c); fs.writeFileSync(path.join(dir, e.id + '.mp3'), t.mp3(d)); if (++n % 20 === 0) console.log(`${n} of ${todo.length}`); } }
  const known = new Set(book.map(e => e.id + '.mp3')), old = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => !known.has(f)) : []; const r = V.build(); console.log(`${Object.keys(r.files).length} of ${book.length} lines have a voice, ${r.own.length} of them your own.${old.length ? ' Not used any more: ' + old.join(', ') : ''}`); process.exit(0);
})().catch(e => { console.error(e.message || e); process.exit(1); });

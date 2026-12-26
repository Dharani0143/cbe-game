/* Looks at voice/own and voice/ai and writes voice/list.js. Your own recordings win over computer-made ones. */
const fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..'), dir = path.join(root, 'voice');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const book = () => new Function('localStorage', read('js/data.js') + read('js/voice.js') + ';return Voice.book')({ getItem: () => null, setItem() {} });
function wavSeconds(b) { let i = 12, rate = 0; while (i + 8 <= b.length) { const k = b.toString('latin1', i, i + 4), n = b.readUInt32LE(i + 4); if (k === 'fmt ') rate = b.readUInt32LE(i + 16); if (k === 'data') return rate ? Math.min(n, b.length - i - 8) / rate : 0; i += 8 + n + (n & 1); } return 0; }
function mp3Seconds(b) {
  let i = b.toString('latin1', 0, 3) === 'ID3' ? 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]) : 0, t = 0; const R1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], R2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
  while (i + 4 < b.length) { if (b[i] !== 255 || (b[i + 1] & 0xe6) !== 0xe2) { i++; continue; } const v = b[i + 1] >> 3 & 3, v1 = v === 3, br = (v1 ? R1 : R2)[b[i + 2] >> 4], sr = [44100, 48000, 32000][b[i + 2] >> 2 & 3] / (v1 ? 1 : v === 2 ? 2 : 4); if (!br || !sr) { i++; continue; } const n = v1 ? 1152 : 576; t += n / sr; i += Math.floor(n / 8 * br * 1000 / sr) + (b[i + 2] >> 1 & 1); } return t;
}
function build() {
  const out = {}, own = []; for (const { id } of book()) for (const [d, x] of [['own', 'wav'], ['own', 'mp3'], ['ai', 'mp3'], ['ai', 'wav']]) { const f = path.join(dir, d, `${id}.${x}`); if (!fs.existsSync(f)) continue; const b = fs.readFileSync(f), s = x === 'wav' ? wavSeconds(b) : mp3Seconds(b); if (!(s > .1)) continue; out[id] = [`${d}/${id}.${x}`, +s.toFixed(2)]; if (d === 'own') own.push(id); break; }
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'list.js'), '/* Written by the recording page and tools/voices.js. Do not edit by hand. */\nconst VOICE_FILES = ' + JSON.stringify(out, null, 1) + ';\n'); return { files: out, own };
}
module.exports = { book, build, wavSeconds, mp3Seconds, dir };
if (require.main === module) { const r = build(), n = book().length; console.log(`${Object.keys(r.files).length} of ${n} lines have a voice, ${r.own.length} of them your own.`); }

/* Runs the game on this computer:  node tools/serve.js
   --record    open the page for recording your own voices
   --no-open   only start the server */
const http = require('http'), fs = require('fs'), path = require('path'), voices = require('./voicelist.js');
const root = path.resolve(__dirname, '..'), open = !process.argv.includes('--no-open'), page = process.argv.includes('--record') ? '/tools/record.html' : ''; let port = +process.env.PORT || 5173;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };

/* Recordings: only this game's own page on this computer may save or remove one, and only for a line the game knows. */
function recording(q, r, id) {
  const end = (c, t) => { r.writeHead(c, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(t)); }, host = q.headers.host || '';
  if (!/^(localhost|127\.0\.0\.1):\d+$/.test(host) || q.headers.origin !== 'http://' + host) return end(403, { error: 'not allowed' });
  if (!voices.book().some(e => e.id === id)) return end(404, { error: 'unknown line' }); const f = path.join(voices.dir, 'own', id + '.wav');
  if (q.method === 'DELETE') { fs.rmSync(f, { force: true }); return end(200, voices.build()); } if (q.method !== 'POST') return end(405, { error: 'not allowed' });
  const parts = []; let n = 0, big = false; q.on('data', d => { n += d.length; if (n > 3e6) big = true; else parts.push(d); }); q.on('end', () => { const b = Buffer.concat(parts); if (big || b.toString('latin1', 0, 4) !== 'RIFF' || !(voices.wavSeconds(b) > .1)) return end(400, { error: 'not a sound recording' }); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); end(200, voices.build()); });
}
const server = http.createServer((q, r) => {
  let url; try { url = decodeURIComponent(q.url.split('?')[0]); } catch (e) { r.writeHead(400); return r.end(); }
  if (url.startsWith('/recording/')) return recording(q, r, url.slice(11));
  const file = path.join(root, url.replace(/\/$/, '/index.html')); if (file !== root && !file.startsWith(root + path.sep)) { r.writeHead(403); return r.end(); }
  fs.readFile(file, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(e ? 'Not found' : d); });
});
server.on('error', e => { if (e.code === 'EADDRINUSE' && port < 5190) server.listen(++port, '127.0.0.1'); else throw e; });
server.on('listening', () => { const url = 'http://localhost:' + port; console.log((page ? 'Recording page: ' + url + page : 'Game running at ' + url) + '   Press Ctrl+C to stop.'); if (open) require('child_process').exec((process.platform === 'win32' ? 'start "" ' : process.platform === 'darwin' ? 'open ' : 'xdg-open ') + url + page); });
server.listen(port, '127.0.0.1');

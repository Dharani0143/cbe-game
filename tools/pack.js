/* Makes the folder to put online:  node tools/pack.js
   Copies only what players need into  publish/  (no plan, tools, tests or recording page). */
const fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..'), out = path.join(root, 'publish');
const voices = Object.values(require('./voicelist.js').build().files).map(f => 'voice/' + f[0]), all = d => fs.readdirSync(path.join(root, d)).map(f => d + '/' + f).filter(f => fs.statSync(path.join(root, f)).isFile());
const files = ['index.html', ...['css', 'fonts', 'js', 'lib', ...(fs.existsSync(path.join(root, 'img')) ? ['img'] : [])].flatMap(all), 'voice/list.js', ...voices];
fs.rmSync(out, { recursive: true, force: true }); let size = 0;
for (const f of files) { const to = path.join(out, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(root, f), to); size += fs.statSync(to).size; }
/* web servers care about capital letters, Windows does not: check every file the page asks for */
const miss = [...fs.readFileSync(path.join(out, 'index.html'), 'utf8').matchAll(/(?:src|href)="((?!data:|https?:)[^"#]+)"/g)].map(m => m[1]).filter(f => !files.includes(f)); if (miss.length) { console.error('Missing: ' + miss.join(', ')); process.exit(1); }
console.log(`Ready: ${out}\n${files.length} files, ${(size / 1e6).toFixed(1)} MB, ${voices.filter(f => f.includes('/own/')).length} of ${voices.length} voices are your own recordings.`);

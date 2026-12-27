/* Road, footpath, wall and leaf surfaces, made in code when the game starts.
   To use a real photo instead, load it in place of the matching canvas below. */
const Surf = (() => {
  const real = typeof ImageData !== 'undefined'; let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (f) f(c.getContext('2d'), w, h); return c; };
  const T = new Float32Array(65536); for (let i = 0; i < 65536; i++) T[i] = rnd();
  /* soft noise that repeats every p cells, so tiles join without a seam */
  function noise(x, y, p, o = 0) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx *= fx * (3 - 2 * fx); fy *= fy * (3 - 2 * fy); const x0 = xi % p, x1 = (xi + 1) % p, y0 = yi % p * 157 + o, y1 = (yi + 1) % p * 157 + o, a = T[(x0 * 73 + y0) & 65535], b = T[(x1 * 73 + y0) & 65535], c = T[(x0 * 73 + y1) & 65535], d = T[(x1 * 73 + y1) & 65535]; return a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy; }
  const fbm = (u, v, p, n, o) => { let s = 0, a = .5, t = 0; for (let i = 0; i < n; i++) { s += a * noise(u * p, v * p, p, o + i * 911); t += a; a *= .5; p *= 2; } return s / t; };
  function paint(size, f, bump) {
    if (!real) return { color: canvas(4, 4), normal: null }; const H = new Float32Array(size * size), im = new ImageData(size, size), o = [0, 0, 0, 0];
    for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i++) { f(x / size, y / size, o); im.data[i * 4] = o[0]; im.data[i * 4 + 1] = o[1]; im.data[i * 4 + 2] = o[2]; im.data[i * 4 + 3] = 255; H[i] = o[3]; }
    const color = canvas(size, size, g => g.putImageData(im, 0, 0)); let normal = null;
    if (bump) { const nm = new ImageData(size, size), m = size - 1; for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i++) { const dx = (H[y * size + (x - 1 & m)] - H[y * size + (x + 1 & m)]) * bump, dy = (H[(y + 1 & m) * size + x] - H[(y - 1 & m) * size + x]) * bump, l = 1 / Math.hypot(dx, dy, 1); nm.data[i * 4] = 127 + dx * l * 127; nm.data[i * 4 + 1] = 127 + dy * l * 127; nm.data[i * 4 + 2] = 127 + l * 127; nm.data[i * 4 + 3] = 255; } normal = canvas(size, size, g => g.putImageData(nm, 0, 0)); }
    return { color, normal };
  }
  /* worn tar: loose stones, old patches, thin cracks */
  const asphalt = size => paint(size, (u, v, o) => {
    const big = fbm(u, v, 3, 4, 1), stone = noise(u * 256, v * 256, 256, 5), fine = T[(u * size * 131 + v * size * 7919) & 65535], c1 = Math.abs(fbm(u, v, 5, 5, 77) - .5), mask = noise(u * 4, v * 4, 4, 400), crack = mask > .58 ? Math.max(0, 1 - c1 / .0034) * (mask - .5) * 2.4 : 0, patch = noise(u * 4, v * 4, 4, 900) > .86 ? 1 : 0;
    let k = 92 + (big - .5) * 48 + (stone - .5) * 30 + (fine - .5) * 26 - crack * 40 - patch * 7; o[0] = k * 1.02; o[1] = k; o[2] = k * .965; o[3] = stone * .55 + fine * .35 - crack * 1.4;
  }, 1.5);
  /* interlocking concrete blocks, as on the city footpaths */
  const paving = size => paint(size, (u, v, o) => {
    const n = 16, row = Math.floor(v * n), sh = row % 2 * .5, bx = u * n / 2 + sh, col = Math.floor(bx) % (n / 2), fx = bx - Math.floor(bx), fy = v * n - row, edge = Math.min(fx * 2, (1 - fx) * 2, fy, 1 - fy), t = T[(row * 41 + col * 977) & 65535], g = fbm(u, v, 6, 4, 33), f = T[(u * size * 57 + v * size * 3571) & 65535], red = T[(row * 7 + col * 131 + 999) & 65535] < .3;
    let k = 132 + (t - .5) * 16 + (g - .5) * 78 + (f - .5) * 18; if (edge < .06) k *= .68; o[0] = k; o[1] = k * (red ? .87 : .965); o[2] = k * (red ? .79 : .9); o[3] = edge < .1 ? 0 : .8 + t * .2 + f * .1;
  }, 1.6);
  /* two colours of block laid in long waves, as on the walking path */
  const waves = size => paint(size, (u, v, o) => { const t = v * 6 + .55 * Math.sin(u * Math.PI * 4), band = Math.floor(t + 12) % 2, e = t - Math.floor(t), bu = u * 16 + (Math.floor(v * 32) % 2) * .5, joint = Math.min(bu - Math.floor(bu), v * 32 - Math.floor(v * 32)) < .09, g = fbm(u, v, 6, 4, 51), f = T[(u * size * 57 + v * size * 3571) & 65535]; let k = 136 + (g - .5) * 74 + (f - .5) * 18; if (joint) k *= .76; if (e < .05) k *= .8; o[0] = k * (band ? 1.02 : 1); o[1] = k * (band ? .74 : .96); o[2] = k * (band ? .62 : .89); o[3] = joint ? 0 : 1; }, 1.4);
  const earth = size => paint(size, (u, v, o) => { const g = fbm(u, v, 5, 6, 12), f = T[(u * size * 91 + v * size * 4211) & 65535], w = fbm(u, v, 9, 4, 700); const k = 112 + (g - .5) * 90 + (f - .5) * 26, green = w > .56 ? (w - .56) * 1.7 : 0; o[0] = k * (1.12 - green * .5); o[1] = k * (1 + green * .08); o[2] = k * (.76 - green * .3); o[3] = 0; });
  /* grey dirt laid over painted walls */
  const grime = size => paint(size, (u, v, o) => { const g = fbm(u, v, 4, 6, 210), s = fbm(u, v * .16, 24, 3, 610), f = T[(u * size * 17 + v * size * 1777) & 65535], k = 255 - Math.max(0, (g - .42)) * 170 - Math.max(0, s - .55) * 190 - f * 12; o[0] = k; o[1] = k * .985; o[2] = k * .955; o[3] = 0; }).color;
  const leaf = (w, h, a, l, s, g) => { g.save(); g.translate(w, h); g.rotate(a); g.fillStyle = `hsl(${74 + rnd() * 24},${24 + rnd() * 16}%,${l * .72}%)`; g.beginPath(); g.ellipse(0, 0, s, s * .4, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(230,240,180,.18)'; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); g.restore(); };
  const leaves = () => canvas(256, 256, g => { g.strokeStyle = '#4a3b28'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = rnd() * 6.3; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 95, 128 + Math.sin(a) * 95); g.stroke(); } for (let i = 0; i < 520; i++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * 116; leaf(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, rnd() * 6.3, 20 + i / 520 * 26 + rnd() * 9, 5 + rnd() * 5, g); } });
  const flowers = red => canvas(256, 256, g => { g.drawImage(leaves(), 0, 0); for (let i = 0; i < (red ? 95 : 38); i++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * 105, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r; g.fillStyle = red ? `hsl(${6 + rnd() * 12},70%,${32 + rnd() * 17}%)` : `hsl(${43 + rnd() * 9},72%,${38 + rnd() * 16}%)`; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + rnd() * 8 - 4, y + rnd() * 8 - 4, 5, 3.4, rnd() * 6, 0, 7); g.fill(); } } });
  const frond = () => canvas(256, 64, g => { g.lineWidth = 2.2; for (let i = 0; i < 74; i++) { const x = 6 + i * 3.3, l = 30 * Math.sin(Math.min(1, (1.06 - i / 76) * 1.7) * Math.PI / 2); for (const s of [1, -1]) { g.strokeStyle = `hsl(${72 + rnd() * 20},30%,${17 + rnd() * 16}%)`; g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 13, 32 + s * l); g.stroke(); } } g.strokeStyle = '#8c8a45'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 32); g.lineTo(250, 32); g.stroke(); });
  return { real, canvas, rnd, asphalt, paving, waves, earth, grime, leaves, flowers, frond };
})();

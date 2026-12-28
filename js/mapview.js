/* The whole game map, drawn from the same roads the game rides on. Drag to move, pinch or wheel to zoom. */
const MapView = (() => {
  const TAMIL = { 'Gandhipuram Town Bus Stand': 'காந்திபுரம் பஸ் ஸ்டாண்ட்' };
  const LANDMARKS = ['Gandhipuram Town Bus Stand', 'Gandhipuram Central Bus Stand', 'Omni bus stand', 'New Busstand', 'Brookefields Mall', 'VOC Park', 'Gandhi Park', 'Coimbatore North', 'Lakshmi Mills junction'];
  function open(back) {
    UI.screen('mapview', `<canvas></canvas><div class="bar"><button class="in">+</button><button class="out">−</button><button class="shut">✕ Close</button></div><p>Green: pick up · Red: drop · Thick grey: flyover<br>Map data © OpenStreetMap contributors</p>`, { '.shut': back, '.in': () => zoom(1.5), '.out': () => zoom(1 / 1.5) });
    const cv = document.querySelector('#mapview canvas') || document.querySelector('canvas'), g = cv.getContext('2d'); if (!g) return;
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const e of City.edges) for (const p of e.pts) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
    const places = [...new Map(MAP.places.filter(p => LANDMARKS.includes(p[0])).map(p => [p[0], p])).values()];
    const spots = ORDERS.flatMap((o, i) => [[City.place(o.pick), '#1fae55', i + 1], [City.place(o.drop), '#e0312c', i + 1]]);
    let cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, k = 0, min = 0;
    function draw() {
      const r = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; if (cv.width !== Math.round(W * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
      if (!k) { min = Math.min(W / (x1 - x0), H / (z1 - z0)) * .94; k = min; }
      g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = '#efe9dc'; g.fillRect(0, 0, W, H);
      const X = x => (x - cx) * k + W / 2, Z = z => (z - cz) * k + H / 2, seen = e => e.pts.some(p => X(p.x) > -80 && X(p.x) < W + 80 && Z(p.z) > -80 && Z(p.z) < H + 80);
      g.lineCap = g.lineJoin = 'round';
      const line = (e, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); e.pts.forEach((p, i) => i ? g.lineTo(X(p.x), Z(p.z)) : g.moveTo(X(p.x), Z(p.z))); g.stroke(); };
      const list = City.edges.filter(seen);
      for (const e of list) if (e.cls === 4 && e.style !== 'fly') line(e, Math.max(.6, 7 * k), '#fff');
      for (const e of list) if (e.cls < 4 && e.style !== 'fly') line(e, Math.max(1.6, e.hw * 2 * k), ['#f08c3a', '#f4a83f', '#f6c95a', '#c9bfa8'][e.cls]);
      for (const e of list) if (e.style === 'fly') line(e, Math.max(2.4, e.hw * 2 * k), '#6d6f78');
      /* road names, the longest stretch first, never on top of each other */
      const used = [], fits = (x, y, w) => { if (used.some(u => Math.abs(u[0] - x) < (u[2] + w) / 2 && Math.abs(u[1] - y) < 16)) return false; used.push([x, y, w]); return true; };
      const text = (t, x, y, c, size = 12) => { g.font = `700 ${size}px "Baloo Thambi 2", sans-serif`; const w = g.measureText(t).width + 8; if (!fits(x, y, w)) return; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = '#fffdf6'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); };
      for (const s of spots) { const x = X(s[0].x), y = Z(s[0].z); g.fillStyle = s[1]; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 11px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s[2], x, y + .5); used.push([x, y, 16]); }
      for (const p of places) { const x = X(p[2]), y = Z(p[3]); g.fillStyle = '#1d3f8f'; g.fillRect(x - 4, y - 4, 8, 8); text(TAMIL[p[0]] || p[0], x, y - 13, '#1d3f8f', 13); }
      for (const e of list.filter(e => e.name && (e.cls < 4 || k > .5)).sort((a, b) => b.len - a.len)) { if (e.len * k < 40) continue; const p = e.pts[e.pts.length >> 1]; text(e.road.name[1], X(p.x), Z(p.z), '#3b3226'); }
    }
    const clamp = () => { k = Math.max(min, Math.min(4, k)); cx = Math.max(x0, Math.min(x1, cx)); cz = Math.max(z0, Math.min(z1, cz)); };
    function zoom(f, x = innerWidth / 2, y = innerHeight / 2) { const wx = cx + (x - innerWidth / 2) / k, wz = cz + (y - innerHeight / 2) / k; k *= f; clamp(); cx = wx - (x - innerWidth / 2) / k; cz = wz - (y - innerHeight / 2) / k; clamp(); draw(); }
    const held = new Map(); let gap = 0;
    cv.onpointerdown = e => { held.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); gap = 0; };
    cv.onpointerup = cv.onpointercancel = e => { held.delete(e.pointerId); gap = 0; };
    cv.onpointermove = e => { const was = held.get(e.pointerId); if (!was) return; held.set(e.pointerId, [e.clientX, e.clientY]);
      if (held.size === 1) { cx -= (e.clientX - was[0]) / k; cz -= (e.clientY - was[1]) / k; clamp(); draw(); }
      else { const [a, b] = [...held.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom(d / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); gap = d; } };
    cv.onwheel = e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.25 : .8, e.clientX, e.clientY); };
    draw();
  }
  return { open };
})();

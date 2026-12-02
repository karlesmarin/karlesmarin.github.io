(function () {
  'use strict';
  const Z3 = [-0.5, Math.sqrt(3) / 2], R0 = 0.24, T3 = 2 * Math.PI / 3;
  const ang = ([a, b]) => { let f = Math.atan2(b, a); if (f < 0) f += 2 * Math.PI; return f; };
  const enC = ([a, b]) => Math.abs(Math.hypot(a, b) - 1) < 1e-8;
  const col = (g, G) => `hsl(${230 - 230 * (g - 2) / Math.max(1, G - 2)},75%,48%)`;
  function anomalos(g) { return HRV.raicesE(2, g).filter(z => enC(z) && ang(z) > T3 + 1e-9 && ang(z) < T3 + 0.4); }
  function dibujar(P) {
    const cv = document.getElementById('c2-zeta3'); if (!cv) return;
    const d = window.devicePixelRatio || 1, W = cv.clientWidth * d, H = W * 0.46; cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); c.fillStyle = '#fafaf7'; c.fillRect(0, 0, W, H);
    c.font = 11 * d + 'px system-ui';
    const T = window.T || (e => e);
    if (P.n !== 2) {  // no es un fallo: se dice claro por qué no hay figura y cómo verla
      c.fillStyle = '#f1f0fb'; c.fillRect(0, 0, W, H); c.textAlign = 'center';
      c.fillStyle = '#3b3486'; c.font = `bold ${18 * d}px system-ui`;
      c.fillText(T(`Nothing to draw for rank n = ${P.n}`, `Nada que dibujar para rango n = ${P.n}`), W / 2, H / 2 - 20 * d);
      c.fillStyle = '#444'; c.font = `${14 * d}px system-ui`;
      c.fillText(T('This zoom needs the known borders, which exist only for n = 2. Click here to switch to n = 2.', 'Este zoom necesita las fronteras conocidas, que solo existen para n = 2. Pulsa aquí para pasar a n = 2.'), W / 2, H / 2 + 10 * d);
      c.textAlign = 'start'; cv.style.cursor = 'pointer'; cv.onclick = () => HRVLAB.aplicar({ n: 2 });
      return;
    }
    cv.style.cursor = ''; cv.onclick = null;
    const G = Math.min(P.G, 30), L = H - 20 * d, x0 = 10 * d, y0 = 10 * d;
    const X = a => x0 + L * (a - (Z3[0] - R0)) / (2 * R0), Y = b => y0 + L * ((Z3[1] + R0) - b) / (2 * R0);
    c.save(); c.beginPath(); c.rect(x0, y0, L, L); c.clip();
    c.fillStyle = '#fff'; c.fillRect(x0, y0, L, L);
    const arco = (cx, cy, r, col2, w, dash) => { c.strokeStyle = col2; c.lineWidth = w * d; c.setLineDash(dash.map(v => v * d)); c.beginPath(); for (let k = 0; k <= 400; k++) { const t = 2 * Math.PI * k / 400, a = cx + r * Math.cos(t), b = cy + r * Math.sin(t); k ? c.lineTo(X(a), Y(b)) : c.moveTo(X(a), Y(b)); } c.stroke(); c.setLineDash([]); };
    arco(0, 0, 1, '#111', 1.6, []);                 // |q| = 1
    arco(-1, 0, 1, '#7048e8', 1.4, [5, 4]);          // |q + 1| = 1 (frontera exterior)
    c.strokeStyle = '#7048e8'; c.setLineDash([5 * d, 4 * d]); c.beginPath(); c.moveTo(X(-0.5), Y(Z3[1] - R0)); c.lineTo(X(-0.5), Y(Z3[1])); c.stroke(); c.setLineDash([]); // Re q = −½ (interior)
    c.strokeStyle = '#2b8a3e'; c.lineWidth = 4 * d; c.beginPath(); for (let k = 0; k <= 60; k++) { const t = T3 - 0.3 * k / 60; k ? c.lineTo(X(Math.cos(t)), Y(Math.sin(t))) : c.moveTo(X(Math.cos(t)), Y(Math.sin(t))); } c.stroke();
    for (let g = 2; g <= G; g++) for (const z of HRV.raicesE(2, g)) {
      if (Math.abs(z[0] - Z3[0]) > R0 || Math.abs(z[1] - Z3[1]) > R0) continue;
      const an = enC(z) && ang(z) > T3 + 1e-9 && ang(z) < T3 + 0.4;
      c.fillStyle = col(g, G); c.beginPath(); c.arc(X(z[0]), Y(z[1]), (an ? 5 : 2.2) * d, 0, 7); c.fill();
      if (an) { c.strokeStyle = '#d11'; c.lineWidth = 1.5 * d; c.beginPath(); c.arc(X(z[0]), Y(z[1]), 8 * d, 0, 7); c.stroke(); }
    }
    c.fillStyle = '#111'; c.beginPath(); c.arc(X(Z3[0]), Y(Z3[1]), 3.5 * d, 0, 7); c.fill();
    c.fillText('ζ₃', X(Z3[0]) + 6 * d, Y(Z3[1]) - 6 * d);
    c.restore(); c.strokeStyle = '#ccc'; c.lineWidth = d; c.strokeRect(x0, y0, L, L);
    c.fillStyle = '#2b8a3e'; c.fillText(T('predicted arc', 'arco predicho'), x0 + 6 * d, y0 + L - 22 * d); c.fillStyle = '#7048e8'; c.fillText(T('borders', 'fronteras'), x0 + 6 * d, y0 + L - 8 * d);
    c.fillStyle = '#d11'; c.fillText(T('○ zero past the arc', '○ cero pasado el arco'), x0 + 6 * d, y0 + L - 36 * d);
    const xa = x0 + L + 46 * d, wa = W - xa - 14 * d, pts = [];
    for (let g = 4; g <= G; g += 3) for (const z of anomalos(g)) pts.push([g, (g - 1) * (ang(z) - T3) / Math.PI]);
    const gx = g => xa + wa * (g - 2) / (Math.max(G, 6) - 2), vy = v => y0 + L - L * (v - 0.15) / 0.08, KAPPA = 0.2110238708;
    c.strokeStyle = '#999'; c.lineWidth = d; c.beginPath(); c.moveTo(xa, y0); c.lineTo(xa, y0 + L); c.lineTo(xa + wa, y0 + L); c.stroke();
    c.fillStyle = '#555'; [0.16, 0.18, 0.2, 0.22].forEach(v => c.fillText(v.toFixed(2), xa - 32 * d, vy(v) + 4 * d));
    c.setLineDash([6 * d, 4 * d]); c.strokeStyle = '#2b8a3e'; c.lineWidth = 1.5 * d; c.beginPath(); c.moveTo(xa, vy(KAPPA)); c.lineTo(xa + wa, vy(KAPPA)); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#2b8a3e'; c.fillText('κ = 0.2110 (4 cos πκ = e^(√3·πκ))', xa + wa - 230 * d, vy(KAPPA) - 6 * d);
    c.strokeStyle = 'rgba(43,138,62,0.45)'; c.lineWidth = d; c.beginPath(); for (let g = 4; g <= Math.max(G, 6); g += 0.25) { const x = gx(g), y = vy(KAPPA - 0.0555 / (g - 1)); g === 4 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
    for (let g = 4; g <= G; g += 6) c.fillText(g, gx(g) - 5 * d, y0 + L + 14 * d);
    pts.forEach(([g, v]) => { c.fillStyle = col(g, G); c.beginPath(); c.arc(gx(g), vy(v), 4.5 * d, 0, 7); c.fill(); });
    c.fillStyle = '#222'; c.fillText(T('(g − 1) × (angle past 2π/3) / π, for g ≡ 1 (mod 3)', '(g − 1) × (ángulo pasado 2π/3) / π, para g ≡ 1 (mod 3)'), xa + 6 * d, y0 + 22 * d);
    c.fillText(T('dashed: the limit κ; thin curve: κ − 0.0555/(g − 1)', 'discontinua: el límite κ; curva fina: κ − 0,0555/(g − 1)'), xa + 6 * d, y0 + 37 * d);
    if (!pts.length) { c.fillStyle = '#555'; c.fillText(T('Raise «stack genera» to 4 or more to see points here.', 'Sube «apilar géneros» a 4 o más para ver puntos aquí.'), xa + 6 * d, y0 + L / 2); }
    window.HRVZOOM.ultimo = pts;
  }
  window.HRVZOOM = { dibujar, anomalos };
})();

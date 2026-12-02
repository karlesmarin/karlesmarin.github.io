(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const TR = window.T || (e => e);  // idioma (i18n.js); T está ocupado por transformaciones locales
  const LIM = { 2: 30, 3: 8, 4: 5, 5: 3 };              // g máximo por n (grado de Ẽ ≤ 174)
  const P = { n: 2, g: 6, w: 2.4, m: 6, color: 'tipos', tienda: false, atr: true, pp: true, G: 16,
              bg: 4, camino: 'real', tend: -0.35, phi: 1.0, s: 1.0, vista: 'paisaje' };
  const TIPOS = [
    { nom: TR('Steinberg (deg q)', 'Steinberg (grado q)'), base: 'q²−1', col: [236, 151, 31] },
    { nom: TR('1-dim. characters (deg 1)', 'caracteres de dim. 1 (grado 1)'), base: 'q(q²−1)', col: [66, 133, 244] },
    { nom: TR('principal series (deg q+1)', 'serie principal (grado q+1)'), base: 'q(q−1)', col: [24, 170, 120] },
    { nom: TR('cuspidal (deg q−1)', 'cuspidal (grado q−1)'), base: 'q(q+1)', col: [165, 92, 230] }];
  function logBases(a, b) { // log|A|,|B|,|C|,|D|
    const m2 = Math.hypot(a * a - b * b - 1, 2 * a * b), mq = Math.hypot(a, b);
    return [Math.log(m2), Math.log(mq * m2), Math.log(mq * Math.hypot(a - 1, b)), Math.log(mq * Math.hypot(a + 1, b))];
  }
  function dominante(a, b) { const l = logBases(a, b); let k = 0; for (let i = 1; i < 4; i++) if (l[i] > l[k]) k = i; return [k, l[k]]; }
  function tienda(a, b) { return dominante(a, b)[1] / 3; } // límite g→∞ de log|Ẽ_2|/grado
  const TIPOS3 = [
    { nom: TR('trivial / 1-dim. (deg 1)', 'trivial / dim. 1 (grado 1)'), c: '1', col: [66, 133, 244] },
    { nom: TR('unipotent [2,1] (deg q(q+1))', 'unipotente [2,1] (grado q(q+1))'), c: '1', col: [32, 201, 151] },
    { nom: TR('Steinberg (deg q³)', 'Steinberg (grado q³)'), c: '1', col: [236, 151, 31] },
    { nom: TR('GL₂×GL₁, trivial (deg q²+q+1)', 'GL₂×GL₁, trivial (grado q²+q+1)'), c: '−1', col: [214, 51, 108] },
    { nom: TR('GL₂×GL₁, Steinberg (deg q(q²+q+1))', 'GL₂×GL₁, Steinberg (grado q(q²+q+1))'), c: '−1', col: [250, 210, 60] },
    { nom: TR('principal series (deg (q+1)(q²+q+1))', 'serie principal (grado (q+1)(q²+q+1))'), c: '⅓', col: [24, 150, 90] },
    { nom: TR('cuspidal of GL₃ (deg (q−1)²(q+1))', 'cuspidal de GL₃ (grado (q−1)²(q+1))'), c: '−⅓', col: [165, 92, 230] }];
  function logB3(a, b) {
    const lq = Math.log(Math.hypot(a, b)), l1 = Math.log(Math.hypot(a - 1, b)), lp = Math.log(Math.hypot(a + 1, b));
    const l3 = Math.log(Math.hypot(a * a - b * b + a + 1, 2 * a * b + b));
    return [3 * lq + 2 * l1 + lp + l3, 2 * lq + 2 * l1 + l3, 2 * l1 + lp + l3, 3 * lq + 2 * l1 + lp, 2 * lq + 2 * l1 + lp, 3 * lq + 2 * l1, 3 * lq + l3];
  }
  const conTipos = () => P.n === 2 || P.n === 3;
  const tiposN = () => (P.n === 3 ? TIPOS3 : TIPOS);
  function domN(a, b) { const l = P.n === 3 ? logB3(a, b) : logBases(a, b); let k = 0; for (let i = 1; i < l.length; i++) if (l[i] > l[k]) k = i; return [k, l[k]]; }
  function tiendaN(a, b) { return domN(a, b)[1] / (P.n === 3 ? 8 : 3); } // límite g→∞ de log|Ẽ_n|/grado (grado = 3r o 8r)
  function atractor() {
    const cs = [], N = 140;
    for (const s of [1, -1]) {
      const arco = [];
      for (let i = 0; i <= N; i++) { const f = -2 * Math.PI / 3 + 4 * Math.PI / 3 * i / N; arco.push([s + s * Math.cos(f), Math.sin(f)]); }
      cs.push(arco);
      const seg = []; for (let i = 0; i <= N; i++) { const y = -Math.sqrt(3) / 2 + Math.sqrt(3) * i / N; seg.push([s / 2, y]); }
      cs.push(seg);
    }
    for (const [a0, a1] of [[Math.PI / 3, 2 * Math.PI / 3], [4 * Math.PI / 3, 5 * Math.PI / 3]]) {
      const arc = []; for (let i = 0; i <= N; i++) { const f = a0 + (a1 - a0) * i / N; arc.push([Math.cos(f), Math.sin(f)]); }
      cs.push(arc);
    }
    return cs;
  }
  const ATR = atractor();
  function datos(n, g) { const c = HRV.Etilde(n, g), zs = HRV.raicesE(n, g); return { c, zs, deg: c.length - 1 }; }
  function logArg(a, b, zs) { let l = 0, t = 0; for (const [x, y] of zs) { l += Math.log(Math.hypot(a - x, b - y)); t += Math.atan2(b - y, a - x); } return [l, t]; }
  function hsl(h, s, l) {
    const f = k => { const kk = (k + h * 12) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(kk - 3, 9 - kk, 1)); };
    return [255 * f(0), 255 * f(8), 255 * f(4)];
  }
  const rgb = (c, s) => `rgb(${(c[0] * s) | 0},${(c[1] * s) | 0},${(c[2] * s) | 0})`;
  const POTP = [2, 3, 4, 5, 7, 8, 9, 11, 13, 16, 17, 19, 23, 25, 27, 29, 31, 32];
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  const memoCic = {};
  function anulaEn(n, g, d) { const k = n + ',' + g + ',' + d; if (!(k in memoCic)) memoCic[k] = HRV.multCiclo(HRV.Etilde(n, g), d); return memoCic[k]; }
  const esc = {};
  function escena(id, op) { if (!esc[id]) esc[id] = Escena($(id), op); return esc[id]; }
  const ZL = -0.6, ZH = 1.1, zsc = u => (Math.max(ZL, Math.min(ZH, u)) - 0.25) * 0.75;

  function paisaje() {
    const S = escena('c3-paisaje', { yaw: 0.6, pitch: 0.62 }); S.limpiar();
    const { zs, deg } = datos(P.n, P.g), w = P.w, N = 52, n2 = P.n === 2;
    if (deg === 0) { S.dibujar(); return; }
    const U = [], Ar = [];
    for (let i = 0; i <= N; i++) {
      U.push([]); Ar.push([]);
      for (let j = 0; j <= N; j++) { const a = -w + 2 * w * i / N, b = -w + 2 * w * j / N, [l, t] = logArg(a, b, zs); U[i].push(l / deg); Ar[i].push(t); }
    }
    const X = i => -1 + 2 * i / N;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const p = [[X(i), X(j), zsc(U[i][j])], [X(i + 1), X(j), zsc(U[i + 1][j])], [X(i + 1), X(j + 1), zsc(U[i + 1][j + 1])], [X(i), X(j + 1), zsc(U[i][j + 1])]];
      const nx = (p[0][2] - p[1][2] + p[3][2] - p[2][2]) * N / 2, ny = (p[0][2] - p[3][2] + p[1][2] - p[2][2]) * N / 2;
      const a = -w + 2 * w * (i + 0.5) / N, b = -w + 2 * w * (j + 0.5) / N;
      let col;
      if (P.color === 'tipos' && conTipos()) col = tiposN()[domN(a, b)[0]].col;
      else { const t = Ar[i][j]; col = hsl(((t / (2 * Math.PI)) % 1 + 1) % 1, 0.75, 0.55); }
      S.quad(p, rgb(col, S.sombra([nx, ny, 1], 0.45)));
    }
    if (P.tienda && conTipos()) {
      for (let i = 0; i <= N; i += 4) {  const f = [], h = []; for (let j = 0; j <= N; j++) { const a = -w + 2 * w * i / N, b = -w + 2 * w * j / N; f.push([X(i), X(j), zsc(tiendaN(a, b)) + 0.01]); h.push([X(j), X(i), zsc(tiendaN(b, a)) + 0.01]); } S.polilinea(f, 'rgba(255,255,255,0.55)', 0.7); S.polilinea(h, 'rgba(255,255,255,0.55)', 0.7); }
    }
    if (P.atr && n2) for (const cv of ATR) S.polilinea(cv.filter(([a, b]) => Math.abs(a) <= w && Math.abs(b) <= w).map(([a, b]) => [a / w, b / w, zsc(logArg(a, b, zs)[0] / deg) + 0.02]), '#fff', 2.2, -0.02);
    const circ = []; for (let k = 0; k <= 160; k++) { const f = 2 * Math.PI * k / 160, a = Math.cos(f), b = Math.sin(f); circ.push([a / w, b / w, zsc(logArg(a, b, zs)[0] / deg) + 0.012]); }
    S.polilinea(circ, 'rgba(20,20,20,0.9)', 1.4, -0.01);
    for (const [a, b] of zs) if (Math.abs(a) <= w && Math.abs(b) <= w) S.punto([a / w, b / w, zsc(ZL)], '#d11', 3, '#fff');
    for (let j = 0; j < P.m; j++) {
      const f = 2 * Math.PI * j / P.m, a = Math.cos(f), b = Math.sin(f), d = P.m / gcd(j, P.m);
      const cero = anulaEn(P.n, P.g, d) > 0;
      S.punto([a / w, b / w, zsc(cero ? ZL : logArg(a, b, zs)[0] / deg) + 0.03], cero ? '#ffeb3b' : '#fff', 3.5, '#000');
    }
    for (const [a, b] of (window.HRVSILLAS || {})[P.n] || []) { // sillas del término de Steinberg, sobre la superficie
      const h = zsc(logArg(a, b, zs)[0] / deg);
      S.linea([a / w, b / w, h], [a / w, b / w, h + 0.12], '#111', 2); S.punto([a / w, b / w, h + 0.12], '#111', 4.5, '#fff');
      if (a === 0 && b === 0) S.texto([0, 0, h + 0.2], TR('saddle', 'silla'), '#111', 12);
    }
    if (P.pp) for (const p of POTP) if (p <= w) {
      const h = zsc(logArg(p, 0, zs)[0] / deg);
      S.linea([p / w, 0, zsc(ZL)], [p / w, 0, h + 0.15], '#c8a200', 2); S.texto([p / w, 0, h + 0.16], '𝔽' + p, '#7a5c00', 12);
    }
    const zf = zsc(ZL) - 0.004; // suelo con rejilla: los ceros se posan en él
    for (let k = -4; k <= 4; k++) { S.linea([k / 4, -1, zf], [k / 4, 1, zf], 'rgba(0,0,0,0.10)', 0.8, 0.5); S.linea([-1, k / 4, zf], [1, k / 4, zf], 'rgba(0,0,0,0.10)', 0.8, 0.5); }
    S.linea([-1, 0, zf], [1, 0, zf], 'rgba(0,0,0,0.45)', 1.2, 0.4); S.texto([1, 0, zf], 'Re q', '#333', 11);
    S.linea([0, -1, zf], [0, 1, zf], 'rgba(0,0,0,0.25)', 1, 0.4); S.texto([0, 1, zf], 'Im q', '#333', 11);
    S.dibujar();
  }
  function plano2D(cv, w, zs, deg, modo, extra) {
    const R = 240, n2 = P.n === 2, tmp = document.createElement('canvas'); tmp.width = R; tmp.height = R;
    const tc = tmp.getContext('2d'), img = tc.createImageData(R, R);
    for (let py = 0; py < R; py++) for (let px = 0; px < R; px++) {
      const a = -w + 2 * w * (px + 0.5) / R, b = w - 2 * w * (py + 0.5) / R;
      const [l, t] = deg ? logArg(a, b, zs) : [0, 0];
      const banda = 0.82 + 0.18 * ((((deg ? l / deg : 0) * 12) % 1 + 1) % 1);
      let c;
      if (modo === 'tipos' && conTipos()) c = tiposN()[domN(a, b)[0]].col.map(v => v * banda);
      else c = hsl(((t / (2 * Math.PI)) % 1 + 1) % 1, 0.8, 0.3 + 0.3 * banda);
      const o = 4 * (py * R + px); img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255;
    }
    tc.putImageData(img, 0, 0);
    const d = window.devicePixelRatio || 1, W = cv.clientWidth * d; cv.width = W; cv.height = W;
    const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = true; ctx.drawImage(tmp, 0, 0, W, W);
    const T = (a, b) => [(a + w) / (2 * w) * W, (w - b) / (2 * w) * W];
    ctx.lineWidth = 1.2 * d; ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.beginPath(); for (let k = 0; k <= 200; k++) { const f = 2 * Math.PI * k / 200, [x, y] = T(Math.cos(f), Math.sin(f)); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.moveTo(...T(-w, 0)); ctx.lineTo(...T(w, 0)); ctx.moveTo(...T(0, -w)); ctx.lineTo(...T(0, w)); ctx.stroke();
    if (P.atr && n2) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6 * d; for (const c of ATR) { ctx.beginPath(); c.forEach(([a, b], i) => i ? ctx.lineTo(...T(a, b)) : ctx.moveTo(...T(a, b))); ctx.stroke(); } }
    for (const [a, b] of zs) { const [x, y] = T(a, b); ctx.beginPath(); ctx.arc(x, y, 3 * d, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = d; ctx.stroke(); }
    if (P.pp) { ctx.fillStyle = '#7a5c00'; ctx.font = 11 * d + 'px system-ui'; for (const p of POTP) if (p <= w) { const [x, y] = T(p, 0); ctx.fillRect(x - d, y - 6 * d, 2 * d, 12 * d); ctx.fillText('𝔽' + p, x + 2 * d, y - 8 * d); } }
    if (extra) extra(ctx, T, d);
  }
  function paisaje2D() {
    const { zs, deg } = datos(P.n, P.g), cv = $('c2-paisaje');
    plano2D(cv, P.w, zs, deg, P.color, (ctx, T, d) => {
      for (let j = 0; j < P.m; j++) { const f = 2 * Math.PI * j / P.m, [x, y] = T(Math.cos(f), Math.sin(f)), cero = anulaEn(P.n, P.g, P.m / gcd(j, P.m)) > 0; ctx.beginPath(); ctx.arc(x, y, 4 * d, 0, 7); ctx.strokeStyle = cero ? '#ffeb3b' : '#fff'; ctx.lineWidth = 2 * d; ctx.stroke(); }
      for (const [a, b] of (window.HRVSILLAS || {})[P.n] || []) { // sillas del término de Steinberg: rombo negro con borde blanco
        const [x, y] = T(a, b), s = 8 * d; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath();
        ctx.fillStyle = '#111'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * d; ctx.stroke();
        ctx.font = `bold ${12 * d}px system-ui`; ctx.lineWidth = 3 * d; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.fillStyle = '#111';
        const et = TR('saddle', 'silla'); ctx.strokeText(et, x + s + 3 * d, y - 3 * d); ctx.fillText(et, x + s + 3 * d, y - 3 * d);
      }
    });
    cv.onmousemove = e => {
      const r = cv.getBoundingClientRect(), a = -P.w + 2 * P.w * (e.clientX - r.left) / r.width, b = P.w - 2 * P.w * (e.clientY - r.top) / r.height;
      const silla = ((window.HRVSILLAS || {})[P.n] || []).some(([x, y]) => Math.hypot(a - x, b - y) < 0.02 * P.w);
      const [l, t] = logArg(a, b, zs); let dz = Infinity; for (const [x, y] of zs) dz = Math.min(dz, Math.hypot(a - x, b - y));
      $('lect-paisaje').textContent = `q = ${a.toFixed(3)} ${b < 0 ? '−' : '+'} ${Math.abs(b).toFixed(3)}i · log₁₀|Ẽ| = ${(l / Math.LN10).toFixed(2)} · arg Ẽ = ${(((t % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI).toFixed(2)}` +
        (conTipos() ? ` · ${TR('dominant', 'domina')}: ${tiposN()[domN(a, b)[0]].nom}` : '') + ` · ${TR('nearest zero at', 'cero más cercano a')} ${dz.toFixed(3)}` +
        (silla ? ` · ◆ ${TR('saddle of the Steinberg term (b′ = 0)', 'silla del término de Steinberg (b′ = 0)')}` : '');
    };
  }
  function huecoMax(zs, g) { let m = 0; for (const [a, b] of zs) { const l = logBases(a, b).sort((x, y) => y - x); m = Math.max(m, l[0] - l[1]); } return (2 * g - 2) * m; }
  function torre() {
    const S = escena('c3-torre', { yaw: 0.9, pitch: 0.35 }); S.limpiar();
    const G = Math.min(P.G, LIM[P.n]), w = P.w, n2 = P.n === 2, z = g => -0.8 + 1.6 * (g - 2) / Math.max(1, G - 2);
    for (let g = 2; g <= G; g++) {
      const { zs } = datos(P.n, g), c = hsl(0.62 - 0.55 * (g - 2) / Math.max(1, G - 2), 0.8, 0.45);
      for (const [a, b] of zs) if (Math.abs(a) <= w && Math.abs(b) <= w) S.punto([a / w, b / w, z(g)], rgb(c, 1), 2.2);
      if (g === 2 || g === G) { const r = []; for (let k = 0; k <= 100; k++) { const f = 2 * Math.PI * k / 100; r.push([Math.cos(f) / w, Math.sin(f) / w, z(g)]); } S.polilinea(r, 'rgba(0,0,0,0.35)', 1); }
      if (g % 4 === 2 || g === G) S.texto([1, -1, z(g)], 'g = ' + g, '#333', 11);
    }
    if (n2 && P.atr) for (const cv of ATR) { const pts = cv.filter(([a, b]) => Math.abs(a) <= w && Math.abs(b) <= w); S.polilinea(pts.map(([a, b]) => [a / w, b / w, z(G) + 0.12]), '#111', 2.2); S.polilinea(pts.map(([a, b]) => [a / w, b / w, z(2) - 0.05]), 'rgba(0,0,0,0.25)', 1); }
    if (n2) S.texto([0, 0, z(G) + 0.2], TR('g → ∞ (predicted borders)', 'g → ∞ (fronteras predichas)'), '#111', 12);
    S.dibujar();
  }
  function torre2D() {
    const cv = $('c2-torre'), d = window.devicePixelRatio || 1, W = cv.clientWidth * d, H = W * 0.8; cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), gs = [], hu = [], ci = [];
    for (let g = 2; g <= Math.min(P.G, LIM[P.n]); g++) { const { zs } = datos(P.n, g); gs.push(g); hu.push(P.n === 2 ? huecoMax(zs, g) : 0); ci.push(zs.filter(([a, b]) => Math.abs(Math.hypot(a, b) - 1) < 1e-6).length / Math.max(1, zs.length)); }
    const gM = Math.max(3, gs[gs.length - 1]);
    const x = g => 40 * d + (W - 60 * d) * (g - 2) / (gM - 2), y1 = v => H - 30 * d - (H - 70 * d) * v / 2, y2 = v => H - 30 * d - (H - 70 * d) * v;
    c.fillStyle = '#fafaf7'; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(66,133,244,0.3)'; gs.forEach((g, i) => { c.fillRect(x(g) - 3 * d, y2(ci[i]), 6 * d, y2(0) - y2(ci[i])); });
    if (P.n === 2) {
      c.strokeStyle = '#d11'; c.lineWidth = 2 * d; c.beginPath(); gs.forEach((g, i) => i ? c.lineTo(x(g), y1(hu[i])) : c.moveTo(x(g), y1(hu[i]))); c.stroke();
      c.setLineDash([4 * d, 4 * d]); c.strokeStyle = '#555'; c.beginPath(); c.moveTo(x(2), y1(Math.LN2)); c.lineTo(x(gM), y1(Math.LN2)); c.stroke();
      c.strokeStyle = '#1b6b2f'; c.beginPath(); c.moveTo(x(2), y1(Math.log(5))); c.lineTo(x(gM), y1(Math.log(5))); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#1b6b2f'; c.font = 10 * d + 'px system-ui'; c.fillText(TR('log 5: proved ceiling', 'log 5: techo probado'), x(gM) - 110 * d, y1(Math.log(5)) - 4 * d);
      c.fillStyle = '#555'; c.fillText('log 2', x(gM) - 30 * d, y1(Math.LN2) - 4 * d);
    }
    c.fillStyle = '#222'; c.font = 11 * d + 'px system-ui';
    c.fillStyle = '#222'; c.font = 11 * d + 'px system-ui';
    c.fillText(P.n === 2 ? TR('red: r × (largest gap between the two leading terms at a zero), per genus', 'rojo: r × (mayor hueco entre los dos términos dominantes en un cero), por género') : TR('(gap curve only for n = 2)', '(curva de huecos solo para n = 2)'), 8 * d, 46 * d);
    c.fillText(TR('blue bars: fraction of zeros on |q| = 1', 'barras azules: fracción de ceros en |q| = 1'), 8 * d, 60 * d);
    gs.forEach(g => { if (g % 4 === 2) c.fillText(g, x(g) - 4 * d, H - 12 * d); }); c.fillText('g', W - 14 * d, H - 12 * d);
  }
  const estereo = (a, b) => { const r2 = a * a + b * b; return [2 * a / (1 + r2), 2 * b / (1 + r2), (r2 - 1) / (r2 + 1)]; };
  function esfera() {
    const S = escena('c3-esfera', { yaw: 0, pitch: 0.3, zoom: 1.05 }); S.limpiar();
    const { zs, deg } = datos(P.n, P.g), n2 = P.n === 2, NL = 36, NM = 72;
    const pt = (th, ph) => [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), -Math.cos(th)];
    const aQ = v => { const k = 1 / Math.max(1e-9, 1 - v[2]); return [v[0] * k, v[1] * k]; };
    for (let i = 0; i < NL; i++) for (let j = 0; j < NM; j++) {
      const th0 = Math.PI * i / NL, th1 = Math.PI * (i + 1) / NL, p0 = 2 * Math.PI * j / NM, p1 = 2 * Math.PI * (j + 1) / NM;
      const cen = pt((th0 + th1) / 2, (p0 + p1) / 2), [a, b] = aQ(cen);
      let col;
      if (P.color === 'tipos' && conTipos()) col = tiposN()[domN(a, b)[0]].col;
      else { const t = deg ? logArg(a, b, zs)[1] : 0; col = hsl(((t / (2 * Math.PI)) % 1 + 1) % 1, 0.75, 0.55); }
      S.quad([pt(th0, p0), pt(th1, p0), pt(th1, p1), pt(th0, p1)], rgb(col, S.sombra(cen, 0.5)));
    }
    const sobre = (a, b, e) => estereo(a, b).map(v => v * (e || 1.012));
    const ecu = []; for (let k = 0; k <= 160; k++) { const f = 2 * Math.PI * k / 160; ecu.push(sobre(Math.cos(f), Math.sin(f), 1.01)); } S.polilinea(ecu, '#111', 1.6);
    if (P.atr && n2) for (const cv of ATR) S.polilinea(cv.map(([a, b]) => sobre(a, b, 1.015)), '#fff', 2.2);
    for (const [a, b] of zs) S.punto(sobre(a, b, 1.03), '#d11', 3, '#fff');
    S.linea([-1.45, 0, 0], [1.45, 0, 0], '#c8a200', 1.6); S.texto([1.45, 0, 0], TR('q ↦ 1/q : rotation by π', 'q ↦ 1/q : giro de π'), '#7a5c00', 11);
    S.texto([0, 0, -1.12], '0', '#111', 13); S.texto([0, 0, 1.08], '∞', '#111', 13);
    if (P.pp) for (const p of POTP.slice(0, 8)) { const v = sobre(p, 0, 1.03); S.punto(v, '#c8a200', 3); S.texto(v, '𝔽' + p, '#7a5c00', 10); }
    for (let j = 0; j < P.m; j++) { const f = 2 * Math.PI * j / P.m, cero = anulaEn(P.n, P.g, P.m / gcd(j, P.m)) > 0; S.punto(sobre(Math.cos(f), Math.sin(f), 1.04), cero ? '#ffeb3b' : '#fff', 3.5, '#000'); }
    S.dibujar();
  }
  function joukowski2D() {
    const cv = $('c2-esfera'), d = window.devicePixelRatio || 1, W = cv.clientWidth * d, H = W * 0.7; cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), { zs } = datos(P.n, P.g), X0 = 3.6, Y0 = X0 * H / W;
    const T = (a, b) => [(a + X0) / (2 * X0) * W, (Y0 - b) / (2 * Y0) * H];
    c.fillStyle = '#fafaf7'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.moveTo(...T(-X0, 0)); c.lineTo(...T(X0, 0)); c.stroke();
    c.strokeStyle = '#111'; c.lineWidth = 3 * d; c.beginPath(); c.moveTo(...T(-2, 0)); c.lineTo(...T(2, 0)); c.stroke();
    if (P.atr && P.n === 2) { c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 1.5 * d; for (const cvv of ATR) { c.beginPath(); cvv.forEach(([a, b], i) => { const m = a * a + b * b, xr = a + a / m, xi = b - b / m; i ? c.lineTo(...T(xr, xi)) : c.moveTo(...T(xr, xi)); }); c.stroke(); } }
    const vistos = [];
    for (const [a, b] of zs) { const m = a * a + b * b, xr = a + a / m, xi = b - b / m; if (vistos.some(([u, v]) => Math.hypot(u - xr, v - xi) < 1e-7)) continue; vistos.push([xr, xi]); }
    for (const [xr, xi] of vistos) { const enSeg = Math.abs(xi) < 1e-6 && Math.abs(xr) <= 2, [x, y] = T(xr, xi); c.beginPath(); c.arc(x, y, 3.5 * d, 0, 7); c.fillStyle = enSeg ? '#d11' : Math.abs(xi) < 1e-6 ? '#1a7' : '#4285f4'; c.fill(); }
    c.fillStyle = '#222'; c.font = 11 * d + 'px system-ui';
    c.fillText(TR('x = q + 1/q (each x is the pair q, 1/q). Black segment [−2, 2] = image of |q| = 1.', 'x = q + 1/q (cada x es el par q, 1/q). Segmento negro [−2, 2] = imagen de |q| = 1.'), 8 * d, 46 * d);
    c.fillText(TR('red: zeros on |q| = 1 · green: real zeros · blue: the rest · grey: image of the predicted borders', 'rojo: ceros en |q| = 1 · verde: ceros reales · azul: el resto · gris: imagen de las fronteras predichas'), 8 * d, 60 * d);
    const nseg = vistos.filter(([xr, xi]) => Math.abs(xi) < 1e-6 && Math.abs(xr) <= 2).length;
    $('lect-esfera').textContent = TR(`deg R = ${vistos.length}; real roots of R in [−2, 2]: ${nseg} → ${2 * nseg} zeros of Ẽ on |q| = 1 (numerical here; certified by Sturm in the Python reference for n = 2, g ≤ 30).`, `grad R = ${vistos.length}; raíces reales de R en [−2, 2]: ${nseg} → ${2 * nseg} ceros de Ẽ en |q| = 1 (numérico aquí; certificado por Sturm en la referencia de Python para n = 2, g ≤ 30).`);
  }
  function aberthC(ar, ai, z0, it) {
    const n = ar.length - 1, zr = z0.map(z => z[0]), zi = z0.map(z => z[1]);
    const lr = ar[n], li = ai[n], l2 = lr * lr + li * li;
    const br = ar.map((v, k) => (v * lr + ai[k] * li) / l2), bi = ar.map((v, k) => (ai[k] * lr - v * li) / l2);
    for (let iter = 0; iter < (it || 200); iter++) {
      let mov = 0;
      for (let k = 0; k < n; k++) {
        let pr = 1, pi = 0, dr = 0, di = 0;
        for (let i = n - 1; i >= 0; i--) {
          const ndr = dr * zr[k] - di * zi[k] + pr, ndi = dr * zi[k] + di * zr[k] + pi; dr = ndr; di = ndi;
          const npr = pr * zr[k] - pi * zi[k] + br[i], npi = pr * zi[k] + pi * zr[k] + bi[i]; pr = npr; pi = npi;
        }
        const den = dr * dr + di * di; if (!(den > 0)) continue;
        const wr = (pr * dr + pi * di) / den, wi = (pi * dr - pr * di) / den;
        let sr = 0, si = 0;
        for (let j = 0; j < n; j++) if (j !== k) { const ur = zr[k] - zr[j], ui = zi[k] - zi[j], m2 = ur * ur + ui * ui; if (m2 > 0) { sr += ur / m2; si -= ui / m2; } }
        const tr = 1 - (wr * sr - wi * si), ti = -(wr * si + wi * sr), t2 = tr * tr + ti * ti;
        const cr = (wr * tr + wi * ti) / t2, ci = (wi * tr - wr * ti) / t2;
        if (!isFinite(cr) || !isFinite(ci)) continue;
        zr[k] -= cr; zi[k] -= ci; mov = Math.max(mov, Math.hypot(cr, ci));
      }
      if (mov < 1e-13) break;
    }
    return zr.map((v, k) => [v, zi[k]]);
  }
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cpow = (z, e) => { const r = Math.pow(Math.hypot(z[0], z[1]), e), f = Math.atan2(z[1], z[0]) * e; return [r * Math.cos(f), r * Math.sin(f)]; };
  const inv = t => { const m = t[0] * t[0] + t[1] * t[1]; return [t[0] / m, -t[1] / m]; };
  function tDe(s) { return P.camino === 'real' ? [-1 + s * (P.tend + 1), 0] : [-Math.cos(P.phi * Math.PI * s), -Math.sin(P.phi * Math.PI * s)]; }
  let trenzaCache = null;
  function trenzas() {
    const key = [P.bg, P.camino, P.tend, P.phi].join();
    if (trenzaCache && trenzaCache.key === key) return trenzaCache;
    const terms = H2DATA[P.bg].map(([i, j, c]) => [i, j, Number(c)]), dq = Math.max(...terms.map(t => t[0]));
    const coefs = t => { // F(u) = H(u/t, t) = Σ h_ij t^{j-i} u^i
      const ar = new Array(dq + 1).fill(0), ai = new Array(dq + 1).fill(0);
      for (const [i, j, c] of terms) { const p = cpow(t, j - i); ar[i] += c * p[0]; ai[i] += c * p[1]; }
      return [ar, ai];
    };
    const NS = 120, pasos = [];
    let [ar, ai] = coefs([-1, 0]);
    let zs = aberthC(ar, ai, HRV.raicesE(2, P.bg).map(([a, b]) => [-a, -b]), 400); // en t = -1, u = -q
    for (let k = 0; k <= NS; k++) {
      const t = tDe(k / NS);
      if (k) { [ar, ai] = coefs(t); zs = aberthC(ar, ai, zs, 200); }
      pasos.push({ t, zs: zs.map(z => z.slice()) });
    }
    trenzaCache = { key, pasos, z0: pasos[0].zs }; return trenzaCache;
  }
  function trenzas3D() {
    const S = escena('c3-trenzas', { yaw: 0.5, pitch: 0.25 }); S.limpiar();
    const { pasos, z0 } = trenzas(), w = 2.6, NS = pasos.length - 1, z = k => -0.9 + 1.8 * k / NS, ok = u => Math.abs(u[0]) <= w && Math.abs(u[1]) <= w;
    for (let r = 0; r < z0.length; r++) {
      const col = rgb(hsl(r / z0.length, 0.8, 0.45), 1);
      for (let k = 0; k < NS; k++) { const a = pasos[k].zs[r], b = pasos[k + 1].zs[r]; if (ok(a) && ok(b)) S.linea([a[0] / w, a[1] / w, z(k)], [b[0] / w, b[1] / w, z(k + 1)], col, 1.8); }
      for (let k = 0; k < NS; k += 2) {
        const g1 = cmul([-z0[r][0], -z0[r][1]], inv(pasos[k].t)), g2 = cmul([-z0[r][0], -z0[r][1]], inv(pasos[k + 1].t));
        if (ok(g1) && ok(g2)) S.linea([g1[0] / w, g1[1] / w, z(k)], [g2[0] / w, g2[1] / w, z(k + 1)], 'rgba(0,0,0,0.22)', 1);
      }
    }
    const ks = Math.round(NS * P.s);
    for (const k of [0, ks, NS]) { const r = []; for (let i = 0; i <= 100; i++) { const f = 2 * Math.PI * i / 100; r.push([Math.cos(f) / w, Math.sin(f) / w, z(k)]); } S.polilinea(r, k === ks ? '#d11' : 'rgba(0,0,0,0.4)', k === ks ? 2 : 1); }
    const ft = t => t[1] === 0 ? 't = ' + t[0].toFixed(2) : `t = ${t[0].toFixed(2)}${t[1] < 0 ? '−' : '+'}${Math.abs(t[1]).toFixed(2)}i`;
    S.texto([1, 1, z(0)], ft(pasos[0].t) + TR('  (E-polynomial)', '  (polinomio E)'), '#111', 11); S.texto([1, 1, z(NS)], ft(pasos[NS].t), '#111', 11);
    S.dibujar();
  }
  function trenzas2D() {
    const cv = $('c2-trenzas'), d = window.devicePixelRatio || 1, W = cv.clientWidth * d; cv.width = W; cv.height = W;
    const c = cv.getContext('2d'), { pasos, z0 } = trenzas(), NS = pasos.length - 1, k = Math.round(NS * P.s), w = 2.6, T = (a, b) => [(a + w) / (2 * w) * W, (w - b) / (2 * w) * W];
    c.fillStyle = '#fafaf7'; c.fillRect(0, 0, W, W);
    c.strokeStyle = '#111'; c.lineWidth = 1.5 * d; c.beginPath(); for (let i = 0; i <= 200; i++) { const f = 2 * Math.PI * i / 200; i ? c.lineTo(...T(Math.cos(f), Math.sin(f))) : c.moveTo(...T(Math.cos(f), Math.sin(f))); } c.stroke();
    let desv = 0;
    pasos[k].zs.forEach((u, r) => {
      const g = cmul([-z0[r][0], -z0[r][1]], inv(pasos[k].t)); desv = Math.max(desv, Math.hypot(u[0] - g[0], u[1] - g[1]));
      const [gx, gy] = T(...g); c.beginPath(); c.arc(gx, gy, 4 * d, 0, 7); c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = d; c.stroke();
      const [x, y] = T(...u); c.beginPath(); c.arc(x, y, 3.5 * d, 0, 7); c.fillStyle = rgb(hsl(r / z0.length, 0.8, 0.45), 1); c.fill();
    });
    const t = pasos[k].t;
    $('lect-trenzas').textContent = `t = ${t[0].toFixed(3)}${t[1] < 0 ? ' − ' : ' + '}${Math.abs(t[1]).toFixed(3)}i · ` + TR(`zeros of H̃(M̃₂; u/t, t) in u = qt · hollow circles: where a PURE H = G(qt²) would put them (u = −u₀/t) · max distance to the pure prediction: ${desv.toFixed(3)}`, `ceros de H̃(M̃₂; u/t, t) en u = qt · círculos huecos: donde los pondría un H PURO = G(qt²) (u = −u₀/t) · distancia máxima a la predicción: ${desv.toFixed(3)}`);
    pesos2D();
  }
  function pesos2D() {
    const cv = $('c2-pesos'), d = window.devicePixelRatio || 1, W = cv.clientWidth * d, H = W * 0.75; cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), terms = H2DATA[P.bg].map(([i, j, v]) => [i, j, Number(v)]);
    const kmax = Math.max(...terms.map(t => t[1])), pmax = Math.max(...terms.map(t => t[0]));
    const X = k => 30 * d + (W - 45 * d) * k / kmax, Y = p => H - 25 * d - (H - 60 * d) * p / pmax;
    c.fillStyle = '#fafaf7'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(0,0,0,0.4)'; c.setLineDash([4 * d, 4 * d]); c.beginPath(); c.moveTo(X(0), Y(0)); c.lineTo(X(Math.min(kmax, 2 * pmax)), Y(Math.min(kmax, 2 * pmax) / 2)); c.stroke(); c.setLineDash([]);
    let pura = 0, total = 0;
    for (const [p, k, v] of terms) {
      const r = (1.5 + 2.2 * Math.log10(1 + Math.abs(v))) * d; total += Math.abs(v); if (k === 2 * p) pura += Math.abs(v);
      c.beginPath(); c.arc(X(k), Y(p), r, 0, 7); c.fillStyle = k === 2 * p ? 'rgba(209,17,17,0.75)' : 'rgba(66,133,244,0.55)'; c.fill();
    }
    c.fillStyle = '#222'; c.font = 11 * d + 'px system-ui';
    c.fillText(TR(`H̃(M̃₂; q, t) = Σ h·q^p t^k, g = ${P.bg}: dot at (k, 2p), area ~ log|h|. Dashed diagonal k = 2p = pure part (HRV p. 5).`, `H̃(M̃₂; q, t) = Σ h·q^p t^k, g = ${P.bg}: punto en (k, 2p), área ~ log|h|. Diagonal discontinua k = 2p = parte pura (HRV p. 5).`), 8 * d, 46 * d);
    c.fillText(TR(`red (pure monomials): Σ|h| = ${pura} of ${total}`, `rojo (monomios puros): Σ|h| = ${pura} de ${total}`), 8 * d, 60 * d);
    c.fillText(TR('k (degree) →', 'k (grado) →'), W - 90 * d, H - 6 * d); c.fillText('2p ↑', 4 * d, 44 * d);
  }
  function fmt(v) { return Math.abs(v) < 1e-9 ? '0' : Math.abs(v - Math.round(v)) < 1e-6 ? String(Math.round(v)) : v.toFixed(4); }
  function aritmetica() {
    const { c } = datos(P.n, P.g), mu = HRV.mobius(P.n), chi = c.reduce((a, v) => a + v, 0n), chiT = BigInt(mu) * BigInt(P.n) ** BigInt(2 * P.g - 3);
    let em1 = 0n; c.forEach((v, k) => { em1 += k % 2 ? -v : v; });
    const sig1 = k => { let t = 0; for (let e = 1; e <= k; e++) if (k % e === 0) t += e; return t; };
    const conj = P.n % 2 ? (() => { let t = 0n; for (let d = 1; d <= P.n; d++) if (P.n % d === 0 && HRV.mobius(d)) t += BigInt(HRV.mobius(d) * sig1(P.n / d)) * 4n ** BigInt((P.n / d - 1) * (P.g - 1)); return t / BigInt(P.n); })() : null;
    const val = (m, j) => { const [a, b] = HRV.evalRaiz(c, m, j); return fmt(a) + (Math.abs(b) > 1e-6 ? (b < 0 ? ' − ' : ' + ') + fmt(Math.abs(b)) + 'i' : ''); };
    const b = HRV.restos(c, P.m), sa = c.reduce((a, v) => a + (v < 0n ? -v : v), 0n), sb = b.reduce((a, v) => a + (v < 0n ? -v : v), 0n);
    const orb = HRV.orbitas(c, P.m);
    let h = `<table class="t"><tr><th>${TR('quantity', 'cantidad')} (n = ${P.n}, g = ${P.g})</th><th>${TR('value', 'valor')}</th><th>${TR('status', 'estado')}</th></tr>
      <tr><td>${TR('degree of Ẽ', 'grado de Ẽ')}</td><td>${c.length - 1}</td><td>${TR('exact', 'exacto')}</td></tr>
      <tr><td>Ẽ(1) vs μ(n)n<sup>2g−3</sup></td><td>${chi} vs ${chiT} ${chi === chiT ? '✓' : '✗'}</td><td><span class="b th">${TR('THEOREM', 'TEOREMA')}</span> HRV Cor. 1.1.1</td></tr>
      <tr><td>Ẽ(−1)</td><td class="mono">${em1}</td><td>${TR('exact', 'exacto')}</td></tr>`;
    if (conj !== null) h += `<tr><td>(1/n) Σ<sub>d|n</sub> μ(d) σ₁(n/d) 4<sup>(n/d−1)(g−1)</sup></td><td class="mono">${conj} ${conj === em1 ? '✓' : '✗'}</td><td><span class="b ob">${TR('OBSERVED', 'OBSERVADO')}</span> ${TR('n odd; proved for n = 3, exact for n = 3, 5, 7, 9', 'n impar; probado para n = 3, exacto en n = 3, 5, 7, 9')}</td></tr>`;
    const ER = TR('exact (residues)', 'exacto (restos)');
    h += `<tr><td>Ẽ(i)</td><td>${val(4, 1)}</td><td>${ER}</td></tr><tr><td>Ẽ(e<sup>2πi/3</sup>)</td><td>${val(3, 1)}</td><td>${ER}</td></tr>
      <tr><td>Ẽ(e<sup>2πi/${P.m}</sup>)</td><td>${val(P.m, 1)}</td><td>${ER}</td></tr>
      <tr><td>${TR('residues', 'restos')} b<sub>r</sub> ${TR('of', 'de')} Ẽ mod q<sup>${P.m}</sup> − 1</td><td class="mono">${b.join(', ')}</td><td>${TR('exact', 'exacto')}</td></tr>
      <tr><td>${TR('surviving mass', 'masa superviviente')} C<sub>${P.m}</sub> = Σ|b<sub>r</sub>| / Σ|a<sub>k</sub>|</td><td>${(Number(sb) / Number(sa)).toExponential(3)}</td><td>${TR('computed', 'calculado')}</td></tr>
      <tr><td>${TR('cyclic-sieving orbit test', 'test de órbitas de criba cíclica')} N<sub>d</sub>, d | ${P.m}</td><td class="mono">${orb.map(([d, v]) => d + ':' + fmt(v)).join('  ')}</td><td>${orb.every(([, v]) => v >= -1e-9 && Math.abs(v - Math.round(v)) < 1e-6) ? TR('passes', 'pasa') : `<span class="b no">${TR('FAILS', 'FALLA')}</span>`} (Ẽ(1) ${chi < 0n ? TR('< 0: no CSP possible', '< 0: no cabe criba cíclica') : '≥ 0'})</td></tr></table>`;
    $('tabla-arit').innerHTML = h;
    let q1 = '<table class="t"><tr><th>n \\ g</th>'; for (let g = 2; g <= 6; g++) q1 += `<th>${g}</th>`; q1 += '</tr>';
    for (let n = 2; n <= 5; n++) { q1 += `<tr><th>${n}</th>`; for (let g = 2; g <= 6; g++) { if (g > LIM[n]) { q1 += '<td>·</td>'; continue; } let v = 0n; HRV.Etilde(n, g).forEach((x, k) => { v += k % 2 ? -x : x; }); q1 += `<td class="mono">${v}</td>`; } q1 += '</tr>'; }
    $('tabla-q1').innerHTML = q1 + '</table>';
    mapaCiclo();
  }
  function mapaCiclo() {
    const cv = $('c2-ciclo'), d = window.devicePixelRatio || 1, W = cv.clientWidth * d, gs = [], M = 24;
    for (let g = 2; g <= LIM[P.n]; g++) gs.push(g);
    const ch = 16 * d, H = (gs.length + 1) * ch + 4 * d; cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), cw = (W - 40 * d) / M;
    c.fillStyle = '#fafaf7'; c.fillRect(0, 0, W, H); c.font = 10 * d + 'px system-ui';
    for (let m = 1; m <= M; m++) { c.fillStyle = '#333'; c.fillText(m, 40 * d + (m - 1) * cw + 2 * d, 12 * d); }
    gs.forEach((g, r) => {
      c.fillStyle = '#333'; c.fillText('g=' + g, 2 * d, (r + 2) * ch - 4 * d);
      for (let m = 1; m <= M; m++) { const k = anulaEn(P.n, g, m); if (k) { c.fillStyle = `rgba(209,17,17,${Math.min(1, 0.35 + 0.2 * k)})`; c.fillRect(40 * d + (m - 1) * cw, (r + 1) * ch, cw - d, ch - d); c.fillStyle = '#fff'; c.fillText(k, 40 * d + (m - 1) * cw + 3 * d, (r + 2) * ch - 4 * d); } }
    });
    $('lect-ciclo').textContent = TR(`multiplicity of Φ_m (m = 1…${M}, columns) in Ẽ_${P.n}(q) for each genus (rows); exact division in ℤ[q]; empty cell = 0.`, `multiplicidad de Φ_m (m = 1…${M}, columnas) en Ẽ_${P.n}(q) para cada género (filas); división exacta en ℤ[q]; celda vacía = 0.`);
  }
  function acotar() {
    P.n = Math.max(2, Math.min(5, P.n | 0)); P.g = Math.max(2, Math.min(LIM[P.n], P.g | 0));
    P.w = Math.max(0.8, Math.min(3.6, +P.w)); P.m = Math.max(2, Math.min(24, P.m | 0));
    P.G = Math.max(3, Math.min(30, P.G | 0)); P.bg = Math.max(2, Math.min(8, P.bg | 0));
    P.tend = Math.max(-3, Math.min(-0.1, +P.tend)); P.phi = Math.max(0.05, Math.min(1, +P.phi)); P.s = Math.max(0, Math.min(1, +P.s));
  }
  function aControles() {
    $('in-n').value = P.n; $('in-g').max = LIM[P.n]; $('in-g').value = P.g; $('v-g').textContent = P.g; $('v-gmax').textContent = LIM[P.n];
    $('in-w').value = P.w; $('v-w').textContent = (+P.w).toFixed(1); $('in-m').value = P.m; $('v-m').textContent = P.m;
    $('in-color').value = P.color; $('in-tienda').checked = P.tienda; $('in-atr').checked = P.atr; $('in-pp').checked = P.pp;
    $('in-G').value = P.G; $('v-G').textContent = Math.min(P.G, LIM[P.n]); $('in-bg').value = P.bg; $('v-bg').textContent = P.bg;
    $('in-camino').value = P.camino; $('in-tend').value = P.tend; $('v-tend').textContent = (+P.tend).toFixed(2);
    $('in-phi').value = P.phi; $('v-phi').textContent = (+P.phi).toFixed(2) + 'π'; $('in-s').value = P.s;
    $('fila-tend').style.display = P.camino === 'real' ? '' : 'none'; $('fila-phi').style.display = P.camino === 'real' ? 'none' : '';
  }
  function deControles() {
    P.n = +$('in-n').value; P.g = +$('in-g').value; P.w = +$('in-w').value; P.m = +$('in-m').value; P.color = $('in-color').value;
    P.tienda = $('in-tienda').checked; P.atr = $('in-atr').checked; P.pp = $('in-pp').checked; P.G = +$('in-G').value; P.bg = +$('in-bg').value;
    P.camino = $('in-camino').value; P.tend = +$('in-tend').value; P.phi = +$('in-phi').value; P.s = +$('in-s').value;
  }
  function resumen() {
    const { zs, deg } = datos(P.n, P.g);
    const circ = zs.filter(([a, b]) => Math.abs(Math.hypot(a, b) - 1) < 1e-6).length, real = zs.filter(([, b]) => Math.abs(b) < 1e-9).length;
    $('resumen').innerHTML = `Ẽ<sub>${P.n}</sub>, g = ${P.g}: ${TR('degree', 'grado')} ${deg} · ${TR('zeros on', 'ceros en')} |q| = 1: <b>${circ}</b> · ${TR('real zeros', 'ceros reales')}: <b>${real}</b>` +
      (P.n === 2 ? ` · Ẽ(i) ${anulaEn(2, P.g, 4) ? TR('= 0 (g even)', '= 0 (g par)') : TR('≠ 0 (g odd)', '≠ 0 (g impar)')} · r·${TR('max gap', 'hueco máx.')} ${huecoMax(zs, P.g).toFixed(3)}` : '');
  }
  function calcular() {
    acotar(); aControles();
    const t0 = performance.now();
    const T = window.T || (e => e), fallos = [];
    for (const k in esc) { try { esc[k].ajustar(); } catch (e) {  } }
    const V = [
      ['c3-paisaje', T('Landscape 3D', 'Paisaje 3D'), paisaje], ['c2-paisaje', T('Landscape 2D', 'Paisaje 2D'), paisaje2D],
      ['c3-torre', T('Genus tower 3D', 'Torre 3D'), torre], ['c2-torre', T('Convergence 2D', 'Convergencia 2D'), torre2D],
      ['c2-zeta3', T('Zoom near ζ₃', 'Zoom junto a ζ₃'), () => window.HRVZOOM && HRVZOOM.dibujar(P)],
      ['c3-esfera', T('Riemann sphere', 'Esfera de Riemann'), esfera], ['c2-esfera', T('x-plane', 'Plano x'), joukowski2D],
      ['c3-trenzas', T('Hodge braids 3D', 'Trenzas 3D'), trenzas3D], ['c2-trenzas', T('Braid slice 2D', 'Corte 2D'), trenzas2D],
      ['c2-ciclo', T('Roots of unity', 'Raíces de la unidad'), aritmetica], ['resumen', T('Summary line', 'Línea de resumen'), resumen],
      ['ex-resumen', T('Explanations', 'Explicaciones'), () => window.HRVEX && HRVEX.explicar(P)]];
    for (const [id, nom, f] of V) { try { f(); } catch (e) { fallos.push(nom); mostrarFallo(id, nom, e); } }
    try { if (window.HRVPRUEBAS) HRVPRUEBAS.correr(P); } catch (e) { fallos.push(T('Checks', 'Comprobaciones')); mostrarFallo('linea-pruebas', T('Checks', 'Comprobaciones'), e); }
    const s = ((performance.now() - t0) / 1000).toFixed(2);
    $('estado').innerHTML = fallos.length
      ? `⚠ ${T('computed in', 'calculado en')} ${s} s — <b style="color:#c92a2a">${fallos.length} ${T('view(s) failed', 'vista(s) fallaron')}: ${fallos.join(', ')}</b> (${T('the reason is shown in each one', 'el motivo está en cada una')})`
      : `✅ ${T('computed in', 'calculado en')} ${s} s`;
  }
  function mostrarFallo(id, nom, e) {
    console.error(nom, e);
    const T = window.T || (x => x), el = $(id); if (!el) return;
    const donde = ((e && e.stack) || '').split('\n').find(l => /\.js/.test(l)) || '';
    const lugar = (donde.match(/([a-z0-9]+\.js)(?:\?[^:]*)?:(\d+)/i) || []).slice(1).join(':');
    const motivo = (e && e.message) || String(e);
    if (el.tagName === 'CANVAS') {
      const d = window.devicePixelRatio || 1, W = Math.max(300, el.clientWidth) * d, H = Math.max(160, el.clientHeight || W * 0.5); el.width = W; el.height = H;
      const c = el.getContext('2d'); c.fillStyle = '#fff5f5'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c92a2a'; c.lineWidth = 2 * d; c.strokeRect(d, d, W - 2 * d, H - 2 * d);
      c.fillStyle = '#c92a2a'; c.font = `bold ${15 * d}px system-ui`; c.fillText('⚠ ' + T('This view failed: ', 'Esta vista ha fallado: ') + nom, 18 * d, 36 * d);
      c.fillStyle = '#333'; c.font = `${13 * d}px system-ui`;
      c.fillText(T('Why: ', 'Por qué: ') + motivo.slice(0, 110), 18 * d, 62 * d);
      if (lugar) c.fillText(T('Where: ', 'Dónde: ') + lugar, 18 * d, 84 * d);
      c.fillText(T('The other views are unaffected. Try other parameters, or reload the page.', 'Las demás vistas no se ven afectadas. Prueba otros parámetros o recarga la página.'), 18 * d, 106 * d);
    } else {
      el.innerHTML = `<div class="fallo">⚠ <b>${T('This part failed', 'Esta parte ha fallado')}: ${nom}</b><br>${T('Why', 'Por qué')}: ${motivo}${lugar ? `<br>${T('Where', 'Dónde')}: ${lugar}` : ''}</div>`;
    }
  }
  function enlace() {
    const q = Object.entries(P).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
    history.replaceState(null, '', '#' + q);
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(() => { $('estado').textContent = TR('🔗 link copied', '🔗 enlace copiado'); }, () => { $('estado').textContent = TR('🔗 link in the address bar', '🔗 enlace en la barra de direcciones'); });
  }
  function leerEnlace() {
    if (!location.hash) return;
    for (const par of location.hash.slice(1).split('&')) { const [k, v] = par.split('='); if (!(k in P)) continue; const d = decodeURIComponent(v); P[k] = typeof P[k] === 'number' ? +d : typeof P[k] === 'boolean' ? d === 'true' : d; }
  }
  function csv() {
    const { zs } = datos(P.n, P.g), filas = ['re,im,abs,arg'].concat(zs.map(([a, b]) => [a, b, Math.hypot(a, b), Math.atan2(b, a)].map(v => v.toPrecision(15)).join(',')));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([filas.join('\n')], { type: 'text/csv' })); a.download = `zeros_E${P.n}_g${P.g}.csv`; a.click();
  }
  const EJEMPLOS = [
    [TR('g = 2: golden ratio and ±i', 'g = 2: número áureo y ±i'), { n: 2, g: 2, w: 2.2, vista: 'paisaje' }],
    ['g = 4: Ẽ(i) = 0', { n: 2, g: 4, m: 4, vista: 'paisaje' }],
    [TR('g = 30: the borders fill with zeros', 'g = 30: las fronteras se llenan de ceros'), { n: 2, g: 30, w: 2.4, vista: 'paisaje', color: 'tipos' }],
    [TR('tower g = 2…30', 'torre g = 2…30'), { n: 2, G: 30, vista: 'torre' }],
    [TR('sphere: q ↦ 1/q', 'esfera: q ↦ 1/q'), { n: 2, g: 12, vista: 'esfera' }],
    ['n = 3, g = 4', { n: 3, g: 4, color: 'arg', vista: 'paisaje' }],
    [TR('braids: t from −1 to −0.35', 'trenzas: t de −1 a −0,35'), { bg: 4, camino: 'real', tend: -0.35, vista: 'trenzas' }],
    [TR('braids: t = −e^{iφ}', 'trenzas: t = −e^{iφ}'), { bg: 3, camino: 'circulo', phi: 1, vista: 'trenzas' }]];
  function marcar(v) { P.vista = v; document.querySelectorAll('.tab').forEach(b => b.classList.toggle('on', b.dataset.v === v)); }
  function vista(v, sinCalculo) { // ir a la sección (todas están siempre visibles)
    marcar(v);
    if (!sinCalculo) calcular();
    const el = $('p-' + v);
    if (el) { const b = document.querySelector('.mando'), alto = b ? 47 + b.offsetHeight : 150; window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - alto - 10, behavior: 'smooth' }); }
  }
  window.addEventListener('DOMContentLoaded', () => {
    if (location.search.includes('nostart')) { window.HRVDBG = { paisaje, paisaje2D, torre, torre2D, esfera, joukowski2D, trenzas3D, trenzas2D, aritmetica, aControles, acotar }; return; }
    leerEnlace();
    const fe = $('ejemplos');
    for (const [t, o] of EJEMPLOS) { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { Object.assign(P, o); vista(P.vista); }; fe.appendChild(b); }
    const rb = document.createElement('button'); rb.textContent = TR('🎲 random', '🎲 al azar'); rb.onclick = () => {
      P.n = 2 + Math.floor(Math.random() * 4); P.g = 2 + Math.floor(Math.random() * (LIM[P.n] - 1)); P.m = 2 + Math.floor(Math.random() * 11); vista(P.vista);
    }; fe.appendChild(rb);
    document.querySelectorAll('.tab').forEach(b => { b.onclick = () => vista(b.dataset.v, true); });
    const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) marcar(e.target.id.slice(2)); }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('.panel').forEach(p => io.observe(p));
    document.querySelectorAll('input,select').forEach(el => el.addEventListener(el.type === 'range' ? 'change' : 'change', () => {
      deControles(); if (el.id === 'in-s') { aControles(); trenzas3D(); trenzas2D(); return; } calcular();
    }));
    $('in-s').addEventListener('input', () => { deControles(); aControles(); trenzas3D(); trenzas2D(); });
    $('btn-calc').onclick = calcular; $('btn-link').onclick = enlace; $('btn-csv').onclick = csv;
    let anim = null;
    $('btn-anim').onclick = () => { if (anim) { clearInterval(anim); anim = null; return; } P.s = 0; anim = setInterval(() => { P.s = Math.min(1, P.s + 0.01); aControles(); trenzas3D(); trenzas2D(); if (P.s >= 1) { clearInterval(anim); anim = null; } }, 50); };
    let rec = null;
    const L = (en, es) => `<span lang="en">${en}</span><span lang="es">${es}</span>`;
    const RECORRIDOS = [
      { panel: 'p-paisaje', par: 'g', desde: () => 2, hasta: () => LIM[P.n], en: L('▶ animate g', '▶ animar g') },
      { panel: 'p-torre', par: 'G', desde: () => 3, hasta: () => LIM[P.n], en: L('▶ stack genera', '▶ apilar géneros') },
      { panel: 'p-esfera', par: 'g', desde: () => 2, hasta: () => LIM[P.n], en: L('▶ animate g', '▶ animar g') },
      { panel: 'p-arit', par: 'm', desde: () => 2, hasta: () => 24, en: L('▶ animate m', '▶ animar m') }];
    const parar = () => { if (!rec) return; clearInterval(rec.id); rec.btn.innerHTML = rec.r.en; rec.btn.classList.remove('on'); rec = null; };
    for (const r of RECORRIDOS) {
      const cab = document.querySelector('#' + r.panel + ' .cab'); if (!cab) continue;
      const btn = document.createElement('button'); btn.className = 'btn-rec'; btn.innerHTML = r.en; btn.title = TR('step through the parameter; click again to stop', 'recorre el parámetro; vuelve a pulsar para parar');
      btn.onclick = () => {
        const era = rec && rec.btn === btn; parar(); if (era) return;
        P[r.par] = r.desde(); calcular(); btn.innerHTML = L('■ stop', '■ parar') + ` (${r.par} = ${P[r.par]})`; btn.classList.add('on');
        rec = { btn, r, id: setInterval(() => {
          if (P[r.par] >= r.hasta()) { parar(); return; }
          P[r.par]++; calcular(); if (rec) btn.innerHTML = L('■ stop', '■ parar') + ` (${r.par} = ${P[r.par]})`;
        }, 900) };
      };
      cab.appendChild(btn);
    }
    window.HRVREC = { parar, activo: () => !!rec };
    const fondo = document.createElement('div'); fondo.className = 'velo'; document.body.appendChild(fondo);
    const cerrar = () => { const g = document.querySelector('.lienzo.grande'); if (!g) return; g.classList.remove('grande'); fondo.classList.remove('on'); document.body.style.overflow = ''; calcular(); };
    document.querySelectorAll('.lienzo').forEach(l => {
      const b = document.createElement('button'); b.className = 'abrir'; b.title = 'open in a large window'; b.textContent = '⤢';
      b.onclick = e => { e.stopPropagation(); if (l.classList.contains('grande')) { cerrar(); return; } l.classList.add('grande'); fondo.classList.add('on'); document.body.style.overflow = 'hidden'; b.textContent = '✕'; calcular(); };
      l.appendChild(b);
    });
    fondo.onclick = () => { document.querySelectorAll('.abrir').forEach(b => { b.textContent = '⤢'; }); cerrar(); };
    document.addEventListener('keydown', e => { if (e.key === 'Escape') fondo.onclick(); });
    calcular(); marcar(P.vista);
    if (location.hash && P.vista !== 'paisaje') vista(P.vista, true);
  });
  window.HRVLAB = { P, calcular, vista, esc, girar: on => { for (const k in esc) esc[k].auto = on; },
    aplicar: o => { Object.assign(P, o); calcular(); }, animar: () => $('btn-anim').click() };
})();

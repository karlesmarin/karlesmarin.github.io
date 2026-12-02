(function (raiz) {
  'use strict';
  function Escena(canvas, op) {
    op = op || {};
    const s = { canvas, ctx: canvas.getContext('2d'), yaw: op.yaw ?? 0.7, pitch: op.pitch ?? 0.55, zoom: op.zoom ?? 1,
      auto: op.auto ?? true, prims: [], arrastre: null, alDibujar: null, luz: [0.3, -0.5, 0.8] };
    function ajustar() {
      const r = canvas.getBoundingClientRect(), d = window.devicePixelRatio || 1;
      canvas.width = Math.max(10, r.width * d); canvas.height = Math.max(10, r.height * d);
    }
    s.ajustar = ajustar;
    function proy(p) { // p = [x,y,z] en unidades de escena (~[-1,1]); devuelve [sx, sy, prof]
      const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch);
      const x1 = p[0] * cy - p[1] * sy, y1 = p[0] * sy + p[1] * cy;
      const y2 = y1 * sp + p[2] * cp, z2 = -y1 * cp + p[2] * sp;
      const W = canvas.width, H = canvas.height, f = Math.min(W, H) * 0.42 * s.zoom, persp = 1 / (1 + 0.18 * y2);
      return [W / 2 + x1 * f * persp, H / 2 - z2 * f * persp, y2];
    }
    s.proy = proy;
    s.dibujar = function () {
      const c = s.ctx, W = canvas.width, H = canvas.height;
      c.clearRect(0, 0, W, H);
      const items = [];
      for (const q of s.prims) {
        const pp = q.pts.map(proy);
        let d = 0; for (const p of pp) d += p[2]; d /= pp.length;
        items.push([d + (q.sesgo || 0), q, pp]);
      }
      items.sort((a, b) => b[0] - a[0]);
      const dpr = window.devicePixelRatio || 1;
      for (const [, q, pp] of items) {
        if (q.t === 'q') {
          c.beginPath(); c.moveTo(pp[0][0], pp[0][1]); for (let i = 1; i < pp.length; i++) c.lineTo(pp[i][0], pp[i][1]); c.closePath();
          c.fillStyle = q.col; c.fill(); c.strokeStyle = q.col; c.lineWidth = 0.6; c.stroke();
        } else if (q.t === 'l') {
          c.beginPath(); c.moveTo(pp[0][0], pp[0][1]); c.lineTo(pp[1][0], pp[1][1]);
          c.strokeStyle = q.col; c.lineWidth = (q.w || 1) * dpr; c.stroke();
        } else if (q.t === 'p') {
          c.beginPath(); c.arc(pp[0][0], pp[0][1], (q.r || 3) * dpr, 0, 2 * Math.PI); c.fillStyle = q.col; c.fill();
          if (q.borde) { c.strokeStyle = q.borde; c.lineWidth = dpr; c.stroke(); }
        } else if (q.t === 'x') {
          c.font = (q.tam || 12) * dpr + 'px system-ui, sans-serif'; c.fillStyle = q.col; c.fillText(q.txt, pp[0][0] + 4 * dpr, pp[0][1] - 4 * dpr);
        }
      }
      if (s.alDibujar) s.alDibujar(c);
    };
    s.limpiar = function () { s.prims = []; };
    s.quad = function (pts, col, sesgo) { s.prims.push({ t: 'q', pts, col, sesgo }); };
    s.linea = function (a, b, col, w, sesgo) { s.prims.push({ t: 'l', pts: [a, b], col, w, sesgo }); };
    s.polilinea = function (ps, col, w, sesgo) { for (let i = 0; i + 1 < ps.length; i++) s.linea(ps[i], ps[i + 1], col, w, sesgo); };
    s.punto = function (p, col, r, borde, sesgo) { s.prims.push({ t: 'p', pts: [p], col, r, borde, sesgo }); };
    s.texto = function (p, txt, col, tam) { s.prims.push({ t: 'x', pts: [p], txt, col, tam, sesgo: -5 }); };
    s.sombra = function (n, base) {
      const L = s.luz, m = Math.hypot(n[0], n[1], n[2]) || 1;
      return base + (1 - base) * Math.max(0, (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / m / Math.hypot(...L));
    };
    canvas.addEventListener('pointerdown', e => { s.arrastre = [e.clientX, e.clientY, s.yaw, s.pitch]; s.auto = false; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => {
      if (!s.arrastre) return;
      s.yaw = s.arrastre[2] - (e.clientX - s.arrastre[0]) * 0.01;
      s.pitch = Math.max(-1.5, Math.min(1.5, s.arrastre[3] + (e.clientY - s.arrastre[1]) * 0.01));
      s.dibujar();
    });
    canvas.addEventListener('pointerup', () => { s.arrastre = null; });
    canvas.addEventListener('wheel', e => { e.preventDefault(); s.zoom = Math.max(0.4, Math.min(4, s.zoom * Math.exp(-e.deltaY * 0.001))); s.dibujar(); }, { passive: false });
    canvas.addEventListener('dblclick', () => { s.auto = !s.auto; });
    let ultimo = 0, coste = 10, enPantalla = false; // solo gira la escena que se ve
    new IntersectionObserver(es => { enPantalla = es[0].isIntersecting; }, { threshold: 0.25 }).observe(canvas);
    function bucle(t) { // giro automático adaptativo: espera al menos 3 veces lo que tarda un dibujo (hilo principal libre)
      if (s.auto && enPantalla && !document.hidden && t - ultimo > Math.max(40, 3 * coste)) {
        const t0 = performance.now(); s.yaw += 0.006 * Math.max(1, (t - ultimo) / 40); s.dibujar(); coste = 0.7 * coste + 0.3 * (performance.now() - t0); ultimo = t;
      }
      requestAnimationFrame(bucle);
    }
    requestAnimationFrame(bucle);
    window.addEventListener('resize', () => { ajustar(); s.dibujar(); });
    ajustar();
    return s;
  }
  raiz.Escena = Escena;
})(this);

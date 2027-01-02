// encaje: web de blueprints (no investigación): los dibujos del taller. El terreno usa el motor 3D de los labs (excovery/lemmario/assets/lab3d.js, una sola copia). Miré blueprints_web.mapas y
// visor-dibujo.js (dibujos hechos en Python, con zoom), excovery.lemmario.lab3d (modelos fijos de un lab) y la prueba de lector: no pintan datos que cambian al mover un mando. Los colores se leen de vistas/taller.css.
// Cada dibujo recibe los juicios de taller-juez.js ({i, d, v, inf, sup, r}) y llama a pulsa(i) y a pasa(i, ev); con i = −1, el ratón ha salido. Qué dibujos hay para cada forma de dominio lo dice vistas/taller.html.
import {LADO} from './taller-juez.js';

export const tinta = n => getComputedStyle(document.documentElement).getPropertyValue(`--t-${n}`).trim();
const DE = {si: 'si', no: 'no', '?': 'duda'};
const svg = (t, atr = {}, ...hijos) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', t);
  for (const [k, v] of Object.entries(atr)) if (v !== null && v !== undefined) e.setAttribute(k, v);
  e.append(...hijos);
  return e;
};
const papel = (caja, W, H) => svg('svg', {viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none'});
/** Los valores que llevan raya en un eje: unos cinco. */
function rayas(lo, hi) {
  const salto = [0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500].find(x => (hi - lo) / x <= 5) || 1000, sale = [];
  for (let k = Math.ceil(lo / salto - 1e-9); k * salto <= hi + 1e-9; k++) sale.push(Number((k * salto).toFixed(1)));
  return sale;
}

// ---- el terreno: los dos primeros parámetros de una rejilla
const prisma = (x, y, r, z0, z1) => [[x - r, y - r, z0], [x + r, y - r, z0], [x + r, y + r, z0], [x - r, y + r, z0], [x - r, y - r, z1], [x + r, y - r, z1], [x + r, y + r, z1], [x - r, y + r, z1]];
const CARAS = [[4, 5, 6, 7], [3, 2, 1, 0], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];

async function motor() {
  if (!window.LemmarioFigures?.['3d']) await new Promise((si, no) => {
    document.head.append(Object.assign(document.createElement('script'), {src: new URL('../lab-comun/lab3d.js', import.meta.url).href, onload: si, onerror: no}));
  });
  return window.LemmarioFigures['3d'];
}

/** Devuelve pintar({q, casos, dom, aqui, tope, resta, elegida, rotulos}). `aqui`: los parámetros del objeto elegido (fijan los que no se dibujan); `tope`: hasta qué valor se enseña. */
export async function terreno(caja, pulsa, pasa) {
  const m3 = await motor();
  let mando;
  return ({q, casos, dom, aqui, tope, resta, elegida, rotulos}) => {
    const T = Object.fromEntries(['si', 'no', 'duda', 'fuera', 'hueco', 'formula', 'eje', 'elegida'].map(k => [k, tinta(k)]));
    const [P, Q] = dom.parametros, suya = new Map(casos.map(c => [c.i, c])), celdas = [];
    const x1 = Math.min(P.hasta, tope), y1 = Math.min(Q.hasta, tope), Nx = x1 - P.desde + 1, Ny = y1 - Q.desde + 1, N = Math.max(Nx, Ny);
    for (let a = P.desde; a <= x1; a++) for (let b = Q.desde; b <= y1; b++) {
      const i = dom.indice({...aqui, [P.id]: a, [Q.id]: b});
      celdas.push({i, x: a - P.desde, y: b - Q.desde, inf: q.inf[i], sup: q.sup[i], c: suya.get(i)});
    }
    // la altura de la caja es algo más de la mitad de su lado; una sola escala para todas las columnas
    let bajo = 0, alto = 1;
    for (const {inf, sup, c} of celdas) {
      const v = resta ? (c && Number.isFinite(c.v) ? [inf, sup].filter(x => x !== null).map(x => x - c.v) : []) : [inf, sup, c?.v].filter(x => Number.isFinite(x));
      for (const x of v) { bajo = Math.min(bajo, x); alto = Math.max(alto, x); }
    }
    const k = 0.55 * N / (alto - bajo), z = x => (x - bajo) * k, fino = 0.012 * N, items = [];
    for (const {i, x, y, inf, sup, c} of celdas) {
      const color = i === elegida ? T.elegida : T[c ? DE[c.r] : 'fuera'];
      const pon = (r, a, b, col) => items.push({type: 'solid', verts: prisma(x, y, r, a, b), faces: CARAS, color: col, shine: 0.25, objeto: i});
      if (resta) {
        if (!c || !Number.isFinite(c.v)) { pon(0.36, z(0), z(0) + fino / 2, T.fuera); continue; }
        const a = (inf ?? sup ?? c.v) - c.v, b = (sup ?? inf ?? c.v) - c.v;
        pon(0.4, Math.min(z(a), z(0)), Math.max(z(a), z(0)) + fino, color);
        if (b > a) pon(0.13, Math.max(z(a), z(0)) + fino, Math.max(z(b), z(0)) + 2 * fino, T.hueco);
      } else {
        pon(0.4, 0, z(inf ?? 0) + fino, color);
        if (sup !== null && sup > (inf ?? 0)) pon(0.13, z(inf ?? 0) + fino, z(sup) + fino, T.hueco);       // lo que falta por saber: una varilla hasta la cota de arriba
      }
    }
    // la fórmula: una red que une los objetos vecinos donde se afirma
    const h = c => z(resta ? 0 : c.v) + fino * 1.6, dentro = celdas.filter(o => o.c && Number.isFinite(o.c.v));
    const hilo = cs => cs.length > 1 && items.push({type: 'curve', points: cs.map(o => [o.x, o.y, h(o.c)]), color: T.formula, width: 2.4});
    for (const [fijo, va, cuantos] of [['x', 'y', Nx], ['y', 'x', Ny]]) for (let k0 = 0; k0 < cuantos; k0++) {
      let tira = [];
      for (const o of dentro.filter(p => p[fijo] === k0).sort((p, r) => p[va] - r[va])) {
        if (tira.length && tira.at(-1)[va] + 1 !== o[va]) { hilo(tira); tira = []; }
        tira.push(o);
      }
      hilo(tira);
    }
    if (dentro.length < 60) items.push({type: 'points', points: dentro.map(o => [o.x, o.y, h(o.c)]), color: T.formula, size: 4});
    const cada = N > 11 ? 4 : 2, letra = (at, text, size) => items.push({type: 'label', at, text, color: T.eje, size});
    for (let v = 0; v < Nx; v += cada) letra([v, -0.055 * N - 0.5, 0], String(v + P.desde), 11);
    for (let v = 0; v < Ny; v += cada) letra([-0.055 * N - 0.5, v, 0], String(v + Q.desde), 11);
    letra([(Nx - 1) / 2, -0.13 * N - 0.6, 0], rotulos[0], 13);
    letra([-0.13 * N - 0.6, (Ny - 1) / 2, 0], rotulos[1], 13);
    const spec = {items, axes: ['', '', ''], frame: [[-0.5, -0.5, 0], [Nx - 0.5, Ny - 0.5, 0.55 * N]], shadow: false, still: true, fit: true, max_width: 4000, zoom: 0.94,
      pick: it => it.objeto !== undefined && pulsa(it.objeto), hover: (it, ev) => pasa(it?.objeto ?? -1, ev)};
    if (mando) mando.set(spec);
    else { mando = m3.mount(caja, spec); mando.look({yaw: 0.62, pitch: 0.5}); }
  };
}

/** El terreno visto desde arriba, como una tabla: el primer parámetro hacia abajo, el segundo a lo ancho. Con pocas casillas, cada una lleva lo que se sabe. */
export function tabla(caja, {q, casos, dom, aqui, tope, elegida, rotulos}, pulsa, pasa) {
  const W = Math.max(260, caja.clientWidth), H = Math.max(200, caja.clientHeight), I = 58, A = 40, [P, Q] = dom.parametros, suya = new Map(casos.map(c => [c.i, c]));
  const filas = Math.min(P.hasta, tope) - P.desde + 1, cols = Math.min(Q.hasta, tope) - Q.desde + 1, w = (W - I - 8) / cols, h = (H - A - 8) / filas, dib = papel(caja, W, H), cabe = t => h > 15 && w > 5 + 7 * t.length;
  const letra = (x, y, t, mas = {}) => dib.append(svg('text', {x, y, 'text-anchor': 'middle', ...mas}, t));
  letra(I + (W - I) / 2, 15, rotulos[1], {class: 'que-eje'});
  letra(0, 0, rotulos[0], {class: 'que-eje', transform: `translate(15 ${A + (H - A) / 2}) rotate(-90)`});
  for (let b = 0; b < cols; b++) letra(I + (b + .5) * w, A - 6, String(Q.desde + b));
  for (let a = 0; a < filas; a++) {
    letra(I - 12, A + (a + .5) * h + 4, String(P.desde + a));
    for (let b = 0; b < cols; b++) {
      const i = dom.indice({...aqui, [P.id]: P.desde + a, [Q.id]: Q.desde + b}), c = suya.get(i), x = q.inf[i], y = q.sup[i], sabe = x === y;
      const r = svg('rect', {class: `casilla${sabe ? '' : ' abierta'}${i === elegida ? ' elegida' : ''}`, 'data-r': c?.r, x: I + b * w + 1, y: A + a * h + 1, width: w - 2, height: h - 2, rx: Math.min(4, w / 5)});
      r.addEventListener('click', () => pulsa(i));
      r.addEventListener('pointermove', ev => pasa(i, ev));
      r.addEventListener('pointerleave', ev => pasa(-1, ev));
      dib.append(r);
      const t = sabe ? String(x ?? '') : `${x ?? '?'}–${y ?? '?'}`;
      if (cabe(t)) letra(I + (b + .5) * w, A + (a + .5) * h + 4, t, {class: `dentro${c ? ' suya' : ''}`});
    }
  }
  caja.replaceChildren(dib);
}

// ---- el corte: una serie de objetos, uno al lado de otro
/** `serie`: [{i, x}], en orden, con su letrero. `cero(i)`: la altura que se resta a todo (la fórmula, o su recta sin redondear); sin él, los valores tal cual. `alto`: lo menos que abarca el eje. */
export function corte(caja, {q, casos, otra, serie, cero, elegida, alto = 4}, pulsa, pasa) {
  const W = Math.max(260, caja.clientWidth), H = Math.max(110, caja.clientHeight), I = 32, D = 8, A = 8, B = 20;
  const suya = new Map(casos.map(c => [c.i, c])), la2 = new Map((otra || []).map(c => [c.i, c.v]));
  const filas = serie.map(({i, x}) => {
    const c = suya.get(i), a = q.inf[i], b = q.sup[i], o = cero ? cero(i) : 0;
    if (!Number.isFinite(o)) return {i, x};
    return {i, x, r: c?.r, a: a === null ? null : a - o, b: b === null ? null : b - o, v: c && Number.isFinite(c.v) ? c.v - o : null, w: la2.has(i) ? la2.get(i) - o : null};
  });
  const todos = filas.flatMap(f => [f.a, f.b, f.v, f.w]).filter(x => Number.isFinite(x));
  if (!todos.length) return caja.replaceChildren();
  let lo = Math.min(...todos), hi = Math.max(...todos);
  if (hi - lo < alto) { const falta = (alto - hi + lo) / 2; lo -= falta; hi += falta; }
  const paso = (W - I - D) / filas.length, X = k => I + k * paso, Y = v => H - B - (v - lo) / (hi - lo) * (H - A - B), dib = papel(caja, W, H), aire = Math.min(1.5, paso * 0.12);
  for (const v of rayas(lo, hi)) dib.append(svg('line', {class: `raya${v === 0 && cero ? ' cero' : ''}`, x1: I, x2: W - D, y1: Y(v), y2: Y(v)}), svg('text', {x: I - 5, y: Y(v) + 4, 'text-anchor': 'end'}, String(v)));
  const cada = Math.ceil(16 / paso);
  filas.forEach((f, k) => {
    if (f.x !== '' && k % cada === 0) dib.append(svg('text', {x: X(k) + paso / 2, y: H - 6, 'text-anchor': 'middle'}, String(f.x)));
    const a = f.a ?? f.b ?? null, b = f.b ?? f.a ?? null;
    if (a !== null) dib.append(svg('rect', {class: `banda${a === b ? '' : ' abierta'}`, 'data-r': f.r, x: X(k) + aire, width: Math.max(1.5, paso - 2 * aire), y: Y(b) - 2, height: Y(a) - Y(b) + 4, rx: Math.min(2, paso / 4)}));
  });
  const escalera = campo => {
    let d = '', antes = null;
    filas.forEach((f, k) => { if (Number.isFinite(f[campo])) { d += `${antes === k - 1 ? 'L' : 'M'}${X(k)} ${Y(f[campo])}H${X(k) + paso}`; antes = k; } });
    return d;
  };
  dib.append(svg('path', {class: 'otra', d: escalera('w')}), svg('path', {class: 'formula', d: escalera('v')}));
  filas.forEach((f, k) => {
    const t = svg('rect', {class: `toca${elegida === f.i ? ' elegida' : ''}`, x: X(k), width: paso, y: 0, height: H});
    t.addEventListener('click', () => pulsa(f.i));
    t.addEventListener('pointermove', ev => pasa(f.i, ev));
    t.addEventListener('pointerleave', ev => pasa(-1, ev));
    dib.append(t);
  });
  caja.replaceChildren(dib);
}

// ---- la nube: lo que dice la fórmula frente a lo que se sabe. Encima de la diagonal, el valor es mayor que la fórmula
/** Los objetos que caen en el mismo sitio son un solo punto, más grande cuantos más son; al pulsarlo se pasa de uno a otro. `pasa(i, ev, grupo)`. */
export function nube(caja, {casos, elegida, rotulos}, pulsa, pasa) {
  const W = Math.max(260, caja.clientWidth), H = Math.max(200, caja.clientHeight), I = 42, D = 14, A = 22, B = 38;
  const puntos = casos.filter(c => Number.isFinite(c.v) && (c.inf !== null || c.sup !== null)), grupos = new Map();
  if (!puntos.length) return caja.replaceChildren();
  for (const c of puntos) { const k = `${c.v},${c.inf},${c.sup}`; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(c); }
  const eje = xs => { const lo = Math.min(...xs), hi = Math.max(...xs), aire = Math.max(0.6, (hi - lo) * 0.06); return [lo - aire, hi + aire]; };
  const [x0, x1] = eje(puntos.map(c => c.v)), [y0, y1] = eje(puntos.flatMap(c => [c.inf ?? c.sup, c.sup ?? c.inf]));
  const X = v => I + (v - x0) / (x1 - x0) * (W - I - D), Y = v => H - B - (v - y0) / (y1 - y0) * (H - A - B), dib = papel(caja, W, H);
  for (const v of rayas(y0, y1)) dib.append(svg('line', {class: 'raya', x1: I, x2: W - D, y1: Y(v), y2: Y(v)}), svg('text', {x: I - 6, y: Y(v) + 4, 'text-anchor': 'end'}, String(v)));
  for (const v of rayas(x0, x1)) dib.append(svg('line', {class: 'raya', x1: X(v), x2: X(v), y1: A, y2: H - B}), svg('text', {x: X(v), y: H - B + 14, 'text-anchor': 'middle'}, String(v)));
  const d0 = Math.max(x0, y0), d1 = Math.min(x1, y1);
  if (d1 > d0) dib.append(svg('line', {class: 'formula', x1: X(d0), y1: Y(d0), x2: X(d1), y2: Y(d1)}));
  dib.append(svg('text', {class: 'que-eje', x: (I + W - D) / 2, y: H - 6, 'text-anchor': 'middle'}, rotulos[0]), svg('text', {class: 'que-eje', x: 8, y: A + 6}, rotulos[1]));
  for (const g of [...grupos.values()].sort((a, b) => b.length - a.length)) {
    const c = g[0], a = Y(c.inf ?? c.sup), b = Y(c.sup ?? c.inf), suyo = g.findIndex(x => x.i === elegida), radio = Math.min(20, 4 + 1.7 * Math.sqrt(g.length));
    const p = svg('rect', {class: `punto${suyo >= 0 ? ' elegida' : ''}`, 'data-r': c.r, x: X(c.v) - radio, width: 2 * radio, y: b - radio, height: a - b + 2 * radio, rx: radio});
    p.addEventListener('click', () => pulsa(g[(suyo + 1) % g.length].i));
    p.addEventListener('pointermove', ev => pasa(c.i, ev, g));
    p.addEventListener('pointerleave', ev => pasa(-1, ev));
    dib.append(p);
    if (g.length > 1 && radio > 7) dib.append(svg('text', {class: 'cuantos', x: X(c.v), y: (a + b) / 2 + 4, 'text-anchor': 'middle'}, String(g.length)));
  }
  caja.replaceChildren(dib);
}

// ---- el mapa: una fórmula por cuadro
export function pintarMapa(lienzo, {puntos, tamanos}, aqui, publicada) {
  const c = lienzo.getContext('2d'), l = Math.max(4, Math.round((lienzo.clientHeight || 300) * devicePixelRatio / LADO)), S = LADO * l, T = {no: tinta('no'), duda: tinta('duda'), si: tinta('si')};
  lienzo.width = lienzo.height = S;
  for (const p of puntos) {
    c.fillStyle = T[p.no ? 'no' : p.duda ? 'duda' : 'si'];
    c.globalAlpha = p.no ? 0.18 + 0.55 * p.no / tamanos : 1;                    // más pálida, menos objetos la contradicen
    c.fillRect(p.a * l, (LADO - 1 - p.b) * l, l - 1, l - 1);          // un píxel de aire entre cuadros
  }
  c.globalAlpha = 1;
  const marco = ([a, b], color, g) => {
    if (a < 0 || b < 0 || a >= LADO || b >= LADO) return;
    c.strokeStyle = tinta(color); c.lineWidth = g;
    c.strokeRect(a * l - 1, (LADO - 1 - b) * l - 1, l + 1, l + 1);
  };
  marco(publicada, 'eje', 1.5);
  marco(aqui, 'formula', 3.5);
}
/** El cuadro del mapa que se ha tocado: [a, b]. */
export function enMapa(lienzo, ev) {
  const r = lienzo.getBoundingClientRect(), pon = x => Math.max(0, Math.min(LADO - 1, Math.floor(x * LADO)));
  return [pon((ev.clientX - r.left) / r.width), LADO - 1 - pon((ev.clientY - r.top) / r.height)];
}

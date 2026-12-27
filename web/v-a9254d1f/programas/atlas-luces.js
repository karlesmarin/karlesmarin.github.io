// encaje: miré atlas-esfera.js (posiciones y giro: de ahí salen los puntos), blueprints_web.mapas / bloque-cruces.js (líneas fijas entre dos listas, planas) y el sistema de diseño (no anima nada): ninguno enciende
// una conexión que se mueve. Aquí solo el momento de cada luz; las piezas están en vistas/atlas.html y su aspecto en atlas.css.
// Las luces de la esfera: la luz sale de un paper y recorre las líneas hasta los que comparten con él una rama; después salta a otra rama por uno de los alcanzados. Cada rama tiene su color.
import {pieza, hueco} from './plantilla.js';

const VIAJE = 1100, LUCE = 2100, APAGA = 900, ESPERA = 130, SALTO = 1900, MUCHOS = 8;      // milisegundos, y papers por rama
const entre = x => Math.max(0, Math.min(1, x)), suave = x => { const u = entre(x); return u * u * (3 - 2 * u); };
const azar = lista => lista[Math.floor(Math.random() * lista.length)], junto = p => p.map(n => n.toFixed(1)).join(' ');

/** `papers`: con su posición (x, y, z) al día y sus `ramas`. `curva(p, q)`: los tres puntos del arco. `llega(paper, t, tono)`: se avisa cuando una luz lo alcanza. Devuelve {pintar(t), tocar(paper, t)}. */
export function luces(papers, curva, capa, llega) {
  const suyos = new Map();
  for (const p of papers) for (const r of p.ramas) suyos.set(r, [...(suyos.get(r) || []), p]);
  const orden = [...suyos.keys()].filter(r => suyos.get(r).length > 1), color = r => Math.round((orden.indexOf(r) * 137.5 + 190) % 360);
  let vivas = [], alcanzados = [], recientes = [], rama = '', proximo = 0, serie = 0;

  const delante = r => suyos.get(r).filter(p => p.z > .12);
  const opciones = p => orden.filter(r => r !== rama && p.ramas.has(r) && delante(r).length > 1);
  const encender = (r, origen, t) => {
    const otros = delante(r).filter(p => p !== origen).slice(0, MUCHOS);
    rama = r; alcanzados = otros; proximo = t + SALTO; recientes = [r, ...recientes].slice(0, 7);
    otros.forEach((q, i) => {
      const g = pieza('atlas-luz').firstElementChild.firstElementChild, l = {p: origen, q, t0: t + i * ESPERA, fase: i * 1.7, g, degradado: hueco(g, 'degradado'), halo: hueco(g, 'halo'), cuerpo: hueco(g, 'cuerpo'),
        nucleo: hueco(g, 'nucleo'), cabeza: hueco(g, 'cabeza'), origen: hueco(g, 'origen'), destino: hueco(g, 'destino'), onda: hueco(g, 'onda')};
      l.degradado.id = `atlas-luz-${++serie}`;
      l.nucleo.style.stroke = `url(#${l.degradado.id})`;
      g.style.setProperty('--giro', l.giro = color(r));
      capa.append(g);
      vivas.push(l);
    });
  };
  const siguiente = t => {      // salta por un paper ya iluminado; si no queda ninguno a la vista, empieza en otro
    proximo = t + 400;
    for (const lista of [alcanzados.filter(p => p.z > .12), papers.filter(p => p.z > .3)]) {
      const pares = lista.flatMap(p => opciones(p).map(r => [r, p])).filter(([r]) => !recientes.includes(r));
      if (pares.length) return encender(...azar(pares), t);
    }
  };

  /** Una luz en el instante t; false cuando ya se ha apagado. */
  const pintarLuz = (l, t) => {
    const e = t - l.t0, u = suave(e / VIAJE), v = 1 - u, [a, c, b] = curva(l.p, l.q), late = .5 + .5 * Math.sin(e / 210 + l.fase);
    const seVe = entre((Math.min(l.p.z, l.q.z) + .12) / .24) * (1 - suave((e - VIAJE - LUCE) / APAGA)) * (e > 0), llegada = entre((e - VIAJE * .92) / 800);
    if (e > VIAJE * .92 && !l.ya) { l.ya = true; llega?.(l.q, t, l.giro); }
    for (const linea of [l.halo, l.cuerpo, l.nucleo]) { linea.setAttribute('d', `M${junto(a)}Q${junto(c)} ${junto(b)}`); linea.setAttribute('stroke-dasharray', `${u.toFixed(3)} 2`); }
    for (const [n, k] of [['x1', a[0]], ['y1', a[1]], ['x2', b[0]], ['y2', b[1]]]) l.degradado.setAttribute(n, k.toFixed(1));
    l.degradado.children[1].setAttribute('offset', (e < VIAJE ? .98 : .5 + .5 * Math.cos((e - VIAJE) / 420)).toFixed(3));      // el destello va y vuelve por el arco
    const poner = (donde, [x, y], tamano) => donde.setAttribute('transform', `translate(${junto([x, y])}) scale(${tamano.toFixed(2)})`);
    poner(l.cabeza, [0, 1].map(i => v * v * a[i] + 2 * u * v * c[i] + u * u * b[i]), 1);
    poner(l.origen, a, 1 + .3 * late);
    poner(l.destino, b, suave(llegada * 3) * (1 + .3 * late));
    poner(l.onda, b, .5 + 2 * llegada);
    for (const [cual, cuanto] of [[l.g, seVe], [l.halo, .25 + .35 * late], [l.cuerpo, .65 + .35 * late], [l.cabeza, 1 - entre((e - VIAJE) / 250)], [l.onda, llegada && 1 - llegada]]) cual.style.opacity = cuanto.toFixed(3);
    return e < VIAJE + LUCE + APAGA;
  };
  return {
    pintar(t) {
      if (t > proximo) siguiente(t);
      vivas = vivas.filter(l => pintarLuz(l, t) || (l.g.remove(), false));
    },
    /** El lector señala un paper: se enciende una de sus ramas, y cada vez otra. */
    tocar(p, t) {
      const r = opciones(p);
      if (r.length) encender(r.find(x => !recientes.includes(x)) || azar(r), p, t);
    },
  };
}

// encaje: miré atlas-esfera.js (posiciones y giro: de ahí salen los puntos), blueprints_web.mapas / bloque-cruces.js (líneas fijas entre dos listas, planas) y el sistema de diseño (no anima nada): ninguno enciende
// una conexión que se mueve. Aquí solo el momento de cada luz; las piezas están en vistas/atlas.html y su aspecto en atlas.css.
// Las luces de la esfera: la luz sale de un paper y recorre las líneas hasta los que comparten con él una rama; después salta a otra rama por uno de los alcanzados. Cada rama tiene su color. Al llegar, del destello sale un símbolo o una fórmula de una familia del paper, y se va con el resplandor de ese punto (Carles, 27-dic).
import {pieza, hueco} from './plantilla.js';

const VIAJE = 1100, LUCE = 2100, APAGA = 900, ESPERA = 130, SALTO = 1900, MUCHOS = 8, FORMULAS = 3;      // milisegundos, papers por rama, y cuántos sacan una fórmula (los demás, un símbolo)
const NACE_A = 20, SUBE = 92, TECHO = -22, NACE = 260, SEVA = 5200, SELEE = 4300, LADOS = [-45, 435], LARGA = 130;      // el símbolo de la llegada: a qué distancia del punto nace, cuánto sube y hasta dónde (más arriba lo corta la portada), lo que tarda en salir y en irse, hasta cuándo se lee, entre qué lados cabe, y desde qué ancho es una fórmula
const CAJA = 360;      // el ancho del <use> en atlas.html
const entre = x => Math.max(0, Math.min(1, x)), suave = x => { const u = entre(x); return u * u * (3 - 2 * u); };
const azar = lista => lista[Math.floor(Math.random() * lista.length)], junto = p => p.map(n => n.toFixed(1)).join(' ');

/** `papers`: con su posición (x, y, z) al día, sus `familias` y sus `ramas`. `curva(p, q)`: los tres puntos del arco. Devuelve {pintar(t), tocar(paper, t)}. */
export function luces(papers, curva, capa, centro) {
  const suyos = new Map(), arriba = capa.cloneNode(false);      // las fórmulas, por delante de las luces y de los puntos
  capa.parentElement.append(arriba);
  for (const p of papers) for (const r of p.ramas) suyos.set(r, [...(suyos.get(r) || []), p]);
  const orden = [...suyos.keys()].filter(r => suyos.get(r).length > 1), color = r => Math.round((orden.indexOf(r) * 137.5 + 190) % 360);
  const simbolos = [];      // por familia, su nombre y lo que ocupa; vacío hasta que llega el dibujo, y si no llega las luces van sin símbolo
  fetch(new URL('../vistas/atlas-simbolos.svg', import.meta.url)).then(r => r.ok ? r.text() : Promise.reject()).then(t => {
    const dibujo = new DOMParser().parseFromString(t, 'image/svg+xml').documentElement;
    dibujo.querySelectorAll('symbol').forEach((s, i) => { s.id = `atlas-simbolo-${i}`; const [ancho, alto] = s.dataset.mide.split(' ').map(n => 1.2 * CAJA * n / s.viewBox.baseVal.width); (simbolos[s.dataset.familia] ||= []).push({id: s.id, ancho, alto}); });
    capa.closest('svg').prepend(...dibujo.children);
  }).catch(() => {});
  let vistos = [];
  /** Dónde está el símbolo de un punto `b` a los `s` milisegundos de llegar la luz, y a qué tamaño: encima del punto, para no taparlo; lo que no cabe hacia arriba, hacia fuera de la esfera. */
  const sitio = (b, s) => {
    const sube = suave(s / (NACE + SEVA)), lejos = NACE_A + SUBE * sube, alto = Math.min(lejos, b[1] - TECHO);
    return [b[0] + Math.sign(b[0] - centro[0]) * Math.sqrt(lejos ** 2 - alto ** 2), b[1] - alto, .5 + .5 * suave(s / NACE) + .2 * sube];
  };
  /** ¿Puede hacer todo su camino sin salirse ni pisar a los que ya van por el suyo? */
  const cabe = (b, {ancho, alto}) => {
    for (let s = 0; s < SELEE; s += 300) {
      const [x, y] = sitio(b, s);
      if (x - ancho / 2 < LADOS[0] || x + ancho / 2 > LADOS[1]) return false;
      for (const o of vivas) if (o.sale && o.s + s < SELEE) {
        const [ox, oy] = sitio(o.b, o.s + s);
        if (Math.abs(x - ox) < (ancho + o.sale.ancho) / 2 + 8 && Math.abs(y - oy) < (alto + o.sale.alto) / 2) return false;
      }
    }
    return true;
  };
  /** De una familia del paper, ninguno de los últimos que han salido y que quepa: una fórmula si toca, y si no hay sitio, un símbolo; o nada. */
  const elegir = (p, b, formula) => {
    for (const larga of formula ? [true, false] : [false]) {
      const hay = p.familias.flatMap(f => simbolos[f] || []).filter(s => (s.ancho > LARGA) === larga && !vistos.includes(s.id));
      for (let i = 0; i < 14 && hay.length; i++) {
        const s = azar(hay);
        if (cabe(b, s)) { vistos = [s.id, ...vistos].slice(0, 60); return s; }
      }
    }
    return null;
  };
  let vivas = [], alcanzados = [], recientes = [], rama = '', proximo = 0, serie = 0;

  const delante = r => suyos.get(r).filter(p => p.z > .12);
  const opciones = p => orden.filter(r => r !== rama && p.ramas.has(r) && delante(r).length > 1);
  const encender = (r, origen, t) => {
    const otros = delante(r).filter(p => p !== origen).slice(0, MUCHOS);
    rama = r; alcanzados = otros; proximo = t + SALTO; recientes = [r, ...recientes].slice(0, 7);
    otros.forEach((q, i) => {
      const g = pieza('atlas-luz').firstElementChild.firstElementChild, l = {p: origen, q, t0: t + i * ESPERA, fase: i * 1.7, g, degradado: hueco(g, 'degradado'), halo: hueco(g, 'halo'), cuerpo: hueco(g, 'cuerpo'),
        nucleo: hueco(g, 'nucleo'), cabeza: hueco(g, 'cabeza'), origen: hueco(g, 'origen'), destino: hueco(g, 'destino'), onda: hueco(g, 'onda'), simbolo: hueco(g, 'simbolo')};
      l.formula = i < FORMULAS;
      l.degradado.id = `atlas-luz-${++serie}`;
      l.nucleo.style.stroke = `url(#${l.degradado.id})`;
      for (const x of [g, l.simbolo]) x.style.setProperty('--giro', color(r));
      capa.append(g);
      arriba.append(l.simbolo);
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
    const cara = (...z) => entre((Math.min(...z) + .12) / .24) * (e > 0), seVe = cara(l.p.z, l.q.z) * (1 - suave((e - VIAJE - LUCE) / APAGA)), llegada = entre((e - VIAJE * .92) / 800);
    for (const linea of [l.halo, l.cuerpo, l.nucleo]) { linea.setAttribute('d', `M${junto(a)}Q${junto(c)} ${junto(b)}`); linea.setAttribute('stroke-dasharray', `${u.toFixed(3)} 2`); }
    for (const [n, k] of [['x1', a[0]], ['y1', a[1]], ['x2', b[0]], ['y2', b[1]]]) l.degradado.setAttribute(n, k.toFixed(1));
    l.degradado.children[1].setAttribute('offset', (e < VIAJE ? .98 : .5 + .5 * Math.cos((e - VIAJE) / 420)).toFixed(3));      // el destello va y vuelve por el arco
    const poner = (donde, [x, y], tamano) => donde.setAttribute('transform', `translate(${junto([x, y])}) scale(${tamano.toFixed(2)})`);
    poner(l.cabeza, [0, 1].map(i => v * v * a[i] + 2 * u * v * c[i] + u * u * b[i]), 1);
    poner(l.origen, a, 1 + .3 * late);
    poner(l.destino, b, suave(llegada * 3) * (1 + .3 * late));
    poner(l.onda, b, .5 + 2 * llegada);
    const s = e - VIAJE * .92, nace = suave(s / NACE), [x, y, tamano] = sitio(b, s);
    if (s > 0 && l.sale === undefined) { l.sale = elegir(l.q, b, l.formula); if (l.sale) l.simbolo.setAttribute('href', `#${l.sale.id}`); }
    l.s = s; l.b = b;
    poner(l.simbolo, [x, y], tamano);
    const queda = cara(l.q.z) * nace * (1 - suave((s - .45 * SEVA) / (.55 * SEVA)));      // lo que dura el símbolo, con el resplandor de su punto
    for (const [cual, cuanto] of [[l.halo, seVe * (.25 + .35 * late)], [l.cuerpo, seVe * (.65 + .35 * late)], [l.nucleo, seVe], [l.origen, seVe], [l.cabeza, seVe * (1 - entre((e - VIAJE) / 250))], [l.onda, seVe * (llegada && 1 - llegada)], [l.destino, queda], [l.simbolo, queda]]) cual.style.opacity = cuanto.toFixed(3);
    return e < VIAJE + Math.max(LUCE + APAGA, NACE + SEVA);
  };
  return {
    pintar(t) {
      if (t > proximo) siguiente(t);
      vivas = vivas.filter(l => pintarLuz(l, t) || (l.g.remove(), l.simbolo.remove(), false));
    },
    /** El lector señala un paper: se enciende una de sus ramas, y cada vez otra. */
    tocar(p, t) {
      const r = opciones(p);
      if (r.length) encender(r.find(x => !recientes.includes(x)) || azar(r), p, t);
    },
  };
}

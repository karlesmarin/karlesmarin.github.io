// encaje: web de blueprints (no investigación). Miré blueprints_web.mapas (bloque-cruces.js: dos listas unidas por líneas, plano), excovery.lemmario lab3d.js (el motor de los laboratorios, pesa y
// necesita su página) y excovery.vpd (se cumple): ninguno pinta una esfera en una portada. Los datos son los del mapa de ramas.
// La esfera de la portada del Atlas: un punto por paper y una línea entre dos que comparten rama; gira despacio. El dibujo está en vistas/atlas.html; los colores, en atlas.css.
import * as datos from './datos.js';
import {pieza, hueco} from './plantilla.js';
import {luces} from './atlas-luces.js';
import {tierra} from './atlas-tierra.js';
import {formulas} from './atlas-formulas.js';
import {titan} from './atlas-titan.js';
import {lupa} from './atlas-lupa.js';

const NS = 'http://www.w3.org/2000/svg', CENTRO = [193.8, 108.0], RADIO = 105.0, ORBITA = 110, VUELTA = 90000;      // el radio del globo, el de la red, que lo rodea como los satélites, y una vuelta, en milisegundos
const nuevo = (nombre, atributos = {}) => { const e = document.createElementNS(NS, nombre); for (const [k, v] of Object.entries(atributos)) e.setAttribute(k, v); return e; };

/** Los papers en orden de familia, repartidos por igual en la esfera, y los pares que comparten alguna rama. */
function red(d) {
  const familia = new Map(d.familias.flatMap((f, i) => f.ramas.map(r => [r.id, i]))), suyas = new Map(d.papers.map(p => [p.slug, new Set()]));
  for (const c of d.cruces) suyas.get(c.slug)?.add(c.rama);
  const tono = p => {
    const n = {};
    for (const r of suyas.get(p.slug)) n[familia.get(r)] = (n[familia.get(r)] || 0) + 1;
    return +Object.entries(n).sort((a, b) => b[1] - a[1])[0][0];
  };
  const papers = d.papers.filter(p => suyas.get(p.slug).size).map(p => ({...p, tono: tono(p), ramas: suyas.get(p.slug)})).sort((a, b) => a.tono - b.tono), N = papers.length;
  papers.forEach((p, i) => {
    const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
    p.en = [r * Math.cos(a), y, r * Math.sin(a)];
  });
  const lineas = papers.flatMap((p, i) => papers.slice(i + 1).filter(q => [...suyas.get(p.slug)].some(r => suyas.get(q.slug).has(r))).map(q => [p, q]));
  return {papers, lineas};
}

export async function ponerEsfera(zona) {
  const [d] = await Promise.all([datos.ramas(), datos.lista()]);      // la lista dice dónde está la página de cada uno
  const {papers, lineas} = red(d);
  const dibujo = pieza('atlas-dibujo').firstElementChild, caja = hueco(dibujo, 'red');
  for (const l of lineas) { const e = nuevo('path'); caja.append(e); l.push(e); }
  caja.append(hueco(dibujo, 'luces'));      // sobre las líneas y bajo los puntos
  for (const p of papers) {
    p.a = nuevo('a', {href: datos.pagina(p.slug), 'aria-label': p.titulo, 'data-ayuda': p.titulo, 'data-tono': p.tono});
    p.a.append(nuevo('circle', {r: 9, class: 'toque'}), p.punto = nuevo('circle'));
    caja.append(p.a);
  }
  zona.append(dibujo);
  const mundo = await tierra(hueco(dibujo, 'tierra'));      // el mapa gira con la red; si no llega, queda el globo de la foto

  const estatua = titan(dibujo), EN_LUPA = 720;      // píxeles de lado de la Tierra que se ve en la lupa: más fina, y solo se hace si alguien mira
  let girado = 0, cerca = null;
  lupa(dibujo, [{nombre: 'libro', aumento: 1.9, dentro: estatua.pagina}, {nombre: 'globo', aumento: 1.6,
    dentro: (x, y) => { const k = dibujo.clientWidth / 360; return Math.hypot(x / k - CENTRO[0], y / k - CENTRO[1]) < RADIO + 6; },
    entra: async lienzo => { cerca ??= tierra(lienzo, EN_LUPA); (await cerca)?.(girado); }}]);

  // la cuerda entre dos puntos, empujada hacia fuera: sigue la esfera
  const curva = (p, q) => [[p.x, p.y], [CENTRO[0] + 1.25 * ((p.x + q.x) / 2 - CENTRO[0]), CENTRO[1] + 1.25 * ((p.y + q.y) / 2 - CENTRO[1])], [q.x, q.y]];
  const pintar = giro => {
    mundo?.(giro);
    girado = giro;
    if (dibujo.dataset.lupa === 'globo') cerca?.then(pinta => pinta?.(giro));
    const c = Math.cos(giro), s = Math.sin(giro), ci = Math.cos(.38), si = Math.sin(.38);
    for (const p of papers) {
      const [x, y, z] = p.en, x1 = x * c + z * s, z1 = z * c - x * s;
      p.x = CENTRO[0] + ORBITA * x1; p.y = CENTRO[1] - ORBITA * (y * ci - z1 * si); p.z = z1 * ci + y * si; p.vuelta = Math.atan2(x1, z1);
      p.a.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
      p.a.toggleAttribute('data-detras', p.z < 0 && Math.hypot(p.x - CENTRO[0], p.y - CENTRO[1]) < RADIO);      // lo que asoma por el borde se ve; la cabeza y la mano, delante (capa «manos»)
      p.punto.setAttribute('r', (2.7 + 1.4 * p.z).toFixed(1));
    }
    for (const [p, q, e] of lineas) {
      const [a, c, b] = curva(p, q).map(n => n.map(v => v.toFixed(1)).join(' '));
      e.setAttribute('d', `M${a}Q${c} ${b}`);
      e.toggleAttribute('data-detras', p.z + q.z < 0);
    }
  };
  let giro = 2 * Math.PI * Math.random();      // cada visita empieza por un lado del mundo: así también cambia qué artículos quedan a la vista, y cuál de sus fórmulas sale
  pintar(giro);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const lienzo = caja.ownerSVGElement;
  const enPortada = q => {      // el punto, en píxeles de la portada
    const l = lienzo.getBoundingClientRect(), z = zona.getBoundingClientRect(), k = l.width / lienzo.viewBox.baseVal.width;
    return [l.x + k * q.x - z.x, l.y + k * q.y - z.y];
  };
  const articulo = slug => { const p = papers.find(x => x.slug === slug); return p && {en: () => enPortada(p), z: () => p.z, queda: () => p.z > .1 ? (Math.PI / 2 - p.vuelta) / (2 * Math.PI) * VUELTA : 0, abre: datos.pagina(p.slug), titulo: p.titulo, marca: si => p.a.toggleAttribute('data-suyo', si)}; };
  const alguno = t => { const v = papers.filter(p => p.z > .3), p = v[Math.floor(Math.random() * v.length)]; if (p) luz.tocar(p, t); };
  const escrito = await formulas(zona, articulo, alguno, estatua), llega = (q, t, tono) => escrito?.nace(enPortada(q), t, tono);
  const luz = luces(papers, curva, hueco(dibujo, 'luces'), llega);
  for (const p of papers) for (const suceso of ['pointerenter', 'focus']) p.a.addEventListener(suceso, () => luz.tocar(p, performance.now()));
  // gira solo mientras se ve, y se para bajo el cursor para poder elegir un punto; las luces siguen
  let antes = 0, seVe = false, quieta = false;
  const paso = t => {
    if (!seVe) return;
    if (!quieta && antes) pintar(giro += 2 * Math.PI * Math.min(t - antes, 60) / VUELTA);
    luz.pintar(t);
    escrito?.pintar(t);
    antes = t;
    requestAnimationFrame(paso);
  };
  for (const [suceso, parar] of [['pointerenter', true], ['pointerleave', false], ['focusin', true], ['focusout', false]]) dibujo.addEventListener(suceso, () => { quieta = parar; });
  new IntersectionObserver(([e]) => { const ya = seVe; seVe = e.isIntersecting; antes = 0; if (seVe && !ya) requestAnimationFrame(paso); }).observe(dibujo);
}

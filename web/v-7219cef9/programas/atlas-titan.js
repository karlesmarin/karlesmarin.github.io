// encaje: web de blueprints: la estatua de la portada del Atlas, que escribe. Miré atlas-libro.js (el cuaderno: escribe renglones, sin brazo), atlas-esfera.js (la red y el giro), blueprints_web.atlas_estatua
// (recorta las piezas y da las articulaciones; no las mueve), blueprints_web.mapas (grafos) y el visor de PDF (páginas de un documento): ninguno mueve un brazo con articulaciones.
// La estatua copia en su libro la fórmula que se está escribiendo en el cuaderno, a la vez: la mano recorre el renglón entero, de un lado a otro de la página, y el brazo la sigue por el codo y la muñeca.
// Las articulaciones y las esquinas de la página, en vistas/atlas.html (las imprime python -m blueprints_web.atlas_estatua); las piezas, en atlas.css.
import {hueco} from './plantilla.js';

const RENGLONES = [12, 25, 38, 51, 64], MARGEN = 13, ANCHO = 72, ALTA = 9.5, SUBEN = 3;      // en centésimas de la página: dónde va cada renglón, lo que ocupan y lo más alta que es una fórmula; y cuántos suben al llenarse, porque la mano solo llega cómoda a los de abajo
const SIGUE = 110;      // lo que tarda la mano en ponerse donde toca (ms)
const SVG = 'http://www.w3.org/2000/svg', RAD = Math.PI / 180;

/** `figura`: el dibujo de la portada, ya en la página. Devuelve {pagina(x, y), hoja (su página), limpia() (la deja en blanco), empieza(fórmula, nuestra), va(cuánto lleva, de 0 a 1)}: se llama a `va` en cada instante mientras se escribe. */
export function titan(figura) {
  const hoja = hueco(figura, 'hoja'), mide = n => hoja.dataset[n].split(' ').map(Number), [marco] = mide('marco'), codo = mide('codo'), muneca = mide('muneca'), punta = mide('punta'), [x0, y0, x1, y1, x2, y2] = mide('esquinas');
  const ejes = [(x1 - x0) / 100, (y1 - y0) / 100, (x2 - x0) / 100, (y2 - y0) / 100];
  const haz = (tipo, atributos) => { const e = document.createElementNS(SVG, tipo); for (const [n, v] of Object.entries(atributos)) e.setAttribute(n, v); return e; };
  const pagina = haz('g', {id: 'atlas-pagina-titan', transform: `matrix(${ejes.join(' ')} ${x0} ${y0})`}), brazo = [muneca[0] - codo[0], muneca[1] - codo[1]], largo = Math.hypot(...brazo), reposo = Math.atan2(brazo[1], brazo[0]);
  hoja.append(pagina);
  let renglon = RENGLONES.length - SUBEN - 1, lineas = [], linea = null, sitio = null, antes = 0, serie = 0;

  const enPagina = (px, py) => { const [a, b, c, d] = ejes, x = px - x0, y = py - y0, n = a * d - b * c; return [(x * d - y * c) / n, (y * a - x * b) / n]; };
  const antebrazos = figura.getElementsByClassName('antebrazo'), manos = figura.getElementsByClassName('escribe');      // la de la figura y la que se ve en la lupa
  /** La punta de la pluma en (u, v) de la página: la mano se inclina según por dónde va, y el antebrazo llega hasta ella. */
  const posa = (u, v) => {
    const lejos = (MARGEN + ANCHO - u) / ANCHO, giro = -6 + 44 * lejos - .25 * (v - 40) * lejos, c = Math.cos(giro * RAD), s = Math.sin(giro * RAD), [px, py] = [punta[0] - muneca[0], punta[1] - muneca[1]];
    const x = x0 + u * ejes[0] + v * ejes[2] - (px * c - py * s), y = y0 + u * ejes[1] + v * ejes[3] - (px * s + py * c), va = [x - codo[0], y - codo[1]], k = figura.clientWidth / marco;
    for (const m of manos) m.style.transform = `translate(${(k * (x - muneca[0])).toFixed(2)}px, ${(k * (y - muneca[1])).toFixed(2)}px) rotate(${giro.toFixed(2)}deg)`;
    for (const a of antebrazos) a.style.transform = `rotate(${Math.atan2(va[1], va[0]).toFixed(4)}rad) scaleX(${(Math.hypot(...va) / largo).toFixed(4)}) rotate(${(-reposo).toFixed(4)}rad)`;
  };
  return {
    hoja,
    limpia() { for (const l of lineas) l.g.remove(); lineas = []; renglon = RENGLONES.length - SUBEN - 1; },
    /** Si un punto de la figura, en píxeles, cae en la página. */
    pagina(x, y) { const k = figura.clientWidth / marco; return enPagina(x / k, y / k).every(v => v > 0 && v < 100); },
    empieza(s, suya) {
      if (++renglon >= RENGLONES.length) {      // página llena: lo escrito sube
        renglon -= SUBEN;
        for (const l of lineas) if ((l.r -= SUBEN) >= 0) l.g.style.transform = `translateY(${RENGLONES[l.r] - l.de}px)`; else l.g.remove();
        lineas = lineas.filter(l => l.r >= 0);
      }
      const [ancho, alta] = s.dataset.mide.split(' ').map(Number), [cx, cy] = s.dataset.centro.split(' ').map(Number), k = Math.min(ANCHO / ancho, ALTA / alta), v = RENGLONES[renglon], id = `atlas-copia-${++serie}`;
      const g = haz('g', {class: 'copia'}), dentro = haz('g', {transform: `translate(${MARGEN} ${v}) scale(${k}) translate(${ancho / 2 - cx} ${-cy})`, 'clip-path': `url(#${id})`}), corta = haz('clipPath', {id}), tapa = haz('rect', {x: cx - ancho / 2 - 200, y: cy - alta / 2 - 200, width: 0, height: alta + 400});
      g.toggleAttribute('data-suyo', suya);
      corta.append(tapa);
      dentro.append(...[...s.childNodes].map(e => document.importNode(e, true)), corta);
      g.append(dentro);
      pagina.append(g);
      linea = {g, r: renglon, de: v, tapa, ancho, mide: k * ancho, alta: k * alta};
      lineas.push(linea);
    },
    va(cuanto) {
      const ahora = performance.now(), sigue = 1 - Math.exp(-Math.min(ahora - antes, 60) / SIGUE), hecho = cuanto * linea.ancho;
      antes = ahora;
      const quiere = [MARGEN + cuanto * linea.mide, RENGLONES[linea.r] + (cuanto > 0 && cuanto < 1 ? linea.alta * .3 * Math.sin(hecho / 95) : 0)];
      sitio = (sitio ?? enPagina(...punta)).map((a, i) => a + (quiere[i] - a) * sigue);
      linea.tapa.setAttribute('width', cuanto ? hecho + 200 : 0);
      posa(...sitio);
    },
  };
}

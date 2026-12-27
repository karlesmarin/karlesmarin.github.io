// encaje: web de blueprints: el cuaderno de la portada del Atlas. Miré atlas-formulas.js (mueve las fórmulas y las trae hasta aquí), visor.js (el visor de PDF: páginas de un documento, sin hoja que gire),
// blueprints_web.mapas y blueprints_web.subir (grafos y publicación): ninguno escribe renglones en un libro ni le pasa la página.
// Lo que sale de las letras de «Blueprints» queda escrito en el cuaderno, renglón a renglón: primero la página izquierda, luego la derecha. Las escribe la pluma, todas con la misma letra; la que no cabe
// en un renglón sigue en el de abajo, partida por un signo. Llenas las dos páginas, se pasa la hoja y se sigue.
// La foto es una sola, vistas/atlas-libro.webp: la hoja que gira se hace con trozos de ella. Dónde caen las páginas, en vistas/atlas.html; el aspecto, en atlas.css.
import {pieza} from './plantilla.js';

const TIRAS = 7, PASA = 1700, SE_MIRA = 4500, GUARDA = 'atlas-cuaderno', EMPEZADO = .62;      // tiras en que se dobla la hoja, lo que tarda en pasar lo que se deja ver llena (ms), y hasta dónde está escrita la página derecha al abrirlo por primera vez
const LETRA = .0066, MARGEN = 8, INTERLINEA = 260, SEPARA = 4.2, SANGRIA = 900, QUEDA = 11;      // con la página de 100 de ancho: el cuerpo de letra, el mismo para todas (por milésima), el margen, lo que se separan los renglones de una fórmula, lo que hay entre fórmulas y lo mínimo para otra
const TRAZO = .4, EMPIEZA = 350;      // lo que tarda la pluma en una milésima de letra, y en posarse (ms)
const SVG = 'http://www.w3.org/2000/svg';
const suave = x => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };

/** `libro`: la pieza «atlas-libro», ya en la página; `busca(id)`: una fórmula del dibujo; `apuntes()`: otra, para lo que ya había escrito; `vuelve(sitios)`: al pasar la hoja, dónde estaba lo escrito, en la ventana; `copia`: la estatua, que escribe lo mismo: {empieza(fórmula, nuestra), va(cuánto lleva, de 0 a 1)}. Devuelve {reserva(fórmula, nuestra)}. */
export function cuaderno(libro, busca, apuntes, vuelve, copia) {
  const caras = ['izq', 'der'].map(l => libro.querySelector(`.${l}`)), pluma = libro.querySelector('.pluma'), marcos = caras.map(c => c.dataset.pagina.split(' ').map(Number)), razon = Number(libro.dataset.razon);
  const alto = 100 * marcos[0][3] / marcos[0][2] / razon, cabe = (94 - MARGEN) / LETRA;
  const coloca = (e, [x, y, w, h]) => Object.assign(e.style, {left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`});
  caras.forEach((c, i) => { coloca(c, marcos[i]); c.setAttribute('viewBox', `0 0 100 ${alto}`); });
  let escritas = [], pasando = false, reloj = 0, serie = 0, cara = 0, bajo = MARGEN;      // `cara` y `bajo`: por dónde va lo escrito

  /** Los renglones de una fórmula: trozos de sus piezas, [primera, siguiente a la última, x, ancho]. Los menos posibles; y a igualdad, partida antes de una relación mejor que antes de una operación. */
  const renglones = s => {
    const piezas = [...s.querySelectorAll('.p')], fin = piezas.length, corte = n => piezas[n].getAttribute('corte');
    const x = [...piezas.map(p => Number(/translate\(([-\d.]+)/.exec(p.getAttribute('transform') ?? '')?.[1] ?? 0)), Number(s.dataset.mide.split(' ')[0])];
    const parte = i => {
      const hueco = cabe - (i ? SANGRIA : 0), trozo = j => [i, j, x[i], x[j] - x[i]];
      if (x[fin] - x[i] <= hueco) return [trozo(fin)];
      const caben = piezas.map((_, n) => n).filter(n => n > i && x[n] - x[i] <= hueco), signos = caben.filter(corte);
      let mejor = null;
      for (const j of signos.length ? signos : [caben.at(-1) ?? i + 1]) {
        const sale = [trozo(j), ...parte(j)], peor = mejor && (sale.length - mejor.length || (corte(mejor[1][0]) === 'relacion') - (corte(j) === 'relacion'));
        if (!mejor || peor <= 0) mejor = sale;
      }
      return mejor;
    };
    return parte(0);
  };
  const haz = (tipo, atributos) => { const e = document.createElementNS(SVG, tipo); for (const [n, v] of Object.entries(atributos)) e.setAttribute(n, v); return e; };
  /** Coloca una fórmula donde va lo escrito, sin tinta todavía. Devuelve sus renglones: {x, y, ancho, alta} en la página, y `tapa`, que se abre al escribir. */
  const coloca1 = (s, suya) => {
    const son = renglones(s), alta = Number(s.dataset.mide.split(' ')[1]), cy = Number(s.dataset.centro.split(' ')[1]), pide = LETRA * ((alta + INTERLINEA) * son.length - INTERLINEA);
    if (bajo > MARGEN && bajo + pide > alto - MARGEN + 2) {
      if (cara) return null;
      cara = 1;
      bajo = MARGEN;
    }
    const de = suya && s.dataset.articulo;      // lo nuestro, mientras esté en el cuaderno, abre su artículo
    const g = haz(de ? 'a' : 'g', {class: 'apunte', transform: `translate(${MARGEN} ${bajo}) scale(${LETRA})`, ...(de && {href: de, 'data-ayuda': s.dataset.titulo, tabindex: -1})}), aqui = [];
    g.toggleAttribute('data-suyo', suya);
    son.forEach(([i, j, x0, ancho], n) => {
      const sangra = n ? SANGRIA : 0, y = alta / 2 + n * (alta + INTERLINEA), id = `atlas-tapa-${++serie}`, tapa = haz('rect', {x: x0 - 200, y: cy - alta / 2 - 200, width: 0, height: alta + 400}), corta = haz('clipPath', {id});
      const linea = haz('g', {transform: `translate(${sangra - x0} ${y - cy})`, 'clip-path': `url(#${id})`});
      linea.append(...[...s.childNodes].map(e => document.importNode(e, true)));
      [...linea.querySelectorAll('.p')].forEach((p, m) => { if (m < i || m >= j) p.remove(); });
      corta.append(tapa);
      linea.append(corta);
      if (de) linea.append(haz('rect', {class: 'toque', x: x0 - 150, y: cy - alta / 2 - 110, width: ancho + 300, height: alta + 220}));
      g.append(linea);
      aqui.push({linea, tapa, ancho, alta, x: MARGEN + LETRA * sangra, y: bajo + LETRA * y});
    });
    caras[cara].append(g);
    const enQue = cara;
    bajo += pide + SEPARA;
    escritas.push([s.id, suya]);
    return {aqui, cara: enQue, seca: () => { for (const r of aqui) { r.linea.removeAttribute('clip-path'); r.tapa.parentElement.remove(); } }};
  };
  const llena = () => cara === 1 && alto - MARGEN - bajo < QUEDA;
  const recuerda = () => { try { sessionStorage.setItem(GUARDA, JSON.stringify(escritas)); } catch { /* sin memoria, el cuaderno empieza en blanco */ } };

  /** Un trozo de la foto del cuaderno: de `x` a `x + w`, en tantos por ciento, a la altura de la página. */
  const trozo = (e, x, w, [, y, , h]) => Object.assign(e.style, {backgroundSize: `${1e4 / w}% ${1e4 / h}%`, backgroundPosition: `${100 * x / (100 - w)}% ${100 * y / (100 - h)}%`});
  const pasa = () => {
    clearTimeout(reloj);
    if (pasando) return;
    pasando = true;
    vuelve?.([...libro.querySelectorAll('.pagina .apunte')].map(e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, e.hasAttribute('data-suyo')]; }));
    const [vieja, llevada] = caras.map(c => { const g = document.createElementNS(SVG, 'g'); g.append(...c.childNodes); return g; });
    caras[0].append(vieja);      // la izquierda sigue ahí hasta que la hoja la tapa
    escritas = [];
    [cara, bajo] = [0, MARGEN];
    recuerda();
    const hoja = pieza('atlas-hoja').firstElementChild, tiras = [], [, der] = marcos, w = der[2] / TIRAS;
    coloca(hoja, der);
    for (let i = 0, dentro = hoja; i < TIRAS; i++) {      // cada tira cuelga de la anterior: así la hoja se dobla
      const t = pieza('atlas-tira').firstElementChild, [cara, dorso] = t.children, letra = cara.firstElementChild, ancha = marcos[0][2] / TIRAS;
      if (!i) Object.assign(t.style, {left: 0, width: `${100 / TIRAS}%`});
      trozo(cara, der[0] + i * w, w, der);
      trozo(dorso, marcos[0][0] + (TIRAS - 1 - i) * ancha, ancha, marcos[0]);
      letra.setAttribute('viewBox', `${100 * i / TIRAS} 0 ${100 / TIRAS} ${alto}`);
      letra.append(llevada.cloneNode(true));
      dentro.append(t);
      tiras.push(dentro = t);
    }
    libro.append(hoja);
    let desde = 0;
    const gira = t => {
      desde ||= t;
      const u = (t - desde) / PASA, giro = i => 180 * suave(1.45 * u - .45 * (1 - i / (TIRAS - 1)));      // el borde de fuera va delante
      let antes = 0;
      tiras.forEach((e, i) => {
        const a = giro(i);
        e.style.transform = `rotateY(${(antes - a).toFixed(2)}deg)`;
        const sombra = g => (.42 * Math.sin(g * Math.PI / 180)).toFixed(3);
        e.style.setProperty('--sombra', sombra(a));
        e.style.setProperty('--antes', sombra(antes || a));
        antes = a;
      });
      if (u < 1) { requestAnimationFrame(gira); return; }
      vieja.remove();
      hoja.remove();
      pasando = false;
    };
    requestAnimationFrame(gira);
  };

  try {
    for (const [id, suya] of JSON.parse(sessionStorage.getItem(GUARDA)) ?? []) {
      const s = busca(id);
      if (s) coloca1(s, suya)?.seca();
    }
  } catch { /* lo guardado no se lee: como si fuera la primera vez */ }
  if (!escritas.length) while (!cara || bajo < EMPEZADO * alto) coloca1(apuntes(), false).seca();

  /** La punta de la pluma en (x, y) de la página `c`. */
  const posa = (c, x, y) => { const [px, py, pw, ph] = marcos[c]; Object.assign(pluma.style, {left: `${px + pw * x / 100}%`, top: `${py + ph * y / alto}%`, rotate: `${(48 * (1 - suave(y / alto / .75))).toFixed(1)}deg`}); };      // en los renglones de arriba la mano se tumba: así no se sale de la portada
  return {
    /** El sitio siguiente para la fórmula `s`: {en() → dónde empieza, en la ventana; escribe(ms) → la pluma, a los `ms` de empezar: false al acabar}. */
    reserva(s, suya) {
      if (llena()) pasa();
      let sitio = coloca1(s, suya);
      if (!sitio) { pasa(); sitio = coloca1(s, suya); }
      const {aqui, cara: c, seca} = sitio, [uno] = aqui, entero = aqui.reduce((n, r) => n + r.ancho, 0);
      let copiando = false;
      return {
        en() { const r = caras[c].getBoundingClientRect(), z = r.width / 100; return [r.x + z * uno.x, r.y + z * uno.y]; },
        escribe(ms) {
          let va = (ms - EMPIEZA) / TRAZO;
          pluma.toggleAttribute('data-escribe', true);
          posa(c, uno.x, uno.y);
          if (!copiando) copia?.empieza(s, suya);
          copiando = true;
          let escrito = 0;
          for (const r of aqui) {
            const hecho = Math.max(0, Math.min(r.ancho, va));
            r.tapa.setAttribute('width', hecho ? hecho + 200 : 0);
            escrito += hecho;
            if (va > 0) posa(c, r.x + LETRA * hecho, r.y + LETRA * r.alta * .27 * Math.sin(hecho / 95) * (.55 + .45 * Math.sin(hecho / 410)));      // sube y baja como la mano
            va -= r.ancho + 700;      // de un renglón a otro, la mano vuelve
          }
          copia?.va(escrito / entero);
          if (va < 0) return true;
          seca();
          pluma.toggleAttribute('data-escribe', false);
          recuerda();
          if (llena()) reloj = setTimeout(pasa, SE_MIRA);
          return false;
        },
      };
    },
  };
}

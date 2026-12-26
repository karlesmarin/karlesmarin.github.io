// encaje: web de blueprints (no investigación): bloque general, dos listas unidas por líneas. Plantilla y estilo en vistas/bloque-cruces.{html,css}.
// Miré historia-mapa.js (hilos por años), visor-dibujo.js (SVG ya hechos), y en Excovery el sistema de diseño (mapa.js) y Lemmario (mapa de resultados
// de un paper, ya dibujado al construir): ninguno une dos listas en el navegador.
//
//   montarCruces({grupos: [{id, nombre, nodos: [{id, nombre}]}],                       la lista de la izquierda, por grupos (hasta 9 colores)
//                 otros: [{id, nombre, enlace, este, abiertas}],                       la de la derecha; «este» la resalta; abiertas: cuántas cosas deja sin cerrar
//                 cruces: [{nodo, otro, texto (tramos), corto, enlace, propio, apoyos}],   una línea y una ficha cada uno; corto: qué comparten, en la leyenda si no hay fichas a la vista; apoyos: [{titulo, filas: [{texto, nota}]}], en la leyenda
//                 frases: {nodo, otro, deNodo, deOtro, verTodas, ayudaTodas, abrir, ver, conNodos, conOtros, solo, dejan, sinApoyo}, titulo, elegido, alElegir(id),
//                 enteras: con true salen todos los nodos, también los que solo tienen un cruce; cruces[].citas: [{texto (tramos)}], una línea cada una, además de «texto» o en su lugar})
// Los id de las dos listas no se pueden repetir. Devuelve {caja, indice}.
import {pieza, hueco} from './plantilla.js';
import {componer} from './formulas.js';
import {leyendaRica} from './leyenda.js';
import {alImprimir} from './imprimir.js';

const uno = (nombre, d) => pieza(nombre, d).firstElementChild;
const SVG = 'http://www.w3.org/2000/svg';
/** El color de un grupo, por su orden: los valores están en vistas/bloque-cruces.css. */
export const tonoDe = i => String(i % 9);
const estrecha = matchMedia('(max-width: 760px)');

export function montarCruces({grupos, otros, cruces, frases, titulo, elegido = '', enteras = false, alElegir = () => {}}) {
  const deNodo = new Map(), deOtro = new Map(otros.map(o => [o.id, o]));
  const cuantos = (campo, otro, id) => String(new Set(cruces.filter(c => c[campo] === id).map(c => c[otro])).size);
  const suyos = grupos.map((g, i) => ({...g, ancla: `grupo-${g.id}`, tono: tonoDe(i), nodos: g.nodos.map(n => {
    deNodo.set(n.id, {...n, tono: tonoDe(i)});
    return {...n, veces: cuantos('nodo', 'otro', n.id), ayuda: frases.nodo};
  })}));
  const caja = uno('cruces', {grupos: suyos, total: String(deNodo.size), solos: !enteras && suyos.some(g => g.nodos.some(n => n.veces === '1')), ...frases});
  caja.toggleAttribute('data-todas', enteras);
  const izq = caja.querySelector('.cruces-izq'), der = hueco(caja, 'der'), lineas = hueco(caja, 'lineas');
  const limpiar = caja.querySelector('.cruces-limpiar'), todas = caja.querySelector('.cruces-todas');
  const boton = new Map([...izq.querySelectorAll('.cruces-nodo')].map(b => [b.dataset.ir, b]));
  let pares = [];

  // Las leyendas dicen lo que las fichas no: de una línea, en qué se apoya; de un nodo o de un otro, con quién coincide.
  const filas = (titulo, todas, hasta = 5) => todas.length ? [{titulo, filas: todas.slice(0, hasta), mas: todas.length > hasta ? `+ ${todas.length - hasta}` : ''}] : [];
  /** Los que coinciden con `id` en su misma lista, y en qué: [[id, [comunes]]]; antes, los que más comparten y en lo menos corriente. */
  function vecinos(campo, otro, id) {
    const suyos = new Set(cruces.filter(c => c[campo] === id).map(c => c[otro])), con = new Map();
    for (const c of cruces) if (c[campo] !== id && suyos.has(c[otro])) con.set(c[campo], (con.get(c[campo]) || new Set()).add(c[otro]));
    const raro = comunes => Math.min(...[...comunes].map(x => Number(cuantos(otro, campo, x))));
    return [...con].sort(([, a], [, b]) => b.size - a.size || raro(a) - raro(b)).map(([x, comunes]) => [x, [...comunes]]);
  }
  const deRama = c => deNodo.get(c.nodo).nombre, dePaper = c => deOtro.get(c.otro).nombre;
  const leyendaDe = (d, partes) => pie => uno('cruces-leyenda', {...d, pie, partes: partes()});
  const leyendaNodo = id => leyendaDe(deNodo.get(id), () => {
    const abiertas = otros.filter(o => cruces.some(c => c.nodo === id && c.otro === o.id)).reduce((n, o) => n + (o.abiertas || 0), 0);
    return [...filas(frases.conNodos, vecinos('nodo', 'otro', id).map(([x, los]) => ({texto: deNodo.get(x).nombre, nota: String(los.length)}))),
      ...filas(frases.dejan, abiertas ? [{texto: String(abiertas)}] : [])];
  });
  const leyendaOtro = id => leyendaDe({nombre: deOtro.get(id).nombre}, () => {
    const los = vecinos('otro', 'nodo', id).map(([x, en]) => ({texto: deOtro.get(x).nombre, nota: en.map(n => deNodo.get(n).nombre).join(' · ')}));
    return los.length ? filas(frases.conOtros, los, 4) : [{titulo: frases.solo}];
  });
  const leyendaLinea = c => leyendaDe({nombre: deRama(c), con: dePaper(c), tono: deNodo.get(c.nodo).tono, corto: caja.hasAttribute('data-elegido') ? '' : c.corto},
    () => c.apoyos.length ? c.apoyos.flatMap(a => filas(a.titulo, a.filas)) : [{titulo: frases.sinApoyo}]);
  for (const [id, b] of boton) leyendaRica(b, leyendaNodo(id), {lado: 'izquierda'});

  function verTodas(si) {
    caja.toggleAttribute('data-todas', si);
    todas?.setAttribute('aria-pressed', String(si));
    dibujar();
  }

  function elegir(id, desde) {
    const esOtro = deOtro.has(id), los = cruces.filter(c => (esOtro ? c.otro : c.nodo) === id);
    if (!los.length) id = '';
    const alto = id && desde ? desde.getBoundingClientRect().top - izq.getBoundingClientRect().top : 0;      // antes de cambiar nada
    caja.toggleAttribute('data-elegido', Boolean(id));
    limpiar.hidden = !id;
    for (const [n, b] of boton) {
      b.setAttribute('aria-pressed', String(n === id));
      b.toggleAttribute('data-suyo', Boolean(id) && los.some(c => c.nodo === n));
    }
    if (!id) {
      const filas = new Map(otros.map(o => [o.id, uno('cruces-otro', {...o, este: o.este ? 'si' : '', veces: cuantos('otro', 'nodo', o.id), ayuda: frases.otro})]));
      for (const [o, fila] of filas) leyendaRica(fila, leyendaOtro(o));
      der.replaceChildren(...filas.values());
      pares = cruces.map(c => [boton.get(c.nodo), filas.get(c.otro), c]);
    } else {
      const fichas = los.map(c => uno('cruces-ficha', {...c, tono: deNodo.get(c.nodo).tono, ver: frases.ver,
        ...(esOtro ? {titulo: deNodo.get(c.nodo).nombre, ir: c.nodo, ayuda: frases.nodo} : {titulo: deOtro.get(c.otro).nombre, ir: c.otro, ayuda: frases.otro})}));
      der.replaceChildren(uno('cruces-elegido', esOtro ? {que: frases.deOtro, ...deOtro.get(id), abrir: frases.abrir} : {que: frases.deNodo, nombre: deNodo.get(id).nombre}), ...fichas);
      pares = los.map((c, i) => [boton.get(c.nodo), fichas[i], c]);
    }
    // las fichas salen a la altura de lo que se ha pulsado, sin pasar del final de la lista
    der.style.marginTop = '0';
    if (alto) der.style.marginTop = `${Math.max(0, Math.min(alto - 40, izq.offsetHeight - der.offsetHeight))}px`;
    dibujar();
    if (!desde) return;
    componer(der);
    alElegir(id);
    if (estrecha.matches) (id ? der : caja).scrollIntoView();
    else if (id && der.getBoundingClientRect().top < 60) der.scrollIntoView();
  }

  function dibujar() {
    if (!caja.isConnected) return;
    const m = lineas.getBoundingClientRect(), svg = document.createElementNS(SVG, 'svg');
    for (const [a, b, c] of pares) {
      const p = a.getBoundingClientRect(), q = b.getBoundingClientRect();
      if (!p.width || !q.width) continue;                              // un nodo escondido
      const x = p.right - m.left, y = p.top + p.height / 2 - m.top, z = q.left - m.left, w = q.top + Math.min(q.height / 2, 22) - m.top, medio = (x + z) / 2;
      const linea = document.createElementNS(SVG, 'path');
      linea.setAttribute('d', `M${x} ${y}C${medio} ${y} ${medio} ${w} ${z} ${w}`);
      linea.dataset.tono = deNodo.get(c.nodo).tono;
      linea.extremos = [a, b];
      const toque = linea.cloneNode();
      toque.classList.add('toque');
      toque.linea = linea;
      leyendaRica(toque, leyendaLinea(c));
      svg.append(linea, toque);
    }
    lineas.toggleAttribute('data-pocas', pares.length < 20);
    lineas.removeAttribute('data-mira');
    lineas.replaceChildren(svg);
  }

  /** Al pasar por un nodo o una ficha se encienden sus líneas; por una línea, ella. */
  function mirar(e) {
    const b = e.target.closest?.('.cruces-nodo, .cruces-otro, .cruces-ficha'), hay = [...lineas.querySelectorAll('path:not(.toque)')];
    const suyas = e.type === 'pointerleave' ? [] : e.target.linea ? [e.target.linea] : b ? hay.filter(x => x.extremos.includes(b)) : [];
    lineas.toggleAttribute('data-mira', suyas.length > 0);
    for (const x of hay) x.classList.toggle('mirada', suyas.includes(x));
  }
  for (const n of ['pointerover', 'focusin']) caja.addEventListener(n, mirar);
  caja.addEventListener('pointerleave', mirar);

  caja.addEventListener('click', e => {
    const b = e.target.closest('[data-ir]');
    if (b) elegir(b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.ir, b);
  });
  limpiar.addEventListener('click', () => elegir('', limpiar));
  todas?.addEventListener('click', () => verTodas(!caja.hasAttribute('data-todas')));
  alImprimir(caja, () => ({dibujo: caja, titulo, que: der.querySelector('.cruces-elegido strong')?.textContent, suelto: caja.hasAttribute('data-elegido'),
    quitar: caja.hasAttribute('data-elegido') ? '.cruces-mandos, .cruces-izq, .cruces-lineas, .cruces-elegido' : '.cruces-mandos'}));
  caja.addEventListener('ver-todas', () => verTodas(true));
  new ResizeObserver(dibujar).observe(caja.querySelector('.cruces-mapa'));
  elegir(elegido);
  return {caja, indice: suyos.map(g => ({num: '', titulo: g.nombre, enlace: `#${g.ancla}`, hijos: []}))};
}

/** El índice lleva a un grupo, y puede que sus nodos estén escondidos: antes se enseñan. */
document.addEventListener('click', e => {
  if (e.target.closest?.('a')?.getAttribute('href')?.startsWith('#grupo-')) document.querySelector('.vista-cruces .cruces')?.dispatchEvent(new Event('ver-todas'));
}, true);

// encaje: web de blueprints (no investigación): las fórmulas unidas, en grafo. Datos: datos/formulas-red.json (blueprints_web.cruces_formulas). Plantillas y estilo en vistas/bloque-vistas.{html,css}.
// Miré blueprints_web.mapas: visor-dibujo.js (zoom, pantalla completa, resaltado y papel: se USA), vista-dibujo.js (carga Graphviz: se usa; sus grafos vienen ya escritos y sus nodos son letras),
// bloque-cruces.js (dos listas; aquí todas las fórmulas están en la misma); excovery.vpd (se cumple) y excovery.grafo (la base entera, sin dibujo): ninguno dibuja fórmulas compuestas unidas por varias clases de conexión.
import {pieza, hueco} from './plantilla.js';
import * as datos from './datos.js';
import {componer} from './formulas.js';
import {leyendaRica} from './leyenda.js';
import {visorDibujo} from './visor-dibujo.js';
import {cargarGraphviz} from './vista-dibujo.js';
import {vista} from './ramas-paper.js';

const MUCHOS = 14;        // con más cajas, los conceptos compartidos empiezan apagados: lo comprobado, primero y legible
const SIN_FLECHA = new Set(['se_une', 'misma', 'comun']);        // valen en los dos sentidos
const AL_REVES = {da: 'sale_de', mejora: 'mejorada', tiene_caso: 'es_caso', acota: 'acotada'};
const uno = (nombre, d) => pieza(nombre, d).firstElementChild;
const dar = (mapa, k, v) => { if (!mapa.has(k)) mapa.set(k, []); mapa.get(k).push(v); };

/** Lo que se alcanza desde `salidas` por `lineas` ([{de, a}]). */
function alcanzado(salidas, lineas) {
  const vecinos = new Map(), visto = new Set(salidas), cola = [...visto];
  for (const l of lineas) { dar(vecinos, l.de, l.a); dar(vecinos, l.a, l.de); }
  while (cola.length) for (const x of vecinos.get(cola.pop()) || []) if (!visto.has(x)) { visto.add(x); cola.push(x); }
  return visto;
}

/** Las líneas de la red: los pasos y, por cada concepto, una de él a cada fórmula. Dos fórmulas pueden tener varias. */
const lineasDe = red => [...red.pasos, ...red.comunes.flatMap(c => c.formulas.map(f => ({de: c.id, a: f, tipo: 'comun', concepto: c})))];

/** El sitio de cada nodo y el camino de cada línea, de Graphviz. medidas: Map id → [ancho, alto] en píxeles. Devuelve {ancho, alto, nodos: Map id → [x, y], caminos}. */
function colocar(graphviz, medidas, lineas, sentido) {
  const ids = [...medidas.keys()], n = new Map(ids.map((x, i) => [x, `n${i}`]));
  const dot = `digraph{rankdir=${sentido};nodesep=.42;ranksep=${sentido === 'TB' ? .62 : .95};node[shape=box,fixedsize=true];edge[dir=none];${
    ids.map(x => `${n.get(x)}[width=${medidas.get(x)[0] / 72},height=${medidas.get(x)[1] / 72}]`).join(';')};${
    lineas.map((l, i) => `${n.get(l.de)}->${n.get(l.a)}[label="${i}",fontsize=1]`).join(';')}}`;
  const filas = graphviz.layout(dot, 'plain', 'dot').split('\n').map(f => f.trim().split(/\s+/));
  const [, , w, h] = filas[0], ancho = w * 72, alto = h * 72, xy = (x, y) => [x * 72, alto - y * 72];
  const nodos = new Map(filas.filter(f => f[0] === 'node').map(f => [ids[Number(f[1].slice(1))], xy(f[2], f[3])]));
  const caminos = [];
  for (const f of filas.filter(x => x[0] === 'edge')) {
    const k = Number(f[3]);
    caminos[Number(f[4 + 2 * k].replaceAll('"', ''))] = Array.from({length: k}, (_, j) => xy(f[4 + 2 * j], f[5 + 2 * j]));
  }
  return {ancho, alto, nodos, caminos};
}

/** El punto medio de una curva de Bézier por tramos: ahí va el signo. */
function medio(p) {
  const tramos = (p.length - 1) / 3, u = tramos / 2, i = Math.min(tramos - 1, Math.floor(u)), s = u - i, [a, b, c, d] = p.slice(3 * i, 3 * i + 4);
  return [0, 1].map(k => (1 - s) ** 3 * a[k] + 3 * (1 - s) ** 2 * s * b[k] + 3 * (1 - s) * s * s * c[k] + s ** 3 * d[k]);
}

function punta(p) {
  const [x, y] = p.at(-1), [a, b] = p.slice(0, -1).reverse().find(q => Math.hypot(q[0] - x, q[1] - y) > 1) || [x, y - 1], r = Math.atan2(y - b, x - a);
  const en = (atras, lado) => `${x - atras * Math.cos(r) - lado * Math.sin(r)},${y - atras * Math.sin(r) + lado * Math.cos(r)}`;
  return `<polygon class="punta" points="${x},${y} ${en(13, 6)} ${en(13, -6)}"/>`;
}

/** formulas: las de este paper (con su ancla en las fichas); signos: signos.json; verFicha(ancla). Devuelve el nodo; se dibuja cuando se ve. */
export function grafoFormulas({formulas, signos, slug, verFicha}) {
  const caja = uno('grafo-formulas', {clases: []}), donde = hueco(caja, 'dibujo'), abajo = hueco(caja, 'elegida'), pista = [...abajo.childNodes];
  const anclas = new Map(formulas.map(f => [f.id, f.ancla])), apagadas = new Set();
  let red, titulos, vuelta = 0, elegida = '';

  const de = f => f.slug === slug ? 'este' : f.origen === 'nuestro' ? 'nuestra' : 'ajena';
  const nombre = id => red.nodos[id]?.nombre ?? red.comunes.find(c => c.id === id).nombre;

  function botones() {
    // las clases que salen desde este paper con todo encendido; el número, cuántas conexiones hay de cada una (de «comparten», cuántos conceptos)
    const todas = lineasDe(red), cerca = alcanzado(anclas.keys(), todas), n = new Map();
    for (const l of todas) if (cerca.has(l.de)) dar(n, l.tipo, l.tipo === 'comun' ? l.de : l);
    caja.querySelector('.grafo-clases').replaceChildren(...Object.entries(signos.formulas).filter(([k]) => n.has(k)).map(([clave, s]) =>
      uno('grafo-clase', {...s, clave, n: String(new Set(n.get(clave)).size), puesta: String(!apagadas.has(clave))})));
  }

  async function dibujar() {
    const esta = ++vuelta, graphviz = await cargarGraphviz();
    const activas = lineasDe(red).filter(l => !apagadas.has(l.tipo)), dentro = alcanzado(anclas.keys(), activas), lineas = activas.filter(l => dentro.has(l.de));
    // primero se componen las fórmulas, para saber cuánto ocupa cada una
    const medir = Object.assign(document.createElement('div'), {className: 'grafo-medir'}), nodos = new Map();
    for (const id of dentro) nodos.set(id, red.nodos[id] ? uno('grafo-nodo', {...red.nodos[id], de: de(red.nodos[id])}) : uno('grafo-concepto', {nombre: nombre(id)}));
    medir.append(...nodos.values());
    caja.append(medir);
    await componer(medir);
    if (esta !== vuelta) return medir.remove();
    const medidas = new Map([...nodos].map(([id, x]) => [id, [Math.ceil(x.offsetWidth) + 2, Math.ceil(x.offsetHeight) + 2]]));
    medir.remove();
    // de arriba abajo o de izquierda a derecha: lo que quede más grande en este hueco
    const cabe = c => Math.min((donde.clientWidth - 40) / c.ancho, 470 / c.alto);
    const c = ['TB', 'LR'].map(s => colocar(graphviz, medidas, lineas, s)).sort((a, b) => cabe(b) - cabe(a))[0], M = 14;
    const svgNodos = [...nodos.keys()].map(id => {
      const [w, h] = medidas.get(id), [px, py] = c.nodos.get(id);
      return `<g class="node"><title>${id}</title><foreignObject x="${px - w / 2}" y="${py - h / 2}" width="${w}" height="${h}"></foreignObject></g>`;
    });
    const svgLineas = lineas.map((l, i) => {
      const p = c.caminos[i], d = `M${p[0]}C${p.slice(1).join(' ')}`, [x, y] = medio(p), s = l.tipo === 'comun' ? '' : `<text class="signo" x="${x}" y="${y}">${signos.formulas[l.tipo].signo}</text>`;
      return `<g class="edge" data-tipo="${l.tipo}" data-linea="${i}"><title>${l.de}-&gt;${l.a}</title><path class="linea" d="${d}"/>${SIN_FLECHA.has(l.tipo) ? '' : punta(p)}${s}<path class="toque" d="${d}"/></g>`;
    });
    const visor = visorDibujo(`<svg class="grafo-svg" viewBox="${-M} ${-M} ${c.ancho + 2 * M} ${c.alto + 2 * M}">${svgLineas.join('')}${svgNodos.join('')}</svg>`,
      {alElegir: elegir, nombre: `${slug}-formulas`, que: signos.grafo.titulo.texto, rueda: false});
    const sitios = visor.nodo.querySelectorAll('foreignObject');
    [...nodos.values()].forEach((x, i) => sitios[i].append(x));
    visor.nodo.querySelector('[data-hacer=bajar]')?.remove();        // suelto, sin la hoja de estilo, no se vería bien: para guardarlo está imprimir
    for (const g of visor.nodo.querySelectorAll('g.edge')) {
      const l = lineas[Number(g.dataset.linea)], s = signos.formulas[l.tipo];
      leyendaRica(g, () => uno('grafo-leyenda', {...s, tipo: l.tipo, de: nombre(l.de), a: nombre(l.a), como: l.como, medida: l.medida,
        ...(l.concepto ? {signo: '·', texto: signos.grafo[l.concepto.clase].texto, ayuda: s.ayuda} : {ayuda: ''})}));
    }
    donde.replaceChildren(visor.nodo);
    visor.ajustar();
    // el marco, a la medida del dibujo: sin un hueco vacío debajo, la ficha elegida queda más cerca
    const svg = visor.nodo.querySelector('.grafo-svg'), marco = visor.nodo.offsetHeight - visor.nodo.querySelector('.lienzo').offsetHeight;
    visor.nodo.style.height = `min(58vh, 560px, ${Math.ceil(svg.getBoundingClientRect().height) + marco + 34}px)`;
  }

  /** La fórmula o el concepto pulsado, debajo del dibujo, con TODAS sus conexiones, también las de una clase apagada. */
  function elegir(id) {
    elegida = id;
    for (const g of donde.querySelectorAll('g.node')) g.toggleAttribute('data-elegida', g.querySelector('title').textContent === elegida);
    const f = red.nodos[id], concepto = red.comunes.find(c => c.id === id), uniones = [];
    if (concepto) uniones.push(...concepto.formulas.map(x => ({tipo: 'comun', nombre: nombre(x)})));
    for (const p of red.pasos) if (id === p.de || id === p.a)
      uniones.push({tipo: id === p.de ? p.tipo : AL_REVES[p.tipo] || p.tipo, nombre: nombre(id === p.de ? p.a : p.de), como: p.como});
    if (f) for (const c of red.comunes) if (c.formulas.includes(id)) uniones.push({tipo: 'comun', nombre: c.nombre, como: c.formulas.filter(x => x !== id).map(nombre).join(' · ')});
    const ficha = uno('grafo-elegida', {...(f ? {...f, origen: `(${signos.origenes[f.origen].texto})`} : {nombre: concepto.nombre}),
      ...(f?.slug && f.slug !== slug ? {titulo: titulos.get(f.slug), enlace: vista(f.slug, 'investigacion')} : {}),
      ...(anclas.has(id) ? {titulo: signos.grafo.ficha.texto, enlace: `#${anclas.get(id)}`} : {}), uniones: uniones.map(u => ({...signos.formulas[u.tipo], ...u}))});
    ficha.addEventListener('click', e => { if (anclas.has(id) && e.target.closest('a')) { e.preventDefault(); verFicha(anclas.get(id)); } });
    abajo.replaceChildren(ficha);
    componer(ficha);
  }

  const avisar = e => {
    console.error('grafo de fórmulas:', e);
    donde.replaceChildren(Object.assign(document.createElement('p'), {className: 'aviso', textContent: signos.grafo.fallo.texto}));
  };
  caja.addEventListener('click', e => {
    const b = e.target.closest('.grafo-clase');
    if (!b) return;
    if (!apagadas.delete(b.dataset.tipo)) apagadas.add(b.dataset.tipo);
    b.setAttribute('aria-pressed', String(!apagadas.has(b.dataset.tipo)));
    elegida = '';
    abajo.replaceChildren(...pista);
    dibujar().catch(avisar);
  });
  // escondido no mide nada: se dibuja la primera vez que ocupa sitio
  const espera = new ResizeObserver(async () => {
    if (!donde.clientWidth) return;
    espera.disconnect();
    try {
      const [r, ramas] = await Promise.all([datos.redFormulas(), datos.ramas()]);
      [red, titulos] = [r, new Map(ramas.papers.map(p => [p.slug, p.titulo]))];
      if (alcanzado(anclas.keys(), lineasDe(red)).size > MUCHOS) apagadas.add('comun');
      botones();
      await dibujar();
    } catch (e) { avisar(e); }
  });
  espera.observe(donde);
  return caja;
}

// encaje: web de blueprints (no investigación): la vista «Investigación». Plantilla y estilo en vistas/investigacion.{html,css}; los estados y las pestañas, en signos.json.
// Miré excovery.lemmario (genera la web estática) y lab3d (laboratorios): ninguno pinta una vista en esta aplicación.
import {pieza, hueco} from './plantilla.js';
import * as datos from './datos.js';
import {citados} from './portada.js';
import {citas} from './citas.js';
import {filtroEstados} from './filtro-estados.js';
import {bloquePestanas} from './bloque-pestanas.js';
import {ramasSiHay, conexionesSiHay} from './ramas-paper.js';
import {grafoDeCitas} from './citas-obras.js';

/** Una pestaña por entrada de signos.pestanas que tenga fichas en este paper: el estado de cada ficha dice en cuál va. */
export async function pintarInvestigacion(zona, {paper, signos, abrir}) {
  const d = await datos.investigacion(paper.slug), indice = [], partes = [];
  const caja = pieza('investigacion', {titulo: paper.titulo, entrada: d.entrada}).firstElementChild;
  for (const p of signos.pestanas.filter(x => x.estados)) {
    const estados = signos[p.estados], panel = pieza('investigacion-parte').firstElementChild, filtro = pieza('investigacion-parte').firstElementChild;
    let n = 0;
    for (const a of d.apartados) {
      const fichas = a.fichas.filter(f => f.estado in estados);
      if (!fichas.length) continue;
      const id = `inv-${indice.length + 1}`, apartado = pieza('investigacion-apartado', {id, titulo: a.titulo, ayuda: signos.apartados.find(x => x.texto === a.titulo)?.ayuda}).firstElementChild;
      const hijos = fichas.map((f, j) => {
        const suyo = `${id}-${j + 1}`, ficha = pieza('investigacion-ficha', {...f, id: suyo, resultados: citados(paper, f.resultados)}).firstElementChild;
        hueco(ficha, 'estado').append(pieza('investigacion-estado', {clave: f.estado, ...estados[f.estado]}));
        hueco(apartado, 'fichas').append(ficha);
        return {enlace: `#${suyo}`, texto: `${estados[f.estado].signo} ${f.titulo}`};
      });
      n += fichas.length;
      panel.append(apartado);
      indice.push({num: '', titulo: a.titulo, enlace: `#${id}`, hijos});
    }
    if (!n) continue;
    filtro.append(...filtroEstados(panel, estados, {ficha: '.investigacion-ficha', parte: ':scope > .tarjeta'}));
    partes.push({...p, n, nodos: [filtro, panel]});
  }
  // los nexos: todos, los mismos que en el panel y en la Historia, también los que ningún otro paper comparte todavía
  const cruces = (await ramasSiHay(paper.slug)).map(r => ({...r, ancla: `inv-rama-${r.n}`}));
  if (cruces.length) {
    const ficha = signos.pestanas.find(x => x.clave === 'cruces');
    partes.push({...ficha, n: cruces.length,
      nodos: [pieza('investigacion-cruces', {suyas: cruces}).firstElementChild]});
    indice.push({num: '', titulo: ficha.texto, enlace: `#${cruces[0].ancla}`, hijos: cruces.map(r => ({enlace: `#${r.ancla}`, texto: r.nombre}))});
  }
  // los papers nuestros con los que conecta: porque se citan o porque comparten un nexo
  const papers = (await conexionesSiHay(paper.slug)).map((x, i) => ({...x, ancla: `inv-paper-${i + 1}`}));
  if (papers.length) {
    const ficha = signos.pestanas.find(x => x.clave === 'papers');
    partes.push({...ficha, n: papers.length, nodos: [pieza('investigacion-papers', {papers}).firstElementChild]});
    indice.push({num: '', titulo: ficha.texto, enlace: `#${papers[0].ancla}`, hijos: papers.map(x => ({enlace: `#${x.ancla}`, texto: x.titulo}))});
  }
  // la bibliografía, unida a los resultados y al texto que la citan; si no se puede leer, la vista sigue sin ella
  const grafo = await grafoDeCitas(paper, signos.citas).catch(e => { console.warn('citas:', e.message); return null; });
  if (grafo) {
    const hoja = pieza('investigacion-citas').firstElementChild;
    hueco(hoja, 'grafo').append(grafo.nodo);
    partes.push({...signos.pestanas.find(x => x.clave === 'citas'), n: grafo.n, nodos: [hoja]});
  }
  if (partes.length > 1) hueco(caja, 'apartados').append(bloquePestanas(partes));
  else for (const {nodos: [filtro, panel]} of partes) {               // con una sola parte no hay nada que elegir
    hueco(caja, 'filtro').append(filtro);
    hueco(caja, 'apartados').append(panel);
  }
  citas(caja, paper, abrir);
  zona.append(caja);
  return indice;
}

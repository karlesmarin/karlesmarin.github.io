// encaje: web de blueprints (no investigación): la vista «Mapa de ramas», de todos los papers. Solo da los datos a bloque-cruces.js, y las frases de vistas/signos.json.
// Miré vista-historia.js (las ramas de UN paper), y en Excovery Lemmario y el sistema de diseño: ninguno junta las de todos.
import {pieza} from './plantilla.js';
import * as datos from './datos.js';
import {direccion} from './cabecera.js';
import {montarCruces} from './bloque-cruces.js';
import {vista, historia} from './ramas-paper.js';

/** Lo elegido va en la dirección (s=…): una rama, o «paper:<slug>». Sin nada, el mapa entero. */
export async function pintarRamas(zona, {paper, signos: {ramas: f}}, {seccion}) {
  const d = await datos.ramas(), nombres = Object.fromEntries(d.familias.flatMap(x => x.ramas.map(r => [r.id, r.nombre])));
  const caja = pieza('ramas').firstElementChild;
  const mapa = montarCruces({
    grupos: d.familias.map(x => ({id: x.id, nombre: x.nombre, nodos: x.ramas})),
    otros: d.papers.map(p => ({id: `paper:${p.slug}`, nombre: p.titulo, enlace: vista(p.slug, 'historia'), este: p.slug === paper.slug})),
    cruces: d.cruces.map(c => ({nodo: c.rama, otro: `paper:${c.slug}`, texto: c.texto, corto: c.corto, enlace: historia(c), propio: c.nombre === nombres[c.rama] ? '' : c.nombre})),
    frases: {nodo: f.nodo.ayuda, otro: f.otro.ayuda, deNodo: f.deNodo.texto, deOtro: f.deOtro.texto, verTodas: f.verTodas.texto, ayudaTodas: f.verTodas.ayuda, abrir: f.abrir.texto, ver: f.ver.texto},
    elegido: seccion,
    alElegir: id => history.replaceState(history.state, '', `${direccion(paper, 'ramas')}${id ? `&s=${encodeURIComponent(id)}` : ''}`),
  });
  caja.append(mapa.caja);
  zona.append(caja);
  return mapa.indice;
}

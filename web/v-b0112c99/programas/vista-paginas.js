// encaje: web de blueprints (no investigación): las páginas propias de un paper (How to read, Tour, figuras, licencias…).
import {pieza, hueco} from './plantilla.js';
import * as datos from './datos.js';
import {pintar} from './bloques.js';
import {direccion} from './cabecera.js';

/** «referee#th:x» (así venía en la página publicada) -> la dirección en esta aplicación. */
export function enApp(paper, destino) {
  const [nombre, ancla] = destino.split('#');
  if (paper.paginas?.some(p => p.id === nombre)) return `${direccion(paper, 'paginas')}&s=${nombre}${ancla ? `#${ancla}` : ''}`;
  if (nombre === 'dep_graph_document') return direccion(paper, 'grafo');
  if (nombre === 'referee') return `${direccion(paper, 'referee')}${ancla ? `#ref-${ancla}` : ''}`;
  if (nombre === 'tour' || (nombre === 'guide' && paper.paginas)) return direccion(paper, 'pantallas');
  return direccion(paper, 'guia');
}

export async function pintarPaginas(zona, {paper}, {seccion}) {
  const todas = await datos.paginas(paper.slug), p = todas.find(x => x.id === seccion) || todas[0];
  if (!p) throw new Error('This paper has no extra pages');
  const caja = pieza('pagina-propia', {titulo: p.titulo}).firstElementChild;
  hueco(caja, 'cuerpo').append(pintar(p.bloques));
  zona.append(caja);
  return todas.map(x => ({num: '', titulo: x.titulo, enlace: `${direccion(paper, 'paginas')}&s=${x.id}`, hijos: []}));
}

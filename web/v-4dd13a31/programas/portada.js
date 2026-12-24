// encaje: web de blueprints (no investigación): los DATOS de la portada, puestos a punto para su plantilla (vistas/portada.html).
// Miré excovery.portada_paper (comprueba el resumen de un .tex) y lemmario: no montan una portada en el navegador.
import {conIdioma} from './idioma.js';
import {pieza, hueco} from './plantilla.js';
import {nombre, resultadosDe} from './resultado.js';
import {cuentas} from './cuentas.js';
import {mapaPlegable} from './mapa-plegable.js';
import {direccion} from './cabecera.js';
import * as datos from './datos.js';

/** [{id, titulo?}] -> lo que pide la plantilla: «Theorem 6 · su título», con su enlace. El título, si no se da, es el del resultado. */
export function citados(paper, lista = []) {
  const por = new Map(resultadosDe(paper).map(r => [r.id, r]));
  return lista.map(x => {
    const r = por.get(x.id);
    if (!r) throw new Error(`there is no result “${x.id}” in ${paper.slug}`);
    return {enlace: `#${r.id}`, nombre: nombre(r), titulo: x.titulo || (r.titulo ? [r.titulo] : [])};
  });
}

export async function vistazo(paper, signos) {
  const v = await datos.vista(paper.slug), obras = paper.referencias?.length || v.obras;
  const f = pieza('vistazo', {...v, video: v.video?.src, cartel: v.video?.poster,
    empieza: citados(paper, v.empieza && [v.empieza]), principales: citados(paper, v.principales),
    resumen: paper.vistas.includes('completo') && direccion(paper, 'completo'),
    referencias: v.bibliografia && obras, lab3d: conIdioma(v.lab3d), mapa: paper.vistas.includes('mapa')});
  hueco(f, 'cuentas').append(cuentas(paper, signos));
  const plegable = f.querySelector('.mapa-plegable');
  if (plegable) mapaPlegable(plegable, paper);
  return f;
}

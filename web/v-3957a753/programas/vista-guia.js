// encaje: web de blueprints (no investigación): la vista «How to use». Texto en vistas/guia.json, forma en guia.{html,css}.
import {pieza, hueco} from './plantilla.js';
import * as datos from './datos.js';
import {direccion} from './cabecera.js';

export async function pintarGuia(zona, {paper}) {
  const d = await datos.guia();
  const caja = pieza('guia', {titulo: d.titulo, entradilla: d.entradilla}).firstElementChild;
  d.tarjetas.forEach((t, i) => {
    const nodo = pieza('guia-tarjeta', {id: `guia-${i + 1}`, signo: t.signo, titulo: t.titulo}).firstElementChild;
    // solo se ofrece «Open» si este paper tiene esa vista
    hueco(nodo, 'puntos').append(...t.puntos.map(p => pieza('guia-punto', {que: p.que, como: p.como,
      enlace: p.vista && (p.vista === 'blueprint' || paper.vistas.includes(p.vista)) ? direccion(paper, p.vista) : ''})));
    hueco(caja, 'rejilla').append(nodo);
  });
  hueco(caja, 'propias').append(...(paper.paginas || []).map(p =>
    pieza('guia-propia', {enlace: `${direccion(paper, 'paginas')}&s=${p.id}`, texto: `📄 ${p.titulo}`})));
  zona.append(caja);
  return d.tarjetas.map((t, i) => ({num: '', titulo: `${t.signo} ${t.titulo}`, enlace: `#guia-${i + 1}`, hijos: []}));
}

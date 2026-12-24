// encaje: web de blueprints (no investigación): el PDF publicado en el visor de la casa (datos/visor.html, uno para todos).
// Lo usan la vista «PDF», la pestaña «Paper» del panel y, con el PDF de arXiv de una referencia, la pestaña «References».
import {pieza} from './plantilla.js';
import {indiceDe} from './contenido.js';
import {direccion} from './cabecera.js';
import {idioma, t} from './idioma.js';
import {resolver} from './rutas.js';

/** El visor de la casa sobre un PDF (una dirección; la de arXiv se deja leer desde aquí) y, si se da, su página. */
export const direccionVisor = (pdf, pagina, y) => `${resolver('datos/visor.html')}?pdf=${encodeURIComponent(pdf)}${pagina ? `&p=${pagina}` : ''}${y ? `&y=${y}` : ''}${idioma === 'en' ? '' : `&lang=${idioma}`}`;

export const visorDe = (pdf, pagina, titulo = 'The paper', y = 0) => {
  const marco = pieza('visor-paper', {src: direccionVisor(pdf, pagina, y)}).firstElementChild;
  marco.title = t(titulo);
  return marco;
};

/** `sitio`: una página, o {pagina, y} para marcar además la línea (y = fracción de la página). */
export const visorPaper = (paper, sitio) => visorDe(paper.pdf, sitio?.pagina ?? sitio, 'The paper', sitio?.y);

export function pintarPdf(zona, {paper, signos}, {seccion}) {
  const caja = pieza('vista-pdf').firstElementChild;
  caja.append(visorPaper(paper, seccion));
  zona.append(caja);
  return indiceDe(paper, signos, direccion(paper, 'blueprint'));
}

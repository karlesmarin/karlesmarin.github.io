// Pestaña «Paper»: el PDF publicado en el visor de la casa, con sus herramientas (libro o scroll, zoom, búsqueda,
// miniaturas, presentar, imprimir, bajar).
import {visorPaper} from './visor-paper.js';

export const paperEntero = {
  clave: 'paper', titulo: 'The paper',
  hay: paper => Boolean(paper.pdf),
  pintar: ({paper, dato}) => ({nodo: visorPaper(paper, dato)}),
};

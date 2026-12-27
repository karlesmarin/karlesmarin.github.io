// encaje: web de blueprints (no investigación). La portada la escribe excovery.publicaciones (html.portada) y sigue siendo suya; atlas.js es la puerta del Atlas: aquí solo hacen falta el botón y el idioma.
// La puerta de la portada del sitio (data-que="inicio") y de las páginas de artículos (data-que="papers"). La página la carga con abrir.js.
import {ajustar} from './programas/rutas.js';
import {hoja} from './blueprint.js';

export const HOJAS_INICIO = ['colores', 'cabecera', 'forma', 'botones', 'barras', 'leyenda', 'inicio'];

const PROGRAMA = {inicio: 'inicio.js', papers: 'articulos.js'};

export async function montarInicio({que = 'inicio', ...opciones} = {}) {
  ajustar(opciones);
  await Promise.all(HOJAS_INICIO.map(hoja));
  await import(`./programas/${PROGRAMA[que]}`);
}

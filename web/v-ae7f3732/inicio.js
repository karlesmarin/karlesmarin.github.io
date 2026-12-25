// encaje: web de blueprints (no investigación). La portada la escribe excovery.publicaciones (html.portada) y sigue siendo suya; atlas.js es la puerta del Atlas: aquí solo hacen falta el botón y el idioma.
// La puerta de la portada del sitio. La página la carga con abrir.js, data-que="inicio".
import {ajustar} from './programas/rutas.js';
import {hoja} from './blueprint.js';

export const HOJAS_INICIO = ['colores', 'cabecera', 'barras', 'leyenda', 'inicio'];

export async function montarInicio(opciones = {}) {
  ajustar(opciones);
  await Promise.all(HOJAS_INICIO.map(hoja));
  await import('./programas/inicio.js');
}

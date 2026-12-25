// encaje: web de blueprints (no investigación). La página del Atlas y su lógica (buscar, etiquetas, árboles, visita) son de excovery.lemmario (library*.js): no se tocan ni se copian.
// Miré blueprints_web.mapas (el mapa de ramas: se enlaza), excovery.vpd (se cumple) y el sistema de diseño de Excovery (es el de otras páginas; esta sigue las hojas de los blueprints).
// La puerta del Atlas: le pone las hojas de la web y monta programas/atlas.js, que añade los botones y el idioma. La página la carga con abrir.js, data-que="atlas".
import {ajustar} from './programas/rutas.js';
import {hoja} from './blueprint.js';

export const HOJAS_ATLAS = ['colores', 'cabecera', 'barras', 'leyenda', 'botones', 'forma', 'atlas'];

export async function montarAtlas(opciones = {}) {
  ajustar(opciones);
  await Promise.all(HOJAS_ATLAS.map(hoja));
  await import('./programas/atlas.js');
}

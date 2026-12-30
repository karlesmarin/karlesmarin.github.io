// encaje: web de blueprints (no investigación). La puerta del taller de fórmulas, como atlas.js lo es del Atlas: pone las hojas y monta programas/taller.js. Miré blueprints_web.subir y publicar_programa
// (publican este programa con los demás), blueprints_web.mapas y excovery.lemmario (hacen páginas en Python) y excovery.vpd (se cumple): ninguno abre una página en el navegador.
// Los datos no van con el programa: están en la carpeta datos/ de la página que llama (su propio repositorio). abrir.js la llama con data-que="taller".
import {ajustar} from './programas/rutas.js';
import {hoja} from './blueprint.js';

export const HOJAS_TALLER = ['estilo', 'cabecera', 'barras', 'leyenda', 'botones', 'forma', 'globo', 'taller'];

export async function montarTaller(opciones = {}) {
  ajustar(opciones);
  await Promise.all(HOJAS_TALLER.map(hoja));
  await import('./programas/taller.js');
}

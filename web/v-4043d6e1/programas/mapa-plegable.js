import {t} from './idioma.js';
// encaje: web de blueprints (no investigación); reutiliza visor-dibujo.js, no es una herramienta de Excovery.
// El «Map of the results» desplegable de At a glance: se dibuja al abrirlo; una caja lleva a su resultado en la página.
import * as datos from './datos.js';
import {visorDibujo} from './visor-dibujo.js';
import {mapa} from './panel-mapa.js';

export function mapaPlegable(detalle, paper) {
  const donde = detalle.querySelector('[data-hueco=dibujo]');
  let puesto = false;
  detalle.addEventListener('toggle', async () => {
    if (!detalle.open || puesto) return;
    puesto = true;
    try {
      const visor = visorDibujo(await datos.mapa(paper.slug), {alElegir: id => { location.hash = id; },
        nombre: `${paper.slug}-map`, que: mapa.titulo, rueda: false});
      donde.replaceChildren(visor.nodo);
      visor.ajustar();
    } catch (e) {
      puesto = false;
      console.error(e);
      donde.textContent = t('The map could not be loaded. Close and open again to retry.');
    }
  });
}

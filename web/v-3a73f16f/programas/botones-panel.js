import {traducirDatos} from './idioma.js';
import {traer} from './traer.js';
// encaje: web de blueprints (no investigación). Miré el sistema de diseño de Excovery: es para sus páginas, no para esta aplicación.
// Los botones de la barra del panel. Su plantilla, su estilo y sus datos están en vistas/botones-panel.{html,css,json}.
import {cargarPlantillas, pieza} from './plantilla.js';

let datos;

export async function cargarBotones() {
  [datos] = await Promise.all([traer('vistas/botones-panel.json').then(r => r.json().then(traducirDatos)), cargarPlantillas('vistas/botones-panel.html')]);
}

export function boton(clave, alPulsar) {
  if (!datos?.[clave]) throw new Error(`there is no panel button “${clave}”`);
  const b = pieza('panel-boton', {clave, ...datos[clave]}).firstElementChild;
  b.addEventListener('click', alPulsar);
  return b;
}

import {traducir} from './idioma.js';
import {traer} from './traer.js';
// Rellena las piezas de vistas/pantalla.html con datos. Es el único programa que sabe cómo se marca una plantilla.
const moldes = new Map();      // de todos los ficheros de plantillas cargados

export async function cargarPlantillas(url) {
  const r = await traer(url);
  if (!r.ok) throw new Error(`Template not found: ${url}`);
  const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
  for (const molde of doc.querySelectorAll('template')) { traducir(molde.content); moldes.set(molde.id, molde); }
}

const hay = v => Array.isArray(v) ? v.length > 0 : Boolean(v);

/** Una pieza nueva, rellena con los datos `d`. Los datos entran siempre como texto, nunca como HTML. */
export function pieza(nombre, d = {}) {
  const molde = moldes.get(nombre);
  if (!molde) throw new Error(`Unknown template: ${nombre}`);
  const f = document.importNode(molde.content, true);
  f.querySelectorAll('[data-si]').forEach(e => { if (!hay(d[e.dataset.si])) e.remove(); });
  f.querySelectorAll('[data-texto]').forEach(e => { e.textContent = d[e.dataset.texto] ?? ''; });
  f.querySelectorAll('[data-atrib]').forEach(e => {
    for (const par of e.dataset.atrib.split(',')) {
      const [atributo, campo] = par.split(':').map(x => x.trim());
      if (hay(d[campo])) e.setAttribute(atributo, d[campo]);
    }
    e.removeAttribute('data-atrib');
  });
  return f;
}

/** El hueco `nombre` de una pieza, para colgar otras dentro. */
export const hueco = (donde, nombre) => donde.querySelector(`[data-hueco="${nombre}"]`);

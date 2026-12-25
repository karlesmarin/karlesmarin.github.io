import {traducir} from './idioma.js';
import {traer} from './traer.js';
// Rellena las plantillas de vistas/*.html con datos. Es el único programa que sabe cómo se marca una plantilla:
//   data-si="x"          la caja sale solo si hay x     data-texto="x"         pone el texto
//   data-atrib="href:x"  pone un atributo               data-tramos="x"        texto con marcas (negrita, enlace…)
//   data-bloques="x"     párrafos, figuras, tablas…     data-lista="x:molde"   otra plantilla, una por elemento
//   data-barra="zona"    los botones de esa zona        data-hueco="x"         donde un programa cuelga algo
//   data-info="frase"    una ⓘ al final que, al pasar el cursor, dice la frase (en inglés; se traduce como todo)
//   data-info-de="x"     lo mismo, con la frase de los datos
const moldes = new Map();      // de todos los ficheros de plantillas cargados
/** Lo que saben poner otros programas (bloques.js, barra.js); se apuntan aquí al cargarse. */
export const rellenos = {};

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
  f.querySelectorAll('[data-info-de]').forEach(e => { if (hay(d[e.dataset.infoDe])) e.dataset.info = d[e.dataset.infoDe]; });
  // se apunta todo ANTES de colgar nada: así no se vuelve a mirar dentro de lo colgado
  const tareas = [
    ...[...f.querySelectorAll('[data-tramos]')].map(e => () => rellenos.tramos(e, d[e.dataset.tramos] || [])),
    ...[...f.querySelectorAll('[data-bloques]')].map(e => () => e.append(rellenos.bloques(d[e.dataset.bloques] || []))),
    ...[...f.querySelectorAll('[data-lista]')].map(e => () => {
      const [campo, otra] = e.dataset.lista.split(':');
      e.append(...(d[campo] || []).map(x => pieza(otra, x)));
    }),
    ...[...f.querySelectorAll('[data-barra]')].map(e => () => rellenos.barra(e, d)),
    ...[...f.querySelectorAll('[data-info]')].map(e => () => { e.append(pieza('info', {ayuda: e.dataset.info})); e.removeAttribute('data-info'); }),
  ];
  tareas.forEach(hacer => hacer());
  return f;
}

/** El hueco `nombre` de una pieza, para colgar otras dentro. */
export const hueco = (donde, nombre) => donde.querySelector(`[data-hueco="${nombre}"]`);

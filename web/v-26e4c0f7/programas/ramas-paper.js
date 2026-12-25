// encaje: web de blueprints (no investigación): las ramas de UN paper y qué otros papers se cruzan con cada una. Lo usan el panel, Historia e Investigación.
// Miré vista-ramas.js y bloque-cruces.js (el mapa de todos), y en Excovery Lemmario y el sistema de diseño (páginas fijas): ninguno mira desde un paper.
import * as datos from './datos.js';
import {tonoDe} from './bloque-cruces.js';

export const vista = (slug, v) => `${datos.pagina(slug)}?p=${slug}&v=${v}`;
/** La ficha de un cruce, en la historia de su paper. */
export const historia = c => `${vista(c.slug, 'historia')}#hist-rama-${c.n}`;

/** [{n, rama, nombre, texto, tono, enlace, otros: [{slug, titulo, texto, enlace, abiertas: [{titulo}], investigacion}], veces, solo}], en el orden de su historia. */
export async function ramasDe(slug) {
  const d = await datos.ramas(), papers = Object.fromEntries(d.papers.map(p => [p.slug, p]));
  const tono = Object.fromEntries(d.familias.flatMap((f, i) => f.ramas.map(r => [r.id, tonoDe(i)])));
  return d.cruces.filter(c => c.slug === slug).map(c => {
    const otros = d.cruces.filter(x => x.rama === c.rama && x.slug !== slug).map(x => ({...x, titulo: papers[x.slug].titulo, enlace: historia(x),
      abiertas: (papers[x.slug].abiertas || []).map(titulo => ({titulo})), investigacion: vista(x.slug, 'investigacion')}));
    return {...c, tono: tono[c.rama], enlace: historia(c), otros, veces: otros.length ? `+${otros.length}` : '', solo: !otros.length};
  });
}

/** Lo mismo para las vistas que no viven de esto: si el mapa no se puede leer, se quedan sin ello y siguen. */
export const ramasSiHay = slug => ramasDe(slug).catch(e => { console.warn('ramas:', e.message); return []; });

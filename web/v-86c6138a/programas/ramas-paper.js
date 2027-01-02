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

const PUNTOS = 6;
const cita = c => ({puntos: c.puntos.slice(0, PUNTOS).join(' · ') + (c.puntos.length > PUNTOS ? ' …' : '')});
/** Los papers NUESTROS con los que conecta uno: [{titulo, cita: [{puntos}], citado: [{puntos}], nexos: [{nombre, texto}], hayNexos, abiertas, blueprint, investigacion, pagina}].
 *  Primero los que se citan; luego, los que más nexos comparten. */
export async function conexionesDe(slug) {
  const d = await datos.ramas(), papers = Object.fromEntries(d.papers.map(p => [p.slug, p])), sale = {};
  const de = otro => sale[otro] ??= {titulo: (papers[otro] || d.obras[otro]).titulo, cita: [], citado: [], nexos: [], abiertas: (papers[otro]?.abiertas || []).map(titulo => ({titulo})),
    ...(papers[otro] ? {blueprint: vista(otro, 'blueprint'), investigacion: vista(otro, 'investigacion')} : {pagina: d.obras[otro].enlace})};
  for (const c of d.citas || []) {
    if (c.de === slug) de(c.a).cita.push(cita(c));
    if (c.a === slug) de(c.de).citado.push(cita(c));
  }
  const suyas = Object.fromEntries(d.cruces.filter(c => c.slug === slug).map(c => [c.rama, c.nombre]));
  for (const c of d.cruces) if (c.slug !== slug && c.rama in suyas) de(c.slug).nexos.push({nombre: suyas[c.rama], texto: c.texto});
  const peso = x => 100 * (x.cita.length + x.citado.length) + x.nexos.length;
  return Object.values(sale).sort((a, b) => peso(b) - peso(a)).map(x => ({...x, hayNexos: x.nexos.length > 0, hayAbiertas: x.abiertas.length > 0}));
}

/** Las fórmulas de un paper unidas con otras: [{…, uniones: [{…, titulo, enlace}]}]; `enlace`, a la investigación del otro paper si es otro y tiene blueprint. */
async function formulasDe(slug) {
  const suyas = (await datos.formulas())[slug] || [];
  if (!suyas.length) return [];
  const papers = new Map((await datos.ramas()).papers.map(p => [p.slug, p.titulo]));
  return suyas.map(f => ({...f, uniones: f.uniones.map(u => u.slug ? {...u, titulo: papers.get(u.slug), enlace: vista(u.slug, 'investigacion')} : u)}));
}
export const formulasSiHay = slug => formulasDe(slug).catch(e => { console.warn('formulas:', e.message); return []; });

/** Lo mismo para las vistas que no viven de esto: si el mapa no se puede leer, se quedan sin ello y siguen. */
export const ramasSiHay = slug => ramasDe(slug).catch(e => { console.warn('ramas:', e.message); return []; });
export const conexionesSiHay = slug => conexionesDe(slug).catch(e => { console.warn('ramas:', e.message); return []; });

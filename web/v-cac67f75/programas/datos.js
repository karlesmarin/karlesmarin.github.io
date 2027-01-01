import {idioma} from './idioma.js';
import {traducirDatos} from './idioma.js';
import {traer} from './traer.js';
import {ajustes} from './rutas.js';
// Trae los datos. Ningún otro programa sabe dónde están guardados.
async function json(url) {
  const r = await traer(url, {cache: 'no-cache'});        // pregunta si ha cambiado; si no, usa la copia que tiene
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}

const traducidos = new Set();          // los blueprints con datos en el idioma puesto (lista.json)
const bases = new Map();               // paper -> su carpeta de datos, esté en el repositorio que esté (campo «carpeta» de lista.json)
const carpeta = slug => bases.get(slug) ?? `datos/${encodeURIComponent(slug)}/`;
const de = (slug, n) => `${carpeta(slug)}${traducidos.has(slug) ? `${idioma}/` : ''}${n}.json`;
export const lista = () => json('datos/lista.json').then(l => {
  for (const p of l) {
    if (p.idiomas?.includes(idioma)) traducidos.add(p.slug);
    if (p.carpeta) bases.set(p.slug, new URL(p.carpeta, ajustes.datos).href);
  }
  return l;
});
/** La página de un paper: la que tiene junto sus datos (…/blueprints/<paper>/datos/); si no, esta misma. */
export const pagina = slug => bases.get(slug)?.match(/^(.*\/)datos\/$/)?.[1] ?? '';
export const paper = slug => json(de(slug, 'paper'));
/** Un dibujo en el idioma puesto; si ese blueprint no lo tiene traducido, el común. */
async function dibujo(slug, n) {
  if (traducidos.has(slug)) {
    const r = await traer(`${carpeta(slug)}${idioma}/${n}`, {cache: 'no-cache'});
    if (r.ok) return r;
  }
  return traer(`${carpeta(slug)}${n}`, {cache: 'no-cache'});
}

/** Las fichas de los laboratorios: una sola, sin carpeta de idioma. */
export const laboratorios = slug => json(`${carpeta(slug)}labs.json`);
/** Las frases que escribe el Python de los labs, en el idioma puesto; null si no hay (salen en inglés). */
export async function calculos(slug) {
  if (!traducidos.has(slug)) return null;
  const r = await traer(`${carpeta(slug)}${idioma}/calculos.json`, {cache: 'no-cache'});
  return r.ok ? r.json() : null;
}
const guardado = {};                          // los ficheros grandes se piden una vez
const unaVez = url => guardado[url] ??= json(url).catch(e => { delete guardado[url]; throw e; });
export const textos = slug => unaVez(de(slug, 'textos'));
export const completo = slug => unaVez(de(slug, 'completo'));
export const referencias = slug => unaVez(de(slug, 'referencias'));
export const ayuda = () => unaVez(idioma === 'en' ? 'vistas/ayuda.json' : `vistas/textos/ayuda.${idioma}.json`);
export const guia = () => unaVez(idioma === 'en' ? 'vistas/guia.json' : `vistas/textos/guia.${idioma}.json`);
export const referee = slug => unaVez(de(slug, 'referee'));
export const investigacion = slug => unaVez(de(slug, 'investigacion'));
export const historia = slug => unaVez(de(slug, 'historia'));
/** Lean y programas del suplemento de un paper (blueprints_web.verificacion): listas, vacías si no hay. */
export const verificacion = slug => unaVez(de(slug, 'verificacion'));
/** El mapa de ramas de todos los papers: está junto a la lista. */
export const ramas = () => unaVez(`datos/ramas${idioma === 'en' ? '' : `.${idioma}`}.json`);
/** Las fórmulas de cada paper unidas con otras (blueprints_web.cruces_formulas): {slug: [fórmula]}; está junto a la lista. */
export const formulas = () => unaVez(`datos/formulas${idioma === 'en' ? '' : `.${idioma}`}.json`);
/** Las fórmulas principales de cada paper (blueprints_web.formulas_principales): {slug: [{titulo, latex: [fórmula], resultados: [{id}]}]}; junto a la lista. */
export const formulasPrincipales = () => unaVez(`datos/formulas-principales${idioma === 'en' ? '' : `.${idioma}`}.json`);
/** Las mismas uniones como grafo, y lo que las fórmulas tienen en común: {nodos: {id: fórmula}, pasos: [{de, a, tipo, como, medida}], comunes: [{id, clase, nombre, formulas}]}. */
export const redFormulas = () => unaVez(`datos/formulas-red${idioma === 'en' ? '' : `.${idioma}`}.json`);
export const cinco = slug => unaVez(de(slug, 'cinco'));
export const vista = slug => unaVez(de(slug, 'vista'));
export async function grafo(slug) {
  const r = await dibujo(slug, 'grafo.dot');
  if (!r.ok) throw new Error(`${r.status} graph`);
  return r.text();
}

export async function mapa(slug) {
  const r = await dibujo(slug, 'mapa.svg');
  if (!r.ok) throw new Error(`map: ${r.status}`);
  return r.text();
}
export const signos = () => json('vistas/signos.json').then(traducirDatos);
export const paginas = slug => unaVez(de(slug, 'paginas'));

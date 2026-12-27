// encaje: web de blueprints (no investigación). Miré excovery.comparar_versiones (coteja dos .tex) y el Lemmario: ninguno traduce una interfaz en el navegador.
// El ÚNICO programa que sabe qué idioma está puesto. Cada idioma es un fichero vistas/textos/<idioma>.json {frase en inglés: traducción};
// el inglés no necesita fichero. Un idioma nuevo = un fichero nuevo y su nombre en IDIOMAS.
import {ajustes} from './rutas.js';
import {traer} from './traer.js';

export const IDIOMAS = {en: 'English', es: 'Español'};
// Orden: lo pedido en la dirección, lo que la persona eligió antes, el idioma de su navegador; si no, inglés.
const enDireccion = new URLSearchParams(location.search).get('lang');
const navegador = [...(navigator.languages || []), navigator.language].map(x => (x || '').slice(0, 2).toLowerCase()).find(x => x in IDIOMAS);
const pedido = enDireccion || ajustes.idioma || localStorage.getItem('idioma-elegido') || navegador || 'en';
export const idioma = pedido in IDIOMAS ? pedido : 'en';
if (enDireccion in IDIOMAS) localStorage.setItem('idioma-elegido', enDireccion);   // los enlaces internos no llevan ?lang=
document.documentElement.lang = idioma;

async function cargar() {
  if (idioma === 'en') return {};
  const r = await traer(`vistas/textos/${idioma}.json`, {cache: 'no-cache'});
  if (!r.ok) throw new Error(`Language file not found: ${idioma}`);
  return r.json();
}
const frases = await cargar();          // antes que nada: hay programas que escriben textos al cargarse

/** La frase en el idioma puesto; si no está, la original. Conserva los espacios de alrededor. */
export function t(s) {
  const clave = s.replace(/\s+/g, ' ').trim(), otra = frases[clave];
  return otra === undefined ? s : s.replace(/\S(?:[\s\S]*\S)?/, () => otra);
}

/** Suma frases de otra página (el Atlas): las que ya están mandan. */
export const ampliar = otras => { for (const [k, v] of Object.entries(otras)) frases[k] ??= v; };

/** Traduce en el sitio los textos y los rótulos de un árbol (una plantilla recién cargada). */
export function traducir(arbol) {
  const w = document.createTreeWalker(arbol, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeValue = t(n.nodeValue);
  for (const e of arbol.querySelectorAll('[title],[aria-label],[placeholder],[alt],[data-info]'))
    for (const a of ['title', 'aria-label', 'placeholder', 'alt', 'data-info'])
      if (e.hasAttribute(a)) e.setAttribute(a, t(e.getAttribute(a)));
}

const ROTULOS = new Set(['texto', 'plural', 'ayuda', 'sufijo']);
/** Lo mismo para los JSON de la interfaz (signos, botones): solo las claves que se enseñan. */
export function traducirDatos(d) {
  for (const [k, v] of Object.entries(d)) {
    if (typeof v === 'string' && ROTULOS.has(k)) d[k] = t(v);
    else if (v && typeof v === 'object') traducirDatos(v);
  }
  return d;
}

/** Un enlace a otra página de la web que conserva el idioma; lleve ya «?…» y «#…» o no. */
export function conIdioma(enlace) {
  if (!enlace || idioma === 'en') return enlace || '';
  const [direccion, ancla] = enlace.split('#');
  return `${direccion}${direccion.includes('?') ? '&' : '?'}lang=${idioma}${ancla ? `#${ancla}` : ''}`;
}

/** Esta misma página en otro idioma. */
export function enIdioma(otro) {
  const u = new URL(location.href);
  u.searchParams.set('lang', otro);
  return u.href;
}

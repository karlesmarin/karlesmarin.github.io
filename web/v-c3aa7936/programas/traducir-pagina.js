// encaje: web de blueprints (no investigación). Miré idioma.js (sabe el idioma y las frases: se usa) y excovery.publicaciones y lemmario (escriben sus páginas en inglés): ninguno traduce una página ya escrita.
// El idioma de una página que ya viene escrita (el Atlas, la portada del sitio): traduce lo que se lee y pone el botón. Una sola vez para todas.
import {IDIOMAS, idioma, enIdioma, t} from './idioma.js';
import {rellenarBarra} from './barra.js';

const CIFRA = /\d[\d.,]*/g;
export const FUERA = '.expand, .n, .tk, .sys, code, pre, script, style, .cite > p, .tex, [data-vista=lean] ul';

/** Una frase de la página: entera; con sus cifras cambiadas por #; o por partes (signo delante, número de sección, «Theorem 2: título»). */
export function decir(s) {
  const directa = t(s);
  if (directa !== s || !/\p{L}{2}/u.test(s)) return directa;
  const cifras = s.match(CIFRA);
  if (cifras) {
    const molde = s.replace(CIFRA, '#'), otra = t(molde);
    if (otra !== molde) return otra.replace(/#/g, () => cifras.shift());
  }
  for (const corte of [/^(\s*[^\p{L}\p{N}(\\]+)([\s\S]+)$/u, /^([\s\S]+?)(\s*★\s*)$/u, /^(\s*(?:[A-Z]|[\dIVX]+(?:\.\d+)*)\s+)([\s\S]+)$/u, /^([^:]+)(: )([\s\S]+)$/]) {
    const m = s.match(corte);
    if (!m) continue;
    const partes = m.slice(1), nuevas = partes.map(p => p.trim() ? decir(p) : p);
    if (nuevas.some((p, i) => p !== partes[i])) return nuevas.join('');
  }
  return s;
}

export const ROTULOS = ['title', 'aria-label', 'placeholder', 'alt'];
export function rotular(e) {
  for (const a of ROTULOS) {
    const v = e.getAttribute(a), otra = v && decir(v);
    if (v && otra !== v) e.setAttribute(a, otra);
  }
}
function cambiar(n) {
  const otra = decir(n.nodeValue);
  if (otra !== n.nodeValue) n.nodeValue = otra;
}
/** Traduce en su sitio lo que se lee en un trozo de página, menos código y lo que está FUERA. */
export function traducirPagina(raiz) {
  if (raiz.nodeType === Node.TEXT_NODE) { if (!raiz.parentElement?.closest(FUERA)) cambiar(raiz); return; }
  if (raiz.nodeType !== Node.ELEMENT_NODE || raiz.closest(FUERA)) return;
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
    n => n.nodeType === Node.ELEMENT_NODE && n.matches(FUERA) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
  rotular(raiz);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeType === Node.TEXT_NODE) cambiar(n); else rotular(n);
}

/** La barra con el botón del otro idioma (y los que su zona de botones.json diga). */
export function barraIdioma(zona, datos = {}) {
  const barra = Object.assign(document.createElement('nav'), {className: 'menor'});
  barra.dataset.barra = zona;
  return rellenarBarra(barra, {...datos, idiomas: Object.entries(IDIOMAS).filter(([clave]) => clave !== idioma).map(([clave, texto]) => ({texto, enlace: enIdioma(clave)}))});
}

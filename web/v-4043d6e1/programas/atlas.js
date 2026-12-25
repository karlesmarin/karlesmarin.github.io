// encaje: web de blueprints (no investigación). Miré excovery.lemmario (library_panel.js, library_home.js: la lógica del Atlas, que sigue mandando), barra.js e idioma.js (se usan),
// blueprints_web.mapas (el mapa de ramas: se enlaza), excovery.vpd (se cumple) y el sistema de diseño (otras páginas): ninguno viste una página ya escrita.
// Viste el Atlas, que ya viene escrito: da a cada pieza la clase de la casa, añade «Ramas» y el idioma, y traduce lo que se lee.
// No cambia nada de lo que el Atlas hace: solo añade clases, textos y palabras de búsqueda. Forma: vistas/atlas.css.
import {IDIOMAS, idioma, enIdioma, conIdioma, ampliar, t} from './idioma.js';
import {ajustes} from './rutas.js';
import {traer} from './traer.js';
import {cargarBarras, rellenarBarra} from './barra.js';
import {cargarPlantillas, pieza} from './plantilla.js';
import {ponerEsfera} from './atlas-esfera.js';
import {ponerPestana} from './atlas-pestana.js';

// pieza del Atlas → clase de la casa
const CLASES = {
  'body > header': 'cabecera', '#toggle': 'menu', 'header .titulo': 'marca', '.lm-libhelp, .vertabs, .ambitos': 'menor',
  '.lm-libhelp a, .vertabs button, .ambitos button': 'boton', '.enl a, .plegar button': 'boton-casa', '.campo-main, .campo a.msc, .dato': 'etiqueta-casa',
};
const vestir = raiz => { for (const [s, clase] of Object.entries(CLASES)) for (const e of raiz.querySelectorAll(s)) e.classList.add(clase); };

/** El botón elegido: el Atlas lo marca con la clase «on»; la forma de la casa, con aria-current. */
function marcar(raiz) {
  for (const b of raiz.querySelectorAll('button.boton')) {
    if (b.classList.contains('on')) b.setAttribute('aria-current', 'true');
    else b.removeAttribute('aria-current');
  }
}

/** Las reglas propias del Atlas pasan a una capa: mandan las hojas de la web, sin repetir ni forzar ninguna. */
function rebajar() {
  for (const s of document.querySelectorAll('head > style')) if (!s.textContent.startsWith('@layer')) s.textContent = `@layer propia {${s.textContent}}`;
}

// ---------- idioma ----------
const CIFRA = /\d[\d.,]*/g, FUERA = '.expand, .n, .tk, .sys, code, script, style, [data-vista=lean] ul';

/** Una frase del Atlas: entera; con sus cifras cambiadas por #; o por partes (signo delante, número de sección, «Theorem 2: título»). */
function decir(s) {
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

const ROTULOS = ['title', 'aria-label', 'placeholder'];
function rotular(e) {
  for (const a of ROTULOS) {
    const v = e.getAttribute(a), otra = v && decir(v);
    if (v && otra !== v) e.setAttribute(a, otra);
  }
}
function cambiar(n) {
  const otra = decir(n.nodeValue);
  if (otra !== n.nodeValue) n.nodeValue = otra;
}
function traducirAtlas(raiz) {
  if (raiz.nodeType === Node.TEXT_NODE) { if (!raiz.parentElement?.closest(FUERA)) cambiar(raiz); return; }
  if (raiz.nodeType !== Node.ELEMENT_NODE || raiz.closest(FUERA)) return;
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
    n => n.nodeType === Node.ELEMENT_NODE && n.matches(FUERA) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
  rotular(raiz);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeType === Node.TEXT_NODE) cambiar(n); else rotular(n);
}

/** El buscador del Atlas mira data-buscar, escrito en inglés: se le suma lo que ahora se lee, y así encuentra en los dos idiomas. */
function buscarEnLosDos() {
  for (const e of document.querySelectorAll('[data-buscar]')) {
    if (e.closest(FUERA)) continue;
    const visto = e.matches('.tesela') ? e.title : e.matches('.ficha') ? [...e.querySelectorAll(':scope > h2, :scope > p')].map(x => x.textContent).join(' ') : e.textContent;
    e.dataset.buscar += ` ${visto.replace(/\s+/g, ' ').trim().toLowerCase()}`;
  }
}

/** Lo que el Atlas escribe después (la lista de etiquetas, los recuentos, la visita): se marca y se traduce al salir. */
function vigilar() {
  new MutationObserver(cambios => {
    for (const c of cambios) {
      if (c.attributeName === 'class') { if (c.target.matches('button.boton')) marcar(c.target.parentElement); }
      else if (idioma === 'en') continue;
      else if (c.type === 'attributes') rotular(c.target);
      else if (c.type === 'characterData') traducirAtlas(c.target);
      else c.addedNodes.forEach(traducirAtlas);
    }
  }).observe(document.body, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', ...ROTULOS]});
}

async function empezar() {
  await cargarBarras();
  if (idioma !== 'en') {
    const r = await traer(`datos/atlas.${idioma}.json`);
    if (r.ok) ampliar(await r.json());
  }
  rebajar();
  vestir(document);
  marcar(document);
  const barra = Object.assign(document.createElement('nav'), {className: 'menor'});
  barra.dataset.barra = 'cabecera-atlas';
  rellenarBarra(barra, {
    ramas: conIdioma(new URL('../?v=ramas', ajustes.datos).href),
    idiomas: Object.entries(IDIOMAS).filter(([clave]) => clave !== idioma).map(([clave, texto]) => ({texto, enlace: enIdioma(clave)})),
  });
  document.getElementById('opts').before(barra);
  if (idioma !== 'en') { traducirAtlas(document.body); document.title = decir(document.title); buscarEnLosDos(); }
  vigilar();
  await cargarPlantillas('vistas/atlas.html');
  document.querySelector('.marca').before(pieza('atlas-diamante'));
  const titulo = document.querySelector('.portada h1');
  titulo.textContent = titulo.textContent.replace(/^[^\p{L}]+/u, '');        // el cuaderno, en el sitio del signo
  titulo.prepend(pieza('atlas-cuaderno'));
  document.head.append(Object.assign(document.createElement('script'), {src: '/papers/assets/papers.js'}));      // el programa que ya mueve el diamante: uno solo para las dos páginas
  document.querySelector('.portada').append(document.querySelector('.datos'));      // las cifras de la biblioteca, al pie de la portada
  ponerPestana(document.querySelector('.portada'), document.getElementById('home'));
  await ponerEsfera(document.querySelector('.portada'));
}

await empezar();

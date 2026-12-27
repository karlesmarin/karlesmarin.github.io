// encaje: web de blueprints (no investigación). Miré excovery.lemmario (library_panel.js, library_home.js: la lógica del Atlas, que sigue mandando), barra.js e idioma.js (se usan),
// blueprints_web.mapas (el mapa de ramas: se enlaza), excovery.vpd (se cumple) y el sistema de diseño (otras páginas): ninguno viste una página ya escrita.
// Viste el Atlas, que ya viene escrito: da a cada pieza la clase de la casa, añade «Ramas» y el idioma, y traduce lo que se lee.
// No cambia nada de lo que el Atlas hace: solo añade clases, textos y palabras de búsqueda. Forma: vistas/atlas.css.
import {idioma, conIdioma, ampliar} from './idioma.js';
import {ajustes} from './rutas.js';
import {traer} from './traer.js';
import {cargarBarras} from './barra.js';
import {FUERA, ROTULOS, decir, rotular, traducirPagina, barraIdioma} from './traducir-pagina.js';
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
      else if (c.type === 'characterData') traducirPagina(c.target);
      else c.addedNodes.forEach(traducirPagina);
    }
  }).observe(document.body, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', ...ROTULOS]});
}

/** Un artículo se abre en su página. El Atlas lo cargaba antes en su marco y de ahí saltaba: se veían dos pantallas. Lo demás (Lean, la capa reutilizable) sigue en el marco. */
function abrirDirecto() {
  const raiz = new URL('.', location.href);
  document.addEventListener('click', ev => {
    const a = ev.target.closest('a[target=panel]');
    if (!a || ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
    const slug = a.href.startsWith(raiz.href) && a.href.slice(raiz.href.length).split('/')[0];
    if (!slug || !Object.hasOwn(window.lmPortada ?? {}, slug)) return;
    ev.preventDefault();
    ev.stopPropagation();
    location.assign(a.href);
  }, true);
}

async function empezar() {
  abrirDirecto();
  await cargarBarras();
  if (idioma !== 'en') {
    const r = await traer(`datos/atlas.${idioma}.json`, {cache: 'no-cache'});
    if (r.ok) ampliar(await r.json());
  }
  rebajar();
  vestir(document);
  marcar(document);
  const barra = barraIdioma('cabecera-atlas', {ramas: conIdioma(new URL('../?v=ramas', ajustes.datos).href)});
  document.getElementById('opts').before(barra);
  if (idioma !== 'en') { traducirPagina(document.body); document.title = decir(document.title); buscarEnLosDos(); }
  vigilar();
  await cargarPlantillas('vistas/atlas.html');
  document.querySelector('.marca').before(pieza('atlas-diamante'));
  const titulo = document.querySelector('.portada h1');
  titulo.textContent = titulo.textContent.replace(/^[^\p{L}]+/u, '');        // el cuaderno va en el sitio del signo
  titulo.parentElement.append(pieza('atlas-libro'));
  document.head.append(Object.assign(document.createElement('script'), {src: '/papers/assets/papers.js'}));      // el programa que ya mueve el diamante: uno solo para las dos páginas
  document.querySelector('.portada').append(document.querySelector('.datos'));      // las cifras de la biblioteca, al pie de la portada
  ponerPestana(document.querySelector('.portada'), document.getElementById('home'));
  await ponerEsfera(document.querySelector('.portada'));
}

await empezar();

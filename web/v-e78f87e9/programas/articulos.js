// encaje: web de blueprints (no investigación). Miré inicio.js y atlas.js (la misma tarea en otras páginas: se comparte traducir-pagina.js), papers.js y tex.js de excovery.publicaciones (escribe estas páginas, con
// sus filtros y fórmulas: se les avisa, no se copian). Nadie ponía el título y el resumen de cada artículo en otro idioma.
// La lista de artículos (papers/) y la página de cada uno, ya escritas en inglés: les pone el botón de idioma y las traduce con datos/papers.<idioma>.json. Forma: vistas/inicio.css.
import {IDIOMAS, idioma, ampliar} from './idioma.js';
import {traer} from './traer.js';
import {cargarBarras} from './barra.js';
import {decir, traducirPagina, barraIdioma} from './traducir-pagina.js';

const slugDe = direccion => new URL(direccion, location.href).pathname.replace(/index\.html$/, '').split('/').filter(Boolean).pop();

/** El resumen de un artículo, párrafo a párrafo; null: ese no tiene traducción (blueprints_web.articulos_es) y se queda en inglés. */
function resumen(caja, parrafos = []) {
  const suyos = [...caja?.querySelectorAll('p, li') ?? []].filter(x => !x.querySelector('p') && x.textContent.trim());
  if (suyos.length === parrafos.length) suyos.forEach((x, i) => parrafos[i] && x.replaceChildren(...new DOMParser().parseFromString(parrafos[i], 'text/html').body.childNodes));
}

/** Donde el artículo tiene PDF en este idioma, «PDF» y «Leer» abren ese, y el botón de su idioma pasa a ser el del inglés. */
function pdfPropio(caja) {
  const suyo = caja.querySelector(`a[href$="leer/${idioma}/"]`);
  if (!suyo) return;
  const propio = suyo.getAttribute('href'), ingles = propio.replace(/[^/]+\/$/, ''), [signo, texto] = suyo.childNodes;
  for (const a of caja.querySelectorAll('a.pill-pdf')) {
    if (a.getAttribute('href') !== ingles) continue;
    a.setAttribute('href', propio);
    a.title = decir('PDF in Spanish');
    a.lastChild.nodeValue = a.lastChild.nodeValue.replace(/ \([^)]*\)$/, '');      // el tamaño era el del otro fichero
  }
  suyo.setAttribute('href', ingles);
  suyo.title = decir('PDF in English');
  signo.textContent = '🇬🇧';
  texto.nodeValue = IDIOMAS.en;
}

await cargarBarras();
if (idioma !== 'en') {
  const [r, portada] = await Promise.all(['papers', 'inicio'].map(x => traer(`datos/${x}.${idioma}.json`)));      // la presentación es la de la portada
  if (r.ok) {
    const {frases, articulos} = await r.json();
    ampliar(frases);
    if (portada.ok) ampliar(await portada.json());
    ampliar(Object.fromEntries(Object.values(articulos).map(x => [x.en, x.titulo])));
    traducirPagina(document.body);
    document.title = decir(document.title);
    for (const x of document.querySelectorAll('.authors')) x.textContent = x.textContent.replace(/ and /, ` ${decir('and')} `);
    for (const ficha of document.querySelectorAll('.card')) {
      const x = articulos[slugDe(ficha.querySelector('.card-title a').href)];
      pdfPropio(ficha);
      if (!x) continue;
      const breve = ficha.querySelector('.teaser');
      if (breve && x.teaser) breve.textContent = x.teaser;
      resumen(ficha.querySelector('.more-abstract'), x.parrafos);
    }
    if (document.body.matches('.paper-page')) {
      pdfPropio(document.body);
      resumen(document.querySelector('#abstract'), articulos[slugDe(location.href)]?.parrafos);
    }
    // lo que los filtros escriben después: el recuento y «Desplegar todo»
    const filtros = document.querySelector('.tools');
    if (filtros) new MutationObserver(cambios => cambios.forEach(c => c.addedNodes.forEach(traducirPagina))).observe(filtros, {subtree: true, childList: true});
    document.dispatchEvent(new CustomEvent('papers-idioma'));       // papers.js vuelve a leer lo que se busca; tex.js, las fórmulas
  }
}
document.querySelector('.hero, .band').append(barraIdioma('inicio'));

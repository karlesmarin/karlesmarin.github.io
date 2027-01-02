import {t} from './idioma.js';
// Los enlaces a ficheros (Lean, Isabelle, programas y sus salidas) se leen en una ventana flotante, sin salir del blueprint.
// Todo pasa por el mismo visor: de las páginas de código de la casa se saca el fichero; de GitHub se descarga.
import {pieza, hueco} from './plantilla.js';
import {visorFichero} from './visor-fichero.js';
import {laboratorio, ponerLab} from './ventana-lab.js';
import {direccionVisor} from './visor-paper.js';
import {urlPdf, legible} from './fuente-pdf.js';

const PAGINA = /^https:\/\/karlesmarin\.github\.io\/.*\/(lean|codigo)\/.+\.html(#.*)?$/;
const TEXTO = /\.(lean|thy|ml|py|sage|gp|c|cpp|jl|txt|log|csv|json|toml|md|sh)$/i;
const BLOB = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/;
// arXiv deja enmarcar su PDF (no su página «abs»): un enlace a cualquiera de los dos se lee aquí, en el PDF
const ARXIV = /^https:\/\/arxiv\.org\/(?:abs|pdf)\/([a-z-]+(?:\.[A-Z]{2})?\/\d{7}|\d{4}\.\d{4,5})(v\d+)?(?:\.pdf)?(?:[?#].*)?$/i;
// Zenodo: su DOI o su página de registro; su PDF se lee aquí si el registro lo tiene, y si no el enlace se abre como siempre
const ZENODO = /^https:\/\/(?:doi\.org\/10\.5281\/zenodo\.|zenodo\.org\/records?\/)(\d+)(?:[/?#].*)?$/i;
const enMarco = que => que.tipo === 'lab' || que.tipo === 'pdf';

/** Qué hacer con un enlace: {tipo: 'pagina' | 'texto' | 'lab' | 'pdf', ...} o null si no se abre en la ventana.
 *  Los PDF se leen SIEMPRE en el visor de la casa; el de Zenodo trae `zenodo` y se resuelve al abrirlo (hay que preguntar a su API). */
export function lectura(href) {
  const lab = laboratorio(href);
  if (lab) return lab;
  const ax = ARXIV.exec(href);
  if (ax && !legible(ax[1])) return null;                                               // retirada: su página, en el navegador
  if (ax) return {tipo: 'pdf', sitio: 'arXiv ↗', nombre: `arXiv ${ax[1]}${ax[2] || ''}`, src: direccionVisor(`https://arxiv.org/pdf/${ax[1]}${ax[2] || ''}`)};
  const z = ZENODO.exec(href);
  if (z) return {tipo: 'pdf', sitio: 'Zenodo ↗', nombre: `Zenodo ${z[1]}`, zenodo: z[1]};
  if (PAGINA.test(href)) {
    return {tipo: 'pagina', sitio: 'Atlas ↗', src: href.split('#')[0]};
  }
  const u = new URL(href);
  if (u.origin === location.origin && u.pathname.endsWith('/datos/visor.html')) {       // «Window» del panel: el mismo sitio, en grande
    return {tipo: 'pdf', sitio: t('New tab ↗'), nombre: u.searchParams.get('t') || 'PDF', src: href};
  }
  // un PDF suelto que se deja leer desde aquí (nuestro sitio o GitHub): al visor de la casa. El de una editorial no se puede leer así.
  if (/\.pdf$/i.test(u.pathname)) {
    const blob = BLOB.exec(u.origin + u.pathname);
    const pdf = blob ? `https://raw.githubusercontent.com/${blob[1]}/${blob[2]}/${blob[3]}` : /^(karlesmarin\.github\.io|raw\.githubusercontent\.com)$/.test(u.hostname) ? u.origin + u.pathname : null;
    return pdf && {tipo: 'pdf', sitio: t('Open ↗'), nombre: decodeURIComponent(u.pathname.split('/').pop()), src: direccionVisor(pdf)};
  }
  if (!TEXTO.test(u.pathname)) return null;
  const g = BLOB.exec(u.origin + u.pathname);
  if (g) return {tipo: 'texto', sitio: 'GitHub ↗', src: `https://raw.githubusercontent.com/${g[1]}/${g[2]}/${g[3]}`};
  if (u.hostname === 'karlesmarin.github.io') return {tipo: 'texto', sitio: t('Open ↗'), src: u.origin + u.pathname};
  return null;
}

/** Una página de código de la casa -> {texto, ruta, github}: cada línea es un <span id="Ln"> (con su número delante o no). */
function dePagina(html, src) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const lineas = [...doc.querySelectorAll('pre [id^="L"]')].map(s => {
    s.querySelector(':scope > a[aria-label]')?.remove();
    return s.textContent.replace(/\n$/, '').replace(/^ $/, '');
  });
  if (!lineas.length) throw new Error('no code in page');
  const ext = src.includes('/lean/Isabelle/') ? '.thy' : src.includes('/lean/Agda/') ? '.agda' : '.lean';
  return {texto: lineas.join('\n') + '\n', ruta: new URL(src).pathname.replace(/\.html$/, ext), github: doc.querySelector('#gh a')?.href};
}

async function cargar(que, href, donde, github) {
  try {
    const r = await fetch(que.src);
    if (!r.ok) throw new Error(`${r.status}`);
    const cuerpo = await r.text();
    const f = que.tipo === 'pagina' ? dePagina(cuerpo, que.src) : {texto: cuerpo, ruta: new URL(que.src).pathname};
    if (f.github) Object.assign(github, {href: f.github, hidden: false});
    const m = /#L(\d+)(?:-L(\d+))?$/.exec(href);
    const visor = await visorFichero(f.texto, f.ruta, m && [+m[1], +(m[2] || m[1])]);
    donde.append(visor.nodo);
    visor.irAMarca();
  } catch (e) {
    console.warn(que.src, e);
    donde.append(pieza('sin-fichero', {enlace: href}));
  }
}

/** Se pone una vez. Atrás del navegador y Esc cierran la ventana y dejan al lector donde estaba. */
export function montarVentana() {
  let partes = [], vuelve = null;
  const quitar = () => {
    partes.forEach(e => e.remove());
    partes = [];
    vuelve?.focus({preventScroll: true});
  };
  const cerrar = () => {
    partes[1]?.querySelector('iframe')?.remove();    // antes de «atrás»: lo que se navegó dentro del marco se va con él
    return history.state?.ventana ? history.back() : quitar();
  };

  function abrir(a, que) {
    partes.forEach(e => e.remove());
    if (!history.state?.ventana) history.pushState({ventana: true}, '');
    vuelve = a;
    const nombre = que.tipo === 'texto' ? decodeURIComponent(que.src.split('/').pop()) : que.tipo === 'pdf' ? que.nombre : a.textContent.trim();
    const v = pieza('ventana', {nombre, sitio: que.sitio, enlace: que.tipo === 'lab' ? que.src : a.href});
    partes = [...v.children];
    partes[0].addEventListener('click', cerrar);
    partes[1].querySelector('[data-accion=cerrar-ventana]').addEventListener('click', cerrar);
    // se va a leer en otra pestaña: aquí no queda la ventana abierta detrás (cuando el navegador ya ha abierto la otra)
    for (const f of partes[1].querySelectorAll('.fuera a')) f.addEventListener('click', () => setTimeout(cerrar, 0));
    const donde = hueco(v, 'fichero');
    if (enMarco(que)) partes[1].classList.add('lab');
    else cargar(que, a.href, donde, v.querySelector('.github'));
    document.body.append(v);
    if (enMarco(que)) ponerLab(donde, que.src, cerrar);           // con el marco ya en la página
    partes[1].querySelector('[data-accion=cerrar-ventana]').focus();
  }

  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!(a instanceof HTMLAnchorElement) || a.closest('.ventana') || a.hasAttribute('download') || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    const que = lectura(a.href);
    if (!que) return;
    e.preventDefault();
    e.stopPropagation();
    if (!que.zenodo) return abrir(a, que);
    urlPdf({zenodo: que.zenodo}).then(pdf => pdf ? abrir(a, {...que, src: direccionVisor(pdf)}) : open(a.href, '_blank', 'noopener'));      // sin PDF: la página de Zenodo, como antes
  }, true);
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !partes.length) return;
    e.stopPropagation();                       // Esc cierra solo la ventana, no también el panel
    cerrar();
  }, true);
  addEventListener('popstate', e => {
    if (!partes.length) return;
    e.stopImmediatePropagation();              // era el «atrás» de la ventana: la vista no cambia ni se mueve
    quitar();
  });
}

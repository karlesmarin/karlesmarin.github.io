import {t} from './idioma.js';
// encaje: web de blueprints (no investigación): el comportamiento de la pestaña de referencias del panel; no es una herramienta de Excovery.
// Miré flotante_suelto (LaTeX), sitecheck (revisa páginas publicadas) y el revisor de borradores .md: ninguno es la interfaz de esta web.
// Pestaña «References»: la bibliografía del paper, con cada entrada a mano. Una cita del texto («[2]») abre aquí su entrada; si la cita
// lleva su punto exacto («[4, Proposition 5.9]»), la entrada abre la obra (arXiv o Zenodo) en el visor de la casa, en la página del punto.
// El visor se cierra con su botón o con Esc y deja al lector EXACTAMENTE donde estaba en el texto: se consulta y se sigue con la cita siguiente.
import {pieza, hueco} from './plantilla.js';
import {pintar} from './bloques.js';
import {visorDe, direccionVisor} from './visor-paper.js';
import {urlPdf} from './fuente-pdf.js';
import * as datos from './datos.js';

const verPdf = r => r.arxiv ? {enlace: `https://arxiv.org/pdf/${r.arxiv}`, signo: '📄', texto: 'arXiv PDF', ayuda: 'Read the PDF here, in a window'}
  : {enlace: `https://doi.org/10.5281/zenodo.${r.zenodo}`, signo: '📄', texto: 'Zenodo PDF', ayuda: 'Read the PDF here, in a window'};
const doi = href => ({enlace: href, signo: '🔗', texto: 'DOI ↗', ayuda: t('Open the publisher page in a new tab')});
const enNavegador = href => ({enlace: href, signo: '🔗', texto: t('Open in browser ↗'), ayuda: t('This work cannot be read here: open its page in a new tab')});
const punto = p =>({texto: p.pagina ? `${p.loc} · p. ${p.pagina}` : p.loc, pagina: p.pagina,
                     ayuda: p.pagina ? `Open the cited work at page ${p.pagina}, where it says “${p.loc}”` : `Open the cited work (page of “${p.loc}” not located)`});

/** El lector vuelve a ver la cita donde estaba: el primer contenedor con scroll se mueve lo que la cita se haya movido. */
function volverA(cita, arriba) {
  if (!cita?.isConnected || arriba === undefined) return;
  let e = cita.parentElement;
  while (e && !(e.scrollHeight > e.clientHeight && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement;
  (e || document.scrollingElement).scrollTop += cita.getBoundingClientRect().top - arriba;
}

/** Abre la obra de la entrada en la página del punto, dentro de la propia entrada, con su botón de cerrar. */
async function abrirPunto(f, r, p, boton, origen) {
  const sitio = hueco(f, 'visor');
  f.querySelectorAll('.ref-punto').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
  const pdf = await urlPdf(r);
  if (!pdf) { sitio.replaceChildren(pieza('panel-ref-boton', enNavegador(`https://doi.org/10.5281/zenodo.${r.zenodo}`))); return; }      // sin PDF: el enlace general
  const titulo = `${r.num} · ${p.loc}${p.pagina ? ` · p. ${p.pagina}` : ''}`;
  const barra = pieza('panel-ref-visor-barra', {titulo, enlace: `${direccionVisor(pdf, p.pagina, p.y)}&t=${encodeURIComponent(titulo)}`}).firstElementChild;
  const cerrar = () => {
    sitio.replaceChildren();
    f.querySelectorAll('.ref-punto').forEach(b => b.setAttribute('aria-pressed', 'false'));
    removeEventListener('keydown', alEsc, true);
    volverA(origen?.cita, origen?.arriba);
    origen?.cita?.focus?.({preventScroll: true});
  };
  const alEsc = e => { if (e.key === 'Escape' && sitio.isConnected && !document.querySelector('.ventana')) { e.stopPropagation(); cerrar(); } };   // Esc cierra el visor, no el panel
  barra.querySelector('button').addEventListener('click', cerrar);
  addEventListener('keydown', alEsc, true);
  sitio.replaceChildren(barra, visorDe(pdf, p.pagina, titulo, p.y));
  sitio.scrollIntoView({block: 'nearest'});
}

function entrada(r, origen) {
  const f = pieza('panel-ref', {id: r.id, num: r.num}).firstElementChild;
  hueco(f, 'texto').append(pintar(r.bloques));
  const mandos = hueco(f, 'mandos'), hay = r.enlaces.find(e => /doi\.org\//.test(e.href) && !/zenodo\./i.test(e.href));
  if (r.arxiv || r.zenodo) mandos.append(pieza('panel-ref-boton', verPdf(r)));
  if (hay) mandos.append(pieza('panel-ref-boton', doi(hay.href)));
  else if (!r.arxiv && !r.zenodo && r.enlaces[0]) mandos.append(pieza('panel-ref-boton', enNavegador(r.enlaces[0].href)));      // lo que no se abre aquí, en el navegador
  if (r.arxiv || r.zenodo) for (const p of r.puntos || []) {       // sin PDF que abrir, el punto ya está escrito en el texto del paper
    const b = pieza('panel-ref-punto', punto(p)).firstElementChild;
    b.dataset.loc = p.loc;
    b.addEventListener('click', () => abrirPunto(f, r, p, b, origen));
    hueco(f, 'puntos').append(b);
  }
  return f;
}

export const refs = {
  clave: 'refs', titulo: 'References',
  hay: paper => (paper.referencias || []).length > 0,
  /** `dato`: la clave de la entrada, o {id, punto, cita, arriba} si la cita del texto lleva su punto exacto (y dónde está en pantalla). */
  async pintar({paper, dato}) {
    const nodo = pieza('panel-refs').firstElementChild, {id, punto: loc, cita, arriba} = typeof dato === 'object' ? dato : {id: dato};
    nodo.append(...(await datos.referencias(paper.slug)).map(r => entrada(r, {cita, arriba})));
    return {nodo, alPoner() {                                   // la que se pidió, a la vista y marcada; con su punto, ya abierta
      const una = id && [...nodo.children].find(e => e.dataset.ref === id);
      una?.classList.add('elegida');
      const boton = loc && [...(una?.querySelectorAll('.ref-punto') || [])].find(b => b.dataset.loc === loc);
      volverA(cita, arriba);                                    // abrir el panel estrecha el texto y lo recoloca: la cita sigue donde se pulsó
      if (boton) boton.click(); else una?.scrollIntoView({block: 'center'});
    }};
  },
};

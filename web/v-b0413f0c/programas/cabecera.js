import {IDIOMAS, enIdioma, conIdioma, idioma} from './idioma.js';
// La barra de botones (los que tiene ESTE paper), el selector de paper y el botón del índice.
import {pieza, hueco} from './plantilla.js';
import {pagina} from './datos.js';
import {delPrograma} from './rutas.js';

export const direccion = (paper, vista) => `?p=${paper.slug}` + (vista === 'blueprint' ? '' : `&v=${vista}`);

const VISTAS = ['completo', 'pantallas', 'mapa', 'pdf', 'grafo', 'referee', 'investigacion', 'historia'];

/** Los datos de la cabecera de ESTE paper: la dirección de cada vista que tiene. La que falta no lleva botón. */
export function pintarCabecera(pantalla, paper, lista) {
  const lab = paper.laboratorio;
  hueco(pantalla, 'cabecera').append(pieza('cabecera', {
    blueprint: direccion(paper, 'blueprint'), guia: direccion(paper, 'guia'), ramas: lista.length > 1 && direccion(paper, 'ramas'),
    ...Object.fromEntries(VISTAS.filter(v => paper.vistas.includes(v)).map(v => [v, direccion(paper, v)])),
    laboratorio: lab?.startsWith('lab.html') ? conIdioma(delPrograma(lab)) : lab,
    idiomas: Object.entries(IDIOMAS).filter(([clave]) => clave !== idioma).map(([clave, texto]) => ({texto, enlace: enIdioma(clave)})),
  }));
  const menor = pantalla.querySelector('.menor');
  // la vista cambia sin recargar: el enlace se pone al pulsar, con la dirección de ese momento
  for (const a of menor.querySelectorAll('a[data-vista=idioma]')) {
    const otro = new URL(a.href, location.href).searchParams.get('lang');
    for (const e of ['pointerdown', 'click']) a.addEventListener(e, () => { a.href = enIdioma(otro); });
  }
  const papers = hueco(pantalla, 'papers');
  for (const p of lista) papers.add(new Option(`${p.slug} (${p.resultados})`, p.slug, false, p.slug === paper.slug));
  papers.addEventListener('change', () => { location.href = pagina(papers.value) || `?p=${papers.value}`; });
}

export function marcarVista(raiz, vista) {
  for (const b of raiz.querySelectorAll('.boton[data-vista]')) {
    if (b.dataset.vista === vista) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  }
}

export function botonIndice(raiz) {
  const boton = raiz.querySelector('.menu'), estrecha = matchMedia('(max-width: 760px)');
  const poner = abierto => {
    raiz.classList.toggle('sin-indice', !abierto);
    boton.setAttribute('aria-expanded', String(abierto));
  };
  poner(!estrecha.matches);
  boton.addEventListener('click', () => poner(raiz.classList.contains('sin-indice')));
  raiz.querySelector('.indice').addEventListener('click', e => { if (estrecha.matches && e.target.closest('a')) poner(false); });
}

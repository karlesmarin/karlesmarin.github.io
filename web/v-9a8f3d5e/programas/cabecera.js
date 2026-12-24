import {IDIOMAS, enIdioma, conIdioma, idioma, t} from './idioma.js';
// La barra de botones (los que tiene ESTE paper), el selector de paper y el botón del índice.
import {pieza, hueco} from './plantilla.js';

export const direccion = (paper, vista) => `?p=${paper.slug}` + (vista === 'blueprint' ? '' : `&v=${vista}`);

export function pintarCabecera(pantalla, paper, lista, signos) {
  const barra = hueco(pantalla, 'barra'), menor = hueco(pantalla, 'menor');
  const boton = (b, clave) => pieza('boton', {...b, clave, enlace: b.enlace || direccion(paper, clave)});
  for (const b of signos.menor) menor.append(boton(b, b.vista));
  for (const b of signos.barra) {
    if (b.clave === 'laboratorio') {
      if (paper.laboratorio) barra.append(pieza('boton', {...b, ...(paper.laboratorio.startsWith('lab.html') ? {enlace: conIdioma(paper.laboratorio), destino: '_self'} : {enlace: paper.laboratorio, destino: '_blank'}), ayuda: t('Open the lab')}));
    } else if (b.enlace || b.clave === 'blueprint' || paper.vistas.includes(b.clave)) barra.append(boton(b, b.clave));
  }
  for (const [clave, texto] of Object.entries(IDIOMAS))
    if (clave !== idioma) menor.append(pieza('boton', {signo: '🌐', texto, clave: 'idioma', enlace: enIdioma(clave)}));
  // la vista cambia sin recargar: el enlace se pone al pulsar, con la dirección de ese momento
  for (const a of menor.querySelectorAll('a[data-vista=idioma]')) {
    const otro = new URL(a.href, location.href).searchParams.get('lang');
    for (const e of ['pointerdown', 'click']) a.addEventListener(e, () => { a.href = enIdioma(otro); });
  }
  const papers = hueco(pantalla, 'papers');
  for (const p of lista) papers.add(new Option(`${p.slug} (${p.resultados})`, p.slug, false, p.slug === paper.slug));
  papers.addEventListener('change', () => { location.href = `?p=${papers.value}`; });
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

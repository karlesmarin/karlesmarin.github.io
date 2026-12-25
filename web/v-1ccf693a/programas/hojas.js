import {t} from './idioma.js';
// Las hojas del paper: el PDF publicado, leído de Zenodo con el lector de la casa; cada página se dibuja al verla.
// Lo usan el panel lateral y la lectura guiada.
const LECTOR = 'https://karlesmarin.github.io/js/visor-pdf.mjs';
let leido, deQue;                             // el PDF se descarga una sola vez

export function leerPaper(url, avisar = () => {}) {
  if (deQue !== url) {
    deQue = url;
    leido = import(LECTOR).then(m => m.leer(url, (h, todo) => { if (todo) avisar(`Loading the paper from Zenodo… ${Math.round(100 * h / todo)} %`); }));
    leido.catch(() => { deQue = undefined; });
  }
  return leido;
}

/** Una hoja vacía por página (con su proporción) y la función que las va dibujando cuando se acercan a la vista. */
export function hacerHojas(D, nueva, raiz = null) {
  const hojas = D.paginas.map((p, i) => {
    const h = nueva();
    h.dataset.pag = i + 1;
    h.style.setProperty('--hoja', p.ratio);
    h.querySelector('img').alt = `${t('Page')} ${i + 1}`;
    return h;
  });
  const dibujar = () => {                     // cuando ya están puestas en la página
    const alVer = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      alVer.unobserve(e.target);
      D.imagen(+e.target.dataset.pag).then(u => { e.target.querySelector('img').src = u; });
    }), {root: raiz, rootMargin: '900px 0px'});
    hojas.forEach(h => alVer.observe(h));
  };
  return {hojas, dibujar};
}

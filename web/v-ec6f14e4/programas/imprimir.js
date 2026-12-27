// encaje: web de blueprints (no investigación): imprimir un mapa, el que sea, en una hoja limpia. Plantilla y estilo en vistas/imprimir.{html,css}.
// Miré panel.js y lab.js (imprimen el panel y una figura del lab, cada uno con su hoja) y excovery.lemmario (PDF de páginas fijas): ninguno ajusta un dibujo al papel.
import {pieza, hueco} from './plantilla.js';

const SVG = 'http://www.w3.org/2000/svg';

/** El dibujo como un solo SVG, para que se ajuste a cualquier papel: si está hecho con cajas de la página, van dentro tal como se ven. */
function enUno(dibujo, quitar, suelto) {
  const copia = dibujo.cloneNode(true);
  copia.querySelectorAll('.apagado').forEach(e => e.classList.remove('apagado'));
  if (dibujo instanceof SVGElement) {
    copia.removeAttribute('style');
    return {svg: copia, ancho: dibujo.viewBox.baseVal.width, alto: dibujo.viewBox.baseVal.height};
  }
  if (quitar) copia.querySelectorAll(quitar).forEach(e => e.remove());
  if (suelto) return {svg: copia, ancho: 0, alto: 1};
  const fuera = quitar ? [...dibujo.querySelectorAll(quitar)].reduce((n, e) => n + e.offsetHeight + parseFloat(getComputedStyle(e).marginBottom), 0) : 0;
  const ancho = dibujo.offsetWidth, alto = dibujo.offsetHeight - fuera + 8;
  const svg = document.createElementNS(SVG, 'svg'), dentro = document.createElementNS(SVG, 'foreignObject');
  svg.setAttribute('viewBox', `0 0 ${ancho} ${alto}`);
  dentro.setAttribute('width', ancho);
  dentro.setAttribute('height', alto);
  dentro.append(copia);
  svg.append(dentro);
  return {svg, ancho, alto};
}

/** dibujo: un SVG o una caja de la página. que: el nombre del mapa; quitar: lo que no va al papel (selector); suelto: son fichas de texto,
    van a su tamaño y en las páginas que hagan falta; clase: la que da estilo al dibujo;
    claves y notas: [{texto, hilo}], lo que en pantalla se lee al pasar por encima y en papel hay que escribir. */
export function imprimir({dibujo, titulo = document.title.replace(/ · Blueprint$/, ''), que = '', quitar = '', suelto = false, clase = '', claves = [], notas = []}) {
  const {svg, ancho, alto} = enUno(dibujo, quitar, suelto), antes = document.title;
  const hoja = pieza('hoja-impresa', {titulo, que, clase, claves, notas, direccion: location.href, apaisada: ancho > alto ? 'si' : '',
    estrecha: matchMedia('(max-width: 760px)').matches ? 'si' : ''}).firstElementChild;
  hueco(hoja, 'dibujo').append(svg);
  document.querySelector('.hoja-impresa')?.remove();
  document.body.append(hoja);
  document.body.classList.add('imprimiendo');
  document.title = [titulo, que].filter(Boolean).join(' · ');                   // el nombre del PDF
  addEventListener('afterprint', () => { hoja.remove(); document.body.classList.remove('imprimiendo'); document.title = antes; }, {once: true});
  print();
}

/** El botón «Print» de una caja (zona «imprimir» de botones.json). `dar()` dice qué se imprime, al pulsarlo. */
export function alImprimir(caja, dar) {
  caja.addEventListener('click', e => { if (e.target.closest('[data-hacer=imprimir]')) imprimir(dar()); });
}

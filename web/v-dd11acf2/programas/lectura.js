// encaje: web de blueprints (no investigación). Miré el lemmario y el sistema de diseño de Excovery: sirven a las páginas
// publicadas, no a esta aplicación, y ninguno da el tamaño de letra. Forma en vistas/lectura.{html,css}.
import {pieza} from './plantilla.js';
import {montarAyuda} from './ayuda.js';

const PASOS = [0.85, 0.92, 1, 1.1, 1.2, 1.35];

export function montarLectura(raiz, zona) {
  const barra = pieza('lectura').firstElementChild;
  let n = Number(localStorage.getItem('lectura') ?? PASOS.indexOf(1));
  const poner = m => {
    n = Math.min(PASOS.length - 1, Math.max(0, m));
    zona.style.setProperty('--lectura', PASOS[n]);
    localStorage.setItem('lectura', n);                  // el lector no la elige en cada página
  };
  barra.addEventListener('click', e => {
    const que = e.target.closest('[data-hacer]')?.dataset.hacer;
    if (que === 'arriba') { zona.scrollTo({top: 0, behavior: 'smooth'}); window.scrollTo({top: 0, behavior: 'smooth'}); }   // en el móvil se desplaza la página
    else if (que) poner(n + (que === 'mayor' ? 1 : -1));
  });
  poner(n);
  raiz.append(barra);
  montarAyuda(barra);
  // ir arriba sale en TODAS las vistas (Carles, 30-dic) en cuanto se ha bajado; las letras, solo donde se lee el texto del paper
  const arriba = barra.querySelector('[data-hacer=arriba]');
  if (!arriba) throw new Error('la barra de lectura no tiene el botón de ir arriba');
  const mirar = () => { arriba.hidden = zona.scrollTop + window.scrollY < 200; };
  zona.addEventListener('scroll', mirar, {passive: true});
  window.addEventListener('scroll', mirar, {passive: true});
  mirar();
  return {ver: letras => { for (const b of barra.querySelectorAll('[data-hacer]')) if (b !== arriba) b.hidden = !letras; mirar(); }};
}

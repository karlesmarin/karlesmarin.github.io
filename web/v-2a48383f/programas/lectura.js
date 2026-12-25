// encaje: web de blueprints (no investigación). Miré el lemmario y el sistema de diseño de Excovery: sirven a las páginas
// publicadas, no a esta aplicación, y ninguno da el tamaño de letra. Forma en vistas/lectura.{html,css}.
import {pieza} from './plantilla.js';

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
    if (que === 'arriba') zona.scrollTo({top: 0});
    else if (que) poner(n + (que === 'mayor' ? 1 : -1));
  });
  poner(n);
  raiz.append(barra);
  return {ver: si => { barra.hidden = !si; }};
}

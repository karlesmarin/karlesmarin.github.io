// encaje: web de blueprints (no investigación): los resultados citados dentro de una vista.
// Cada enlace «#id» a un resultado toma el color de su tipo y, al pulsarlo, se abre a la derecha sin perder la página.
import {resultadosDe} from './resultado.js';

export function citas(caja, paper, abrir) {
  const tipos = new Map(resultadosDe(paper).map(r => [r.id, r.tipo]));
  const idDe = a => a && decodeURIComponent(a.getAttribute('href').slice(1));
  for (const a of caja.querySelectorAll('a[href^="#"]')) {
    if (tipos.has(idDe(a))) a.dataset.tipo = tipos.get(idDe(a));
  }
  caja.addEventListener('click', e => {
    const id = idDe(e.target.closest('a[href^="#"]'));
    if (!abrir || !tipos.has(id)) return;
    e.preventDefault();
    abrir('resultados', id);
  });
}

// encaje: web de blueprints: la lupa de la portada del Atlas. Miré atlas-titan.js (escribe en la página y mueve el brazo: de ahí salen la página y las piezas), el visor de PDF (amplía páginas de un documento)
// y blueprints_web.mapas (zoom de grafos): ninguno enseña ampliado un trozo de la portada mientras se mueve.
// Una lupa sobre el libro de la estatua y sobre el globo: sigue al cursor y enseña lo que hay debajo, ampliado y en directo, con la mano escribiendo o la red de papers. El aspecto, en atlas.css; las piezas, en vistas/atlas.html.
import {pieza} from './plantilla.js';


/** `figura`: el dibujo de la portada; `zonas`: dónde sale, [{nombre, aumento, dentro(x, y): si ese punto, en píxeles de la figura, es suyo, entra(lienzo): al llegar a ella}]. */
export function lupa(figura, zonas) {
  const cristal = pieza('atlas-lupa').firstElementChild, copia = cristal.querySelector('.copia-figura');
  figura.append(cristal);
  const sal = () => { delete figura.dataset.lupa; };
  const mira = e => {
    const r = figura.getBoundingClientRect(), x = e.clientX - r.x, y = e.clientY - r.y, zona = zonas.find(z => z.dentro(x, y));
    if (!zona) { sal(); return; }
    if (figura.dataset.lupa !== zona.nombre) {
      figura.dataset.lupa = zona.nombre;
      zona.entra?.(cristal.querySelector('canvas'));
    }
    const medio = cristal.clientWidth / 2, z = zona.aumento;
    Object.assign(cristal.style, {left: `${x}px`, top: `${y}px`});
    Object.assign(copia.style, {width: `${figura.clientWidth}px`, height: `${figura.clientHeight}px`, transform: `translate(${medio - z * x}px, ${medio - z * y}px) scale(${z})`});
  };
  figura.addEventListener('pointermove', mira);
  figura.addEventListener('pointerdown', mira);      // con el dedo: se toca, y se queda hasta que se toca en otro sitio
  figura.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') sal(); });
  document.addEventListener('pointerdown', e => { if (!figura.contains(e.target)) sal(); });
}

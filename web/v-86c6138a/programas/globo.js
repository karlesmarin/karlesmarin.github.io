// encaje: web de blueprints (no investigación). Miré leyenda.js (la ⓘ, con una frase fija de la plantilla), atlas-lupa.js (sigue al cursor, pero amplía el dibujo), blueprints_web.mapas y bloque-cruces.js
// (resaltan) y el sistema de diseño de Excovery (hojas de otras páginas): ninguno enseña junto al cursor los datos de lo que hay debajo. Vale para cualquier página; forma: vistas/globo.css.
let caja;

/** Enseña `lineas` junto al cursor; con null, se esconde. Con el dedo no sale: allí se toca y lo dice la página. */
export function globo(ev, lineas) {
  if (!lineas || ev.pointerType === 'touch') { if (caja) caja.hidden = true; return; }
  if (!caja) { caja = Object.assign(document.createElement('div'), {className: 'globo'}); caja.setAttribute('role', 'status'); document.body.append(caja); }
  caja.hidden = false;
  caja.replaceChildren(...lineas.map(x => Object.assign(document.createElement('p'), {textContent: x})));
  const {width: w, height: h} = caja.getBoundingClientRect(), x = ev.clientX + 16 + w > innerWidth ? ev.clientX - w - 12 : ev.clientX + 16, y = Math.min(ev.clientY + 14, innerHeight - h - 6);
  caja.style.transform = `translate(${Math.max(4, x)}px, ${Math.max(4, y)}px)`;
}

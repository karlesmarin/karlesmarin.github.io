// encaje: web de blueprints (no investigación): la ayuda de la vista que se está mirando (botón «?», panel y recorrido). Texto en
// vistas/ayuda.json, que también alimenta el manual (vista-guia.js); forma en vistas/ayuda.{html,css}.
// Miré vista-guia.js (tarjetas fijas, sin señalar nada) y excovery.lectura_guiada (guía la lectura de un paper, no el uso de la web).
import {pieza} from './plantilla.js';
import * as datos from './datos.js';

const visto = e => e.getClientRects().length > 0;
const primero = sel => [...document.querySelectorAll(sel)].find(visto);

/** Pone el botón «?» en la barra flotante; sale solo cuando en pantalla hay una vista que tiene ayuda. */
export async function montarAyuda(barra) {
  const textos = await datos.ayuda();
  const boton = pieza('ayuda-boton').firstElementChild;
  barra.prepend(boton);
  let panel = null, paso = null, senalado = null;
  const actual = () => Object.values(textos).find(v => primero(v.donde));
  const senalar = e => {
    senalado?.classList.remove('ayuda-senal');
    senalado = e;
    e?.classList.add('ayuda-senal');
  };
  const cerrar = () => { senalar(null); panel?.remove(); paso?.remove(); panel = paso = null; };

  // la tarjeta, debajo de lo señalado; si no cabe, encima; nunca fuera de la pantalla
  const colocar = (caja, junto) => {
    const r = junto.getBoundingClientRect(), a = caja.offsetWidth, h = caja.offsetHeight;
    const debajo = r.bottom + 12, encima = r.top - h - 12;
    const y = debajo + h < innerHeight ? debajo : encima > 0 ? encima : innerHeight - h - 12;
    caja.style.top = `${Math.max(8, y)}px`;
    caja.style.left = `${Math.max(8, Math.min(r.left, innerWidth - a - 12))}px`;
  };

  function recorrer(vista, i, sentido = 1) {
    paso?.remove();
    senalar(null);
    paso = null;
    const p = vista.pasos[i];
    if (!p) return;
    const e = primero(p.sel);
    if (!e) return recorrer(vista, i + sentido, sentido);          // este paper no tiene ese mando: se salta
    if (p.pulsa && sentido > 0) e.click();
    requestAnimationFrame(() => {
      const donde = primero(p.sel) || e;
      donde.scrollIntoView({block: 'center', inline: 'nearest'});
      senalar(donde);
      paso = pieza('ayuda-paso', {cuenta: `${i + 1} / ${vista.pasos.length}`, que: p.que, como: p.como}).firstElementChild;
      paso.querySelector('[data-ayuda=atras]').hidden = i === 0;
      paso.querySelector('[data-ayuda=seguir]').hidden = i === vista.pasos.length - 1;
      paso.addEventListener('click', ev => {
        const que = ev.target.closest('[data-ayuda]')?.dataset.ayuda;
        if (que === 'seguir') recorrer(vista, i + 1);
        else if (que === 'atras') recorrer(vista, i - 1, -1);
        else if (que === 'cerrar') cerrar();
      });
      document.body.append(paso);
      colocar(paso, donde);
    });
  }

  function abrir() {
    const vista = actual();
    if (!vista) return;
    // solo se explica lo que este paper tiene a la vista o en esta vista
    const mandos = vista.mandos.filter(m => !vista.solo_presentes || document.querySelector(m.sel));
    panel = pieza('ayuda-panel', {...vista, mandos}).firstElementChild;
    const apuntar = ev => { const m = ev.target.closest('[data-sel]'); senalar(m ? primero(m.dataset.sel) : null); };
    panel.addEventListener('mouseover', apuntar);
    panel.addEventListener('focusin', apuntar);
    panel.addEventListener('mouseleave', () => senalar(null));
    panel.addEventListener('click', ev => {
      const que = ev.target.closest('[data-ayuda]')?.dataset.ayuda;
      if (que === 'cerrar') cerrar();
      else if (que === 'recorrido') { cerrar(); recorrer(vista, 0); }
      else {
        const m = ev.target.closest('[data-sel]');
        const e = m && primero(m.dataset.sel);
        if (e) { e.scrollIntoView({block: 'center', inline: 'nearest'}); senalar(e); }
      }
    });
    document.body.append(panel);
  }

  boton.addEventListener('click', () => { if (panel || paso) cerrar(); else abrir(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
  // las vistas cambian sin recargar: se mira otra vez cada vez que cambia la página
  let pendiente = false;
  const mirar = () => { pendiente = false; boton.hidden = !actual(); if (boton.hidden) cerrar(); };
  new MutationObserver(() => { if (!pendiente) { pendiente = true; setTimeout(mirar, 150); } })
    .observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['hidden']});
  mirar();
}

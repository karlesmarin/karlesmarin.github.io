// encaje: web de blueprints (no investigación). Miré bloque-pestanas.js y plegable-casa (envuelven lo que pliegan; aquí la portada es del Atlas y no se mueve de sitio) y excovery.vpd (se cumple).
// La portada del Atlas se recoge en una pestaña: sola, cuando se deja atrás al bajar, o al pulsarla. La forma está en vistas/atlas.html y atlas.css.
import {pieza} from './plantilla.js';

export function ponerPestana(portada, panel) {
  const asa = pieza('atlas-pestana').firstElementChild;
  portada.before(asa);
  const abierta = () => !portada.hasAttribute('data-recogida');
  const poner = abrir => {
    portada.toggleAttribute('data-recogida', !abrir);
    portada.toggleAttribute('data-vuelve', abrir);
    asa.setAttribute('aria-expanded', abrir);
  };
  const volver = () => { poner(true); panel.scrollTop = 0; };
  asa.addEventListener('click', () => abierta() ? poner(false) : volver());
  // al bajar y perderla de vista se recoge; lo que se está leyendo no se mueve de sitio
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting || !abierta() || panel.scrollTop < portada.offsetHeight) return;
    const sigue = portada.nextElementSibling, antes = sigue.getBoundingClientRect().top;
    poner(false);
    panel.scrollTop += sigue.getBoundingClientRect().top - antes;
  }, {root: panel}).observe(portada);
  // lo que el Atlas hace con la portada la necesita abierta: la tecla «/» va al buscador y el recorrido la enseña
  addEventListener('keydown', e => { if (e.key === '/' && !abierta() && !e.target.closest('input, textarea')) volver(); }, true);
  document.querySelector('.lm-tourbtn')?.addEventListener('click', () => { if (!abierta()) volver(); }, true);
}

import {t} from './idioma.js';
// El panel lateral desplegable: abre, cierra, cambia de pestaña e imprime. No sabe qué enseña cada pestaña:
// eso es un programa aparte (panel-resultados, panel-mapa, panel-paper). Una pestaña nueva = una línea en PESTANAS.
import {pieza, hueco} from './plantilla.js';
import {componer} from './formulas.js';
import {resultados} from './panel-resultados.js';
import {mapa} from './panel-mapa.js';
import {paperEntero} from './panel-paper.js';
import {refs} from './panel-refs.js';
import {ramas} from './panel-ramas.js';

const PESTANAS = [resultados, mapa, paperEntero, refs, ramas];

/** `fuera(clave, dato)`: lo que se hace con una petición en las vistas que no llevan panel. */
export function montarPanel(raiz, paper, signos, fuera, {pestanas: propias = PESTANAS} = {}) {
  const panel = hueco(raiz, 'panel'), cuerpo = raiz.querySelector('.cuerpo');
  const pestanas = propias.filter(p => p.hay(paper));
  if (!panel || !pestanas.length) return;
  panel.append(pieza('panel', Object.fromEntries(pestanas.map(p => [p.clave, true]))));
  const titulo = hueco(panel, 'titulo'), hoja = hueco(panel, 'hoja'), herramientas = hueco(panel, 'herramientas');
  const accion = clave => panel.querySelector(`.panel-cabeza [data-accion=${clave}]`), guardar = accion('guardar');
  guardar.addEventListener('click', imprimir);
  accion('cerrar').addEventListener('click', cerrar);
  cuerpo.append(pieza('pestana-lateral'));
  const lengueta = cuerpo.querySelector('.pestana');
  let turno = 0, habiaIndice = false, origen = null, permitido = true, ultimo = [], aparcado = false;

  const botones = pestanas.map(p => accion(p.clave));
  botones.forEach((b, i) => b.addEventListener('click', () => mostrar(pestanas[i].clave)));

  /** Enseña una pestaña; `dato` es el resultado o la página que se pide. */
  async function mostrar(clave = pestanas[0].clave, dato) {
    const p = pestanas.find(x => x.clave === clave), yo = ++turno;
    if (!p) return;
    if (!permitido && clave !== 'refs') return fuera?.(clave, dato);      // una obra citada no tiene vista propia: se abre al lado, en la que se esté
    ultimo = [clave, dato];
    abrir();
    botones.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.accion === clave)));
    titulo.textContent = t(p.titulo);
    guardar.hidden = true;
    herramientas.replaceChildren();
    hoja.replaceChildren(Object.assign(document.createElement('p'), {textContent: t('Loading…')}));
    try {
      const v = await p.pintar({paper, signos, dato, mostrar, avisar: x => { if (yo === turno) hoja.firstChild.textContent = x; }});
      if (yo !== turno) return;
      if (v.titulo) { titulo.textContent = v.titulo; componer(titulo); }      // un título puede llevar fórmulas
      guardar.hidden = !v.guardar;
      hoja.replaceChildren(v.nodo);
      if (v.herramientas) herramientas.replaceChildren(v.herramientas);      // en la cabeza: siguen a mano al bajar por el texto
      hoja.scrollTop = 0;
      componer(hoja);
      v.alPoner?.();
    } catch (e) {
      console.error(e);
      if (yo === turno) hoja.replaceChildren(Object.assign(document.createElement('p'), {textContent: `${t('It could not be loaded')} (${e.message}). ${t('Press again to retry.')}`}));
    }
  }

  function abrir() {
    if (!panel.hidden) return;
    origen = document.activeElement;
    habiaIndice = !raiz.classList.contains('sin-indice');
    if (habiaIndice) raiz.querySelector('.menu').click();      // al desplegar, se cierra el índice de la izquierda
    panel.hidden = false;
    lengueta.setAttribute('aria-expanded', 'true');
    lengueta.textContent = `▸ ${t('Hide')}`;
  }
  function cerrar() {
    if (panel.hidden) return;
    turno++;
    panel.hidden = true;
    hoja.replaceChildren();
    herramientas.replaceChildren();
    if (habiaIndice && raiz.classList.contains('sin-indice')) raiz.querySelector('.menu').click();
    lengueta.setAttribute('aria-expanded', 'false');
    lengueta.textContent = `🗂 ${t('Panel')}`;
    origen?.focus?.();
  }
  const alternar = () => panel.hidden ? mostrar() : cerrar();

  lengueta.addEventListener('click', alternar);
  function imprimir() {
    const antes = document.title;
    document.title = titulo.textContent;
    document.body.classList.add('solo-panel');
    addEventListener('afterprint', () => { document.title = antes; document.body.classList.remove('solo-panel'); }, {once: true});
    print();
  }
  addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
  // «Open in panel» de cada resultado
  raiz.addEventListener('click', e => {
    const b = e.target.closest('.al-panel'), pdf = e.target.closest('a[data-pdf]'), mapa = e.target.closest('a[data-mapa]');
    if (b) mostrar('resultados', b.dataset.abrir);
    if (pdf || mapa) { e.preventDefault(); mostrar(pdf ? 'paper' : 'mapa', pdf ? {pagina: +pdf.dataset.pdf, y: +pdf.dataset.y || 0} : undefined); }
    const cita = e.target.closest('a[href^="#"]');             // «[2]» del texto: su entrada de la bibliografía
    const clave = cita && decodeURIComponent(cita.getAttribute('href').slice(1));
    if (clave && paper.referencias?.includes(clave)) { e.preventDefault(); mostrar('refs', cita.dataset.punto ? {id: clave, punto: cita.dataset.punto, cita, arriba: cita.getBoundingClientRect().top} : clave); }
  });
  /** El panel solo se ve en algunas vistas; si estaba abierto, vuelve al regresar a ellas. */
  mostrar.ver = si => {
    permitido = si;
    lengueta.hidden = !si;
    if (!si && !panel.hidden) { aparcado = true; cerrar(); }
    else if (si && aparcado) { aparcado = false; mostrar(...ultimo); }
  };
  if (location.hash === '#panel') mostrar();
  return mostrar;                                    // lo usan las vistas de dibujo
}

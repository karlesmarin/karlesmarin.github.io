// encaje: web de blueprints (no investigación). El mapzoom de lemmario actúa sobre páginas ya escritas; este es un componente.
// El visor de dibujos: zoom, arrastre, pantalla completa, descarga, resaltado de dependencias y clic en una caja.
import {pieza, hueco} from './plantilla.js';
import {imprimir} from './imprimir.js';

/** `texto`: el SVG; `que`: cómo se llama, para el papel. `alElegir(id)` al pulsar una caja. Devuelve {nodo, ajustar}: llamar a ajustar() con el nodo ya puesto. */
export function visorDibujo(texto, {alElegir, leyenda = '', tipos = {}, nombre = 'drawing', que = '', rueda = true} = {}) {
  const doc = new DOMParser().parseFromString(texto, 'text/html');      // como HTML: corrige viewBox y tolera entidades
  const origen = doc.querySelector('svg');
  if (!origen) throw new Error('the drawing is empty');
  origen.querySelectorAll('script').forEach(s => s.remove());
  for (const a of ['style', 'width', 'height']) origen.removeAttribute(a);
  const svg = document.importNode(origen, true);
  const nodo = pieza('visor-dibujo', {leyenda}).firstElementChild, lienzo = hueco(nodo, 'lienzo');
  lienzo.append(svg);
  if (!rueda) { const ayuda = nodo.querySelector('.dibujo-ayuda'); ayuda.textContent = `Ctrl + ${ayuda.textContent}`; }

  for (const g of svg.querySelectorAll('g.node')) {
    const tipo = tipos[g.querySelector(':scope > title')?.textContent];
    if (tipo) g.dataset.tipo = tipo;
  }

  const caja = svg.viewBox.baseVal, ancho = caja.width * 4 / 3, alto = caja.height * 4 / 3;   // Graphviz mide en puntos
  let escala = 1;
  const poner = e => {
    escala = Math.min(6, Math.max(.08, e));
    svg.style.width = `${ancho * escala}px`;
  };
  /** Todo el dibujo a la vista, sin encoger tanto que no se lea. */
  const ajustar = () => {
    poner(0);                                    // sin barras de desplazamiento, para medir el hueco entero
    poner(Math.max(.35, Math.min(1.4, (lienzo.clientWidth - 24) / ancho, (lienzo.clientHeight - 24) / alto)));
  };
  /** Cambia la escala dejando quieto el punto (x, y) del lienzo. */
  const zoom = (factor, x = lienzo.clientWidth / 2, y = lienzo.clientHeight / 2) => {
    const antes = svg.getBoundingClientRect(), l = lienzo.getBoundingClientRect();
    const fx = (l.left + x - antes.left) / antes.width, fy = (l.top + y - antes.top) / antes.height;
    poner(escala * factor);
    const ahora = svg.getBoundingClientRect();
    lienzo.scrollLeft += ahora.left + fx * ahora.width - (l.left + x);
    lienzo.scrollTop += ahora.top + fy * ahora.height - (l.top + y);
  };
  lienzo.addEventListener('wheel', e => {
    if (!rueda && !e.ctrlKey) return;                                // dentro de una página, la rueda la desplaza
    e.preventDefault();
    const l = lienzo.getBoundingClientRect();
    zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - l.left, e.clientY - l.top);
  }, {passive: false});

  let desde = null, movido = false;
  lienzo.addEventListener('dragstart', e => e.preventDefault());       // el navegador quiere arrastrar los enlaces
  lienzo.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.pointerType === 'touch') return;          // con el dedo ya desplaza el navegador
    desde = {x: e.clientX, y: e.clientY, l: lienzo.scrollLeft, t: lienzo.scrollTop};
    movido = false;
  });
  addEventListener('pointerup', () => { desde = null; lienzo.classList.remove('arrastra'); });
  lienzo.addEventListener('pointermove', e => {
    if (!desde) return;
    const dx = e.clientX - desde.x, dy = e.clientY - desde.y;
    if (!movido && Math.hypot(dx, dy) < 5) return;
    movido = true;
    lienzo.classList.add('arrastra');
    lienzo.scrollLeft = desde.l - dx;
    lienzo.scrollTop = desde.t - dy;
  });

  // dependencias: cada arista de Graphviz se titula «a->b»
  const titulo = g => g.querySelector(':scope > title')?.textContent || '';
  const cajas = [...svg.querySelectorAll('g.node')], aristas = [...svg.querySelectorAll('g.edge')];
  const hacia = {}, desdeDe = {};
  for (const a of aristas) {
    const [u, v] = titulo(a).split('->');
    (hacia[u] ??= []).push(v);
    (desdeDe[v] ??= []).push(u);
  }
  const alcanza = (id, mapa, vistos) => { for (const x of mapa[id] || []) if (!vistos.has(x)) { vistos.add(x); alcanza(x, mapa, vistos); } return vistos; };
  const resaltar = id => {
    const cerca = id && alcanza(id, desdeDe, alcanza(id, hacia, new Set([id])));
    cajas.forEach(g => g.classList.toggle('apagado', Boolean(cerca) && !cerca.has(titulo(g))));
    aristas.forEach(g => g.classList.toggle('apagado', Boolean(cerca) && !titulo(g).split('->').every(x => cerca.has(x))));
  };
  svg.addEventListener('pointerover', e => resaltar(aristas.length ? titulo(e.target.closest('g.node') || svg) : ''));
  svg.addEventListener('pointerleave', () => resaltar(''));

  svg.addEventListener('click', e => {
    const a = e.target.closest('a'), g = e.target.closest('g.node'), arrastre = movido;
    movido = false;
    if (!a && !g) return;
    e.preventDefault();
    e.stopPropagation();
    if (arrastre) return;                                            // era el final de un arrastre
    const enlace = a?.getAttribute('xlink:href') || a?.getAttribute('href') || '';
    const id = enlace.includes('#') ? decodeURIComponent(enlace.split('#')[1]) : g && titulo(g);
    if (id) alElegir?.(id);
  });

  const hacer = {
    mas: () => zoom(1.25),
    menos: () => zoom(1 / 1.25),
    todo: () => { ajustar(); lienzo.scrollTo(0, 0); },
    pantalla: async () => {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await nodo.requestFullscreen();
      ajustar();
    },
    imprimir: () => imprimir({dibujo: svg, que, clase: 'lienzo', notas: leyenda ? [{texto: leyenda}] : []}),
    bajar: () => {
      const blob = new Blob([new XMLSerializer().serializeToString(svg)], {type: 'image/svg+xml'});
      const a = Object.assign(document.createElement('a'), {href: URL.createObjectURL(blob), download: `${nombre}.svg`});
      a.click();
      URL.revokeObjectURL(a.href);
    },
  };
  nodo.querySelector('.dibujo-barra').addEventListener('click', e => {
    const b = e.target.closest('[data-hacer]');
    if (b) hacer[b.dataset.hacer]();
  });
  return {nodo, ajustar};
}

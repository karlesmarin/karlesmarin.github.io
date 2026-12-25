// encaje: web de blueprints (no investigación): el dibujo de los hilos de «Historia» (SVG desde datos). Los colores y grosores, en vistas/historia.css.
// Miré vista-dibujo.js y visor-dibujo (acercan un SVG hecho por Graphviz: no dibujan), labrelieve (figuras de los labs, en Python), y en Excovery el sistema
// de diseño (mapa.js pinta dependencias, sin tiempo) y lemmario.lab3d (escenas 3D): ninguno dibuja hilos que avanzan por años y se cruzan.
const NS = 'http://www.w3.org/2000/svg';
const MEDIDA = {paso: 86, margen: 46, arriba: 24, carril: 34, abajo: 30, radio: 8, final: [104, 44]};

function nodo(nombre, atributos = {}, ...hijos) {
  const e = document.createElementNS(NS, nombre);
  for (const [k, v] of Object.entries(atributos)) e.setAttribute(k, v);
  e.append(...hijos);
  return e;
}

/** hitos: [{id, anio, titulo, hilos: [0, 2]}] en orden. Las columnas van a la misma distancia: el orden es el de los años, la escala no. */
export function dibujarHilos(hitos, cuantos, fin) {
  const m = MEDIDA, alto = m.arriba + m.carril * (cuantos - 1) + m.abajo + 14, xDe = i => m.margen + i * m.paso, yDe = h => m.arriba + h * m.carril;
  const xFin = xDe(hitos.length) + 18, ancho = xFin + m.final[0] + 8, yFin = m.arriba + m.carril * (cuantos - 1) / 2;
  const svg = nodo('svg', {viewBox: `0 0 ${ancho} ${alto}`, role: 'group', 'aria-label': fin.titulo});
  const corte = nodo('rect', {x: 0, y: 0, width: 0, height: alto, class: 'leido-corte'}), porLeer = nodo('g', {class: 'por-leer'}), luz = nodo('g', {class: 'luz'}), leido = nodo('g', {class: 'leido', 'clip-path': 'url(#historia-leido)'});
  svg.append(nodo('defs', {}, nodo('clipPath', {id: 'historia-leido'}, corte)), porLeer, leido);
  // la estación de un cruce está en el carril de su primer hilo; un hilo que no para en una columna sigue por el suyo
  for (let h = 0; h < cuantos; h++) {
    const primero = hitos.findIndex(x => x.hilos.includes(h));
    if (primero < 0) continue;
    const puntos = hitos.slice(primero).map((x, i) => [xDe(primero + i), yDe(x.hilos.includes(h) ? x.hilos[0] : h)]);
    puntos.push([xFin, yFin]);
    const curva = puntos.map(([x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [a, b] = puntos[i - 1], medio = (a + x) / 2;
      return b === y ? `L${x} ${y}` : `C${medio} ${b} ${medio} ${y} ${x} ${y}`;
    }).join('');
    for (const g of [porLeer, leido, luz]) g.append(nodo('path', {d: curva, 'data-hilo': h, 'data-hilos': h}));
  }
  leido.append(luz);
  const paradas = hitos.map((x, i) => {
    const cruce = x.hilos.length > 1, y = yDe(x.hilos[0]);
    const a = nodo('a', {href: `#${x.id}`, 'data-hilo': x.hilos[0], 'data-hilos': x.hilos.join(' '), 'data-ayuda': `${x.anio} · ${x.titulo}`, 'aria-label': `${x.anio} · ${x.titulo}`},
      nodo('circle', {cx: xDe(i), cy: y, r: cruce ? m.radio + 2 : m.radio, ...(cruce && {class: 'cruce'})}));
    const anio = nodo('text', {x: xDe(i), y: alto - 6});
    anio.textContent = x.anio;
    a.append(anio);
    return a;
  });
  const [w, h] = m.final, rotulo = nodo('text', {x: xFin + w / 2, y: yFin + 5});
  rotulo.textContent = fin.anio;
  paradas.push(nodo('a', {href: `#${fin.id}`, class: 'final', 'data-ayuda': fin.titulo, 'aria-label': `${fin.anio} · ${fin.titulo}`}, nodo('rect', {x: xFin, y: yFin - h / 2, width: w, height: h, rx: 10}), rotulo));
  svg.append(...paradas);
  return {svg, hasta(k) {
    corte.setAttribute('width', k > hitos.length ? ancho : k ? xDe(k - 1) : 0);
    paradas.forEach((a, i) => a.toggleAttribute('data-leido', i < k));
  }};
}

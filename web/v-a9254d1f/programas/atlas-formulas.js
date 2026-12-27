// encaje: miré atlas-luces.js (enciende las conexiones y avisa de cada llegada: de ahí salen las piezas), formulas.js (MathJax para el texto, sin movimiento), blueprints_web.mapas y
// excovery.grafo (grafos quietos) y lab-comun/lab3d.js (escenas de los laboratorios): ninguno junta fórmulas ni las lleva por la portada.
// Las fórmulas de la portada del Atlas (Carles, 27-dic): de los puntos que se conectan salen piezas diminutas que crecen, viajan hacia la izquierda y se combinan, como al
// investigar; lo que sale entra en las letras del título, que se encienden. Las fórmulas están en vistas/atlas-simbolos.svg; las piezas de la página, en vistas/atlas.html; el aspecto, en atlas.css.
import {pieza} from './plantilla.js';

const LETRA = .026, CHICA = .08, MENOS = 330;      // píxeles por milésima de letra, el tamaño al nacer, y el paso que hace falta entre el título y la esfera (en el móvil no lo hay)
const VUELA = 1900, SE_LEEN = 1300, JUNTA = 900, SE_LEE = 2100, FINAL = 3000, ENTRA = 1900, SEGUIDAS = 170;      // milisegundos
const CARRIL = 28, HUECO = 34;      // lo que se apartan del centro los dos carriles, y el aire entre dos fórmulas
const entre = x => Math.max(0, Math.min(1, x)), suave = x => { const u = entre(x); return u * u * (3 - 2 * u); }, va = (a, b, u) => a + (b - a) * u, vaP = (a, b, u) => [va(a[0], b[0], u), va(a[1], b[1], u)];
const nuevo = clase => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', clase); return g; };
/** Devuelve de la lista una cada vez, sin repetir hasta acabarla. */
const baraja = lista => { let quedan = []; return () => { if (!quedan.length) quedan = [...lista]; return quedan.splice(Math.floor(Math.random() * quedan.length), 1)[0]; }; };

/** Devuelve {nace([x, y], t, giro), pintar(t)}, o null si el dibujo no llega: entonces quedan las luces solas. */
export async function formulas(portada) {
  const r = await fetch(new URL('../vistas/atlas-simbolos.svg', import.meta.url)).catch(() => null);
  if (!r?.ok) return null;
  const dibujo = new DOMParser().parseFromString(await r.text(), 'image/svg+xml').documentElement, capa = pieza('atlas-formulas').firstElementChild;
  const todas = [...dibujo.querySelectorAll('symbol')], deducciones = [];
  for (const s of todas) if (s.dataset.deduce) (deducciones[s.dataset.deduce] ||= []).push(s);
  const conocida = baraja(todas.filter(s => !s.dataset.deduce)), deduccion = baraja(deducciones);
  capa.append(dibujo.querySelector('defs'));
  portada.append(capa);

  /** Por dónde van: del borde del globo al título, en píxeles de la portada. */
  const camino = () => {
    const titulo = portada.querySelector('h1'), letras = document.createRange(), p = portada.getBoundingClientRect(), globo = portada.querySelector('.atlas-tierra').getBoundingClientRect();
    letras.selectNodeContents(titulo);
    if (titulo.lastChild !== titulo.firstChild) letras.setStartBefore(titulo.lastChild);      // sin el cuaderno
    const l = letras.getBoundingClientRect(), izq = l.right + 14 - p.x, der = globo.left - 14 - p.x, y = l.y + l.height / 2 - p.y;
    return der - izq < MENOS || y < CARRIL ? null : {titulo, izq, der, y, letras: [l.x + l.width / 2 - p.x, y]};
  };
  /** Una fórmula en la capa, sin ver todavía. */
  const crea = (s, g) => {
    const f = nuevo('formula'), dentro = nuevo(''), [ancho, alto] = s.dataset.mide.split(' ').map(n => n * LETRA), centro = s.dataset.centro.split(' ').map(Number);
    dentro.setAttribute('transform', `scale(${LETRA}) translate(${-centro[0]} ${-centro[1]})`);
    dentro.append(...[...s.childNodes].map(n => document.importNode(n, true)));
    f.append(dentro);
    f.style.opacity = 0;
    g.append(f);
    return {f, ancho, alto, centro};
  };
  const pon = (e, [x, y], tamano, cuanto) => { e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${Math.max(tamano, .001).toFixed(3)})`); e.style.opacity = entre(cuanto).toFixed(3); };
  const chispas = (g, n) => Array.from({length: n}, () => { const c = pieza('atlas-chispa').firstElementChild.firstElementChild; c.style.opacity = 0; g.prepend(c); return c; });
  const chispa = (c, donde, s) => pon(c, donde, .4 + 2.2 * entre(s / 900), s > 0 ? 1 - entre(s / 900) : 0);
  /** Lo último de cada obra: la fórmula sigue hacia la izquierda, crece, y entra en las letras del título. Devuelve false al acabar. */
  const despide = (o, e, x0, s) => {
    const {c, giro} = o, grande = Math.min(1.35, (c.der - c.izq) / e.ancho), x1 = c.izq + grande * e.ancho / 2, u = entre(s / FINAL), k = (s - FINAL) / ENTRA;
    o.sale = k > 0;
    pon(e.f, vaP([va(x0, x1, suave(u)), c.y], c.letras, suave(k)), va(va(Math.min(1, grande), grande, u), .3, suave(k)), entre(s / 200) * (1 - suave((k - .4) / .6)));
    if (k > .35 && !o.recibe) {
      o.recibe = true;
      c.titulo.style.setProperty('--giro', giro);
      c.titulo.removeAttribute('data-recibe');
      void c.titulo.offsetWidth;      // si aún brillaba por la anterior, empieza otra vez
      c.titulo.setAttribute('data-recibe', '');
    }
    return k < 1;
  };

  /** Una fórmula conocida: cada trozo sale de un punto, y encajan. */
  const componer = c => {
    const g = nuevo('obra');
    capa.append(g);
    const e = crea(conocida(), g), [luz] = chispas(g, 1), k = LETRA, x0 = Math.max(c.izq + e.ancho / 2, Math.min(c.der - e.ancho / 2, va(c.izq, c.der, .64)));
    const trozos = [...e.f.querySelectorAll('.p')].map(p => { const v = nuevo('vuelo'); p.replaceWith(v); v.append(p); v.style.opacity = 0; const b = v.getBBox(); return {v, en: [b.x + b.width / 2, b.y + b.height / 2]}; });
    const espera = trozos.slice().sort(() => Math.random() - .5), porLlegada = Math.ceil(trozos.length / 4);
    let ultimo = 0;
    pon(e.f, [x0, c.y], 1, 1);
    return {g, c, quiere: () => espera.length > 0,
      nace(desde, t) { for (const p of espera.splice(0, porLlegada)) { p.t = ultimo = Math.max(t, ultimo + SEGUIDAS); p.desde = desde; } },
      pinta(t) {
        for (const p of trozos) {
          if (!p.t) continue;
          const u = suave((t - p.t) / VUELA), [x, y] = p.en, casa = [x0 + k * (x - e.centro[0]), c.y + k * (-y - e.centro[1])], z = va(CHICA, 1, u);
          p.v.setAttribute('transform', `translate(${(1 - u) * (p.desde[0] - casa[0]) / k} ${-(1 - u) * (p.desde[1] - casa[1]) / k}) translate(${x} ${y}) scale(${z.toFixed(3)}) translate(${-x} ${-y})`);
          p.v.style.opacity = entre((t - p.t) / 250).toFixed(2);
        }
        const s = t - ultimo - VUELA;
        if (espera.length || s < 0) return true;
        chispa(luz, [x0, c.y], s);
        const sigue = despide(this, e, x0, s);
        if (s < 220) e.f.style.opacity = 1;      // ya estaba a la vista
        return sigue;
      }};
  };
  /** Dos y dos: cada pareja da una, y las dos que salen dan la última. */
  const deducir = c => {
    const g = nuevo('obra');
    capa.append(g);
    const [a, b, ab, d, e, de, fin] = deduccion().map(s => crea(s, g)), luces = chispas(g, 3), largo = c.der - c.izq, nacen = [];
    const parejas = [[a, b, ab, c.y - CARRIL], [d, e, de, c.y + CARRIL]].map(([una, otra, sale, y], i) => {
      const total = una.ancho + otra.ancho + HUECO, esc = Math.min(.95, largo / total);
      return {i, y, sale, medio: Math.max(esc * total, sale.ancho) / 2, esc, dos: [[una, -esc * (otra.ancho + HUECO) / 2], [otra, esc * (una.ancho + HUECO) / 2]]};
    });
    const cabe = (x, medio) => Math.max(c.izq + medio, Math.min(c.der - medio, x)), donde = (t, medio) => cabe(va(c.izq + .7 * largo, c.izq + .38 * largo, suave((t - nacen[0].t) / 11000)), medio);
    const medioDeLasDos = Math.max(ab.ancho, de.ancho) / 2;
    return {g, c, quiere: t => nacen.length < 4 && !(nacen.length && t < nacen.at(-1).t + 2 * SEGUIDAS),
      nace(desde, t) { nacen.push({desde, t}); },
      pinta(t) {
        if (!nacen.length) return true;
        const listas = parejas.map(({i, y, esc, medio, dos}) => {
          const juntan = nacen.length > 2 * i + 1 ? nacen[2 * i + 1].t + VUELA + SE_LEEN : Infinity, ven = suave((t - juntan) / JUNTA);
          dos.forEach(([f, aparte], j) => {
            const n = nacen[2 * i + j];
            if (!n || ven >= 1) { f.f.style.opacity = 0; return; }
            const u = suave((t - n.t) / VUELA);
            pon(f.f, vaP(n.desde, [donde(t, medio) + aparte * (1 - ven), y], u), esc * va(CHICA, 1, u) * (1 - .35 * ven), entre((t - n.t) / 250) * (1 - suave((ven - .55) / .45)));
          });
          return juntan + JUNTA;
        });
        const cruce = Math.max(...listas) + SE_LEE, ven = suave((t - cruce) / JUNTA);
        for (const {i, y, sale, medio} of parejas) {
          const s = t - listas[i];
          if (!(s > 0)) continue;
          const x = va(donde(t, medio), donde(t, medioDeLasDos), suave(s / 1500));
          chispa(luces[i], [x, y], s);
          pon(sale.f, [x, va(y, c.y, ven)], Math.min(1, largo / sale.ancho) * (1 + .1 * entre(s / 3000)) * (1 - .3 * ven), entre(s / 260) * (1 - suave((ven - .55) / .45)));
        }
        const s = t - cruce - JUNTA;
        if (!(s > 0)) return true;
        this.x ??= donde(t, fin.ancho / 2);
        chispa(luces[2], [this.x, c.y], s);
        return despide(this, fin, this.x, s);
      }};
  };

  let obras = [], turno = 0, espera = 0;
  return {
    /** Una conexión acaba de llegar a un punto. */
    nace(desde, t, giro) {
      const o = obras.find(x => x.quiere(t));
      if (!o) return;
      o.giro = giro;
      o.g.style.setProperty('--giro', giro);
      o.nace(desde, t);
    },
    pintar(t) {
      if (t > espera && obras.every(o => o.sale)) {
        const c = camino();
        if (c) obras.push(turno++ % 2 ? deducir(c) : componer(c)); else espera = t + 2000;
      }
      obras = obras.filter(o => o.pinta(t) || (o.g.remove(), false));
    },
  };
}

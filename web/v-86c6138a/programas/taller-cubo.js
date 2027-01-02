// encaje: web de blueprints (no investigación): el cubo del taller, las fórmulas de la misma forma al mover tres de sus números. Es una pieza MÁS del taller de fórmulas (taller.js), no otro. Miré lab3d.js y
// excovery.lemmario.lab3d (el motor de los labs pinta en un lienzo 2D, pieza a pieza: no llega a miles con sombra), blueprints_web.mapas (dibujos hechos en Python) y taller-dibujos.js (el mapa plano, que se queda al lado).
// La luz, la sombra y la cámara son de escena3d.js.
import {abrirEscena} from './escena3d.js';
import {tinta} from './taller-dibujos.js';
import {LADO} from './taller-juez.js';

const M = (LADO - 1) / 2, VISTAS = {frente: [0, 0, 1], lado: [1, 0, 0.0002], arriba: [0, 1, 0.0002], esquina: [40, 25, 52]};

/** Devuelve {pinta, mira}. pinta({vivos, sabidos}, {aqui, publicada, rotulos, hasta, conSabidas}): cada fórmula es [a, b, c]; `hasta`: se enseñan las capas de c hasta esa, inclusive. */
export async function montarCubo(caja, pulsa, pasa) {
  const e = await abrirEscena(caja, {suelo: -M - 0.5});
  // a: a lo ancho; b: hacia arriba, como en el mapa; c: hacia quien mira
  const sitioDe = ([a, b, c]) => [a - M, b - M, c - M], dentro = x => x.every(v => v >= 0 && v < LADO);
  let suyos = [], formulas = new Map();
  e.pon({tipo: 'aristas', medida: LADO, color: tinta('fuera')});
  e.mira(VISTAS.esquina);

  // ---- el ratón: la fórmula que hay debajo; pulsar sin arrastrar, elegirla
  const bajo = ev => { const x = e.bajo(ev, [...formulas.keys()]); return x && formulas.get(x.pieza)[x.n]; };
  let desde = null;
  e.lienzo.addEventListener('pointerdown', ev => { desde = [ev.clientX, ev.clientY]; pasa(null, ev); });
  e.lienzo.addEventListener('pointermove', ev => { if (!ev.buttons) pasa(bajo(ev), ev); });
  e.lienzo.addEventListener('pointerleave', ev => pasa(null, ev));
  e.lienzo.addEventListener('pointerup', ev => {
    const x = desde && Math.hypot(ev.clientX - desde[0], ev.clientY - desde[1]) < 5 && bajo(ev);
    if (x) pulsa(x);
  });

  return {
    pinta({vivos, sabidos}, {aqui, publicada, rotulos, hasta, conSabidas}) {
      suyos = e.quita(suyos);
      formulas = new Map();
      const van = xs => xs.filter(x => x[2] <= hasta), letra = getComputedStyle(caja).fontFamily;
      const pon = x => { const m = e.pon(x); suyos.push(m); return m; };
      const muchas = (xs, x) => formulas.set(pon({tipo: 'muchas', en: xs.map(sitioDe), ...x}), xs);
      muchas(van(vivos), {medida: 0.86, color: tinta('duda')});
      if (conSabidas) muchas(van(sabidos), {forma: 'puntos', medida: 0.26, color: tinta('si'), da: false});
      for (const [x, color] of [[publicada, 'eje'], [aqui, 'elegida']]) if (dentro(x)) pon({tipo: 'aristas', en: sitioDe(x), medida: 1.16, color: tinta(color), encima: true});
      [[0, -M - 2.4, M + 1.6], [-M - 2.6, 0, M + 0.6], [M + 2.8, -M - 1.8, 0]].forEach((en, k) => pon({tipo: 'letrero', texto: rotulos[k], en, color: tinta('formula'), letra}));
      e.mide();
    },
    /** Desde dónde se mira: 'frente' es el mapa plano. */
    mira(cual) { e.mira(VISTAS[cual]); },
  };
}

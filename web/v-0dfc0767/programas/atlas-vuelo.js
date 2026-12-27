// encaje: web de blueprints: la vuelta de lo escrito al globo, en la portada del Atlas. Miré atlas-formulas.js (lleva fórmulas enteras al cuaderno, de una en una), atlas-luces.js (enciende las líneas de la red),
// atlas-libro.js (escribe y pasa la hoja), blueprints_web.mapas (grafos con zoom), blueprints_web.subir (publica) y Lemmario (construye blueprints): ninguno mueve cientos de letras a la vez.
// Al pasar la hoja, los signos sueltos de las dos páginas saltan del papel a la vez, dejando un instante su sombra, y suben como hojas que lleva el viento: se mecen, se dan la vuelta, se encienden, rodean el globo y él los absorbe: el resplandor de alrededor crece con cada uno y, con el último, da un destello.
// Van en un lienzo, porque son muchos. El lienzo y el resplandor están en vistas/atlas.html; el aspecto del resplandor, en atlas.css.
import {pieza} from './plantilla.js';

const REPARTE = 1700, SALTA = 2400, DURA = [2300, 3900];      // en cuánto empiezan todos a despegarse, lo que tarda cada uno en soltarse, despacio, y lo que tarda después en llegar, cada vez más rápido (ms)
const CUERPO = 18, LLEGA = 7;      // el cuerpo de letra en el aire y al entrar en el globo, en píxeles
const RACHA = 1.9, MECE = 26, TECHO = 9;      // el viento: las rachas en cada viaje, lo que aparta a una letra de su camino y lo más arriba que la lleva, en píxeles
const LLENO = .75, DESTELLA = 320, APAGA = 3000, ONDA = 1300;      // hasta dónde sube el resplandor mientras entran, y el destello: lo que sube, lo que tarda en apagarse y lo que tarda la onda (ms)
const entre = x => Math.max(0, Math.min(1, x)), suave = x => { const u = entre(x); return u * u * (3 - 2 * u); }, va = (a, b, u) => a + (b - a) * u;

/** `portada`: con el dibujo ya puesto. `llega(t)`: el globo lo ha absorbido todo. Devuelve {suelta(páginas) → los milisegundos hasta que el papel queda limpio, pintar(t)}. */
export function vuelo(portada, llega) {
  const lienzo = pieza('atlas-vuelo').firstElementChild, tinta = lienzo.getContext('2d'), globo = portada.querySelector('.atlas-tierra'), halo = portada.querySelector('.atlas-resplandor'), trazos = new Map();
  portada.append(lienzo);
  const color = n => getComputedStyle(lienzo).getPropertyValue(n).trim(), par = n => [color(n), color(`${n}-nuestra`)];
  const TINTA = par('--tinta-vuelo'), LUZ = par('--luz-vuelo'), FILO = color('--filo-vuelo'), SOMBRA = color('--sombra-vuelo');      // [lo conocido, lo nuestro]: la tinta del cuaderno y su luz
  let letras = [], total = 0, dentro = 0, destello = 0, limpio = true;

  /** El dibujo de una letra o de una raya, el mismo para todas las iguales. */
  const trazo = e => {
    const de = e.getAttribute('href') ?? ['x', 'y', 'width', 'height'].map(n => e.getAttribute(n) ?? 0).join(' ');
    if (!trazos.has(de)) {
      const p = new Path2D(de[0] === '#' ? document.getElementById(de.slice(1)).getAttribute('d') : undefined);
      if (de[0] !== '#') p.rect(...de.split(' ').map(Number));
      trazos.set(de, p);
    }
    return trazos.get(de);
  };
  const brilla = (cuanto, onda) => { halo.style.setProperty('--brillo', cuanto.toFixed(3)); halo.style.setProperty('--onda', onda.toFixed(3)); };

  return {
    suelta(paginas) {
      const p = portada.getBoundingClientRect(), t0 = performance.now(), nuevas = [];
      for (const svg of paginas) {
        const r = svg.getBoundingClientRect();
        if (!r.width) continue;      // con la portada recogida no hay nada que ver
        const k = r.width / svg.viewBox.baseVal.width, casa = svg.getScreenCTM().inverse();
        for (const e of svg.querySelectorAll('use, rect:not(.toque)')) {
          if (e.closest('clipPath')) continue;
          const m = casa.multiply(e.getScreenCTM()), b = e.getBBox(), centro = [b.x + b.width / 2, b.y + b.height / 2], x = m.a * centro[0] + m.c * centro[1] + m.e, y = m.b * centro[0] + m.d * centro[1] + m.f;
          nuevas.push({trazo: trazo(e), centro, forma: [m.a, m.b, m.c, m.d].map(v => v * k), cuerpo: 1000 * k * Math.hypot(m.c, m.d), en: [r.x + k * x - p.x, r.y + k * y - p.y], suya: Number(Boolean(e.closest('[data-suyo]'))),
            dura: va(...DURA, Math.random()), sube: 14 + 26 * Math.random(), ladea: 26 * (Math.random() - .5), alto: 90 * Math.random() - 50, fase: 2 * Math.PI * Math.random(), mece: MECE * (.5 + Math.random()), vueltas: 2 + 3 * Math.random(), angulo: Math.PI + 2.6 * (Math.random() - .5), gira: 7 * (Math.random() - .5)});
        }
      }
      for (const l of nuevas) l.t0 = t0 + REPARTE * Math.random();      // de toda la hoja a la vez
      if (!letras.length) total = dentro = 0;
      total += nuevas.length;
      letras.push(...nuevas);
      this.pintar(t0);      // desde este instante están en el lienzo, donde estaban en el papel
      return REPARTE + .6 * SALTA;
    },
    pintar(t) {
      if (letras.length || !limpio) {
        const fino = Math.min(devicePixelRatio, 2), p = portada.getBoundingClientRect(), g = globo.getBoundingClientRect(), radio = g.width / 2, cx = g.x + radio - p.x, cy = g.y + radio - p.y, [w, h] = [p.width, p.height].map(v => Math.round(v * fino));
        if (lienzo.width !== w || lienzo.height !== h) Object.assign(lienzo, {width: w, height: h});
        tinta.setTransform(1, 0, 0, 1, 0, 0);
        tinta.clearRect(0, 0, w, h);
        tinta.lineJoin = 'round';
        const coloca = (l, x, y, z, giro, canto = 1) => {
          tinta.setTransform(fino, 0, 0, fino, fino * x, fino * y);
          tinta.rotate(giro);
          tinta.scale(z * canto, z);
          tinta.transform(...l.forma, 0, 0);
          tinta.translate(-l.centro[0], -l.centro[1]);
        };
        letras = letras.filter(l => {
          const salto = entre((t - l.t0) / SALTA), s = Math.max(0, (t - l.t0 - .8 * SALTA) / l.dura) ** 1.45;
          if (s >= 1) { dentro++; return false; }
          const alza = suave(salto), tiembla = .22 * Math.sin(t / 95 + l.fase) * Math.sin(Math.PI * salto), a = l.angulo + 2.6 * s * s, lejos = radio * (1.55 - .63 * suave((s - .5) / .5)), luce = suave((s - .02) / .2);      // la vuelta al globo se cierra hasta su borde
          const junto = entre(suave(s / .86) + .035 * Math.sin(2 * Math.PI * RACHA * s + l.fase / 4) * Math.sin(Math.PI * entre(s / .86))), libre = Math.sin(Math.PI * entre(s / .9)), vaiven = l.mece * libre;      // en rachas, y mecida mientras va por el aire
          let y = va(l.en[1] - l.sube * alza, cy + lejos * Math.sin(a), junto) - l.alto * libre + .55 * vaiven * Math.cos(13 * s + l.fase);
          y = va(y, TECHO + (y - TECHO + Math.hypot(y - TECHO, 16)) / 2, alza);      // por arriba no se salen de la portada
          const x = va(l.en[0] + l.ladea * alza, cx + lejos * Math.cos(a), junto) + vaiven * Math.sin(9 * s + l.fase);
          const crece = 1 + (CUERPO / l.cuerpo - 1) * alza, z = va(crece, LLEGA / l.cuerpo, suave((s - .6) / .4)), seVe = 1 - suave((s - .88) / .12);
          if (salto > 0 && salto < 1) {      // su sombra en el papel: se aleja y se borra mientras salta
            coloca(l, l.en[0] + 5 * alza, l.en[1] + 4 * alza, 1 + .5 * alza, 0);
            tinta.globalAlpha = .38 * (1 - salto);
            tinta.fillStyle = SOMBRA;
            tinta.fill(l.trazo);
          }
          const canto = Math.cos(2 * Math.PI * l.vueltas * suave(s));      // se da la vuelta como una hoja
          coloca(l, x, y, z, tiembla + l.gira * (.12 * alza + .88 * suave(s)), Math.sign(canto || 1) * Math.max(.28, Math.abs(canto)));
          if (luce > .05) {      // un filo oscuro, para que se lea sobre el papel y sobre el azul
            tinta.globalAlpha = .55 * luce * seVe;
            tinta.strokeStyle = FILO;
            tinta.lineWidth = 120;
            tinta.stroke(l.trazo);
          }
          tinta.lineWidth = 9;
          for (const [de, cuanto] of [[TINTA, luce < 1 ? seVe : 0], [LUZ, luce * seVe]]) {      // la luz, encima de la tinta, cada vez más
            if (!cuanto) continue;
            tinta.globalAlpha = cuanto;
            tinta.fillStyle = tinta.strokeStyle = de[l.suya];
            tinta.stroke(l.trazo);
            tinta.fill(l.trazo);
          }
          return true;
        });
        tinta.globalAlpha = 1;
        limpio = !letras.length;
        if (total && limpio) { destello = t; total = 0; llega(t); }
      }
      if (total) brilla(LLENO * (dentro / total) ** .7, 0);
      else if (destello) {
        const e = t - destello, acaba = e > DESTELLA + APAGA;
        brilla(acaba ? 0 : e < DESTELLA ? va(LLENO, 1, suave(e / DESTELLA)) : 1 - suave((e - DESTELLA) / APAGA), entre(e / ONDA));
        if (acaba) destello = 0;
      }
    },
  };
}

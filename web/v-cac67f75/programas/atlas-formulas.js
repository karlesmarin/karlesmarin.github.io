// encaje: miré atlas-luces.js (enciende las conexiones y avisa de cada llegada: de ahí salen las piezas), formulas.js (MathJax para el texto, sin movimiento), blueprints_web.mapas y
// excovery.grafo (grafos quietos) y lab-comun/lab3d.js (escenas de los laboratorios): ninguno junta fórmulas ni las lleva por la portada.
// Las fórmulas de la portada del Atlas (Carles, 27-dic): el titán no solo sostiene el mundo: sus pensamientos salen de él y se vuelven las fórmulas que describen el mundo real.
// De los puntos que se conectan salen piezas diminutas; suben por pisos, más grandes en cada uno (los datos, lo que sale de ellos, la conclusión), y arriba entran en las letras del
// título, que se encienden, y de ellas pasan al cuaderno, donde quedan escritas a pluma (atlas-libro.js). De vez en cuando la cadena es de un artículo nuestro: sale del punto de ese artículo, y la conclusión, unida a él por un hilo, abre su blueprint. Con ellas salen símbolos sueltos, encendidos, que se pierden en el vacío. Las fórmulas están en vistas/atlas-simbolos.svg; las piezas de la página, en vistas/atlas.html; el aspecto, en atlas.css.
import {pieza} from './plantilla.js';
import {cuaderno} from './atlas-libro.js';
import {vuelo} from './atlas-vuelo.js';

const LETRA = .026, CHICA = .08, PISOS = [.74, .95, 1.2];      // píxeles por milésima de letra, el tamaño al nacer y el de cada piso
const VUELA = 1900, SE_LEEN = 1300, JUNTA = 900, SUBE = 1500, SE_LEE = 2100, FINAL = 3200, ENTRA = 1900, CAE = 1100, SEGUIDAS = 170;      // milisegundos
const AIRE = 14, HUECO = 30, RENGLON = 17, CIELO = 135;      // de aire a los lados, entre dos fórmulas, medio renglón, y lo que hay encima de la esfera en el móvil (el margen de atlas.css)
const ORO = 44, PULSA = 5000, DURA = 29000, UNEN = 12000;      // el color de lo nuestro, lo que se queda más su conclusión, para poder pulsarla, lo que tarda la cadena entera, y lo que tardan en juntarse sus dos parejas
const ESPERAN = .3, VISTAS = 90;      // la parte de cada baraja, por la cola, de la que se saca; y las últimas fórmulas vistas, que no salen de otra baraja
const PRENDE = 4;      // los puntos que se encienden cuando el globo ha absorbido lo escrito
const VIVE = 6500, CADA = 130, JUNTOS = 26, INTENTOS = 24;      // lo que dura un símbolo suelto, lo que pasa entre dos de la misma conexión, y cuántos caben a la vez
const entre = x => Math.max(0, Math.min(1, x)), suave = x => { const u = entre(x); return u * u * (3 - 2 * u); }, va = (a, b, u) => a + (b - a) * u, vaP = (a, b, u) => [va(a[0], b[0], u), va(a[1], b[1], u)];
const nuevo = clase => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', clase); return g; };
/** Devuelve de la lista una cada vez, de las que hace más que no salen: ninguna vuelve hasta haber visto otras muchas, y el navegador lo recuerda de una visita a otra. `vale(x)`: cuáles sirven ahora; undefined si ninguna. Con `espera`, tampoco vuelve si las que sirven han salido hace poco. */
const baraja = (nombre, lista, espera = false, parte = ESPERAN) => {
  const guarda = `atlas-baraja-${nombre}-${lista.length}`;
  let cola = null;
  try { cola = JSON.parse(localStorage.getItem(guarda)); } catch { /* sin memoria, se baraja */ }
  if (cola?.length !== lista.length) cola = lista.map((_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return (vale = () => true) => {
    const primeras = cola.slice(0, Math.ceil(cola.length * parte)).filter(i => vale(lista[i])), i = primeras.length ? primeras[Math.floor(Math.random() * primeras.length)] : espera ? undefined : cola.find(n => vale(lista[n]));
    if (i === undefined) return;
    cola.push(...cola.splice(cola.indexOf(i), 1));
    try { localStorage.setItem(guarda, JSON.stringify(cola)); } catch { /* solo dura esta visita */ }
    return lista[i];
  };
};

/** `articulo(slug)`: {en() → [x, y] en la portada, z() → si está delante, queda() → los milisegundos que seguirá a la vista, abre, titulo, marca(sí)}. `mundo(t)`: enciende un punto a la vista. `estatua`: la que escribe lo mismo que el cuaderno (atlas-titan.js). Devuelve {nace([x, y], t, giro), pintar(t)}, o null si el dibujo no llega: entonces quedan las luces solas. */
export async function formulas(portada, articulo, mundo, estatua) {
  const r = await fetch(new URL('../vistas/atlas-simbolos.svg', import.meta.url)).catch(() => null);
  if (!r?.ok) return null;
  const dibujo = new DOMParser().parseFromString(await r.text(), 'image/svg+xml').documentElement, capa = pieza('atlas-formulas').firstElementChild;
  const todas = [...dibujo.querySelectorAll('symbol')], deducciones = [];
  for (const s of todas) if ('deduce' in s.dataset) (deducciones[s.dataset.deduce] ||= []).push(s);
  let vistas = [];      // hay fórmulas que están sueltas y también dentro de una deducción
  const letras = s => [...s.querySelectorAll('use')].map(u => u.getAttribute('href')).join(), nueva = s => !vistas.includes(letras(s)), apunta = (...son) => { vistas = [...vistas, ...son.map(letras)].slice(-VISTAS); };
  const suelto = baraja('sueltos', todas.filter(s => 'suelto' in s.dataset)), otra = baraja('conocidas', todas.filter(s => !('deduce' in s.dataset || 'suelto' in s.dataset))), deduccion = baraja('deducciones', deducciones.filter(d => !d[0].dataset.de));
  const conocida = () => { const s = otra(nueva) ?? otra(); apunta(s); return s; };
  const apunte = baraja('apuntes', [...todas.filter(s => !('deduce' in s.dataset || 'suelto' in s.dataset)), ...deducciones.filter(d => !d[0].dataset.de).map(d => d.at(-1))]);      // lo que el cuaderno ya trae escrito: de su propia baraja, para no gastar las que van a volar
  const yaEscrita = () => { const s = apunte(nueva) ?? apunte(); apunta(s); return s; };
  const nuestra = baraja('nuestras', deducciones.filter(d => !d[0].dataset.trae && articulo(d[0].dataset.de)), true);      // son pocas: sin esperar, volvía siempre la misma
  const traen = d => d[0].dataset.trae?.split(' ').map(articulo);      // los dos artículos que junta un puente
  const puente = baraja('puentes', deducciones.filter(d => articulo(d[0].dataset.de) && traen(d)?.every(Boolean)), true, .6);
  todas.forEach((s, i) => { s.id = `atlas-f${i}`; });
  capa.append(dibujo.querySelector('defs'));
  const vuelta = vuelo(portada, t => { for (let i = 0; i < PRENDE; i++) mundo(t); });      // el bucle: lo escrito vuelve al mundo, y de ahí sale lo siguiente
  const libro = cuaderno(portada.querySelector('.atlas-libro'), id => todas.find(s => s.id === id), yaEscrita, paginas => { const ms = vuelta.suelta([...paginas, estatua.hoja]); estatua.limpia(); return ms; }, estatua);      // lo que ya tenía escrito necesita las letras
  const fondo = nuevo('fondo');      // los símbolos sueltos, detrás de las fórmulas
  capa.append(fondo);
  portada.append(capa);

  /** Por dónde suben, en píxeles de la portada: tres pisos encima de la esfera o, si está arriba del todo, entre el título y ella; cada uno con su sitio libre a la derecha de lo escrito. Null si no caben. */
  const camino = () => {
    const p = portada.getBoundingClientRect(), g = portada.querySelector('.atlas-tierra').getBoundingClientRect(), titulo = portada.querySelector('h1');
    const caja = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
    const escrito = [...portada.children].filter(e => e !== capa && !e.matches('.atlas-dibujo, .atlas-libro')).map(caja).filter(r => r.width), l = caja(titulo.lastChild), debajo = g.left < l.right;
    const radio = g.width / 2, medio = g.left + radio - p.x, alto = g.top - p.y, lado = !debajo && alto < 75;
    const borde = y => { const d = alto + radio - y; return lado && Math.abs(d) < radio + RENGLON ? medio - Math.sqrt(Math.max(0, (radio + RENGLON) ** 2 - d * d)) : p.width - AIRE; };      // hasta dónde deja la esfera a esa altura
    const abajo = lado ? caja(portada.querySelector('.lema')).top - p.y - RENGLON : alto - 13, arriba = debajo ? abajo - CIELO + 2 * RENGLON : RENGLON + 6;
    if (abajo - arriba < 62) return null;
    const piso = [abajo, (abajo + arriba) / 2, arriba].map(y => ({y, der: borde(y), izq: AIRE + Math.max(0, ...escrito.filter(r => r.top - p.y < y + RENGLON && r.bottom - p.y > y - RENGLON).map(r => r.right - p.x))}));
    return piso.some(x => x.der - x.izq < 170) ? null : {titulo, piso, medio, cielo: y => ({der: p.width - AIRE, izq: lado && y > abajo + RENGLON ? medio - radio - 60 : piso[0].izq}), letras: [l.x + l.width / 2 - p.x, l.y + l.height / 2 - p.y]};
  };
  const largo = x => x.der - x.izq, cabe = (x, donde, medio) => Math.max(x.izq + medio, Math.min(x.der - medio, donde));
  /** Una fórmula en la capa, sin ver todavía. */
  const crea = (s, g, clase = 'formula') => {
    const f = nuevo(clase), dentro = nuevo(''), ancho = s.dataset.mide.split(' ')[0] * LETRA, centro = s.dataset.centro.split(' ').map(Number);
    dentro.setAttribute('transform', `scale(${LETRA}) translate(${-centro[0]} ${-centro[1]})`);
    dentro.append(...[...s.childNodes].map(n => document.importNode(n, true)));
    f.append(dentro);
    f.style.opacity = 0;
    g.append(f);
    if (clase === 'formula') f.medio = ancho / 2;
    return {s, f, ancho, centro};
  };
  let ocupado = [];      // dónde hay fórmulas en este instante: [x, y, medio ancho]
  const pon = (e, [x, y], tamano, cuanto) => { if (e.medio && cuanto > .15) ocupado.push([x, y, e.medio * tamano]); e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${Math.max(tamano, .001).toFixed(3)})`); e.style.opacity = entre(cuanto).toFixed(3); };
  const chispas = (g, n) => Array.from({length: n}, () => { const c = pieza('atlas-chispa').firstElementChild.firstElementChild; c.style.opacity = 0; g.prepend(c); return c; });
  const chispa = (c, donde, s) => pon(c, donde, .4 + 2.2 * entre(s / 900), s > 0 ? 1 - entre(s / 900) : 0);
  /** Lo último de cada obra: la fórmula sube al piso de arriba, crece, va hacia la izquierda, y entra en las letras del título; de ellas sale una luz hasta el cuaderno, y allí la escribe la pluma. Devuelve false al acabar. */
  const despide = (o, e, x0, z0, s) => {
    const {c, giro} = o, [, , alto] = c.piso, grande = Math.min(PISOS[2], largo(alto) / e.ancho), x1 = alto.izq + grande * e.ancho / 2, u = suave(s / FINAL), k = (s - FINAL - (o.suya ? PULSA : 0)) / ENTRA;
    o.sale = k > 0;
    pon(e.f, vaP([va(x0, x1, u), va(c.piso[1].y, alto.y, suave(s / SUBE))], c.letras, suave(k)), va(va(z0, grande, u), .3, suave(k)), entre(s / 200) * (1 - suave((k - .4) / .6)));
    o.suya?.(s, k, [va(x0, x1, u), va(c.piso[1].y, alto.y, suave(s / SUBE))]);
    if (k > .3 && !o.recibe) {
      o.recibe = true;
      c.titulo.style.setProperty('--giro', giro);
      c.titulo.removeAttribute('data-recibe');
      void c.titulo.offsetWidth;      // si aún brillaba por la anterior, empieza otra vez
      c.titulo.setAttribute('data-recibe', '');
    }
    if (k < 1) return true;
    o.linea ||= libro.reserva(e.s, Boolean(o.art));
    o.gota ||= chispas(o.g, 1)[0];
    const p = portada.getBoundingClientRect(), l = o.linea.en(), cae = (k - 1) * ENTRA, v = suave(cae / CAE), [x, y] = vaP(c.letras, [l[0] - p.x, l[1] - p.y], v);
    pon(o.gota, [x, y - 26 * Math.sin(Math.PI * v)], .5 - .25 * v, Math.min(entre(cae / 200), entre((CAE + 250 - cae) / 250)));
    return cae < CAE || o.linea.escribe(cae - CAE);
  };

  /** Una fórmula conocida: cada trozo sale de un punto, y encajan en el piso de en medio. */
  const componer = c => {
    const g = nuevo('obra'), piso = c.piso[1];
    capa.append(g);
    const e = crea(conocida(), g), [luz] = chispas(g, 1), z0 = Math.min(PISOS[1], largo(piso) / e.ancho), k = LETRA * z0, x0 = cabe(piso, c.medio, z0 * e.ancho / 2);
    const trozos = [...e.f.querySelectorAll('.p')].map(p => { const v = nuevo('vuelo'); p.replaceWith(v); v.append(p); v.style.opacity = 0; const b = v.getBBox(); return {v, en: [b.x + b.width / 2, b.y + b.height / 2]}; });
    const espera = trozos.slice().sort(() => Math.random() - .5), porLlegada = Math.ceil(trozos.length / 4);
    let ultimo = 0;
    pon(e.f, [x0, piso.y], z0, 1);
    return {g, c, quiere: () => espera.length > 0,
      nace(desde, t) { for (const p of espera.splice(0, porLlegada)) { p.t = ultimo = Math.max(t, ultimo + SEGUIDAS); p.desde = desde; p.v.setAttribute('data-luz', ''); } },
      pinta(t) {
        for (const p of trozos) {
          if (!p.t) continue;
          const u = suave((t - p.t) / VUELA), [x, y] = p.en, casa = [x0 + k * (x - e.centro[0]), piso.y + k * (-y - e.centro[1])], z = va(CHICA, 1, u);
          p.v.setAttribute('transform', `translate(${(1 - u) * (p.desde[0] - casa[0]) / k} ${-(1 - u) * (p.desde[1] - casa[1]) / k}) translate(${x} ${y}) scale(${z.toFixed(3)}) translate(${-x} ${-y})`);
          p.v.style.opacity = entre((t - p.t) / 250).toFixed(2);
        }
        const s = t - ultimo - VUELA;
        if (espera.length || s < 0) { if (ultimo) ocupado.push([x0, piso.y, z0 * e.ancho / 2]); return true; }
        chispa(luz, [x0, piso.y], s);
        const sigue = despide(this, e, x0, z0, s);
        if (s < 220) e.f.style.opacity = 1;      // ya estaba a la vista
        return sigue;
      }};
  };
  const hilo = g => { const h = document.createElementNS('http://www.w3.org/2000/svg', 'path'); h.setAttribute('class', 'hilo'); g.prepend(h); return h; };
  /** De un punto de la esfera a una fórmula, por debajo de ella. */
  const hila = (h, de, [x, y], cuanto) => {
    const [a, b] = de.en(), abajo = y + 15;
    h.setAttribute('d', `M${a.toFixed(1)} ${b.toFixed(1)}Q${x.toFixed(1)} ${((abajo + b) / 2 + 12).toFixed(1)} ${x.toFixed(1)} ${abajo.toFixed(1)}`);
    h.style.opacity = (cuanto * entre(de.z() / .2)).toFixed(3);
  };
  /** La conclusión de un artículo nuestro: un enlace a su blueprint, con un hilo hasta su punto de la esfera. Devuelve lo que la pone al día: (s, k, dónde está). */
  const conecta = (g, fin, de, encima) => {
    const enlace = document.createElementNS('http://www.w3.org/2000/svg', 'a'), suyo = hilo(g), toque = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    for (const [n, v] of Object.entries({href: de.abre, 'data-ayuda': de.titulo, tabindex: -1})) enlace.setAttribute(n, v);      // con el teclado se llega por el punto
    for (const [n, v] of Object.entries({x: -fin.ancho / 2 - 6, y: -RENGLON, width: fin.ancho + 12, height: 2 * RENGLON, class: 'toque'})) toque.setAttribute(n, v);
    fin.f.append(toque);
    enlace.append(fin.f);
    g.append(enlace);
    enlace.addEventListener('pointerenter', () => encima(true));
    enlace.addEventListener('pointerleave', () => encima(false));
    return (s, k, donde) => {
      enlace.toggleAttribute('data-abre', k < .1);
      hila(suyo, de, donde, entre((s - 500) / 900) * (1 - suave(3 * k)));
    };
  };
  /** Dos y dos: cada pareja se junta en el piso de abajo y lo que da sube al de en medio; allí se juntan los dos resultados, y la conclusión sube al de arriba. `art`: el artículo, si es nuestra; `trae`: si es un puente, los dos de los que sale cada pareja, y un hilo de oro une lo que da con su punto. */
  const deducir = (c, siete, art, trae) => {
    const g = nuevo('obra'), [bajo, medio] = c.piso;
    capa.append(g);
    const [a, b, ab, d, e, de, fin] = siete.map(s => crea(s, g)), luces = chispas(g, 3), nacen = [];
    const juntas = (piso, una, otra, z) => { const total = una.ancho + otra.ancho + HUECO, k = Math.min(z, largo(piso) / total), x = cabe(piso, c.medio, k * total / 2); return {k, x, dos: [x - k * (otra.ancho + HUECO) / 2, x + k * (una.ancho + HUECO) / 2]}; };
    const parejas = [[a, b, ab], [d, e, de]].map(([una, otra, sale]) => ({sale, son: [una, otra], ...juntas(bajo, una, otra, PISOS[0])})), arriba = juntas(medio, ab, de, PISOS[1]);
    const lista = i => nacen.length > 2 * i + 1 ? nacen[2 * i + 1].t + VUELA + SE_LEEN + JUNTA : Infinity;      // cuándo sale lo que da la pareja i
    const apaga = ven => 1 - suave((ven - .55) / .45);
    let parada = 0, antes = 0, encima = false;      // con el cursor encima de lo nuestro, espera
    const suya = art && conecta(g, fin, art, si => { encima = si; }), hilos = trae?.map(() => hilo(g)), marcados = art ? [...new Set([art, ...(trae ?? [])])] : [];
    for (const m of marcados) m.marca(true);
    return {g, c, art, suya, origen: () => (trae?.[nacen.length < 2 ? 0 : 1] ?? art).en(), acaba: () => marcados.forEach(m => m.marca(false)), quiere: t => nacen.length < 4 && (nacen.length !== 2 || t > lista(0)) && !(nacen.length && t < nacen.at(-1).t + 2 * SEGUIDAS),
      nace(desde, t) { [a, b, d, e][nacen.length].f.setAttribute('data-luz', ''); nacen.push({desde, t}); },
      pinta(ahora) {
        if (encima) parada += ahora - antes;
        antes = ahora;
        const t = ahora - parada;
        const cruce = lista(1) + SUBE + SE_LEE, cruzan = suave((t - cruce) / JUNTA);
        parejas.forEach(({sale, son, k, x, dos}, i) => {
          const s = t - lista(i), ven = suave((s + JUNTA) / JUNTA);
          son.forEach((f, j) => {
            const n = nacen[2 * i + j];
            if (!n || ven >= 1) { f.f.style.opacity = 0; return; }
            const u = suave((t - n.t) / VUELA);
            pon(f.f, vaP(n.desde, [va(dos[j], x, ven), bajo.y], u), k * va(CHICA, 1, u) * (1 - .35 * ven), entre((t - n.t) / 250) * apaga(ven));
          });
          if (!(s > 0)) return;
          chispa(luces[i], [x, bajo.y], s);
          const u = suave(s / SUBE);
          const sitio = [va(va(x, arriba.dos[i], u), arriba.x, cruzan), va(bajo.y, medio.y, u)];
          if (hilos) hila(hilos[i], trae[i], sitio, entre(s / 700) * apaga(cruzan));
          pon(sale.f, sitio, va(Math.min(k, largo(bajo) / sale.ancho), arriba.k, u) * (1 - .3 * cruzan), entre(s / 260) * apaga(cruzan));
        });
        const s = t - cruce - JUNTA;
        if (!(s > 0)) return true;
        chispa(luces[2], [arriba.x, medio.y], s);
        return despide(this, fin, cabe(medio, arriba.x, arriba.k * fin.ancho / 2), Math.min(arriba.k, largo(medio) / fin.ancho), s);
      }};
  };

  /** Un símbolo suelto: sale del punto hacia fuera y hacia arriba, meciéndose, crece y se pierde. */
  const destinos = new Set();      // a dónde va cada uno: [x, y, medio ancho]
  const vuela = (c, desde, t0, giro, angulo) => {
    const e = crea(suelto(), fondo, 'suelto'), grande = .62 + .38 * Math.random(), medio = grande * e.ancho / 2, mece = 5 + 7 * Math.random(), fase = 6 * Math.random();
    let hasta, falta = Infinity;      // de varios sitios del abanico, el que menos pise a los demás
    for (let i = 0; i < INTENTOS && falta > 0; i++) {
      const a = angulo + i / INTENTOS * 2.4 * (Math.random() - .5), lejos = 70 + 170 * Math.random();
      const y = Math.max(RENGLON, desde[1] - lejos * Math.cos(a)), x = cabe(c.cielo(y), desde[0] + lejos * Math.sin(a), medio + 4);
      const pisa = Math.max(0, ...[...destinos].map(([p, q, m]) => Math.min(medio + m + 9 - Math.abs(x - p), 2.1 * RENGLON - Math.abs(y - q))));
      if (pisa < falta) [hasta, falta] = [[x, y, medio], pisa];
    }
    destinos.add(hasta);
    let libre = 1;
    e.f.style.setProperty('--giro', giro);
    return t => {
      const s = Math.max(0, t - t0) / VIVE, u = 1 - (1 - entre(s)) ** 1.7, [x, y] = vaP(desde, hasta, u);
      const aqui = x + mece * u * Math.sin(fase + 5 * s), pisa = ocupado.some(([a, b, medio]) => Math.abs(aqui - a) < medio + e.ancho * grande / 2 + 8 && Math.abs(y - b) < 1.7 * RENGLON);
      libre = va(libre, pisa ? 0 : 1, .12);
      pon(e.f, [aqui, y], va(CHICA, grande, u), .9 * libre * entre(s / .06) * (1 - suave((s - .45) / .55)));
      return s < 1 || (e.f.remove(), destinos.delete(hasta), false);
    };
  };

  const pide = (o, desde, t, giro) => { o.giro = giro; o.g.style.setProperty('--giro', giro); o.nace(desde, t); };
  /** La que toca: una conocida o una deducción, al azar, y no más de dos iguales seguidas; la deducción es nuestra si la anterior no lo fue y el punto de alguna va a seguir a la vista. */
  const siguiente = c => {
    const sola = iguales < 2 ? Math.random() < .5 : !eraSola;
    iguales = sola === eraSola ? iguales + 1 : 1;
    eraSola = sola;
    if (sola) return componer(c);
    const suya = eraNuestra ? undefined : puente(d => [...traen(d), articulo(d[0].dataset.de)].every(a => a.queda() > UNEN)) ?? nuestra(d => articulo(d[0].dataset.de).queda() > DURA), siete = suya ?? deduccion(d => nueva(d.at(-1))) ?? deduccion();
    eraNuestra = Boolean(suya);
    apunta(...siete);
    if (!suya) return deducir(c, siete);
    return deducir(c, siete, articulo(siete[0].dataset.de), traen(siete));
  };
  let obras = [], eraSola = null, iguales = 0, eraNuestra = Math.random() < .5, espera = 0, sueltos = [], sitio = null;
  return {
    /** Una conexión acaba de llegar a un punto. */
    nace(desde, t, giro) {
      const son = sitio && sueltos.length < JUNTOS ? 3 + Math.round(Math.random()) : 0;      // de cada conexión, tres o cuatro símbolos en abanico
      for (let i = 0; i < son; i++) sueltos.push(vuela(sitio, desde, t + i * CADA, giro, 1.35 * ((2 * i + 1 + .7 * (Math.random() - .5)) / son - 1)));
      const o = obras.find(x => !x.art && x.quiere(t));
      if (o) pide(o, desde, t, giro);
    },
    pintar(t) {
      if (t > espera && obras.every(o => o.sale)) {
        const c = sitio = camino();
        if (c) obras.push(siguiente(c)); else espera = t + 2000;
      }
      ocupado = [];
      for (const o of obras) if (o.art && o.quiere(t)) pide(o, o.origen(), t, ORO);      // lo nuestro sale de su propio punto
      obras = obras.filter(o => o.pinta(t) || (o.g.remove(), o.acaba?.(), false));
      sueltos = sueltos.filter(pinta => pinta(t));
      vuelta.pintar(t);
    },
  };
}

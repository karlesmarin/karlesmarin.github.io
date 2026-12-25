// encaje: web de blueprints (no investigación): la vista «Historia», un relato con varios hilos que desembocan en el paper. Plantilla y estilo en vistas/historia.{html,css}.
// Miré vista-investigacion.js (fichas por estado, sin tiempo ni hilos), vista-dibujo.js (enseña SVG ya hechos), y en Excovery el sistema de diseño y
// lemmario (páginas fijas generadas, sin esta aplicación): ninguno cuenta una línea del tiempo desde datos.
import {pieza, hueco} from './plantilla.js';
import {t} from './idioma.js';
import * as datos from './datos.js';
import {citados} from './portada.js';
import {citas} from './citas.js';
import {dibujarHilos} from './historia-mapa.js';
import {alImprimir} from './imprimir.js';
import {ramasSiHay} from './ramas-paper.js';

const DICHO = {respondida: 'answered', en_parte: 'answered in part', abierta: 'still open'};
const SIGNO = {anecdota: '💬', acontecimiento: '📰', persona: '👤', nombre: '🏷️'};
const uno = (nombre, d) => pieza(nombre, d).firstElementChild;

export async function pintarHistoria(zona, {paper, signos, abrir}) {
  const d = await datos.historia(paper.slug), n = Object.fromEntries(d.hilos.map((h, i) => [h.id, i])), nombre = id => ({n: String(n[id]), nombre: d.hilos[n[id]].nombre});
  const ramas = (d.ramas || []).map((r, i) => ({...r, id: `hist-rama-${i + 1}`})), cruzan = id => ramas.filter(r => r.junto_a.includes(id)).map(r => ({enlace: `#${r.id}`, nombre: r.nombre}));
  const caja = uno('historia', {...d, ramas, hilos: d.hilos.map((h, i) => ({...h, n: String(i)}))}), indice = [], hitos = [];
  d.actos.forEach((a, i) => {
    const id = `hist-${i + 1}`, acto = uno('historia-acto', {id, num: `${i + 1}`, titulo: a.titulo, relato: a.relato}), hijos = [];
    for (const h of a.hitos) {
      const suyo = `hist-${h.id}`, ficha = uno('historia-hito', {...h, anio: String(h.anio), id: suyo, hilo: String(n[h.hilos[0]]), hilos: h.hilos.map(x => n[x]).join(' '), suyos: h.hilos.map(nombre), cruza: cruzan(h.id)});
      hueco(ficha, 'fuente').append(uno('historia-fuente', h.fuente));
      hueco(acto, 'hitos').append(ficha);
      hitos.push({id: suyo, anio: h.anio, titulo: h.titulo, hilos: h.hilos.map(x => n[x]), ficha});
      hijos.push({enlace: `#${suyo}`, texto: `${h.anio} · ${h.titulo}`});
      for (const m of d.al_margen.filter(x => x.junto_a === h.id)) {
        const nota = uno('historia-margen', {...m, anio: m.anio ? String(m.anio) : '', signo: SIGNO[m.tipo]});
        hueco(nota, 'fuente').append(uno('historia-fuente', m.fuente));
        hueco(acto, 'hitos').append(nota);
      }
    }
    hueco(caja, 'actos').append(acto);
    indice.push({num: `${i + 1}`, titulo: a.titulo, enlace: `#${id}`, hijos});
  });
  const f = d.desenlace;
  hueco(caja, 'desenlace').append(uno('historia-fin', {...f, anio: String(f.anio),
    respuestas: f.respuestas.map(r => ({...r, ...nombre(r.hilo), dicho: t(DICHO[r.estado]), resultados: citados(paper, r.resultados || [])}))}));
  indice.push({num: '', titulo: f.titulo, enlace: '#hist-fin', hijos: []});
  const otros = Object.fromEntries((await ramasSiHay(paper.slug)).map(r => [`hist-rama-${r.n}`, r.otros]));
  for (const r of ramas) {
    const donde = hitos.filter(h => r.junto_a.includes(h.id.slice(5))).map(h => ({enlace: `#${h.id}`, texto: `${h.anio} · ${h.titulo}`}));
    const ficha = uno('historia-rama', {...r, donde, otros: otros[r.id], resultados: citados(paper, r.resultados || [])});
    if (r.fuente) hueco(ficha, 'fuente').append(uno('historia-fuente', r.fuente));
    hueco(caja, 'ramas').append(ficha);
  }
  if (ramas.length) indice.push({num: '', titulo: t('Connections with other branches'), enlace: '#hist-ramas', hijos: ramas.map(r => ({enlace: `#${r.id}`, texto: r.nombre}))});
  const mapa = dibujarHilos(hitos, d.hilos.length, {id: 'hist-fin', anio: f.anio, titulo: f.titulo});
  hueco(caja, 'mapa').append(mapa.svg);
  alImprimir(caja, () => ({dibujo: mapa.svg, que: signos.titulos.hilos.texto, clase: 'historia-dibujo', claves: d.hilos.map((h, i) => ({texto: h.nombre, hilo: String(i)})),
    notas: [...hitos.map(h => ({texto: `${h.anio} · ${h.titulo}`, hilo: String(h.hilos[0])})), {texto: `${f.anio} · ${f.titulo}`}]}));
  seguirHilo(caja);
  plegarMapa(caja);
  abrirFichas(caja);
  seguirLectura(caja, hitos, mapa);
  citas(caja, paper, abrir);
  // quien llega con un enlace a un hito o a una rama lo encuentra abierto
  const pedida = location.hash.startsWith('#hist-') && caja.querySelector(`#${CSS.escape(location.hash.slice(1))} > .plegable-casa`);
  if (pedida) pedida.open = true;
  zona.append(caja);
  return indice;
}

/** Un botón por hilo: deja ese y atenúa los demás; al volver a pulsar, todos. */
function seguirHilo(caja) {
  const botones = [...caja.querySelectorAll('.historia-hilo')];
  for (const b of botones) b.addEventListener('click', () => {
    const solo = b.getAttribute('aria-pressed') !== 'true';
    for (const x of botones) x.setAttribute('aria-pressed', String(solo && x === b));
    if (solo) caja.dataset.solo = b.dataset.hilo; else delete caja.dataset.solo;
  });
}

/** Las fichas (hitos y notas) empiezan cerradas: un botón las abre todas. */
function abrirFichas(caja) {
  const boton = caja.querySelector('.historia-todas'), fichas = [...caja.querySelectorAll('.plegable-casa:not(.historia-inicio)')];
  const contar = () => boton.setAttribute('aria-pressed', String(fichas.every(f => f.open)));
  boton.addEventListener('click', () => {
    const abrir = boton.getAttribute('aria-pressed') !== 'true';
    for (const f of fichas) f.open = abrir;
    contar();
  });
  for (const f of fichas) f.addEventListener('toggle', contar);
}

/** Quien llega a un hito desde el mapa o desde el índice lo encuentra abierto. */
document.addEventListener('click', e => {
  const enlace = e.target.closest?.('a')?.getAttribute('href') || '', id = enlace.split('#')[1] || '';
  const ficha = id.startsWith('hist-') && document.getElementById(id)?.querySelector(':scope > .plegable-casa');
  if (ficha) ficha.open = true;
}, true);

/** La lengüeta del mapa: lo pliega y lo despliega; se recuerda de un paper a otro. */
function plegarMapa(caja) {
  const mapa = caja.querySelector('.historia-mapa'), asa = mapa.querySelector('.historia-asa'), hoja = mapa.querySelector('.historia-hoja');
  const poner = abierto => {
    mapa.toggleAttribute('data-plegado', !abierto);
    asa.setAttribute('aria-expanded', String(abierto));
    hoja.inert = !abierto;
  };
  poner(localStorage.getItem('historia-mapa') !== 'plegado');
  asa.addEventListener('click', () => {
    const abierto = mapa.hasAttribute('data-plegado');
    poner(abierto);
    localStorage.setItem('historia-mapa', abierto ? 'abierto' : 'plegado');
  });
}

/** El mapa se ilumina hasta el último hito que ha pasado por la mitad de la pantalla. */
function seguirLectura(caja, hitos, mapa) {
  const fin = caja.querySelector('.historia-desenlace'), sitio = new Map([...hitos.map((h, i) => [h.ficha, i + 1]), [fin, hitos.length + 1]]), voy = caja.querySelector('.historia-voy');
  let visto = false, pedido = 0;
  const mirar = () => {
    pedido = 0;
    if (!caja.isConnected) { if (visto) document.removeEventListener('scroll', avisar, true); return; }
    visto = true;
    const k = Math.max(0, ...[...sitio].filter(([e]) => e.getBoundingClientRect().top < innerHeight * .55).map(([, i]) => i)), h = hitos[k - 1];
    mapa.hasta(k);
    voy.textContent = h ? h.anio : k ? fin.querySelector('time').textContent : '';
    if (h) voy.dataset.hilo = h.hilos[0]; else delete voy.dataset.hilo;
  };
  const avisar = () => { pedido ||= requestAnimationFrame(mirar); };
  document.addEventListener('scroll', avisar, {capture: true, passive: true});
  caja.addEventListener('toggle', avisar, true);
  avisar();
}

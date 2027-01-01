// encaje: web de blueprints (no investigación): el taller de fórmulas. Miré el taller local (formulario/taller.js: la lista de pruebas y las marcas, que aquí se conservan), vista-ramas.js y atlas.js
// (el modelo de página propia), bloque-pestanas.js (lengüetas de un texto largo; aquí las caras son dibujos), blueprints_web.mapas (dibujos hechos en Python), blueprints_web.subir (lo publica) y excovery.vpd (se cumple).
// Un solo estado: la fórmula, dónde se afirma y qué objeto se mira (un tamaño de tabla, un número, un grafo: lo dice el fichero del dominio). Todo lo demás se calcula de él y se vuelve a pintar. El estado va en la dirección (#…): un enlace abre el taller tal como estaba.
import {componer} from './formulas.js';
import {idioma, enIdioma, IDIOMAS, conIdioma, traducirDatos} from './idioma.js';
import {traer} from './traer.js';
import {cargarBarras} from './barra.js';
import {cargarPlantillas, hueco, pieza} from './plantilla.js';
import {conNumeros, leer} from './expresion.js';
import {dominio} from './dominio.js';
import {cotasDe, cruces, cubo, desde, enCuadro, juicios, LADO, mapa, rareza} from './taller-juez.js';
import {corte, enMapa, nube, pintarMapa, tabla, terreno} from './taller-dibujos.js';
import {globo} from './globo.js';

const json = async ruta => { const r = await traer(ruta, {cache: 'no-cache'}); if (!r.ok) throw new Error(`${ruta}: ${r.status}`); return r.json(); };
const [textos, indice] = await Promise.all([json('vistas/taller.json').then(traducirDatos), json('datos/indice.json'), cargarBarras(), cargarPlantillas('vistas/taller.html')]);
const pedido = Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
const familia = indice.familias.find(f => f.id === pedido.familia) || indice.familias[0];
const D = await json(`${familia.base || 'datos/'}${familia.id}.json`), dom = dominio(D), {objetos} = dom, [eje, ...fijos] = dom.parametros;

const F = Object.fromEntries(D.formulas.map(f => [f.id, f])), M = Object.fromEntries(D.magnitudes.map(m => [m.id, m]));
const enTex = m => m.tex || m.signo.replace(/₂(\w?)/, '_{2$1}');
const letras = {...Object.fromEntries(D.magnitudes.filter(m => /^[A-Za-z_]\w*$/.test(m.id)).map(m => [m.id, enTex(m)])), ...dom.nombres};       // lo que puede llevar una fórmula: otras magnitudes y los parámetros
const en = x => x[idioma] || x.en;
const pon = (texto, d) => texto.replace(/\{(\w+)\}/g, (_, c) => d[c] ?? '');
const dice = (clave, d = {}) => pon(textos.frases[clave].texto, d);
const TOPE = D.objetos.chico || Infinity;           // hasta dónde llega el tablero de entrada; con «entero», todo
const lineal = dom.forma === 'lista' || !fijos.length;           // un objeto detrás de otro: sin parámetros que fijar
const RELACION = {'>=': '≥', '<=': '≤', '=': '='};
const nombre = m => `${M[m].signo}: ${en(M[m].nombre)}`, letrero = p => `${en(p.nombre)} ${p.id}`;
const cabe = i => dom.forma === 'lista' || Object.values(objetos[i].d).every(v => v <= TOPE);
const enlace = (slug, textContent) => Object.assign(document.createElement('a'), {href: conIdioma(`/blueprints/${slug}/`), textContent});

document.querySelector('.previo')?.remove();
document.body.append(pieza('taller', {idiomas: Object.entries(IDIOMAS).filter(([k]) => k !== idioma).map(([k, texto]) => ({texto, enlace: enIdioma(k)}))}));
document.title = document.querySelector('.marca').textContent.replace(/^\W+/, '');
const caja = document.querySelector('.taller');
caja.dataset.forma = dom.forma === 'lista' ? 'lista' : fijos.length ? 'rejilla' : 'linea';
for (const x of caja.querySelectorAll('[data-formas]')) if (!x.dataset.formas.split(' ').includes(caja.dataset.forma)) x.remove();       // los dibujos de otras formas de dominio
const mando = n => caja.querySelector(`[data-mando="${n}"]`), sitio = n => hueco(caja, n);
const lienzo = sitio('mapa').querySelector('canvas'), estrecha = matchMedia('(max-width: 820px)');

// ---- las marcas de quien mira: se quedan en su navegador
const CLAVE = 'taller-marcas';
let marcas = {};
try { marcas = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { /* sin memoria en este navegador: duran lo que la página */ }
function marcar(id, m) {
  marcas[id] = {...marcas[id], m: marcas[id]?.m === m ? '' : m};
  if (!marcas[id].m && !marcas[id].nota) delete marcas[id];
  try { localStorage.setItem(CLAVE, JSON.stringify(marcas)); } catch { /* idem */ }
}

// ---- el estado; `o`, el número de orden del objeto elegido
const E = {ficha: '', prueba: '', mag: '', rel: '>=', calc: '', si: 'True', o: 0, sin: '', resta: false, grande: false, plano: false, fase: false, eje0: 0, eje1: 1, eje2: 2, estado: '', clase: ''};
let f, cond, recta, base, baseSi, q, casos, otra, plano, pintarTerreno;

function lee() {
  let mal = '';
  const una = (campo, nombres) => {
    try { const x = leer(E[campo], nombres); mando(campo).removeAttribute('aria-invalid'); return x; } catch (e) { mal ||= e.message; mando(campo).setAttribute('aria-invalid', 'true'); return null; }
  };
  const g = una('calc', letras), c = una('si', dom.nombres);
  if (!g || !c) { sitio('dice').textContent = dice('error', {x: mal}); return false; }
  [f, cond, recta] = [g, c, leer(E.calc, letras, {entera: false})];
  if (base?.length !== f.numeros.length || f.numeros.some((x, k) => Math.abs(x.v - base[k]) > (LADO - 1) / 2)) base = f.numeros.map(x => x.v);
  if (baseSi?.length !== c.numeros.length || c.numeros.some((x, k) => Math.abs(x.v - baseSi[k]) >= LADO)) baseSi = c.numeros.map(x => x.v);
  E.eje0 = Math.min(E.eje0, Math.max(0, f.numeros.length - 1));
  E.eje1 = Math.min(E.eje1, Math.max(0, f.numeros.length - 1));
  return true;
}
/** Pone una fórmula fichada, o una de sus pruebas, y se va a un tamaño en que diga algo. */
function abre(id, prueba = '') {
  E.ficha = F[id] ? id : D.formulas[0].id;
  const p = D.pruebas.find(x => x.id === prueba), {calc, si, rel, mag} = p && !p.otra ? p : F[E.ficha];
  E.prueba = p ? p.id : '';
  otra = p?.otra && (p.otra === E.ficha ? p.ficha : p.otra);
  base = undefined;
  Object.assign(E, {calc, si, rel, mag, eje0: 0, eje1: 1, eje2: 2});            // los ejes del mapa: los dos primeros números de la fórmula
  if (!lee()) return;
  const donde = juicios(f, cond, E.rel, cotasDe(D, E.mag, E.sin), objetos), busca = p?.estado === 'puede' ? '?' : 'no';
  const va = donde.find(c => c.r === busca && c.inf !== null && c.sup !== null) || donde.find(c => c.r !== 'si') || donde[0];
  if (va) E.o = va.i;
  E.grande = !donde.some(c => cabe(c.i)) || !cabe(E.o);        // si lo que dice cae fuera del tablero pequeño, el grande
}
const suelta = () => { if (E.prueba) { E.prueba = ''; otra = undefined; pintaLista(); } };        // la fórmula ya no es la de la prueba elegida

// ---- pintar
let espera, esperaTex, escribe;       // `escribe`: la casilla de número en que se está tecleando, que no se toca
const opciones = (s, xs, v) => s.replaceChildren(...xs.map(([valor, texto]) => new Option(texto, valor, false, String(valor) === String(v))));

function pintaMandos(todo) {
  for (const c of ['calc', 'si']) if (document.activeElement !== mando(c)) mando(c).value = E[c];
  for (const c of ['mag', 'rel', 'sin', 'ficha']) mando(c).value = E[c];
  for (const c of ['resta', 'grande', 'plano', 'fase']) if (mando(c)) mando(c).checked = E[c];
  for (const x of caja.querySelectorAll('[data-fijo]')) x.value = objetos[E.o].d[x.dataset.fijo];
  sitio('que').title = en(M[E.mag].que);
  const deslizan = sitio('numeros');
  const deSi = sitio('numeros-si');
  if (todo || deslizan.children.length !== f.numeros.length || deSi.children.length !== cond.numeros.length) {
    deSi.replaceChildren(...cond.numeros.map((x, k) => pieza('taller-numero-si', {k: String(k), v: String(x.v), dice: dice('numerosi', {v: x.v})})));
    deslizan.replaceChildren(...f.numeros.map((x, k) => pieza('taller-numero', {k: String(k), v: String(x.v), dice: dice('numero', {v: x.v})})));
    for (const e of ['eje0', 'eje1']) opciones(mando(e), f.numeros.map((x, k) => [k, x.v]), E[e]);
  }
  f.numeros.forEach((x, k) => {
    const [n, r] = deslizan.children[k].querySelectorAll('input');
    Object.assign(r, {min: desde(base[k]), max: desde(base[k]) + LADO - 1});
    for (const y of [n, r]) if (y.value !== String(x.v) && y !== escribe) y.value = x.v;
    for (const e of ['eje0', 'eje1']) mando(e).options[k].text = x.v;
  });
  cond.numeros.forEach((x, k) => { const y = deSi.children[k].querySelector('input'); if (y !== escribe) y.value = x.v; });
  deSi.parentElement.hidden = !cond.numeros.length;
  caja.querySelector('[data-accion=numeros]').hidden = f.numeros.length > 1;
  clearTimeout(esperaTex);
  esperaTex = setTimeout(() => {
    sitio('tex').textContent = `\\(${enTex(M[E.mag])} ${{'>=': '\\ge', '<=': '\\le', '=': '='}[E.rel]} ${f.tex}\\)`;
    componer(sitio('tex'));
  }, 140);
}

/** Lo que se sabe de un objeto y lo que dice la fórmula de él: dos frases. */
function deObjeto(k) {
  const c = casos.find(x => x.i === k), i = q.inf[k], s = q.sup[k], mag = M[E.mag].signo;
  const sabe = i === null && s === null ? dice('nada', {mag}) : i === s ? dice('exacto', {mag, v: i}) : s === null ? dice('desde', {mag, a: i}) : i === null ? dice('hasta', {mag, b: s}) : dice('entre', {mag, a: i, b: s});
  return [dice('objeto', {o: dom.rotulo(k), sabe}), ...(c ? [dice('formula', {rel: RELACION[E.rel], v: Number.isFinite(c.v) ? c.v : c.entre.every(Number.isFinite) ? c.entre.join('–') : '?', r: dice(c.r)})] : [])];
}
/** Unos cuantos objetos, por su nombre; los demás, solo contados. */
const algunos = xs => xs.slice(0, 4).map(x => dom.rotulo(x.i)).join('; ') + (xs.length > 4 ? ` ${dice('ymas', {k: xs.length - 4})}` : '');
const pasa = (i, ev, grupo) => globo(ev, i < 0 ? null : grupo?.length > 1 ? [...deObjeto(i).slice(1), dice('mismos', {k: grupo.length, xs: algunos(grupo)})] : deObjeto(i));

function pintaPie() {
  const partes = deObjeto(E.o), p = sitio('dice'), origen = sitio('origen');
  if (E.sin) partes.push(dice('pierde', {k: q.pierde}));
  p.replaceChildren();
  if (E.prueba) {
    const barra = pieza('taller-marcas').firstElementChild;
    barra.append(...Object.entries(textos.marcas).map(([clave, x]) => pieza('taller-marca', {clave, ...x})));
    for (const b of barra.children) b.setAttribute('aria-pressed', String(marcas[E.prueba]?.m === b.dataset.marca));
    p.append(barra);
  }
  p.append(partes.join(' '));
  origen.replaceChildren();
  origen.parentElement.hidden = Boolean(E.sin);
  const eslabones = D.pruebas.find(x => x.id === E.prueba)?.eslabones;
  if (eslabones) origen.append(pieza('taller-eslabones', {eslabones: eslabones.map(x => ({texto: en(x)}))}));
  if (E.sin) return;                          // la procedencia es la del cuadro completo
  const de = l => { const x = D.de?.[E.mag][l][E.o]; return x && {...D.fuentes[x[0]], i: x[0], pasos: x[1]}; }, a = de('inf'), b = de('sup');
  const cita = (clave, x) => {
    const [antes, despues] = dice(clave, {f: '\u0001'}).split('\u0001'), [entra, sale] = x.pasos ? dice(x.pasos === 1 ? 'paso' : 'pasos', {f: '\u0001', k: x.pasos}).split('\u0001') : ['', ''];
    const l = document.createElement('p');
    l.append(antes + entra, x.slug ? enlace(x.slug, en(x.texto)) : en(x.texto), `${sale}${despues}.`);
    origen.append(l);
  };
  if (a && b && a.i === b.i && a.pasos === b.pasos) cita('ambas', a);
  else { if (a) cita('abajo', a); if (b) cita('arriba', b); }
  origen.parentElement.hidden = !origen.children.length;
}

function pintaMapa() {
  lienzo.hidden = !f.numeros.length;
  caja.querySelector('[data-accion=cubo]').hidden = f.numeros.length < 3;
  if (lienzo.hidden) { sitio('lee').replaceChildren(pieza('taller-lee-linea', {texto: dice('sinnumeros')})); return; }
  const ejes = [E.eje0, E.eje1], pos = xs => ejes.map(k => xs[k] - desde(base[k]));
  plano = {...mapa(f, cond, E.rel, q, objetos, ejes, base, letras), ejes};
  pintarMapa(lienzo, plano, pos(f.numeros.map(x => x.v)), pos(base));
  const lineas = [['?', 'vivas', plano.vivas], ['si', 'sabidas', plano.sabidas], ['no', 'muertas', plano.muertas]].map(([r, t, k]) => pieza('taller-lee-linea', {r, texto: dice(t, {k})}));
  if (plano.mejor) lineas.push(pieza('taller-lee-linea', {texto: dice('mejor', {...plano.mejor, o: dom.rotulo(plano.mejor.i), vivas: plano.distintas})}));
  if (plano.bit) lineas.push(pieza('taller-lee-linea', {texto: dice('bit', {...plano.bit, mag: M[E.mag].signo, o: dom.rotulo(plano.bit.i)})}));
  sitio('lee').replaceChildren(...lineas);
  if (caja.dataset.cubo === 'si') calculaCubo();
}

// ---- el cubo: el mapa con un tercer número. La librería y el cálculo, solo si se abre
let dado, solido, vuelta = 0;
async function calculaCubo() {
  const esta = ++vuelta, otros = f.numeros.map((x, k) => k).filter(k => k !== E.eje0 && k !== E.eje1);
  if (!otros.length) return abreCubo(false);
  if (!otros.includes(E.eje2)) E.eje2 = otros[0];
  opciones(mando('eje2'), otros.map(k => [k, f.numeros[k].v]), E.eje2);
  const ejes = [E.eje0, E.eje1, E.eje2], nuevo = await cubo(f, cond, E.rel, q, objetos, ejes, base, letras, () => esta === vuelta);
  if (!nuevo) return;
  solido = {...nuevo, ejes};
  try { dado ||= await montarElCubo(); } catch { sitio('cubo').textContent = dice('sin3d'); return; }
  if (esta === vuelta) pintaCubo();
}
let trae;
const montarElCubo = () => trae ||= import('./taller-cubo.js').then(x => x.montarCubo(sitio('cubo'), pos => { E.calc = enCuadro(f, solido.ejes, base, ...pos); suelta(); pinta(); }, (pos, ev) => {
  if (!pos) return globo(ev, null);
  const texto = enCuadro(f, solido.ejes, base, ...pos), n = {si: 0, no: 0, duda: 0};
  for (const c of juicios(leer(texto, letras), cond, E.rel, q, objetos)) n[c.r === '?' ? 'duda' : c.r]++;
  globo(ev, [`${RELACION[E.rel]} ${texto.replace(/\s+/g, ' ')}`, dice('cuentas', n)]);
}));
function pintaCubo() {
  const {ejes} = solido, pos = xs => ejes.map(k => xs[k] - desde(base[k])), hasta = Number(mando('capa').value);
  dado.pinta(solido, {aqui: pos(f.numeros.map(x => x.v)), publicada: pos(base), rotulos: ejes.map(k => dice('mueve', {v: base[k]})), hasta, conSabidas: mando('sabidas').checked});
  sitio('cubo-dice').textContent = dice('cubo', {k: solido.vivos.length, v: base[ejes[2]], c: desde(base[ejes[2]]) + hasta});
}
function abreCubo(si) {
  caja.dataset.cubo = si ? 'si' : 'no';
  caja.querySelector('[data-accion=cubo]').setAttribute('aria-pressed', String(si));
  if (si) calculaCubo(); else vuelta++;
}

/** Lo rara que es la fórmula en su línea, si vive en una sola, o en el corte que se ve: entre cuántas igual de sencillas, y cuántas de ellas aguantarían también. */
let esperaRara;
function pintaRareza() {
  const s = sitio('rareza');
  if (!s) return;
  const corte = new Set(serie().map(x => x.i)), sola = new Set(casos.map(c => fijos.map(p => c.d[p.id]).join())).size === 1;
  const r = dom.forma === 'lista' ? null : rareza(casos.filter(c => sola || corte.has(c.i)).map(c => ({...c, x: c.d[eje.id]})), E.rel);
  s.replaceChildren(r ? pieza('taller-rareza', {k: String(r.aguantan), n: r.iguales.toLocaleString(idioma), ayuda: dice('rareza', {k: r.aguantan, n: r.iguales.toLocaleString(idioma), x: eje.id})}) : pieza('taller-rareza', {ayuda: dice('sinmedir')}));
}
/** Los objetos del corte: todos, o los que solo se distinguen del elegido en el primer parámetro. */
function serie() {
  if (lineal) return (dom.forma === 'lista' ? casos : objetos).map(o => ({i: o.i, x: dom.forma === 'lista' ? '' : o.d[eje.id]}));
  return Array.from({length: eje.hasta - eje.desde + 1}, (_, k) => ({i: dom.indice({...objetos[E.o].d, [eje.id]: eje.desde + k}), x: eje.desde + k}));
}
function pintaDibujos() {
  const g = F[otra], comun = {q, casos, serie: serie(), elegida: E.o, otra: g && juicios(leer(g.calc, dom.nombres), leer(g.si, dom.nombres), g.rel, q, objetos)};
  const valor = new Map(casos.map(c => [c.i, c.v])), fase = {cero: i => valor.has(i) ? recta.vale(objetos[i].d) : NaN, alto: 1}, menos = {cero: i => valor.get(i)};
  const suelo = {q, casos, dom, aqui: objetos[E.o].d, tope: E.grande ? Infinity : TOPE, resta: E.resta, elegida: E.o, rotulos: dom.parametros.map(letrero)};
  if (sitio('plano')) {
    sitio('plano').hidden = !E.plano;
    sitio('terreno').hidden = E.plano;
  }
  if (E.plano) tabla(sitio('plano'), suelo, elige, pasa); else pintarTerreno?.(suelo);
  if (sitio('nube')) nube(sitio('nube'), {casos, elegida: E.o, rotulos: [dice('eje_formula'), M[E.mag].signo]}, elige, pasa);
  if (sitio('fase')) corte(sitio('fase'), {...comun, ...fase}, elige, pasa);
  corte(sitio('corte'), {...comun, ...(E.fase ? fase : E.resta || dom.forma === 'lista' ? menos : {})}, elige, pasa);
}

/** `que`: «todo» si cambia la fórmula entera; «objeto» si solo cambia el elegido (el mapa no depende de él). */
function pinta(que = '') {
  if (!lee()) return;
  if (que !== 'objeto') { q = cotasDe(D, E.mag, E.sin); casos = juicios(f, cond, E.rel, q, objetos); }
  pintaMandos(que === 'todo');
  sitio('cuenta').replaceChildren(...Object.entries(textos.casillas).map(([r, x]) => pieza('taller-chapa', {r, n: String(casos.filter(c => c.r === r).length), ...x})));
  if (casos.length) pintaPie(); else sitio('dice').textContent = dice('vacio');
  pintaDibujos();
  clearTimeout(esperaRara);
  esperaRara = setTimeout(pintaRareza, 160);
  if (que !== 'objeto') { cancelAnimationFrame(espera); espera = requestAnimationFrame(pintaMapa); }     // lo más caro, al final: el resto ya se ha movido
  history.replaceState(null, '', `#${new URLSearchParams({...(indice.familias.length > 1 && {familia: familia.id}), f: E.ficha, ...(E.prueba && {p: E.prueba}), mag: E.mag, rel: E.rel, calc: E.calc, si: E.si, ...(dom.forma === 'lista' ? {o: objetos[E.o].nombre} : objetos[E.o].d), ...(E.sin && {sin: E.sin})})}`);
}
function elige(i) { E.o = i; pinta('objeto'); }

// ---- la lista de la izquierda
const decir = (p, desdeFicha) => pon(textos.cambios[p.cambio.que].texto, {
  mag: M[p.mag] && nombre(p.mag), otra: p.otra && en(F[p.otra === desdeFicha ? p.ficha : p.otra].nombre), a: p.cambio.a, de: (p.cambio.de || '').replace(/>=/g, '≥').replace(/<=/g, '≤'),
});
const datosPrueba = (p, ficha) => ({id: p.id, ficha, estado: p.estado, signo: textos.estados[p.estado].signo, texto: decir(p, ficha), marca: textos.marcas[marcas[p.id]?.m]?.signo, ayuda: `${en(F[p.ficha].nombre)}. ${decir(p, ficha)}. ${textos.estados[p.estado].signo} ${textos.estados[p.estado].ayuda}.`});
function filtro(donde, pruebas) {
  donde.replaceChildren(...Object.keys(textos.estados).filter(e => pruebas.some(p => p.estado === e)).map(clave => pieza('taller-boton-estado', {clave, n: String(pruebas.filter(p => p.estado === clave).length), ...textos.estados[clave]})));
  for (const b of donde.children) b.setAttribute('aria-pressed', String(b.dataset.estado === E.estado));
}
const suyas = id => D.pruebas.filter(p => p.ficha === id || p.otra === id);
function pintaLista() {
  const x = F[E.ficha], xs = suyas(x.id);
  sitio('llano').replaceChildren(`${en(x.llano)}. `, x.slug ? enlace(x.slug, en(x.fuente)) : en(x.fuente));
  filtro(sitio('filtro'), xs);
  // un desplegable por clase de prueba; abierto, el de la prueba elegida o el que se dejó abierto
  const visibles = xs.filter(p => !E.estado || p.estado === E.estado), clases = Object.keys(textos.clases).filter(k => visibles.some(p => p.clase === k));
  const elegida = xs.find(p => p.id === E.prueba)?.clase, abierta = clases.includes(elegida) ? elegida : clases.includes(E.clase) ? E.clase : clases[0];
  sitio('pruebas').replaceChildren(...clases.map(clase => {
    const de = visibles.filter(p => p.clase === clase), g = pieza('taller-clase', {clase, n: String(de.length), ...textos.clases[clase]}).firstElementChild;
    g.open = clase === abierta;
    g.querySelector('.taller-dentro').append(...de.map(p => pieza('taller-prueba', datosPrueba(p, x.id))));
    return g;
  }));
  for (const b of sitio('pruebas').querySelectorAll('.taller-prueba')) b.setAttribute('aria-pressed', String(b.dataset.id === E.prueba));
  if (caja.dataset.panorama === 'si') pintaPanorama();
}

// ---- los cruces: cada magnitud contra cada otra
let hechos;
function pintaCruces() {
  if (hechos === E.sin) return;                       // solo dependen de la obra que se quita
  hechos = E.sin;
  const ids = D.magnitudes.map(m => m.id), xs = new Map(cruces(D, E.sin, objetos).map(x => [`${x.a} ${x.b}`, x])), fila = (...hijos) => { const tr = document.createElement('tr'); tr.append(...hijos); return tr; };
  const celda = (t, hijo = '', scope = '') => { const c = document.createElement(t); c.append(hijo); if (scope) c.scope = scope; return c; }, signo = k => celda('th', M[k].signo);
  sitio('cruces').parentElement.hidden = ids.length < 2;
  sitio('cruces').replaceChildren(fila(celda('td'), ...ids.slice(1).map(signo)), ...ids.slice(0, -1).map((a, k) => fila(celda('th', M[a].signo, 'row'), ...ids.slice(1).map((b, l) => {
    const x = l >= k && xs.get(`${a} ${b}`);
    if (!x) return celda('td');
    const texto = [dice('cruce', {...x, a: M[a].signo, b: M[b].signo}), ...(x.primero ? [dice('difieren', {o: dom.rotulo(x.primero.i)})] : [])].join(' ');
    const p = pieza('taller-cruce', {a, b, r: x.no ? 'no' : x.duda ? '?' : 'si', ayuda: texto}).firstElementChild, parte = n => `${n && Math.max(12, Math.round(88 * n / objetos.length))}%`;
    p.style.setProperty('--si', x.si === objetos.length ? '100%' : parte(x.si));
    p.style.setProperty('--no', x.no === objetos.length ? '100%' : parte(x.no));
    return celda('td', p);
  }))));
}
/** «¿Son iguales?», abierta en el taller, en el objeto más pequeño en que se ve que no; si no lo hay, en uno por decidir. */
function abreCruce(a, b) {
  base = undefined;
  Object.assign(E, {mag: a, rel: '=', calc: b, si: 'True', prueba: '', eje0: 0, eje1: 1, eje2: 2});
  otra = undefined;
  const donde = juicios(leer(b, letras), leer('True', dom.nombres), '=', cotasDe(D, a, E.sin), objetos).sort((x, y) => x.peso - y.peso), va = donde.find(c => c.r === 'no') || donde.find(c => c.r === '?') || donde[0];
  E.o = va.i;
  E.grande = !cabe(E.o);
  pintaLista();
  pinta('todo');
}

// ---- las coincidencias entre fórmulas: todas, con lo que fue de cada una y de cuántas parejas salen
function pintaCruzadas() {
  const x = D.cruzadas, s = sitio('cruzadas');
  if (!x || s.children.length) return;
  const cuantas = v => x.lista.filter(c => c.veredicto === v).length;
  s.append(pieza('taller-cruzadas', {...x, coinciden: x.lista.length,
    chapas: Object.entries(textos.veredictos).filter(([v]) => cuantas(v)).map(([v, y]) => ({...y, r: y.r, n: String(cuantas(v))})),
    filas: x.lista.map((c, k) => {
      const y = textos.veredictos[c.veredicto], una = en(c.a.nombre), otra = en(c.b.nombre);
      return {k: String(k), r: y.r, signo: y.signo, texto: `${una} · ${otra}`, azar: c.forma ? `🎲 ${c.azar.toLocaleString(idioma)}` : '',
        ayuda: `${una} · ${otra}. ${y.texto}: ${en(c.llano)} ${c.forma ? dice('azar', {...c, iguales: c.iguales.toLocaleString(idioma), azar: c.azar.toLocaleString(idioma)}) : dice('sinmedir')}`};
    })}));
}
/** Las dos fórmulas de una coincidencia, una sobre otra. */
function abreCoincidencia(k) {
  const {a, b} = D.cruzadas.lista[k], [una, dos] = a.id ? [a.id, b.id] : [b.id];
  if (!una) return false;
  abrir(una);
  otra = dos;
  pintaDibujos();
  return true;
}

// ---- el panorama: todas las fórmulas y todas sus pruebas, de una vez
function pintaPanorama() {
  filtro(sitio('panorama-filtro'), D.pruebas);
  pintaCruces();
  pintaCruzadas();
  sitio('panorama').replaceChildren(...D.magnitudes.flatMap(m => {
    const fs = D.formulas.filter(x => x.mag === m.id);
    return fs.length ? [pieza('taller-grupo', {texto: nombre(m.id), ayuda: en(m.que)}), ...fs.map(x => {
      const fila = pieza('taller-fila', {id: x.id, texto: en(x.nombre), ayuda: en(x.llano)}).firstElementChild;
      fila.lastElementChild.append(...D.pruebas.filter(p => p.ficha === x.id).map(p => pieza('taller-punto', datosPrueba(p, x.id))));
      return fila;
    })] : [];
  }));
  for (const b of sitio('panorama').querySelectorAll('.taller-punto')) { b.classList.toggle('apagado', Boolean(E.estado) && b.dataset.estado !== E.estado); b.setAttribute('aria-pressed', String(b.dataset.id === E.prueba)); }
}
function panorama(si) {
  caja.dataset.panorama = si ? 'si' : 'no';
  document.querySelector('[data-accion=panorama]')?.setAttribute('aria-pressed', String(si));
  if (si) pintaPanorama(); else requestAnimationFrame(() => pinta('objeto'));
}

function cara(cual) {
  caja.dataset.cara = cual;
  for (const b of caja.querySelectorAll('.taller-caras button')) b.toggleAttribute('aria-current', b.dataset.cara === cual);
  requestAnimationFrame(() => pinta('objeto'));
}

// ---- los mandos
mando('ficha').append(...Object.entries({propias: D.formulas.filter(x => x.slug), ajenas: D.formulas.filter(x => !x.slug)}).filter(([, xs]) => xs.length).map(([k, xs]) => {
  const g = Object.assign(document.createElement('optgroup'), {label: dice(k)});
  g.append(...xs.map(x => new Option(en(x.nombre), x.id)));
  return g;
}));
opciones(mando('mag'), D.magnitudes.map(m => [m.id, nombre(m.id)]), E.mag);
for (const p of dom.forma === 'lista' ? [] : fijos) {
  const l = pieza('taller-fijo', {texto: letrero(p), id: p.id});
  opciones(l.querySelector('select'), Array.from({length: p.hasta - p.desde + 1}, (_, k) => [p.desde + k, p.desde + k]));
  sitio('fijos').append(l);
}
if (TOPE === Infinity) mando('grande')?.parentElement.remove();
mando('calc').title = [dice('escribe', {xs: dom.parametros.map(p => `${p.id}: ${en(p.nombre)}`).join('; ')}), dice('letras', {xs: Object.keys(letras).filter(k => !(k in dom.nombres)).join(', ')})].join('. ');
const familias = mando('familia');
familias.parentElement.hidden = indice.familias.length < 2;
opciones(familias, indice.familias.map(x => [x.id, en(x.nombre)]), familia.id);
familias.addEventListener('change', () => { location.hash = `familia=${familias.value}`; location.reload(); });
opciones(mando('sin'), [['', dice('todo')], ...Object.entries(D.sin || {}).map(([k, x]) => [k, x.nombre])], E.sin);

const abrir = (id, prueba) => { abre(id, prueba); pintaLista(); pinta('todo'); };
mando('ficha').addEventListener('change', e => abrir(e.target.value));
for (const c of ['mag', 'rel']) mando(c).addEventListener('change', e => { E[c] = e.target.value; suelta(); pinta(); });
mando('sin').parentElement.hidden = !Object.keys(D.sin || {}).length;
mando('sin').addEventListener('change', e => { E.sin = e.target.value; pinta(); });
sitio('fijos')?.addEventListener('change', e => elige(dom.indice({...objetos[E.o].d, [e.target.dataset.fijo]: Number(e.target.value)})));
mando('eje2').addEventListener('change', e => { E.eje2 = Number(e.target.value); calculaCubo(); });
mando('capa').addEventListener('input', () => solido && dado && pintaCubo());
mando('sabidas').addEventListener('change', () => solido && dado && pintaCubo());
for (const c of ['eje0', 'eje1']) mando(c).addEventListener('change', e => { E[c] = Number(e.target.value); pintaMapa(); });
for (const c of ['resta', 'grande', 'plano', 'fase']) mando(c)?.addEventListener('change', e => { E[c] = e.target.checked; pinta('objeto'); });
for (const c of ['calc', 'si']) mando(c).addEventListener('input', e => { E[c] = e.target.value; suelta(); pinta('todo'); });
for (const [n, campo] of [['numeros', 'calc'], ['numeros-si', 'si']]) {
  sitio(n).addEventListener('input', e => {
    const v = e.target.value;
    if (!/^-?\d{1,6}$/.test(v)) return;                 // a medio escribir
    escribe = e.target.type === 'number' ? e.target : undefined;
    E[campo] = conNumeros(campo === 'calc' ? f : cond, {[e.target.dataset.numero]: Number(v)});
    mando(campo).value = E[campo];
    suelta();
    pinta();
    escribe = undefined;
  });
  sitio(n).addEventListener('change', () => pintaMandos());          // al salir, la casilla dice lo que vale
}
/** Le pone tres números a una fórmula que no los tiene, sin cambiar lo que vale: (1·x + 0) // 1. */
function ponNumeros() {
  E.calc = `(1 * ${/^\w+$/.test(E.calc.trim()) ? E.calc.trim() : `(${E.calc.trim()})`} + 0) // 1`;
  suelta();
  Object.assign(E, {eje0: 0, eje1: 1, eje2: 2});
  pinta('todo');
}
lienzo.addEventListener('click', e => {
  E.calc = enCuadro(f, plano.ejes, base, ...enMapa(lienzo, e));
  suelta();
  pinta();
});
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.accion === 'volver') abrir(E.ficha);
  else if (b.dataset.accion === 'numeros') ponNumeros();
  else if (b.dataset.accion === 'cubo') abreCubo(caja.dataset.cubo !== 'si');
  else if (b.dataset.mira) dado?.mira(b.dataset.mira);
  else if (b.dataset.accion === 'panorama') panorama(caja.dataset.panorama !== 'si');
  else if (b.matches('.taller-caras button')) cara(b.dataset.cara);
  else if (b.dataset.marca) { marcar(E.prueba, b.dataset.marca); pintaLista(); pintaPie(); }
  else if (b.matches('.taller-chapa')) { E.estado = E.estado === b.dataset.estado ? '' : b.dataset.estado; pintaLista(); }
  else if (b.matches('.taller-cruce')) { abreCruce(b.dataset.a, b.dataset.b); panorama(false); if (estrecha.matches) cara(PRIMERA); }
  else if (b.matches('.taller-coincide')) { if (abreCoincidencia(b.dataset.k)) { panorama(false); if (estrecha.matches) cara(PRIMERA); } }
  else if (b.dataset.ficha) { abrir(b.dataset.ficha, b.dataset.id); panorama(false); if (estrecha.matches) cara(PRIMERA); }
  else if (b.matches('.menu')) { const no = caja.dataset.lista !== 'no'; caja.dataset.lista = no ? 'no' : 'si'; b.setAttribute('aria-expanded', String(!no)); pinta('objeto'); }
});
sitio('pruebas').addEventListener('toggle', e => {
  if (!e.target.open) return;
  E.clase = e.target.dataset.clase;
  for (const g of sitio('pruebas').children) if (g !== e.target) g.open = false;
}, true);
// la ficha del ratón, en el mapa
lienzo.addEventListener('pointermove', e => {
  if (!plano) return;
  const [a, b] = enMapa(lienzo, e), p = plano.puntos[b * LADO + a], texto = enCuadro(f, plano.ejes, base, a, b);
  // qué objetos la tumban: son los que ponen el borde de la zona viva
  const contra = p.no ? juicios(leer(texto, letras), cond, E.rel, q, objetos).filter(c => c.r === 'no') : [];
  globo(e, [`${RELACION[E.rel]} ${texto.replace(/\s+/g, ' ')}`, dice('cuentas', p), ...(contra.length ? [dice('contra', {xs: algunos(contra)})] : [])]);
});
lienzo.addEventListener('pointerleave', e => globo(e, null));
let ajusta;
addEventListener('resize', () => { cancelAnimationFrame(ajusta); ajusta = requestAnimationFrame(() => pinta('objeto')); });

// ---- empezar: lo que diga la dirección; si no, una fórmula que aún tiene algo abierto
const PRIMERA = caja.querySelector('.taller-caras button').dataset.cara;
abre(F[pedido.f] ? pedido.f : F[D.empieza] ? D.empieza : D.formulas[0].id, pedido.p);
if (pedido.calc && M[pedido.mag] && pedido.rel in RELACION) {
  const antes = f.numeros.map(x => x.v);
  Object.assign(E, {mag: pedido.mag, rel: pedido.rel, calc: pedido.calc, si: pedido.si || 'True'});
  base = antes;
}
if (D.sin?.[pedido.sin]) E.sin = pedido.sin;
const va = dom.forma === 'lista' ? objetos.findIndex(o => o.nombre === pedido.o) : dom.indice(Object.fromEntries(dom.parametros.map(p => [p.id, Number(pedido[p.id])])));
if (va >= 0) E.o = va;
pintaLista();
pinta('todo');
if (sitio('terreno')) pintarTerreno = await terreno(sitio('terreno'), elige, pasa);
cara(PRIMERA);

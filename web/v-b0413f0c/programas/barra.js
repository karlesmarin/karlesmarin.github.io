// encaje: web de blueprints (no investigación). Miré excovery.lemmario (botones escritos en páginas fijas): no monta barras en el navegador.
// Rellena toda barra de botones (data-barra="zona"). Qué botones, en qué orden y a qué lado: vistas/botones.json. Forma: vistas/barras.html.
// Un botón usa {campos} de los datos de su zona; si le falta uno en el texto o en el destino, NO SALE: así no hay botones que no llevan a nada.
import {traducirDatos} from './idioma.js';
import {traer} from './traer.js';
import {cargarPlantillas, pieza, rellenos} from './plantilla.js';
import {enlazar} from './bloques.js';
import {montarLeyendas} from './leyenda.js';

let def;

export async function cargarBarras() {
  const [r] = await Promise.all([traer('vistas/botones.json'), cargarPlantillas('vistas/barras.html'), montarLeyendas()]);
  if (!r.ok) throw new Error('vistas/botones.json not found');
  def = traducirDatos(await r.json());
}

export const rotulo = clave => def.botones[clave]?.texto;

/** El texto con sus {campos} puestos, o null si falta alguno. */
function poner(s, datos) {
  let falta = false;
  const x = s.replace(/\{(\w+)\}/g, (_, c) => { const v = datos[c]; if (v === undefined || v === null || v === '' || v === false) falta = true; return v ?? ''; });
  return falta ? null : x;
}

function boton(clave, datos, forma) {
  const b = def.botones[clave];
  if (!b) throw new Error(`there is no button “${clave}” in botones.json`);
  if (b.visible === false || (b.si && !datos[b.si])) return null;      // «visible»: false lo esconde en toda la web
  const texto = b.texto && poner(b.texto, datos), destino = b.destino && poner(b.destino, datos);
  if (texto === null || destino === null) return null;
  const e = pieza(forma, {signo: b.signo && poner(b.signo, datos), texto, tono: b.tono && poner(b.tono, datos), enlace: Boolean(destino), mando: !destino}).firstElementChild;
  const pulsa = e.matches('a, button') ? e : e.querySelector('a, button');
  if (destino) enlazar(pulsa, destino);
  if (b.aqui) pulsa.removeAttribute('target');
  if (b.clase) pulsa.classList.add(b.clase);
  const ayuda = b.ayuda && poner(b.ayuda, datos);
  if (ayuda) pulsa.title = ayuda;
  if (ayuda && !texto) pulsa.setAttribute('aria-label', ayuda);
  for (const [atributo, valor] of Object.entries(b.dato || {})) {
    const v = poner(valor, datos);
    if (v !== null) pulsa.setAttribute(atributo, v);
  }
  return e;
}

/** Rellena `e`, la barra de la zona `e.dataset.barra`. Un dato que es lista, con el nombre de un botón, da un botón por elemento. */
export function rellenarBarra(e, datos = {}) {
  const zona = def.barras[e.dataset.barra];
  if (!zona) throw new Error(`there is no bar “${e.dataset.barra}” in botones.json`);
  e.classList.add('barra-botones');
  e.replaceChildren();
  for (const lado of ['izq', 'centro', 'der']) {
    const botones = (zona[lado] || []).flatMap(clave => (Array.isArray(datos[clave]) ? datos[clave] : [datos]).map(d => boton(clave, d, zona.forma))).filter(Boolean);
    if (!botones.length) continue;
    const caja = pieza(zona.forma === 'boton-pastilla' ? 'barra-lado-pastillas' : 'barra-lado', {lado}).firstElementChild;
    caja.append(...botones);
    e.append(caja);
  }
  return e;
}

rellenos.barra = rellenarBarra;

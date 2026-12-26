import {conIdioma, t} from './idioma.js';
// encaje: web de blueprints. excovery.lemmario y lemmario.lab3d CONSTRUYEN los laboratorios; esto no construye ni reescribe
// ninguno: la web nueva carga la página ya publicada en un marco y, si el lab vive dentro del blueprint
// (laboratorio.html?solo-lab=N, o vacío para todos los del paper), deja a la vista solo él.
const SITIO = 'https://karlesmarin.github.io/blueprints/';
const LAB = /\/lab\/[^/?#]+\.html|\/laboratorio\.html\?solo-lab=\d*/;
// en el PC el sitio publicado se sirve en /sitio/; publicado, es el mismo origen y la dirección vale como está
export const aqui = href => location.origin === new URL(SITIO).origin ? href : href.replace(SITIO, '/sitio/');

export const laboratorio = href => href.startsWith(SITIO) && LAB.test(href) ? {tipo: 'lab', sitio: t('New tab ↗'), src: conIdioma(aqui(href))} : null;

function soloLab(doc, cual) {
  const todos = [...doc.querySelectorAll('details.b-lab')];
  const quedan = cual === '' ? todos : todos.slice(+cual, +cual + 1);
  if (!quedan.length) return;                                   // mejor la página entera que un marco vacío
  const camino = new Set();
  for (const l of quedan) for (let e = l.parentElement; e; e = e.parentElement) camino.add(e);
  const limpiar = e => {
    for (const h of e.children) {
      if (quedan.includes(h)) continue;
      if (camino.has(h)) limpiar(h);
      else if (!/^(SCRIPT|STYLE)$/.test(h.tagName)) h.style.setProperty('display', 'none', 'important');
    }
  };
  limpiar(doc.body);
  const poner = (e, estilos) => Object.entries(estilos).forEach(([k, v]) => e.style.setProperty(k, v, 'important'));
  for (const e of camino) {
    if (e === doc.documentElement) continue;
    poner(e, {display: 'block', position: 'static', height: 'auto', width: 'auto', 'max-width': 'none', margin: '0',
      padding: e === doc.body ? '12px 18px' : '0', overflow: 'visible'});
    if (e.tagName === 'DETAILS') e.open = true;
  }
  poner(doc.documentElement, {overflow: 'auto'});
  for (const l of quedan) {
    poner(l, {display: 'block'});
    l.open = true;                                              // al abrirse, el propio laboratorio arranca
  }
}

/** Un enlace del lab que sale del lab. A su propio blueprint: ya está debajo, basta cerrar la ventana. A otro sitio: va la página entera, no el marco. */
function salir(destino, src, cerrar) {
  const casa = new URL(src, location.href).pathname.replace(/(lab\/)?[^/]*$/, '');
  if (destino.pathname === casa || destino.pathname === `${casa}index.html`) cerrar();
  else location.assign(destino.href);
}

export function ponerLab(donde, src, cerrar) {
  const marco = Object.assign(document.createElement('iframe'), {title: 'Lab', className: 'marco-lab', allow: 'fullscreen'});
  marco.addEventListener('load', () => {
    const doc = marco.contentDocument;
    if (!doc) return;
    if (marco.contentWindow.location.pathname !== new URL(src, location.href).pathname)     // ha salido sin pasar por un enlace
      return salir(new URL(marco.contentWindow.location.href), src, cerrar);
    doc.addEventListener('click', e => {
      const a = e.target.closest?.('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download') || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const u = new URL(a.getAttribute('href'), doc.baseURI);
      if (!u.protocol.startsWith('http') || u.pathname === marco.contentWindow.location.pathname) return;
      e.preventDefault();
      salir(u, src, cerrar);
    });
    doc.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
    const n = /[?&]solo-lab=(\d*)/.exec(src);
    // los scripts del propio lab terminan de colgar sus mandos justo después de «load»: abrirlo antes los deja sin sitio
    if (n) setTimeout(() => marco.isConnected && soloLab(marco.contentDocument, n[1]), 700);
  });
  marco.src = src;
  donde.append(marco);
}

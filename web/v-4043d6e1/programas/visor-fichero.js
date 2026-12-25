import {t} from './idioma.js';
import {traer} from './traer.js';
// encaje: web de blueprints (no investigación, fuera de Excovery). Miré lemmario y sitecheck: no traen visor de ficheros en el navegador.
// El visor de ficheros de la ventana: números de línea, color, buscar, ajustar líneas, tamaño, copiar y descargar.
import {pieza, hueco} from './plantilla.js';
import {lenguaje, resaltar} from './resaltar.js';

let lenguajes;
const leer = () => lenguajes ??= traer('vistas/lenguajes.json').then(r => r.json());
const guardado = () => JSON.parse(localStorage.getItem('visor-fichero') || '{}');

/** El visor de `texto`. `marca`: [desde, hasta] de líneas señaladas. Devuelve {nodo, irAMarca}. */
export async function visorFichero(texto, ruta, marca) {
  const l = lenguaje(await leer(), ruta), limpio = texto.replace(/\r\n?/g, '\n').replace(/\n$/, '');
  const crudas = limpio.split('\n');
  // lo que se VE puede llevar signos (\<Rightarrow> → ⇒); copiar y descargar dan el fichero tal cual
  const lineas = resaltar(l.simbolos ? limpio.replace(/\\<(\w+)>/g, (todo, n) => l.simbolos[n] ?? todo) : limpio, l);
  const nodo = pieza('visor-fichero', {lenguaje: l.nombre, cuantas: `${lineas.length} lines`, marca: marca ? `Line ${marca[0]}` : ''}).firstElementChild;
  const ol = hueco(nodo, 'lineas');
  ol.append(...lineas.map(tramos => {
    const li = document.createElement('li');
    li.append(...tramos.map(([clase, t]) => clase ? Object.assign(document.createElement('span'), {className: clase, textContent: t}) : t));
    return li;
  }));
  if (marca) [...ol.children].slice(marca[0] - 1, marca[1]).forEach(li => li.classList.add('marcada'));
  const irA = li => li && (ol.scrollTop += li.getBoundingClientRect().top - ol.getBoundingClientRect().top - ol.clientHeight / 4);
  const irAMarca = () => irA(ol.querySelector('.marcada'));

  const boton = n => nodo.querySelector(`[data-hacer="${n}"]`);
  const ajustes = {envuelve: false, letra: 13, ...guardado()};
  const aplicar = () => {
    ol.classList.toggle('envuelve', ajustes.envuelve);
    ol.style.fontSize = `${ajustes.letra}px`;
    boton('envolver').setAttribute('aria-pressed', String(ajustes.envuelve));
    localStorage.setItem('visor-fichero', JSON.stringify(ajustes));
  };
  const hacer = {
    envolver: () => { ajustes.envuelve = !ajustes.envuelve; aplicar(); },
    menor: () => { ajustes.letra = Math.max(10, ajustes.letra - 1); aplicar(); },
    mayor: () => { ajustes.letra = Math.min(22, ajustes.letra + 1); aplicar(); },
    marca: irAMarca,
    antes: () => saltar(-1),
    despues: () => saltar(1),
    copiar: async b => {
      await navigator.clipboard.writeText(limpio);
      const dice = b.textContent;
      b.textContent = t('Copied');
      setTimeout(() => { b.textContent = dice; }, 1200);
    },
    bajar: () => {
      const a = Object.assign(document.createElement('a'), {href: URL.createObjectURL(new Blob([texto], {type: 'text/plain'})), download: ruta.split('/').pop()});
      a.click();
      URL.revokeObjectURL(a.href);
    },
  };
  nodo.addEventListener('click', e => {
    const b = e.target.closest('[data-hacer]');
    if (b) hacer[b.dataset.hacer](b);
  });

  let halladas = [], n = 0;
  const campo = nodo.querySelector('input'), cuenta = nodo.querySelector('output');
  function saltar(paso) {
    if (!halladas.length) return;
    halladas[n]?.classList.remove('aqui');
    n = (n + paso + halladas.length) % halladas.length;
    halladas[n].classList.add('aqui');
    cuenta.textContent = `${n + 1} / ${halladas.length}`;
    irA(halladas[n]);
  }
  campo.addEventListener('input', () => {
    const q = campo.value.toLowerCase();
    halladas.forEach(li => li.classList.remove('hallada', 'aqui'));
    halladas = q ? [...ol.children].filter((li, i) => `${li.textContent}\n${crudas[i]}`.toLowerCase().includes(q)) : [];
    halladas.forEach(li => li.classList.add('hallada'));
    n = 0;
    cuenta.textContent = q ? t('no match') : '';
    saltar(0);
  });
  campo.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    saltar(e.shiftKey ? -1 : 1);
  });
  aplicar();
  return {nodo, irAMarca};
}

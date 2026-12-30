// encaje: web de blueprints (no investigación). Miré excovery.lemmario (genera la web estática) y su compresor de PDF: ninguno monta en el navegador.
// La única puerta del programa común. Otra página lo importa y llama a montar():
//   import {montar} from '/web/v1/blueprint.js';   montar({datos: './datos/', paper: 'ghu-x', vista: 'completo'});
// Ocupa la página entera. `estructura(paper)` devuelve los datos sin montar nada.
import {ajustar} from './programas/rutas.js';

export const HOJAS = ['estilo', 'fichas', 'cabecera', 'panel-izquierdo', 'barras', 'centro', 'panel', 'botones-panel', 'ventana', 'tipos', 'visor-dibujo', 'bloque-vistas', 'imprimir', 'cinco', 'pdf', 'referee', 'investigacion', 'historia', 'filtro-estados', 'bloque-pestanas', 'bloque-cruces', 'ramas', 'leyenda',
  'filtros', 'guia', 'seccion', 'lectura', 'ayuda', 'cifras', 'botones', 'forma'];

export const hoja = nombre => new Promise((si, no) => {
  let intento = 1;
  const poner = antes => {
    const l = Object.assign(document.createElement('link'),
      {rel: 'stylesheet', href: new URL(`vistas/${nombre}.css`, import.meta.url).href, onload: si,
        onerror: () => intento++ < 4 ? setTimeout(poner, 300 * intento, l) : no(new Error(`Stylesheet not found: ${nombre}`))});
    antes ? antes.replaceWith(l) : document.head.append(l);              // en orden, también al reintentar: el orden de HOJAS manda en la cascada
  };
  poner();
});

export async function montar(opciones = {}) {
  ajustar(opciones);
  await Promise.all(HOJAS.map(hoja));
  await import('./programas/arranque.js');
}

export async function estructura(paper, opciones = {}) {
  ajustar(opciones);
  const datos = await import('./programas/datos.js');
  const [indice, texto] = await Promise.all([datos.paper(paper), datos.completo(paper)]);
  return {indice, texto};
}

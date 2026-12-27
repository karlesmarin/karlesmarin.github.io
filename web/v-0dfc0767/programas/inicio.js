// encaje: web de blueprints (no investigación). Miré atlas.js (la misma tarea en el Atlas: se comparte traducir-pagina.js) y excovery.publicaciones (escribe la página).
// La portada del sitio, ya escrita en inglés: le pone el botón de idioma y la traduce con datos/inicio.<idioma>.json. Forma: vistas/inicio.css.
import {idioma, ampliar} from './idioma.js';
import {traer} from './traer.js';
import {cargarBarras} from './barra.js';
import {decir, traducirPagina, barraIdioma} from './traducir-pagina.js';

await cargarBarras();
if (idioma !== 'en') {
  const r = await traer(`datos/inicio.${idioma}.json`, {cache: 'no-cache'});
  if (r.ok) ampliar(await r.json());
  traducirPagina(document.body);
  document.title = decir(document.title);
}
document.querySelector('.hero').append(barraIdioma('inicio'));

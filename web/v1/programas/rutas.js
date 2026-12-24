// encaje: web de blueprints (no investigación). Miré excovery.lemmario y excovery.mesa: generan o sirven la web en Python; no resuelven rutas en el navegador.
// Dónde están las cosas: las vistas cuelgan del programa común; los datos, de quien llama.
export const ajustes = {datos: new URL('datos/', document.baseURI), paper: '', vista: '', idioma: ''};
const APP = new URL('../', import.meta.url);

export function ajustar({datos, paper, vista, idioma} = {}) {
  if (datos) ajustes.datos = new URL(datos.endsWith('/') ? datos : `${datos}/`, document.baseURI);
  if (paper) ajustes.paper = paper;
  if (vista) ajustes.vista = vista;
  if (idioma) ajustes.idioma = idioma;
}

export function resolver(ruta) {
  if (ruta.startsWith('vistas/')) return new URL(ruta, APP).href;
  if (ruta.startsWith('datos/')) return new URL(ruta.slice(6), ajustes.datos).href;
  return ruta;
}

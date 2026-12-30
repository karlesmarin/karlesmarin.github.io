// encaje: web de blueprints (no investigación). Miré Lemmario, el comprobador de enlaces de un paper y la prueba de lector de los labs: hacen o
// prueban páginas en Python; ninguno abre el programa común en el navegador. Aquí está, una sola vez, lo que repetía cada página de entrada.
// Se publica en web/abrir.js. Una página solo dice qué quiere:
//   <script type="module" src="/web/abrir.js" data-paper="ghu-x" data-vista="mapa"></script>
// data-que="lab" abre el laboratorio; data-que="taller", el taller de fórmulas, con los datos que lleva la página en su propia carpeta (su repositorio); data-que="atlas" viste la portada de todos los blueprints, que ya está escrita en su página; data-que="inicio" y "papers" ponen el idioma en la portada del sitio y en las páginas de artículos. Sin data-paper, el paper va en la dirección (?p=).
const {paper, vista, que} = document.querySelector('script[src*="abrir.js"]').dataset;
const datos = new URL('datos/', import.meta.url).href;

// abierto desde la portada del Atlas (en su marco): ocupa la ventana, que esta página ya trae su cabecera
const enElAtlas = () => {
  try { return self !== top && /^\/blueprints\/(index\.html)?$/.test(top.location.pathname); } catch { return false; }
};

if (enElAtlas()) top.location.replace(location.href);
else {
  try {
    // la versión del programa se pregunta siempre: el navegador guarda los ficheros unos minutos y podría mezclar dos
    const r = await fetch(new URL('version.txt', import.meta.url), {cache: 'no-store'});
    if (!r.ok) throw new Error(`version.txt: ${r.status}`);
    const casa = new URL(`${(await r.text()).trim()}/`, import.meta.url);
    if (que === 'lab') await (await import(new URL('lab.js', casa))).montarLab({datos, paper});
    else if (que === 'inicio' || que === 'papers') await (await import(new URL('inicio.js', casa))).montarInicio({datos, que});
    else if (que === 'taller') await (await import(new URL('taller.js', casa))).montarTaller({datos: new URL('datos/', location.href).href});
    else if (que === 'atlas') await (await import(new URL('atlas.js', casa))).montarAtlas({datos});
    else await (await import(new URL('blueprint.js', casa))).montar({datos, paper, vista});
    sessionStorage.removeItem('abrir-otra-vez');
    delete document.documentElement.dataset.espera;     // el Atlas y la portada: ya vestidos, se enseñan
  } catch (e) {
    console.error(e);
    delete document.documentElement.dataset.espera;
    if (['atlas', 'inicio', 'papers'].includes(que)) throw e;  // esas páginas funcionan sin esta pieza: se quedan como vienen escritas
    // un programa que no llegó no se puede volver a pedir desde aquí: la página se recarga sola, una vez
    if (!sessionStorage.getItem('abrir-otra-vez')) {
      sessionStorage.setItem('abrir-otra-vez', '1');
      await new Promise(seguir => setTimeout(seguir, 1200));
      location.reload();
      await new Promise(() => {});
    }
    sessionStorage.removeItem('abrir-otra-vez');
    const p = document.createElement('p');
    p.textContent = `This page could not be loaded (${e.message}). Reload it in a moment.`;
    document.querySelector('.previo')?.classList.remove('previo');      // fuera el reloj; queda a la vista el título y la lista de resultados
    document.body.prepend(p);
  }
}

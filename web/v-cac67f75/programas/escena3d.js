// encaje: web de blueprints (no investigación): la escena 3D con luz y sombra de verdad, en la tarjeta gráfica. Una sola para todo: el cubo del taller, los labs nuevos y las figuras de los papers
// (excovery.figuras_luz la abre sin ventana). Miré excovery.lemmario.lab3d (lab3d.js: pinta en un lienzo 2D; se queda para los labs hechos con él), excovery.figuras_3d (vectorial, sin luz) y blueprints_web.mapas (2D).
// Usa Three.js 0.188 (MIT), una sola copia en blueprints_web/ajenos/, que se pide solo al abrir una escena. Se pinta cuando algo cambia, no a todas horas. Los colores se los dan; la luz está en vistas/luz.json.
const DE = new URL('../../three-0.188/', import.meta.url).href;

/** Una escena que cabe en una esfera de radio `radio`, centrada en el origen, con y hacia arriba. `plana`: sin perspectiva, para poder medir. `suelo`: a qué altura cae la sombra (null: no hay suelo). */
export async function abrirEscena(caja, {radio = 20, plana = false, suelo = null, girable = true, sombra = 2048} = {}) {
  const [T, {OrbitControls}, luz] = await Promise.all([import(`${DE}three.module.js`), import(`${DE}OrbitControls.js`), fetch(new URL('../vistas/luz.json', import.meta.url)).then(r => r.json())]);
  const motor = new T.WebGLRenderer({antialias: true, alpha: true}), escena = new T.Scene();
  motor.shadowMap.enabled = true;
  motor.shadowMap.type = T.PCFShadowMap;
  motor.setPixelRatio(Math.min(devicePixelRatio, 4));
  caja.replaceChildren(motor.domElement);
  const ojo = plana ? new T.OrthographicCamera() : new T.PerspectiveCamera(32, 1, radio / 20, radio * 20);
  escena.add(new T.HemisphereLight(luz.cielo, luz.tierra, luz.ambiente));
  const sol = new T.DirectionalLight(luz.sol, luz.fuerza);
  sol.position.set(...luz.desde.map(x => x * radio));
  sol.castShadow = true;
  sol.shadow.mapSize.set(sombra, sombra);
  Object.assign(sol.shadow.camera, {left: -1.3 * radio, right: 1.3 * radio, top: 1.3 * radio, bottom: -1.3 * radio, near: radio / 20, far: 5.5 * radio});
  sol.shadow.normalBias = 0.002 * radio;
  escena.add(sol);
  if (suelo !== null) {
    const s = new T.Mesh(new T.PlaneGeometry(6 * radio, 6 * radio), new T.ShadowMaterial({opacity: luz.sombra}));
    s.rotation.x = -Math.PI / 2;
    s.position.y = suelo;
    s.receiveShadow = true;
    escena.add(s);
  }
  let rayo, mandos = null;
  const ahora = () => motor.render(escena, ojo), pide = () => { cancelAnimationFrame(rayo); rayo = requestAnimationFrame(ahora); };
  if (girable) {
    mandos = new OrbitControls(ojo, motor.domElement);
    mandos.enablePan = false;
    mandos.minDistance = radio;
    mandos.maxDistance = 6.5 * radio;
    mandos.addEventListener('change', pide);
  }

  function mide() {
    const {clientWidth: w, clientHeight: h} = caja;
    if (!w || !h) return;
    motor.setSize(w, h);
    if (plana) {
      const alto = radio * Math.max(1, h / w), ancho = alto * w / h;
      Object.assign(ojo, {left: -ancho, right: ancho, top: alto, bottom: -alto, near: -8 * radio, far: 8 * radio});
    } else {
      ojo.aspect = w / h;
      ojo.fov = w < h ? 46 : 32;                    // en el móvil, la escena entera cabe a lo ancho
    }
    ojo.updateProjectionMatrix();
    pide();
  }
  new ResizeObserver(mide).observe(caja);

  const pintura = (color, x = {}) => new T.MeshStandardMaterial({color, roughness: luz.aspereza, metalness: luz.metal, ...(x.alfa < 1 && {transparent: true, opacity: x.alfa, depthWrite: false})});
  const FORMAS = {
    cubos: () => new T.BoxGeometry(1, 1, 1),
    bolas: () => new T.SphereGeometry(0.5, 32, 20),
    puntos: () => new T.SphereGeometry(0.5, 8, 6),
  };
  /** Las piezas que se saben poner; cada una devuelve lo que hay que quitar después. */
  const PIEZAS = {
    /** muchas iguales de forma: `forma`: cubos, bolas o puntos; `en`: centros; `medida`: un número, o [ancho, alto, fondo] de cada una en `medidas`; `color`, o uno por pieza en `colores`. */
    muchas({forma = 'cubos', en, medida = 1, medidas, color = luz.pieza, colores, alfa = 1, da = true}) {
      const m = new T.InstancedMesh(FORMAS[forma](), pintura(colores ? luz.cielo : color, {alfa}), en.length), lugar = new T.Matrix4(), tinte = new T.Color();
      en.forEach(([x, y, z], i) => {
        const [a, b, c] = medidas ? medidas[i] : [medida, medida, medida];
        m.setMatrixAt(i, lugar.makeScale(a, b, c).setPosition(x, y, z));
        if (colores) m.setColorAt(i, tinte.set(colores[i]));
      });
      m.castShadow = m.receiveShadow = da;
      return m;
    },
    /** un poliedro por sus vértices y sus caras (listas de vértices, vistas desde fuera en sentido contrario al reloj); con `alfa`, se ve lo de dentro. */
    poliedro({vertices, caras, color = luz.pieza, alfa = 1}) {
      const g = new T.BufferGeometry(), van = caras.flatMap(c => c.slice(2).flatMap((_, k) => [c[0], c[k + 1], c[k + 2]]));
      g.setAttribute('position', new T.Float32BufferAttribute(van.flatMap(i => vertices[i]), 3));
      g.computeVertexNormals();
      const m = new T.Mesh(g, pintura(color, {alfa}));
      m.castShadow = alfa === 1;
      m.receiveShadow = true;
      return m;
    },
    /** una curva con grosor que pasa por los puntos; `recta`: quebrada, sin suavizar. */
    tubo({puntos, radio: r = 0.05, color = luz.pieza, cerrado = false, recta = false}) {
      const ps = puntos.map(p => new T.Vector3(...p)), camino = recta ? new T.CurvePath() : new T.CatmullRomCurve3(ps, cerrado);
      if (recta) ps.slice(1).forEach((p, k) => camino.add(new T.LineCurve3(ps[k], p)));
      const m = new T.Mesh(new T.TubeGeometry(camino, Math.max(12, 8 * puntos.length), r, 12, cerrado), pintura(color));
      m.castShadow = m.receiveShadow = true;
      return m;
    },
    /** las aristas de una caja; `encima`: se ven aunque queden dentro de otra cosa. */
    aristas({en = [0, 0, 0], medida, color = luz.raya, encima = false}) {
      const caja_ = new T.BoxGeometry(...(Array.isArray(medida) ? medida : [medida, medida, medida])), m = new T.LineSegments(new T.EdgesGeometry(caja_), new T.LineBasicMaterial({color, depthTest: !encima}));
      caja_.dispose();
      m.position.set(...en);
      if (encima) m.renderOrder = 2;
      return m;
    },
    /** un letrero que mira siempre a quien mira. En una figura de papel no se usa: los rótulos se ponen vectoriales, con `cae`. */
    letrero({texto, en, alto = radio / 10, color = luz.raya, letra = 'sans-serif'}) {
      const l = document.createElement('canvas'), c = l.getContext('2d'), fuente = `600 44px ${letra}`;
      c.font = fuente;
      Object.assign(l, {width: Math.ceil(c.measureText(texto).width) + 16, height: 60});
      Object.assign(c, {font: fuente, fillStyle: color, textBaseline: 'middle'});
      c.fillText(texto, 8, 31);
      const s = new T.Sprite(new T.SpriteMaterial({map: Object.assign(new T.CanvasTexture(l), {colorSpace: T.SRGBColorSpace}), depthTest: false}));
      s.scale.set(l.width / 60 * alto, alto, 1);
      s.position.set(...en);
      s.renderOrder = 3;
      return s;
    },
  };
  const linea = new T.Raycaster();

  return {
    lienzo: motor.domElement, mide, pide,
    /** Pone una pieza {tipo, …} y la devuelve. */
    pon({tipo, ...x}) { const m = PIEZAS[tipo](x); escena.add(m); return m; },
    quita(xs) { for (const x of xs) { escena.remove(x); x.material.map?.dispose(); x.material.dispose(); if (!x.isSprite) x.geometry.dispose(); x.dispose?.(); } return []; },
    /** Desde dónde se mira: una dirección, y a qué distancia (en radios). */
    mira([x, y, z], lejos = 3.75) {
      const l = Math.hypot(x, y, z);
      ojo.position.set(x / l * lejos * radio, y / l * lejos * radio, z / l * lejos * radio);
      ojo.lookAt(0, 0, 0);
      mandos?.update();
      pide();
    },
    /** Qué hay bajo el ratón entre esas piezas: {pieza, n} (n, cuál de las muchas), o null. */
    bajo(ev, piezas) {
      const r = motor.domElement.getBoundingClientRect();
      linea.setFromCamera(new T.Vector2((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2), ojo);
      const [da] = linea.intersectObjects(piezas);
      return da ? {pieza: da.object, n: da.instanceId} : null;
    },
    /** En qué sitio del dibujo cae un punto: [x, y] de 0 a 1, desde abajo a la izquierda. */
    cae(p) { ojo.updateMatrixWorld(); const v = new T.Vector3(...p).project(ojo); return [(v.x + 1) / 2, (v.y + 1) / 2]; },
    /** El dibujo de ahora mismo, como PNG con el fondo transparente. */
    png() { ahora(); return motor.domElement.toDataURL('image/png'); },
  };
}

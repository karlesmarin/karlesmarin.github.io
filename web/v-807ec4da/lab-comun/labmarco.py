# encaje: web de blueprints: lo común de TODOS los laboratorios con cálculo en Python, una sola copia (corre en Pyodide y en local).
# Miré labkit.py (excovery.lemmario, también copia única: solo dibuja) y labweb (prueba labs ya montados): ninguno pone los textos, los
# colores por nombre, la lectura de las entradas ni los errores, que hasta ahora repetía cada lab. Pruebas: tests/test_labmarco.py.
"""El marco de un laboratorio: vista / programa / datos.

    lab = Marco('ducci4')                 # lee ducci4_textos.json, ducci4_vista.json (si está) y labcolores.json
    def run_x(crudo):
        return lab.correr(crudo, {'p': entero(3, 10**6, primo=True), 'n': entero(3, 90)}, cuentas.x, vistas.x)

`correr` lee y valida las entradas, llama a cuentas(**entradas) y le da su resultado a vista(lab, datos), que devuelve
{'texto': [...], 'figuras': [...], 'tabla': (cabecera, filas)}: cada elemento de `texto` es un párrafo.
Los textos salen de lab.t('clave', nombre=valor), los colores de lab.color('nombre')."""
import json
import os
import re
import sys
from fractions import Fraction

import labkit

HUECO = re.compile(r'\{([a-z_]\w*)\}')


class Aviso(ValueError):
    """Una entrada que no vale: se enseña al lector tal cual, sin traza."""
    def __init__(self, clave, **v):
        super().__init__(clave)
        self.clave, self.valores = clave, v


def es_primo(n):
    """Exacto para n < 3.3·10^24 (Miller-Rabin con las trece primeras bases primas)."""
    bases = (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41)
    if n < 2:
        return False
    for q in bases:
        if n % q == 0:
            return n == q
    d, s = n - 1, 0
    while d % 2 == 0:
        d, s = d // 2, s + 1
    for a in bases:
        x = pow(a, d, n)
        if x in (1, n - 1):
            continue
        for _ in range(s - 1):
            x = x * x % n
            if x == n - 1:
                break
        else:
            return False
    return True


# ---------- entradas: cada una es una función (nombre, texto) → valor ----------

def entero(menor=None, mayor=None, primo=False, impar=False):
    def leer(nombre, texto):
        try:
            v = int(''.join(str(texto).split()))
        except ValueError:
            raise Aviso('comun_no_entero', nombre=nombre, valor=str(texto))
        if menor is not None and v < menor:
            raise Aviso('comun_menor', nombre=nombre, valor=v, menor=menor)
        if mayor is not None and v > mayor:
            raise Aviso('comun_mayor', nombre=nombre, valor=v, mayor=mayor)
        if impar and v % 2 == 0:
            raise Aviso('comun_no_impar', nombre=nombre, valor=v)
        if primo and not es_primo(v):
            raise Aviso('comun_no_primo', nombre=nombre, valor=v)
        return v
    return leer


def enteros(menor=None, mayor=None, maximo=40):
    """Una lista separada por comas o espacios."""
    uno = entero(menor, mayor)

    def leer(nombre, texto):
        partes = str(texto).replace(',', ' ').replace(';', ' ').split()
        if not partes or len(partes) > maximo:
            raise Aviso('comun_lista', nombre=nombre, maximo=maximo)
        return [uno(nombre, x) for x in partes]
    return leer


def opcion(*valores):
    def leer(nombre, texto):
        v = str(texto).strip()
        if v not in valores:
            raise Aviso('comun_opcion', nombre=nombre, valor=v, opciones=', '.join(valores))
        return v
    return leer


# ---------- números como se escriben ----------

def numero(x, cifras=6):
    """Entero y fracción, exactos; decimal, con `cifras` significativas. Un resto de redondeo se escribe 0, no -3.4e-17."""
    if isinstance(x, Fraction):
        return str(x.numerator) if x.denominator == 1 else f'{x.numerator}/{x.denominator}'
    if isinstance(x, int):
        return str(x)
    return '0' if abs(x) < 1e-12 else f'{x:.{cifras}g}'


def _json(nombre, obligatorio=True):
    """El fichero, junto al programa (navegador) o en cualquier carpeta de sys.path (pruebas en local)."""
    for carpeta in ('.', os.path.dirname(os.path.abspath(__file__)), *sys.path):
        f = os.path.join(carpeta, nombre)
        if os.path.isfile(f):
            with open(f, encoding='utf-8') as h:
                return json.load(h)
    if obligatorio:
        raise ValueError(f'no encuentro {nombre} junto al programa ni en sys.path')
    return {}


def _pagina():
    """(idioma, función que recibe el resultado en inglés) si se corre dentro de la web; fuera, None."""
    try:
        from js import document, traducirCalculo
    except ImportError:
        return None
    return str(document.documentElement.lang), traducirCalculo


class Marco:
    def __init__(self, prefijo, idioma='en'):
        self.idioma = idioma                               # el del texto que leen los veredictos; la página puede pedir otro (correr)
        self.textos = {}
        for f in (_json('labcomun_textos.json'), _json(f'{prefijo}_textos.json')):
            for grupo in f.values():
                if repes := self.textos.keys() & grupo.keys():
                    raise ValueError(f'claves de texto repetidas: {sorted(repes)}')
                self.textos.update(grupo)
        self.vista = _json(f'{prefijo}_vista.json', obligatorio=False)
        self.colores = {**_json('labcolores.json'), **self.vista.get('colores', {})}

    def t(self, clave, **v):
        """El texto de esa clave con sus huecos llenos. Clave que no existe, hueco de más o de menos: error, no un texto a medias."""
        s = self.textos[clave][self.idioma]
        if set(HUECO.findall(s)) != set(v):
            raise KeyError(f'«{clave}» pide {sorted(set(HUECO.findall(s)))} y recibe {sorted(v)}')
        return HUECO.sub(lambda m: v[m[1]] if isinstance(v[m[1]], str) else numero(v[m[1]]), s)

    def color(self, nombre):
        c = self.colores[nombre]
        return c['color'] if isinstance(c, dict) else c

    def correr(self, crudo, entradas, cuentas, vista):
        """La cuenta se hace una vez. Se escribe en inglés, que es lo que leen los veredictos, y además en el idioma de la página si es otro."""
        dado, funcion = json.loads(crudo), sys._getframe(1).f_code.co_name       # el run_… que llama: con ese nombre lo guarda la página
        datos = aviso = None
        try:
            datos = cuentas(**{k: leer(k, dado.get(k, '')) for k, leer in entradas.items()})
        except Aviso as e:
            aviso = e

        def escrito():
            try:
                if aviso:
                    raise aviso
                r = vista(self, datos)
            except Aviso as e:
                return labkit.error(self.t(e.clave, **e.valores))
            tabla = r.get('tabla')
            return labkit.result('\n\n'.join(r['texto']), r.get('figuras', ()), labkit.table(*tabla) if tabla else None)
        salida, pagina = escrito(), _pagina()
        if not pagina:
            return salida
        pagina[1](salida, funcion)
        if pagina[0] == self.idioma:
            return salida
        base, self.idioma = self.idioma, pagina[0]
        try:
            return escrito()
        finally:
            self.idioma = base

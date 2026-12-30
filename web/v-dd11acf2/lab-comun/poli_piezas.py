# encaje: piezas de escritura comunes a los laboratorios de jacobi-newton y newton-inequalities (antes, dentro de jn_vistas). Miré raices_piezas (_menos, _donde: números
# sueltos y puntos críticos), bsr_ejes (con_signo) y seg_piezas (_factores, _lista): ninguna escribe un polinomio ni acorta un número para un rótulo. Lo que da el catálogo de
# excovery (schur_newton, sos_cara_newton, vitrina_candidatos, persistencia cuadrática) es otra cosa: aquí solo se escribe texto dentro del navegador.
"""No calculan nada del artículo.

    _n _corto    un número, con su signo menos; lo mismo, corto para un rótulo          _poli       un polinomio, de menor a mayor grado o al revés
    _tam         las medidas de un panel en el fichero de la vista                      _marco3d    esquinas invisibles de una escena"""
import labkit
from labmarco import numero
from seg_piezas import ALTO


def _n(x, cifras=5):
    return numero(x, cifras).replace('-', '−')


def _corto(x):
    """Lo que cabe en un rótulo: exacto si es breve; si no, redondeado."""
    s = _n(x)
    return s if len(s) < 8 else _n(float(x), 4)


def _poli(p, x, baja=False):
    """p, de menor a mayor grado; baja: escrito empezando por el grado mayor."""
    s, orden = '', list(enumerate(p))
    for k, c in reversed(orden) if baja else orden:
        if c:
            v = _n(abs(c))
            u = '' if not k else x if k == 1 else x + str(k).translate(ALTO)
            s += (' − ' if c < 0 else ' + ') + ('' if k and abs(c) == 1 else f'({v})' if k and '/' in v else v) + u
    return '0' if not s else s[3:] if s.startswith(' + ') else '−' + s[3:]


def _tam(lab, cual):
    return lab.vista['tamanos'][cual]


def _marco3d(lab, z0, z1, lado=1.15):
    """Dos esquinas invisibles, para que nada se corte y la escala no cambie con el deslizador."""
    return labkit.points3([[-lado, -lado, z0], [lado, lado, z1]], '', lab.color('papel'), 1, opacity=0)

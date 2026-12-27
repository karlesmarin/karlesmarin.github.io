# encaje: piezas pequeñas de forma, comunes a los laboratorios de budan-fourier y virtual-roots (antes, dentro de bf_vistas). Miré labrelieve
# (piezas 2D), labkit (piezas 3D sueltas) y bsr_ejes (ejes y leyendas): ninguna escribe un punto crítico ni monta una escena con su leyenda.
"""No calculan nada del artículo.

    _si _menos _donde _igual    escribir sí/no, un número o un punto crítico      _valor     p(x) en coma flotante, para dibujar
    _cara _escena               una cara 3D; una escena 3D con su leyenda         _figuras   las figuras de un panel, en su orden"""
import labkit

NOMBRES = ['p', 'p′', 'p″', 'p‴', 'p⁽⁴⁾', 'p⁽⁵⁾', 'p⁽⁶⁾']


def _si(lab, b):
    return lab.t('comun_si' if b else 'comun_no')


def _figuras(lab, cual, hechas):
    return [hechas[k] for k in lab.vista['paneles'][cual]]


def _menos(x):
    return str(x).replace('-', '−')


def _donde(c):
    """El punto crítico, exacto si lo es y redondeado si no."""
    return _menos(c['x']) if c['exacto'] and c['x'].denominator < 1000 else '≈ ' + _menos(f'{float(c["x"]):.4g}')


def _igual(c):
    s = _donde(c)
    return s if s.startswith('≈') else '= ' + s


def _valor(p, x):
    s = 0.
    for c in reversed(p):
        s = s * x + float(c)
    return s


def _cara(lado, enfrente, color, opaca=1.):
    """Un cuadrilátero 3D dado por dos lados opuestos."""
    return dict(type='surface', grid=[lado, enfrente], name='', color=color, opacity=opaca)


def _escena(lab, cual, piezas, claves, titulo, ejes):
    """claves: (texto, color) de la leyenda."""
    piezas += [labkit.points3([], lab.t(texto), lab.color(color)) for texto, color in claves]
    f = labkit.three_d(piezas, titulo, ejes)
    f['zoom'] = lab.vista['tamanos'][cual]['zoom']
    return f

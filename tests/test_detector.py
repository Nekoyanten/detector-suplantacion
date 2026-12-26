import json
from pathlib import Path

import numpy as np
import pytest

from detector import evaluar as ev
from detector.rasgos import perfil, rasgos

DOCS = Path(__file__).resolve().parent.parent / "docs"


def inventar(personas=10, semilla=0):
    """Personas inventadas: cada una con su ritmo y una variación pequeña."""
    r = np.random.default_rng(semilla)
    base = r.normal(-2, 0.4, (personas, 1, 21))
    t = np.exp(base + r.normal(0, 0.12, (personas, 400, 21)))
    return t[..., :11], t[..., 11:]


def test_error_igual_en_casos_conocidos():
    assert ev.error_igual([1, 2, 3], [7, 8, 9]) == pytest.approx(0)
    assert ev.error_igual([1, 2, 3, 6], [5, 7, 8, 9]) == pytest.approx(0.25)


def test_error_igual_al_azar_es_la_mitad():
    r = np.random.default_rng(1)
    assert ev.error_igual(r.normal(size=5000), r.normal(size=5000)) == pytest.approx(0.5, abs=0.02)


def test_un_intento_igual_al_registro_no_tiene_diferencias():
    reg = np.tile([0.1, 0.2, 0.15], (10, 1))
    x = rasgos(reg, reg, reg[:1], reg[:1])[0]
    assert x == pytest.approx([0, 1, 0, 0], abs=1e-5)


def test_con_muestras_identicas_la_variacion_no_es_cero():
    assert (perfil(np.full((10, 3), 0.1))[1] > 0).all()


def test_ninguna_persona_evaluada_participa_en_el_entrenamiento(monkeypatch):
    x, m = ev.comparaciones(*inventar(), 10)
    vistos, real = [], ev.entrenar
    monkeypatch.setattr(ev, "entrenar", lambda a, b: vistos.append(set(b[:, :2].ravel())) or real(a, b))
    _, evaluados = ev.fuera_de_muestra(x, m)
    grupo = np.random.default_rng(0).permutation(10) % ev.GRUPOS
    assert len(vistos) == ev.GRUPOS
    for g, usados in enumerate(vistos):
        assert not usados & set(np.where(grupo == g)[0])
    assert set(evaluados[:, 0]) == set(range(10))


def test_distingue_personas_inventadas_y_no_distingue_copias():
    puntaje, m = ev.promediar(*ev.fuera_de_muestra(*ev.comparaciones(*inventar(), 10)))
    assert ev.error_por_cuenta(puntaje, m).mean() < 0.05
    pulsos, pasos = inventar(1)
    iguales = np.random.default_rng(2).permuted(np.repeat(np.concatenate([pulsos, pasos], 2), 10, 0), axis=1)
    puntaje, m = ev.promediar(*ev.fuera_de_muestra(*ev.comparaciones(iguales[..., :11], iguales[..., 11:], 10)))
    assert ev.error_por_cuenta(puntaje, m).mean() > 0.3


def test_el_modelo_publicado_tiene_pesos_con_sentido():
    a, b, c, d = json.loads((DOCS / "modelo.json").read_text(encoding="utf-8"))["pesos"]
    assert a < 0 and b > 0 and c < 0 and d < 0  # más diferencia, menos confianza; más parecido, más

"""Reproduce el estudio y actualiza la demo:  python -m detector"""
import json

import numpy as np

from . import datos, evaluar as ev
from .rasgos import NOMBRES, rasgos

DOCS = datos.RAIZ / "docs"
REGISTRO = 10  # veces que la persona escribe la frase para registrarse


def guardar(nombre, contenido):
    (DOCS / nombre).write_text(json.dumps(contenido, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def main():
    print("1. Datos")
    datos.descargar()
    tiempos, columnas = datos.cargar()
    pulsos, pasos = datos.separar(tiempos, columnas)

    print("2. Resultado publicado")
    copia = ev.referencia(tiempos, 200).mean()
    print(f"   Error con 200 muestras: {copia:.2%} (el estudio reporta 9,62 %)")
    if abs(copia - 0.0962) > 0.0005:
        raise SystemExit("No coincide con el estudio original. Revisa los datos antes de seguir.")

    print("3. Pocas muestras y personas nuevas")
    curva = []
    for n in (5, 10, 20, 50):
        x, m = ev.comparaciones(pulsos, pasos, n)
        uno = ev.fuera_de_muestra(x, m)
        tres = ev.promediar(*uno)
        ref, uno_ = ev.referencia(tiempos, n), ev.error_por_cuenta(*uno)
        curva.append({"muestras": n, "referencia": ref.mean(), "modelo": uno_.mean(), "tres": ev.error_por_cuenta(*tres).mean()})
        print(f"   {n:>2} muestras: referencia {ref.mean():.1%}, modelo {uno_.mean():.1%}, con 3 intentos {curva[-1]['tres']:.1%}")
        if n == REGISTRO:
            final, mejora = (x, m, tres), ev.intervalo(ref - uno_)
    x, m, (puntaje, caso) = final
    error = {f"{i}{j}": ev.error_por_cuenta(puntaje, caso, i, j).mean() for i in (0, 1) for j in (2, 3)}
    print(f"   Mejora frente a la referencia: entre {mejora[0]:.1%} y {mejora[1]:.1%} (95 %)")
    print(f"   Con 3 intentos: mismo día {error['02']:.1%}, otro día {error['12']:.1%}, otro día e impostor con práctica {error['13']:.1%}")

    print("4. Modelo para la demo")
    modelo = ev.entrenar(x, m)
    escala, regresion = modelo[0], modelo[1]
    pesos = regresion.coef_[0] / escala.scale_
    sesgo = float(regresion.intercept_[0] - (pesos * escala.mean_).sum())
    for nombre, w in zip(NOMBRES, regresion.coef_[0]):
        print(f"   {w:+.2f}  {nombre}")
    pasa = lambda c, *tipos: float((puntaje[np.isin(caso[:, 2], tipos)] >= c).mean())
    tasas = [{"corte": float(c), "hoy": 1 - pasa(c, 0), "otro": 1 - pasa(c, 1), "impostor": pasa(c, 2, 3)}
             for c in np.round(np.arange(-3, 4.01, 0.1), 1)]
    corte = min(tasas, key=lambda t: abs(t["impostor"] - 0.10))["corte"]  # deja pasar a 1 de cada 10 impostores
    guardar("modelo.json", {"pesos": pesos.tolist(), "sesgo": sesgo, "corte": corte, "registro": REGISTRO, "seguidos": ev.SEGUIDOS})
    guardar("resultados.json", {"publicado": copia, "curva": curva, "mejora": mejora, "error": error, "tasas": tasas, "personas": len(tiempos)})

    # Un caso del estudio, para ver la demo sin teclado: el más cercano al error típico.
    p = lambda u, v, a: modelo.decision_function(rasgos(pulsos[u, :REGISTRO], pasos[u, :REGISTRO], pulsos[v, a:a + 3], pasos[v, a:a + 3])).mean()
    dueños = np.array([p(u, u, 200) for u in range(len(pulsos))])
    u = int(np.argsort(np.abs(dueños - np.median(puntaje[caso[:, 2] == 1])))[0])
    otros = np.array([p(u, v, 0) if v != u else np.nan for v in range(len(pulsos))])
    v = int(np.nanargmin(np.abs(otros - np.median(puntaje[caso[:, 2] == 2]))))
    toma = lambda i, a, b: [{"pulsos": pulsos[i, k].tolist(), "pasos": pasos[i, k].tolist()} for k in range(a, b)]
    guardar("caso.json", {"teclas": [".", "t", "i", "e", "5", "R", "o", "a", "n", "l", "↵"], "registro": toma(u, 0, REGISTRO),
                          "dueño": toma(u, 200, 203), "otra": toma(v, 0, 3), "puntajes": {"dueño": float(dueños[u]), "otra": float(otros[v])}})
    t = next(t for t in tasas if t["corte"] == corte)
    print(f"   Corte {corte}: rechaza al dueño {t['hoy']:.0%} el mismo día y {t['otro']:.0%} otro día; acepta a un impostor {t['impostor']:.0%}")


if __name__ == "__main__":
    main()

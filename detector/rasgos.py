"""Convierte un intento en cuatro números que dicen qué tanto se aparta del ritmo registrado.

No dependen de la frase ni de la persona: por eso un modelo entrenado con unas personas sirve
para otras. docs/detector.js repite estas cuentas en el navegador y las pruebas comparan ambos.
"""
import numpy as np

NOMBRES = ["diferencia media en los pulsos", "parecido de los pulsos", "diferencia media en los pasos", "los dos pasos más distintos"]
RUIDO, PESO = 0.15, 5  # con pocas muestras, la variación se acerca a un valor común


def perfil(muestras):
    """Centro y variación de cada tiempo, en escala logarítmica."""
    m = np.log(np.clip(muestras, 0.01, 3))
    centro = np.median(m, axis=0)
    variacion = np.abs(m - centro).mean(axis=0)
    return centro, (variacion * len(m) + RUIDO * PESO) / (len(m) + PESO)


def diferencias(muestras, intentos):
    """Cuántas veces su variación normal se aparta cada tiempo."""
    centro, escala = perfil(muestras)
    return np.abs(np.log(np.clip(intentos, 0.01, 3)) - centro) / escala


def parecido(muestras, intentos):
    """Correlación con el ritmo registrado: 1 es la misma forma, aunque escriba más rápido o lento."""
    centro = perfil(muestras)[0]
    t = np.log(np.clip(intentos, 0.01, 3))
    dt, dc = t - t.mean(axis=1, keepdims=True), centro - centro.mean()
    return (dt * dc).sum(axis=1) / np.sqrt((dt**2).sum(axis=1) * (dc**2).sum() + 1e-9)


def rasgos(pulsos_reg, pasos_reg, pulsos, pasos):
    a, b = diferencias(pulsos_reg, pulsos), diferencias(pasos_reg, pasos)
    return np.stack([np.minimum(a, 6).mean(axis=1), parecido(pulsos_reg, pulsos), np.minimum(b, 6).mean(axis=1),
                     np.minimum(np.sort(b, axis=1)[:, -2:].mean(axis=1), 12)], axis=1)

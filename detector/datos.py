"""Descarga y prepara los tiempos de escritura de 51 personas (Killourhy y Maxion, 2009)."""
import hashlib
from pathlib import Path

import numpy as np
import pandas as pd

RAIZ = Path(__file__).resolve().parent.parent
RUTA = RAIZ / "datos" / "DSL-StrongPasswordData.csv"
URL = "https://www.cs.cmu.edu/~keystroke/DSL-StrongPasswordData.csv"
MD5 = "470235f96568f28f9ea0da62234ec857"  # publicado en la página del estudio


def descargar():
    if not RUTA.exists():
        import requests
        r = requests.get(URL, timeout=60)
        r.raise_for_status()
        RUTA.parent.mkdir(exist_ok=True)
        RUTA.write_bytes(r.content)
    if hashlib.md5(RUTA.read_bytes()).hexdigest() != MD5:
        raise ValueError(f"{RUTA.name} no es el archivo original. Bórralo y ejecuta de nuevo.")


def cargar():
    """Devuelve (tiempos, columnas): 51 personas × 400 intentos × 31 tiempos en segundos."""
    d = pd.read_csv(RUTA).sort_values(["subject", "sessionIndex", "rep"], kind="stable")
    columnas = list(d.columns[3:])
    tiempos = d[columnas].to_numpy().reshape(d.subject.nunique(), 400, len(columnas))
    return tiempos, columnas


def separar(tiempos, columnas):
    """Parte cada intento en pulsos (cuánto se sostiene cada tecla) y pasos (de una tecla a la siguiente)."""
    toma = lambda pre: np.array([i for i, c in enumerate(columnas) if c.startswith(pre)])
    return tiempos[..., toma("H.")], tiempos[..., toma("DD.")]

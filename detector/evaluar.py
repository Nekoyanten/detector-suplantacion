"""Mide el detector como se usaría: pocas muestras, otros días y personas que el modelo no vio."""
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from .rasgos import rasgos

GRUPOS = 5
SEGUIDOS = 3  # intentos que se promedian para decidir


def error_igual(propios, ajenos):
    """Tasa de error en el punto donde se rechaza al dueño tanto como se acepta al impostor (EER)."""
    propios, ajenos = np.sort(propios), np.sort(ajenos)
    cortes = np.unique(np.r_[propios, ajenos])
    rechaza = 1 - np.searchsorted(propios, cortes, "right") / len(propios)
    acepta = np.searchsorted(ajenos, cortes, "right") / len(ajenos)
    if rechaza[0] <= acepta[0]:
        return float(acepta[0] + rechaza[0]) / 2
    i = np.where(rechaza >= acepta)[0][-1]
    j = min(i + 1, len(cortes) - 1)
    a, b = rechaza[i] - acepta[i], rechaza[j] - acepta[j]
    peso = a / (a - b) if a != b else 0
    return float(rechaza[i] + peso * (rechaza[j] - rechaza[i]))


def referencia(tiempos, muestras):
    """Método Manhattan escalado, el mejor del estudio original, con su mismo protocolo."""
    errores = []
    for u in range(len(tiempos)):
        reg = tiempos[u, :muestras]
        centro = reg.mean(axis=0)
        escala = np.abs(reg - centro).mean(axis=0) + 1e-9
        distancia = lambda x: (np.abs(x - centro) / escala).sum(axis=1)
        otros = np.delete(tiempos, u, axis=0)[:, :5].reshape(-1, tiempos.shape[2])
        errores.append(error_igual(distancia(tiempos[u, 200:]), distancia(otros)))
    return np.array(errores)


TIPOS = ["dueño, mismo día", "dueño, otro día", "impostor nuevo", "impostor con práctica"]


def comparaciones(pulsos, pasos, muestras):
    """Todas las cuentas contra todas las personas. Devuelve rasgos y una tabla [cuenta, quien, tipo, tanda].

    El dueño aparece justo después de registrarse y también en otros días. El impostor, en sus
    primeros intentos y en los últimos, cuando ya escribió la clave casi 400 veces. Si faltara
    alguno, el modelo podría aprender a reconocer la práctica y no a la persona.
    """
    n, x, m = len(pulsos), [], []
    hoy = 50 - (50 - muestras) % SEGUIDOS if muestras < 50 else 50
    for u in range(n):
        for v in range(n):
            bloques = [(0, muestras, hoy), (1, 200, 398)] if u == v else [(2, 0, SEGUIDOS), (3, 400 - SEGUIDOS, 400)]
            for tipo, a, b in bloques:
                if b > a:
                    x.append(rasgos(pulsos[u, :muestras], pasos[u, :muestras], pulsos[v, a:b], pasos[v, a:b]))
                    m += [(u, v, tipo, i // SEGUIDOS) for i in range(b - a)]
    return np.concatenate(x), np.array(m)


def entrenar(x, m):
    """Regresión logística en la que cada uno de los cuatro casos pesa lo mismo."""
    peso = (len(m) / 4 / np.maximum(np.bincount(m[:, 2], minlength=4), 1))[m[:, 2]]
    return make_pipeline(StandardScaler(), LogisticRegression()).fit(x, m[:, 2] < 2, logisticregression__sample_weight=peso)


def fuera_de_muestra(x, m, semilla=0):
    """Puntaje de cada comparación con un modelo que no vio ni la cuenta ni a quien escribe."""
    grupo = np.random.default_rng(semilla).permutation(m[:, 0].max() + 1) % GRUPOS
    puntaje = np.full(len(x), np.nan)
    for g in range(GRUPOS):
        cuenta, quien = grupo[m[:, 0]] == g, grupo[m[:, 1]] == g
        entrena, prueba = ~cuenta & ~quien, cuenta & quien
        puntaje[prueba] = entrenar(x[entrena], m[entrena]).decision_function(x[prueba])
    vale = ~np.isnan(puntaje)
    return puntaje[vale], m[vale]


def promediar(puntaje, m):
    """Junta los intentos seguidos de la misma persona en la misma cuenta."""
    unicas, indice = np.unique(m, axis=0, return_inverse=True)
    indice = indice.ravel()
    return np.bincount(indice, puntaje) / np.bincount(indice), unicas


def error_por_cuenta(puntaje, m, dueño=1, rival=2):
    toma = lambda u, tipo: -puntaje[(m[:, 0] == u) & (m[:, 2] == tipo)]
    return np.array([error_igual(toma(u, dueño), toma(u, rival)) for u in np.unique(m[:, 0])])


def intervalo(valores, semilla=0):
    """Intervalo del 95 % para el promedio, repitiendo el muestreo de personas."""
    r = np.random.default_rng(semilla)
    medias = r.choice(valores, (5000, len(valores))).mean(axis=1)
    return [float(q) for q in np.quantile(medias, [0.025, 0.975])]

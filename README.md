# Detector de suplantación por ritmo de escritura

Aunque alguien robe una clave, no la escribe con el ritmo de su dueño. Este proyecto mide qué tanto se nota y permite probarlo.

**[Probar la demo](https://nekoyanten.github.io/detector-suplantacion/)**: abre con un caso real del estudio, así que se entiende en segundos y sin teclado. Después puedes registrar tu propio ritmo y pasarle el teclado a otra persona.

![La demo: diez registros del dueño de una clave, tres intentos de otra persona y la decisión del sistema](docs/portada.webp)

## La respuesta corta

Con 10 registros y 3 intentos, en personas que el modelo nunca vio:

| Situación | Error (EER) |
|---|---:|
| El mismo día del registro | 4,9 % |
| En días posteriores | 16,3 % |
| En días posteriores, con un impostor que practicó la clave | 13,3 % |

- **Sirve como señal adicional, no para bloquear a nadie.** Si deja pasar a 1 de cada 10 impostores, rechaza al dueño el 29 % de las veces en otros días.
- **Mejora lo publicado cuando hay pocos datos.** Con 10 registros, el mejor método del estudio original se equivoca el 23,0 %. El modelo baja a 19,4 % con un intento y a 16,3 % con tres.
- **Cuánto se sostiene cada tecla dice más que la velocidad.**

## Qué resuelve

Una clave correcta no prueba quién la escribió. El ritmo agrega una segunda señal sin pedirle nada más a la persona. Viene de la ponencia *Biometría conductual e IA contra el fraude* (CESMAG-ESIC, 2026).

## Dónde encaja

No reemplaza la clave ni bloquea a nadie. Decide cuándo pedir una prueba más:

```
usuario y clave  →  ¿clave correcta?  →  puntaje del ritmo  →  parecido: entra sin fricción
                         │ no                                 dudoso:   pide un código
                         ↓                                         ↓
                     rechazada                          el registro se actualiza con cada ingreso válido
```

Con el corte de la demo, el dueño recibe la petición de código 29 de cada 100 veces en días posteriores y 10 de cada 100 impostores con la clave correcta entran sin ella. Quien opera el sistema puede mover ese equilibrio, y la demo muestra el costo de cada punto.

## Qué puede hacer

- Aprende el ritmo de una persona con diez intentos, en el navegador.
- Decide si dejaría entrar o pediría una verificación, y muestra qué tecla cambió más.
- Deja ajustar la exigencia y ver el costo de cada decisión.
- Muestra un caso real del estudio, para probarlo sin teclado físico.

## Tecnologías

| Herramienta | Para qué |
|---|---|
| Python (NumPy, pandas) | Preparar los datos y calcular las medidas |
| scikit-learn | Entrenar y evaluar el modelo |
| JavaScript | Demo sin servidor: el modelo corre en el navegador |
| pytest y Node | Pruebas, incluida la igualdad entre Python y JavaScript |

## Cómo ejecutarlo

Necesitas Python 3.11 o superior.

```bash
git clone https://github.com/NekoYanten/detector-suplantacion.git
cd detector-suplantacion
python -m venv .venv
source .venv/Scripts/activate      # en Linux o Mac: source .venv/bin/activate
pip install -r requirements.txt
python -m detector                 # descarga los datos (5 MB), evalúa y actualiza la demo
python -m http.server -d docs      # abre http://localhost:8000
```

Pruebas: `python -m pytest` y `node --test tests/*.mjs`.

## Decisiones y aprendizajes

- **Primero repetir lo publicado.** El programa reproduce el 9,62 % del estudio original y se detiene si no coincide. Sin eso, ninguna mejora significa algo.
- **Medir el caso real.** Ese 9,62 % exige escribir la clave 200 veces. Con 10, el mismo método sube a 23,0 %.
- **Descartar el mejor número.** Una versión con diez medidas tenía 13,8 % de error. Al revisar sus pesos, parecerse más al ritmo registrado contaba en contra: comparaba dueños con práctica contra impostores sin ella. Incluí los cuatro casos en el entrenamiento y dejé solo medidas que se pueden explicar.
- **Evaluar con personas nuevas.** Ni la cuenta ni el impostor evaluados participan en el entrenamiento. Una prueba lo verifica.

El detalle está en [METODOLOGIA.md](METODOLOGIA.md). Para mostrarlo en una entrevista, una clase o una reunión, hay un guion en [PRESENTACION.md](PRESENTACION.md).

## Límites

- No detecta a una víctima que un estafador convence de entrar a su propia cuenta: el ritmo es el correcto.
- Son 51 personas de una comunidad universitaria, una sola clave y un solo portátil. La demo usa otra frase y otro teclado, y ese cambio no está medido.
- Necesita teclado físico. En pantallas táctiles falta la mejor señal.

## Datos

Kevin S. Killourhy y Roy A. Maxion, *Comparing Anomaly Detectors for Keystroke Dynamics*, DSN 2009. [Página del estudio](https://www.cs.cmu.edu/~keystroke/). Los datos completos no se copian aquí: el programa los descarga de la fuente y verifica que sean los originales. La demo incluye 16 intentos de dos participantes anónimos.

---

Nicolas Yantén · [Portafolio](https://nekoyanten.github.io)
De datos dispersos a algo con forma.

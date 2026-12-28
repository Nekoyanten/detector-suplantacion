# Cómo presentar el proyecto

Un guion de cinco minutos con la demo abierta, y qué cambiar según quién escucha.

## El guion base

**1. El problema (30 segundos).** "Una clave correcta no prueba quién la escribió. Si alguien te la roba, el banco no tiene cómo notarlo."

**2. La idea (30 segundos).** "Cada persona sostiene las teclas y salta entre ellas con un ritmo propio. Eso se puede medir sin pedirle nada más a nadie."

**3. La demo (2 minutos).**
- Muestra el caso real con **Otra persona**: el sistema pide verificación. Señala las dos zonas de la gráfica: los bloques rosados no se parecen a los violetas.
- Cambia a **La misma, otro día** y señala que el ritmo cambia con los días. Es la razón por la que el registro debe actualizarse.
- Si hay tiempo y un teclado físico, haz el registro en vivo y pásale el teclado a alguien del público. Es el momento que más se recuerda.

**4. La decisión (1 minuto).** Baja al control de exigencia y muévelo: "Esto no es un detector perfecto. Hay que elegir cuántas veces se le pide el código al dueño a cambio de cuántos impostores se detienen. Esa decisión es de producto, no del modelo."

**5. Por qué creerle (1 minuto).** "Primero reproduje el resultado publicado, 9,62 %, para saber que medía bien. Después lo medí con 10 registros, que es lo que alguien aceptaría. Evalué con personas que el modelo nunca vio, y descarté una versión con mejor número porque reconocía la práctica y no a la persona."

## Según quién escucha

| Público | Qué le importa | Dónde poner el énfasis |
|---|---|---|
| Empresa que contrata | Que sepas llevar una idea a algo que funciona y explicar sus límites | La demo en vivo, el flujo de inicio de sesión y la sección "Lo que no resuelve" |
| Jurado o profesor | Rigor: datos, método, validación | Reproducir lo publicado, la evaluación con personas nuevas, el intervalo de confianza y el resultado descartado |
| Equipo de producto o seguridad | Cuánta fricción agrega y dónde se conecta | El control de exigencia: 29 de cada 100 ingresos del dueño piden código en otro día y 10 de cada 100 impostores pasan |
| Inversionista | Tamaño del problema y qué falta para un producto | Que no pide nada nuevo al usuario y que corre en el navegador. Lo que falta: validar con otros teclados y frases |

## Preguntas que suelen hacer

- **¿Y si el impostor practica la clave?** El error con un impostor que la escribió casi 400 veces fue 13 %, no mayor que con uno nuevo.
- **¿Funciona en celular?** No bien. El teclado táctil no informa cuánto se sostiene cada tecla, y esa es la mejor señal.
- **¿Por qué no una red neuronal?** Con 10 registros por persona hay pocos datos, y el modelo tiene que poder explicarse ante quien recibe el rechazo. Elegí una regresión logística con cuatro medidas que se explican en una frase cada una. Comparar con un modelo más complejo queda pendiente.
- **¿Qué se guarda?** En la demo, nada: los tiempos se calculan en la página. En un sistema real se guardarían solo los tiempos, nunca lo escrito.

## Material listo

- Demo: https://nekoyanten.github.io/detector-suplantacion/
- Imagen para diapositivas o redes: [docs/portada.webp](docs/portada.webp)
- Método completo: [METODOLOGIA.md](METODOLOGIA.md)

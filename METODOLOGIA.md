# Metodología

## Datos

51 personas escribieron `.tie5Roanl` 400 veces, en 8 sesiones de 50, con al menos un día entre sesiones. De cada intento se usan 11 pulsos (cuánto se sostiene cada tecla) y 10 pasos (de una tecla a la siguiente).

## Las cuatro medidas

Los tiempos se pasan a logaritmo, para que el doble y la mitad pesen igual. El registro da un centro (mediana) y una variación por cada tiempo. Como con diez muestras la variación es inestable, se acerca a un valor común.

1. Diferencia media en los pulsos.
2. Parecido de los pulsos: correlación con el registro.
3. Diferencia media en los pasos.
4. Los dos pasos más distintos.

Ninguna depende de la frase ni de la persona. Por eso el modelo se puede usar con alguien que no participó.

## Modelo

Regresión logística. Aprende con cuatro casos que pesan lo mismo: el dueño el mismo día, el dueño otro día, el impostor nuevo y el impostor con práctica. La decisión promedia tres intentos.

## Evaluación

- Las personas se reparten en cinco grupos. Para evaluar un grupo se entrena con los otros cuatro, sin sus cuentas ni sus intentos.
- **EER:** error en el punto donde se rechaza al dueño tanto como se acepta al impostor. Se calcula por cuenta y se promedia, como en el estudio original.
- En las tablas, "otro día" son los intentos 201 a 400. El impostor nuevo usa sus primeros intentos: 5 en el método publicado y 3 en el modelo.
- Con 10 registros y un intento, el modelo mejora el método publicado entre 0,8 y 6,5 puntos (intervalo del 95 %, repitiendo el muestreo de personas).

## Lo que hay que tener en cuenta

- El EER elige el mejor punto para cada cuenta después de ver los resultados. Un sistema real usa un corte fijo: por eso la demo muestra las tasas con el mismo corte para todos.
- Las cuatro medidas se eligieron por su sentido, después de revisar una versión anterior con estos mismos datos. Falta confirmarlas con un conjunto distinto.
- El corte de la demo deja pasar cerca del 10 % de los impostores del estudio. Con otra frase y otro teclado puede cambiar.

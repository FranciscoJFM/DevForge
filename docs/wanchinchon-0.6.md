# Wanchinchon 0.6 — especificación experimental

Wanchinchon 0.6 amplía el intérprete de la versión 0.4 y conserva la revisión estática básica introducida en 0.5. Esta versión experimental añade los bucles `mientras` y `para`, el control `rompe`/`continua` y el tipo `caracter`. No es todavía un compilador nativo ni una versión estable.

## Estructura de un programa

Un programa contiene un mundo y termina con `fin`. Las instrucciones se escriben una por línea; `#` inicia un comentario fuera de un literal.

```wan
mundo Contador
  chon total: numero = 0
  mientras total < 3
    cambia total = total + 1
    dice total
  fin
fin
```

Los identificadores comienzan con una letra Unicode o `_` y pueden continuar con letras, números o `_`. Distinguen mayúsculas de minúsculas. Se conservan las declaraciones `chon` (reasignable) y `fijo` (inmutable), y los tipos `texto`, `numero`, `decimal`, `logico` y `nada`.

## Bucles y control de flujo

`mientras` vuelve a evaluar su condición lógica antes de cada iteración:

```wan
mientras activo
  dice "sigue"
fin
```

`para` evalúa sus límites y su paso una vez al entrar. El límite `hasta` es inclusivo; el paso predeterminado es `1`, puede ser negativo y no puede ser `0`. La variable del bucle es local e inmutable.

```wan
para indice desde 1 hasta 3
  dice indice
fin

para cuenta desde 3 hasta 1 paso -1
  dice cuenta
fin
```

`rompe` termina el bucle actual y `continua` inicia su siguiente iteración. Ambos solo se permiten dentro de un bucle, incluso si aparecen dentro de un `si`.

El Playground ejecuta el intérprete en un Web Worker con un máximo de 10 000 pasos y un timeout de 2 segundos. Los límites de ejecución no convierten al Worker en un sandbox certificado.

## Tipo `caracter`

Un `caracter` es exactamente un punto de código Unicode y se escribe entre comillas simples. No equivale necesariamente a un grafema visual: por ejemplo, una letra con una marca combinada debe representarse como `texto`.

```wan
fijo letra: caracter = 'ñ'
fijo cohete: caracter = '\u{1F680}'
fijo coheteAlterno: caracter = '\uD83D\uDE80'
```

Se admiten los escapes `\n`, `\r`, `\t`, `\0`, `\\`, `\'`, `\u{...}` y `\uXXXX`. Un escape con un sustituto Unicode aislado, un valor fuera del rango Unicode o más de un punto de código es inválido.

## Palabras reservadas

No uses estas palabras como nombres de mundo, seres, contratos, funciones, métodos, rasgos, parámetros o variables:

```text
mundo fin palabra contrato ser implementa vinculo cuando hacer nace rasgo privado
chon fijo dice cambia devuelve emite ocurre mueve si sino repite mientras para
desde hasta paso rompe continua verdadero falso crea yo
texto numero decimal logico nada caracter
```

## Compatibilidad y alcance

- 0.1–0.5 mantienen su selección de motor y no habilitan la nueva sintaxis de bucles ni los literales `caracter`.
- 0.5 y 0.6 revisan un subconjunto de nombres antes de ejecutar; no hacen análisis completo de tipos, propiedades ni flujo.
- `ser` sigue siendo la estructura de entidades con rasgos, constructor `nace`, métodos, contratos y encapsulación. 0.6 no añade herencia ni una palabra separada `clase`.
- No se incluyen módulos/imports, genéricos, async, compilación nativa, FFI, CLI ni depurador paso a paso.
- La ejecución del Playground es local al navegador y no envía el código al servidor.

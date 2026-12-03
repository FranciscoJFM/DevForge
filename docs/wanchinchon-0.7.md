# Wanchinchon 0.7 — tipos enteros y listas

Wanchinchon 0.7 es una versión experimental del intérprete del Playground. Conserva los bucles y caracteres de 0.6 y añade el tipo `entero` y listas dinámicas. No reemplaza la referencia estable 0.4.

## Tipo `entero`

`entero` acepta números enteros seguros de JavaScript. Rechaza decimales, infinito y valores fuera del rango entero seguro. `numero` y `decimal` mantienen el comportamiento numérico anterior para no romper programas existentes.

```wan
chon intentos: entero = 3
chon promedio: decimal = 8.5
```

## Tipo `lista`

Las listas se escriben con corchetes, comienzan con índice `0` y pueden contener valores de distintos tipos, de acuerdo con el tipado gradual:

```wan
chon datos: lista = [4, "cinco", verdadero]
dice datos[0]
dice datos.longitud
```

`longitud` es una propiedad. `agrega(valor)` añade un elemento al final y devuelve `nada`; `quita(indice)` elimina y devuelve el elemento en ese índice. `cambia lista[indice] = valor` actualiza un elemento existente.

```wan
datos.agrega(6)
cambia datos[1] = "cinco!"
dice datos.quita(0)
```

Una variable `fijo` mantiene inmutable su referencia, pero el contenido de una lista sigue siendo mutable. Los índices deben ser enteros seguros dentro del rango actual. Una lista no puede superar 10 000 elementos; tampoco se permiten referencias circulares entre listas y seres.

## Compatibilidad

- 0.7 habilita `entero`, `lista`, literales de lista, índices y operaciones de colección.
- 0.1–0.6 no habilitan estas nuevas formas; el Worker selecciona las capacidades según la versión elegida.
- Las listas no tienen parámetros genéricos, análisis estático de elementos ni mapas/diccionarios mutables.
- El Playground ejecuta el intérprete localmente en un Web Worker con límites de pasos y tiempo; no es un sandbox certificado.

## Base para VS Code

Los programas se guardan y exportan como archivos `.wan`. Esta versión aún no incluye una extensión de VS Code, servidor de lenguaje, autocompletado ni depurador. La siguiente etapa puede reutilizar la gramática documentada y los casos de conformidad para construir esas herramientas sin cambiar la sintaxis existente.

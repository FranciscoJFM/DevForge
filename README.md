# DEVFORGE

Centro de desarrollo para Salesforce, Android y web. Reúne proyectos de práctica, herramientas para integraciones y documentación, microapps y recursos de empleo. Está hecho con Next.js, React, TypeScript y Tailwind CSS.

## Inicio rápido

Requisitos: Node.js 20.9+ compatible con Next.js 16 (recomendado usar una versión LTS vigente) y npm.

```bash
npm install
npm run dev
```
Abrir http://localhost:3000

## Validaciones

```bash
npm run typecheck
npm run lint
npm run build
```

## Recorridos

- Desde Desarrollo puedes elegir un stack, practicar con ejemplos descargables y preparar una integración en API Studio.
- Herramientas incluye JSON, UUID, comparación de texto, SQL y SOQL, XML, SOAP y borradores Markdown. API Studio genera cURL, fetch y documentación en el navegador.
- Empatía Jobs enlaza la revisión de vacantes, Interview Lab, Portfolio y el kit de trabajo sostenible.
- El kit de trabajo sostenible incluye preparación para reuniones laborales y una bitácora opcional con varias entradas. La bitácora se guarda en el almacenamiento local del navegador, no está cifrada y puede exportarse o borrarse desde la página.
- CotizaFácil incluye una demo que calcula totales en MXN e imprime la cotización o permite guardarla como PDF desde el navegador.
- El buscador guarda favoritos y enlaces recientes en el navegador. Portfolio y Project Builder exportan archivos locales. El episodio de REST tiene transcripción y narración según la voz disponible en el navegador.

## Document Studio

En `/documentos` puedes editar y previsualizar una memoria técnica, un diseño funcional, un contrato de integración, un plan de liberación o una matriz QA/UAT. El Word y el Excel se generan en el navegador. El PDF se guarda desde el diálogo de impresión. Para pasar datos del expediente a una memoria, abre Document Studio desde el expediente y usa la opción de importar en la misma pestaña.

## Importante antes de publicar

### Firebase Auth

Copia `.env.example` como `.env.local` y configura las variables públicas de Firebase Web. Esta configuración identifica la aplicación pero no sustituye las reglas de seguridad ni App Check.

En Firebase Console habilita Google y correo/contraseña en Authentication. Copia el dominio autorizado de Vercel o del dominio personalizado en Authentication > Settings > Authorized domains.

Para usar el Emulador Suite:

```bash
npm run firebase:emulators
```

En `.env.local`, usa `NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true` y ejecuta Next.js en otra terminal. Antes de desplegar las reglas:

```bash
npm run firebase:rules
```

La moderación de publicaciones y cualquier operación administrativa deben implementarse en el servidor con Firebase Admin; no concedas privilegios desde el cliente.

### Moderación del foro

El foro usa el servidor de Next.js y guarda envíos en un directorio privado del sistema de archivos. Cuando Vercel establece `VERCEL=1`, el foro opera en modo informativo y la acción del servidor rechaza envíos hasta que se integre un backend persistente. En local se usa `.data/forum`. Para alojarlo, define `FORUM_DATA_DIR` con una ruta absoluta en un volumen privado y persistente accesible para el servidor y el moderador.

Desde la raíz de la aplicación:

```bash
node scripts/forum.mjs list
node scripts/forum.mjs approve ID
node scripts/forum.mjs archive ID
node scripts/forum.mjs published
node scripts/forum.mjs unpublish ID
```

Revisa hechos, posibles identificadores y datos sensibles antes de usar `approve`. Usa `archive` para retirar un pendiente de la cola y `unpublish` si necesitas retirar un relato público. Los archivos archivados quedan en almacenamiento privado. Antes de abrir el foro a Internet, define responsables, retención de datos y límites de solicitudes en el alojamiento.
- Configurar el dominio y definir `NEXT_PUBLIC_CONTACT_EMAIL` con la dirección pública que recibirá consultas. Para desarrollo local, colócala en `.env.local`. En producción, configúrala antes de compilar. El formulario abre el cliente de correo con el mensaje preparado y permite copiarlo cuando falta la dirección.
- Establecer condiciones comerciales, avisos de privacidad y términos.
- Conectar pasarela de pagos únicamente después de confirmar cumplimiento y seguridad.
- Revisar accesibilidad, pruebas e2e, rendimiento, dependencias, encabezados y CSP.
- El sitio se marca `noindex` hasta tener contenido terminado.

## Wanchinchon Lang

En `/wanchinchon` puedes escribir mundos, seres, vínculos y sucesos con el interpretador v0.1 integrado al navegador.

- La única palabra aportada por el niño de referencia es `wanchonchin`, usada como `toalla`.
- Las demás palabras técnicas son propuestas provisionales.
- La ejecución limita sucesos y acciones.
- No ejecuta JavaScript arbitrario ni comparte el programa con el servidor.
- El grafo es una vista del AST; no admite edición bidireccional.
## Wanchinchon 0.4

- El Playground ejecuta variables `chon`, constantes `fijo`, funciones `hacer`, constructores `nace`, métodos, expresiones y bloques `si/sino/repite`.
- Los contratos `contrato` y `implementa` verifican firmas de métodos; también pueden usarse como tipos de parámetros y variables.
- Anteponer `privado` a un `rasgo` o método oculta el estado y los auxiliares; los métodos públicos conservan el control de acceso y validación.
- La Academia ofrece lecciones de contratos y encapsulación; se mantiene compatibilidad con programas 0.1/0.2/0.3.
- La ejecución ocurre en Web Worker y en el navegador, sin `eval` ni comunicación externa.
- Módulos, async, tipos genéricos, herencia, análisis estático completo y compilación nativa no están implementados en DevForge.

## Wanchinchon 0.5 (experimental)

- Conserva la gramática y el runtime 0.4.
- Añade una revisión estática básica de variables, funciones y seres no definidos, además de explicaciones basadas en la traza real.
- No es un verificador completo de tipos o flujo de control, ni incluye depurador paso a paso o compilación nativa.

## Wanchinchon 0.6 (experimental)

- Añade `mientras`, `para` con límite inclusivo, `rompe`, `continua` y literales del tipo `caracter` (un punto Unicode).
- Conserva la revisión básica de nombres de 0.5 y mantiene los cambios de sintaxis limitados a la selección 0.6.
- El Playground ejecuta el intérprete en un Web Worker con límites de pasos y tiempo; todavía no es un compilador nativo ni un sandbox certificado.
- La especificación experimental está en [`docs/wanchinchon-0.6.md`](docs/wanchinchon-0.6.md).

## Wanchinchon 0.7 (experimental)

- Agrega `entero` (entero seguro) y `lista` dinámica con literales, lectura/escritura por índice, `longitud`, `agrega` y `quita`.
- Las listas pueden mezclar tipos por el tipado gradual, pero no permiten referencias circulares y tienen un máximo de 10 000 elementos.
- El Playground ofrece ahora un tema oscuro neon y conserva la exportación `.wan`. Aún no hay extensión de VS Code ni servidor de lenguaje.
- Consulta [`docs/wanchinchon-0.7.md`](docs/wanchinchon-0.7.md) para sintaxis, límites y próximos pasos.

## Organización
- `src/app/` rutas y páginas
- `src/components/` componentes compartidos
- `src/lib/data.ts` catálogo tipado
- `docs/BACKLOG.md` épicas, historias, criterios y prioridad
- `docs/ARCHITECTURE.md` decisiones técnicas y evolución

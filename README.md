# Portafolio de Luis Roldán Camacho

Sitio personal en [luisrc722.github.io](https://luisrc722.github.io/), preparado para GitHub Pages desde `main` y `/docs`. HTML, CSS y JavaScript nativo, sin build ni dependencias. El panel de datos consulta opcionalmente la API pública de GitHub desde el navegador.

## Contenido

- Sinter: fuentes y validación pública de un runtime experimental Rust/Java. Las 137 pruebas Rust y 15 comprobaciones Java se atribuyen al snapshot preparado el 2 de diciembre de 2026. No constituyen medición de rendimiento en Minecraft.
- Horizon: [historia e impacto de las contribuciones](https://luisrc722.github.io/casos/horizon.html). PR #15828 integrado el 15 de noviembre de 2026: registros acotados y verificador. El caso conserva el hallazgo de identidad de commit, su regresión y la brecha posterior de integración. [PR #21819](https://github.com/horizon-rust/horizon/pull/21819) integrado en `main` el 13 de diciembre mediante `200ebc7e`; [issue #21814](https://github.com/horizon-rust/horizon/issues/21814) cerrado como completado. Añade validación automática de registros en el flujo local y CI, con pruebas de regresión para entradas inválidas y falsos rechazos. Su alcance es validar registros aportados, no certificar revisiones o seguridad. Se conserva la atribución y asistencia de agentes. Estado verificado el 14 de diciembre.
- Motor de exámenes: proyecto Python/CLI disponible en `luisrc722/motor_examen` (el antiguo enlace `pythontest` redirige allí).
- Código del propio portafolio, enfoque de trabajo y contacto por LinkedIn y GitHub.

El contacto muestra el correo y teléfono confirmados expresamente por el titular. No se incluye el PDF del CV. Se retiraron las imágenes aleatorias, la referencia a un manifest inexistente y los proyectos descartados por el titular.

## Estructura

```text
docs/
  index.html             Página principal
  styles.css             Temas, diseño adaptable, impresión y movimiento reducido
  script.js              Menú móvil, preferencia de tema y estado de navegación
  404.html               Página de error para GitHub Pages
  robots.txt
  sitemap.xml
  .nojekyll              Publicación de los archivos estáticos sin Jekyll
  assets/favicon.svg
  assets/social-card.png
```

## Vista local

Desde el repositorio:

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory docs
```

Abrir `http://127.0.0.1:8765/`. El servidor simple permite revisar `404.html` directamente, pero no reproduce el enrutamiento 404 propio de GitHub Pages.

## Comportamiento y accesibilidad

Todas las secciones y enlaces funcionan como HTML nativo, incluso sin JavaScript. El menú completo permanece visible si no se carga el script. Con JavaScript se habilitan el menú móvil (Escape cierra y devuelve foco), el tema y la actualización del año.

La paleta combina azul y verde con esquinas rectas en tarjetas, botones y controles. El selector permite alternar entre modo nocturno e iluminado.

El tema sigue inicialmente la preferencia del sistema y guarda una elección explícita en `localStorage` bajo `portfolio-theme`. Si el almacenamiento está bloqueado, funciona durante la sesión. No hay cookies, formularios, analítica ni service worker. El hosting de GitHub tiene su propia política de registros.

Hay enlace para saltar al contenido, foco visible, jerarquía de encabezados, controles etiquetados, tamaños adaptables, estilo de impresión y soporte de `prefers-reduced-motion`. Las mejoras no son una declaración de conformidad formal con WCAG.

## Publicación y límites del host

Este proyecto conserva GitHub Pages; no requiere un servicio nuevo. Verificar en Settings → Pages que la fuente sea la rama `main`, carpeta `/docs`, antes de publicar los cambios autorizados. No se ha añadido un workflow de Actions ni cambiado la configuración remota.

GitHub Pages sirve contenido estático: permite esta interfaz, archivos públicos, páginas de proyectos y un dominio propio opcional. Un backend, envío de formularios o almacenamiento de usuarios requerirían un servicio adicional; este sitio no los necesita. No guardar claves ni información privada en `docs/`.

- [Qué es GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [Límites del servicio](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## Verificación y mantenimiento

Revisar sintaxis JavaScript con `node --check docs/script.js` y espacios con `git diff --check`. Comprobar también enlaces internos, recursos, vistas de escritorio y móvil, tema persistente, menú con teclado y navegación atrás/adelante.

Al cambiar proyectos, actualizar texto y enlaces desde sus fuentes públicas. Si cambian los resultados de Sinter, actualizar su fecha y contexto; no tratarlos como cifras en vivo. `assets/social-card.png` es una imagen local de 1200×630 para compartir. La vista previa de cada red depende de su caché. La página 404 usa rutas absolutas porque este es el sitio raíz de la cuenta.

## Panel público de GitHub

`docs/github.js` consulta metadatos y lenguajes de los tres repositorios seleccionados, sin token y sin enviar cookies. Hace hasta seis solicitudes al entrar en el panel; guarda respuestas completas durante 30 minutos y limita la actualización manual a una vez por minuto. La API pública tiene límites por IP.

`docs/data/github.json` conserva la consulta usada para generar las cifras iniciales del HTML, con fecha por repositorio. Las cifras se pueden leer sin JavaScript. Las estrellas y forks son valores reales, incluidos ceros. Los porcentajes son bytes de código, no nivel de competencia. La caché caducada válida se conserva como respaldo mientras se intenta revalidar, y no sustituye una consulta más nueva del HTML. Si falla un repositorio se conserva su información anterior; los otros pueden actualizarse. Un timeout, límite de API o caché inválida no ocultan los proyectos ni inventan datos. Los textos remotos se insertan como texto.

Pruebas del panel: `node --test tests/github.test.cjs`.

## SEO técnico y límites de comprobación

El HTML contiene el nombre, descripción, encabezados, enlaces de proyectos y contacto, además de canonical, Open Graph, tarjeta social local y JSON-LD ProfilePage/Person con perfiles ya públicos. No depende de la API para ser leído. robots.txt permite rastrear el sitio y apunta al sitemap. La página 404 y la vista previa auxiliar llevan noindex; la página principal que se publica no.

Los metadatos y el sitemap facilitan interpretación y descubrimiento; no garantizan indexación, resultados enriquecidos ni posiciones. Después de publicar conviene comprobar la URL canónica real, el estado HTTP de las rutas y la indexación en Search Console. No se configuró una propiedad, enviaron datos ni solicitaron rastreos desde esta tarea.

Fuentes: [API de repositorios](https://docs.github.com/en/rest/repos/repos), [límites REST](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api), [guía SEO de Google](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) y [datos de perfil](https://developers.google.com/search/docs/appearance/structured-data/profile-page).

El caso de Horizon enlaza PR, revisiones, commit integrado e implementación de la continuación en GitHub, separado del panel de estadísticas de los tres repositorios propios. No se atribuyen a esta contribución las estrellas, forks o lenguajes de todo Horizon.

## Casos y perfil mixto

La portada prioriza desarrollo, automatización y apoyo de TI. Hay siete fichas estáticas con título, descripción, canonical, datos estructurados y enlaces en sitemap:

- `docs/casos/horizon.html`: evolución de los PR #15828 y #21819, ambos integrados; fuentes por hito, validación automática en CI, regresiones y límites sobre adopción. Incluye el merge del 13 de diciembre y el cierre del issue #21814, verificados el 14 de diciembre de 2026.
- `docs/casos/lmms.html`: PR #10 y #11 integrados, resultados atribuidos a sus descripciones; #2 abierto según consulta del 6 de diciembre de 2026.
- `docs/casos/audio.html`: Legacy Audio Provisioner, decisiones del flujo y límites de validación física.
- `docs/casos/contactos.html`: tecnología neutral de contactos, repositorio independiente MIT y ejemplo ficticio. No expone nombres de organizaciones, datos reales ni un repositorio inexistente.
- `docs/casos/sync.html`: aprendizaje aplicado, requisitos, pruebas y colaboración con IA; enlaza la evidencia pública de Sinter sin publicar el vault.

Las fichas reutilizan el tema y los controles existentes. Sus diagramas son HTML/CSS, legibles sin scripts. Las herramientas menores se agrupan en un desplegable nativo. No se añaden servicios, claves, cookies o solicitudes de API. El código del sincronizador se publica en su repositorio independiente; no se copia a `docs/`.

## Galería y fuentes seleccionadas

Se incorporan Spartan Suite y Arduino; los proyectos descartados por el titular quedan fuera. Spartan muestra dos capturas reales de un fixture aislado de la revisión de interfaz nativa del 16 de noviembre de 2026, sin publicar JAR, audios o historial del mod. La ficha identifica el estado de rechazo que aparece en el taller. Arduino muestra una gráfica construida con registros físicos del 20 de octubre, con una sesión por variante y temporización inconclusa. El JSON público conserva resultados y hashes de procedencia, sin identificadores USB ni rutas de host.

El sincronizador independiente se enlaza en su repositorio MIT. Sus pruebas y CI corresponden a ese código; no se ofrecen datos de contactos ni interfaz Qt.

## Vista previa interactiva

`/laboratorio/` reúne la primera propuesta visual: ocho proyectos con filtros por área y búsqueda, catálogo público JSON, diagrama SVG con pausa y una demostración de comparación de contactos ficticios. La portada anterior se conserva. Esta ruta lleva `noindex` y no se incluye en el sitemap durante su revisión.

El contenido de las tarjetas está presente en HTML. Los filtros se habilitan cuando carga y se valida `projects.json`; si falla, siguen disponibles todas las fichas. El movimiento sigue `prefers-reduced-motion` y puede pausarse. No se han añadido dependencias ni un proceso de compilación.

La demo se ejecuta en memoria, sin guardar entradas ni enviarlas. Se usa el formato sencillo `Nombre; teléfono` por línea, hasta 5000 caracteres por lista; no es un lector CSV completo. Compara dígitos ASCII exactos, mínimo ocho, sin inferir país. Una colisión de teléfono con nombre distinto se presenta para revisión y no como alta. La muestra JavaScript solo adapta un subconjunto del proyecto Python; no persiste, exporta ni sincroniza con Google. El formulario bloquea transmisiones mediante CSP `form-action 'none'` y los resultados usan nodos de texto.

Pruebas de la muestra: `node --test tests/laboratorio.test.mjs`. Las comprobaciones de normalización ASCII pueden contrastarse con `NormalizationService` del repositorio público de contactos. La comparación de nombres para revisión es una presentación adicional de esta demo, no una regla atribuida al núcleo Python.

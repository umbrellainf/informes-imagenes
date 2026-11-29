# Informes de Diagnóstico por Imágenes · Dra. Gil María Laura

Web app (sin servidor, sin instalar nada) para armar informes desde el celular, tablet o PC y descargarlos en **PDF** y **Word (.docx)** con el formato exacto del modelo FEM 2026.

## Clave de acceso
La página inicial (`index.html`) pide una clave y recién después lleva a los botones de los centros (`centros.html`) y a las planillas. **Clave provisoria: `Informes2026`** (cambiarla antes de compartir el enlace).
- Para cambiarla: abrir `cambiar-clave.html` en la app, escribir la nueva y copiar la línea que genera. En GitHub abrir `js/acceso.js`, tocar el lápiz, reemplazar la línea `const CFG = ...` y confirmar.
- Es una barrera sencilla para que no entre cualquiera por el enlace; **no es seguridad bancaria**: GitHub Pages es un sitio público y quien conozca las direcciones de los archivos podría verlos. Los datos de pacientes nunca se guardan en el sitio.

## Cómo se usa
1. Abrir la página principal y tocar el centro (hoy: **FEM**).
2. Completar PACIENTE, DNI y FECHA (el nombre se pasa solo a mayúsculas).
3. Tildar las opciones. Las que quedan tildadas son las que salen en el informe; las textos en magenta son solo guías y **no** se descargan.
4. Opcional: **✎ Editar textos** permite cambiar la redacción de una opción, agregar una línea propia (**+ Agregar línea**) o borrarla. En los estudios "(EDITAR)" se escribe al lado del título.
5. Arriba figura el **nombre del archivo** (Centro - Nombre y apellido - DNI - Fecha). Se arma solo, se puede editar, y **↺** vuelve al automático.
6. **Descargar PDF** o **Descargar Word**. **Nuevo** limpia todo para el siguiente paciente.

El **logo** viene precargado igual que el modelo y tiene **Cambiar**, **Quitar** y **Restaurar** (la imagen nueva se ajusta sola al mismo recuadro y, si se quita, la hoja no se mueve).

### Sello profesional (imagen completa; no viene incluido en la web)
El **sello** es una imagen con la firma y los datos (nombre, especialidad y matrículas); no hay datos de la profesional escritos en la planilla. Por privacidad **no está en el repositorio**: se carga **una sola vez en cada dispositivo** y queda guardado para todas las planillas con sello (FEM).
1. Guardar en el dispositivo el archivo `sello-modelo-Maria-Laura.png` (se entrega aparte; **no se sube a GitHub**).
2. En la planilla de FEM, abajo, tocar **Cargar sello** y elegir ese archivo.
3. **Cambiar** lo reemplaza y **Quitar** lo borra de ese dispositivo. **Bajar imagen en blanco** descarga una imagen con el tamaño exacto del recuadro (1392 x 504 px, 432 dpi = 232 x 84 pt) para armar otro sello. Cualquier otra imagen se ajusta sola al recuadro.
4. En otro dispositivo (o si se borran los datos del navegador) hay que cargarlo de nuevo. Sin sello cargado, el informe sale sin sello. Los centros de solo texto nunca llevan sello.

## Publicarla en GitHub (gratis, con GitHub Pages)
1. Crear una cuenta en https://github.com (usuario para Maria Laura).
2. **New repository** → nombre, por ejemplo `informes-imagenes` → Create.
3. **Add file → Upload files** → arrastrar TODO el contenido de esta carpeta (no el .zip) → Commit.
4. **Settings → Pages → Source: Deploy from a branch → Branch: main / (root) → Save.**
5. En 1–2 minutos queda en `https://<usuario>.github.io/informes-imagenes/`. Desde el celular: abrir ese link y "Agregar a pantalla de inicio" para usarla como una app.

> Importante: los informes se arman **dentro del navegador**; los datos de pacientes no se envían ni se guardan en GitHub. Solo se recuerdan en el propio dispositivo hasta tocar **Nuevo**.
> Las tipografías Book Antiqua que acompañan la app salen de los propios modelos. Como GitHub Pages las publica, conviene que el repositorio sea **privado** si no querés que sean descargables (Pages en repositorios privados requiere plan pago); si es público, ver nota de licencia de la fuente.

## Centros y tipos de descarga
- **FEM:** descarga con logo, línea, datos del paciente, estudio y sello al pie (formato del modelo).
- **ROSSI, HDI BANFIELD, LENS y OTRO:** mismo llenado que FEM, pero la descarga (PDF o Word) lleva **solo el texto**: sin logo, sin sello y sin pie. Los renglones sin dato (por ejemplo, DNI vacío) no aparecen. También hay un botón **Copiar texto** para pegarlo en otro sistema.
- **OTRO:** dentro de la planilla se escribe el nombre del centro (campo "CENTRO:"), que se usa en el nombre del archivo.

## Estudios y cómo se completan
Todos los centros ofrecen los mismos estudios, que se eligen arriba con botones ("ESTUDIOS DEL INFORME"): **Mamografía**, **Ecografía mamaria** y **Ecografía transvaginal**. Se pueden combinar en un mismo informe. En FEM, la mamografía y las ecografías salen en hojas separadas (con el encabezado repetido); las dos ecografías comparten hoja. En los centros de solo texto salen una a continuación de la otra.
- **Mini botón (…):** donde el modelo tiene puntos suspensivos aparece un mini campo; se toca, se escribe el valor y la opción se tilda sola. Si se deja vacío, queda "…" en el texto para que no se pase.
- **Categoría conjunta:** se elige una sola opción (BI-RADS 0 a 6).
- **Mini selector:** donde el modelo tiene alternativas (AVF/RVF/posición intermedia, derecha/izquierda…) aparece un selector. Si no se elige, el texto sale con todas las alternativas separadas por "/".
- **Editar textos:** todos los textos (opciones, títulos, subtítulos y etiquetas como "Conclusión:") se pueden modificar y se pueden agregar líneas propias. Marcas útiles al escribir: `...` valor a completar, `{a|b}` elegir una opción, `__texto__` al inicio para subrayar.

## Agregar un estudio, una planilla o un centro nuevo (modular)
- **Estudios** (`js/estudios.js`): cada estudio es un módulo (`ESTUDIOS.xxx = { nombre, hoja, secciones }`) y se agrega su clave en `ESTUDIOS.ORDEN`. Queda disponible en todos los centros.
- **Centro** (`js/centros/<id>.js`): copiar `_plantilla-nuevo-centro.js`. Para descarga solo texto: `soloTexto: true`; para nombre editable: `nombreEditable: true`; para ofrecer solo algunos estudios: `estudios: ['mamografia']`. Después agregar una línea en `js/centros.js`.
- Si el centro lleva logo: `logo: { src: 'assets/<id>/logo.png' }` (se ajusta solo al recuadro del modelo).

## Estructura
- `index.html` ingreso con clave · `centros.html` botones por centro · `informe.html` planilla (sirve a todos los centros con `?centro=<id>`)
- `js/base.js` valores comunes (fuentes, plantilla Word, sello, datos profesionales)
- `js/estudios.js` estudios compartidos (mamografía; luego las ecografías) · `js/centros/*.js` un archivo por centro · `js/centros/_plantilla-nuevo-centro.js` molde para centros nuevos
- `js/acceso.js` clave de acceso · `cambiar-clave.html` genera una clave nueva
- `js/pdf.js` y `js/docx.js` generadores de archivos · `libs/jszip.min.js` (MIT)

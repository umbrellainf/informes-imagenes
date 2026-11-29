/* ============================================================
   PLANTILLA PARA UN CENTRO NUEVO  (este archivo NO se carga solo)
   Pasos:
   1) Copiar este archivo como js/centros/<id>.js  (ej. rossi.js) y cambiar lo marcado con  <<<
   2) Poner el logo en assets/<id>/logo.png (el programa lo acomoda en el recuadro del modelo)
   3) En js/centros.js poner  activo: true  en ese centro.
   Estudios: por defecto el centro ofrece TODOS los de js/estudios.js. Para limitar:  estudios: ['mamografia', 'ecoMamaria']
   Opciones del centro:
     soloTexto: true        la descarga lleva solo el texto (sin logo, sin sello, sin pie)
     nombreEditable: true   el nombre del centro se escribe dentro de la planilla (centro "OTRO")
   Tipografía, plantilla Word y datos de la profesional se heredan de js/base.js.
   El sello NO se configura acá: se carga una vez en cada dispositivo y sirve para todos los centros.

   TIPOS DE SECCIÓN (se muestran en el orden en que se escriben):
     estudio    título principal centrado (se elige 1)
     titulo     título fijo centrado en el cuerpo, ej. 'ECOGRAFIA TRANSVAGINAL'   { tipo:'titulo', t:'...' }
     subtitulo  subtítulo subrayado, ej. 'MAMA DERECHA:'                           { tipo:'subtitulo', t:'...' }
                (titulo y subtitulo solo salen si hay algo tildado debajo)
     unica      opciones, se tilda 1
     multiple   opciones, se tildan 1 o más
     texto      renglones libres con etiqueta, ej. Conclusión:
     categoria  una línea "Etiqueta: opción / opción."
   En cada opción:  { t: 'texto' }  y, si hace falta,  editable: true  (se escribe algo al lado, como "(EDITAR)").
   ============================================================ */
definirCentro({
  id: 'nuevo',                                   // <<< igual que el nombre del archivo
  nombre: 'NUEVO CENTRO',                        // <<< como se usa en el nombre del archivo descargado
  logo: { src: 'assets/nuevo/logo.png' },        // <<< ruta del logo
  // profesional: ['Dra. ...', '...', '...'],    // solo si el pie de firma es distinto al de base.js
  // estudios: ['mamografia', 'ecoMamaria', 'ecoTransvaginal'],   // opcional
});

/* ============================================================
   ESTUDIOS (se comparten entre todos los centros)
   Cada estudio es un "módulo": { nombre, hoja, secciones:[...] }.
   Todos los centros ofrecen todos los estudios (ver ESTUDIOS.ORDEN abajo);
   un centro puede limitarlos con  estudios: ['mamografia', ...]  en su archivo.
   Para sumar un estudio nuevo: agregar un bloque ESTUDIOS.xxx y su nombre en ORDEN.

   MARCAS DENTRO DE UN TEXTO
     ...  o  …        valor a completar (aparece un mini botón en la planilla)
     {a|b|c}         elegir una de varias opciones (mini selector)
     __Texto__ resto  el texto entre __ __ al inicio sale subrayado (queda disponible para casos puntuales)

   hoja: estudios con la misma "hoja" van juntos en la misma página (FEM);
         una "hoja" distinta empieza una página nueva con el encabezado repetido.

   TIPOS DE SECCIÓN: estudio, titulo, subtitulo, unica, multiple, texto, categoria
   (ver js/centros/_plantilla-nuevo-centro.js)
   ============================================================ */
window.ESTUDIOS = window.ESTUDIOS || {};
(function () {
  const ESTUDIOS = window.ESTUDIOS;

const BIRADS = [{ t: 'BI-RADS 0.' }, { t: 'BI-RADS 1.' }, { t: 'BI-RADS 2.' }, { t: 'BI-RADS 3.' }, { t: 'BI-RADS 4.' }, { t: 'BI-RADS 5.' }, { t: 'BI-RADS 6.' }];

/* ---------- 1) MAMOGRAFÍA ---------- */
ESTUDIOS.mamografia = {
  nombre: 'Mamografía', hoja: 'mamografia',
  secciones: [
    { tipo: 'estudio', id: 'estudio', ayuda: '(elegir el estudio; en los títulos con … completar el valor)',
      opciones: [
        { t: 'MAMOGRAFIA BILATERAL CON PROYECCIÓN AXILAR' },
        { t: 'MAMOGRAFIA BILATERAL CON PROYECCIÓN AXILAR Y TÉCNICA DE EKLUND' },
        { t: 'MAMOGRAFÍA UNILATERAL DERECHA' },
        { t: 'MAMOGRAFÍA UNILATERAL IZQUIERDA' },
        { t: 'MAMOGRAFÍA COMPRESIVA FOCALIZADA DE …' },
        { t: 'MAMOGRAFÍA MAGNIFICADA DE …' }
      ] },
    { tipo: 'unica', id: 'parenquima', ayuda: '(opciones para seleccionar)',
      opciones: [
        { t: 'Parénquima mamario con predominio adiposo (ACR – A).' },
        { t: 'Parénquima mamario fibroglandular disperso (ACR - B).' },
        { t: 'Parénquima mamario heterogéneamente denso (ACR – C).' },
        { t: 'Parénquima mamario extremadamente denso (ACR - D).' }
      ] },
    { tipo: 'multiple', id: 'hallazgos', ayuda: '(opciones para seleccionar, puede ser una o más de una)',
      opciones: [
        { t: 'No se advierten microcalcificaciones agrupadas.' },
        { t: 'No se advierten nódulos irregulares ni microcalcificaciones agrupadas.' },
        { t: 'Opacidades nodulares bilaterales de márgenes circunscriptos que en el estudio ecográfico se correlacionan con quistes simples' },
        { t: 'Ganglio intramamario en el CSE de {MD|MI}' },
        { t: 'Calcificaciones difusas bilaterales de aspecto radiológico benigno.' },
        { t: 'Proyecciones axilares libres.' }
      ] },
    { tipo: 'texto', id: 'conclusion', etiqueta: 'Conclusión:', ayuda: '(dejar 2 ó 3 renglones para poder completar o escribir lo que sea necesario)' },
    { tipo: 'categoria', id: 'birads', etiqueta: 'Categoría conjunta:', ayuda: '(opciones para seleccionar, puede ser una o más de una)', opciones: BIRADS }
  ]
};

/* ---------- 2) ECOGRAFÍA MAMARIA ---------- */
const NODULOS_MAMA = [
  { t: 'Sin evidencia de nódulos sólidos ni líquidos.' },
  { t: 'Sin evidencia de nódulos sólidos.' },
  { t: 'Sin evidencia de nódulos líquidos.' },
  { t: 'Se advierten aisladas imágenes quísticas, la dominante se ubica en H… y mide … mm.' },
  { t: 'En H… se advierte nódulo sólido, oval, de márgenes circunscritos e hipoecoico, cuyo eje mayor es paralelo al plano cutáneo y mide … x … x … mm.' }
];
ESTUDIOS.ecoMamaria = {
  nombre: 'Ecografía mamaria', hoja: 'eco',
  secciones: [
    { tipo: 'estudio', id: 'estudio', opciones: [{ t: 'ECOGRAFIA MAMARIA BILATERAL' }] },
    { tipo: 'unica', id: 'parenquima', opciones: [
        { t: 'Parénquima mamario fibroglandular heterogéneo.' },
        { t: 'Parénquima mamario fibroglandular homogéneo.' },
        { t: 'Parénquima mamario con predominio adiposo.' } ] },
    { tipo: 'subtitulo', id: 'subMD', t: 'MAMA DERECHA:' },
    { tipo: 'multiple', id: 'md', compacta: true, opciones: NODULOS_MAMA },
    { tipo: 'subtitulo', id: 'subMI', t: 'MAMA IZQUIERDA:' },
    { tipo: 'multiple', id: 'mi', compacta: true, opciones: NODULOS_MAMA },
    { tipo: 'subtitulo', id: 'subAX', t: 'AXILAS:' },
    { tipo: 'multiple', id: 'axilas', compacta: true, opciones: [
        { t: 'Ganglios axilares bilaterales con relación cortico – hiliar conservada.' },
        { t: 'En la axila {derecha|izquierda} se advierten aisladas imágenes ganglionares de forma conservada, con engrosamiento difuso de la cortical, de aspecto inespecífico, a valorar dentro del contexto clínico, eventualmente con datos de laboratorio y control en tiempo prudencial.' } ] },
    { tipo: 'texto', id: 'conclusion', etiqueta: 'Conclusión:' },
    { tipo: 'categoria', id: 'birads', etiqueta: 'Categoría conjunta:', opciones: BIRADS }
  ]
};

/* ---------- 3) ECOGRAFÍA TRANSVAGINAL ---------- */
ESTUDIOS.ecoTransvaginal = {
  nombre: 'Ecografía transvaginal', hoja: 'eco',
  secciones: [
    { tipo: 'estudio', id: 'estudio', opciones: [{ t: 'ECOGRAFIA TRANSVAGINAL' }, { t: 'ECOGRAFÍA GINECOLÓGICA TRANSABDOMINAL' }] },
    { tipo: 'unica', id: 'utero', compacta: true, opciones: [
        { t: 'Útero en {AVF|RVF|posición intermedia}, de forma y tamaño conservados, de ecoestructura {homogénea|heterogénea} difusa.' },
        { t: 'Útero en {AVF|RVF|posición intermedia}, de forma globulosa, tamaño aumentado y ecoestructura heterogénea difusa.' },
        { t: 'Útero en {AVF|RVF|posición intermedia}, {arcuato|bicorne}, de tamaño conservado y ecoestructura {homogénea|heterogénea} difusa.' } ] },
    { tipo: 'unica', id: 'histerectomia', compacta: true, opciones: [
        { t: 'Antecedente de histerectomía. Muñón cervical sin imágenes destacables.' },
        { t: 'Antecedente de histerectomía total. Cúpula vaginal sin imágenes destacables.' } ] },
    { tipo: 'multiple', id: 'mioma', compacta: true, opciones: [
        { t: 'Se advierte núcleo miomatoso {intramural|subseroso|submucoso|transmural} {anterior|posterior|lateral derecho|lateral izquierdo} que mide … mm de diámetro.' } ] },
    { tipo: 'multiple', id: 'medidas', compacta: true, opciones: [
        { t: 'Útero mide: … mm DL (hasta OCE) x … mm DAP x … mm DT.' } ] },
    { tipo: 'unica', id: 'endometrio', compacta: true, opciones: [
        { t: 'Endometrio lineal, ecogénico y homogéneo que mide … mm de espesor a nivel fúndico.' },
        { t: 'Endometrio ecogénico y homogéneo, mide … mm de espesor a nivel fúndico.' } ] },
    { tipo: 'multiple', id: 'foliculos', compacta: true, opciones: [
        { t: 'Se advierten aisladas imágenes foliculares bilaterales que no superan los … mm.' } ] },
    { tipo: 'unica', id: 'ovarioDer', compacta: true, opciones: [
        { t: 'Ovario derecho mide … x … mm, sin imágenes destacables.' },
        { t: 'Ovario derecho mide … x … mm y presenta imagen quística simple que mide … mm.' },
        { t: 'Ovario derecho mide … x … mm y presenta imagen folicular dominante que mide … mm.' } ] },
    { tipo: 'unica', id: 'ovarioIzq', compacta: true, opciones: [
        { t: 'Ovario izquierdo mide … x … mm, sin imágenes destacables.' },
        { t: 'Ovario izquierdo mide … x … mm y presenta imagen quística simple que mide … mm.' },
        { t: 'Ovario izquierdo mide … x … mm y presenta imagen folicular dominante que mide … mm.' } ] },
    { tipo: 'unica', id: 'douglas', compacta: true, opciones: [
        { t: 'Fondo de saco de Douglas libre.' },
        { t: 'Discreta cantidad de líquido libre en fondo de saco de Douglas.' } ] }
  ]
};

/* orden en que aparecen los estudios en todas las planillas */
ESTUDIOS.ORDEN = ['mamografia', 'ecoMamaria', 'ecoTransvaginal'];
})();

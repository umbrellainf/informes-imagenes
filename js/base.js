/* ============================================================
   VALORES COMUNES A TODOS LOS CENTROS
   (tipografía, plantilla Word, sello y datos de la profesional).
   Cada centro solo declara lo que lo diferencia: ver js/centros/_plantilla-nuevo-centro.js
   ============================================================ */
window.CENTROS = window.CENTROS || {};
window.definirCentro = function (cfg) {
  const B = {
    plantillaDocx: 'assets/base/plantilla.docx',
    fuentes: { r: 'assets/base/fonts/BookAntiqua-regular.ttf', b: 'assets/base/fonts/BookAntiqua-bold.ttf',
               i: 'assets/base/fonts/BookAntiqua-italic.ttf', bi: 'assets/base/fonts/BookAntiqua-boldItalic.ttf' },
    logo:  { wPt: 142.87, hPt: 52.13, rid: 'rId7', media: 'word/media/image1.png', enPlantilla: false },
    firma: { wPt: 67.5, hPt: 69.05, media: 'word/media/image2.png', enPlantilla: true, recorte: null },   // el sello NO viene incluido: se carga una vez en cada dispositivo
    profesional: ['Dra. Gil María Laura', 'Médica especialista en Diagnóstico por Imágenes', 'MN: 165.242 - MP: 239.651']
  };
  const out = Object.assign({}, B, cfg);
  out.estudios = cfg.estudios || (window.ESTUDIOS ? window.ESTUDIOS.ORDEN : []);   // por defecto: todos los estudios
  out.fuentes = Object.assign({}, B.fuentes, cfg.fuentes);
  out.logo = Object.assign({}, B.logo, cfg.logo);
  out.firma = Object.assign({}, B.firma, cfg.firma);
  window.CENTROS[cfg.id] = out;
};

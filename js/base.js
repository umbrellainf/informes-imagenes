/* ============================================================
   VALORES COMUNES A TODOS LOS CENTROS
   (tipografía y plantilla Word).
   Cada centro solo declara lo que lo diferencia: ver js/centros/_plantilla-nuevo-centro.js
   ============================================================ */
window.CENTROS = window.CENTROS || {};
window.definirCentro = function (cfg) {
  const B = {
    plantillaDocx: 'assets/base/plantilla.docx',
    fuentes: { r: 'assets/base/fonts/BookAntiqua-regular.ttf', b: 'assets/base/fonts/BookAntiqua-bold.ttf',
               i: 'assets/base/fonts/BookAntiqua-italic.ttf', bi: 'assets/base/fonts/BookAntiqua-boldItalic.ttf' },
    logo:  { wPt: 142.87, hPt: 52.13, rid: 'rId7', media: 'word/media/image1.png', enPlantilla: false },
    firma: { wPt: 232, hPt: 84, media: 'word/media/image2.png', enPlantilla: true, recorte: null }   // SELLO COMPLETO (firma + datos): no viene incluido, se carga una vez por dispositivo
  };
  const out = Object.assign({}, B, cfg);
  out.estudios = cfg.estudios || (window.ESTUDIOS ? window.ESTUDIOS.ORDEN : []);   // por defecto: todos los estudios
  out.fuentes = Object.assign({}, B.fuentes, cfg.fuentes);
  out.logo = Object.assign({}, B.logo, cfg.logo);
  out.firma = Object.assign({}, B.firma, cfg.firma);
  window.CENTROS[cfg.id] = out;
};

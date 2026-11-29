/* Generador de .docx: parte de la plantilla del modelo (misma fuente, estilos, logo y firma) y escribe el cuerpo. */
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const F = '<w:rFonts w:ascii="Book Antiqua" w:cs="Book Antiqua" w:eastAsia="Book Antiqua" w:hAnsi="Book Antiqua"/>';
  const rpr = o => F + (o.b ? '<w:b w:val="1"/><w:bCs w:val="1"/>' : '') + (o.i ? '<w:i w:val="1"/><w:iCs w:val="1"/>' : '') +
    (o.sz ? `<w:sz w:val="${o.sz}"/><w:szCs w:val="${o.sz}"/>` : '') + (o.u ? '<w:u w:val="single"/>' : '');
  const ppr = o => '<w:pPr><w:spacing w:after="0" w:lineRule="auto"/>' + (o.c ? '<w:jc w:val="center"/>' : '') + `<w:rPr>${rpr(o)}</w:rPr></w:pPr>`;
  const par = (texto, o) => '<w:p>' + ppr(o) + (texto === '' ? '' :
    `<w:r><w:rPr>${rpr(o)}<w:rtl w:val="0"/></w:rPr><w:t xml:space="preserve">${esc(texto)}</w:t></w:r>`) + '</w:p>';
  const run = (txt, o) => `<w:r><w:rPr>${rpr(o)}<w:rtl w:val="0"/></w:rPr><w:t xml:space="preserve">${esc(txt)}</w:t></w:r>`;
  const parU = (pre, resto, o) => '<w:p>' + ppr(o) + run(pre, Object.assign({}, o, { u: 1 })) + run(resto, o) + '</w:p>';
  const EMU = pt => Math.round(pt * 12700);
  function logo(l, salto) {
    const cx = EMU(l.wPt), cy = EMU(l.hPt);
    return `<w:p><w:pPr>${salto ? '<w:pageBreakBefore/>' : ''}<w:pBdr><w:bottom w:color="000000" w:space="1" w:sz="6" w:val="single"/></w:pBdr><w:rPr>${rpr({ b: 1, i: 1 })}</w:rPr></w:pPr>` +
      `<w:r><w:rPr>${rpr({ b: 1, i: 1 })}</w:rPr><w:drawing><wp:inline distB="0" distT="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent b="0" l="0" r="0" t="0"/>` +
      `<wp:docPr descr="Logotipo" id="2099536308" name="logo.png"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic>` +
      `<pic:nvPicPr><pic:cNvPr descr="Logotipo" id="0" name="logo.png"/><pic:cNvPicPr preferRelativeResize="0"/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${l.rid}"/>` +
      `<a:srcRect b="0" l="0" r="0" t="0"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>` +
      `<a:prstGeom prst="rect"/><a:ln/></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
  }
  async function crear(modelo, cfg) {
    const zip = await JSZip.loadAsync(await (await fetch(cfg.plantillaDocx)).arrayBuffer());
    const tpl = await zip.file('word/document.xml').async('string');
    const im = modelo.imagenes || {};
    const bytes = async u => new Uint8Array(await (await fetch(u)).arrayBuffer());
    if (im.logo) zip.file(cfg.logo.media, await bytes(im.logo));
    const solo = !!cfg.soloTexto;
    let ft = await zip.file('word/footer1.xml').async('string'), ftCambio = false;
    if (solo) {   // solo texto: sin logo, sin sello y sin pie
      const vacio = await bytes('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
      zip.file(cfg.logo.media, vacio); zip.file(cfg.firma.media, vacio);
      zip.file('word/footer1.xml', ft.slice(0, ft.indexOf('<w:p ')) + '<w:p><w:pPr><w:spacing w:after="0"/></w:pPr></w:p></w:ftr>');
    } else {
    if (im.firma) { zip.file(cfg.firma.media, await bytes(im.firma)); if (cfg.firma.recorte) ft = ft.replace(cfg.firma.recorte, '<a:srcRect b="0" l="0" r="0" t="0"/>'); ftCambio = true; }
    const defs = ['Dra. Gil María Laura', 'Médica especialista en Diagnóstico por Imágenes', 'MN: 165.242 - MP: 239.651'];
    defs.forEach((x, i) => { const n = cfg.profesional[i] != null ? cfg.profesional[i] : ''; if (n !== x) { ft = ft.replace(esc(x), esc(n)); ftCambio = true; } });
    if (ftCambio) zip.file('word/footer1.xml', ft);
    }
    const HB = { b: 1, i: 1, sz: 24 };
    const cab = modelo.cab || ['PACIENTE: ' + modelo.paciente, 'DNI: ' + modelo.dni, 'FECHA: ' + modelo.fecha];
    const paginas = modelo.paginas || [{ titulo: modelo.titulo, bloques: modelo.bloques }];
    let body = '';
    paginas.forEach((pg, pi) => {
      if (!solo) body += logo(cfg.logo, pi > 0);
      cab.forEach(l => { body += par(l, HB); });
      body += par('', { b: 1, i: 1, sz: 12 }) + par('', { b: 1, u: 1, sz: 24 }) + par('', { b: 1, u: 1, sz: 24 });
      body += par(pg.titulo, { b: 1, u: 1, sz: 24, c: 1 }) + par('', { b: 1, u: 1, sz: 24, c: 1 });
      pg.bloques.forEach(b => {
        if (b.t === 'blank') body += par('', {});
        else if (b.t === 'titulo') body += par(b.s, { b: 1, u: 1, sz: 24, c: 1 }) + par('', { b: 1, u: 1, sz: 24, c: 1 });
        else if (b.t === 'subtitulo') body += par(b.s, { u: 1 });
        else if (b.u && b.s.indexOf(b.u) === 0) body += parU(b.u, b.s.slice(b.u.length), {});
        else body += par(b.s, {});
      });
    });
    body += '<w:sectPr><w:footerReference w:type="default" r:id="rId9"/><w:pgSz w:h="16838" w:w="11906" w:orient="portrait"/>' +
      '<w:pgMar w:bottom="1417" w:top="1417" w:left="1701" w:right="1701" w:header="708" w:footer="708" w:gutter="0"/><w:pgNumType w:start="1"/></w:sectPr>';
    zip.file('word/document.xml', tpl.replace('@@BODY@@', body));
    return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  window.DocxInforme = { crear };
})();

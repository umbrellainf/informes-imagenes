/* Generador de PDF propio (sin librerías): embebe las fuentes Book Antiqua del modelo. */
(function () {
  const L = { PW: 595.276, PH: 841.89, ML: 85.05, TW: 425.2,
    logoTop: 70.85, lineTop: 124.4, hdrTop: 136.3, hdrPitch: 14.45,
    titleTop: 215.8, titlePitch: 14.45, bodyGap: 28.7, bodyPitch: 13.2, bodyBottom: 714,
    page2Top: 73.1,
    // pie de firma (se calibra contra el .docx)
    firmaTop: 714.8, firmaPitch: 13.65, firmaTextTop: 759.2 };
  const enc = new TextEncoder();
  const W1252 = { 0x20AC:0x80,0x201A:0x82,0x0192:0x83,0x201E:0x84,0x2026:0x85,0x2020:0x86,0x2021:0x87,0x02C6:0x88,0x2030:0x89,0x0160:0x8A,0x2039:0x8B,0x0152:0x8C,0x017D:0x8E,0x2018:0x91,0x2019:0x92,0x201C:0x93,0x201D:0x94,0x2022:0x95,0x2013:0x96,0x2014:0x97,0x02DC:0x98,0x2122:0x99,0x0161:0x9A,0x203A:0x9B,0x0153:0x9C,0x017E:0x9E,0x0178:0x9F };
  const code = ch => { const c = ch.charCodeAt(0); if (c >= 32 && c < 127) return c; if (W1252[c]) return W1252[c]; if (c >= 160 && c <= 255) return c; return 63; };
  const M = () => window.METRICAS;
  const ancho = (s, k, size) => { let w = 0; const m = M()[k].w; for (const ch of s) w += m[code(ch) - 32] || 0; return w * size / 1000; };
  const hex = s => { let o = ''; for (const ch of s) o += code(ch).toString(16).padStart(2, '0'); return '<' + o + '>'; };
  const f2 = n => (Math.round(n * 100) / 100).toString();

  function envolver(texto, k, size, maxW) {
    const out = [];
    texto.split('\n').forEach(par => {
      const pal = par.split(/\s+/).filter(Boolean);
      if (!pal.length) { out.push(''); return; }
      let lin = '';
      pal.forEach(p => {
        const prueba = lin ? lin + ' ' + p : p;
        if (ancho(prueba, k, size) <= maxW || !lin) lin = prueba; else { out.push(lin); lin = p; }
      });
      out.push(lin);
    });
    return out;
  }

  async function comprimir(u8) {
    if (typeof CompressionStream === 'undefined') return null;
    const cs = new CompressionStream('deflate');
    const w = cs.writable.getWriter(); w.write(u8); w.close();
    return new Uint8Array(await new Response(cs.readable).arrayBuffer());
  }
  async function cargarBytes(url) { const r = await fetch(url); if (!r.ok) throw new Error('No se pudo cargar ' + url); return new Uint8Array(await r.arrayBuffer()); }
  async function cargarRGB(url) {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Imagen ' + url)); i.src = url; });
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data; const rgb = new Uint8Array(c.width * c.height * 3);
    for (let i = 0, j = 0; i < d.length; i += 4) { rgb[j++] = d[i]; rgb[j++] = d[i + 1]; rgb[j++] = d[i + 2]; }
    return { w: c.width, h: c.height, rgb };
  }

  class Writer {
    constructor() { this.parts = []; this.len = 0; this.off = []; }
    raw(u8) { this.parts.push(u8); this.len += u8.length; }
    txt(s) { this.raw(enc.encode(s)); }
    obj(n, dict, stream) {
      this.off[n] = this.len;
      this.txt(n + ' 0 obj\n');
      if (stream) { this.txt('<< ' + dict + ' /Length ' + stream.length + ' >>\nstream\n'); this.raw(stream); this.txt('\nendstream\nendobj\n'); }
      else this.txt(dict + '\nendobj\n');
    }
    finish(root, info) {
      const xr = this.len, n = this.off.length;
      let s = 'xref\n0 ' + n + '\n0000000000 65535 f \n';
      for (let i = 1; i < n; i++) s += String(this.off[i]).padStart(10, '0') + ' 00000 n \n';
      s += 'trailer\n<< /Size ' + n + ' /Root ' + root + ' 0 R /Info ' + info + ' 0 R >>\nstartxref\n' + xr + '\n%%EOF';
      this.txt(s);
      return new Blob(this.parts, { type: 'application/pdf' });
    }
  }

  async function crear(modelo, cfg, titulo) {
    const w = new Writer(); w.txt('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    // --- armado de páginas (listas de operaciones) ---
    const usados = new Set(['bi', 't']);
    const pages = []; let ops = [];
    const baseline = (top, k, size) => L.PH - (top + size * (1 + M()[k].desc / 1000));
    const texto = (s, k, size, x, top) => { usados.add(k); ops.push(`BT /${k} ${size} Tf ${f2(x)} ${f2(baseline(top, k, size))} Td ${hex(s)} Tj ET`); };
    const centrado = (s, k, size, top) => { const a = ancho(s, k, size); const x = L.ML + (L.TW - a) / 2; texto(s, k, size, x, top); return { x, a }; };
    const linea = (x1, x2, topY, grosor) => ops.push(`${f2(grosor)} w ${f2(x1)} ${f2(L.PH - topY)} m ${f2(x2)} ${f2(L.PH - topY)} l S`);
    const imagen = (nombre, x, top, wp, hp) => ops.push(`q ${f2(wp)} 0 0 ${f2(hp)} ${f2(x)} ${f2(L.PH - top - hp)} cm /${nombre} Do Q`);
    const solo = !!cfg.soloTexto, conSello = !solo && !!(modelo.imagenes && modelo.imagenes.firma);
    const limite = solo ? 771 : L.bodyBottom, cab = modelo.cab || ['PACIENTE: ' + modelo.paciente, 'DNI: ' + modelo.dni, 'FECHA: ' + modelo.fecha];
    const pie = () => {
      const fx = L.ML + (L.TW - cfg.firma.wPt) / 2;
      if (conSello) imagen('Im2', fx, L.firmaTop, cfg.firma.wPt, cfg.firma.hPt);
      cfg.profesional.forEach((s, i) => centrado(s, 't', 11, L.firmaTextTop + i * L.firmaPitch));
    };
    // encabezado de cada hoja (en FEM se repite cuando empieza un estudio en hoja nueva)
    const hdrTop = solo ? L.page2Top : L.hdrTop;
    const encabezado = () => {
      if (!solo) { imagen('Im1', L.ML, L.logoTop, cfg.logo.wPt, cfg.logo.hPt); linea(L.ML, L.ML + L.TW, L.lineTop, 0.75); }
      cab.forEach((r, i) => texto(r, 'bi', 12, L.ML, hdrTop + i * L.hdrPitch));
      return hdrTop + (cab.length - 1) * L.hdrPitch + 50.6;
    };
    let top = 0;
    const avanzar = alto => { if (top + alto > limite) { pages.push(ops); ops = []; top = L.page2Top; } };
    const paginas = modelo.paginas || [{ titulo: modelo.titulo, bloques: modelo.bloques }];
    paginas.forEach((pg, pi) => {
      if (pi > 0) { pages.push(ops); ops = []; }
      top = encabezado();
      const tl = pg.titulo ? envolver(pg.titulo, 'b', 12, L.TW) : [''];
      tl.forEach(s => { if (s) { const r = centrado(s, 'b', 12, top); linea(r.x, r.x + r.a, top + 10.5, 0.7); } top += L.titlePitch; });
      top = top - L.titlePitch + L.bodyGap;
      pg.bloques.forEach(b => {
        if (b.t === 'titulo') {
          envolver(b.s, 'b', 12, L.TW).forEach(s => { avanzar(L.titlePitch); const r = centrado(s, 'b', 12, top); linea(r.x, r.x + r.a, top + 10.5, 0.7); top += L.titlePitch; });
          avanzar(L.titlePitch); top += L.titlePitch; return;
        }
        const lineas = b.t === 'blank' ? [''] : envolver(b.s, 'r', 11, L.TW);
        lineas.forEach((s, k) => {
          avanzar(L.bodyPitch);
          if (s) {
            texto(s, 'r', 11, L.ML, top);
            if (b.t === 'subtitulo') linea(L.ML, L.ML + ancho(s, 'r', 11), top + 10.3, 0.55);
            else if (k === 0 && b.u && s.indexOf(b.u) === 0) linea(L.ML, L.ML + ancho(b.u, 'r', 11), top + 10.3, 0.55);   // prefijo subrayado (ej. AXILAS)
          }
          top += L.bodyPitch;
        });
      });
    });
    pages.push(ops);
    pages.forEach((_, i) => { /* pie en todas las páginas */ });
    // pie por página
    const opsFinal = pages.map(o => { ops = o; if (!solo) pie(); return ops; });

    // --- objetos ---
    const claves = ['r', 'b', 'i', 'bi'].filter(k => usados.has(k));
    const nombres = { r: 'BookAntiqua', b: 'BookAntiqua-Bold', i: 'BookAntiqua-Italic', bi: 'BookAntiqua-BoldItalic', t: 'Times-Italic' };
    let n = 2; const id = {}; claves.forEach(k => { id[k] = { file: ++n, desc: ++n, font: ++n }; });
    id.t = { font: ++n }; if (!solo) id.im1 = ++n; if (conSello) id.im2 = ++n; const info = ++n; const pageIds = []; opsFinal.forEach(() => { pageIds.push({ c: ++n, p: ++n }); });
    w.obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    w.obj(2, '<< /Type /Pages /Count ' + pageIds.length + ' /Kids [' + pageIds.map(p => p.p + ' 0 R').join(' ') + '] >>');
    for (const k of claves) {
      const bytes = await cargarBytes(cfg.fuentes[k]); const z = await comprimir(bytes);
      w.obj(id[k].file, '/Length1 ' + bytes.length + (z ? ' /Filter /FlateDecode' : ''), z || bytes);
      const m = M()[k];
      w.obj(id[k].desc, `<< /Type /FontDescriptor /FontName /${nombres[k]} /Flags ${m.ia ? 96 : 32} /FontBBox [${m.bbox.join(' ')}] /ItalicAngle ${m.ia} /Ascent ${m.asc} /Descent ${m.desc} /CapHeight ${m.cap} /StemV 80 /FontFile2 ${id[k].file} 0 R >>`);
      w.obj(id[k].font, `<< /Type /Font /Subtype /TrueType /BaseFont /${nombres[k]} /FirstChar 32 /LastChar 255 /Widths [${m.w.join(' ')}] /FontDescriptor ${id[k].desc} 0 R /Encoding /WinAnsiEncoding >>`);
    }
    w.obj(id.t.font, `<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic /FirstChar 32 /LastChar 255 /Widths [${M().t.w.join(' ')}] /Encoding /WinAnsiEncoding >>`);
    for (const [key, src] of (solo ? [] : [['im1', (modelo.imagenes && modelo.imagenes.logo) || cfg.logo.src]]).concat(conSello ? [['im2', modelo.imagenes.firma]] : [])) {
      const im = await cargarRGB(src); const z = await comprimir(im.rgb);
      w.obj(id[key], `/Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8` + (z ? ' /Filter /FlateDecode' : ''), z || im.rgb);
    }
    const fontRes = claves.map(k => `/${k} ${id[k].font} 0 R`).join(' ') + ` /t ${id.t.font} 0 R`;
    opsFinal.forEach((o, i) => {
      w.obj(pageIds[i].c, '', enc.encode(o.join('\n')));
      w.obj(pageIds[i].p, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${L.PW} ${L.PH}] /Contents ${pageIds[i].c} 0 R /Resources << /Font << ${fontRes} >> /XObject << ${solo ? '' : `/Im1 ${id.im1} 0 R`}${conSello ? ` /Im2 ${id.im2} 0 R` : ''} >> >> >>`);
    });
    const safe = s => '(' + String(s).replace(/[()\\]/g, '').replace(/[^\x20-\x7E]/g, '') + ')';
    w.obj(info, `<< /Title ${safe(titulo)} /Producer (Informes por imagenes) >>`);
    return w.finish(1, info);
  }
  window.PDFInforme = { crear, L };
})();

(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const id = (new URLSearchParams(location.search).get('centro') || 'fem').replace(/[^a-z0-9_-]/gi, '');
  let cfg, S, editando = false, nCustom = 0;
  if (id === 'fem') { document.body.classList.add('tema-fem'); const mt = document.querySelector('meta[name=theme-color]'); if (mt) mt.setAttribute('content', '#7a1636'); }   // solo FEM conserva el bordó
  const hoy = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const nuevo = () => ({ paciente: '', dni: '', fecha: hoy(), sel: {}, txt: {}, extra: {}, val: {}, custom: {}, archivo: '', manual: false, logo: null, centro: '', slot: {}, lab: {}, mods: null });
  /* El sello es de la profesional (igual para todos los centros): se carga una vez y queda guardado en este dispositivo */
  const SK = 'sello-profesional'; let SELLO = null;
  try { SELLO = localStorage.getItem(SK) || null; } catch (e) {}
  const KEY = () => 'informe-' + id;
  const guardar = () => { try { localStorage.setItem(KEY(), JSON.stringify(S)); } catch (e) {} };
  const cargarEstado = () => { try { const s = JSON.parse(localStorage.getItem(KEY())); if (s && s.sel) return Object.assign(nuevo(), s); } catch (e) {} return nuevo(); };
  let toastT; const aviso = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); };

  function cargarCfg() {
    return new Promise((ok, no) => {
      if (window.CENTROS[id]) return ok(window.CENTROS[id]);
      const s = document.createElement('script'); s.src = 'js/centros/' + id + '.js';
      s.onload = () => window.CENTROS[id] ? ok(window.CENTROS[id]) : no(new Error('Centro sin configuración'));
      s.onerror = () => no(new Error('No se encontró la planilla de este centro'));
      document.head.appendChild(s);
    });
  }

  /* ---------- logo y sello: reemplazables / quitables, siempre en el mismo recuadro ---------- */
  const PXPT = 8, ALIN = { logo: 'izq-abajo', firma: 'centro' };
  function boxear(src, wPt, hPt, alin, dens) {
    return new Promise((ok, no) => {
      const px = dens || PXPT, c = document.createElement('canvas'); c.width = Math.round(wPt * px); c.height = Math.round(hPt * px);
      if (!src) return ok(c.toDataURL('image/png'));
      const im = new Image();
      im.onload = () => {
        const k = Math.min(c.width / im.naturalWidth, c.height / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
        const x = alin === 'centro' ? (c.width - w) / 2 : 0, y = alin === 'centro' ? (c.height - h) / 2 : c.height - h;
        const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, x, y, w, h); ok(c.toDataURL('image/png'));
      };
      im.onerror = () => no(new Error('Imagen no válida')); im.src = src;
    });
  }
  const leer = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
  const srcPantalla = slot => slot === 'firma' ? (SELLO || '') : (S[slot] == null ? cfg[slot].src : (S[slot] === 'none' ? '' : S[slot]));
  function bloqueImagen(slot, rotulo) {
    const esSello = slot === 'firma';
    const cont = el('div', 'imgbloque ' + slot);
    const vacio = esSello ? !SELLO : S[slot] === 'none';
    const caja = el('div', 'imgcaja' + (vacio ? ' vacia' : '')); caja.setAttribute('data-vacio', 'Sin ' + rotulo);
    const src = srcPantalla(slot); if (src) { const im = el('img'); im.src = src; im.alt = rotulo; caja.append(im); }
    const ctl = el('div', 'imgctl');
    const file = el('input'); file.type = 'file'; file.accept = 'image/*'; file.hidden = true;
    file.addEventListener('change', async () => {
      if (!file.files[0]) return;
      try {
        const u = await boxear(await leer(file.files[0]), cfg[slot].wPt, cfg[slot].hPt, ALIN[slot], slot === 'firma' ? 6 : 8);
        if (esSello) { SELLO = u; try { localStorage.setItem(SK, u); } catch (e) { aviso('No se pudo guardar el sello en este dispositivo'); } } else S[slot] = u;
        guardar(); render(); aviso('Listo: ' + rotulo + (esSello ? ' guardado en este dispositivo' : ' cambiado'));
      } catch (e) { aviso('No se pudo usar esa imagen'); }
    });
    const b1 = el('button', null, esSello && !SELLO ? 'Cargar sello' : 'Cambiar'); b1.type = 'button'; b1.addEventListener('click', () => file.click());
    ctl.append(b1, file);
    if (esSello) {
      if (SELLO) { const b2 = el('button', null, 'Quitar'); b2.type = 'button'; b2.addEventListener('click', () => { if (confirm('¿Quitar el sello de este dispositivo?')) { SELLO = null; try { localStorage.removeItem(SK); } catch (e) {} render(); } }); ctl.append(b2); }
      else { const dl = el('a', 'plantilla-link', 'Bajar imagen en blanco'); dl.href = 'assets/base/sello-en-blanco.png'; dl.setAttribute('download', 'sello-en-blanco.png'); ctl.append(dl); }
    } else {
      if (S[slot] !== 'none') { const b2 = el('button', null, 'Quitar'); b2.type = 'button'; b2.addEventListener('click', () => { S[slot] = 'none'; guardar(); render(); }); ctl.append(b2); }
      if (S[slot] != null) { const b3 = el('button', null, 'Restaurar'); b3.type = 'button'; b3.addEventListener('click', () => { S[slot] = null; guardar(); render(); }); ctl.append(b3); }
    }
    cont.append(caja, ctl); return cont;
  }
  async function imagenesParaExportar() {
    const out = { firma: SELLO || null };   // sin sello cargado: no se imprime nada
    const c = cfg.logo;
    if (S.logo === 'none') out.logo = await boxear(null, c.wPt, c.hPt, ALIN.logo);
    else if (S.logo != null) out.logo = S.logo;
    else out.logo = c.enPlantilla ? null : await boxear(c.src, c.wPt, c.hPt, ALIN.logo);   // enPlantilla: usa la imagen original del modelo
    return out;
  }
  function fuentes() {
    const f = cfg.fuentes, st = document.createElement('style');
    st.textContent = [['r', 400, 'normal'], ['b', 700, 'normal'], ['i', 400, 'italic'], ['bi', 700, 'italic']]
      .map(([k, w, s]) => `@font-face{font-family:"BA";src:url("${f[k]}");font-weight:${w};font-style:${s};font-display:swap}`).join('');
    document.head.appendChild(st);
  }

  /* ---------- estudios (módulos) de este centro ---------- */
  function prepararModulos() {
    cfg.modulos = cfg.estudios.map(mid => {
      const M = window.ESTUDIOS[mid];
      return { id: mid, nombre: M.nombre, hoja: M.hoja || mid, secciones: M.secciones.map(s => Object.assign({}, s, { id: mid + '.' + s.id }, s.de ? { de: mid + '.' + s.de } : {})) };
    });
  }
  const cfgSecciones = () => cfg.modulos.reduce((a, M) => a.concat(M.secciones), []);
  const modulosActivos = () => cfg.modulos.filter(M => S.mods.indexOf(M.id) >= 0);

  /* ---------- items de cada sección (incluye líneas agregadas) ---------- */
  const itemsDe = sec => {
    const base = (sec.opciones || []).map((o, i) => ({ id: sec.id + ':' + i, t: o.t, editable: !!o.editable }));
    const cus = (S.custom[sec.id] || []).map(c => ({ id: sec.id + ':' + c.id, t: c.t, custom: true, cid: c.id }));
    return base.concat(cus);
  };
  const textoDe = it => it.custom ? it.t : (S.txt[it.id] != null ? S.txt[it.id] : it.t);
  const labDe = (sec, def) => S.lab[sec.id] != null ? S.lab[sec.id] : def;
  const unica = sec => sec.tipo === 'estudio' || sec.tipo === 'unica' || sec.tipo === 'categoria';   // categoría conjunta: una sola opción

  /* Marcas dentro de un texto:  ...  o  …  = valor a completar ·  {a|b|c} = elegir una (selector) ·  [[a|b|c]] = elegir una tildando en la misma línea ·  __AXILAS__ al inicio = subrayado */
  const RX = /\[\[([^\[\]]+)\]\]|\{([^{}]+)\}|…+|\.{3,}/g;
  function partes(raw) {
    let u = '', s = String(raw);
    const m = s.match(/^__(.+?)__/); if (m) { u = m[1]; s = u + s.slice(m[0].length); }
    const segs = []; let ult = 0, n = 0, r; RX.lastIndex = 0;
    while ((r = RX.exec(s))) {
      if (r.index > ult) segs.push({ t: 'txt', s: s.slice(ult, r.index) });
      segs.push(r[1] ? { t: 'tic', o: r[1].split('|').map(x => x.trim()), i: n++ } : r[2] ? { t: 'sel', o: r[2].split('|').map(x => x.trim()), i: n++ } : { t: 'num', i: n++ });
      ult = RX.lastIndex;
    }
    if (ult < s.length) segs.push({ t: 'txt', s: s.slice(ult) });
    return { u, segs };
  }
  function resolver(it) {
    const { u, segs } = partes(textoDe(it)), v = S.slot[it.id] || [];
    const s = segs.map(g => g.t === 'txt' ? g.s : g.t === 'num' ? ((v[g.i] || '').trim() || '…') : (v[g.i] || g.o.join('/'))).join('').replace(/\s+/g, ' ').trim();
    return { s, u: u && s.indexOf(u) === 0 ? u : '' };
  }

  function alternar(sec, it) {
    if (S.sel[it.id]) delete S.sel[it.id];
    else { if (unica(sec)) itemsDe(sec).forEach(o => delete S.sel[o.id]); S.sel[it.id] = true; if (sec.de) S.sel[sec.de] = true; }   // tildar una opción tilda su título (ej. RECOMENDACIÓN)
    refrescar(); guardar(); actualizarNombre();
  }
  function refrescar() {
    document.querySelectorAll('.op').forEach(r => { const on = !!S.sel[r.dataset.id]; r.classList.toggle('on', on); r.querySelector('.chk').setAttribute('aria-checked', on); });
  }

  /* ---------- armado de la planilla en pantalla ---------- */
  function pintarTexto(t, sec, it) {
    t.textContent = '';
    if (editando) { t.textContent = textoDe(it); return; }
    const { u, segs } = partes(textoDe(it)); let uHecho = !u;
    segs.forEach(g => {
      if (g.t === 'txt') {
        if (!uHecho && g.s.indexOf(u) === 0) { const uu = el('u', null, u); t.append(uu, document.createTextNode(g.s.slice(u.length))); uHecho = true; }
        else t.append(document.createTextNode(g.s));
        return;
      }
      const sel = () => { if (!S.sel[it.id]) alternar(sec, it); };
      const guardarSlot = v => { (S.slot[it.id] = S.slot[it.id] || [])[g.i] = v; guardar(); };
      const val = (S.slot[it.id] || [])[g.i] || '';
      if (g.t === 'num') {
        const inp = el('input', 'slot' + (sec.tipo === 'estudio' ? ' slot-txt' : '')); inp.type = 'text'; inp.value = val; inp.placeholder = '…';
        inp.inputMode = sec.tipo === 'estudio' ? 'text' : 'decimal'; inp.autocomplete = 'off'; inp.setAttribute('aria-label', 'Valor a completar');
        const ancho = () => { inp.style.width = Math.max(sec.tipo === 'estudio' ? 9 : 3.4, inp.value.length + 1.6) + 'ch'; }; ancho();
        inp.addEventListener('input', () => { guardarSlot(inp.value); ancho(); sel(); });
        inp.addEventListener('focus', sel); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
        t.append(inp);
      } else if (g.t === 'tic') {
        const w = el('span', 'tics');
        g.o.forEach(x => {
          const b = el('button', 'tic' + (val === x ? ' on' : ''), x); b.type = 'button'; b.setAttribute('aria-pressed', val === x);
          b.addEventListener('click', e => { e.stopPropagation(); const nv = val === x ? '' : x; guardarSlot(nv); if (nv) sel(); render(); });
          w.append(b);
        });
        t.append(w);
      } else {
        const s = el('select', 'slot slot-sel'); s.setAttribute('aria-label', 'Elegir una opción');
        const o0 = el('option', null, 'elegir'); o0.value = ''; s.append(o0);
        g.o.forEach(x => { const o = el('option', null, x); o.value = x; s.append(o); });
        s.value = val; s.addEventListener('change', () => { guardarSlot(s.value); sel(); });
        t.append(s);
      }
    });
  }
  function fila(sec, it) {
    const r = el('div', 'op'); r.dataset.id = it.id;
    const chk = el('button', 'chk'); chk.type = 'button'; chk.setAttribute('role', 'checkbox'); chk.setAttribute('aria-label', 'Tildar opción');
    const t = el('span', 'txt'); pintarTexto(t, sec, it); t.contentEditable = editando ? 'true' : 'false';
    t.addEventListener('input', e => { if (e.target !== t) return;   // lo que se escribe en un mini campo no es edición del texto
      if (it.custom) { S.custom[sec.id].find(c => c.id === it.cid).t = t.textContent; } else S.txt[it.id] = t.textContent; delete S.slot[it.id]; guardar(); actualizarNombre(); });
    const cuerpo = el('span', 'cuerpo'); cuerpo.append(t); r.append(chk, cuerpo);
    if (it.editable) {
      const ex = el('span', 'extra'); ex.contentEditable = 'true'; ex.dataset.ph = '(EDITAR)'; ex.textContent = S.extra[it.id] || '';
      ex.addEventListener('focus', () => { if (!S.sel[it.id]) alternar(sec, it); });
      ex.addEventListener('input', () => { S.extra[it.id] = ex.textContent; guardar(); });
      ex.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ex.blur(); } });
      cuerpo.append(document.createTextNode(' '), ex);
    }
    if (it.custom) {
      const q = el('button', 'quitar', '✕'); q.type = 'button'; q.setAttribute('aria-label', 'Quitar línea');
      q.addEventListener('click', e => { e.stopPropagation(); S.custom[sec.id] = S.custom[sec.id].filter(c => c.id !== it.cid); delete S.sel[it.id]; guardar(); render(); });
      r.append(q);
    }
    r.addEventListener('click', e => {
      if (e.target.closest('.quitar') || e.target.closest('.extra') || e.target.closest('.slot') || e.target.closest('.tics')) return;
      if (editando && e.target.closest('.txt')) return;
      alternar(sec, it);
    });
    return r;
  }
  function rotulo(sec, def, cls) {
    const p = el(cls === 'et' ? 'span' : 'p', cls, labDe(sec, def));
    if (editando) { p.contentEditable = 'true'; p.addEventListener('input', () => { S.lab[sec.id] = p.textContent; guardar(); }); }
    return p;
  }
  function seccion(sec, hoja) {
    const bloque = el('section', 'sec sec-' + sec.tipo + (sec.compacta ? ' compacta' : ''));
    if (sec.tipo === 'subtitulo' && sec.tildable) {   // título que se tilda (ej. RECOMENDACIÓN:); destildarlo destilda sus opciones
      const r = el('div', 'op op-subtitulo'); r.dataset.id = sec.id;
      const chk = el('button', 'chk'); chk.type = 'button'; chk.setAttribute('role', 'checkbox'); chk.setAttribute('aria-label', 'Tildar título');
      r.append(chk, rotulo(sec, sec.t, 'sec-rotulo'));
      r.addEventListener('click', e => {
        if (editando && e.target.closest('.sec-rotulo')) return;
        if (S.sel[sec.id]) { delete S.sel[sec.id]; cfgSecciones().filter(x => x.de === sec.id).forEach(x => itemsDe(x).forEach(o => delete S.sel[o.id])); }
        else S.sel[sec.id] = true;
        refrescar(); guardar();
      });
      bloque.append(r); hoja.append(bloque); return;
    }
    if (sec.tipo === 'titulo' || sec.tipo === 'subtitulo') { bloque.append(rotulo(sec, sec.t, 'sec-rotulo')); hoja.append(bloque); return; }
    if (sec.ayuda) bloque.append(el('p', 'ayuda', sec.ayuda));
    if (sec.tipo === 'texto') {
      const row = el('div', 'texto'); row.append(rotulo(sec, sec.etiqueta, 'et'));
      const ta = el('textarea'); ta.rows = 3; ta.value = S.val[sec.id] || ''; ta.setAttribute('aria-label', labDe(sec, sec.etiqueta));
      const ajustar = () => { ta.style.height = 'auto'; ta.style.height = Math.max(ta.scrollHeight, 3 * 24) + 'px'; };
      ta.addEventListener('input', () => { S.val[sec.id] = ta.value; guardar(); ajustar(); });
      row.append(ta); bloque.append(row); hoja.append(bloque); setTimeout(ajustar, 0); return;
    }
    if (sec.etiqueta) bloque.append(rotulo(sec, sec.etiqueta, 'etiqueta'));
    const lista = el('div', 'lista'); itemsDe(sec).forEach(it => lista.append(fila(sec, it))); bloque.append(lista);
    if (sec.tipo !== 'categoria') {
      const add = el('button', 'agregar', '+ Agregar línea'); add.type = 'button';
      add.addEventListener('click', () => { const c = { id: 'c' + (++nCustom) + Date.now().toString(36), t: '' }; (S.custom[sec.id] = S.custom[sec.id] || []).push(c); S.sel[sec.id + ':' + c.id] = true; if (unica(sec)) itemsDe(sec).forEach(o => { if (o.id !== sec.id + ':' + c.id) delete S.sel[o.id]; }); guardar(); render(); const ts = document.querySelectorAll('[data-id="' + sec.id + ':' + c.id + '"] .txt'); if (ts[0]) { ts[0].contentEditable = 'true'; ts[0].focus(); } });
      bloque.append(add);
    }
    hoja.append(bloque);
  }
  function render() {
    const hoja = $('#hoja'); hoja.innerHTML = '';
    document.body.classList.toggle('editando', editando);
    if (editando) hoja.append(el('p', 'aviso-texto aviso-edicion', 'Modo edición: tocá cualquier texto para modificarlo. Marcas: ... = valor a completar · {a|b} = elegir una opción · __texto__ al inicio = subrayado. Al terminar tocá "Listo".'));
    if (!cfg.soloTexto) { const enc = el('div', 'encab'); enc.append(bloqueImagen('logo', 'logo')); hoja.append(enc); }
    else {
      hoja.append(el('p', 'aviso-texto', 'Esta planilla descarga solo el texto: sin logo ni sello.'));
      if (cfg.nombreEditable) {
        const row = el('label', 'dato centro-nombre'); row.append(el('span', 'dl', 'CENTRO:'));
        const ci = el('input'); ci.type = 'text'; ci.value = S.centro; ci.placeholder = '(escribir el nombre del centro)'; ci.autocomplete = 'off'; ci.autocapitalize = 'characters';
        ci.addEventListener('input', () => { S.centro = ci.value.toUpperCase(); if (ci.value !== S.centro) ci.value = S.centro; guardar(); actualizarNombre(); });
        row.append(ci); hoja.append(row);
      }
    }
    const datos = el('div', 'datos');
    [['PACIENTE:', 'paciente', 'text', '(a completar imprenta mayúscula)'], ['DNI:', 'dni', 'text', '(a completar imprenta mayúscula)'], ['FECHA:', 'fecha', 'date', '']].forEach(([lab, k, tipo, ph]) => {
      const row = el('label', 'dato'); row.append(el('span', 'dl', lab));
      const inp = el('input'); inp.type = tipo; inp.value = S[k]; inp.placeholder = ph; inp.autocomplete = 'off';
      if (k === 'paciente') { inp.autocapitalize = 'characters'; inp.spellcheck = false; inp.setAttribute('autocorrect', 'off'); }
      if (k === 'dni') { inp.inputMode = 'numeric'; }
      inp.addEventListener('input', () => { S[k] = k === 'paciente' ? inp.value.toUpperCase() : inp.value; if (k === 'paciente' && inp.value !== S[k]) inp.value = S[k]; guardar(); actualizarNombre(); });
      row.append(inp); datos.append(row);
    });
    hoja.append(datos);
    if (cfg.modulos.length > 1) {
      const bar = el('div', 'estudios-bar'); bar.append(el('span', 'eb-t', 'ESTUDIOS DEL INFORME:'));
      cfg.modulos.forEach(M => {
        const on = S.mods.indexOf(M.id) >= 0, b = el('button', 'chip' + (on ? ' on' : ''), M.nombre); b.type = 'button'; b.setAttribute('aria-pressed', on);
        b.addEventListener('click', () => { S.mods = on ? S.mods.filter(x => x !== M.id) : S.mods.concat(M.id); guardar(); render(); });
        bar.append(b);
      });
      hoja.append(bar);
    }
    const act = modulosActivos();
    if (!act.length) hoja.append(el('p', 'aviso-texto', 'Elegí al menos un estudio.'));
    act.forEach(M => {
      if (cfg.modulos.length > 1) hoja.append(el('p', 'modulo-rotulo', M.nombre));
      M.secciones.forEach(sec => seccion(sec, hoja));
    });
    if (!cfg.soloTexto) {
      const pie = el('div', 'firma'); pie.append(bloqueImagen('firma', 'sello'));
      hoja.append(pie);
    }
    refrescar();
  }

  /* ---------- modelo de salida (lo que se descarga) ---------- */
  const limpio = s => String(s).replace(/\(EDITAR\)/gi, '').replace(/\s+/g, ' ').trim();
  function armarModulo(M) {
    const r = { titulo: '', bloques: [] };
    let pend = [];
    const blanco = () => { const u = r.bloques[r.bloques.length - 1]; if (r.bloques.length && u.t !== 'blank') r.bloques.push({ t: 'blank' }); };
    const emitir = b => { if (pend.length) { pend.forEach(p => { if (p.t === 'blank') blanco(); else r.bloques.push(p); }); pend = []; } r.bloques.push(b); };
    M.secciones.forEach(sec => {
      if (sec.tipo === 'subtitulo' && sec.tildable) { pend = []; if (S.sel[sec.id]) { blanco(); emitir({ t: 'subtitulo', s: labDe(sec, sec.t) }); } return; }   // sale solo si está tildado
      if (sec.tipo === 'titulo' || sec.tipo === 'subtitulo') { pend = [{ t: 'blank' }, { t: sec.tipo, s: labDe(sec, sec.t) }]; return; }
      if (sec.tipo === 'texto' || sec.tipo === 'categoria') pend = [];   // conclusión y categoría no heredan títulos
      if (sec.tipo === 'texto') {
        const v = (S.val[sec.id] || '').trim(); if (!v) return; blanco();
        v.split(/\r?\n/).forEach((l, i) => emitir({ t: 'texto', s: i ? l.trim() : (labDe(sec, sec.etiqueta) + ' ' + l.trim()) }));
        return;
      }
      const sel = itemsDe(sec).filter(it => S.sel[it.id]);
      if (!sel.length) return;
      if (sec.tipo === 'estudio') { const it = sel[0]; r.titulo = limpio(resolver(it).s + ' ' + (it.editable ? (S.extra[it.id] || '') : '')).toUpperCase(); return; }
      if (sec.tipo === 'categoria') { blanco(); emitir({ t: 'texto', s: labDe(sec, sec.etiqueta) + ' ' + sel.map(it => limpio(resolver(it).s).replace(/\.$/, '')).join(' / ') + '.' }); return; }
      sel.forEach(it => { const x = resolver(it), s = limpio(x.s); if (s) emitir({ t: 'texto', s, u: x.u && s.indexOf(x.u) === 0 ? x.u : '' }); });
    });
    return r;
  }
  function armarModelo() {
    const m = { paciente: S.paciente.trim().toUpperCase(), dni: S.dni.trim(), fecha: S.fecha ? S.fecha.split('-').reverse().join('/') : '' };
    m.soloTexto = !!cfg.soloTexto;
    m.cab = cfg.soloTexto ? [m.paciente && 'PACIENTE: ' + m.paciente, m.dni && 'DNI: ' + m.dni, m.fecha && 'FECHA: ' + m.fecha].filter(Boolean)
                          : ['PACIENTE: ' + m.paciente, 'DNI: ' + m.dni, 'FECHA: ' + m.fecha];
    m.paginas = []; let hojaAnt = null;
    modulosActivos().forEach(M => {
      const r = armarModulo(M); if (!r.titulo && !r.bloques.length) return;
      const misma = m.paginas.length && (cfg.soloTexto || hojaAnt === M.hoja);
      if (!misma) m.paginas.push({ titulo: r.titulo, bloques: r.bloques });
      else {   // mismo grupo de hoja: el título del estudio pasa a ser un título dentro de la hoja
        const pg = m.paginas[m.paginas.length - 1], u = pg.bloques[pg.bloques.length - 1];
        if (pg.bloques.length && u.t !== 'blank') pg.bloques.push({ t: 'blank' });
        if (r.titulo) pg.bloques.push({ t: 'titulo', s: r.titulo });
        r.bloques.forEach(b => pg.bloques.push(b));
      }
      hojaAnt = M.hoja;
    });
    if (!m.paginas.length) m.paginas.push({ titulo: '', bloques: [] });
    m.titulo = m.paginas[0].titulo; m.bloques = m.paginas[0].bloques;
    return m;
  }
  const seguro = s => s.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim();
  const nombreCentro = () => cfg.nombreEditable ? (S.centro.trim() || cfg.nombre) : cfg.nombre;
  function nombreAuto() {
    const f = S.fecha ? S.fecha.split('-').reverse().join('-') : '';
    return seguro([nombreCentro(), S.paciente.trim(), S.dni.trim(), f].filter(Boolean).join(' - '));
  }
  function actualizarNombre() { if (!S.manual) { S.archivo = nombreAuto(); } $('#archivo').value = S.archivo; guardar(); }

  function textoPlano() {
    const m = armarModelo(), t = [];
    m.cab.forEach(l => t.push(l)); t.push('');
    m.paginas.forEach((pg, k) => {
      if (k) t.push('');
      if (pg.titulo) { t.push(pg.titulo); t.push(''); }
      pg.bloques.forEach(b => { if (b.t === 'blank') t.push(''); else if (b.t === 'titulo') { t.push(b.s); t.push(''); } else t.push(b.s); });
    });
    return t.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  }
  async function copiar() {
    const x = textoPlano();
    try { await navigator.clipboard.writeText(x); aviso('Texto copiado'); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = x; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); aviso('Texto copiado'); } catch (_) { aviso('No se pudo copiar'); } ta.remove(); }
  }
  async function descargar(tipo) {
    const m = armarModelo();
    if (!m.paciente && !confirm('Falta el nombre del paciente. ¿Descargar igual?')) return;
    const nombre = seguro($('#archivo').value) || nombreAuto() || ('Informe ' + cfg.nombre);
    const btn = tipo === 'pdf' ? $('#btnPdf') : $('#btnDocx'); const txt = btn.textContent;
    btn.disabled = true; btn.textContent = 'Generando…';
    try {
      m.imagenes = cfg.soloTexto ? {} : await imagenesParaExportar();
      const blob = tipo === 'pdf' ? await PDFInforme.crear(m, cfg, nombre) : await DocxInforme.crear(m, cfg);
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre + (tipo === 'pdf' ? '.pdf' : '.docx');
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
      aviso('Listo: ' + a.download);
    } catch (e) { console.error(e); aviso('No se pudo generar el archivo. Probá de nuevo.'); }
    btn.disabled = false; btn.textContent = txt;
  }

  async function iniciar() {
    try { cfg = await cargarCfg(); } catch (e) { const l = (window.CENTROS_LISTA || []).find(c => c.id === id); $('#tituloCentro').textContent = l ? l.nombre : ''; $('#hoja').innerHTML = '<p style="padding:24px;font-family:system-ui,sans-serif">' + (l ? 'La planilla de ' + l.nombre + ' todavía está en preparación.' : 'No se encontró este centro.') + ' <a href="index.html">Volver a los centros</a></p>'; document.querySelector('.descargas').style.display = 'none'; document.querySelector('.nombre-archivo').style.display = 'none'; return; }
    document.title = 'Informe ' + cfg.nombre; $('#tituloCentro').textContent = cfg.nombre;
    fuentes(); prepararModulos(); S = cargarEstado(); if (!Array.isArray(S.mods)) S.mods = [cfg.modulos[0].id]; actualizarNombre(); render();
    $('#archivo').addEventListener('input', e => { S.archivo = e.target.value; S.manual = true; guardar(); });
    $('#btnAuto').addEventListener('click', () => { S.manual = false; actualizarNombre(); });
    $('#btnPdf').addEventListener('click', () => descargar('pdf'));
    $('#btnDocx').addEventListener('click', () => descargar('docx'));
    if (cfg.soloTexto) { const bc = $('#btnCopiar'); bc.hidden = false; bc.addEventListener('click', copiar); $('.descargas').classList.add('cuatro'); }
    // LIMPIAR: deja la planilla en blanco para un paciente nuevo.
    // Borra paciente, DNI, opciones tildadas, valores y textos cargados; la fecha vuelve a hoy.
    // Se conservan: el logo, el nombre del centro (OTRO) y el sello (guardado aparte en el dispositivo).
    const limpiar = () => {
      if (!confirm('¿Limpiar la planilla para un paciente nuevo?\nSe borran los datos del paciente y las opciones elegidas. El logo y el sello quedan.')) return;
      const lg = S.logo, ce = S.centro; S = nuevo(); S.logo = lg; S.centro = ce; S.mods = [cfg.modulos[0].id];
      actualizarNombre(); render(); window.scrollTo(0, 0); aviso('Planilla limpia');
    };
    $('#btnNuevo').addEventListener('click', limpiar);
    $('#btnLimpiar').addEventListener('click', limpiar);
    $('#btnEditar').addEventListener('click', e => { editando = !editando; e.currentTarget.setAttribute('aria-pressed', editando); e.currentTarget.textContent = editando ? '✔ Listo' : '✎ Editar textos'; render(); });
    window.__informe = { armarModelo, textoPlano };
  }
  iniciar();
})();

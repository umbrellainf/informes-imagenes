/* ============================================================
   ACCESO CON CLAVE
   La clave NO está escrita acá: solo su "huella" (hash). Para cambiarla,
   abrir cambiar-clave.html, escribir la clave nueva y pegar la línea CFG
   que genera reemplazando la de abajo.
   ============================================================ */
(function () {
  const CFG = { salt: 'f363819af8619a77898fb65874118627', iter: 200000, hash: '9f24e2ac15e0ae6d5b93ffa3aa59922b232b32b1bdd54d0d6f7e0e17f289596c' };
  const K = 'acceso-informes', DIAS = 30, enc = new TextEncoder();
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const unhex = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
  async function derivar(clave, salt, iter) {
    const k = await crypto.subtle.importKey('raw', enc.encode(clave), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unhex(salt || CFG.salt), iterations: iter || CFG.iter }, k, 256));
  }
  async function verificar(clave, recordar) {
    const h = await derivar(clave); if (h !== CFG.hash) return false;
    try { (recordar ? localStorage : sessionStorage).setItem(K, JSON.stringify({ h, t: Date.now() })); } catch (e) {}
    return true;
  }
  function sesionOk() {
    try { for (const st of [sessionStorage, localStorage]) { const v = JSON.parse(st.getItem(K) || 'null'); if (v && v.h === CFG.hash && (st === sessionStorage || Date.now() - v.t < DIAS * 864e5)) return true; } } catch (e) {}
    return false;
  }
  function exigir() { if (!sesionOk()) location.replace('index.html'); }
  function salir() { try { sessionStorage.removeItem(K); localStorage.removeItem(K); } catch (e) {} location.href = 'index.html'; }
  window.ACCESO = { verificar, sesionOk, exigir, salir, derivar };
})();

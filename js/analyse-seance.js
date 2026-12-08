/* Analyser ma séance SQ – MonTirSportif.
   Lit le lien de partage ou le QR code de la cible SQ (sqm.app), ou un fichier exporté,
   puis transmet la séance à l'analyse (analyse-match.js) sur la même page. Rien n'est envoyé. */
(function () {
'use strict';
const KEY = 'mts-analyse-match', PREF = 'mts-seance-disc';
const $ = id => document.getElementById(id);
const DISC = {
  p10: { label: 'Pistolet 10 m', code: '100', max: 10, dec: false, mouche: true, kind: 'int' },
  c10: { label: 'Carabine 10 m', code: '104', max: 10.9, dec: true, mouche: false, kind: 'dec' }
};
let last = null; // dernière séance lue : { all, card, start, src }

function msg(t, bad) { const m = $('se-msg'); m.textContent = t; m.className = 'se-msg' + (bad ? ' bad' : ''); m.hidden = !t; }
function sqDisc(card) {
  const c = (card || '').toLowerCase();
  if (/carabine|rifle|gewehr|carabina|fucile/.test(c)) return 'c10';
  if (/pistolet|pistol|pistola/.test(c)) return 'p10';
  return null;
}
function pref() { try { return localStorage.getItem(PREF) || ''; } catch (e) { return ''; } }

/* ---------- Construire la séance et l'envoyer à l'analyse ---------- */
function show(scroll) {
  if (!last) return;
  const all = last.all.slice();
  const match = all.filter(p => !p.e).sort((a, b) => (a.o - b.o) || (a.ts - b.ts));
  if (!match.length) { msg('Aucun coup de match dans cette séance (seulement des coups d’essai ?).', true); return; }
  let disc = $('se-disc').value;
  if (disc === 'auto') disc = sqDisc(last.card) || pref() || 'p10';
  const D = DISC[disc];
  const per = 10, n = Math.ceil(match.length / per);
  const shots = match.map(r => {
    if (D.kind === 'dec') return { v: Math.round(r.sd * 10) / 10, x: 0 };
    const si = Math.floor(r.sd + 1e-9);
    return { v: Math.min(si, D.max), x: disc === 'p10' && si === 10 && Math.hypot(r.x, r.y) <= 4.75 ? 1 : 0 };
  });
  const start = last.start || (match[0].ts || Date.now());
  const dt = new Date(start);
  const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  const xr = disc === 'p10' ? 4.75 : -1;
  const sqv = { disc, card: last.card || D.label, start,
    shots: all.map(p => ({ e: !!p.e, s: p.e ? 0 : p.s, o: p.o, sd: p.sd, x: p.x, y: p.y, t: p.ts, x10: Math.floor(p.sd + 1e-9) === 10 && Math.hypot(p.x, p.y) <= xr })) };
  const A = { v: 1, name: 'Séance SQ' + (last.card ? ' · ' + last.card : ''), date: iso, place: '', cat: '', code: D.code, label: D.label,
    disc, n, per, dec: D.dec, mouche: D.mouche, kind: D.kind, ph: null, max: D.max, shots, sqv, sample: false, at: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) {}
  window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
  const ess = all.length - match.length;
  msg(`${match.length} coups de match lus depuis ${last.src}${ess ? ` (et ${ess} coup${ess > 1 ? 's' : ''} d’essai)` : ''} · ${D.label} · ${n} série${n > 1 ? 's' : ''} de 10.`);
  $('se-disc-row').hidden = false;
  if (scroll) $('an').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- Lien de partage SQ (sqm.app) : données compressées (brotli) dans le paramètre s ---------- */
let brP = null;
function loadBrotli() {
  if (window.BrotliDecode) return Promise.resolve(); if (brP) return brP;
  brP = new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = 'js/brotli-decode.min.js'; sc.onload = () => ok(); sc.onerror = () => { brP = null; ko(new Error('brotli')); }; document.head.appendChild(sc); });
  return brP;
}
async function fromLink(link) {
  let s = ''; try { const u = new URL(link.trim()); s = u.searchParams.get('s') || ''; } catch (e) { const m = /[?&]s=([^&\s]+)/.exec(link); if (m) s = decodeURIComponent(m[1]); }
  if (!s) { msg('Lien non reconnu : collez le lien de partage complet de la SQ (https://sqm.app/s?s=…).', true); return; }
  s = s.replace(/-/g, '+').replace(/_/g, '/').replace(/ /g, '+'); while (s.length % 4) s += '=';
  const bin = atob(s), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  await loadBrotli(); const b = window.BrotliDecode(u8);
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  /* Impacts de 13 octets, suivis de 3 octets de plus quand le bit 0x01 du drapeau est mis ; sinon impacts fixes de 16 octets. */
  const offs = []; { let o = 22; while (o + 13 <= b.length) { offs.push(o); o += 13 + ((b[o] & 1) ? 3 : 0); }
    if (o !== b.length) { offs.length = 0; if ((b.length - 22) % 16 === 0) for (let q = 22; q + 16 <= b.length; q += 16) offs.push(q); } }
  if (b.length < 22 + 13 || !offs.length) { msg('Lien SQ illisible ou incomplet : vérifiez que tout le lien a été copié.', true); return; }
  const start = dv.getUint32(6, true) * 1000; let t = start;
  const s24 = o => { let v = b[o] | (b[o + 1] << 8) | (b[o + 2] << 16); if (v & 0x800000) v -= 0x1000000; return v; };
  const all = [];
  for (const o of offs) {
    t += b[o + 1] | (b[o + 2] << 8) | (b[o + 3] << 16);
    all.push({ e: (b[o] & 0x10) !== 0, s: b[o + 5], o: b[o + 4], sd: b[o + 6] / 10, x: s24(o + 7) / 1000, y: s24(o + 10) / 1000, ts: t });
  }
  last = { all, card: '', start, src: 'le lien SQ' };
  show(true);
}

/* ---------- Fichier exporté par la SQ (.csv / .txt) ---------- */
function parseLine(l) { const sep = l.includes(';') ? ';' : (l.includes('\t') ? '\t' : ','); return l.split(sep).map(x => x.trim().replace(/^"|"$/g, '')); }
function fromFile(text) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter(l => l.trim());
  let card = '', hdr = null; const imp = [];
  lines.forEach(l => { const f = parseLine(l); const t = (f[0] || '').toLowerCase();
    if (t === 'info card') card = f.slice(1).filter(Boolean).pop() || '';
    else if (t === 'header') hdr = f.slice(1).map(h => h.toLowerCase());
    else if (t === 'impact' && hdr) { const r = {}; hdr.forEach((h, i) => r[h] = f[i + 1]); imp.push(r); } });
  if (!imp.length) { msg('Fichier non reconnu : ce n’est pas un export SQ (aucun impact trouvé).', true); return; }
  const num = v => parseFloat(String(v ?? '').replace(',', '.'));
  const all = imp.map(r => ({ e: /sight/i.test(r['serie type'] || '') || /essai/i.test(r['serie'] || ''), s: num(r['serie']), o: num(r['impact order']), sd: num(r['score (decimal)']), x: num(r['position x']), y: num(r['position y']), ts: num(r['timestamp']) }));
  const t0 = Math.min(...all.map(p => p.ts).filter(v => !isNaN(v)));
  last = { all, card, start: isFinite(t0) ? t0 : undefined, src: 'le fichier SQ' };
  show(true);
}

/* ---------- Scanner le QR code de la SQ (appareil photo) ---------- */
let scanStream = null, scanRaf = 0, scanDet = null, jsqrP = null;
function loadJsQR() {
  if (window.jsQR) return Promise.resolve(); if (jsqrP) return jsqrP;
  jsqrP = new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'js/vendor/jsqr.min.js'; s.onload = () => ok(); s.onerror = () => { jsqrP = null; ko(new Error('jsQR')); }; document.head.appendChild(s); });
  return jsqrP;
}
function scanStop() { cancelAnimationFrame(scanRaf); scanRaf = 0; if (scanStream) { scanStream.getTracks().forEach(t => t.stop()); scanStream = null; } const v = $('se-vid'); v.srcObject = null; $('se-scan').hidden = true; }
async function scanStart() {
  const info = $('se-scaninfo'), v = $('se-vid');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg('Appareil photo indisponible sur ce navigateur : collez le lien SQ dans le champ.', true); return; }
  $('se-scan').hidden = false; info.textContent = 'Autorisez l’appareil photo, puis cadrez le QR code affiché par la SQ dans le carré.';
  try { scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }); }
  catch (e) { info.textContent = 'Accès à l’appareil photo refusé. Autorisez-le dans les réglages du navigateur, ou collez le lien SQ.'; return; }
  v.srcObject = scanStream; try { await v.play(); } catch (e) {}
  scanDet = null; try { if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) scanDet = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) {}
  if (!scanDet) { try { await loadJsQR(); } catch (e) { info.textContent = 'Lecteur de QR code indisponible : collez le lien SQ.'; return; } }
  const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }); let busy = false;
  const tick = async () => {
    scanRaf = requestAnimationFrame(tick); if (busy || !scanStream || v.readyState < 2) return; busy = true;
    try { let txt = null;
      if (scanDet) { const r = await scanDet.detect(v); if (r && r.length) txt = r[0].rawValue; }
      else { const w = v.videoWidth, hh = v.videoHeight, k = Math.min(1, 640 / Math.max(w, hh)); cv.width = Math.round(w * k); cv.height = Math.round(hh * k); cx.drawImage(v, 0, 0, cv.width, cv.height); const r = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: 'dontInvert' }); if (r) txt = r.data; }
      if (txt) found(txt.trim());
    } catch (e) {} busy = false;
  };
  tick();
}
function found(txt) {
  if (!/sqm\.app/i.test(txt)) { $('se-scaninfo').textContent = 'Ce QR code n’est pas celui d’une séance SQ. Cadrez le QR code affiché par la cible.'; return; }
  scanStop(); fromLink(txt).catch(() => msg('Lecture impossible : QR code SQ illisible.', true));
}

/* ---------- Commandes ---------- */
$('se-scan-btn').addEventListener('click', () => { $('se-linkrow').hidden = true; scanStart(); });
$('se-scan-stop').addEventListener('click', scanStop);
$('se-link-btn').addEventListener('click', () => { scanStop(); $('se-linkrow').hidden = false; $('se-link').focus(); });
$('se-go').addEventListener('click', () => { const v = $('se-link').value; if (!v.trim()) { msg('Collez d’abord le lien SQ dans le champ.', true); return; } fromLink(v).then(() => { $('se-link').value = ''; }).catch(() => msg('Lecture impossible : lien SQ illisible.', true)); });
$('se-link').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('se-go').click(); } });
$('se-file').addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => fromFile(String(r.result)); r.readAsText(f); e.target.value = ''; });
$('se-disc').addEventListener('change', () => { const v = $('se-disc').value; try { if (v !== 'auto') localStorage.setItem(PREF, v); } catch (e) {} show(false); });
/* Lien ouvert directement : analyser-seance.html?s=… (ou #s=…) */
(function () { const q = location.search + '&' + location.hash.slice(1); const m = /[?&]s=([^&]+)/.exec(q); if (m) fromLink('https://sqm.app/s?s=' + m[1]).catch(() => msg('Lien SQ illisible.', true)); })();
})();

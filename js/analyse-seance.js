/* Analyser ma séance SQ – MonTirSportif.
   Lit le lien de partage ou le QR code de la cible SQ (sqm.app), ou un fichier exporté,
   puis transmet la séance à l'analyse (analyse-match.js) sur la même page. Rien n'est envoyé. */
(function () {
'use strict';
const KEY = 'mts-analyse-match', PREF = 'mts-seance-disc', HK = 'mts-seance-liens';
const ROOT = (document.currentScript && document.currentScript.src.replace(/js\/analyse-seance\.js.*$/, '')) || '';
const $ = id => document.getElementById(id);
const T = (fr, ...a) => (window.MTS_AT ? window.MTS_AT(fr, ...a) : fr.replace(/\{(\d)\}/g, (_, i) => a[i]));
const esc = x => String(x ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DISC = {
  p10: { label: T('Pistolet 10 m'), code: '100', max: 10, dec: false, mouche: true, kind: 'int' },
  c10: { label: T('Carabine 10 m'), code: '104', max: 10.9, dec: true, mouche: false, kind: 'dec' },
  std10: { label: T('Pistolet standard 10 m'), code: '103', max: 10, dec: false, mouche: true, kind: 'int', per: 5 }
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
  if (!match.length) { msg(T('Aucun coup de match dans cette séance (seulement des coups d’essai ?).'), true); return; }
  let disc = $('se-disc').value;
  /* taille des séries d'après le numéro de série enregistré par la cible (5 en pistolet standard, 10 sinon) */
  const cnt = {}; match.forEach(p => { cnt[p.s] = (cnt[p.s] || 0) + 1; });
  const fq = {}; Object.values(cnt).forEach(v => { fq[v] = (fq[v] || 0) + 1; }); const perAuto = Object.keys(cnt).length > 1 ? +Object.keys(fq).sort((x, y) => fq[y] - fq[x])[0] : 0;
  if (disc === 'auto') disc = sqDisc(last.card) || (perAuto === 5 ? 'std10' : '') || pref() || 'p10';
  const D = DISC[disc] || DISC.p10;
  const per = D.per || 10, n = Math.ceil(match.length / per);
  const shots = match.map(r => {
    if (D.kind === 'dec') return { v: Math.round(r.sd * 10) / 10, x: 0 };
    const si = Math.floor(r.sd + 1e-9);
    return { v: Math.min(si, D.max), x: (disc === 'p10' || disc === 'std10') && si === 10 && Math.hypot(r.x, r.y) <= 4.75 ? 1 : 0 };
  });
  const start = last.start || (match[0].ts || Date.now());
  const dt = new Date(start);
  const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  const xr = (disc === 'p10' || disc === 'std10') ? 4.75 : -1;
  const sqv = { disc, card: last.card || D.label, start,
    shots: all.map(p => ({ e: !!p.e, s: p.e ? 0 : p.s, o: p.o, sd: p.sd, x: p.x, y: p.y, t: p.ts, x10: Math.floor(p.sd + 1e-9) === 10 && Math.hypot(p.x, p.y) <= xr })) };
  const A = { v: 1, name: T('Séance SQ') + (last.card ? ' · ' + last.card : ''), date: iso, place: '', cat: '', code: D.code, label: D.label,
    disc, n, per, dec: D.dec, mouche: D.mouche, kind: D.kind, ph: null, max: D.max, shots, sqv, sample: false, at: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) {}
  window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
  const ess = all.length - match.length;
  msg(T('{0} coups de match lus depuis {1}', match.length, T(last.src)) + (ess ? ' ' + T(ess > 1 ? '(et {0} coups d’essai)' : '(et {0} coup d’essai)', ess) : '') + ` · ${D.label} · ` + T(n > 1 ? '{0} séries de {1}.' : '{0} série de {1}.', n, per));
  csvBtn();
  remember(match, D, n);
  $('se-disc-row').hidden = false;
  if (scroll) $('an').scrollIntoView({ behavior: 'smooth', block: 'start' });
  save({ jour: iso, disc, n: match.length, shots: A.shots, dec: D.dec });
}

/* ---------- Enregistrement dans le compte du groupe SQ Air (si le tireur est connecté) ---------- */
const SB_URL = 'https://usubspvspiuqirugdurj.supabase.co', SB_KEY = 'sb_publishable_7ebnCy3RhxWwxb75Jo8YBw_7hDN-Fkw';
let sb = null, saveT = 0;
/* Export des coups lus (lien, QR code ou fichier) en CSV : un tir par ligne, essais compris. */
function csvBtn() {
  let b = $('se-csv');
  if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'se-csv'; b.style.cssText = 'margin:.6rem 0 0;display:inline-flex;align-items:center;gap:.45rem;border:1px solid var(--line,#d5dbe3);background:var(--card,#fff);color:var(--txt,#1b2430);border-radius:12px;padding:.55rem .9rem;font:inherit;font-weight:600;cursor:pointer';
    b.addEventListener('click', csvDownload); $('se-msg').insertAdjacentElement('afterend', b); }
  b.textContent = '⬇ ' + T('Télécharger les coups (CSV)'); b.hidden = !(last && last.all && last.all.length);
}
function csvDownload() {
  if (!last || !last.all) return;
  const en = (document.documentElement.lang || 'fr').slice(0, 2) === 'en', num = v => { const t = String(Math.round(v * 1000) / 1000); return en ? t : t.replace('.', ','); };
  const sers = [...new Set(last.all.filter(p => !p.e).map(p => p.s))];
  const two = n => String(n).padStart(2, '0'), hm = ms => { const d = new Date(ms); return two(d.getHours()) + ':' + two(d.getMinutes()) + ':' + two(d.getSeconds()); };
  const rows = [[T('Tir'), T('Type'), T('Série'), T('Valeur'), 'X (mm)', 'Y (mm)', T('Distance au centre (mm)'), T('Temps depuis le tir précédent (s)'), T('Heure')]];
  let prev = last.start, n = 0;
  for (const p of last.all) {
    n++; const dt = p.ts && prev ? (p.ts - prev) / 1000 : ''; prev = p.ts || prev;
    rows.push([n, p.e ? T('Essai') : T('Match'), p.e ? '' : sers.indexOf(p.s) + 1, num(p.sd), num(p.x), num(-p.y), num(Math.hypot(p.x, p.y)), dt === '' ? '' : num(dt), p.ts ? hm(p.ts) : '']);
  }
  const csv = '﻿' + rows.map(r => r.map(v => /[;"\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : v).join(';')).join('\r\n');
  const d = new Date(last.start || Date.now()), name = 'SQ_' + d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + '_' + two(d.getHours()) + two(d.getMinutes()) + '.csv';
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function acct(html, cls) { const a = $('se-acct'); a.innerHTML = html; a.className = 'se-acct' + (cls ? ' ' + cls : ''); a.hidden = !html; }
function client() {
  if (sb) return sb;
  if (!window.supabase) return null;
  sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: 'implicit', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  return sb;
}
function save(d) {
  clearTimeout(saveT);
  if (!last || !last.link) { acct(''); return; }
  saveT = setTimeout(() => doSave(d), 400);
}
async function doSave(d) {
  const c = client();
  if (!c) { acct(''); return; }
  if (!navigator.onLine) { acct(T('Hors connexion : la séance n’a pas pu être enregistrée dans votre compte.'), 'bad'); return; }
  try {
    const ses = (await c.auth.getSession()).data.session, user = ses && ses.user;
    if (!user) { acct('💡 ' + T('<a href="gerer-compte.html">Connectez-vous au groupe SQ Air</a> pour garder vos séances : chaque séance lue ici sera enregistrée dans votre compte.')); return; }
    const m = await c.from('membres').select('id').eq('id', user.id).maybeSingle();
    if (!m.data) { acct('💡 ' + T('<a href="gerer-compte.html">Complétez votre profil</a> dans le groupe SQ Air pour que vos séances soient enregistrées dans votre compte.')); return; }
    const nb = Math.min(d.n, 120), sum = d.shots.slice(0, nb).reduce((x, y) => x + y.v, 0);
    const row = { jour: d.jour, type: 'entrainement', discipline: d.disc === 'c10' ? 'carabine_10m' : d.disc === 'std10' ? 'pistolet_standard_10m' : 'pistolet_10m', nb_coups: nb,
      score: d.dec ? Math.round(sum * 10) / 10 : Math.round(sum), decimal: d.dec, lien_sq: last.link };
    /* la base n'accepte que les liens https://sqm.app/… de 6 000 caractères au plus : au-delà, la séance est gardée sans son lien */
    if (!row.lien_sq || row.lien_sq.length > 6000 || row.lien_sq.indexOf('https://sqm.app/') !== 0) row.lien_sq = null;
    const ex = row.lien_sq ? await c.from('resultats').select('id').eq('membre_id', user.id).eq('lien_sq', row.lien_sq).limit(1)
      : await c.from('resultats').select('id').eq('membre_id', user.id).eq('jour', row.jour).eq('discipline', row.discipline).eq('nb_coups', row.nb_coups).eq('score', row.score).is('lien_sq', null).limit(1);
    if (ex.error) throw ex.error;
    let r;
    if (ex.data && ex.data.length) r = await c.from('resultats').update(row).eq('id', ex.data[0].id);
    else r = await c.from('resultats').insert(Object.assign({ public: false }, row));
    if (r.error) throw r.error;
    acct('✅ ' + T(ex.data && ex.data.length ? 'Séance déjà dans votre compte : mise à jour ({0}).' : 'Séance enregistrée dans votre compte ({0}).', esc(user.email)) + ' ' + T('Retrouvez-la dans <a href="enregistrer-match.html">votre historique</a>.'), 'ok');
    if ($('se-acc') && !$('se-acc').hidden) accList();
  } catch (e) {
    acct(T('La séance n’a pas pu être enregistrée dans votre compte : {0}.', esc(e && e.message ? e.message : T('erreur inconnue'))), 'bad');
  }
}

/* ---------- Lien de partage SQ (sqm.app) : données compressées (brotli) dans le paramètre s ---------- */
let brP = null;
function loadBrotli() {
  if (window.BrotliDecode) return Promise.resolve(); if (brP) return brP;
  brP = new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = ROOT + 'js/brotli-decode.min.js'; sc.onload = () => ok(); sc.onerror = () => { brP = null; ko(new Error('brotli')); }; document.head.appendChild(sc); });
  return brP;
}
async function fromLink(link) {
  let s = ''; try { const u = new URL(link.trim()); s = u.searchParams.get('s') || ''; } catch (e) { const m = /[?&]s=([^&\s]+)/.exec(link); if (m) s = decodeURIComponent(m[1]); }
  const raw = s;
  if (!s) { msg(T('Lien non reconnu : collez le lien de partage complet de la SQ (https://sqm.app/s?s=…).'), true); return; }
  s = s.replace(/-/g, '+').replace(/_/g, '/').replace(/ /g, '+'); while (s.length % 4) s += '=';
  const bin = atob(s), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  await loadBrotli(); const b = window.BrotliDecode(u8);
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  /* Impacts de 13 octets, suivis de 3 octets de plus quand le bit 0x01 du drapeau est mis ; sinon impacts fixes de 16 octets. */
  const sqParse=b=>{/* Format des liens SQ : l'en-tête n'a pas toujours la même longueur (14 octets quand le lien commence par la version 1, 22 avec la version 2). On essaie chaque longueur et chaque découpage (13 + 3 octets, ou 16 fixes) et on garde le plus vraisemblable. */const s24=o=>{let v=b[o]|(b[o+1]<<8)|(b[o+2]<<16);if(v&0x800000)v-=0x1000000;return v};let best=null;for(let H=12;H<=48&&H<b.length;H++)for(const m of [13,16]){const offs=[];let o=H;if(m===13){while(o+13<=b.length){offs.push(o);o+=13+((b[o]&1)?3:0)}if(o!==b.length)continue}else{if((b.length-H)%16)continue;for(;o+16<=b.length;o+=16)offs.push(o)}if(!offs.length)continue;let ok=0;for(const q of offs){if(b[q+6]<=109&&Math.abs(s24(q+7))<=100000&&Math.abs(s24(q+10))<=100000)ok++}const sc=ok/offs.length;if(!best||sc>best.sc+1e-9||(Math.abs(sc-best.sc)<1e-9&&offs.length>best.offs.length))best={sc,offs,H}}if(!best||best.sc<0.9)return null;const now=Date.now()/1000+172800,u32=k=>(b[k]|(b[k+1]<<8)|(b[k+2]<<16))+b[k+3]*16777216,okT=v=>v>1577836800&&v<now;let ts=0;if(best.H===22&&okT(u32(6)))ts=u32(6);else for(let k=0;k+4<=best.H;k++){const v=u32(k);if(okT(v)&&v>ts)ts=v}return {offs:best.offs,ts:(ts||now-172800)*1000}};
  const P = sqParse(b); if (!P) { msg(T('Lien SQ illisible ou incomplet : vérifiez que tout le lien a été copié.'), true); return; } const offs = P.offs;
  const start = P.ts; let t = start;
  const s24 = o => { let v = b[o] | (b[o + 1] << 8) | (b[o + 2] << 16); if (v & 0x800000) v -= 0x1000000; return v; };
  const all = [];
  for (const o of offs) {
    t += b[o + 1] | (b[o + 2] << 8) | (b[o + 3] << 16);
    all.push({ e: (b[o] & 0x10) !== 0, s: b[o + 5], o: b[o + 4], sd: b[o + 6] / 10, x: s24(o + 7) / 1000, y: s24(o + 10) / 1000, ts: t });
  }
  last = { all, card: '', start, src: 'le lien SQ', link: 'https://sqm.app/s?s=' + encodeURIComponent(raw.replace(/ /g, '+')) };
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
  if (!imp.length) { msg(T('Fichier non reconnu : ce n’est pas un export SQ (aucun impact trouvé).'), true); return; }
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
  jsqrP = new Promise((ok, ko) => { const s = document.createElement('script'); s.src = ROOT + 'js/vendor/jsqr.min.js'; s.onload = () => ok(); s.onerror = () => { jsqrP = null; ko(new Error('jsQR')); }; document.head.appendChild(s); });
  return jsqrP;
}
function scanStop() { cancelAnimationFrame(scanRaf); scanRaf = 0; if (scanStream) { scanStream.getTracks().forEach(t => t.stop()); scanStream = null; } const v = $('se-vid'); v.srcObject = null; $('se-scan').hidden = true; }
async function scanStart() {
  const info = $('se-scaninfo'), v = $('se-vid');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg(T('Appareil photo indisponible sur ce navigateur : collez le lien SQ dans le champ.'), true); return; }
  $('se-scan').hidden = false; info.textContent = T('Autorisez l’appareil photo, puis cadrez le QR code affiché par la SQ dans le carré.');
  try { scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }); }
  catch (e) { info.textContent = T('Accès à l’appareil photo refusé. Autorisez-le dans les réglages du navigateur, ou collez le lien SQ.'); return; }
  v.srcObject = scanStream; try { await v.play(); } catch (e) {}
  scanDet = null; try { if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) scanDet = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) {}
  if (!scanDet) { try { await loadJsQR(); } catch (e) { info.textContent = T('Lecteur de QR code indisponible : collez le lien SQ.'); return; } }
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
  if (!/sqm\.app/i.test(txt)) { $('se-scaninfo').textContent = T('Ce QR code n’est pas celui d’une séance SQ. Cadrez le QR code affiché par la cible.'); return; }
  scanStop(); fromLink(txt).catch(() => msg(T('Lecture impossible : QR code SQ illisible.'), true));
}


/* ---------- Mes séances récentes : les 50 derniers liens / QR codes SQ, gardés sur cet appareil ---------- */
function histAll() { try { const h = JSON.parse(localStorage.getItem(HK) || '[]'); return Array.isArray(h) ? h : []; } catch (e) { return []; } }
function histSave(h) { try { localStorage.setItem(HK, JSON.stringify(h.slice(0, 50))); } catch (e) {} }
function remember(match, D, n) {
  if (!last || !last.link) return;
  const tot = match.reduce((x, r) => x + (D.kind === 'dec' ? Math.round(r.sd * 10) / 10 : Math.min(Math.floor(r.sd + 1e-9), D.max)), 0);
  const it = { link: last.link, at: last.start || Date.now(), card: last.card || '', disc: $('se-disc').value === 'auto' ? (Object.keys(DISC).find(k => DISC[k] === D) || sqDisc(last.card) || pref() || 'p10') : $('se-disc').value,
    n: match.length, score: D.dec ? Math.round(tot * 10) / 10 : Math.round(tot), dec: D.dec, seen: Date.now() };
  histSave([it].concat(histAll().filter(x => x.link !== it.link)));
  histDraw();
}
function histDraw() {
  const box = $('se-hist'); if (!box) return;
  const h = histAll();
  if (!h.length) { box.hidden = true; box.innerHTML = ''; return; }
  const loc = document.documentElement.lang || 'fr';
  const dt = t => { try { return new Date(t).toLocaleString(loc, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
  box.hidden = false;
  box.innerHTML = `<div class="se-hh"><h3>${esc(T('Mes séances récentes'))} <small>(${h.length}/50)</small></h3><button type="button" class="se-hclear">${esc(T('Tout effacer'))}</button></div>` +
    `<p class="an-n" style="margin:.1rem 0 .5rem">${esc(T('Les 50 dernières séances lues par QR code ou par lien, gardées sur cet appareil, même sans réseau. Touchez une séance pour revoir son analyse.'))}</p><ol class="se-hl">` +
    h.map((x, i) => `<li><button type="button" class="se-hopen" data-i="${i}"><b>${esc(x.dec ? String(x.score).replace('.', ',') : x.score)}</b><span>${esc(DISC[x.disc] ? DISC[x.disc].label : '')} · ${esc(T('{0} coups', x.n))}${x.card ? ' · ' + esc(x.card) : ''}</span><small>${esc(dt(x.at))}</small></button><button type="button" class="se-hdel" data-i="${i}" title="${esc(T('Retirer de la liste'))}" aria-label="${esc(T('Retirer de la liste'))}">✕</button></li>`).join('') + '</ol>';
}
document.addEventListener('click', e => {
  const o = e.target.closest('.se-hopen');
  if (o) { const x = histAll()[+o.dataset.i]; if (!x) return; if (x.disc && $('se-disc')) { $('se-disc').value = x.disc; } fromLink(x.link).catch(() => msg(T('Lecture impossible : lien SQ illisible.'), true)); return; }
  const d = e.target.closest('.se-hdel');
  if (d) { const h = histAll(); h.splice(+d.dataset.i, 1); histSave(h); histDraw(); return; }
  if (e.target.closest('.se-hclear') && confirm(T('Effacer la liste des séances récentes de cet appareil ?'))) { histSave([]); histDraw(); }
});
(function () {
  const anchor = $('se-acct'); if (!anchor || $('se-hist')) return;
  const box = document.createElement('div'); box.id = 'se-hist'; box.className = 'se-hist'; box.hidden = true; anchor.insertAdjacentElement('afterend', box);
  const st = document.createElement('style');
  st.textContent = '.se-hist{margin:1rem 0 .4rem;border:1px solid var(--line,#d5dbe3);border-radius:14px;padding:.8rem 1rem;background:var(--card,#fff)}.se-hh{display:flex;align-items:center;gap:.6rem;justify-content:space-between}.se-hh h3{margin:0;font-size:1.05rem}.se-hh small{color:var(--mut,#5b6876);font-weight:400}' +
    '.se-hclear{font:inherit;font-size:.82rem;border:1px solid var(--line,#d5dbe3);background:none;border-radius:99px;padding:.25rem .7rem;cursor:pointer;color:var(--mut,#5b6876)}.se-hl{list-style:none;margin:0;padding:0;display:grid;gap:.35rem;max-height:22rem;overflow:auto}' +
    '.se-hl li{display:flex;gap:.3rem;align-items:stretch}.se-hopen{flex:1;display:grid;grid-template-columns:auto 1fr auto;gap:.2rem .7rem;align-items:center;text-align:left;font:inherit;border:1px solid var(--line,#d5dbe3);background:var(--bg,#f3f5f8);border-radius:10px;padding:.45rem .7rem;cursor:pointer;color:var(--txt,#1b2430)}' +
    '.se-hopen:hover{border-color:var(--acc,#12938a)}.se-hopen b{font-size:1.05rem;min-width:3.2rem}.se-hopen span{font-size:.88rem}.se-hopen small{color:var(--mut,#5b6876);font-size:.78rem}.se-hdel{border:0;background:none;color:var(--mut,#5b6876);cursor:pointer;padding:0 .4rem}.se-hdel:hover{color:#c62828}@media(max-width:560px){.se-hopen{grid-template-columns:auto 1fr}.se-hopen small{grid-column:1/-1}}@media print{.se-hist{display:none}}';
  document.head.appendChild(st);
  histDraw();
})();

/* ---------- QR code d'une séance (lien SQ) ---------- */
let qrP = null;
function loadQR() {
  if (window.qrcode) return Promise.resolve(); if (qrP) return qrP;
  qrP = new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = ROOT + 'js/vendor/qrcode-generator-1.4.4.js'; sc.onload = () => ok(); sc.onerror = () => { qrP = null; ko(new Error('qr')); }; document.head.appendChild(sc); });
  return qrP;
}
async function qrInto(box, link) {
  if (!box.hidden && box.dataset.link === link) { box.hidden = true; return; }
  box.dataset.link = link; box.hidden = false; box.textContent = T('Chargement…');
  try { await loadQR(); } catch (e) { box.textContent = T('Générateur de QR code indisponible.'); return; }
  let svg; try { const qr = qrcode(0, 'L'); qr.addData(link); qr.make(); svg = qr.createSvgTag({ cellSize: 3, margin: 4, scalable: true }); } catch (e) { svg = '<p>' + esc(T('Lien trop long pour un QR code.')) + '</p>'; }
  let sp = ''; try { sp = (new URL(link).searchParams.get('s') || '').replace(/ /g, '+'); } catch (e) {}
  box.innerHTML = '<div class="se-qr-img">' + svg + '</div><p class="se-qr-l"><a href="' + ROOT + 'analyser-seance.html?s=' + encodeURIComponent(sp) + '">' + esc(T('Lien de l’analyse')) + '</a> · <a href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(T('Lien SQ d’origine')) + '</a> · <button type="button" class="se-copy">' + esc(T('Copier le lien SQ')) + '</button></p>';
  box.querySelector('.se-copy').addEventListener('click', async ev => { try { await navigator.clipboard.writeText(link); ev.target.textContent = T('Copié ✓'); } catch (e) { prompt(T('Copiez le lien :'), link); } });
}
/* bouton QR dans « Mes séances récentes » */
document.addEventListener('click', e => {
  const q = e.target.closest('.se-hqr'); if (!q) return;
  const x = histAll()[+q.dataset.i]; if (!x) return;
  let box = q.closest('li').nextElementSibling;
  if (!box || !box.classList.contains('se-qr')) { box = document.createElement('li'); box.className = 'se-qr'; box.hidden = true; q.closest('li').after(box); }
  qrInto(box, x.link);
});
(function () { /* ajoute le bouton ▦ à chaque séance récente, à chaque affichage de la liste */
  const box = $('se-hist'); if (!box) return;
  const add = () => box.querySelectorAll('.se-hdel').forEach(d => { if (d.previousElementSibling && d.previousElementSibling.classList.contains('se-hqr')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'se-hqr'; b.dataset.i = d.dataset.i; b.title = T('Afficher le QR code'); b.setAttribute('aria-label', T('Afficher le QR code')); b.textContent = '▦'; d.before(b); });
  new MutationObserver(add).observe(box, { childList: true }); add();
})();

/* ---------- Mes séances dans mon compte (groupe SQ Air) : lister, voir, QR code, supprimer ---------- */
const DLAB = { pistolet_10m: T('Pistolet 10 m'), carabine_10m: T('Carabine 10 m'), pistolet_vitesse_10m: T('Pistolet vitesse 10 m'), pistolet_standard_10m: T('Pistolet standard 10 m'), autre: T('Autre') };
let accRows = {};
async function accList() {
  const box = $('se-acc'); box.hidden = false; box.innerHTML = '<p>' + esc(T('Chargement…')) + '</p>';
  const c = client();
  if (!c) { box.innerHTML = '<p>' + esc(T('Le compte du groupe est indisponible pour l’instant.')) + '</p>'; return; }
  if (!navigator.onLine) { box.innerHTML = '<p>' + esc(T('Hors connexion : la liste des séances de votre compte n’est pas disponible.')) + '</p>'; return; }
  const ses = (await c.auth.getSession()).data.session, user = ses && ses.user;
  if (!user) { box.innerHTML = '<p>💡 <a href="' + ROOT + 'gerer-compte.html">' + esc(T('Connectez-vous au groupe SQ Air')) + '</a> ' + esc(T('pour retrouver ici, sur tous vos appareils, les séances lues par QR code ou par lien.')) + '</p>'; return; }
  const r = await c.from('resultats').select('id,jour,discipline,nb_coups,score,decimal,lien_sq').eq('membre_id', user.id).not('lien_sq', 'is', null).order('jour', { ascending: false }).order('id', { ascending: false }).limit(300);
  if (r.error) { box.innerHTML = '<p class="se-acct bad">' + esc(T('Erreur : {0}', r.error.message)) + '</p>'; return; }
  const rows = r.data || []; accRows = Object.fromEntries(rows.map(x => [x.id, x]));
  if (!rows.length) { box.innerHTML = '<p>' + esc(T('Aucune séance dans votre compte pour l’instant : scannez le QR code de la SQ ou collez son lien, elle s’ajoutera ici.')) + '</p>'; return; }
  const loc = document.documentElement.lang || 'fr';
  box.innerHTML = '<p class="se-acc-h">' + esc(T(rows.length > 1 ? '{0} séances dans votre compte ({1})' : '{0} séance dans votre compte ({1})', rows.length, user.email)) + '</p><ul class="se-ses">' +
    rows.map(x => '<li data-id="' + x.id + '"><div><b>' + esc(new Date(x.jour + 'T12:00').toLocaleDateString(loc, { day: 'numeric', month: 'short', year: 'numeric' })) + '</b> · ' + esc(DLAB[x.discipline] || x.discipline) + ' · ' + esc(T('{0} coups', x.nb_coups)) + ' · <b>' + esc((+x.score).toFixed(x.decimal ? 1 : 0)) + '</b></div>' +
      '<div class="se-ses-a"><button type="button" data-a="voir">📊 ' + esc(T('Voir l’analyse')) + '</button><button type="button" data-a="qr">▦ ' + esc(T('QR code')) + '</button><button type="button" data-a="del" class="del">🗑 ' + esc(T('Supprimer')) + '</button></div><div class="se-qr" hidden></div></li>').join('') + '</ul>';
}
(function () {
  const anchor = $('se-hist') || $('se-acct'); if (!anchor || $('se-acc-btn')) return;
  const p = document.createElement('p'); p.className = 'se-mine';
  p.innerHTML = '<button type="button" id="se-acc-btn" aria-expanded="false" aria-controls="se-acc">📋 ' + esc(T('Mes séances dans mon compte')) + ' <small>' + esc(T('liens et QR codes enregistrés')) + '</small></button>';
  const box = document.createElement('div'); box.id = 'se-acc'; box.className = 'se-acc'; box.hidden = true;
  anchor.after(p); p.after(box);
  const st = document.createElement('style');
  st.textContent = '.se-mine{margin:.8rem 0 0}.se-mine button{border:1px solid var(--line,#d5dbe3);background:var(--card,#fff);border-radius:12px;padding:.6rem 1rem;font:inherit;font-weight:600;cursor:pointer;color:var(--txt,#1b2430)}.se-mine small{font-weight:400;color:var(--mut,#5b6876)}' +
    '.se-acc{margin:.6rem 0 0;border:1px solid var(--line,#d5dbe3);border-radius:14px;padding:.8rem 1rem;background:var(--card,#fff)}.se-acc-h{margin:0 0 .4rem;font-weight:600}.se-ses{list-style:none;margin:0;padding:0;max-height:30rem;overflow:auto}.se-ses li{border-top:1px solid var(--line,#e3e7ec);padding:.55rem 0}.se-ses li:first-child{border-top:0}' +
    '.se-ses-a{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.35rem}.se-ses-a button,.se-qr-l button{border:1px solid var(--line,#d5dbe3);background:transparent;border-radius:99px;padding:.25rem .75rem;font:inherit;font-size:.86rem;cursor:pointer;color:var(--txt,#1b2430)}.se-ses-a button.del{color:#9b2c22;border-color:#f0c4bf}' +
    '.se-hqr{border:0;background:none;color:var(--mut,#5b6876);cursor:pointer;padding:0 .4rem;font-size:1.05rem}.se-hqr:hover{color:var(--acc,#12938a)}.se-qr{margin:.5rem 0;text-align:center;list-style:none}.se-hl li.se-qr{display:block}.se-hl{max-height:none}.se-qr-img svg{width:min(300px,100%);height:auto;background:#fff;border-radius:8px}.se-qr-l{font-size:.86rem;margin:.35rem 0 0}@media print{.se-mine,.se-acc{display:none}}';
  document.head.appendChild(st);
  $('se-acc-btn').addEventListener('click', () => { const b = $('se-acc'), open = b.hidden; b.hidden = !open; $('se-acc-btn').setAttribute('aria-expanded', String(open)); if (open) accList(); });
  box.addEventListener('click', async e => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const li = b.closest('li'), x = accRows[li.dataset.id]; if (!x) return;
    if (b.dataset.a === 'voir') { if ($('se-disc')) $('se-disc').value = x.discipline === 'carabine_10m' ? 'c10' : x.discipline === 'pistolet_standard_10m' ? 'std10' : 'p10'; fromLink(x.lien_sq).catch(() => msg(T('Lien SQ illisible.'), true)); return; }
    if (b.dataset.a === 'qr') { qrInto(li.querySelector('.se-qr'), x.lien_sq); return; }
    if (b.dataset.a === 'del') {
      if (!confirm(T('Supprimer cette séance de votre compte (score et lien SQ) ? Cette action ne peut pas être annulée.'))) return;
      const r = await client().from('resultats').delete().eq('id', x.id);
      if (r.error) { alert(T('Erreur : {0}', r.error.message)); return; }
      accList();
    }
  });
})();

/* ---------- Commandes ---------- */
$('se-scan-btn').addEventListener('click', () => { $('se-linkrow').hidden = true; scanStart(); });
$('se-scan-stop').addEventListener('click', scanStop);
$('se-link-btn').addEventListener('click', () => { scanStop(); $('se-linkrow').hidden = false; $('se-link').focus(); });
$('se-go').addEventListener('click', () => { const v = $('se-link').value; if (!v.trim()) { msg(T('Collez d’abord le lien SQ dans le champ.'), true); return; } fromLink(v).then(() => { $('se-link').value = ''; }).catch(() => msg(T('Lecture impossible : lien SQ illisible.'), true)); });
$('se-link').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('se-go').click(); } });
$('se-file').addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => fromFile(String(r.result)); r.readAsText(f); e.target.value = ''; });
$('se-disc').addEventListener('change', () => { const v = $('se-disc').value; try { if (v !== 'auto') localStorage.setItem(PREF, v); } catch (e) {} show(false); });
/* Lien ouvert directement : analyser-seance.html?s=… (ou #s=…) */
(function () { const q = location.search + '&' + location.hash.slice(1); const m = /[?&]s=([^&]+)/.exec(q); if (m) fromLink('https://sqm.app/s?s=' + m[1]).catch(() => msg(T('Lien SQ illisible.'), true)); })();
})();

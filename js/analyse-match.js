/* L'analyse du match – MonTirSportif. Données transmises par « Ma feuille de match » (localStorage), rien n'est envoyé. */
(function () {
'use strict';
const KEY = 'mts-analyse-match';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const virg = (v, d) => v == null || isNaN(v) ? '–' : v.toFixed(d).replace('.', ',');
const sum = a => a.reduce((x, y) => x + y, 0);
const mean = a => a.length ? sum(a) / a.length : null;
const median = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const sdev = a => { if (a.length < 2) return null; const m = mean(a); return Math.sqrt(sum(a.map(v => (v - m) * (v - m))) / a.length); };
const pearson = (a, b) => { if (a.length < 3) return null; const ma = mean(a), mb = mean(b); let n = 0, da = 0, db = 0; a.forEach((v, i) => { n += (v - ma) * (b[i] - mb); da += (v - ma) ** 2; db += (b[i] - mb) ** 2; }); return da && db ? n / Math.sqrt(da * db) : null; };
const dur = ms => { if (ms == null || isNaN(ms)) return '–'; const s = Math.round(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60; return h ? `${h} h ${String(m).padStart(2, '0')} min` : m ? `${m} min ${String(r).padStart(2, '0')} s` : `${r} s`; };
const NS = 'http://www.w3.org/2000/svg';
// Cibles ISSF (mm) : rayon du 10, largeur d'une zone, 1re zone noire, rayon du 10 intérieur, calibre
const TG = { p10: { r10: 5.75, pas: 8, noir: 7, x: 2.5, cal: 4.5 }, c10: { r10: 0.25, pas: 2.5, noir: 4, x: 0, cal: 4.5 } };
const ring = (t, k) => t.r10 + (10 - k) * t.pas;

let A = null;

function load() {
  try { A = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { A = null; }
  if (!A || !A.shots || !A.shots.length) { $('an-empty').hidden = false; $('an-app').hidden = true; return; }
  $('an-empty').hidden = true; $('an-app').hidden = false;
  render();
}

/* ---------- Préparation des données ---------- */
function prepare() {
  const per = A.per, dec = !!A.dec, hit = A.kind === 'hit';
  // positions et heures (import SQ) : coups de match dans l'ordre de tir, associés aux coups de la feuille
  let pos = [], ess = [];
  const v = A.sqv;
  if (v && Array.isArray(v.shots)) {
    const m = v.shots.filter(p => !p.e).slice().sort((a, b) => (a.o || 0) - (b.o || 0) || (a.t || 0) - (b.t || 0));
    pos = m.slice(0, A.shots.length);
    ess = v.shots.filter(p => p.e).slice().sort((a, b) => (a.t || 0) - (b.t || 0));
  }
  const shots = A.shots.map((s, i) => {
    const p = pos[i];
    return { i, v: s.v, x10: !!s.x || !!(p && p.x10), g: !!s.g, sd: p && !isNaN(p.sd) && (dec ? Math.abs(p.sd - s.v) < .05 : Math.floor(p.sd + 1e-9) === s.v) ? p.sd : s.v,
      px: p && isFinite(p.x) ? p.x : null, py: p && isFinite(p.y) ? p.y : null, t: p && p.t ? p.t : null };
  });
  const ser = [];
  for (let k = 0; k < A.n; k++) {
    const sh = shots.slice(k * per, k * per + per);
    if (!sh.length) continue;
    ser.push({ k, name: 'S' + (k + 1), ph: A.ph ? A.ph[k] : '', shots: sh, full: sh.length === per, tot: Math.round(sum(sh.map(s => s.v)) * 10) / 10 });
  }
  const hasPos = shots.some(s => s.px != null), hasT = shots.filter(s => s.t).length >= 2;
  const disc = (v && v.disc) || A.disc;
  return { per, dec, hit, shots, ser, ess, hasPos, hasT, tg: TG[disc === 'c10' ? 'c10' : 'p10'] };
}

/* ---------- Mesures ---------- */
function groupStats(sh) {
  const p = sh.filter(s => s.px != null);
  if (!p.length) return null;
  const mx = mean(p.map(s => s.px)), my = mean(p.map(s => s.py));
  let diam = 0, a = null, b = null;
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { const d = Math.hypot(p[i].px - p[j].px, p[i].py - p[j].py); if (d > diam) { diam = d; a = p[i]; b = p[j]; } }
  const rm = mean(p.map(s => Math.hypot(s.px - mx, s.py - my)));
  return { n: p.length, mx, my, off: Math.hypot(mx, my), diam, a, b, rm };
}
function bands(sh, A) {
  const iv = s => A.dec ? Math.floor(s.v + 1e-9) : Math.round(s.v);
  const c = {}; sh.forEach(s => { const k = Math.max(0, iv(s)); c[k] = (c[k] || 0) + 1; });
  const n10 = c[10] || 0, n9 = c[9] || 0, x = sh.filter(s => s.x10).length;
  const low = Object.keys(c).map(Number).filter(k => k < 9).sort((a, b) => b - a).map(k => ({ k, n: c[k] }));
  return { n10, n9, x, hi: n10 + n9, lo: sum(low.map(l => l.n)), low };
}
const dirTxt = (x, y) => {
  if (Math.hypot(x, y) < 0.05) return 'au centre';
  const h = Math.abs(x) >= 0.05 ? `${virg(Math.abs(x), 1)} mm à ${x > 0 ? 'droite' : 'gauche'}` : '';
  const v = Math.abs(y) >= 0.05 ? `${virg(Math.abs(y), 1)} mm en ${y < 0 ? 'haut' : 'bas'}` : '';
  return [h, v].filter(Boolean).join(', ');
};
const lowTxt = b => b.low.length ? b.low.map(l => `${l.n}×${l.k}`).join(' · ') : '—';

/* ---------- Dessins ---------- */
function el(n, at, p) { const e = document.createElementNS(NS, n); for (const k in at) e.setAttribute(k, at[k]); if (p) p.appendChild(e); return e; }
function target(P, sh, g, R, small, num) {
  const t = P.tg, svg = el('svg', { viewBox: `${-R} ${-R} ${2 * R} ${2 * R}`, role: 'img', class: small ? 'tg-s' : 'tg-l' });
  svg.setAttribute('aria-label', 'Cible avec les impacts, le point moyen et le diamètre du groupement');
  el('rect', { x: -R, y: -R, width: 2 * R, height: 2 * R, fill: '#fbfbf7' }, svg);
  const u = R / 160;
  for (let k = 1; k <= 10; k++) {
    const r = ring(t, k), black = k >= t.noir;
    if (r > R * 1.5 && k < t.noir - 1) continue;
    el('circle', { r, fill: black ? '#1b1f23' : '#fbfbf7', stroke: black ? '#e9ecef' : '#3b4046', 'stroke-width': u * 0.8 }, svg);
  }
  if (t.x) el('circle', { r: t.x, fill: 'none', stroke: '#e9ecef', 'stroke-width': u * 0.6 }, svg);
  if (!small) for (let k = 1; k <= 9; k++) {
    const m = (ring(t, k) + ring(t, k + 1)) / 2; if (m > R * 0.97) continue;
    const tx = el('text', { x: m, y: 0, 'font-size': Math.min(t.pas * 0.42, u * 11), 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: k >= t.noir ? '#e9ecef' : '#3b4046', 'font-family': 'Arial' }, svg); tx.textContent = k;
  }
  const cr = t.cal / 2;
  sh.filter(s => s.px != null).forEach(s => {
    el('circle', { cx: s.px, cy: s.py, r: cr, fill: s.x10 ? '#2fd3b8' : '#dfe8f4', stroke: '#1b1f23', 'stroke-width': u * 0.7, opacity: .92 }, svg);
    if (num && cr / u > 5) el('text', { x: s.px, y: s.py, 'font-size': cr * 1.05, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#16202a', 'font-weight': 700, 'font-family': 'Arial' }, svg).textContent = num(s);
  });
  if (g) {
    if (g.a && g.b) el('line', { x1: g.a.px, y1: g.a.py, x2: g.b.px, y2: g.b.py, stroke: '#e0601f', 'stroke-width': u * 1.6, 'stroke-dasharray': `${u * 4} ${u * 3}` }, svg);
    const c = u * 9;
    el('path', { d: `M${g.mx - c} ${g.my}H${g.mx + c}M${g.mx} ${g.my - c}V${g.my + c}`, stroke: '#e0601f', 'stroke-width': u * 2.6, 'stroke-linecap': 'round' }, svg);
  }
  return svg.outerHTML;
}
function lineChart(o) {
  // o : {labels, series:[{v,c,w,dash,dots,lbl}], ymin, ymax, h, yfmt, bars}
  const W = 640, H = o.h || 220, L = 44, R = 12, T = 16, B = 26, n = o.labels.length;
  const X = i => L + (W - L - R) * (n === 1 ? .5 : (o.bars ? (i + .5) / n : i / (n - 1)));
  const Y = v => T + (H - T - B) * (1 - (v - o.ymin) / (o.ymax - o.ymin));
  let g = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || '')}">`;
  const st = o.ystep || niceStep((o.ymax - o.ymin) / 4);
  for (let v = Math.ceil(o.ymin / st) * st; v <= o.ymax + 1e-9; v += st) g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e3e7ec"/><text x="${L - 6}" y="${Y(v)}" text-anchor="end" dominant-baseline="central" font-size="11" fill="#5b6876">${o.yfmt ? o.yfmt(v) : virg(v, st < 1 ? 1 : 0)}</text>`;
  o.labels.forEach((l, i) => { g += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#5b6876">${esc(l)}</text>`; });
  if (o.bars) o.bars.forEach((b, i) => { if (b.v == null) return; const bw = (W - L - R) / n * 0.56; g += `<rect x="${X(i) - bw / 2}" y="${Y(b.v)}" width="${bw}" height="${Math.max(1, Y(o.ymin) - Y(b.v))}" rx="3" fill="${b.c}"/>${b.lbl ? `<text x="${X(i)}" y="${Y(b.v) - 5}" text-anchor="middle" font-size="11" font-weight="600" fill="#16202a">${esc(b.lbl)}</text>` : ''}`; });
  (o.series || []).forEach(s => {
    const pts = s.v.map((v, i) => v == null ? null : [X(i), Y(v)]).filter(Boolean);
    if (pts.length > 1) g += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${s.c}" stroke-width="${s.w || 2}" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''}/>`;
    if (s.dots) s.v.forEach((v, i) => { if (v == null) return; g += `<circle cx="${X(i)}" cy="${Y(v)}" r="${s.r ? s.r(i) : 4}" fill="${s.dc ? s.dc(i) : s.c}"/>${s.lbl ? `<text x="${X(i)}" y="${Y(v) - 9}" text-anchor="middle" font-size="11" font-weight="600" fill="#16202a">${esc(s.lbl(v, i))}</text>` : ''}`; });
    if (s.tag) { const fst = pts[0]; if (fst) g += `<text x="${L + 4}" y="${fst[1] + (s.below ? 14 : -6)}" text-anchor="start" font-size="10.5" fill="${s.c}">${esc(s.tag)}</text>`; }
  });
  return g + '</svg>';
}
function niceStep(v) { if (!(v > 0)) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
const tiles = list => `<div class="an-tiles">${list.filter(Boolean).map(([k, v, s]) => `<div class="an-tile"><div class="k">${k}</div><div class="v">${v}</div>${s ? `<div class="s">${s}</div>` : ''}</div>`).join('')}</div>`;

/* ---------- Rendu ---------- */
function render() {
  const P = prepare(), { ser, shots, dec } = P;
  const f = v => virg(v, dec ? 1 : 0), f2 = v => virg(v, 2);
  const vals = shots.map(s => s.v), full = ser.filter(s => s.full), tots = full.map(s => s.tot);
  const nShots = A.n * A.per;
  $('an-who').textContent = A.name || 'Match';
  $('an-meta').innerHTML = [A.date ? new Date(A.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '', `${esc(A.code)} · ${esc(A.label)}`, esc(A.cat), `${shots.length} coup${shots.length > 1 ? 's' : ''} sur ${nShots}`]
    .filter(Boolean).map(t => `<span class="chip">${t}</span>`).join('');
  $('an-note').textContent = (A.sample ? 'Match d’exemple de la feuille de match. ' : '') + (P.hasPos ? 'Séance importée de la cible SQ : positions des impacts et heures des coups disponibles.' : 'Saisie manuelle : l’analyse spatiale et la gestion du temps demandent un match importé d’une cible SQ (positions et heures des coups).');

  /* 1. Score */
  const tot = Math.round(sum(vals) * 10) / 10, totDec = P.hasPos && !dec ? sum(shots.map(s => s.sd)) : null;
  const bG = bands(shots, A);
  const tAll = shots.map(s => s.t).filter(Boolean), tEss = P.ess.map(p => p.t).filter(Boolean);
  const tMatch = P.hasT ? Math.max(...tAll) - Math.min(...tAll) : null;
  const tTot = P.hasT && tEss.length ? Math.max(...tAll, ...tEss) - Math.min(...tAll, ...tEss) : null;
  const best = full.length ? full.reduce((a, s) => s.tot > a.tot ? s : a) : null, worst = full.length ? full.reduce((a, s) => s.tot < a.tot ? s : a) : null;
  let h = `<h3>Globalement</h3>` + tiles([
    ['Score', `${f(tot)}<small> / ${f(A.max * nShots)}</small>`, P.hasT || shots.length < nShots ? (shots.length < nShots ? `${shots.length} coups sur ${nShots}` : '') : ''],
    totDec != null && ['Total décimal (SQ)', virg(totDec, 1)],
    ['Moyenne par coup', f2(mean(vals))],
    ['Médiane par coup', virg(median(vals), dec ? 1 : 1)],
    ['Écart type par coup', f2(sdev(vals))],
    ['Meilleur / plus faible coup', `${f(Math.max(...vals))} / ${f(Math.min(...vals))}`],
    !P.hit && ['Nombre de 10', bG.n10, A.mouche || bG.x ? `dont ${bG.x} mouche${bG.x > 1 ? 's' : ''}` : ''],
    !P.hit && ['Nombre de 9', bG.n9],
    !P.hit && ['Somme des 10 et des 9', bG.hi, `${bG.n10} dix + ${bG.n9} neuf · ${Math.round(bG.hi / shots.length * 100)} % des coups`],
    ['Temps du match', P.hasT ? dur(tMatch) : '–', P.hasT ? (tTot ? `${dur(tTot)} avec les essais` : 'du 1er au dernier coup') : 'import SQ nécessaire'],
    P.hasT && ['Temps moyen par coup', dur(tMatch / Math.max(1, tAll.length - 1)), 'entre deux coups'],
  ]);
  h += `<h3>Par série</h3>` + tiles([
    ['Moyenne des séries', full.length ? virg(mean(tots), 1) : '–', `${full.length} série${full.length > 1 ? 's' : ''} complète${full.length > 1 ? 's' : ''}`],
    ['Médiane des séries', full.length ? virg(median(tots), 1) : '–'],
    ['Écart type entre les séries', f2(sdev(tots)), 'régularité d’une série à l’autre'],
    best && ['Meilleure série', `${best.name} · ${f(best.tot)}`],
    worst && ['Moins bonne série', `${worst.name} · ${f(worst.tot)}`],
    best && ['Écart meilleure – moins bonne', virg(best.tot - worst.tot, dec ? 1 : 0)],
  ]);
  const serDur = s => { const t = s.shots.map(x => x.t).filter(Boolean); return t.length > 1 ? Math.max(...t) - Math.min(...t) : null; };
  h += `<div class="an-tw"><table><thead><tr><th>Série</th><th>Score</th><th>Moyenne</th><th>Médiane</th><th>Écart type</th><th>Plus faible</th><th>Meilleur</th><th>Écart à la moy.</th>${P.hit ? '' : '<th>10</th><th>9</th><th>10 + 9</th>'}${P.hasT ? '<th>Durée</th>' : ''}</tr></thead><tbody>` +
    ser.map(s => { const v = s.shots.map(x => x.v), d = s.full && full.length ? s.tot - mean(tots) : null, bs = bands(s.shots, A);
      return `<tr class="${s === best ? 'best' : s === worst && best !== worst ? 'worst' : ''}"><td>${s.name}${s.ph ? ` <small>${esc(s.ph)}</small>` : ''}${s.full ? '' : ` <small>(${s.shots.length} coups)</small>`}</td><td class="b">${f(s.tot)}</td><td>${f2(mean(v))}</td><td>${virg(median(v), 1)}</td><td>${f2(sdev(v))}</td><td>${f(Math.min(...v))}</td><td>${f(Math.max(...v))}</td><td class="${d == null ? '' : d >= .05 ? 'pos' : d <= -.05 ? 'neg' : ''}">${d == null ? '–' : (d >= 0 ? '+' : '−') + virg(Math.abs(d), 1)}</td>${P.hit ? '' : `<td>${bs.n10}</td><td>${bs.n9}</td><td class="b">${bs.hi}</td>`}${P.hasT ? `<td>${dur(serDur(s))}</td>` : ''}</tr>`; }).join('') + '</tbody></table></div>';
  $('an-score').innerHTML = h;

  /* 2. Groupement */
  const gG = groupStats(shots);
  h = '<h3>Globalement</h3>';
  const bandTiles = b => [
    ['Mouches', A.mouche || b.x || P.hasPos ? b.x : '–', '10 intérieurs'],
    ['10 + 9', b.hi, `${b.n10} dix + ${b.n9} neuf`],
    ['En dessous de 9', b.lo, lowTxt(b)],
  ];
  if (P.hit) h += '<p class="an-n">Épreuve en touché / manqué : pas de zones de points à compter.</p>';
  if (gG) {
    const t = P.tg, ext = Math.max(...shots.filter(s => s.px != null).map(s => Math.hypot(s.px, s.py))) + t.cal;
    const R = Math.min(ring(t, 1) + 2, Math.max(ext * 1.08, ring(t, 9) * 1.15));
    P.R = R;
    h += `<div class="an-grp"><div class="an-tg"><button type="button" class="an-z" data-zg="top" aria-label="Agrandir la cible du match">${target(P, shots, gG, R)}</button><p class="an-leg"><span><i class="x"></i>point moyen</span><span><i class="d"></i>diamètre du groupement</span><span><i class="m"></i>mouche</span></p></div><div>` + tiles([
      ['Point moyen (barycentre)', `${virg(gG.off, 1)} <small>mm du centre</small>`, dirTxt(gG.mx, gG.my)],
      ['Diamètre du groupement', `${virg(gG.diam, 1)} <small>mm</small>`, `centre à centre · ${virg(gG.diam + t.cal, 1)} mm bord à bord`],
      ['Rayon moyen', `${virg(gG.rm, 1)} <small>mm</small>`, 'distance moyenne au point moyen'],
      ...(P.hit ? [] : bandTiles(bG)),
    ]) + '</div></div>';
  } else {
    h += (P.hit ? '' : tiles(bandTiles(bG))) + '<p class="an-n">Point moyen et diamètre du groupement : disponibles pour un match importé d’une cible SQ (positions des impacts).</p>';
  }
  h += '<h3>Par série</h3>';
  if (gG) h += `<div class="an-mini">${ser.map((s, j) => { const g = groupStats(s.shots); return `<figure><button type="button" class="an-z" data-zg="${j}" aria-label="Agrandir la cible de la série ${s.k + 1}">${target(P, s.shots, g, P.R, true)}</button><figcaption><b>${s.name}</b> · ${f(s.tot)}${g ? `<br>⌀ ${virg(g.diam, 1)} mm` : ''}</figcaption></figure>`; }).join('')}</div>`;
  h += `<div class="an-tw"><table><thead><tr><th>Série</th>${gG ? '<th>Point moyen</th><th>Position</th><th>Diamètre</th><th>Rayon moyen</th>' : ''}${P.hit ? '' : `<th>Mouches</th><th>10</th><th>9</th><th>10 + 9</th><th>Sous 9</th><th>Détail sous 9</th>`}</tr></thead><tbody>` +
    ser.map(s => { const g = groupStats(s.shots), b = bands(s.shots, A);
      return `<tr><td>${s.name}</td>${gG ? (g ? `<td>${virg(g.off, 1)} mm</td><td class="l">${dirTxt(g.mx, g.my)}</td><td>${virg(g.diam, 1)} mm</td><td>${virg(g.rm, 1)} mm</td>` : '<td>–</td><td>–</td><td>–</td><td>–</td>') : ''}${P.hit ? '' : `<td>${b.x}</td><td>${b.n10}</td><td>${b.n9}</td><td class="b">${b.hi}</td><td class="${b.lo ? 'neg' : ''}">${b.lo}</td><td class="l">${lowTxt(b)}</td>`}</tr>`; }).join('') + '</tbody></table></div>';
  $('an-group').innerHTML = h;
  Z.P = P; Z.ser = ser; Z.f = f; if (Z.on != null) zoomDraw();

  /* 3. Progression */
  if (ser.length < 2) $('an-prog').innerHTML = '<p class="an-n">La courbe apparaît à partir de deux séries.</p>';
  else {
    const sv = ser.map(s => s.full ? s.tot : null), def = sv.filter(v => v != null), m = mean(def);
    const lo = Math.min(...def), hi = Math.max(...def), pad = Math.max(2, (hi - lo) * .3);
    // tendance (moindres carrés sur les séries complètes)
    const xs = [], ys = []; sv.forEach((v, i) => { if (v != null) { xs.push(i); ys.push(v); } });
    let slope = null, b0 = null;
    if (xs.length >= 3) { const mx = mean(xs), my = mean(ys); slope = sum(xs.map((x, i) => (x - mx) * (ys[i] - my))) / sum(xs.map(x => (x - mx) ** 2)); b0 = my - slope * mx; }
    const series = [{ v: sv.map(() => m), c: '#8a96a3', w: 1.2, dash: '3 4', tag: `moyenne ${virg(m, 1)}` }];
    if (slope != null) series.push({ v: sv.map((_, i) => b0 + slope * i), c: '#2c6fb7', w: 1.5, dash: '6 4' });
    series.push({ v: sv, c: '#16202a', w: 2.4, dots: true, dc: i => best && ser[i] === best ? '#3d8f2a' : worst && ser[i] === worst ? '#e0601f' : '#16202a', r: i => ser[i] === best || ser[i] === worst ? 5.5 : 4, lbl: v => f(v) });
    let txt = '';
    if (slope != null) { const tot = slope * (xs[xs.length - 1] - xs[0]);
      txt = Math.abs(slope) < (dec ? .15 : .1) ? 'Score stable d’une série à l’autre.' : slope > 0 ? `Progression au fil du match : environ +${virg(slope, 1)} point par série (${virg(tot, 1)} de la première à la dernière).` : `Baisse au fil du match : environ −${virg(-slope, 1)} point par série (fatigue, concentration ?).`; }
    const half = Math.floor(def.length / 2);
    if (def.length >= 4) { const a = mean(def.slice(0, half)), b = mean(def.slice(def.length - half)); txt += ` Première moitié : ${virg(a, 1)} de moyenne, seconde moitié : ${virg(b, 1)}.`; }
    $('an-prog').innerHTML = lineChart({ labels: ser.map(s => s.name), series, ymin: Math.floor(lo - pad), ymax: Math.ceil(hi + pad), aria: 'Score de chaque série', h: 240 }) + (txt ? `<p class="an-n">${txt}</p>` : '') +
      `<p class="an-leg"><span><i style="background:#3d8f2a;border-radius:50%"></i>meilleure série</span><span><i style="background:#e0601f;border-radius:50%"></i>moins bonne série</span><span><i style="background:#2c6fb7"></i>tendance</span></p>`;
  }

  /* 4. Gestion du temps */
  if (!P.hasT) $('an-time').innerHTML = '<p class="an-n">Les heures des coups ne sont connues que pour un match importé d’une cible SQ. Importez votre match depuis la SQ (QR code, lien ou fichier) pour comparer la durée de chaque série.</p>';
  else {
    const D = ser.map(s => ({ s, d: serDur(s) })).filter(x => x.d != null && x.s.full);
    if (D.length < 2) $('an-time').innerHTML = '<p class="an-n">Il faut au moins deux séries complètes horodatées.</p>';
    else {
      const md = median(D.map(x => x.d)), ms = mean(D.map(x => x.s.tot));
      const tag = x => x.d > md * 1.25 ? 'slow' : x.d < md * 0.75 ? 'fast' : '';
      const col = { slow: '#2f6fd6', fast: '#e39a12', '': '#9aa6b2' };
      const byI = {}; D.forEach(x => byI[x.s.k] = x);
      const bars = ser.map(s => { const x = byI[s.k]; return x ? { v: x.d / 60000, c: col[tag(x)], lbl: dur(x.d).replace(/ s$/, ' s') } : { v: null }; });
      const ymax = Math.max(...D.map(x => x.d)) / 60000 * 1.18;
      let g = lineChart({ labels: ser.map(s => s.name), bars, ymin: 0, ymax: Math.max(1, ymax), yfmt: v => virg(v, v % 1 ? 1 : 0) + ' min', aria: 'Durée de chaque série', h: 230 });
      g += `<p class="an-leg"><span><i style="background:#9aa6b2"></i>rythme habituel</span><span><i style="background:#e39a12"></i>beaucoup plus rapide (−25 % et plus)</span><span><i style="background:#2f6fd6"></i>beaucoup plus lente (+25 % et plus)</span></p>`;
      g += `<div class="an-tw"><table><thead><tr><th>Série</th><th>Durée</th><th>Écart à la durée médiane</th><th>Temps par coup</th><th>Score</th><th>Écart au score moyen</th></tr></thead><tbody>` +
        D.map(x => { const dd = (x.d - md) / md, ds = x.s.tot - ms, tg = tag(x);
          return `<tr class="${tg}"><td>${x.s.name}</td><td class="b">${dur(x.d)}</td><td>${dd >= 0 ? '+' : '−'}${Math.round(Math.abs(dd) * 100)} %${tg ? ` <small>${tg === 'slow' ? 'plus lente' : 'plus rapide'}</small>` : ''}</td><td>${dur(x.d / Math.max(1, x.s.shots.length - 1))}</td><td>${f(x.s.tot)}</td><td class="${ds >= .05 ? 'pos' : ds <= -.05 ? 'neg' : ''}">${ds >= 0 ? '+' : '−'}${virg(Math.abs(ds), 1)}</td></tr>`; }).join('') + '</tbody></table></div>';
      // lecture
      const out = D.filter(x => tag(x)), norm = D.filter(x => !tag(x));
      const msgs = [];
      msgs.push(`Durée médiane d’une série : <b>${dur(md)}</b> (du 1er au dernier coup).`);
      if (!out.length) msgs.push('Aucune série nettement plus rapide ou plus lente que les autres : rythme régulier.');
      else {
        out.forEach(x => { const ds = x.s.tot - (norm.length ? mean(norm.map(y => y.s.tot)) : ms);
          msgs.push(`<b>${x.s.name}</b> tirée ${tag(x) === 'slow' ? 'beaucoup plus lentement' : 'beaucoup plus vite'} (${dur(x.d)}) : ${ds <= -0.05 ? `<span class="neg">${virg(ds, 1)} point${Math.abs(ds) >= 2 ? 's' : ''}</span> par rapport aux séries au rythme habituel.` : ds >= .05 ? `<span class="pos">+${virg(ds, 1)}</span> par rapport aux séries au rythme habituel, sans perte de points.` : 'même score que les séries au rythme habituel.'}`); });
      }
      const r = pearson(D.map(x => Math.abs(x.d - md)), D.map(x => x.s.tot));
      if (r != null && D.length >= 4) msgs.push(`Lien entre l’écart au rythme habituel et le score : ${r <= -0.4 ? `<b>net</b> (r = ${virg(r, 2)}) : plus une série s’éloigne de votre rythme, plus le score baisse.` : r <= -0.2 ? `léger (r = ${virg(r, 2)}) : les séries éloignées de votre rythme ont un peu moins bien marqué.` : r >= 0.4 ? `inverse sur ce match (r = ${virg(r, 2)}) : les séries éloignées de votre rythme ont été les meilleures.` : `pas de lien marqué sur ce match (r = ${virg(r, 2)}).`}`);
      g += `<ul class="an-msg">${msgs.map(m => `<li>${m}</li>`).join('')}</ul>`;
      $('an-time').innerHTML = g;
    }
  }
  infos(); extra(P);
  $('an-upd').textContent = 'Mis à jour ' + new Date(A.at || Date.now()).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + ' · se met à jour quand vous modifiez la feuille de match.';
}

/* ---------- Trame de débriefing : compléments (informations, répartition, régularité, dispersion,
   secteurs d'erreur, longues attentes, plan d'action, remarques de l'entraîneur) ---------- */
const NK = 'mts-analyse-notes', MK = 'mts-analyse-main';
const matchId = () => (A.sqv && A.sqv.start) ? 'sq' + A.sqv.start : [A.date, A.name, A.disc, A.shots.length].join('|');
function notesAll() { try { return JSON.parse(localStorage.getItem(NK) || '{}'); } catch (e) { return {}; } }
function notesGet() { return notesAll()[matchId()] || {}; }
function notesSet(k, v) { const all = notesAll(), id = matchId(); all[id] = Object.assign(all[id] || {}, { [k]: v, at: Date.now() });
  const ids = Object.keys(all).sort((a, b) => (all[b].at || 0) - (all[a].at || 0)); ids.slice(60).forEach(x => delete all[x]);
  try { localStorage.setItem(NK, JSON.stringify(all)); } catch (e) {} }
function main() { try { return localStorage.getItem(MK) === 'g' ? 'g' : 'd'; } catch (e) { return 'd'; } }
function grow(t) { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }

function infos() {
  const n = notesGet(), box = $('an'); if (!box) return;
  const def = { tireur: '', seance: '', arme: '', lieu: A.place || '' };
  box.querySelectorAll('[data-n]').forEach(f => {
    const k = f.dataset.n; f.value = n[k] != null ? n[k] : (def[k] || '');
    if (!f.dataset.on) { f.dataset.on = 1; f.addEventListener('input', () => { notesSet(k, f.value); if (f.tagName === 'TEXTAREA') grow(f); if (k === 'seance') extra(prepare()); }); }
    if (f.tagName === 'TEXTAREA') grow(f);
  });
}

function zones(sh) { const c = { 10: 0, 9: 0, 8: 0, 7: 0, low: 0 }; sh.forEach(s => { const k = A.dec ? Math.floor(s.v + 1e-9) : Math.round(s.v); if (k >= 7) c[Math.min(k, 10)]++; else c.low++; }); return c; }
const compo = c => `${c[10]}×10, ${c[9]}×9, ${c[8]}×8, ${c[7]}×7${c.low ? `, ${c.low}×≤6` : ''}`;

function extra(P) {
  const { ser, shots, dec } = P, f = v => virg(v, dec ? 1 : 0), full = ser.filter(s => s.full);
  const mainG = main() === 'g';
  /* ---- Score : répartition, bilan décimal par série, régularité ---- */
  let h = '';
  if (!P.hit) {
    const z = zones(shots);
    h += '<h3>Répartition des impacts</h3>' + tiles([['10', z[10]], ['9', z[9]], ['8', z[8]], ['7', z[7]], ['6 et moins', z.low]]);
    const decOk = P.hasPos && !dec;
    h += `<h3>Bilan des séries</h3><div class="an-tw"><table class="an-sm"><thead><tr><th>Série</th><th>Score</th>${decOk ? '<th>Décimal</th>' : ''}<th class="l">Composition des impacts</th></tr></thead><tbody>` +
      ser.map(s => `<tr><td>${s.name}</td><td class="b">${f(s.tot)}</td>${decOk ? `<td>${virg(sum(s.shots.map(x => x.sd)), 1)}</td>` : ''}<td class="l">${compo(zones(s.shots))}</td></tr>`).join('') +
      `<tr class="tot"><td>Total</td><td class="b">${f(sum(shots.map(s => s.v)))}</td>${decOk ? `<td class="b">${virg(sum(shots.map(x => x.sd)), 1)}</td>` : ''}<td class="l">${compo(zones(shots))}</td></tr></tbody></table></div>`;
  }
  if (full.length >= 2 && full.length % 2 === 0) {
    const half = full.length / 2, a = full.slice(0, half), b = full.slice(half), sa = sum(a.map(s => s.tot)), sb = sum(b.map(s => s.tot)), d = sb - sa;
    const lo = full.reduce((m, s) => s.tot < m.tot ? s : m);
    h += `<h3>Régularité</h3><p class="an-n" style="margin-top:0">Première moitié (${a[0].name} à ${a[a.length - 1].name}) : <b>${f(sa)}</b> · seconde moitié (${b[0].name} à ${b[b.length - 1].name}) : <b>${f(sb)}</b>, soit un écart de <b class="${d < 0 ? 'neg' : d > 0 ? 'pos' : ''}">${d > 0 ? '+' : d < 0 ? '−' : ''}${virg(Math.abs(d), dec ? 1 : 0)}</b>. ` +
      (Math.abs(d) < (dec ? 3 : 3) ? 'Match régulier d’une moitié à l’autre.' : d < 0 ? `Baisse de régime en seconde partie de match (point bas : ${lo.name}).` : 'Fin de match plus forte que le début.') + '</p>';
  }
  $('an-score2').innerHTML = h;

  /* ---- Groupement : barycentre X / Y et dispersion ---- */
  h = '';
  const pp = shots.filter(s => s.px != null);
  const disp = sh => { const p = sh.filter(s => s.px != null); if (p.length < 2) return null;
    return { n: p.length, x: mean(p.map(s => s.px)), y: -mean(p.map(s => s.py)), sx: sdev(p.map(s => s.px)), sy: sdev(p.map(s => s.py)) }; };
  const D = disp(shots);
  if (D) {
    const r = D.sy / D.sx;
    const rl = r > 1.15 ? 'dominance des écarts verticaux' : r < 0.87 ? 'dominance des écarts horizontaux' : r > 1.03 ? 'équilibre global, légère dominance verticale' : r < 0.97 ? 'équilibre global, légère dominance horizontale' : 'équilibre entre écarts horizontaux et verticaux';
    const sx = v => `${v >= 0 ? '+' : '−'}${virg(Math.abs(v), 2)}`;
    h += '<h3>Barycentre et dispersion</h3>' + tiles([
      ['Barycentre X', `${sx(D.x)} <small>mm</small>`, Math.abs(D.x) < 1 ? 'bien centré en largeur' : D.x < 0 ? 'décalage à gauche' : 'décalage à droite'],
      ['Barycentre Y', `${sx(D.y)} <small>mm</small>`, Math.abs(D.y) < 1 ? 'bien centré en hauteur' : D.y < 0 ? 'décalage vers le bas' : 'décalage vers le haut'],
      ['Écart type horizontal', `${virg(D.sx, 1)} <small>mm</small>`],
      ['Écart type vertical', `${virg(D.sy, 1)} <small>mm</small>`],
      ['Rapport vertical / horizontal', virg(r, 2), rl],
    ]);
    const rows = ser.map(s => ({ s, d: disp(s.shots) })).filter(x => x.d);
    let moves = '';
    if (rows.length >= 2) { const xs = rows.map(x => x.d.x), mx = Math.max(...xs), mn = Math.min(...xs);
      const iMx = rows[xs.indexOf(mx)].s.name, iMn = rows[xs.indexOf(mn)].s.name;
      if (mx - mn >= 5) moves = `Le point moyen se déplace nettement d’une série à l’autre en largeur : de ${sx(mn)} mm (${iMn}) à ${sx(mx)} mm (${iMx}).`; }
    h += `<div class="an-tw"><table class="an-sm"><thead><tr><th>Série</th><th>X</th><th>Y</th><th class="l">Position</th><th>Écart type H</th><th>Écart type V</th></tr></thead><tbody>` +
      rows.map(({ s, d }) => `<tr><td>${s.name}</td><td>${sx(d.x)} mm</td><td>${sx(d.y)} mm</td><td class="l">${Math.hypot(d.x, d.y) < 1.5 ? 'centré' : dirTxt(d.x, -d.y)}</td><td>${virg(d.sx, 1)} mm</td><td>${virg(d.sy, 1)} mm</td></tr>`).join('') +
      '</tbody></table></div>' + `<p class="an-n">X : positif à droite, négatif à gauche · Y : positif en haut, négatif en bas (mm, depuis le centre de la cible).${moves ? ' ' + moves : ''}</p>`;
  }
  $('an-group2').innerHTML = h;

  /* ---- Secteurs d'erreur ---- */
  const SEC = [
    { id: 'bas', when: s => -s.py <= -14, h: '6 h · bas', t: 'Coup de doigt, précipitation au départ', m: 'impacts à 14 mm ou plus sous le centre' },
    { id: mainG ? 'droite' : 'gauche', when: s => mainG ? s.px >= 15 : s.px <= -15, h: mainG ? '3 h · droite' : '9 h · gauche', t: 'Crochetage, placement de l’index sur la détente', m: `impacts à 15 mm ou plus à ${mainG ? 'droite' : 'gauche'}` },
    { id: 'haut', when: s => -s.py >= 15, h: '12 h · haut', t: 'Visée trop longue, maintien prolongé', m: 'impacts à 15 mm ou plus au-dessus du centre' },
    { id: mainG ? 'gauche' : 'droite', when: s => mainG ? s.px <= -15 : s.px >= 15, h: mainG ? '9 h · gauche' : '3 h · droite', t: 'Prise de crosse, pression de la main', m: `impacts à 15 mm ou plus à ${mainG ? 'gauche' : 'droite'}` },
  ];
  const sel = `<p class="an-n" style="margin-top:0"><label>Je tire de la main <select id="an-main"><option value="d"${mainG ? '' : ' selected'}>droite</option><option value="g"${mainG ? ' selected' : ''}>gauche</option></select></label> (les secteurs gauche et droite s’inversent pour un gaucher).</p>`;
  const found = {};
  if (!pp.length) $('an-sect').innerHTML = '<p class="an-n">Disponible pour un match importé d’une cible SQ (positions des impacts).</p>';
  else {
    const fmtShot = s => `coup n°${s.i + 1} (${f(s.v)} à ${virg(Math.hypot(s.px, s.py), 1)} mm)`;
    h = sel + `<div class="an-sec">` + SEC.map(c => {
      const l = pp.filter(c.when).sort((a, b) => Math.hypot(b.px, b.py) - Math.hypot(a.px, a.py)); found[c.id] = l.length;
      return `<div class="an-tile${l.length >= 3 ? ' hot' : ''}"><div class="k">${c.h}</div><div class="v">${l.length} <small>impact${l.length > 1 ? 's' : ''}</small></div><div class="s"><b>${c.t}</b> · ${c.m}${l.length ? `<br>Ex. : ${l.slice(0, 3).map(fmtShot).join(', ')}` : ''}</div></div>`;
    }).join('') + '</div><p class="an-n">Ce sont des pistes de lecture fréquentes, pas un diagnostic : un même écart peut avoir plusieurs causes. Vérifiez-les avec votre entraîneur, à l’entraînement ou au SCATT.</p>';
    $('an-sect').innerHTML = h;
    $('an-main').addEventListener('change', e => { try { localStorage.setItem(MK, e.target.value); } catch (x) {} extra(prepare()); });
  }

  /* ---- Longues attentes avant un coup ---- */
  let waits = [], avgT = null;
  if (P.hasT) {
    const ev = shots.filter(s => s.t).map(s => ({ t: s.t, s })).concat(P.ess.filter(p => p.t).map(p => ({ t: p.t, s: null }))).sort((a, b) => a.t - b.t);
    const gaps = [];
    for (let i = 1; i < ev.length; i++) if (ev[i].s) gaps.push({ s: ev[i].s, g: ev[i].t - ev[i - 1].t });
    const mt = shots.filter(s => s.t).map(s => s.t); avgT = mt.length > 1 ? (Math.max(...mt) - Math.min(...mt)) / (mt.length - 1) : null;
    const med = median(gaps.map(x => x.g));
    const lim = Math.max(90000, med * 1.45);
    waits = gaps.filter(x => x.g >= lim).sort((a, b) => b.g - a.g);
    const dirS = s => s.px == null ? '' : ' · ' + (Math.hypot(s.px, s.py) < 6 ? 'centre' : dirTxt(s.px, s.py).replace(/[\d,]+ mm (à |en )/g, ''));
    h = `<h3>Coups tirés après une longue attente</h3>` + (waits.length
      ? `<p class="an-n" style="margin-top:0">Intervalle habituel entre deux coups : <b>${dur(med)}</b>. Coups partis après ${dur(lim)} ou plus :</p><ul class="an-msg">` +
        waits.slice(0, 8).map(x => `<li>Coup n°${x.s.i + 1} : <b>${f(x.s.v)}</b>${dirS(x.s)}, tiré après <b>${dur(x.g)}</b>${x.s.v < (dec ? 9.5 : 9) ? ' <span class="neg">· coup faible</span>' : ''}</li>`).join('') + '</ul>' +
        (waits.some(x => x.s.v < (dec ? 9.5 : 9)) ? '<p class="an-n">Une attente prolongée au bras, ou trop de réflexion avant la prise de visée, use le bras et la concentration : les coups qui suivent sortent souvent du groupement.</p>' : '')
      : `<p class="an-n" style="margin-top:0">Aucun coup tiré après une attente inhabituelle (intervalle habituel : ${dur(med)}).</p>`);
    $('an-time2').innerHTML = h;
  } else $('an-time2').innerHTML = '';

  /* ---- Plan d'action ---- */
  const plan = [];
  if (full.length >= 4 && full.length % 2 === 0) {
    const half = full.length / 2, d = sum(full.slice(half).map(s => s.tot)) - sum(full.slice(0, half).map(s => s.tot));
    if (d <= -5) plan.push(['Gestion de la mi-match', `Baisse de ${virg(-d, dec ? 1 : 0)} points en seconde moitié : prévoir une vraie pause de 3 à 5 minutes au milieu du match (après la ${half * A.per}e balle) pour casser la baisse de régime.`]);
  }
  if (waits.some(x => x.s.v < (dec ? 9.5 : 9))) plan.push(['Discipline du refus de tir', 'Poser le bras si le coup n’est pas parti après 6 à 8 secondes de tenue stable dans la zone de visée, plutôt que de forcer un départ tardif.']);
  if ((found.gauche && !mainG && found.gauche >= 3) || (found.droite && mainG && found.droite >= 3) || (D && (mainG ? D.x >= 3 : D.x <= -3)))
    plan.push(['Travail du lâcher et placement de l’index', `Exercices sur cible effacée ou carton retourné pour soigner la pression sur la détente et supprimer le crochetage vers la ${mainG ? 'droite' : 'gauche'}.`]);
  if (found.bas >= 3) plan.push(['Départ du coup', 'Coups bas répétés : travailler un départ progressif, sans anticipation (tir à sec, « surprise » du départ).']);
  if (found.haut >= 2) plan.push(['Durée de visée', 'Coups hauts : raccourcir la tenue, partir dans la bonne fenêtre de stabilité ou reposer.']);
  if (D && ser.length >= 4) { const r = ser.map(s => disp(s.shots)).filter(Boolean); if (r.length >= 4) { const a = mean(r.slice(0, r.length >> 1).map(d => d.x)), b = mean(r.slice(r.length >> 1).map(d => d.x));
    if (Math.abs(b - a) >= 3) plan.push(['Stabilité posturale', `Le point moyen glisse vers la ${b < a ? 'gauche' : 'droite'} en fin de match (${virg(Math.abs(b - a), 1)} mm) : vérifier le placement du bassin et l’ancrage des pieds, qui bougent souvent avec la fatigue.`]); } }
  if (avgT && avgT > 75000) plan.push(['Rythme', `Temps moyen de ${dur(avgT)} par coup : un rythme plus soutenu et régulier évite d’accumuler la fatigue.`]);
  $('an-plan').innerHTML = plan.length
    ? `<ol class="an-plan">${plan.map(([t, x]) => `<li><b>${t}.</b> ${x}</li>`).join('')}</ol><p class="an-n">Pistes proposées automatiquement à partir des chiffres de ce match : à discuter avec votre entraîneur.</p>`
    : '<p class="an-n" style="margin-top:0">Aucun signal marquant dans ce match : rien ne ressort nettement des chiffres. Notez vos impressions ci-dessous avec votre entraîneur.</p>';
}

/* ---------- Zoom sur une cible ---------- */
const Z = { on: null, mode: 'groupe', num: true };
function zoomDraw() {
  const { P, ser, f } = Z, box = $('an-zoom');
  if (!P || !P.hasPos) { zoomClose(); return; }
  const top = Z.on === 'top', idx = top ? -1 : Math.min(+Z.on, ser.length - 1), s = top ? null : ser[idx];
  const sh = top ? P.shots : s.shots, g = groupStats(sh), b = bands(sh, A), t = P.tg;
  const far = Math.max(0, ...sh.filter(x => x.px != null).map(x => Math.hypot(x.px, x.py))) + t.cal;
  const R = Z.mode === 'cible' ? ring(t, 1) + 2 : Z.mode === 'noir' ? ring(t, t.noir) + t.pas * 0.4 : Math.min(ring(t, 1) + 2, Math.max(far * 1.08, t.r10 + t.pas * 1.2));
  const num = Z.num ? (top ? x => x.i + 1 : x => x.i % P.per + 1) : null;
  const tot = top ? Math.round(sum(sh.map(x => x.v)) * 10) / 10 : s.tot;
  const mb = (m, l) => `<button type="button" data-zm="${m}" aria-pressed="${Z.mode === m}">${l}</button>`;
  box.innerHTML = `<div class="an-zd" role="dialog" aria-modal="true" aria-label="Cible agrandie">
    <div class="an-zh"><button type="button" class="an-zn" data-zs="-1" aria-label="Cible précédente" ${top ? 'disabled' : ''}>←</button>
      <div class="an-zt"><b>${top ? 'Match complet' : 'Série ' + (s.k + 1)}</b> · ${f(tot)}${!top && s.ph ? ` <small>${esc(s.ph)}</small>` : ''}</div>
      <button type="button" class="an-zn" data-zs="1" aria-label="Cible suivante" ${idx >= ser.length - 1 ? 'disabled' : ''}>→</button>
      <button type="button" class="an-zx" data-zclose aria-label="Fermer">✕</button></div>
    <div class="an-zc"><div class="seg" role="group" aria-label="Zoom">${mb('groupe', 'Groupement')}${mb('noir', 'Zone noire')}${mb('cible', 'Cible entière')}</div>
      <label><input type="checkbox" data-znum ${Z.num ? 'checked' : ''}> Numéros des coups</label></div>
    <div class="an-zb">${target(P, sh, g, R, false, num)}</div>
    <div class="an-zs">${g ? `<span>Point moyen <b>${virg(g.off, 1)} mm</b> ${dirTxt(g.mx, g.my)}</span><span>Diamètre <b>${virg(g.diam, 1)} mm</b></span><span>Rayon moyen <b>${virg(g.rm, 1)} mm</b></span>` : ''}${P.hit ? '' : `<span>10 + 9 <b>${b.hi}</b> (${b.n10} dix + ${b.n9} neuf)</span><span>Mouches <b>${b.x}</b></span><span>Sous 9 <b>${b.lo}</b> ${b.lo ? lowTxt(b) : ''}</span>`}</div>
    ${top ? '' : `<ol class="an-zl">${sh.map(x => `<li><span>${x.i % P.per + 1}</span><b>${P.dec ? virg(x.v, 1) : (x.x10 ? '10<sup>✱</sup>' : x.v)}</b>${!P.dec && P.hasPos && x.sd !== x.v ? `<small>${virg(x.sd, 1)}</small>` : ''}</li>`).join('')}</ol>`}
  </div>`;
}
function zoomOpen(g) { Z.on = g; Z.back = document.activeElement; $('an-zoom').hidden = false; document.documentElement.classList.add('an-lock'); zoomDraw(); $('an-zoom').querySelector('.an-zx').focus(); }
function zoomClose() { if (Z.on == null) return; Z.on = null; $('an-zoom').hidden = true; $('an-zoom').innerHTML = ''; document.documentElement.classList.remove('an-lock'); try { Z.back && Z.back.focus(); } catch (e) {} }
function zoomStep(d) { if (Z.on == null) return; const n = Z.ser.length; let i = Z.on === 'top' ? -1 : +Z.on; i = Math.max(-1, Math.min(n - 1, i + d)); Z.on = i < 0 ? 'top' : String(i); zoomDraw(); }
document.addEventListener('click', e => {
  const z = e.target.closest('.an-z'); if (z) { zoomOpen(z.dataset.zg); return; }
  const box = $('an-zoom'); if (box.hidden) return;
  if (e.target === box || e.target.closest('[data-zclose]')) { zoomClose(); return; }
  const m = e.target.closest('[data-zm]'); if (m) { Z.mode = m.dataset.zm; zoomDraw(); return; }
  const st = e.target.closest('[data-zs]'); if (st) zoomStep(+st.dataset.zs);
});
document.addEventListener('change', e => { if (e.target.matches('[data-znum]')) { Z.num = e.target.checked; zoomDraw(); } });
document.addEventListener('keydown', e => {
  if (Z.on == null) return;
  if (e.key === 'Escape') zoomClose(); else if (e.key === 'ArrowRight') zoomStep(1); else if (e.key === 'ArrowLeft') zoomStep(-1); else return;
  e.preventDefault();
});

addEventListener('storage', e => { if (e.key === KEY) load(); });
$('an-print').addEventListener('click', () => window.print());
load();
})();

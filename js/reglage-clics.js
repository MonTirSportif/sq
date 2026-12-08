/* MonTirSportif – Simulateur de clics de visée (cible ISSF 10 m à l'échelle). Tout est calculé sur l'appareil.
   Textes : [français, anglais, allemand, espagnol, italien, portugais] — règle du site : toute nouvelle phrase dans les 6 langues. */
(function () {
  'use strict';
  const box = document.getElementById('rc');
  if (!box) return;
  const LANG = (document.documentElement.lang || 'fr').slice(0, 2);
  const LI = { en: 1, de: 2, es: 3, it: 4, pt: 5 }[LANG] || 0;
  const TR = [
['Épreuve', 'Event', 'Disziplin', 'Prueba', 'Specialità', 'Prova'],
['Pistolet 10 m', '10 m air pistol', 'Luftpistole 10 m', 'Pistola de aire 10 m', 'Pistola ad aria 10 m', 'Pistola de ar 10 m'],
['Carabine 10 m', '10 m air rifle', 'Luftgewehr 10 m', 'Carabina de aire 10 m', 'Carabina ad aria 10 m', 'Carabina de ar 10 m'],
['Valeur d’un clic', 'Value of one click', 'Wert eines Klicks', 'Valor de un clic', 'Valore di un clic', 'Valor de um clique'],
['mm à 10 m', 'mm at 10 m', 'mm auf 10 m', 'mm a 10 m', 'mm a 10 m', 'mm a 10 m'],
['Les impacts', 'The shots', 'Die Treffer', 'Los impactos', 'I colpi', 'Os impactos'],
['Groupement simulé', 'Simulated group', 'Simulierte Gruppe', 'Agrupación simulada', 'Rosata simulata', 'Agrupamento simulado'],
['Mes impacts (touchez la cible)', 'My shots (tap the target)', 'Meine Treffer (auf die Scheibe tippen)', 'Mis impactos (toque el blanco)', 'I miei colpi (tocca il bersaglio)', 'Os meus impactos (toque no alvo)'],
['Ma dernière séance SQ', 'My last SQ session', 'Meine letzte SQ-Einheit', 'Mi última sesión SQ', 'La mia ultima sessione SQ', 'A minha última sessão SQ'],
['Décalage horizontal', 'Horizontal offset', 'Seitliche Abweichung', 'Desviación horizontal', 'Scarto orizzontale', 'Desvio horizontal'],
['Décalage vertical', 'Vertical offset', 'Höhenabweichung', 'Desviación vertical', 'Scarto verticale', 'Desvio vertical'],
['Dispersion', 'Spread', 'Streuung', 'Dispersión', 'Dispersione', 'Dispersão'],
['Nombre de coups', 'Number of shots', 'Anzahl Schüsse', 'Número de disparos', 'Numero di colpi', 'Número de tiros'],
['Nouveau tir', 'New string', 'Neue Serie', 'Nueva serie', 'Nuova serie', 'Nova série'],
['Effacer les impacts', 'Clear the shots', 'Treffer löschen', 'Borrar los impactos', 'Cancella i colpi', 'Apagar os impactos'],
['Retirer le dernier', 'Remove the last one', 'Letzten entfernen', 'Quitar el último', 'Togli l’ultimo', 'Retirar o último'],
['Touchez la cible pour placer vos impacts, là où ils sont sur votre carton.', 'Tap the target to place your shots where they are on your card.', 'Tippe auf die Scheibe, um deine Treffer so zu setzen, wie sie auf deiner Scheibe sind.', 'Toque el blanco para colocar sus impactos donde están en su cartón.', 'Tocca il bersaglio per posizionare i tuoi colpi dove sono sul tuo cartoncino.', 'Toque no alvo para colocar os seus impactos onde estão no seu cartão.'],
['Aucune séance SQ sur cet appareil : ouvrez d’abord <a href="analyser-seance.html">Analyser ma séance SQ</a>.', 'No SQ session on this device: first open <a href="analyser-seance.html">Analyse my SQ session</a>.', 'Keine SQ-Einheit auf diesem Gerät: Öffne zuerst <a href="analyser-seance.html">Meine SQ-Einheit auswerten</a>.', 'Ninguna sesión SQ en este dispositivo: abra primero <a href="analyser-seance.html">Analizar mi sesión SQ</a>.', 'Nessuna sessione SQ su questo dispositivo: apri prima <a href="analyser-seance.html">Analizzare la mia sessione SQ</a>.', 'Nenhuma sessão SQ neste dispositivo: abra primeiro <a href="analyser-seance.html">Analisar a minha sessão SQ</a>.'],
['{0} coups de la séance du {1}.', '{0} shots from the session of {1}.', '{0} Schüsse aus der Einheit vom {1}.', '{0} disparos de la sesión del {1}.', '{0} colpi della sessione del {1}.', '{0} tiros da sessão de {1}.'],
['Le réglage', 'The adjustment', 'Die Einstellung', 'El ajuste', 'La regolazione', 'O ajuste'],
['Avant', 'Before', 'Vorher', 'Antes', 'Prima', 'Antes'],
['Après réglage', 'After adjustment', 'Nach der Einstellung', 'Después del ajuste', 'Dopo la regolazione', 'Depois do ajuste'],
['Point moyen', 'Mean point of impact', 'Mittlerer Treffpunkt', 'Punto medio', 'Punto medio', 'Ponto médio'],
['Score', 'Score', 'Ergebnis', 'Puntuación', 'Punteggio', 'Pontuação'],
['au centre', 'centred', 'mittig', 'en el centro', 'al centro', 'ao centro'],
['{0} mm à droite', '{0} mm right', '{0} mm rechts', '{0} mm a la derecha', '{0} mm a destra', '{0} mm à direita'],
['{0} mm à gauche', '{0} mm left', '{0} mm links', '{0} mm a la izquierda', '{0} mm a sinistra', '{0} mm à esquerda'],
['{0} mm en haut', '{0} mm high', '{0} mm hoch', '{0} mm arriba', '{0} mm in alto', '{0} mm acima'],
['{0} mm en bas', '{0} mm low', '{0} mm tief', '{0} mm abajo', '{0} mm in basso', '{0} mm abaixo'],
['Correction conseillée', 'Suggested correction', 'Empfohlene Korrektur', 'Corrección aconsejada', 'Correzione consigliata', 'Correção aconselhada'],
['{0} clics vers la gauche', '{0} clicks left', '{0} Klicks nach links', '{0} clics a la izquierda', '{0} clic a sinistra', '{0} cliques para a esquerda'],
['{0} clics vers la droite', '{0} clicks right', '{0} Klicks nach rechts', '{0} clics a la derecha', '{0} clic a destra', '{0} cliques para a direita'],
['{0} clics vers le haut', '{0} clicks up', '{0} Klicks nach oben', '{0} clics hacia arriba', '{0} clic in alto', '{0} cliques para cima'],
['{0} clics vers le bas', '{0} clicks down', '{0} Klicks nach unten', '{0} clics hacia abajo', '{0} clic in basso', '{0} cliques para baixo'],
['1 clic vers la gauche', '1 click left', '1 Klick nach links', '1 clic a la izquierda', '1 clic a sinistra', '1 clique para a esquerda'],
['1 clic vers la droite', '1 click right', '1 Klick nach rechts', '1 clic a la derecha', '1 clic a destra', '1 clique para a direita'],
['1 clic vers le haut', '1 click up', '1 Klick nach oben', '1 clic hacia arriba', '1 clic in alto', '1 clique para cima'],
['1 clic vers le bas', '1 click down', '1 Klick nach unten', '1 clic hacia abajo', '1 clic in basso', '1 clique para baixo'],
['Dérive : rien à toucher', 'Windage: nothing to change', 'Seite: nichts verstellen', 'Deriva: no hay que tocar nada', 'Deriva: niente da toccare', 'Deriva: nada a mexer'],
['Hausse : rien à toucher', 'Elevation: nothing to change', 'Höhe: nichts verstellen', 'Alza: no hay que tocar nada', 'Alzo: niente da toccare', 'Alça: nada a mexer'],
['Dérive', 'Windage', 'Seite', 'Deriva', 'Deriva', 'Deriva'],
['Hausse', 'Elevation', 'Höhe', 'Alza', 'Alzo', 'Alça'],
['Appliquer la correction', 'Apply the correction', 'Korrektur anwenden', 'Aplicar la corrección', 'Applica la correzione', 'Aplicar a correção'],
['Remettre à zéro', 'Reset', 'Zurücksetzen', 'Poner a cero', 'Azzera', 'Repor a zero'],
['Clics donnés', 'Clicks applied', 'Gegebene Klicks', 'Clics dados', 'Clic dati', 'Cliques dados'],
['aucun', 'none', 'keine', 'ninguno', 'nessuno', 'nenhum'],
['{0} G', '{0} L', '{0} L', '{0} I', '{0} S', '{0} E'],
['{0} D', '{0} R', '{0} R', '{0} D', '{0} D', '{0} D'],
['{0} H', '{0} U', '{0} H', '{0} A', '{0} A', '{0} C'],
['{0} B', '{0} D', '{0} T', '{0} Ab', '{0} B', '{0} B'],
['Gauche', 'Left', 'Links', 'Izquierda', 'Sinistra', 'Esquerda'],
['Droite', 'Right', 'Rechts', 'Derecha', 'Destra', 'Direita'],
['Haut', 'Up', 'Hoch', 'Arriba', 'Alto', 'Cima'],
['Bas', 'Down', 'Tief', 'Abajo', 'Basso', 'Baixo'],
['Affichage', 'View', 'Ansicht', 'Vista', 'Vista', 'Vista'],
['Cible entière', 'Whole target', 'Ganze Scheibe', 'Blanco entero', 'Bersaglio intero', 'Alvo inteiro'],
['Zone noire', 'Black', 'Spiegel', 'Zona negra', 'Zona nera', 'Zona preta'],
['impacts avant réglage', 'shots before adjustment', 'Treffer vor der Einstellung', 'impactos antes del ajuste', 'colpi prima della regolazione', 'impactos antes do ajuste'],
['impacts après réglage', 'shots after adjustment', 'Treffer nach der Einstellung', 'impactos después del ajuste', 'colpi dopo la regolazione', 'impactos depois do ajuste'],
['point moyen', 'mean point', 'Treffpunkt', 'punto medio', 'punto medio', 'ponto médio'],
['Cible ISSF à l’échelle, impacts de 4,5 mm', 'ISSF target to scale, 4.5 mm shot holes', 'ISSF-Scheibe maßstabsgetreu, Treffer 4,5 mm', 'Blanco ISSF a escala, impactos de 4,5 mm', 'Bersaglio ISSF in scala, colpi da 4,5 mm', 'Alvo ISSF à escala, impactos de 4,5 mm'],
['Le réglage déplace tous les impacts de la même quantité : il recentre le groupement, il ne le resserre pas.', 'The adjustment moves every shot by the same amount: it re-centres the group, it does not tighten it.', 'Die Einstellung verschiebt alle Treffer um denselben Betrag: Sie zentriert die Gruppe, macht sie aber nicht enger.', 'El ajuste desplaza todos los impactos lo mismo: recentra la agrupación, no la cierra.', 'La regolazione sposta tutti i colpi della stessa quantità: ricentra la rosata, non la stringe.', 'O ajuste desloca todos os impactos da mesma quantidade: recentra o agrupamento, não o aperta.'],
['Les impacts', 'The shots', 'Die Treffer', 'Los impactos', 'I colpi', 'Os impactos'],
['Ne réglez que sur un groupement d’au moins 5 coups bien lâchés : un coup isolé ne dit rien.', 'Only adjust on a group of at least 5 well-released shots: a single shot tells you nothing.', 'Stelle nur nach einer Gruppe von mindestens 5 sauber abgegebenen Schüssen ein: Ein einzelner Schuss sagt nichts.', 'Ajuste solo sobre una agrupación de al menos 5 disparos bien salidos: un disparo aislado no dice nada.', 'Regola solo su una rosata di almeno 5 colpi ben sganciati: un colpo isolato non dice nulla.', 'Ajuste apenas sobre um agrupamento de pelo menos 5 tiros bem saídos: um tiro isolado não diz nada.'],
['Placez au moins un impact.', 'Place at least one shot.', 'Setze mindestens einen Treffer.', 'Coloque al menos un impacto.', 'Posiziona almeno un colpo.', 'Coloque pelo menos um impacto.'],
['coups', 'shots', 'Schüsse', 'disparos', 'colpi', 'tiros'],
['dont {0} mouches', 'including {0} inner tens', 'davon {0} Innenzehner', 'de ellos {0} moscas', 'di cui {0} mouche', 'dos quais {0} moscas'],
['dont {0} mouche', 'including {0} inner ten', 'davon {0} Innenzehner', 'de ellos {0} mosca', 'di cui {0} mouche', 'dos quais {0} mosca'],
['{0} clics = {1} mm', '{0} clicks = {1} mm', '{0} Klicks = {1} mm', '{0} clics = {1} mm', '{0} clic = {1} mm', '{0} cliques = {1} mm'],
  ];
  const D = {}; TR.forEach(r => { D[r[0]] = r; });
  const T = function (fr) { const a = arguments, r = D[fr]; const s = (LI && r && r[LI]) || fr; return s.replace(/\{(\d)\}/g, (_, k) => a[+k + 1] == null ? '' : a[+k + 1]); };
  const NUM = (v, d) => v.toLocaleString(LANG === 'en' ? 'en-GB' : LANG, { minimumFractionDigits: d, maximumFractionDigits: d });

  // Cibles ISSF (mm) : rayon du 10, largeur d'une zone, 1re zone noire, rayon du 10 intérieur, calibre
  const TG = { p10: { r10: 5.75, pas: 8, noir: 7, x: 2.5, cal: 4.5 }, c10: { r10: 0.25, pas: 2.5, noir: 4, x: 0, cal: 4.5 } };
  const ring = (t, k) => t.r10 + (10 - k) * t.pas;
  const DEF = { p10: { ox: 14, oy: -10, sd: 7, n: 10 }, c10: { ox: 3.5, oy: 2.5, sd: 1.1, n: 10 } };
  const SK = 'mts-reglage-clics';
  let S = { disc: 'p10', mm: 1.2, mode: 'sim', ox: 14, oy: -10, sd: 7, n: 10, seed: 1, mine: { p10: [], c10: [] }, cx: 0, cy: 0, view: 'all' };
  try { Object.assign(S, JSON.parse(localStorage.getItem(SK) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(SK, JSON.stringify(S)); } catch (e) {} };

  // tirage pseudo-aléatoire reproductible (même groupement tant qu'on ne demande pas un nouveau tir)
  function rnd(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function simShots() {
    const r = rnd(S.seed * 7919 + 13), g = () => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r()), out = [];
    for (let i = 0; i < S.n; i++) out.push({ x: S.ox + g() * S.sd, y: S.oy + g() * S.sd });
    return out;
  }
  let lastInfo = '';
  function sessionShots() {
    let A = null; try { A = JSON.parse(localStorage.getItem('mts-analyse-match') || 'null'); } catch (e) {}
    const v = A && A.sqv; if (!v || !Array.isArray(v.shots)) return null;
    const m = v.shots.filter(p => !p.e && isFinite(p.x) && isFinite(p.y));
    if (!m.length) return null;
    if (v.disc === 'c10' || v.disc === 'p10') S.disc = v.disc;
    let d = ''; try { d = new Date(v.start || A.at).toLocaleDateString(LANG, { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
    lastInfo = T('{0} coups de la séance du {1}.', m.length, d);
    return m.map(p => ({ x: p.x, y: -p.y })); // SQ : y vers le bas ; ici : y vers le haut
  }
  function shots() {
    if (S.mode === 'mine') return S.mine[S.disc] || [];
    if (S.mode === 'sq') return sessionShots() || [];
    return simShots();
  }
  const val = (t, p) => { const d = Math.hypot(p.x, p.y), v = 10 + (t.r10 - (d - t.cal / 2)) / t.pas; return v < 1 ? 0 : Math.min(10.9, Math.floor(v * 10 + 1e-9) / 10); };
  function stats(t, sh) {
    if (!sh.length) return null;
    const mx = sh.reduce((a, p) => a + p.x, 0) / sh.length, my = sh.reduce((a, p) => a + p.y, 0) / sh.length;
    let tot = 0, dec = 0, x10 = 0;
    sh.forEach(p => { const v = val(t, p); dec += v; tot += Math.floor(v); if (t.x && Math.hypot(p.x, p.y) - t.cal / 2 <= t.x) x10++; });
    return { mx, my, tot, dec: Math.round(dec * 10) / 10, x10, n: sh.length };
  }
  const dirTxt = (x, y) => {
    const h = Math.abs(x) >= 0.05 ? T(x > 0 ? '{0} mm à droite' : '{0} mm à gauche', NUM(Math.abs(x), 1)) : '';
    const v = Math.abs(y) >= 0.05 ? T(y > 0 ? '{0} mm en haut' : '{0} mm en bas', NUM(Math.abs(y), 1)) : '';
    return [h, v].filter(Boolean).join(', ') || T('au centre');
  };
  const clk = (n, a1, an) => n === 1 ? T(a1) : T(an, n);

  /* ---------- Cible SVG à l'échelle ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  function targetSVG(t, before, after, mb, ma) {
    const R = ring(t, 1) + 2, vr = S.view === 'black' ? ring(t, t.noir) + t.pas * 0.6 : R;
    let s = `<svg xmlns="${NS}" viewBox="${-vr} ${-vr} ${2 * vr} ${2 * vr}" class="rc-tg" role="img" aria-label="${T('Cible ISSF à l’échelle, impacts de 4,5 mm')}">`;
    s += `<rect x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}" fill="#f4f1e8"/>`;
    for (let k = 1; k <= 10; k++) {
      const r = ring(t, k), black = k >= t.noir;
      s += `<circle r="${r}" fill="${black ? '#16202a' : '#f4f1e8'}" stroke="${black ? '#f4f1e8' : '#16202a'}" stroke-width="${t.pas * 0.025}"/>`;
    }
    if (t.x) s += `<circle r="${t.x}" fill="none" stroke="#f4f1e8" stroke-width="${t.pas * 0.025}"/>`;
    if (t === TG.c10) s += `<circle r="${t.r10}" fill="#f4f1e8"/>`;
    const fs = t.pas * 0.42;
    for (let k = 1; k <= 8; k++) {
      {
        const r = (ring(t, k) + ring(t, k + 1)) / 2, col = k >= t.noir ? '#f4f1e8' : '#16202a';
        if (k + 1 > 9) continue;
        [[0, -r], [0, r], [-r, 0], [r, 0]].forEach(([x, y]) => { s += `<text x="${x}" y="${y}" font-size="${fs}" fill="${col}" text-anchor="middle" dominant-baseline="central" font-family="Inter,sans-serif">${k}</text>`; });
      }
    }
    const hole = (p, cls) => `<circle class="${cls}" cx="${p.x}" cy="${-p.y}" r="${t.cal / 2}"/>`;
    before.forEach(p => { s += hole(p, 'rc-b'); });
    after.forEach(p => { s += hole(p, 'rc-a'); });
    const cross = (m, cls) => { const L = t.cal * 0.9; return `<g class="${cls}"><line x1="${m.mx - L}" y1="${-m.my}" x2="${m.mx + L}" y2="${-m.my}"/><line x1="${m.mx}" y1="${-m.my - L}" x2="${m.mx}" y2="${-m.my + L}"/></g>`; };
    if (mb) s += cross(mb, 'rc-mb');
    if (ma) s += cross(ma, 'rc-ma');
    return s + '</svg>';
  }

  /* ---------- Interface ---------- */
  const st = document.createElement('style');
  st.textContent = `#rc{--rc:#12938a;font-variant-numeric:tabular-nums}#rc .rc-card{background:#fff;border:1px solid var(--line,#dde2e8);border-radius:14px;padding:1rem 1.1rem;margin-top:1rem}
#rc .rc-grid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:1rem;align-items:start}@media(max-width:800px){#rc .rc-grid{grid-template-columns:minmax(0,1fr)}}
#rc .rc-tg{width:100%;max-width:520px;aspect-ratio:1;display:block;margin:auto;border-radius:12px;touch-action:manipulation}
#rc .rc-b{fill:rgba(160,170,180,.35);stroke:#8a96a3;stroke-width:.25;stroke-dasharray:.6 .5}#rc .rc-a{fill:#e4572e;stroke:#fff;stroke-width:.3}
#rc .rc-mb line{stroke:#8a96a3;stroke-width:.45}#rc .rc-ma line{stroke:#2fd3b8;stroke-width:.6}
#rc .rc-f{display:flex;flex-wrap:wrap;gap:.5rem 1rem;align-items:center;margin:.3rem 0}
#rc label{font-size:.85rem;color:#5b6876;display:flex;gap:.4rem;align-items:center}
#rc select,#rc input[type=number]{font:inherit;font-size:.95rem;padding:.3rem .45rem;border:1px solid var(--line,#dde2e8);border-radius:8px;background:#fff;color:#16202a}#rc input[type=number]{width:5.2em}
#rc .seg{display:inline-flex;flex-wrap:wrap;border:1px solid #dde2e8;border-radius:10px;overflow:hidden}#rc .seg button{font:inherit;font-size:.85rem;background:#fff;color:#16202a;border:0;padding:.4rem .7rem;cursor:pointer}#rc .seg button[aria-pressed="true"]{background:var(--rc);color:#fff}
#rc .rc-sl{display:grid;grid-template-columns:auto 1fr auto;gap:.3rem .6rem;align-items:center;font-size:.85rem;color:#5b6876;margin:.5rem 0}#rc .rc-sl input{width:100%}#rc .rc-sl output{min-width:4.2em;text-align:right;color:#16202a}
#rc .rc-b2{font:inherit;font-weight:600;padding:.45rem .9rem;border:1px solid var(--rc);border-radius:99px;background:#fff;color:var(--rc);cursor:pointer}#rc .rc-b2.p{background:var(--rc);color:#fff}
#rc .rc-pad{display:grid;grid-template-columns:repeat(3,auto);gap:.35rem;justify-content:center;margin:.6rem 0}#rc .rc-pad button{font:inherit;font-size:.82rem;font-weight:600;width:5.6rem;height:3rem;border-radius:12px;border:1px solid var(--rc);background:#fff;color:var(--rc);cursor:pointer;line-height:1.1}#rc .rc-pad button:active{background:var(--rc);color:#fff}#rc .rc-pad .c{border:0;background:none;color:#16202a;cursor:default;font-weight:400;font-size:.78rem}
#rc table{border-collapse:collapse;width:100%;font-size:.9rem}#rc td,#rc th{padding:.35rem .4rem;border-bottom:1px solid #e6eaef;text-align:left}#rc th{font-size:.7rem;color:#5b6876;text-transform:uppercase;letter-spacing:.04em}
#rc .rc-big{font-family:"Barlow Condensed",sans-serif;font-size:1.35rem;font-weight:600;color:#16202a;margin:.2rem 0}#rc .rc-n{font-size:.85rem;color:#5b6876;margin:.5rem 0 0}#rc .rc-leg{display:flex;flex-wrap:wrap;gap:.8rem;font-size:.78rem;color:#5b6876;justify-content:center;margin-top:.4rem}#rc .rc-leg i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:4px;vertical-align:-1px}`;
  document.head.appendChild(st);

  function render() {
    const sh = shots(), t = TG[S.disc], cs = S.mm || 1.2;
    const after = sh.map(p => ({ x: p.x + S.cx * cs, y: p.y + S.cy * cs }));
    const sb = stats(t, sh), sa = stats(t, after);
    const sig = n => (n > 0 ? '+' : '') + n;
    const need = sa ? { h: -Math.round(sa.mx / cs), v: -Math.round(sa.my / cs) } : { h: 0, v: 0 };
    const sl = (k, lab, min, max, step, unit) => `<label for="rc-${k}">${T(lab)}</label><input type="range" id="rc-${k}" min="${min}" max="${max}" step="${step}" value="${S[k]}"><output>${k === 'n' ? S[k] : NUM(+S[k], 1) + ' ' + unit}</output>`;
    const corr = sa ? [
      need.h === 0 ? T('Dérive : rien à toucher') : need.h < 0 ? clk(-need.h, '1 clic vers la gauche', '{0} clics vers la gauche') : clk(need.h, '1 clic vers la droite', '{0} clics vers la droite'),
      need.v === 0 ? T('Hausse : rien à toucher') : need.v < 0 ? clk(-need.v, '1 clic vers le bas', '{0} clics vers le bas') : clk(need.v, '1 clic vers le haut', '{0} clics vers le haut')] : [];
    const applied = (S.cx || S.cy) ? [S.cx ? T(S.cx < 0 ? '{0} G' : '{0} D', Math.abs(S.cx)) : '', S.cy ? T(S.cy > 0 ? '{0} H' : '{0} B', Math.abs(S.cy)) : ''].filter(Boolean).join(' · ') + ` <small>(${T('{0} clics = {1} mm', Math.abs(S.cx) + Math.abs(S.cy), NUM((Math.abs(S.cx) + Math.abs(S.cy)) * cs, 1))})</small>` : T('aucun');
    const sc = s => s ? `${s.tot} <small>(${NUM(s.dec, 1)})</small>${t.x ? ` <small>· ${T(s.x10 > 1 ? 'dont {0} mouches' : 'dont {0} mouche', s.x10)}</small>` : ''}` : '–';
    const dist = s => s ? `${dirTxt(s.mx, s.my)} <small>(${NUM(Math.hypot(s.mx, s.my), 1)} mm)</small>` : '–';
    const moved = S.cx || S.cy;

    box.innerHTML = `<div class="rc-card"><div class="rc-f"><label>${T('Épreuve')} <select id="rc-disc"><option value="p10"${S.disc === 'p10' ? ' selected' : ''}>${T('Pistolet 10 m')}</option><option value="c10"${S.disc === 'c10' ? ' selected' : ''}>${T('Carabine 10 m')}</option></select></label>
<label>${T('Valeur d’un clic')} <input type="number" id="rc-mm" min="0.1" max="10" step="0.1" value="${cs}"> ${T('mm à 10 m')}</label></div></div>
<div class="rc-grid"><div class="rc-card"><div class="rc-f"><span class="seg" role="group" aria-label="${T('Affichage')}"><button type="button" data-view="all" aria-pressed="${S.view === 'all'}">${T('Cible entière')}</button><button type="button" data-view="black" aria-pressed="${S.view === 'black'}">${T('Zone noire')}</button></span></div>
<div id="rc-tgw">${targetSVG(t, moved ? sh : [], after, moved ? sb : null, sa)}</div>
<div class="rc-leg">${moved ? `<span><i style="background:rgba(160,170,180,.45);border:1px dashed #8a96a3"></i>${T('impacts avant réglage')}</span>` : ''}<span><i style="background:#e4572e"></i>${T(moved ? 'impacts après réglage' : 'Les impacts')}</span><span><i style="background:#2fd3b8;border-radius:0;height:3px;vertical-align:3px"></i>${T('point moyen')}</span></div></div>
<div><div class="rc-card"><h3 style="margin:0 0 .4rem">${T('Les impacts')}</h3><div class="seg" role="group"><button type="button" data-mode="sim" aria-pressed="${S.mode === 'sim'}">${T('Groupement simulé')}</button><button type="button" data-mode="mine" aria-pressed="${S.mode === 'mine'}">${T('Mes impacts (touchez la cible)')}</button><button type="button" data-mode="sq" aria-pressed="${S.mode === 'sq'}">${T('Ma dernière séance SQ')}</button></div>
${S.mode === 'sim' ? `<div class="rc-sl">${sl('ox', 'Décalage horizontal', S.disc === 'p10' ? -40 : -12, S.disc === 'p10' ? 40 : 12, S.disc === 'p10' ? 0.5 : 0.1, 'mm')}${sl('oy', 'Décalage vertical', S.disc === 'p10' ? -40 : -12, S.disc === 'p10' ? 40 : 12, S.disc === 'p10' ? 0.5 : 0.1, 'mm')}${sl('sd', 'Dispersion', S.disc === 'p10' ? 1 : 0.2, S.disc === 'p10' ? 20 : 5, S.disc === 'p10' ? 0.5 : 0.1, 'mm')}${sl('n', 'Nombre de coups', 1, 60, 1, '')}</div><button type="button" class="rc-b2" id="rc-new">${T('Nouveau tir')}</button>` : ''}
${S.mode === 'mine' ? `<p class="rc-n">${T('Touchez la cible pour placer vos impacts, là où ils sont sur votre carton.')}</p><div class="rc-f"><button type="button" class="rc-b2" id="rc-undo">${T('Retirer le dernier')}</button><button type="button" class="rc-b2" id="rc-clear">${T('Effacer les impacts')}</button></div>` : ''}
${S.mode === 'sq' ? `<p class="rc-n">${sh.length ? lastInfo : T('Aucune séance SQ sur cet appareil : ouvrez d’abord <a href="analyser-seance.html">Analyser ma séance SQ</a>.')}</p>` : ''}</div>
<div class="rc-card"><h3 style="margin:0 0 .4rem">${T('Le réglage')}</h3>${sa ? `<p style="margin:.1rem 0 0;font-size:.85rem;color:#5b6876">${T('Correction conseillée')}</p><p class="rc-big">${corr.join('<br>')}</p>
<div class="rc-pad"><span></span><button type="button" data-c="0,1">▲<br>${T('Haut')}</button><span></span><button type="button" data-c="-1,0">◀ ${T('Gauche')}</button><span class="c">${T('Clics donnés')}<br><b>${applied}</b></span><button type="button" data-c="1,0">${T('Droite')} ▶</button><span></span><button type="button" data-c="0,-1">${T('Bas')}<br>▼</button><span></span></div>
<div class="rc-f" style="justify-content:center"><button type="button" class="rc-b2 p" id="rc-apply"${need.h || need.v ? '' : ' disabled'}>${T('Appliquer la correction')}</button><button type="button" class="rc-b2" id="rc-zero"${moved ? '' : ' disabled'}>${T('Remettre à zéro')}</button></div>
<table><tr><th></th><th>${T('Avant')}</th><th>${T('Après réglage')}</th></tr><tr><td>${T('Point moyen')}</td><td>${dist(sb)}</td><td><b>${dist(sa)}</b></td></tr><tr><td>${T('Score')} <small>(${sb.n} ${T('coups')})</small></td><td>${sc(sb)}</td><td><b>${sc(sa)}</b></td></tr></table>` : `<p class="rc-n">${T('Placez au moins un impact.')}</p>`}
<p class="rc-n">${T('Le réglage déplace tous les impacts de la même quantité : il recentre le groupement, il ne le resserre pas.')} ${T('Ne réglez que sur un groupement d’au moins 5 coups bien lâchés : un coup isolé ne dit rien.')}</p></div></div></div>`;
    void sig;
    bind(t);
  }

  function bind(t) {
    const q = s => box.querySelector(s);
    q('#rc-disc').onchange = e => { S.disc = e.target.value; Object.assign(S, DEF[S.disc]); S.cx = S.cy = 0; save(); render(); };
    q('#rc-mm').onchange = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (v > 0) S.mm = v; save(); render(); };
    box.querySelectorAll('[data-view]').forEach(b => { b.onclick = () => { S.view = b.dataset.view; save(); render(); }; });
    box.querySelectorAll('[data-mode]').forEach(b => { b.onclick = () => { S.mode = b.dataset.mode; S.cx = S.cy = 0; save(); render(); }; });
    box.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { const [x, y] = b.dataset.c.split(',').map(Number); S.cx += x; S.cy += y; save(); render(); }; });
    ['ox', 'oy', 'sd', 'n'].forEach(k => { const el = q('#rc-' + k); if (!el) return;
      el.oninput = () => { S[k] = +el.value; el.nextElementSibling.textContent = k === 'n' ? el.value : NUM(+el.value, 1) + ' mm'; };
      el.onchange = () => { S.cx = S.cy = 0; save(); render(); }; });
    const nw = q('#rc-new'); if (nw) nw.onclick = () => { S.seed = (S.seed % 100000) + 1; S.cx = S.cy = 0; save(); render(); };
    const un = q('#rc-undo'); if (un) un.onclick = () => { S.mine[S.disc].pop(); S.cx = S.cy = 0; save(); render(); };
    const cl = q('#rc-clear'); if (cl) cl.onclick = () => { S.mine[S.disc] = []; S.cx = S.cy = 0; save(); render(); };
    const ap = q('#rc-apply'); if (ap) ap.onclick = () => { const cs = S.mm || 1.2, sh = shots(); if (!sh.length) return;
      const mx = sh.reduce((a, p) => a + p.x, 0) / sh.length, my = sh.reduce((a, p) => a + p.y, 0) / sh.length;
      S.cx = -Math.round(mx / cs); S.cy = -Math.round(my / cs); save(); render(); };
    const zr = q('#rc-zero'); if (zr) zr.onclick = () => { S.cx = S.cy = 0; save(); render(); };
    const svg = q('#rc-tgw svg');
    if (svg && S.mode === 'mine') {
      svg.style.cursor = 'crosshair';
      svg.addEventListener('click', e => {
        const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
        const m = p.matrixTransform(svg.getScreenCTM().inverse());
        const cs = S.mm || 1.2; // l'impact posé correspond au carton avant réglage
        S.mine[S.disc] = S.mine[S.disc] || []; S.mine[S.disc].push({ x: Math.round((m.x - S.cx * cs) * 10) / 10, y: Math.round((-m.y - S.cy * cs) * 10) / 10 });
        save(); render();
      });
    }
  }
  if (!S.mine || typeof S.mine !== 'object') S.mine = { p10: [], c10: [] };
  if (!TG[S.disc]) S.disc = 'p10';
  if (S.mode === 'sq' && !sessionShots()) S.mode = 'sim';
  render();
})();

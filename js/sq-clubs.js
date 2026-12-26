/* MonTirSportif – Groupe SQ Air, page « Mon compte » : choix de la ligue puis du club FFTir
   (par son numéro, son code postal ou en cherchant dans le nom ou la ville). La liste des clubs n'est chargée qu'à l'ouverture du formulaire.
   La valeur enregistrée reste celle du champ « Club » : un club hors FFTir peut toujours être saisi librement. */
(function () {
  var LANG = (document.documentElement.lang || 'fr').slice(0, 2);
  var T = {
    fr: { chg: 'Changer de ligue', pick: 'Ou touchez le logo de votre ligue :', lig: 'Ligue FFTir', none: '— Choisir votre ligue —', out: 'Hors FFTir / autre pays', ph: 'N° du club, nom, ville ou code postal', help: 'Tapez le numéro du club (7 chiffres), son code postal, ou une partie de son nom ou de sa ville.', no: 'Aucun club trouvé : vous pouvez écrire le nom de votre club librement.', n: ' clubs', more: 'Précisez la recherche pour voir les autres clubs.', all: 'Tous les clubs de la ligue', num: 'n°' },
    en: { chg: 'Change league', pick: 'Or tap your league logo:', lig: 'FFTir league', none: '— Choose your league —', out: 'Outside FFTir / other country', ph: 'Club number, name, town or postcode', help: 'Type the club number (7 digits), its postcode, or part of its name or town.', no: 'No club found: you can type your club name freely.', n: ' clubs', more: 'Refine your search to see the other clubs.', all: 'All clubs in the league', num: 'no.' },
    de: { chg: 'Liga ändern', pick: 'Oder tippe auf das Logo deiner Liga:', lig: 'FFTir-Liga', none: '— Liga wählen —', out: 'Außerhalb der FFTir / anderes Land', ph: 'Vereinsnummer, Name, Ort oder PLZ', help: 'Gib die Vereinsnummer (7 Ziffern), die Postleitzahl oder einen Teil des Namens oder Orts ein.', no: 'Kein Verein gefunden: Du kannst den Namen frei eingeben.', n: ' Vereine', more: 'Suche verfeinern, um weitere Vereine zu sehen.', all: 'Alle Vereine der Liga', num: 'Nr.' },
    es: { chg: 'Cambiar de liga', pick: 'O toque el logotipo de su liga:', lig: 'Liga FFTir', none: '— Elija su liga —', out: 'Fuera de la FFTir / otro país', ph: 'N.º del club, nombre, ciudad o código postal', help: 'Escriba el número del club (7 cifras), su código postal o parte de su nombre o ciudad.', no: 'Ningún club encontrado: puede escribir el nombre libremente.', n: ' clubes', more: 'Precise la búsqueda para ver los demás clubes.', all: 'Todos los clubes de la liga', num: 'n.º' },
    it: { chg: 'Cambia lega', pick: 'Oppure tocca il logo della tua lega:', lig: 'Lega FFTir', none: '— Scegli la tua lega —', out: 'Fuori FFTir / altro paese', ph: 'N. del club, nome, città o CAP', help: 'Digita il numero del club (7 cifre), il codice postale o parte del nome o della città.', no: 'Nessun club trovato: puoi scrivere liberamente il nome.', n: ' club', more: 'Affina la ricerca per vedere gli altri club.', all: 'Tutti i club della lega', num: 'n.' },
    pt: { chg: 'Mudar de liga', pick: 'Ou toque no logótipo da sua liga:', lig: 'Liga FFTir', none: '— Escolha a sua liga —', out: 'Fora da FFTir / outro país', ph: 'N.º do clube, nome, cidade ou código postal', help: 'Escreva o número do clube (7 algarismos), o código postal ou parte do nome ou da cidade.', no: 'Nenhum clube encontrado: pode escrever o nome livremente.', n: ' clubes', more: 'Refine a pesquisa para ver os outros clubes.', all: 'Todos os clubes da liga', num: 'n.º' }
  }[LANG] || null;
  if (!T) T = { chg: 'Changer de ligue', pick: '', lig: 'Ligue FFTir', none: '—', out: 'Hors FFTir', ph: 'N° du club, nom, ville ou code postal', help: '', no: '', n: ' clubs', more: '', all: '', num: 'n°' };
  var LIG = [['01', 'Alsace'], ['02', 'Aquitaine'], ['03', 'Auvergne'], ['04', 'Bourgogne'], ['06', 'Bretagne'], ['07', 'Centre-Val de Loire'], ['08', 'Champagne'], ['26', 'Corse'], ['09', "Côte d'Azur"], ['20', 'Dauphiné-Savoie'], ['23', 'Franche-Comté'], ['21', 'Guadeloupe'], ['25', 'Guyane'], ['10', 'Île-de-France'], ['28', 'La Réunion'], ['11', 'Languedoc-Roussillon'], ['27', 'Limousin'], ['12', 'Lorraine'], ['13', 'Lyonnais'], ['24', 'Martinique'], ['19', 'Midi-Pyrénées'], ['15', 'Nord/Pas-de-Calais'], ['14', 'Normandie'], ['22', 'Nouvelle-Calédonie'], ['05', 'Pays de la Loire'], ['16', 'Picardie'], ['17', 'Poitou-Charentes'], ['18', 'Provence']];
  var MAX = 40, loading = null;
  var base = (function () { var s = document.querySelector('script[src*="sq-clubs.js"]'); return s ? s.src.replace(/sq-clubs\.js.*$/, '') : 'js/'; })();

  /* liste commune à tous les sites : table « clubs » de la base Matchs en Provence (lecture publique, numéro, nom, ville et code postal).
     L'API rend 1000 lignes au plus : lecture par tranches. */
  var CLUBS = 'https://jxubyokjdhvrdthnpaze.supabase.co/rest/v1/clubs?select=numero_fftir,nom,ville,code_postal&order=numero_fftir&limit=1000&offset=';
  var CLE = 'sb_publishable_K7MWp9iGclMyA-8Yn6VYOg_p5vDq3f7';
  function load() {
    if (loading) return loading;
    function suite(l) {
      return fetch(CLUBS + l.length, { headers: { apikey: CLE } }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
        l = l.concat(d.map(function (c) { return [c.numero_fftir, c.nom, c.ville || '', c.code_postal || '']; }));
        return d.length === 1000 ? suite(l) : l;
      });
    }
    loading = suite([]);
    loading.catch(function () { loading = null; });  /* réseau absent : nouvel essai à la prochaine saisie */
    return loading;
  }
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function css() {
    if (document.getElementById('sqc-css')) return;
    var st = document.createElement('style'); st.id = 'sqc-css';
    st.textContent = '.sqc-wrap{position:relative}.sqc-help{font-weight:400;font-size:.78rem;color:var(--mut)}' +
      '.sqc-list{position:absolute;left:0;right:0;top:100%;z-index:20;margin:.25rem 0 0;padding:.3rem;list-style:none;max-height:18rem;overflow:auto;background:var(--card,#fff);border:1px solid var(--line);border-radius:10px;box-shadow:0 6px 20px rgba(27,36,48,.14)}' +
      '.sqc-list[hidden]{display:none}.sqc-list li{padding:.45rem .6rem;border-radius:8px;cursor:pointer;font-weight:400;color:var(--txt);font-size:.92rem;line-height:1.3}' +
      '.sqc-list li small{display:block;color:var(--mut);font-size:.78rem}.sqc-list li[aria-selected="true"],.sqc-list li:hover{background:color-mix(in srgb,var(--acc,#e0601f) 12%,var(--card,#fff))}' +
      '.sqc-club{grid-column:1/-1}.sqc-club[hidden]{display:none}.sqc-club input{width:100%;box-sizing:border-box;font-size:1.05rem!important;padding:.75rem .9rem!important}.sqc-lig{grid-column:1/-1}.sqc-lig[hidden]{display:none}.sqc-pick{margin:0 0 .4rem;font-size:.85rem;font-weight:600;color:var(--mut)}' +
      '.sqc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:.45rem}.sqc-grid button{font:inherit;display:flex;flex-direction:column;align-items:center;gap:.25rem;padding:.45rem .3rem;border:1px solid var(--line);border-radius:10px;background:var(--card,#fff);color:var(--txt);cursor:pointer;font-size:.72rem;line-height:1.15;text-align:center}' +
      '.sqc-grid button:hover,.sqc-grid button:focus-visible{border-color:var(--acc,#e0601f)}.sqc-grid img{width:58px;height:58px;object-fit:contain}' +
      '.sqc-cur{display:flex;align-items:center;gap:.8rem;padding:.55rem .7rem;border:1px solid var(--line);border-radius:12px;background:color-mix(in srgb,var(--acc,#e0601f) 6%,var(--card,#fff))}.sqc-cur img{width:64px;height:64px;object-fit:contain;flex:none}.sqc-cur b{flex:1;font-size:1rem;color:var(--txt)}' +
      '.sqc-cur button{font:inherit;font-size:.85rem;border:1px solid var(--line);border-radius:99px;padding:.35rem .8rem;background:var(--card,#fff);color:var(--txt);cursor:pointer}' +
      '.sqc-list li.sqc-info{cursor:default;color:var(--mut);font-size:.8rem;background:none!important}.sqc-list mark{background:color-mix(in srgb,var(--acc,#e0601f) 25%,transparent);color:inherit;border-radius:3px}';
    document.head.appendChild(st);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function label(c) { return c[1] + (c[2] ? ' – ' + c[2] : '') + ' (' + T.num + ' ' + c[0] + ')'; }
  function numOf(v) { var m = (v || '').match(/\b(\d{7})\b/); return m ? m[1] : ''; }

  function enhance(inp) {
    if (inp.dataset.sqc) return; inp.dataset.sqc = '1'; css();
    var lab = inp.closest('label') || inp.parentNode;
    lab.classList.add('sqc-club');
    var ll = document.createElement('label');
    ll.innerHTML = esc(T.lig) + '<select id="f-ligue"><option value="">' + esc(T.none) + '</option>' + LIG.map(function (l) { return '<option value="' + l[0] + '">' + esc(l[1]) + '</option>'; }).join('') + '<option value="x">' + esc(T.out) + '</option></select>';
    lab.parentNode.insertBefore(ll, lab);
    var sel = ll.querySelector('select');
    var imgBase = base.replace(/js\/$/, 'img/ligues/');
    var lp = document.createElement('div'); lp.className = 'sqc-lig'; lab.parentNode.insertBefore(lp, lab);
    var gridOpen = false;
    function ligName(c) { for (var i = 0; i < LIG.length; i++) if (LIG[i][0] === c) return LIG[i][1]; return ''; }
    function drawLig() {
      var v = sel.value;
      if (v === 'x') { lp.hidden = true; lp.innerHTML = ''; return; }
      lp.hidden = false;
      if (v && !gridOpen) {
        lp.innerHTML = '<div class="sqc-cur"><img src="' + imgBase + v + '.webp" alt="" width="64" height="64"><b>' + esc(ligName(v)) + '</b><button type="button" class="sqc-chg">' + esc(T.chg) + '</button></div>';
        lp.querySelector('.sqc-chg').addEventListener('click', function () { gridOpen = true; drawLig(); var f = lp.querySelector('button[data-l="' + v + '"]'); if (f) f.focus(); });
        return;
      }
      lp.innerHTML = '<p class="sqc-pick">' + esc(T.pick) + '</p><div class="sqc-grid">' + LIG.map(function (l) { return '<button type="button" data-l="' + l[0] + '"' + (l[0] === v ? ' aria-pressed="true"' : '') + '><img src="' + imgBase + l[0] + '.webp" alt="" width="58" height="58" loading="lazy">' + esc(l[1]) + '</button>'; }).join('') + '</div>';
      Array.prototype.forEach.call(lp.querySelectorAll('.sqc-grid button'), function (b) { b.addEventListener('click', function () { sel.value = b.getAttribute('data-l'); gridOpen = false; sel.dispatchEvent(new Event('change', { bubbles: true })); }); });
    }
    var wrap = document.createElement('div'); wrap.className = 'sqc-wrap';
    inp.parentNode.insertBefore(wrap, inp); wrap.appendChild(inp);
    var ul = document.createElement('ul'); ul.className = 'sqc-list'; ul.id = 'sqc-list'; ul.setAttribute('role', 'listbox'); ul.hidden = true; wrap.appendChild(ul);
    var help = document.createElement('span'); help.className = 'sqc-help'; help.id = 'sqc-help'; help.textContent = T.help; lab.appendChild(help);
    inp.setAttribute('role', 'combobox'); inp.setAttribute('aria-autocomplete', 'list'); inp.setAttribute('aria-controls', 'sqc-list'); inp.setAttribute('aria-expanded', 'false'); inp.setAttribute('aria-describedby', 'sqc-help'); inp.setAttribute('autocomplete', 'off'); inp.placeholder = T.ph;
    var clubs = [], idx = [], items = [], act = -1;
    var n0 = numOf(inp.value); if (n0) sel.value = n0.slice(0, 2);
    drawLig();
    function remplir() { return load().then(function (d) { clubs = d; idx = d.map(function (c) { return norm(c[0] + ' ' + c[1] + ' ' + c[2] + ' ' + (c[3] || '')); }); }); }
    remplir().catch(function () {});
    function close() { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); act = -1; }
    function pick(c) { inp.value = label(c); sel.value = c[0].slice(0, 2); gridOpen = false; drawLig(); close(); inp.dispatchEvent(new Event('change', { bubbles: true })); }
    function hl(txt, words) { var h = esc(txt); words.forEach(function (w) { if (w.length < 2) return; var re = new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'); h = h.replace(re, '<mark>$1</mark>'); }); return h; }
    function show(force) {
      if (!clubs.length) { remplir().then(function () { if (clubs.length && document.activeElement === inp) show(force); }).catch(function () {}); return; }
      var lg = sel.value; if (lg === 'x') { close(); return; }
      var q = norm(inp.value), words = q ? q.split(' ') : [];
      if (!words.length && !(force && lg)) { close(); return; }
      if (words.length && numOf(inp.value) && inp.value.indexOf('(') > 0) { close(); return; }
      var res = [];
      for (var i = 0; i < clubs.length; i++) {
        if (lg && clubs[i][0].slice(0, 2) !== lg) continue;
        var ok = true; for (var j = 0; j < words.length; j++) { var w = words[j]; if ((' ' + idx[i]).indexOf(' ' + w) < 0 && (/^\d+$/.test(w) || idx[i].indexOf(w) < 0)) { ok = false; break; } }
        if (ok) res.push(clubs[i]);
      }
      if (/^\d{7}$/.test(q)) { var ex = res.filter(function (c) { return c[0] === q; }); if (ex.length) res = ex; }
      items = res.slice(0, MAX); act = -1;
      var raw = inp.value.trim().split(/\s+/);
      var h = '';
      if (!words.length) h += '<li class="sqc-info" role="presentation">' + esc(T.all) + ' · ' + res.length + esc(T.n) + '</li>';
      h += items.map(function (c, k) { return '<li role="option" id="sqc-o' + k + '" aria-selected="false" data-k="' + k + '">' + hl(c[1], raw) + '<small>' + hl(((c[3] ? c[3] + ' ' : '') + (c[2] || '—')) + ' · ' + T.num + ' ' + c[0], raw) + '</small></li>'; }).join('');
      if (!res.length) h += '<li class="sqc-info" role="presentation">' + esc(T.no) + '</li>';
      else if (res.length > MAX) h += '<li class="sqc-info" role="presentation">' + res.length + esc(T.n) + ' · ' + esc(T.more) + '</li>';
      ul.innerHTML = h; ul.hidden = false; ul.scrollTop = 0; inp.setAttribute('aria-expanded', 'true');
    }
    function move(d) {
      if (ul.hidden || !items.length) return;
      var o = ul.querySelector('[aria-selected="true"]'); if (o) o.setAttribute('aria-selected', 'false');
      act = (act + d + items.length) % items.length;
      var el = document.getElementById('sqc-o' + act); el.setAttribute('aria-selected', 'true'); el.scrollIntoView({ block: 'nearest' }); inp.setAttribute('aria-activedescendant', el.id);
    }
    inp.addEventListener('input', function () { show(false); });
    inp.addEventListener('focus', function () { show(true); });
    inp.addEventListener('click', function () { if (ul.hidden) show(true); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (ul.hidden) show(true); else move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter' && !ul.hidden && (act >= 0 || items.length === 1)) { e.preventDefault(); pick(items[act >= 0 ? act : 0]); }
      else if (e.key === 'Escape' && !ul.hidden) { e.preventDefault(); close(); }
    });
    inp.addEventListener('blur', function () { setTimeout(close, 150); });
    ul.addEventListener('mousedown', function (e) { e.preventDefault(); });
    ul.addEventListener('click', function (e) { var li = e.target.closest('li[data-k]'); if (li) pick(items[+li.dataset.k]); });
    sel.addEventListener('change', function () {
      gridOpen = false; drawLig();
      var n = numOf(inp.value);
      if (n && sel.value && n.slice(0, 2) !== sel.value) inp.value = '';
      if (sel.value === 'x') { close(); return; }
      inp.focus(); show(true);
    });
  }
  function scan() { var i = document.getElementById('f-club'); if (i) enhance(i); }
  function init() {
    scan();
    var root = document.getElementById('sqg-app') || document.body;
    new MutationObserver(scan).observe(root, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

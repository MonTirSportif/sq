/* Analyse du match : un graphisme propre aux résultats « par série » (violet), distinct des résultats globaux (couleur du site).
   - les titres marqués data-ps (Par série, Bilan des séries…) et ce qui les suit jusqu'au titre suivant sont regroupés dans un encadré .ps ;
   - les cartes entièrement consacrées aux séries reçoivent la classe .ps-card ;
   - le menu des statistiques regroupé (Le score · Les impacts · Le temps) reçoit sa mise en forme. */
(function () {
  var ICON = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect x='3' y='10' width='4.5' height='11' rx='1'/%3E%3Crect x='9.75' y='4' width='4.5' height='17' rx='1'/%3E%3Crect x='16.5' y='13' width='4.5' height='8' rx='1'/%3E%3C/svg%3E\")";
  var css = ''
    + '.ps{margin:1.2rem 0 .5rem;padding:0 1rem 1rem;border:2px solid #5b3fc4;border-radius:14px;background:#efeafd;overflow:hidden}'
    + '.ps>:is(h3,h4)[data-ps]{display:flex;align-items:center;gap:.5rem;margin:0 -1rem .9rem!important;padding:.6rem 1rem;background:#5b3fc4;color:#fff!important;font-size:1.1rem}'
    + '.ps>:is(h3,h4)[data-ps]::before,.ps-card .an-h::before{content:"";flex:none;width:1.15em;height:1.15em;background:currentColor;-webkit-mask:' + ICON + ' center/contain no-repeat;mask:' + ICON + ' center/contain no-repeat}'
    + '.ps thead th,.ps-card thead th{background:#5b3fc4!important;color:#fff!important}'
    + '.ps tbody tr:nth-child(even) td,.ps-card tbody tr:nth-child(even) td{background:#e4dcfb}'
    + '.ps tbody tr:nth-child(odd) td,.ps-card tbody tr:nth-child(odd) td{background:#fff}'
    + '.ps .tile,.ps-card .tile,.ps .ap-c,.ps-card .ap-c,.ps .ap-mini,.ps figure{background:#fff;border:1px solid #b9a9ef!important}'
    + '.ps-card{border:2px solid #5b3fc4!important;background:#efeafd!important;overflow:hidden}'
    + '.ps-card .an-h{display:flex;align-items:center;gap:.5rem;margin:-1rem -1.1rem .8rem!important;padding:.65rem 1.1rem;background:#5b3fc4;color:#fff!important}'
    + '.ps-card .an-n{color:#3a2a86}'
    + '.ps-card :is(h3,h4)[data-ps]{color:#4b33a6}'
    + '.sqa-ps{border:2px solid #5b3fc4!important;background:#efeafd!important}'
    + '.sqa-ps h3{color:#4b33a6}'
    + '.sqa-tabs-g{display:flex;align-items:flex-end;gap:2px;border-bottom:1px solid var(--line,#d5dbe3);overflow-x:auto;scrollbar-width:thin}'
    + '.sqa-tabs-g button{border:0;border-bottom:3px solid transparent;border-radius:0;background:none;color:var(--muted,#5a6676);padding:8px 12px;white-space:nowrap;min-height:44px;font:inherit;cursor:pointer}'
    + '.sqa-tabs-g button[aria-selected="true"]{color:var(--ink,#1b2430);border-bottom-color:#0e756e;font-weight:600}'
    + '.sqa-tabs-g button[hidden]{display:none}'
    + '.sqa-tabs-g .sqa-tg{display:flex;flex-direction:column;flex:0 0 auto}'
    + '.sqa-tabs-g .sqa-tg+.sqa-tg{border-left:1px solid var(--line,#d5dbe3);margin-left:6px;padding-left:6px}'
    + '.sqa-tabs-g .sqa-tg[hidden]{display:none}'
    + '.sqa-tabs-g .sqa-tgl{font-size:.72rem;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--muted,#5a6676);padding:4px 12px 0}'
    + '.sqa-tabs-g .sqa-tgb{display:flex;gap:2px}'
    + '.sqa-tabs [data-st="series"][aria-selected="true"]{border-bottom-color:#5b3fc4!important;color:#4b33a6!important}'
    + '@media print{.ps,.ps-card{background:none!important}.ps>:is(h3,h4)[data-ps],.ps-card .an-h{background:none;color:#4b33a6!important;border-bottom:2px solid #5b3fc4}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var CARDS = ['le-score-par-serie', 'les-series-sq', 'la-gestion-du-temps'];
  function isStop(el, lvl) {
    if (el.nodeType !== 1) return false;
    var t = el.tagName;
    if (t === 'H1' || t === 'H2' || t === 'H3') return true;
    return lvl === 4 && t === 'H4';
  }
  function run() {
    CARDS.forEach(function (id) { var h = document.getElementById(id), c = h && h.closest('.card'); if (c) c.classList.add('ps-card'); });
    var hs = document.querySelectorAll('[data-ps]:not([data-ps-done])');
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i]; h.setAttribute('data-ps-done', '');
      if (h.closest('.ps-card') || h.closest('.ps') || !h.parentNode) continue;
      var lvl = h.tagName === 'H4' ? 4 : 3, box = document.createElement('div'), n = h.nextSibling, nx;
      box.className = 'ps';
      h.parentNode.insertBefore(box, h); box.appendChild(h);
      while (n && !isStop(n, lvl)) { nx = n.nextSibling; box.appendChild(n); n = nx; }
    }
  }
  var queued = false;
  function later() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; run(); }); }
  run();
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
})();

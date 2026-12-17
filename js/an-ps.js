/* Analyse du match : un graphisme propre aux résultats « par série » (violet), distinct des résultats globaux (couleur du site).
   - les titres marqués data-ps (Par série, Bilan des séries…) et ce qui les suit jusqu'au titre suivant sont regroupés dans un encadré .ps ;
   - les cartes entièrement consacrées aux séries reçoivent la classe .ps-card ;
   - le menu des statistiques regroupé (Le score · Les impacts · Le temps) reçoit sa mise en forme. */
(function () {
  var ICON = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect x='3' y='10' width='4.5' height='11' rx='1'/%3E%3Crect x='9.75' y='4' width='4.5' height='17' rx='1'/%3E%3Crect x='16.5' y='13' width='4.5' height='8' rx='1'/%3E%3C/svg%3E\")";
  var css = ''
    + '.ps{margin:1.1rem 0 .4rem;padding:.75rem .9rem .85rem;border:1px solid #d9d2f3;border-left:5px solid #5b3fc4;border-radius:12px;background:#f6f4fd}'
    + '.ps>:is(h3,h4)[data-ps]{display:flex;align-items:center;gap:.45rem;margin-top:0!important;color:#4b33a6}'
    + '.ps>:is(h3,h4)[data-ps]::before,.ps-card .an-h::before{content:"";flex:none;width:1.05em;height:1.05em;background:currentColor;-webkit-mask:' + ICON + ' center/contain no-repeat;mask:' + ICON + ' center/contain no-repeat}'
    + '.ps thead th,.ps-card thead th{background:#ece8fb;color:#3a2a86}'
    + '.ps .tile,.ps-card .tile,.ps .ap-c,.ps-card .ap-c,.ps .ap-mini{border-color:#d9d2f3}'
    + '.ps-card{border-top:5px solid #5b3fc4!important;background:linear-gradient(#f6f4fd,var(--card,#fff) 160px)}'
    + '.ps-card .an-h{color:#4b33a6;display:flex;align-items:center;gap:.45rem}'
    + '.ps-card :is(h3,h4)[data-ps]{color:#4b33a6}'
    + '.sqa-ps{border-color:#d9d2f3!important;background:#f6f4fd!important}'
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
    + '@media print{.ps,.ps-card{background:none!important}}';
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

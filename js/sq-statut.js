/* MonTirSportif – Groupe SQ Air : indique en haut de chaque page si l'on est connecté au groupe.
   Léger : lit seulement la session enregistrée dans le navigateur, sans charger la base. */
(function () {
  var KEY = 'sb-usubspvspiuqirugdurj-auth-token';
  var LANG = (document.documentElement.lang || 'fr').slice(0, 2);
  var T = {
    fr: ['Connecté', 'Se connecter', 'Vous êtes connecté au groupe SQ Air : gérer votre compte', 'Vous n’êtes pas connecté : rejoindre le groupe SQ Air ou se connecter'],
    en: ['Signed in', 'Sign in', 'You are signed in to the SQ Air group: manage your account', 'You are not signed in: join the SQ Air group or sign in'],
    de: ['Angemeldet', 'Anmelden', 'Du bist in der SQ-Air-Gruppe angemeldet: Konto verwalten', 'Du bist nicht angemeldet: der SQ-Air-Gruppe beitreten oder anmelden'],
    es: ['Conectado', 'Conectarse', 'Está conectado al grupo SQ Air: gestionar su cuenta', 'No está conectado: unirse al grupo SQ Air o conectarse'],
    it: ['Connesso', 'Accedi', 'Sei connesso al gruppo SQ Air: gestisci il tuo account', 'Non sei connesso: unisciti al gruppo SQ Air o accedi'],
    pt: ['Ligado', 'Entrar', 'Está ligado ao grupo SQ Air: gerir a sua conta', 'Não está ligado: entrar no grupo SQ Air ou iniciar sessão']
  }[LANG] || null;
  if (!T) T = ['Connecté', 'Se connecter', 'Gérer votre compte', 'Se connecter'];

  var st = document.createElement('style');
  st.textContent = '.sqg-status{display:inline-flex;align-items:center;gap:.4rem;flex:none;border:1px solid var(--line);background:var(--card);color:var(--txt);border-radius:99px;padding:.4rem .8rem;font-size:.88rem;text-decoration:none;margin-right:.4rem;white-space:nowrap;max-width:14rem}' +
    '.sqg-status{border-color:#c62828;color:#b71c1c;background:color-mix(in srgb,#c62828 8%,var(--card))}.sqg-status.on{border-color:#2e7d32;color:#1b5e20;background:color-mix(in srgb,#2e7d32 9%,var(--card))}.sqg-status:hover{border-color:currentColor}.sqg-status svg{width:20px;height:20px;flex:none;color:#c62828}.sqg-status.on svg{color:#2e7d32}.sqg-status i{position:absolute;right:-1px;bottom:-1px;width:.55rem;height:.55rem;border-radius:50%;background:#c62828;border:2px solid var(--card)}.sqg-status.on i{background:#2e7d32}.sqg-status .ico{position:relative;display:inline-flex}' +
    '.sqg-status b{font-weight:600;overflow:hidden;text-overflow:ellipsis}@media(max-width:1320px){.sqg-status{padding:.4rem .55rem}.sqg-status span:not(.ico){display:none}}@media print{.sqg-status{display:none}}';
  document.head.appendChild(st);

  function session() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || 'null'); if (s && s.currentSession) s = s.currentSession; return s && s.user && (s.refresh_token || s.access_token) ? s : null; } catch (e) { return null; }
  }
  function pseudo() { try { return localStorage.getItem('mts-sqg-pseudo') || ''; } catch (e) { return ''; } }

  function draw() {
    var bar = document.querySelector('header .bar'); if (!bar) return;
    var a = document.getElementById('sqg-status');
    if (!a) {
      a = document.createElement('a'); a.id = 'sqg-status'; a.className = 'sqg-status'; a.href = 'gerer-compte.html';
      var srch = document.getElementById('srch-btn');
      if (srch && srch.parentNode === bar) bar.insertBefore(a, srch); else bar.appendChild(a);
    }
    var s = session(), p = pseudo();
    a.classList.toggle('on', !!s);
    a.title = s ? T[2] + (p ? ' (' + p + ')' : '') : T[3];
    a.setAttribute('aria-label', a.title);
    a.innerHTML = '<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg><i></i></span><span>' + (s ? '<b></b>' : '') + '</span>';
    var span = a.querySelectorAll('span')[1];
    if (s) span.querySelector('b').textContent = T[0];
    else span.textContent = T[1];
  }
  window.MTS_SQG_STATUS = draw;
  window.addEventListener('storage', function (e) { if (!e.key || e.key === KEY || e.key === 'mts-sqg-pseudo') draw(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', draw); else draw();
})();

/* MonTirSportif – page À propos : chiffres du groupe SQ Air (comptes, matchs enregistrés).
   Lit seulement des totaux, par la fonction Supabase stats_groupe() ; aucune donnée personnelle. */
(function () {
  var el = document.querySelector('[data-sq-stats]');
  if (!el || !window.fetch) return;
  var URL = 'https://usubspvspiuqirugdurj.supabase.co/rest/v1/rpc/stats_groupe';
  var KEY = 'sb_publishable_7ebnCy3RhxWwxb75Jo8YBw_7hDN-Fkw';
  var LANG = (document.documentElement.lang || 'fr').slice(0, 2);
  var T = {
    fr: ['Groupe SQ Air', '{m} comptes SQ sur {c} comptes', '{r} matchs et entraînements enregistrés', '{a} en moyenne par membre SQ'],
    en: ['SQ Air group', '{m} SQ accounts out of {c} accounts', '{r} matches and training sessions saved', '{a} on average per SQ member'],
    es: ['Grupo SQ Air', '{m} cuentas SQ de {c} cuentas', '{r} competiciones y entrenamientos guardados', '{a} de media por miembro SQ'],
    de: ['SQ-Air-Gruppe', '{m} SQ-Konten von {c} Konten', '{r} gespeicherte Wettkämpfe und Trainings', 'im Schnitt {a} pro SQ-Mitglied'],
    it: ['Gruppo SQ Air', '{m} account SQ su {c} account', '{r} gare e allenamenti salvati', '{a} in media per membro SQ'],
    pt: ['Grupo SQ Air', '{m} contas SQ de {c} contas', '{r} provas e treinos guardados', '{a} em média por membro SQ']
  }[LANG] || null;
  if (!T) return;
  function n(v, d) { try { return Number(v).toLocaleString(document.documentElement.lang || 'fr', { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 }); } catch (e) { return String(v); } }
  fetch(URL, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: '{}' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (s) {
      if (!s || typeof s.comptes !== 'number') return;
      var avg = s.membres ? s.matchs / s.membres : 0;
      el.textContent = T[0] + (LANG === 'fr' ? '\u00a0: ' : ': ') + [
        T[1].replace('{m}', n(s.membres)).replace('{c}', n(s.comptes)),
        T[2].replace('{r}', n(s.matchs)),
        T[3].replace('{a}', n(avg, 1))
      ].join(' · ');
      el.hidden = false;
    })
    .catch(function () {});
})();

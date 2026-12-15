/* MonTirSportif SQ – sauvegarde de « Ma bibliothèque de matchs » (matchs + dossiers) dans le compte SQ.
   Quand le membre est connecté, la bibliothèque de l'appareil et celle du compte sont fusionnées
   (fusion à trois voies avec l'état de la dernière synchronisation : un ajout, une modification ou
   une suppression faite sur un appareil est reportée sur les autres). Table Supabase : bibliotheques. */
(function () {
  if (window.MTS_BIB_SYNC) return;
  var SB_URL = 'https://usubspvspiuqirugdurj.supabase.co', SB_KEY = 'sb_publishable_7ebnCy3RhxWwxb75Jo8YBw_7hDN-Fkw';
  var HK = 'mts-solo-hist', DK = 'mts-sq-dossiers', BK = 'mts-sq-sync-base', SK = 'mts-sq-sync-etat', TABLE = 'bibliotheques';
  function get(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function stable(o) {
    if (o === null || typeof o !== 'object') return JSON.stringify(o === undefined ? null : o);
    if (Array.isArray(o)) return '[' + o.map(stable).join(',') + ']';
    return '{' + Object.keys(o).filter(function (k) { return o[k] !== undefined; }).sort().map(function (k) { return JSON.stringify(k) + ':' + stable(o[k]); }).join(',') + '}';
  }
  function hash(o) { var s = stable(o), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + '.' + s.length; }
  function num(v) { return Math.round((+v || 0) * 10) / 10; }
  function sig(h) { return (h.disc || '') + '|' + (h.manuel && !(h.shots || []).length ? 'm' + h.saved : h.sqv && h.sqv.start ? 's' + h.sqv.start : (h.date || '') + '|' + num(h.tot) + '|' + (h.shots || []).map(function (z) { return z && z.v; }).join(',')); }

  var sb = null;
  function client() {
    if (window.MTS_SQG_SB) return window.MTS_SQG_SB;
    if (sb) return sb;
    if (!window.supabase) return null;
    function keep() { try { return localStorage.getItem('mts-sqg-keep') !== '0'; } catch (e) { return true; } }
    var STORE = {
      getItem: function (k) { try { return localStorage.getItem(k) || sessionStorage.getItem(k); } catch (e) { return null; } },
      setItem: function (k, v) { try { if (keep()) { localStorage.setItem(k, v); sessionStorage.removeItem(k); } else { sessionStorage.setItem(k, v); localStorage.removeItem(k); } } catch (e) {} },
      removeItem: function (k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} }
    };
    sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: 'implicit', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storage: STORE } });
    return sb;
  }

  var etat = { s: 'off', at: get(SK, {}).at || 0 };
  function setEtat(s, extra) {
    etat = Object.assign({ s: s, at: etat.at }, extra || {});
    if (s === 'ok') { etat.at = Date.now(); put(SK, { at: etat.at }); }
    try { window.dispatchEvent(new CustomEvent('mts-bib-etat', { detail: etat })); } catch (e) {}
  }

  /* ----- fusion ----- */
  function three(l, r, b) { /* l, r, b : empreintes (ou undefined) ; renvoie 'l', 'r' ou '' (supprimé) */
    if (l !== undefined && r !== undefined) return l === r || r === b ? 'l' : (l === b ? 'r' : 'l');
    if (l !== undefined) return b === undefined || l !== b ? 'l' : '';
    if (r !== undefined) return b === undefined || r !== b ? 'r' : '';
    return '';
  }
  function merge(H, D, R, B) {
    var Lm = {}, Rm = {}, La = {}, Ra = R.rangement || {}, Bm = B.m || {}, Bf = B.f || {}, Ba = B.a || {};
    H.forEach(function (h) { var s = sig(h); if (!Lm[s]) Lm[s] = h; });
    (R.matchs || []).forEach(function (h) { if (h && typeof h.disc === 'string' && Array.isArray(h.shots)) { var s = sig(h); if (!Rm[s]) Rm[s] = h; } });
    H.forEach(function (h) { var f = D.a[String(h.saved)]; if (f) La[sig(h)] = f; });
    var out = [], used = {}, keys = {};
    [Lm, Rm, Bm].forEach(function (o) { Object.keys(o).forEach(function (k) { keys[k] = 1; }); });
    Object.keys(keys).forEach(function (s) {
      var l = Lm[s], r = Rm[s], w = three(l && hash(l), r && hash(r), Bm[s]);
      if (!w) return;
      var x = w === 'l' ? l : Object.assign({}, r);
      if (l) x.saved = l.saved;
      while (used[String(x.saved)]) x.saved = (+x.saved || Date.now()) + 1;
      used[String(x.saved)] = 1; out.push(x);
    });
    /* dossiers */
    var Lf = {}, Rf = {}, fk = {};
    (D.f || []).forEach(function (f) { Lf[f.id] = f.name; });
    (R.dossiers || []).forEach(function (f) { if (f && f.id && f.name) Rf[f.id] = String(f.name); });
    [Lf, Rf, Bf].forEach(function (o) { Object.keys(o).forEach(function (k) { fk[k] = 1; }); });
    var fol = [];
    Object.keys(fk).forEach(function (id) { var w = three(Lf[id], Rf[id], Bf[id]); if (w) fol.push({ id: id, name: w === 'l' ? Lf[id] : Rf[id] }); });
    /* deux dossiers de même nom (créés sur deux appareils) : on les réunit */
    var byName = {}, alias = {};
    fol = fol.filter(function (f) { var k = f.name.toLowerCase(); if (byName[k]) { alias[f.id] = byName[k]; return false; } byName[k] = f.id; return true; });
    var fids = {}; fol.forEach(function (f) { fids[f.id] = 1; });
    /* rangement */
    var a = {}, aSig = {};
    out.forEach(function (h) {
      var s = sig(h), v = (La[s] || '') === (Ra[s] || '') || (Ra[s] || '') === (Ba[s] || '') ? (La[s] || '') : ((La[s] || '') === (Ba[s] || '') ? (Ra[s] || '') : (La[s] || ''));
      v = alias[v] || v;
      if (v && fids[v]) { a[String(h.saved)] = v; aSig[s] = v; }
    });
    return { H: out, D: { f: fol, a: a }, doc: { v: 1, matchs: out, dossiers: fol, rangement: aSig } };
  }
  function baseOf(doc, uid) {
    var m = {}, f = {};
    doc.matchs.forEach(function (h) { m[sig(h)] = hash(h); });
    doc.dossiers.forEach(function (x) { f[x.id] = x.name; });
    return { u: uid, m: m, f: f, a: Object.assign({}, doc.rangement) };
  }

  /* ----- synchronisation ----- */
  var running = null, again = false;
  function sync() {
    if (running) { again = true; return running; }
    running = run().then(function (v) { running = null; if (again) { again = false; return sync(); } return v; },
                         function (e) { running = null; setEtat('err', { msg: String(e && e.message || e) }); });
    return running;
  }
  function run() {
    var c = client();
    if (!c) { setEtat('off'); return Promise.resolve(); }
    if (!navigator.onLine) { setEtat('horsligne'); return Promise.resolve(); }
    return c.auth.getSession().then(function (r) {
      var user = r.data && r.data.session && r.data.session.user;
      if (!user) { setEtat('login'); return; }
      setEtat('sync');
      return c.from(TABLE).select('donnees').eq('membre_id', user.id).maybeSingle().then(function (q) {
        if (q.error) {
          var m = (q.error.message || '') + ' ' + (q.error.code || '');
          setEtat(/does not exist|schema cache|42P01|PGRST205/i.test(m) ? 'indispo' : 'err', { msg: q.error.message }); return;
        }
        var H = get(HK, []); if (!Array.isArray(H)) H = [];
        var D = get(DK, null); if (!D || !Array.isArray(D.f)) D = { f: [], a: {} }; if (!D.a) D.a = {};
        var R = (q.data && q.data.donnees) || {}, B0 = get(BK, null), B = B0 && B0.u === user.id ? B0 : {};
        var res = merge(H, D, R, B);
        var localChanged = stable(res.H) !== stable(H) || stable(res.D) !== stable({ f: D.f, a: D.a });
        var remoteChanged = !q.data || stable(res.doc) !== stable({ v: R.v, matchs: R.matchs || [], dossiers: R.dossiers || [], rangement: R.rangement || {} });
        function finish() {
          if (localChanged) {
            if (!put(HK, res.H) || !put(DK, Object.assign({}, D, res.D))) { setEtat('err', { msg: 'stockage' }); return; }
            try { window.dispatchEvent(new CustomEvent('mts-bib-synced')); } catch (e) {}
          }
          put(BK, baseOf(res.doc, user.id));
          setEtat('ok', { n: res.H.length, f: res.D.f.length });
        }
        if (!remoteChanged) { finish(); return; }
        return c.from(TABLE).upsert({ membre_id: user.id, donnees: res.doc, maj: new Date().toISOString() }, { onConflict: 'membre_id' }).then(function (u) {
          if (u.error) { setEtat('err', { msg: u.error.message }); return; }
          finish();
        });
      });
    });
  }
  var t = null;
  function schedule(ms) { clearTimeout(t); t = setTimeout(sync, ms == null ? 1500 : ms); }
  window.MTS_BIB_SYNC = { sync: sync, schedule: schedule, etat: function () { return etat; } };
  window.addEventListener('mts-bib-changed', function () { schedule(1500); });
  window.addEventListener('mts-sq-import', function () { schedule(2500); });
  window.addEventListener('online', function () { schedule(500); });
  window.addEventListener('storage', function (e) { if (e.key === HK || e.key === DK) schedule(3000); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && Date.now() - etat.at > 60000) schedule(300); });
  function boot() {
    var c = client(); if (!c) { setEtat('off'); return; }
    c.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_IN' || ev === 'TOKEN_REFRESHED') schedule(800); if (ev === 'SIGNED_OUT') setEtat('login'); });
    schedule(600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

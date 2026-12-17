/* MonTirSportif – site SQ : fonctionnement hors connexion (application installable).
   À chaque modification importante du site, augmenter VERSION pour que les téléphones récupèrent la nouvelle version. */
var VERSION = 'mts-sq-2026-12-17-en-construction';
var PRECACHE = [
  "./",
  "img/icones.svg",
  "a-propos.html",
  "bien-demarrer.html",
  "la-sq-air.html",
  "questions-frequentes.html",
  "videotheque.html",
  "annonce.html",
  "c-est-nouveau.html",
  "enregistrer-match.html",
  "comparer-matchs.html",
  "mes-matchs.html",
  "bibliotheque-matchs.html",
  "js/sq-analyse.js",
  "analyse-match.html",
  "gerer-compte.html",
  "js/vendor/supabase-2.120.0.js",
  "js/sq-groupe.js?v=20261216mail",
  "js/sq-bib-sync.js?v=20261215m",
  "js/sq-clubs.js?v=20261209al",
  "js/clubs-fftir.js?v=20261209cp",
  "en/gerer-compte.html",
  "en/enregistrer-match.html",
  "en/comparer-matchs.html",
  "en/mes-matchs.html",
  "en/bien-demarrer.html",
  "en/la-sq-air.html",
  "en/questions-frequentes.html",
  "en/bibliotheque-matchs.html",
  "en/analyse-match.html",
  "de/gerer-compte.html",
  "de/enregistrer-match.html",
  "de/comparer-matchs.html",
  "de/mes-matchs.html",
  "de/bien-demarrer.html",
  "de/la-sq-air.html",
  "de/questions-frequentes.html",
  "de/bibliotheque-matchs.html",
  "de/analyse-match.html",
  "es/gerer-compte.html",
  "es/enregistrer-match.html",
  "es/comparer-matchs.html",
  "es/mes-matchs.html",
  "es/bien-demarrer.html",
  "es/la-sq-air.html",
  "es/questions-frequentes.html",
  "es/bibliotheque-matchs.html",
  "es/analyse-match.html",
  "it/gerer-compte.html",
  "it/enregistrer-match.html",
  "it/comparer-matchs.html",
  "it/mes-matchs.html",
  "it/bien-demarrer.html",
  "it/la-sq-air.html",
  "it/questions-frequentes.html",
  "it/bibliotheque-matchs.html",
  "it/analyse-match.html",
  "pt/gerer-compte.html",
  "pt/enregistrer-match.html",
  "pt/comparer-matchs.html",
  "pt/mes-matchs.html",
  "pt/bien-demarrer.html",
  "pt/la-sq-air.html",
  "pt/questions-frequentes.html",
  "pt/bibliotheque-matchs.html",
  "pt/analyse-match.html",
  "groupe-utilisateurs.html",
  "index.html",
  "jeux.html",
  "navigation.html",
  "outils-entrainement.html",
  "analyser-seance.html",
  "reglage-clics.html",
  "en/reglage-clics.html",
  "de/reglage-clics.html",
  "es/reglage-clics.html",
  "it/reglage-clics.html",
  "pt/reglage-clics.html",
  "js/reglage-clics.js?v=20261208rc",
  "js/analyse-i18n.js?v=20261208i18n",
  "js/analyse-seance.js?v=20261209ln",
  "js/sq-analyse-plus.js?v=20261216parts",
  "js/analyse-match.js?v=20261216parts",
  "js/analyse-match.js?v=20261208i18n",
  "js/brotli-decode.min.js",
  "en/analyser-seance.html",
  "de/analyser-seance.html",
  "es/analyser-seance.html",
  "it/analyser-seance.html",
  "pt/analyser-seance.html",
  "plan-du-site.html",
  "suivi.html",
  "ma-cible-electronique.html",
  "tir-de-precision.html",
  "offline.html",
  "pt/offline.html",
  "en/offline.html",
  "it/offline.html",
  "de/offline.html",
  "es/offline.html",
  "css/site.css?v=20261213stab2",
  "fonts/barlow-condensed-latin-600-normal.woff2",
  "fonts/barlow-condensed-latin-700-normal.woff2",
  "fonts/inter-latin-400-normal.woff2",
  "fonts/inter-latin-500-normal.woff2",
  "fonts/inter-latin-600-normal.woff2",
  "img/app/apple-touch-icon-v2.png",
  "img/app/icone-192-v2.png",
  "img/app/icone-512-v2.png",
  "img/coeur.png",
  "img/fftir-ecole-de-tir.webp",
  "img/logo.webp",
  "img/picto-actu.webp",
  "img/picto-carabine-fftir.webp",
  "img/picto-pistolet-fftir.webp",
  "img/picto-sq.webp",
  "img/picto-tar-fftir.webp",
  "img/picto-thot.webp",
  "img/sportquantum-logo.webp",
  "js/listen.js?v=20261207pt",
  "js/sq-statut.js?v=20261208off",
  "js/nav.js?v=20261217wip",
  "js/search.js?v=20261207ptq14",
  "js/share.js?v=20261207ptq14",
  "manifest.webmanifest"
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(PRECACHE.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('mts-sq-') === 0 && k !== VERSION; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function fromCache(req) {
  return caches.match(req).then(function (r) { return r || caches.match(req, { ignoreSearch: true }); });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return; /* Google, YouTube… : jamais interceptés */

  /* Pages : réseau d'abord (pour avoir la dernière version), sinon la copie enregistrée */
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () {
      return fromCache(req).then(function (r) { return r || caches.match(url.pathname.indexOf('/it/') >= 0 ? 'it/offline.html' : url.pathname.indexOf('/es/') >= 0 ? 'es/offline.html' : url.pathname.indexOf('/de/') >= 0 ? 'de/offline.html' : url.pathname.indexOf('/en/') >= 0 ? 'en/offline.html' : 'offline.html'); });
    }));
    return;
  }

  /* Fichiers (CSS, JS, images, polices) : la copie enregistrée tout de suite, mise à jour en arrière-plan */
  if (/\.(pdf|mp4)$/i.test(url.pathname)) return; /* gros documents : pas enregistrés */
  /* Une adresse exacte déjà enregistrée sert tout de suite. Une nouvelle adresse (ex. site.css?v=nouvelle)
     passe par le réseau : changer le ?v= d'un fichier le met donc à jour immédiatement. */
  e.respondWith(caches.match(req).then(function (cached) {
    var net = fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    });
    if (cached) { net.catch(function () {}); return cached; }
    return net.catch(function () { return caches.match(req, { ignoreSearch: true }); });
  }));
});

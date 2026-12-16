/* MonTirSportif – Groupe des utilisateurs SQ Air : compte, profil, matchs et entraînements.
   Base Supabase (Europe). Le site ne voit que les données du membre connecté (règles d'accès côté base). */
(function () {
  var root = document.getElementById('sqg-app');
  if (!root || !window.supabase) return;
  var SB_URL = 'https://usubspvspiuqirugdurj.supabase.co';
  var SB_KEY = 'sb_publishable_7ebnCy3RhxWwxb75Jo8YBw_7hDN-Fkw';
  var KEEPK = 'mts-sqg-keep', SKEY = 'sb-usubspvspiuqirugdurj-auth-token', MK = 'mts-sqg-membre', HK = 'mts-sqg-hist', QK = 'mts-sqg-queue';
  function keep() { try { return localStorage.getItem(KEEPK) !== '0'; } catch (e) { return true; } }
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  var STORE = {
    getItem: function (k) { try { return localStorage.getItem(k) || sessionStorage.getItem(k); } catch (e) { return null; } },
    setItem: function (k, v) { try { if (keep()) { localStorage.setItem(k, v); sessionStorage.removeItem(k); } else { sessionStorage.setItem(k, v); localStorage.removeItem(k); } } catch (e) {} },
    removeItem: function (k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} }
  };
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: 'implicit', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: STORE } });
  window.MTS_SQG_SB = sb; /* partagé avec js/sq-bib-sync.js (sauvegarde de la bibliothèque) */
  var PAGE = root.getAttribute('data-page'); /* compte | match */
  var LANG = (document.documentElement.lang || 'fr').slice(0, 2);
  var BASE = root.getAttribute('data-base') || '';

  /* ---------- textes ---------- */
  var T = {
    fr: {
      login_t: 'Rejoindre le groupe ou se connecter', login_p: 'Indiquez votre adresse mail : vous recevrez un lien de connexion. Pas de mot de passe à retenir.',
      email: 'Adresse mail', send: 'Recevoir le lien', sent: 'C’est envoyé ! Ouvrez le mail « Groupe SQ Air – MonTirSportif » et touchez le lien. Pensez à regarder dans les indésirables.',
      err: 'Une erreur est survenue : ', loading: 'Chargement…', logout: 'Se déconnecter', hello: 'Connecté avec ',
      prof_t: 'Votre profil', prof_new: 'Bienvenue ! Complétez votre profil pour rejoindre le groupe.', pseudo: 'Pseudo (affiché dans les classements)', prenom: 'Prénom', nom: 'Nom', club: 'Club', clubmail: 'E-mail du club', clubweb: 'Site internet du club', pays: 'Pays',
      langue: 'Langue des messages', disc: 'Vos disciplines sur SQ Air', p10: 'Pistolet 10 m', c10: 'Carabine 10 m', pv: 'Pistolet vitesse 10 m', ps: 'Pistolet standard 10 m', autre: 'Autre',
      age: 'J’ai 15 ans ou plus, ou l’un de mes parents est d’accord pour cette inscription.', mails: 'Je veux recevoir par mail les informations du groupe (calendrier, lots, nouveautés).', classt: 'J’accepte d’apparaître dans les classements du groupe, sous mon pseudo.',
      save: 'Enregistrer', saved: 'Enregistré.', req: 'Champ obligatoire', age_req: 'Cette case est obligatoire pour s’inscrire.', pseudo_taken: 'Ce pseudo est déjà pris : choisissez-en un autre.',
      data_t: 'Vos données', data_p: 'Vous pouvez à tout moment télécharger tout ce que le groupe garde sur vous, ou supprimer votre compte et toutes vos données.', export: 'Télécharger mes données', del: 'Supprimer mon compte',
      del_c: 'Supprimer définitivement votre compte, votre profil et tous vos résultats ? Cette action ne peut pas être annulée.', del_ok: 'Votre compte et vos données ont été supprimés.',
      res_t: 'Enregistrer un match ou un entraînement', jour: 'Date', type: 'Type', match: 'Match', entr: 'Entraînement', discipline: 'Discipline', coups: 'Nombre de coups', score: 'Score', decimal: 'Score en dixièmes (décimal)',
      compet: 'Compétition ou lieu (facultatif)', notes: 'Notes (facultatif)', pub: 'Compter ce résultat dans les classements du groupe', add: 'Ajouter', added: 'Résultat ajouté.', score_max: 'Score trop élevé pour ce nombre de coups.',
      hist_t: 'Vos résultats', none: 'Aucun résultat pour l’instant.', best: 'Meilleur', avg: 'Moyenne', count: 'Résultats', per: 'par coup', delr: 'Supprimer', delr_c: 'Supprimer ce résultat ?', csv: 'Exporter en tableur (CSV)',
      need_prof: 'Complétez d’abord votre profil.', go_prof: 'Gérer votre compte →', go_match: 'Enregistrer un match ou un entraînement →', priv: 'Vos données sont hébergées en Europe et ne sont visibles que par vous et l’administrateur du groupe. Le groupe est indépendant de la société Sport Quantum.',
      offline: 'Pas de connexion : le compte n’est disponible qu’en ligne.'
    },
    en: {
      login_t: 'Join the group or sign in', login_p: 'Enter your email address: you will receive a sign-in link. No password to remember.',
      email: 'Email address', send: 'Send me the link', sent: 'Sent! Open the email “Groupe SQ Air – MonTirSportif” and tap the link. Check your spam folder too.',
      err: 'An error occurred: ', loading: 'Loading…', logout: 'Sign out', hello: 'Signed in as ',
      prof_t: 'Your profile', prof_new: 'Welcome! Complete your profile to join the group.', pseudo: 'Nickname (shown in rankings)', prenom: 'First name', nom: 'Last name', club: 'Club', clubmail: 'Club email', clubweb: 'Club website', pays: 'Country',
      langue: 'Language for messages', disc: 'Your disciplines on SQ Air', p10: '10 m air pistol', c10: '10 m air rifle', pv: '10 m rapid-fire pistol', ps: '10 m standard pistol', autre: 'Other',
      age: 'I am 15 or older, or one of my parents agrees to this registration.', mails: 'I want to receive the group’s news by email (calendar, prizes, updates).', classt: 'I agree to appear in the group’s rankings under my nickname.',
      save: 'Save', saved: 'Saved.', req: 'Required field', age_req: 'This box is required to register.', pseudo_taken: 'This nickname is already taken: please choose another one.',
      data_t: 'Your data', data_p: 'You can download everything the group keeps about you at any time, or delete your account and all your data.', export: 'Download my data', del: 'Delete my account',
      del_c: 'Permanently delete your account, profile and all your results? This cannot be undone.', del_ok: 'Your account and data have been deleted.',
      res_t: 'Record a match or a training session', jour: 'Date', type: 'Type', match: 'Match', entr: 'Training', discipline: 'Discipline', coups: 'Number of shots', score: 'Score', decimal: 'Decimal score (tenths)',
      compet: 'Competition or place (optional)', notes: 'Notes (optional)', pub: 'Count this result in the group’s rankings', add: 'Add', added: 'Result added.', score_max: 'Score too high for this number of shots.',
      hist_t: 'Your results', none: 'No results yet.', best: 'Best', avg: 'Average', count: 'Results', per: 'per shot', delr: 'Delete', delr_c: 'Delete this result?', csv: 'Export to spreadsheet (CSV)',
      need_prof: 'Please complete your profile first.', go_prof: 'Manage your account →', go_match: 'Record a match or training →', priv: 'Your data is hosted in Europe and is only visible to you and the group administrator. The group is independent of the company Sport Quantum.',
      offline: 'No connection: your account is only available online.'
    },
    de: {
      login_t: 'Der Gruppe beitreten oder anmelden', login_p: 'Gib deine E-Mail-Adresse ein: Du bekommst einen Anmeldelink. Kein Passwort nötig.',
      email: 'E-Mail-Adresse', send: 'Link anfordern', sent: 'Gesendet! Öffne die E-Mail „Groupe SQ Air – MonTirSportif“ und tippe auf den Link. Schau auch im Spam-Ordner nach.',
      err: 'Ein Fehler ist aufgetreten: ', loading: 'Wird geladen…', logout: 'Abmelden', hello: 'Angemeldet als ',
      prof_t: 'Dein Profil', prof_new: 'Willkommen! Vervollständige dein Profil, um der Gruppe beizutreten.', pseudo: 'Spitzname (in den Ranglisten angezeigt)', prenom: 'Vorname', nom: 'Nachname', club: 'Verein', clubmail: 'E-Mail des Vereins', clubweb: 'Website des Vereins', pays: 'Land',
      langue: 'Sprache der Nachrichten', disc: 'Deine Disziplinen auf SQ Air', p10: 'Luftpistole 10 m', c10: 'Luftgewehr 10 m', pv: 'Schnellfeuerpistole 10 m', ps: 'Standardpistole 10 m', autre: 'Andere',
      age: 'Ich bin mindestens 15 Jahre alt, oder ein Elternteil ist mit dieser Anmeldung einverstanden.', mails: 'Ich möchte die Informationen der Gruppe per E-Mail erhalten (Kalender, Preise, Neuigkeiten).', classt: 'Ich bin einverstanden, unter meinem Spitznamen in den Ranglisten der Gruppe zu erscheinen.',
      save: 'Speichern', saved: 'Gespeichert.', req: 'Pflichtfeld', age_req: 'Dieses Kästchen ist für die Anmeldung erforderlich.', pseudo_taken: 'Dieser Spitzname ist schon vergeben: bitte wähle einen anderen.',
      data_t: 'Deine Daten', data_p: 'Du kannst jederzeit alles herunterladen, was die Gruppe über dich speichert, oder dein Konto mit allen Daten löschen.', export: 'Meine Daten herunterladen', del: 'Mein Konto löschen',
      del_c: 'Konto, Profil und alle Ergebnisse endgültig löschen? Das kann nicht rückgängig gemacht werden.', del_ok: 'Dein Konto und deine Daten wurden gelöscht.',
      res_t: 'Wettkampf oder Training eintragen', jour: 'Datum', type: 'Art', match: 'Wettkampf', entr: 'Training', discipline: 'Disziplin', coups: 'Anzahl der Schüsse', score: 'Ergebnis', decimal: 'Zehntelwertung',
      compet: 'Wettkampf oder Ort (optional)', notes: 'Notizen (optional)', pub: 'Dieses Ergebnis in den Ranglisten der Gruppe zählen', add: 'Hinzufügen', added: 'Ergebnis hinzugefügt.', score_max: 'Ergebnis zu hoch für diese Schusszahl.',
      hist_t: 'Deine Ergebnisse', none: 'Noch keine Ergebnisse.', best: 'Bestes', avg: 'Durchschnitt', count: 'Ergebnisse', per: 'pro Schuss', delr: 'Löschen', delr_c: 'Dieses Ergebnis löschen?', csv: 'Als Tabelle exportieren (CSV)',
      need_prof: 'Bitte vervollständige zuerst dein Profil.', go_prof: 'Dein Konto verwalten →', go_match: 'Wettkampf oder Training eintragen →', priv: 'Deine Daten werden in Europa gespeichert und sind nur für dich und den Administrator der Gruppe sichtbar. Die Gruppe ist unabhängig vom Unternehmen Sport Quantum.',
      offline: 'Keine Verbindung: Dein Konto ist nur online verfügbar.'
    },
    es: {
      login_t: 'Unirse al grupo o iniciar sesión', login_p: 'Indique su correo electrónico: recibirá un enlace de conexión. Sin contraseña que recordar.',
      email: 'Correo electrónico', send: 'Recibir el enlace', sent: '¡Enviado! Abra el correo «Groupe SQ Air – MonTirSportif» y pulse el enlace. Revise también la carpeta de spam.',
      err: 'Se ha producido un error: ', loading: 'Cargando…', logout: 'Cerrar sesión', hello: 'Conectado como ',
      prof_t: 'Su perfil', prof_new: '¡Bienvenido! Complete su perfil para unirse al grupo.', pseudo: 'Apodo (visible en las clasificaciones)', prenom: 'Nombre', nom: 'Apellido', club: 'Club', clubmail: 'Correo del club', clubweb: 'Sitio web del club', pays: 'País',
      langue: 'Idioma de los mensajes', disc: 'Sus disciplinas en SQ Air', p10: 'Pistola de aire 10 m', c10: 'Carabina de aire 10 m', pv: 'Pistola velocidad 10 m', ps: 'Pistola estándar 10 m', autre: 'Otra',
      age: 'Tengo 15 años o más, o uno de mis padres está de acuerdo con esta inscripción.', mails: 'Quiero recibir por correo la información del grupo (calendario, premios, novedades).', classt: 'Acepto aparecer en las clasificaciones del grupo con mi apodo.',
      save: 'Guardar', saved: 'Guardado.', req: 'Campo obligatorio', age_req: 'Esta casilla es obligatoria para inscribirse.', pseudo_taken: 'Este apodo ya existe: elija otro.',
      data_t: 'Sus datos', data_p: 'Puede descargar en cualquier momento todo lo que el grupo guarda sobre usted, o eliminar su cuenta y todos sus datos.', export: 'Descargar mis datos', del: 'Eliminar mi cuenta',
      del_c: '¿Eliminar definitivamente su cuenta, su perfil y todos sus resultados? No se puede deshacer.', del_ok: 'Su cuenta y sus datos han sido eliminados.',
      res_t: 'Registrar una competición o un entrenamiento', jour: 'Fecha', type: 'Tipo', match: 'Competición', entr: 'Entrenamiento', discipline: 'Disciplina', coups: 'Número de disparos', score: 'Puntuación', decimal: 'Puntuación decimal',
      compet: 'Competición o lugar (opcional)', notes: 'Notas (opcional)', pub: 'Contar este resultado en las clasificaciones del grupo', add: 'Añadir', added: 'Resultado añadido.', score_max: 'Puntuación demasiado alta para este número de disparos.',
      hist_t: 'Sus resultados', none: 'Todavía no hay resultados.', best: 'Mejor', avg: 'Media', count: 'Resultados', per: 'por disparo', delr: 'Eliminar', delr_c: '¿Eliminar este resultado?', csv: 'Exportar a hoja de cálculo (CSV)',
      need_prof: 'Complete primero su perfil.', go_prof: 'Gestionar su cuenta →', go_match: 'Registrar una competición o un entrenamiento →', priv: 'Sus datos se alojan en Europa y solo los ven usted y el administrador del grupo. El grupo es independiente de la empresa Sport Quantum.',
      offline: 'Sin conexión: su cuenta solo está disponible en línea.'
    },
    it: {
      login_t: 'Unisciti al gruppo o accedi', login_p: 'Inserisci il tuo indirizzo e-mail: riceverai un link di accesso. Nessuna password da ricordare.',
      email: 'Indirizzo e-mail', send: 'Ricevi il link', sent: 'Inviato! Apri l’e-mail «Groupe SQ Air – MonTirSportif» e tocca il link. Controlla anche lo spam.',
      err: 'Si è verificato un errore: ', loading: 'Caricamento…', logout: 'Esci', hello: 'Connesso come ',
      prof_t: 'Il tuo profilo', prof_new: 'Benvenuto! Completa il profilo per unirti al gruppo.', pseudo: 'Soprannome (visibile nelle classifiche)', prenom: 'Nome', nom: 'Cognome', club: 'Società', clubmail: 'E-mail del club', clubweb: 'Sito web del club', pays: 'Paese',
      langue: 'Lingua dei messaggi', disc: 'Le tue discipline su SQ Air', p10: 'Pistola ad aria 10 m', c10: 'Carabina ad aria 10 m', pv: 'Pistola celerità 10 m', ps: 'Pistola standard 10 m', autre: 'Altro',
      age: 'Ho almeno 15 anni, oppure uno dei miei genitori è d’accordo con questa iscrizione.', mails: 'Voglio ricevere per e-mail le informazioni del gruppo (calendario, premi, novità).', classt: 'Accetto di comparire nelle classifiche del gruppo con il mio soprannome.',
      save: 'Salva', saved: 'Salvato.', req: 'Campo obbligatorio', age_req: 'Questa casella è obbligatoria per iscriversi.', pseudo_taken: 'Questo soprannome è già in uso: scegline un altro.',
      data_t: 'I tuoi dati', data_p: 'Puoi scaricare in qualsiasi momento tutto ciò che il gruppo conserva su di te, oppure eliminare il tuo account e tutti i tuoi dati.', export: 'Scarica i miei dati', del: 'Elimina il mio account',
      del_c: 'Eliminare definitivamente account, profilo e tutti i risultati? L’operazione non può essere annullata.', del_ok: 'Il tuo account e i tuoi dati sono stati eliminati.',
      res_t: 'Registra una gara o un allenamento', jour: 'Data', type: 'Tipo', match: 'Gara', entr: 'Allenamento', discipline: 'Disciplina', coups: 'Numero di colpi', score: 'Punteggio', decimal: 'Punteggio decimale',
      compet: 'Gara o luogo (facoltativo)', notes: 'Note (facoltativo)', pub: 'Conta questo risultato nelle classifiche del gruppo', add: 'Aggiungi', added: 'Risultato aggiunto.', score_max: 'Punteggio troppo alto per questo numero di colpi.',
      hist_t: 'I tuoi risultati', none: 'Ancora nessun risultato.', best: 'Migliore', avg: 'Media', count: 'Risultati', per: 'per colpo', delr: 'Elimina', delr_c: 'Eliminare questo risultato?', csv: 'Esporta in foglio di calcolo (CSV)',
      need_prof: 'Completa prima il tuo profilo.', go_prof: 'Gestisci il tuo account →', go_match: 'Registra una gara o un allenamento →', priv: 'I tuoi dati sono ospitati in Europa e sono visibili solo a te e all’amministratore del gruppo. Il gruppo è indipendente dalla società Sport Quantum.',
      offline: 'Nessuna connessione: l’account è disponibile solo online.'
    },
    pt: {
      login_t: 'Entrar no grupo ou iniciar sessão', login_p: 'Indique o seu e-mail: receberá um link de acesso. Sem palavra-passe para memorizar.',
      email: 'Endereço de e-mail', send: 'Receber o link', sent: 'Enviado! Abra o e-mail «Groupe SQ Air – MonTirSportif» e toque no link. Verifique também o spam.',
      err: 'Ocorreu um erro: ', loading: 'A carregar…', logout: 'Terminar sessão', hello: 'Ligado como ',
      prof_t: 'O seu perfil', prof_new: 'Bem-vindo! Complete o seu perfil para entrar no grupo.', pseudo: 'Alcunha (mostrada nas classificações)', prenom: 'Nome próprio', nom: 'Apelido', club: 'Clube', clubmail: 'E-mail do clube', clubweb: 'Site do clube', pays: 'País',
      langue: 'Idioma das mensagens', disc: 'As suas disciplinas no SQ Air', p10: 'Pistola de ar 10 m', c10: 'Carabina de ar 10 m', pv: 'Pistola de tiro rápido 10 m', ps: 'Pistola standard 10 m', autre: 'Outra',
      age: 'Tenho 15 anos ou mais, ou um dos meus pais concorda com esta inscrição.', mails: 'Quero receber por e-mail as informações do grupo (calendário, prémios, novidades).', classt: 'Aceito aparecer nas classificações do grupo com a minha alcunha.',
      save: 'Guardar', saved: 'Guardado.', req: 'Campo obrigatório', age_req: 'Esta caixa é obrigatória para a inscrição.', pseudo_taken: 'Esta alcunha já existe: escolha outra.',
      data_t: 'Os seus dados', data_p: 'Pode descarregar a qualquer momento tudo o que o grupo guarda sobre si, ou apagar a sua conta e todos os seus dados.', export: 'Descarregar os meus dados', del: 'Apagar a minha conta',
      del_c: 'Apagar definitivamente a conta, o perfil e todos os resultados? Não é possível anular.', del_ok: 'A sua conta e os seus dados foram apagados.',
      res_t: 'Registar uma prova ou um treino', jour: 'Data', type: 'Tipo', match: 'Prova', entr: 'Treino', discipline: 'Disciplina', coups: 'Número de tiros', score: 'Pontuação', decimal: 'Pontuação decimal',
      compet: 'Prova ou local (opcional)', notes: 'Notas (opcional)', pub: 'Contar este resultado nas classificações do grupo', add: 'Adicionar', added: 'Resultado adicionado.', score_max: 'Pontuação demasiado alta para este número de tiros.',
      hist_t: 'Os seus resultados', none: 'Ainda não há resultados.', best: 'Melhor', avg: 'Média', count: 'Resultados', per: 'por tiro', delr: 'Apagar', delr_c: 'Apagar este resultado?', csv: 'Exportar para folha de cálculo (CSV)',
      need_prof: 'Complete primeiro o seu perfil.', go_prof: 'Gerir a sua conta →', go_match: 'Registar uma prova ou um treino →', priv: 'Os seus dados estão alojados na Europa e só são visíveis para si e para o administrador do grupo. O grupo é independente da empresa Sport Quantum.',
      offline: 'Sem ligação: a conta só está disponível online.'
    }
  };
  var L = T[LANG] || T.fr;
  var K = {
    fr: { keep: 'Rester connecté sur cet appareil', keep_p: 'Conseillé sur votre téléphone : sur les stands, il n’y a souvent pas de réseau. Décochez sur un appareil partagé.', off: 'Hors réseau : vous restez connecté. Vos résultats sont gardés sur cet appareil et envoyés dès le retour du réseau.', off_prof: 'Le profil se modifie quand le réseau revient.', queued: 'Pas de réseau : résultat gardé sur cet appareil, il sera envoyé dès le retour du réseau.', pending: 'en attente d’envoi', sent_n: 'résultat(s) en attente envoyé(s).', off_login: 'Pas de réseau : la connexion demande Internet. Cochez « Rester connecté » la prochaine fois pour garder l’accès sur le stand.' },
    en: { keep: 'Stay signed in on this device', keep_p: 'Recommended on your phone: there is often no network at the range. Untick on a shared device.', off: 'No network: you stay signed in. Your results are kept on this device and sent as soon as the network is back.', off_prof: 'Your profile can be edited when the network is back.', queued: 'No network: result kept on this device, it will be sent as soon as the network is back.', pending: 'waiting to be sent', sent_n: 'pending result(s) sent.', off_login: 'No network: signing in needs the Internet. Tick “Stay signed in” next time to keep access at the range.' },
    de: { keep: 'Auf diesem Gerät angemeldet bleiben', keep_p: 'Empfohlen auf deinem Handy: Am Schießstand gibt es oft kein Netz. Auf einem geteilten Gerät abwählen.', off: 'Kein Netz: Du bleibst angemeldet. Deine Ergebnisse werden auf diesem Gerät gespeichert und gesendet, sobald das Netz zurück ist.', off_prof: 'Das Profil lässt sich wieder bearbeiten, sobald das Netz zurück ist.', queued: 'Kein Netz: Ergebnis auf diesem Gerät gespeichert, es wird gesendet, sobald das Netz zurück ist.', pending: 'wartet auf Versand', sent_n: 'wartende(s) Ergebnis(se) gesendet.', off_login: 'Kein Netz: Die Anmeldung braucht Internet. Wähle beim nächsten Mal „Angemeldet bleiben“, um am Stand Zugriff zu behalten.' },
    es: { keep: 'Mantener la sesión en este dispositivo', keep_p: 'Recomendado en su teléfono: en las galerías a menudo no hay cobertura. Desmárquelo en un dispositivo compartido.', off: 'Sin cobertura: sigue conectado. Sus resultados se guardan en este dispositivo y se envían en cuanto vuelva la red.', off_prof: 'El perfil podrá modificarse cuando vuelva la red.', queued: 'Sin cobertura: resultado guardado en este dispositivo, se enviará en cuanto vuelva la red.', pending: 'pendiente de envío', sent_n: 'resultado(s) pendiente(s) enviado(s).', off_login: 'Sin cobertura: conectarse requiere Internet. Marque «Mantener la sesión» la próxima vez para conservar el acceso en la galería.' },
    it: { keep: 'Resta connesso su questo dispositivo', keep_p: 'Consigliato sul telefono: al poligono spesso non c’è rete. Toglilo su un dispositivo condiviso.', off: 'Nessuna rete: resti connesso. I tuoi risultati restano su questo dispositivo e vengono inviati appena torna la rete.', off_prof: 'Il profilo si modifica quando torna la rete.', queued: 'Nessuna rete: risultato salvato su questo dispositivo, verrà inviato appena torna la rete.', pending: 'in attesa di invio', sent_n: 'risultato/i in attesa inviato/i.', off_login: 'Nessuna rete: l’accesso richiede Internet. La prossima volta spunta «Resta connesso» per mantenere l’accesso al poligono.' },
    pt: { keep: 'Manter a sessão neste dispositivo', keep_p: 'Aconselhado no telemóvel: nas carreiras de tiro muitas vezes não há rede. Desmarque num dispositivo partilhado.', off: 'Sem rede: continua ligado. Os seus resultados ficam neste dispositivo e são enviados assim que a rede voltar.', off_prof: 'O perfil pode ser alterado quando a rede voltar.', queued: 'Sem rede: resultado guardado neste dispositivo, será enviado assim que a rede voltar.', pending: 'à espera de envio', sent_n: 'resultado(s) pendente(s) enviado(s).', off_login: 'Sem rede: iniciar sessão requer Internet. Da próxima vez, marque «Manter a sessão» para manter o acesso na carreira de tiro.' }
  }[LANG] || null;
  if (!K) K = { keep: 'Rester connecté sur cet appareil', keep_p: '', off: 'Hors réseau : vous restez connecté.', off_prof: '', queued: 'Résultat gardé sur cet appareil.', pending: 'en attente d’envoi', sent_n: 'résultat(s) envoyé(s).', off_login: 'Pas de réseau.' };
  /* Libellés de l'export texte (.txt) et des deux boutons de téléchargement */
  var X = {
    fr: { txt: 'Télécharger mes données (texte)', json: 'Télécharger mes données (JSON)', h: 'MES DONNÉES – GROUPE DES UTILISATEURS SQ AIR', made: 'Fichier créé le', acc: 'Compte', mail: 'Adresse mail', created: 'Compte créé le', prof: 'Profil', res: 'Résultats', sug: 'Suggestions', tir: 'Tirages au sort', none: 'aucun', yes: 'oui', no: 'non', coups: 'coups', pub: 'dans les classements' },
    en: { txt: 'Download my data (text)', json: 'Download my data (JSON)', h: 'MY DATA – SQ AIR USERS GROUP', made: 'File created on', acc: 'Account', mail: 'Email address', created: 'Account created on', prof: 'Profile', res: 'Results', sug: 'Suggestions', tir: 'Prize draws', none: 'none', yes: 'yes', no: 'no', coups: 'shots', pub: 'in the rankings' },
    de: { txt: 'Meine Daten herunterladen (Text)', json: 'Meine Daten herunterladen (JSON)', h: 'MEINE DATEN – NUTZERGRUPPE SQ AIR', made: 'Datei erstellt am', acc: 'Konto', mail: 'E-Mail-Adresse', created: 'Konto erstellt am', prof: 'Profil', res: 'Ergebnisse', sug: 'Vorschläge', tir: 'Verlosungen', none: 'keine', yes: 'ja', no: 'nein', coups: 'Schuss', pub: 'in den Ranglisten' },
    es: { txt: 'Descargar mis datos (texto)', json: 'Descargar mis datos (JSON)', h: 'MIS DATOS – GRUPO DE USUARIOS SQ AIR', made: 'Archivo creado el', acc: 'Cuenta', mail: 'Correo electrónico', created: 'Cuenta creada el', prof: 'Perfil', res: 'Resultados', sug: 'Sugerencias', tir: 'Sorteos', none: 'ninguno', yes: 'sí', no: 'no', coups: 'disparos', pub: 'en las clasificaciones' },
    it: { txt: 'Scarica i miei dati (testo)', json: 'Scarica i miei dati (JSON)', h: 'I MIEI DATI – GRUPPO DEGLI UTENTI SQ AIR', made: 'File creato il', acc: 'Account', mail: 'Indirizzo e-mail', created: 'Account creato il', prof: 'Profilo', res: 'Risultati', sug: 'Suggerimenti', tir: 'Estrazioni', none: 'nessuno', yes: 'sì', no: 'no', coups: 'colpi', pub: 'nelle classifiche' },
    pt: { txt: 'Descarregar os meus dados (texto)', json: 'Descarregar os meus dados (JSON)', h: 'OS MEUS DADOS – GRUPO DE UTILIZADORES SQ AIR', made: 'Ficheiro criado em', acc: 'Conta', mail: 'Endereço de e-mail', created: 'Conta criada em', prof: 'Perfil', res: 'Resultados', sug: 'Sugestões', tir: 'Sorteios', none: 'nenhum', yes: 'sim', no: 'não', coups: 'tiros', pub: 'nas classificações' }
  }[LANG] || null;
  if (!X) X = { txt: 'Télécharger mes données (texte)', json: 'Télécharger mes données (JSON)', h: 'MES DONNÉES – GROUPE DES UTILISATEURS SQ AIR', made: 'Fichier créé le', acc: 'Compte', mail: 'Adresse mail', created: 'Compte créé le', prof: 'Profil', res: 'Résultats', sug: 'Suggestions', tir: 'Tirages au sort', none: 'aucun', yes: 'oui', no: 'non', coups: 'coups', pub: 'dans les classements' };
  /* ---------- présentation de la page compte ---------- */
  var U = {
    fr: { since: 'Membre depuis le', member: 'Membre du groupe', todo: 'Profil à compléter', id_t: 'Identité', club_t: 'Club et pays', disc_t: 'Disciplines', pref_t: 'Préférences', req: '* champ obligatoire',
      dl_t: 'Télécharger vos données', dl_p: 'Un fichier texte facile à lire, avec les liens QR code SQ de vos séances et de leur analyse, ou un fichier JSON pour un autre logiciel.', dz_t: 'Supprimer votre compte', dz_p: 'Votre compte, votre profil et tous vos résultats seront effacés définitivement.',
      next_t: 'Enregistrer vos résultats', next_p: 'Notez vos matchs et vos entraînements pour suivre vos moyennes et vos meilleurs scores.', next_b: 'Enregistrer un résultat',
      steps: ['Indiquez votre adresse mail', 'Ouvrez le mail reçu', 'Touchez le lien : vous êtes connecté'] },
    en: { since: 'Member since', member: 'Group member', todo: 'Profile to complete', id_t: 'Identity', club_t: 'Club and country', disc_t: 'Disciplines', pref_t: 'Preferences', req: '* required field',
      dl_t: 'Download your data', dl_p: 'An easy-to-read text file, with the SQ QR code links of your sessions and their analysis, or a JSON file for other software.', dz_t: 'Delete your account', dz_p: 'Your account, your profile and all your results will be permanently erased.',
      next_t: 'Record your results', next_p: 'Log your matches and training sessions to follow your averages and best scores.', next_b: 'Record a result',
      steps: ['Enter your email address', 'Open the email you receive', 'Tap the link: you are signed in'] },
    de: { since: 'Mitglied seit', member: 'Gruppenmitglied', todo: 'Profil vervollständigen', id_t: 'Identität', club_t: 'Verein und Land', disc_t: 'Disziplinen', pref_t: 'Einstellungen', req: '* Pflichtfeld',
      dl_t: 'Deine Daten herunterladen', dl_p: 'Eine gut lesbare Textdatei mit den SQ-QR-Code-Links Ihrer Einheiten und ihrer Auswertung oder eine JSON-Datei für andere Programme.', dz_t: 'Dein Konto löschen', dz_p: 'Dein Konto, dein Profil und alle deine Ergebnisse werden endgültig gelöscht.',
      next_t: 'Ergebnisse eintragen', next_p: 'Trage deine Wettkämpfe und Trainings ein, um deine Durchschnitte und Bestwerte zu verfolgen.', next_b: 'Ergebnis eintragen',
      steps: ['Gib deine E-Mail-Adresse ein', 'Öffne die erhaltene E-Mail', 'Tippe auf den Link: Du bist angemeldet'] },
    es: { since: 'Miembro desde el', member: 'Miembro del grupo', todo: 'Perfil por completar', id_t: 'Identidad', club_t: 'Club y país', disc_t: 'Disciplinas', pref_t: 'Preferencias', req: '* campo obligatorio',
      dl_t: 'Descargar sus datos', dl_p: 'Un archivo de texto fácil de leer, con los enlaces del código QR SQ de sus sesiones y de su análisis, o un archivo JSON para otro programa.', dz_t: 'Eliminar su cuenta', dz_p: 'Su cuenta, su perfil y todos sus resultados se borrarán definitivamente.',
      next_t: 'Registrar sus resultados', next_p: 'Anote sus competiciones y entrenamientos para seguir sus medias y sus mejores puntuaciones.', next_b: 'Registrar un resultado',
      steps: ['Indique su correo electrónico', 'Abra el correo recibido', 'Toque el enlace: ya está conectado'] },
    it: { since: 'Membro dal', member: 'Membro del gruppo', todo: 'Profilo da completare', id_t: 'Identità', club_t: 'Club e paese', disc_t: 'Discipline', pref_t: 'Preferenze', req: '* campo obbligatorio',
      dl_t: 'Scarica i tuoi dati', dl_p: 'Un file di testo facile da leggere, con i link del codice QR SQ delle tue sessioni e della loro analisi, oppure un file JSON per un altro programma.', dz_t: 'Elimina il tuo account', dz_p: 'Il tuo account, il tuo profilo e tutti i tuoi risultati saranno cancellati definitivamente.',
      next_t: 'Registra i tuoi risultati', next_p: 'Annota le tue gare e i tuoi allenamenti per seguire le medie e i migliori punteggi.', next_b: 'Registra un risultato',
      steps: ['Inserisci il tuo indirizzo e-mail', 'Apri l’e-mail ricevuta', 'Tocca il link: sei connesso'] },
    pt: { since: 'Membro desde', member: 'Membro do grupo', todo: 'Perfil por completar', id_t: 'Identidade', club_t: 'Clube e país', disc_t: 'Disciplinas', pref_t: 'Preferências', req: '* campo obrigatório',
      dl_t: 'Descarregar os seus dados', dl_p: 'Um ficheiro de texto fácil de ler, com as ligações do código QR SQ das suas sessões e da sua análise, ou um ficheiro JSON para outro programa.', dz_t: 'Apagar a sua conta', dz_p: 'A sua conta, o seu perfil e todos os seus resultados serão apagados definitivamente.',
      next_t: 'Registar os seus resultados', next_p: 'Registe as suas provas e treinos para acompanhar as suas médias e melhores pontuações.', next_b: 'Registar um resultado',
      steps: ['Indique o seu e-mail', 'Abra o e-mail recebido', 'Toque no link: está ligado'] }
  };
  U = U[LANG] || U.fr;
  var DISC = ['pistolet_10m', 'carabine_10m', 'pistolet_vitesse_10m', 'pistolet_standard_10m', 'autre'];
  var DLAB = { pistolet_10m: L.p10, carabine_10m: L.c10, pistolet_vitesse_10m: L.pv, pistolet_standard_10m: L.ps, autre: L.autre };
  var PAYS = ['FR', 'DE', 'BE', 'CH', 'LU', 'ES', 'IT', 'PT', 'GB', 'NL', 'AT', 'US', 'CA'];
  var LANGS = { fr: 'Français', en: 'English', de: 'Deutsch', es: 'Español', it: 'Italiano', pt: 'Português' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s) { return root.querySelector(s); }
  function msg(el, text, ok) { el.textContent = text; el.className = 'sqg-msg ' + (ok ? 'ok' : 'ko'); }
  function errText(e) { return (e && (e.message || e.error_description)) || String(e); }
  function paysName(c) { try { return new Intl.DisplayNames([LANG], { type: 'region' }).of(c); } catch (e) { return c; } }
  function fmtDate(d) { try { return new Date(d + 'T12:00:00').toLocaleDateString(LANG); } catch (e) { return d; } }
  function download(name, text, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------- styles ---------- */
  var st = document.createElement('style');
  st.textContent = '#sqg-app{margin-top:1.2rem}.sqg-card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:1.1rem 1.2rem;margin-bottom:1rem;box-shadow:0 1px 2px rgba(27,36,48,.06)}' +
    '.sqg-card h2{margin:.1rem 0 .6rem;font-size:1.25rem}.sqg-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.8rem}.sqg-f label{display:flex;flex-direction:column;gap:.25rem;font-size:.85rem;font-weight:600;color:var(--mut)}' +
    '.sqg-f input,.sqg-f select,.sqg-f textarea{font:inherit;font-size:1rem;font-weight:400;color:var(--txt);padding:.55rem .7rem;border:1px solid var(--line);border-radius:10px;background:var(--bg)}.sqg-f .full{grid-column:1/-1}' +
    '.sqg-chk{display:flex!important;flex-direction:row!important;align-items:flex-start;gap:.55rem!important;font-weight:400!important;color:var(--txt)!important;font-size:.95rem!important}.sqg-chk input{margin-top:.25rem;width:1.1rem;height:1.1rem;flex:none}' +
    '.sqg-discs{display:flex;flex-wrap:wrap;gap:.4rem .9rem}.sqg-btn{font:inherit;font-weight:600;border:0;border-radius:99px;padding:.6rem 1.2rem;background:var(--acc);color:#fff;cursor:pointer}.sqg-btn.sec{background:var(--card);color:var(--txt);border:1px solid var(--line)}.sqg-btn.danger{background:#c62828}' +
    '.sqg-row{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;margin-top:.9rem}.sqg-msg{font-weight:600}.sqg-msg.ok{color:#2e7d32}.sqg-msg.ko{color:#c62828}.sqg-who{color:var(--mut);font-size:.9rem}.sqg-sp{flex:1}' +
    '.sqg-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:.6rem;margin:.4rem 0 1rem}.sqg-stat{border:1px solid var(--line);border-radius:12px;padding:.6rem .8rem;background:var(--bg)}.sqg-stat small{display:block;color:var(--mut);font-size:.75rem;text-transform:uppercase;letter-spacing:.05em}.sqg-stat b{font-size:1.15rem}' +
    '.sqg-tbl{width:100%;border-collapse:collapse;font-size:.92rem}.sqg-tbl th,.sqg-tbl td{border-bottom:1px solid var(--line);padding:.45rem .4rem;text-align:left}.sqg-tbl th{font-size:.75rem;text-transform:uppercase;letter-spacing:.05em;color:var(--mut)}.sqg-tbl td.n{text-align:right;font-variant-numeric:tabular-nums;font-weight:600}' +
    '.sqg-x{background:none;border:0;color:var(--mut);cursor:pointer;font-size:1rem}.sqg-x:hover{color:#c62828}.sqg-note{font-size:.85rem;color:var(--mut);margin-top:.8rem}@media(max-width:600px){.sqg-tbl .hide-s{display:none}}';
  document.head.appendChild(st);

  var st2 = document.createElement('style');
  st2.textContent = '.sqg-keep{display:flex;gap:.55rem;align-items:flex-start;flex-basis:100%;margin-top:.2rem;font-size:.92rem;cursor:pointer}.sqg-keep input{width:1.15rem;height:1.15rem;margin-top:.15rem;accent-color:var(--acc);flex:none}.sqg-keep small{display:block;color:var(--mut);font-size:.8rem}.sqg-off{background:#fff4e0;border:1px solid #f0c674;border-radius:12px;padding:.6rem .9rem;margin:-.4rem 0 1rem;font-weight:600}.sqg-pend{color:#b26a00;font-size:.8rem;font-weight:600}' + '#sqg-app{max-width:1100px;margin:1.2rem auto 0;padding:0 1rem;box-sizing:border-box}.sqg-mails{margin:.4rem 0 0}.sqg-mails small{color:var(--mut)}.sqg-mail,.sqg-mail-x{background:none;border:0;padding:0;font:inherit;color:var(--acc);text-decoration:underline;cursor:pointer}.sqg-mail-x{color:var(--mut)}#enregistrer #sqg-app{max-width:none;margin:0 0 1rem;padding:0}#enregistrer #sqg-auto{margin:0 0 .5rem}.sqg-etat-ok{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem .8rem;background:#e8f5e9;border:1px solid #a5d6a7;color:#1b5e20;border-radius:12px;padding:.6rem .9rem;margin:0;font-weight:600}.sqg-etat-ok span{flex:1;min-width:14rem}.sqg-etat-ok small{font-weight:400;color:#2e7d32}.sqg-etat-ok a{white-space:nowrap}.sqg-etat-in{margin:0;max-width:none!important;width:auto}.sqg-etat-in p{margin:0 0 .6rem}.sqg-f{align-items:end}.sqg-chk input,.sqg-prefs input{accent-color:var(--acc)}.sqg-acct{display:flex;align-items:center;gap:1rem;flex-wrap:wrap;background:linear-gradient(135deg,color-mix(in srgb,var(--acc) 12%,var(--card)),var(--card));border:1px solid var(--line);border-radius:16px;padding:1rem 1.2rem;margin-bottom:1rem}' +
    '.sqg-av{width:3.2rem;height:3.2rem;border-radius:50%;background:var(--acc);color:#fff;display:grid;place-items:center;font-size:1.4rem;font-weight:700;flex:none;text-transform:uppercase}' +
    '.sqg-acct-t{flex:1;min-width:12rem}.sqg-acct-t b{display:block;font-size:1.15rem;line-height:1.25}.sqg-acct-t small{display:block;color:var(--mut);font-size:.85rem;overflow-wrap:anywhere}' +
    '.sqg-badge{display:inline-block;margin-top:.3rem;font-size:.72rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:.15rem .55rem;border-radius:99px;background:#e6f4ea;color:#2e7d32}.sqg-badge.todo{background:#fff4e5;color:#a15c00}' +
    '.sqg-card h2{display:flex;align-items:center;gap:.5rem}.sqg-sec{grid-column:1/-1;margin:.6rem 0 -.2rem;padding-top:.7rem;border-top:1px solid var(--line);font-size:.78rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--acc)}.sqg-sec.first{border-top:0;padding-top:0;margin-top:0}' +
    '.sqg-pills{display:flex;flex-wrap:wrap;gap:.5rem}.sqg-pill{display:inline-flex!important;flex-direction:row!important;align-items:center;gap:.4rem!important;padding:.45rem .85rem;border:1px solid var(--line);border-radius:99px;background:var(--bg);cursor:pointer;font-weight:600!important;color:var(--txt)!important;font-size:.92rem!important}' +
    '.sqg-pill input{width:1rem;height:1rem;margin:0;accent-color:var(--acc)}.sqg-pill:has(input:checked){border-color:var(--acc);background:color-mix(in srgb,var(--acc) 12%,var(--card))}' +
    '.sqg-prefs{grid-column:1/-1;display:grid;gap:.6rem;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:.8rem .9rem}.sqg-req{font-size:.8rem;color:var(--mut);margin:.6rem 0 0}' +
    '.sqg-cta{display:flex;align-items:center;gap:1rem;flex-wrap:wrap}.sqg-cta-i{font-size:1.8rem;flex:none}.sqg-cta-t{flex:1;min-width:14rem}.sqg-cta-t h2{margin:0 0 .2rem}.sqg-cta-t p{margin:0;color:var(--mut)}a.sqg-btn{text-decoration:none;display:inline-block}' +
    '.sqg-sub{border:1px solid var(--line);border-radius:12px;padding:.8rem .9rem;margin-top:.8rem}.sqg-sub h3{margin:0 0 .25rem;font-size:1rem}.sqg-sub p{margin:0;color:var(--mut);font-size:.92rem}.sqg-sub .sqg-row{margin-top:.7rem}' +
    '.sqg-sub.dz{border-color:#f1c4c4;background:#fdf3f3}.sqg-sub.dz h3{color:#c62828}' +
    '.sqg-login{max-width:36rem}.sqg-steps{list-style:none;padding:0;margin:.8rem 0 1rem;display:grid;gap:.5rem;counter-reset:s}.sqg-steps li{counter-increment:s;display:flex;align-items:center;gap:.6rem}' +
    '.sqg-steps li:before{content:counter(s);width:1.7rem;height:1.7rem;border-radius:50%;background:color-mix(in srgb,var(--acc) 15%,var(--card));color:var(--acc);font-weight:700;display:grid;place-items:center;flex:none;font-size:.9rem}' +
    '.sqg-inline{display:flex;gap:.6rem;flex-wrap:wrap;align-items:flex-end}.sqg-inline label{flex:1;min-width:14rem}';
  document.head.appendChild(st2);

  /* ---------- état ---------- */
  var user = null, membre = null, OFF = false;
  function render(html) { root.innerHTML = html + '<p class="sqg-note">🔒 ' + esc(L.priv) + '</p>'; status(); }
  function status() {
    try { if (membre && membre.pseudo) localStorage.setItem('mts-sqg-pseudo', membre.pseudo); else if (!user) localStorage.removeItem('mts-sqg-pseudo'); } catch (e) {}
    if (window.MTS_SQG_STATUS) window.MTS_SQG_STATUS();
  }

  function ETAT() {
    var T = { fr: { ok: 'Vos matchs s’enregistrent automatiquement dans votre compte SQ Air.', acct: 'Mon compte', in: 'Connectez-vous pour garder vos matchs dans votre compte SQ Air : indiquez votre adresse mail, vous recevrez un lien de connexion.' },
      en: { ok: 'Your matches are saved automatically to your SQ Air account.', acct: 'My account', in: 'Log in to keep your matches in your SQ Air account: enter your email address and you will receive a login link.' },
      de: { ok: 'Ihre Wettkämpfe werden automatisch in Ihrem SQ-Air-Konto gespeichert.', acct: 'Mein Konto', in: 'Melden Sie sich an, um Ihre Wettkämpfe in Ihrem SQ-Air-Konto zu behalten: Geben Sie Ihre E-Mail-Adresse ein, Sie erhalten einen Anmeldelink.' },
      es: { ok: 'Sus matches se guardan automáticamente en su cuenta SQ Air.', acct: 'Mi cuenta', in: 'Inicie sesión para conservar sus matches en su cuenta SQ Air: indique su correo y recibirá un enlace de conexión.' },
      it: { ok: 'Le tue gare vengono salvate automaticamente nel tuo account SQ Air.', acct: 'Il mio account', in: 'Accedi per conservare le tue gare nel tuo account SQ Air: indica il tuo indirizzo email e riceverai un link di accesso.' },
      pt: { ok: 'As suas provas são guardadas automaticamente na sua conta SQ Air.', acct: 'A minha conta', in: 'Inicie sessão para guardar as suas provas na sua conta SQ Air: indique o seu e-mail e receberá uma ligação de acesso.' } };
    return T[LANG] || T.fr;
  }
  var MAILK = 'mts-sqg-mails';
  function viewLogin() {
    var mails = (ls(MAILK) || []).filter(function (x) { return typeof x === 'string' && x; }).slice(0, 5);
    var MW = ({ fr: { rem: 'Adresses déjà saisies', forget: 'Oublier ces adresses' }, en: { rem: 'Addresses already entered', forget: 'Forget these addresses' },
      de: { rem: 'Bereits eingegebene Adressen', forget: 'Diese Adressen vergessen' }, es: { rem: 'Direcciones ya introducidas', forget: 'Olvidar estas direcciones' },
      it: { rem: 'Indirizzi già inseriti', forget: 'Dimentica questi indirizzi' }, pt: { rem: 'Endereços já introduzidos', forget: 'Esquecer estes endereços' } })[LANG] || { rem: 'Adresses déjà saisies', forget: 'Oublier ces adresses' };
    render((PAGE === 'match' ? '<div class="sqg-card sqg-login sqg-etat-in"><p><b>🔒 ' + esc(ETAT().in) + '</b></p>' : '<div class="sqg-card sqg-login"><h2>✉️ ' + esc(L.login_t) + '</h2><p>' + esc(L.login_p) + '</p><ol class="sqg-steps">' + U.steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>') +
      '<form id="sqg-login" class="sqg-f sqg-inline"><label>' + esc(L.email) + '<input type="email" id="sqg-email" required autocomplete="email" inputmode="email" list="sqg-mails" value="' + esc(mails[0] || '') + '"></label><datalist id="sqg-mails">' + mails.map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist><button class="sqg-btn">' + esc(L.send) + '</button></form>' +
      (mails.length ? '<p class="sqg-mails"><small>' + esc(MW.rem) + ' : ' + mails.map(function (x) { return '<button type="button" class="sqg-mail" data-m="' + esc(x) + '">' + esc(x) + '</button>'; }).join(' ') + ' · <button type="button" class="sqg-mail-x" id="sqg-mail-x">' + esc(MW.forget) + '</button></small></p>' : '') +
      '<div class="sqg-row"><span id="sqg-m" class="sqg-msg"></span></div></div>');
    root.querySelectorAll('.sqg-mail').forEach(function (bt) { bt.addEventListener('click', function () { $('#sqg-email').value = bt.getAttribute('data-m'); $('#sqg-email').focus(); }); });
    if ($('#sqg-mail-x')) $('#sqg-mail-x').addEventListener('click', function () { ls(MAILK, null); viewLogin(); });
    $('#sqg-login').addEventListener('submit', function (e) {
      e.preventDefault(); var em = $('#sqg-email').value.trim().toLowerCase();
      if (em) ls(MAILK, [em].concat((ls(MAILK) || []).filter(function (x) { return x !== em; })).slice(0, 5));
      var m = $('#sqg-m'), b = root.querySelector('#sqg-login button.sqg-btn'); b.disabled = true; m.textContent = '…'; m.className = 'sqg-msg';
      sb.auth.signInWithOtp({ email: $('#sqg-email').value.trim(), options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true } }).then(function (r) {
        b.disabled = false; if (r.error) msg(m, L.err + errText(r.error)); else msg(m, L.sent, true);
      });
    });
  }

  function header() {
    var nm = (membre && membre.pseudo) || user.email, since = '';
    try { since = new Date(user.created_at).toLocaleDateString(LANG, { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
    return '<div class="sqg-acct"><span class="sqg-av" aria-hidden="true">' + esc(nm.charAt(0)) + '</span><div class="sqg-acct-t"><b>' + esc(nm) + '</b><small>' + (nm !== user.email ? esc(user.email) + (since ? ' · ' : '') : '') + (since ? esc(U.since) + ' ' + esc(since) : '') + '</small>' +
      '<span class="sqg-badge' + (membre ? '' : ' todo') + '">' + esc(membre ? U.member : U.todo) + '</span></div><button type="button" class="sqg-btn sec" id="sqg-out">' + esc(L.logout) + '</button>' +
      '<label class="sqg-keep" title="' + esc(K.keep_p) + '"><input type="checkbox" id="sqg-keep"' + (keep() ? ' checked' : '') + '><span><b>' + esc(K.keep) + '</b><small>' + esc(K.keep_p) + '</small></span></label></div>' +
      (OFF ? '<p class="sqg-off">📶 ' + esc(K.off) + '</p>' : '');
  }
  function bindHeader() {
    $('#sqg-keep').addEventListener('change', function () {
      try { localStorage.setItem(KEEPK, this.checked ? '1' : '0'); var v = localStorage.getItem(SKEY) || sessionStorage.getItem(SKEY); if (v) STORE.setItem(SKEY, v); } catch (e) {}
      if (window.MTS_SQG_STATUS) window.MTS_SQG_STATUS();
    });
    $('#sqg-out').addEventListener('click', function () { sb.auth.signOut({ scope: OFF ? 'local' : 'global' }).then(function () { ls(MK, null); ls(HK, null); user = null; membre = null; try { localStorage.removeItem('mts-sqg-pseudo'); } catch (e) {} start(); }); }); }

  function profileForm(isNew) {
    var m = membre || { pays: LANG === 'de' ? 'DE' : 'FR', langue: LANG, disciplines: [] };
    var pays = PAYS.indexOf(m.pays) < 0 && m.pays ? PAYS.concat([m.pays]) : PAYS;
    return '<div class="sqg-card"><h2>👤 ' + esc(L.prof_t) + '</h2>' + (isNew ? '<p>' + esc(L.prof_new) + '</p>' : '') + '<form id="sqg-prof" class="sqg-f">' +
      '<div class="sqg-sec first">' + esc(U.id_t) + '</div>' +
      '<label>' + esc(L.pseudo) + ' *<input id="f-pseudo" required minlength="2" maxlength="30" value="' + esc(m.pseudo) + '"></label>' +
      '<label>' + esc(L.prenom) + '<input id="f-prenom" maxlength="60" autocomplete="given-name" value="' + esc(m.prenom) + '"></label>' +
      '<label>' + esc(L.nom) + '<input id="f-nom" maxlength="60" autocomplete="family-name" value="' + esc(m.nom) + '"></label>' +
      '<div class="sqg-sec">' + esc(U.club_t) + '</div>' +
      '<label>' + esc(L.club) + '<input id="f-club" maxlength="120" value="' + esc(m.club) + '"></label>' +
      '<label class="sqg-clubmail">' + esc(L.clubmail) + '<input id="f-clubmail" type="email" maxlength="120" autocomplete="off" inputmode="email" placeholder="contact@club.fr" value="' + esc(m.club_email) + '"></label>' +
      '<label class="sqg-clubweb">' + esc(L.clubweb) + '<input id="f-clubweb" type="url" maxlength="200" autocomplete="off" inputmode="url" placeholder="https://www.monclub.fr" value="' + esc(m.club_site) + '"></label>' +
      '<label>' + esc(L.pays) + '<select id="f-pays">' + pays.map(function (c) { return '<option value="' + c + '"' + (c === m.pays ? ' selected' : '') + '>' + esc(paysName(c)) + '</option>'; }).join('') + '</select></label>' +
      '<label>' + esc(L.langue) + '<select id="f-langue">' + Object.keys(LANGS).map(function (c) { return '<option value="' + c + '"' + (c === m.langue ? ' selected' : '') + '>' + LANGS[c] + '</option>'; }).join('') + '</select></label>' +
      '<div class="sqg-sec">' + esc(U.disc_t) + '</div>' +
      '<div class="full" role="group" aria-label="' + esc(L.disc) + '"><div class="sqg-pills">' +
      DISC.map(function (d) { return '<label class="sqg-pill"><input type="checkbox" name="disc" value="' + d + '"' + ((m.disciplines || []).indexOf(d) >= 0 ? ' checked' : '') + '>' + esc(DLAB[d]) + '</label>'; }).join('') + '</div></div>' +
      '<div class="sqg-sec">' + esc(U.pref_t) + '</div><div class="sqg-prefs">' +
      '<label class="sqg-chk"><input type="checkbox" id="f-age"' + (m.age_ok ? ' checked' : '') + '>' + esc(L.age) + ' *</label>' +
      '<label class="sqg-chk"><input type="checkbox" id="f-mails"' + (m.accepte_mails ? ' checked' : '') + '>' + esc(L.mails) + '</label>' +
      '<label class="sqg-chk"><input type="checkbox" id="f-classt"' + (m.classement_public ? ' checked' : '') + '>' + esc(L.classt) + '</label></div>' +
      '</form><p class="sqg-req">' + esc(U.req) + '</p><div class="sqg-row"><button class="sqg-btn" form="sqg-prof">' + esc(L.save) + '</button><span id="sqg-pm" class="sqg-msg"></span></div></div>';
  }
  function bindProfile(after) {
    $('#sqg-prof').addEventListener('submit', function (e) {
      e.preventDefault(); var pm = $('#sqg-pm');
      if (!$('#f-age').checked) { msg(pm, L.age_req); return; }
      var row = { id: user.id, pseudo: $('#f-pseudo').value.trim(), prenom: $('#f-prenom').value.trim() || null, nom: $('#f-nom').value.trim() || null, club: $('#f-club').value.trim() || null,
        pays: $('#f-pays').value, langue: $('#f-langue').value, disciplines: Array.prototype.map.call(root.querySelectorAll('input[name=disc]:checked'), function (x) { return x.value; }),
        age_ok: true, accepte_mails: $('#f-mails').checked, classement_public: $('#f-classt').checked };
      var cm = $('#f-clubmail'); if (cm && !cm.checkValidity()) { msg(pm, cm.validationMessage); cm.focus(); return; }
      if (cm) row.club_email = cm.value.trim() || null;
      var cw = $('#f-clubweb');
      if (cw) { var u = cw.value.trim(); if (u && !/^https?:\/\//i.test(u)) { u = 'https://' + u; cw.value = u; } if (u && !cw.checkValidity()) { msg(pm, cw.validationMessage); cw.focus(); return; } row.club_site = u || null; }
      function save(rw) { return membre ? sb.from('membres').update(rw).eq('id', user.id).select().single() : sb.from('membres').insert(rw).select().single(); }
      var q = save(row).then(function (r) {
        /* colonne club_email ou club_site absente de la base : on enregistre le reste du profil */
        var em = (r.error && ((r.error.message || '') + (r.error.details || ''))) || '';
        if (/club_email|club_site/.test(em) && ('club_email' in row || 'club_site' in row)) { if (/club_email/.test(em)) delete row.club_email; if (/club_site/.test(em)) delete row.club_site; return save(row).then(function (r2) { var e2 = (r2.error && ((r2.error.message || '') + (r2.error.details || ''))) || ''; if (/club_email|club_site/.test(e2)) { delete row.club_email; delete row.club_site; return save(row); } return r2; }); }
        return r;
      });
      q.then(function (r) {
        if (r.error) { msg(pm, r.error.code === '23505' ? L.pseudo_taken : L.err + errText(r.error)); return; }
        var wasNew = !membre; membre = r.data; ls(MK, membre); status(); msg(pm, L.saved, true); if (after && (wasNew || $('#sqg-pdlg'))) { profSaved = !wasNew; after(); }
      });
    });
  }

  var profSaved = false;
  function PV() {
    return ({ fr: { edit: 'Modifier mon profil', close: 'Fermer' }, en: { edit: 'Edit my profile', close: 'Close' }, es: { edit: 'Modificar mi perfil', close: 'Cerrar' },
      de: { edit: 'Mein Profil bearbeiten', close: 'Schließen' }, it: { edit: 'Modifica il mio profilo', close: 'Chiudi' }, pt: { edit: 'Alterar o meu perfil', close: 'Fechar' } })[LANG] || { edit: 'Modifier mon profil', close: 'Fermer' };
  }
  function profileView() {
    var m = membre || {}, P = PV();
    function row(k, v) { return v ? '<div class="sqg-pv-r"><dt>' + esc(k) + '</dt><dd>' + v + '</dd></div>' : ''; }
    function link(u, t) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(t || u) + '</a>'; }
    var disc = (m.disciplines || []).map(function (d) { return esc(DLAB[d] || d); }).join(', ');
    var prefs = [m.accepte_mails ? esc(L.mails) : '', m.classement_public ? esc(L.classt) : ''].filter(Boolean).map(function (x) { return '✓ ' + x; }).join('<br>');
    var saved = profSaved; profSaved = false;
    return '<div class="sqg-card sqg-pv"><div class="sqg-row" style="margin:0"><h2 style="margin:0">👤 ' + esc(L.prof_t) + '</h2><span class="sqg-sp"></span>' +
      '<button type="button" class="sqg-btn" id="sqg-pedit">✏️ ' + esc(P.edit) + '</button></div>' +
      (saved ? '<p class="sqg-msg ok">' + esc(L.saved) + '</p>' : '') +
      '<div class="sqg-sec first">' + esc(U.id_t) + '</div><dl class="sqg-pv-l">' +
      row(L.pseudo, esc(m.pseudo)) + row(L.prenom, esc(m.prenom)) + row(L.nom, esc(m.nom)) + '</dl>' +
      '<div class="sqg-sec">' + esc(U.club_t) + '</div><dl class="sqg-pv-l">' +
      row(L.club, esc(m.club)) + row(L.clubmail, m.club_email ? link('mailto:' + m.club_email, m.club_email) : '') + row(L.clubweb, m.club_site ? link(m.club_site) : '') +
      row(L.pays, m.pays ? esc(paysName(m.pays)) : '') + row(L.langue, esc(LANGS[m.langue] || m.langue)) + '</dl>' +
      (disc ? '<div class="sqg-sec">' + esc(U.disc_t) + '</div><p>' + disc + '</p>' : '') +
      (prefs ? '<div class="sqg-sec">' + esc(U.pref_t) + '</div><p>' + prefs + '</p>' : '') +
      '<style>.sqg-pv-l{display:grid;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));gap:.4rem 1rem;margin:.2rem 0 .6rem}.sqg-pv-r dt{font-size:.8rem;color:var(--mut,#5b6675)}.sqg-pv-r dd{margin:0;font-weight:600;overflow-wrap:anywhere}' +
      'dialog.sqg-dlg{width:min(760px,calc(100% - 1.5rem));max-height:calc(100vh - 2rem);border:0;border-radius:18px;padding:0;background:var(--bg,#eef1f4)}dialog.sqg-dlg::backdrop{background:rgba(15,20,28,.55)}' +
      'dialog.sqg-dlg .sqg-card{margin:0;box-shadow:none}.sqg-dlg-x{position:sticky;top:.6rem;float:right;margin:.6rem .6rem 0 0;z-index:2}</style></div>';
  }
  function bindProfileView() {
    var d = $('#sqg-pdlg'), b = $('#sqg-pedit'), x = $('#sqg-pclose'); if (!d || !b) return;
    b.addEventListener('click', function () { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); var f = $('#f-pseudo'); if (f) f.focus(); });
    if (x) x.addEventListener('click', function () { if (d.close) d.close(); else d.removeAttribute('open'); });
    d.addEventListener('click', function (e) { if (e.target === d && d.close) d.close(); });
  }

  function fixSq(u){try{var m=/[?&]s=([^&#]*)/.exec(u||'');if(!m)return u;var r=decodeURIComponent(m[1].replace(/\+/g,'%2B')).replace(/ /g,'+');return 'https://sqm.app/s?s='+encodeURIComponent(r)}catch(e){return u}}
  function QRL() {
    return ({ fr: { qr: 'Lien du QR code SQ', ana: 'Analyse de la séance' }, en: { qr: 'SQ QR code link', ana: 'Session analysis' }, es: { qr: 'Enlace del código QR SQ', ana: 'Análisis de la sesión' },
      de: { qr: 'Link des SQ-QR-Codes', ana: 'Auswertung der Einheit' }, it: { qr: 'Link del codice QR SQ', ana: 'Analisi della sessione' }, pt: { qr: 'Ligação do código QR SQ', ana: 'Análise da sessão' } })[LANG] || { qr: 'Lien du QR code SQ', ana: 'Analyse de la séance' };
  }

  function LIB() {
    return ({ fr: { p: 'Vos matchs et entraînements enregistrés se gèrent dans votre bibliothèque : liste, recherche, dossiers, doublons, export et sauvegarde.', b: 'Gérer ma bibliothèque de matchs' },
      en: { p: 'Your saved matches and training sessions are managed in your library: list, search, folders, duplicates, export and back-up.', b: 'Manage my match library' },
      de: { p: 'Deine gespeicherten Wettkämpfe und Trainings verwaltest du in deiner Bibliothek: Liste, Suche, Ordner, Doppelte, Export und Sicherung.', b: 'Meine Wettkampfbibliothek verwalten' },
      es: { p: 'Sus matches y entrenamientos guardados se gestionan en su biblioteca: lista, búsqueda, carpetas, duplicados, exportación y copia de seguridad.', b: 'Gestionar mi biblioteca de matches' },
      it: { p: 'Le tue gare e i tuoi allenamenti salvati si gestiscono nella tua biblioteca: elenco, ricerca, cartelle, doppioni, esportazione e salvataggio.', b: 'Gestire la mia biblioteca di gare' },
      pt: { p: 'As suas provas e treinos guardados gerem-se na sua biblioteca: lista, pesquisa, pastas, duplicados, exportação e cópia de segurança.', b: 'Gerir a minha biblioteca de provas' } })[LANG] || { p: '', b: 'Ma bibliothèque de matchs' };
  }

  function viewCompte() {
    render(header() + (membre ?
      '<div class="sqg-card sqg-cta"><span class="sqg-cta-i" aria-hidden="true">🎯</span><div class="sqg-cta-t"><h2>' + esc(U.next_t) + '</h2><p>' + esc(U.next_p) + '</p></div><a class="sqg-btn" href="' + BASE + 'enregistrer-match.html">' + esc(U.next_b) + ' →</a><div class="sqg-cta-h" style="flex-basis:100%;width:100%"><p style="margin:.2rem 0 .6rem">' + esc(LIB().p) + '</p><a class="sqg-btn sec" href="' + BASE + 'bibliotheque-matchs.html">🗂️ ' + esc(LIB().b) + ' →</a></div></div>' : '') + (membre ? profileView() + '<dialog id="sqg-pdlg" class="sqg-dlg" aria-label="' + esc(L.prof_t) + '"><button type="button" class="sqg-btn sec sqg-dlg-x" id="sqg-pclose">✕ ' + esc(PV().close) + '</button>' + profileForm(false) + '</dialog>' : profileForm(true)) + (membre ?
      '<div class="sqg-card"><h2>🗂️ ' + esc(L.data_t) + '</h2><p>' + esc(L.data_p) + '</p>' +
      '<div class="sqg-sub"><h3>' + esc(U.dl_t) + '</h3><p>' + esc(U.dl_p) + '</p><div class="sqg-row"><button type="button" class="sqg-btn sec" id="sqg-txt">⬇ ' + esc(X.txt) + '</button><button type="button" class="sqg-btn sec" id="sqg-exp">⬇ ' + esc(X.json) + '</button></div></div>' +
      '<div class="sqg-sub dz"><h3>' + esc(U.dz_t) + '</h3><p>' + esc(U.dz_p) + '</p><div class="sqg-row"><button type="button" class="sqg-btn danger" id="sqg-del">' + esc(L.del) + '</button><span id="sqg-dm" class="sqg-msg"></span></div></div></div>' : ''));
    bindHeader(); bindProfile(viewCompte); bindProfileView();
    if (membre && $('#sqg-hist')) mountHist();
    if (OFF) { Array.prototype.forEach.call(root.querySelectorAll('#sqg-prof input,#sqg-prof select,#sqg-prof button,button[form=sqg-prof],#sqg-txt,#sqg-exp,#sqg-del'), function (x) { x.disabled = true; }); var pf = $('#sqg-prof'); if (pf) pf.insertAdjacentHTML('beforebegin', '<p class="sqg-msg ko">' + esc(K.off_prof) + '</p>'); }
    if (!membre) return;
    function getAll() {
      return Promise.all([sb.from('membres').select('*').eq('id', user.id), sb.from('resultats').select('*').eq('membre_id', user.id).order('jour'), sb.from('suggestions').select('*').eq('membre_id', user.id), sb.from('tirages').select('*'), sb.from('bibliotheques').select('donnees, maj').eq('membre_id', user.id)]);
    }
    $('#sqg-exp').addEventListener('click', function () {
      getAll().then(function (r) {
        download('mes-donnees-groupe-sq-air.json', JSON.stringify({ compte: { email: user.email, cree_le: user.created_at }, membre: r[0].data, resultats: r[1].data, suggestions: r[2].data, tirages: r[3].data, bibliotheque: (r[4] && !r[4].error && r[4].data && r[4].data[0]) || null }, null, 2), 'application/json');
      });
    });
    $('#sqg-txt').addEventListener('click', function () {
      getAll().then(function (r) {
        var m = (r[0].data && r[0].data[0]) || {}, res = r[1].data || [], sug = r[2].data || [], tir = r[3].data || [];
        function yn(v) { return v ? X.yes : X.no; }
        function dt(v) { try { return new Date(v).toLocaleDateString(LANG); } catch (e) { return v || ''; } }
        function title(t) { return ['', t.toUpperCase(), new Array(t.length + 1).join('-')]; }
        function generic(list) {
          if (!list.length) return ['  ' + X.none];
          return list.map(function (o) { return '  • ' + Object.keys(o).filter(function (k) { return o[k] != null && o[k] !== '' && !/^(id|membre_id)$/.test(k); }).map(function (k) { return k + ' : ' + (typeof o[k] === 'object' ? JSON.stringify(o[k]) : o[k]); }).join(' · '); });
        }
        var out = [X.h, new Array(X.h.length + 1).join('='), X.made + ' ' + new Date().toLocaleString(LANG)]
          .concat(title(X.acc), ['  ' + X.mail + ' : ' + user.email, '  ' + X.created + ' ' + dt(user.created_at)])
          .concat(title(X.prof), [
            '  ' + L.pseudo + ' : ' + (m.pseudo || ''), '  ' + L.prenom + ' : ' + (m.prenom || ''), '  ' + L.nom + ' : ' + (m.nom || ''), '  ' + L.club + ' : ' + (m.club || ''), '  ' + L.clubmail + ' : ' + (m.club_email || ''), '  ' + L.clubweb + ' : ' + (m.club_site || ''),
            '  ' + L.pays + ' : ' + (m.pays ? paysName(m.pays) : ''), '  ' + L.langue + ' : ' + (LANGS[m.langue] || m.langue || ''),
            '  ' + L.disc + ' : ' + ((m.disciplines || []).map(function (d) { return DLAB[d] || d; }).join(', ') || X.none),
            '  ' + L.mails + ' ' + yn(m.accepte_mails), '  ' + L.classt + ' ' + yn(m.classement_public)])
          .concat(title(X.res + ' (' + res.length + ')'), res.length ? res.map(function (x) {
            return '  ' + fmtDate(x.jour) + ' – ' + (x.type === 'match' ? L.match : L.entr) + ' – ' + (DLAB[x.discipline] || x.discipline) + ' – ' + x.nb_coups + ' ' + X.coups + ' – ' + (+x.score).toLocaleString(LANG, { minimumFractionDigits: x.decimal ? 1 : 0, maximumFractionDigits: x.decimal ? 1 : 0 }) +
              (x.competition ? ' – ' + x.competition : '') + (x.public ? ' – ' + X.pub : '') + (x.notes ? '\r\n      ' + String(x.notes).replace(/[\r\n]+/g, ' ') : '') +
              (x.lien_sq ? '\r\n      ' + QRL().qr + ' : ' + fixSq(x.lien_sq) + (function () { var q = ''; try { q = (new URL(x.lien_sq).searchParams.get('s') || '').replace(/ /g, '+'); } catch (e) {} return q ? '\r\n      ' + QRL().ana + ' : https://sq.montirsportif.com/' + (LANG === 'fr' ? '' : LANG + '/') + 'analyser-seance.html?s=' + encodeURIComponent(q) : ''; })() : '');
          }) : ['  ' + X.none])
          .concat(title(X.sug), generic(sug)).concat(title(X.tir), generic(tir));
        download('mes-donnees-groupe-sq-air.txt', '﻿' + out.join('\r\n') + '\r\n', 'text/plain;charset=utf-8');
      });
    });
    $('#sqg-del').addEventListener('click', function () {
      if (!confirm(L.del_c)) return;
      sb.rpc('supprimer_mon_compte').then(function (r) {
        if (r.error) { msg($('#sqg-dm'), L.err + errText(r.error)); return; }
        sb.auth.signOut().then(function () { membre = null; user = null; try { localStorage.removeItem('mts-sqg-pseudo'); } catch (e) {} render('<div class="sqg-card"><p class="sqg-msg ok">' + esc(L.del_ok) + '</p></div>'); });
      });
    });
  }

  function viewMatch() {
    if (!membre) { render(header() + '<div class="sqg-card"><p>' + esc(L.need_prof) + '</p></div>' + profileForm(true)); bindHeader(); bindProfile(viewMatch); return; }
    var today = new Date(); var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    var d0 = (membre.disciplines && membre.disciplines[0]) || 'pistolet_10m';
    var E = ETAT();
    render('<p class="sqg-etat-ok">✅ <span>' + esc(E.ok) + ' <small>(' + esc((membre && membre.pseudo) || user.email) + ')</small></span> <a href="' + BASE + 'gerer-compte.html">' + esc(E.acct) + ' →</a></p>' +
      (OFF ? '<p class="sqg-off">📶 ' + esc(K.off) + '</p>' : ''));
    if ($('#r-dec')) $('#r-dec').addEventListener('change', function () { $('#r-score').step = this.checked ? '0.1' : '1'; });
    if ($('#sqg-res')) $('#sqg-res').addEventListener('submit', function (e) {
      e.preventDefault(); var rm = $('#sqg-rm'), n = +$('#r-coups').value, s = +$('#r-score').value, dec = $('#r-dec').checked;
      if (s > n * (dec ? 10.9 : 10)) { msg(rm, L.score_max); return; }
      var row = { jour: $('#r-jour').value, type: $('#r-type').value, discipline: $('#r-disc').value, nb_coups: n, score: s, decimal: dec,
        competition: $('#r-comp').value.trim() || null, notes: $('#r-notes').value.trim() || null, public: !!($('#r-pub') && $('#r-pub').checked) };
      if (OFF || !navigator.onLine) {
        var q = ls(QK) || []; q.push(Object.assign({ _q: Date.now(), _u: user.id }, row)); ls(QK, q.slice(-200));
        msg(rm, K.queued, true); $('#r-score').value = ''; $('#r-comp').value = ''; $('#r-notes').value = ''; return;
      }
      sb.from('resultats').insert(row).then(function (r) {
        if (r.error) { msg(rm, L.err + errText(r.error)); return; }
        msg(rm, L.added, true); $('#r-score').value = ''; $('#r-comp').value = ''; $('#r-notes').value = '';
      });
    });
  }

  function mountHist() {
    var rows = [];
    if ($('#sqg-csv')) $('#sqg-csv').addEventListener('click', function () {
      var h = ['date', 'type', 'discipline', 'coups', 'score', 'decimal', 'competition', 'notes', 'lien_sq'];
      var c = [h.join(';')].concat(rows.map(function (x) { return [x.jour, x.type, x.discipline, x.nb_coups, String(x.score).replace('.', ','), x.decimal ? 'oui' : 'non', x.competition || '', (x.notes || '').replace(/[\r\n;]+/g, ' '), fixSq(x.lien_sq || '')].map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(';'); }));
      download('mes-resultats-sq-air.csv', '﻿' + c.join('\r\n'), 'text/csv;charset=utf-8');
    });
    var OPENSQ = { fr: 'Ouvrir le match SQ dans un nouvel onglet', en: 'Open the SQ match in a new tab', de: 'SQ-Wettkampf in neuem Tab öffnen', es: 'Abrir el match SQ en una pestaña nueva', it: 'Apri la gara SQ in una nuova scheda', pt: 'Abrir a prova SQ num novo separador' };
    function sqLink(x) {
      if (!x.lien_sq || x.lien_sq.indexOf('https://sqm.app/') !== 0) return '';
      var t = OPENSQ[LANG] || OPENSQ.fr;
      return ' <a class="sqg-ana" href="' + esc(fixSq(x.lien_sq)) + '" target="_blank" rel="noopener" title="' + esc(t) + '" aria-label="' + esc(t) + '" style="text-decoration:none">🔗</a>';
    }
    function anaLink(x) {
      if (!x.lien_sq) return '';
      var q = ''; try { q = (new URL(x.lien_sq).searchParams.get('s') || '').replace(/ /g, '+'); } catch (e) {}
      return q ? ' <a class="sqg-ana" href="' + BASE + 'analyser-seance.html?s=' + encodeURIComponent(q) + '" title="Voir l’analyse de la séance" aria-label="Voir l’analyse de la séance" style="text-decoration:none">📊</a>' : '';
    }
    function showHist(data) {
        var q = (ls(QK) || []).filter(function (x) { return x._u === user.id; });
        rows = q.concat(data || []);
        if (!rows.length) { $('#sqg-hist').innerHTML = '<p>' + esc(L.none) + '</p>'; $('#sqg-stats').innerHTML = ''; return; }
        drawHist();
    }
    function loadHist() {
      if (OFF || !navigator.onLine) { showHist(ls(HK)); return; }
      sb.from('resultats').select('*').eq('membre_id', user.id).order('jour', { ascending: false }).order('id', { ascending: false }).limit(500).then(function (r) {
        if (r.error) { $('#sqg-hist').textContent = L.err + errText(r.error); return; }
        ls(HK, (r.data || []).slice(0, 300)); showHist(r.data);
      });
    }
    function drawHist() {
        var by = {}; rows.forEach(function (x) { var k = x.discipline + '|' + x.nb_coups; (by[k] = by[k] || []).push(+x.score); });
        $('#sqg-stats').innerHTML = '<div class="sqg-stats">' + Object.keys(by).map(function (k) {
          var p = k.split('|'), a = by[k], best = Math.max.apply(null, a), avg = a.reduce(function (s, v) { return s + v; }, 0) / a.length;
          return '<div class="sqg-stat"><small>' + esc(DLAB[p[0]]) + ' · ' + p[1] + '</small><b>' + esc(L.best) + ' ' + best.toFixed(1) + '</b><br>' + esc(L.avg) + ' ' + avg.toFixed(1) + ' · ' + (avg / +p[1]).toFixed(2) + ' ' + esc(L.per) + '<br><small>' + a.length + ' ' + esc(L.count).toLowerCase() + '</small></div>';
        }).join('') + '</div>';
        $('#sqg-hist').innerHTML = '<table class="sqg-tbl"><thead><tr><th>' + esc(L.jour) + '</th><th>' + esc(L.type) + '</th><th>' + esc(L.discipline) + '</th><th class="hide-s">' + esc(L.coups) + '</th><th>' + esc(L.score) + '</th><th class="hide-s">' + esc(L.compet).replace(/\s*\(.*\)/, '') + '</th><th></th></tr></thead><tbody>' +
          rows.map(function (x) {
            return '<tr' + (x._q ? ' class="pend"' : '') + '><td>' + esc(fmtDate(x.jour)) + (x._q ? '<br><span class="sqg-pend">⏳ ' + esc(K.pending) + '</span>' : '') + '</td><td>' + esc(x.type === 'match' ? L.match : L.entr) + '</td><td>' + esc(DLAB[x.discipline] || x.discipline) + '</td><td class="hide-s">' + x.nb_coups + '</td><td class="n">' + (+x.score).toFixed(x.decimal ? 1 : 0) + anaLink(x) + sqLink(x) +
              '</td><td class="hide-s">' + esc(x.competition || '') + '</td><td>' + (x._q ? '' : '<button type="button" class="sqg-x" data-id="' + x.id + '" title="' + esc(L.delr) + '" aria-label="' + esc(L.delr) + '">✕</button>') + '</td></tr>';
          }).join('') + '</tbody></table>';
    }
    window.addEventListener('mts-sqg-synced', loadHist);
    $('#sqg-hist').addEventListener('click', function (e) {
      var b = e.target.closest('.sqg-x'); if (!b || !confirm(L.delr_c)) return;
      sb.from('resultats').delete().eq('id', +b.dataset.id).then(function (r) { if (r.error) alert(L.err + errText(r.error)); else loadHist(); });
    });
    loadHist();
  }

  function flush() {
    var q = ls(QK) || []; if (!q.length || !navigator.onLine) return Promise.resolve(0);
    return sb.auth.getSession().then(function (r) {
      var u = r.data.session && r.data.session.user; if (!u) return 0;
      var mine = q.filter(function (x) { return x._u === u.id; }), rest = q.filter(function (x) { return x._u !== u.id; });
      if (!mine.length) return 0;
      var rows = mine.map(function (x) { var o = Object.assign({}, x); delete o._q; delete o._u; return o; });
      return sb.from('resultats').insert(rows).then(function (res) {
        if (res.error && /lien_sq/.test((res.error.message || '') + (res.error.details || ''))) { rows.forEach(function (x) { x.lien_sq = null; }); return sb.from('resultats').insert(rows); }
        return res;
      }).then(function (res) { if (res.error) return 0; ls(QK, rest.length ? rest : null); return mine.length; });
    });
  }
  window.addEventListener('online', function () {
    OFF = false;
    flush().then(function (n) { if (n) { window.dispatchEvent(new Event('mts-sqg-synced')); var m = $('#sqg-rm') || $('#sqg-pm'); if (m) msg(m, n + ' ' + K.sent_n, true); } start(); });
  });
  window.addEventListener('offline', function () { if (user && membre) { OFF = true; start(); } });
  /* Ma feuille de match SQ : enregistrement automatique dans le compte après un import depuis la cible SQ */
  var AUTO = {
    fr: { ok: 'Match enregistré dans votre compte SQ Air.', dup: 'Ce match est déjà dans votre compte SQ Air.', login: 'Connectez-vous ci-dessous pour enregistrer vos matchs dans votre compte SQ Air.', prof: 'Complétez votre profil ci-dessous pour enregistrer vos matchs dans votre compte SQ Air.' },
    en: { ok: 'Match saved to your SQ Air account.', dup: 'This match is already in your SQ Air account.', login: 'Log in below to save your matches to your SQ Air account.', prof: 'Complete your profile below to save your matches to your SQ Air account.' },
    es: { ok: 'Match guardado en su cuenta SQ Air.', dup: 'Este match ya está en su cuenta SQ Air.', login: 'Inicie sesión aquí abajo para guardar sus matches en su cuenta SQ Air.', prof: 'Complete su perfil aquí abajo para guardar sus matches en su cuenta SQ Air.' },
    de: { ok: 'Wettkampf in Ihrem SQ-Air-Konto gespeichert.', dup: 'Dieser Wettkampf ist bereits in Ihrem SQ-Air-Konto.', login: 'Melden Sie sich hier unten an, um Ihre Wettkämpfe in Ihrem SQ-Air-Konto zu speichern.', prof: 'Vervollständigen Sie Ihr Profil hier unten, um Ihre Wettkämpfe in Ihrem SQ-Air-Konto zu speichern.' },
    it: { ok: 'Gara salvata nel tuo account SQ Air.', dup: 'Questa gara è già nel tuo account SQ Air.', login: 'Accedi qui sotto per salvare le tue gare nel tuo account SQ Air.', prof: 'Completa il tuo profilo qui sotto per salvare le tue gare nel tuo account SQ Air.' },
    pt: { ok: 'Prova guardada na sua conta SQ Air.', dup: 'Esta prova já está na sua conta SQ Air.', login: 'Inicie sessão aqui em baixo para guardar as suas provas na sua conta SQ Air.', prof: 'Complete o seu perfil aqui em baixo para guardar as suas provas na sua conta SQ Air.' }
  };
  var DMAP = { p10: 'pistolet_10m', c10: 'carabine_10m', vit10: 'pistolet_vitesse_10m', std10: 'pistolet_standard_10m' };
  function autoTell(text, ok) {
    var b = document.getElementById('sqg-auto');
    if (!b) { b = document.createElement('p'); b.id = 'sqg-auto'; b.setAttribute('aria-live', 'polite'); root.parentNode.insertBefore(b, root); }
    msg(b, text, ok);
    window.dispatchEvent(new CustomEvent('mts-sq-flash', { detail: text }));
  }
  /* Type changé dans « Ma feuille » : le résultat déjà enregistré dans le compte prend le nouveau type.
     Si la base refuse la modification, on remplace le résultat par une copie au bon type. */
  if (PAGE === 'match') window.addEventListener('mts-sq-type', function (e) {
    var d = e.detail || {}, type = d.type === 'match' ? 'match' : 'entrainement';
    if (!user || !membre || OFF || !navigator.onLine || !d.jour) return;
    function find(q) { return d.lien ? q.eq('lien_sq', d.lien) : q.eq('jour', d.jour).eq('discipline', DMAP[d.disc] || 'autre').eq('nb_coups', d.n); }
    find(sb.from('resultats').update({ type: type }).eq('membre_id', user.id).neq('type', type)).select('id').then(function (r) {
      if (!r.error && r.data && r.data.length) { viewMatch(); return; }
      find(sb.from('resultats').select('*').eq('membre_id', user.id).neq('type', type)).limit(1).then(function (s) {
        var old = s.data && s.data[0]; if (!old) return;
        var row = Object.assign({}, old, { type: type }); delete row.id; delete row.created_at;
        sb.from('resultats').insert(row).then(function (i) {
          if (i.error) return;
          sb.from('resultats').delete().eq('id', old.id).eq('membre_id', user.id).then(function () { viewMatch(); });
        });
      });
    });
  });
  if (PAGE === 'match') window.addEventListener('mts-sq-import', function (e) {
    var d = e.detail || {}, A = AUTO[LANG] || AUTO.fr;
    if (!user) { autoTell(A.login, false); return; }
    if (!membre) { autoTell(A.prof, false); return; }
    var row = { jour: d.jour, type: d.type === 'match' ? 'match' : 'entrainement', discipline: DMAP[d.disc] || 'autre', nb_coups: d.n, score: d.score, decimal: true,
      competition: null, notes: null, public: !!membre.classement_public, lien_sq: d.lien || null };
    if (row.lien_sq && (row.lien_sq.length > 6000 || row.lien_sq.indexOf('https://sqm.app/') !== 0)) row.lien_sq = null;
    if (OFF || !navigator.onLine) {
      var q = ls(QK) || []; q.push(Object.assign({ _q: Date.now(), _u: user.id }, row)); ls(QK, q.slice(-200));
      autoTell(K.queued, true); return;
    }
    (row.lien_sq ? sb.from('resultats').select('id').eq('membre_id', user.id).eq('lien_sq', row.lien_sq).limit(1)
      : sb.from('resultats').select('id').eq('membre_id', user.id).eq('jour', row.jour).eq('discipline', row.discipline)
      .eq('nb_coups', row.nb_coups).eq('score', row.score).limit(1)).then(function (r) {
        if (r.data && r.data.length) { autoTell(A.dup, true); return; }
        sb.from('resultats').insert(row).then(function (r2) {
          /* lien SQ refusé par la base (format ou longueur) : on garde le match sans son lien */
          if (r2.error && row.lien_sq && /lien_sq/.test((r2.error.message || '') + (r2.error.details || ''))) { row.lien_sq = null; return sb.from('resultats').insert(row); }
          return r2;
        }).then(function (r2) {
          if (r2.error) { autoTell(L.err + errText(r2.error), false); return; }
          autoTell(A.ok, true); viewMatch();
        });
      });
  });

  function start() {
    if (!navigator.onLine) {
      var sv = null; try { sv = JSON.parse(STORE.getItem(SKEY) || 'null'); } catch (e) {}
      var cm = ls(MK);
      if (sv && sv.user && cm && cm.id === sv.user.id) {
        OFF = true; user = sv.user; membre = cm;
        if (PAGE === 'match') viewMatch(); else viewCompte(); return;
      }
      render('<div class="sqg-card"><p>' + esc(sv && sv.user ? L.offline : K.off_login) + '</p></div>'); return;
    }
    OFF = false;
    root.innerHTML = '<p>' + esc(L.loading) + '</p>';
    sb.auth.getSession().then(function (r) {
      user = r.data.session && r.data.session.user;
      if (!user) { membre = null; viewLogin(); return; }
      sb.from('membres').select('*').eq('id', user.id).maybeSingle().then(function (m) {
        if (m.error) { render(header() + '<div class="sqg-card"><p class="sqg-msg ko">' + esc(L.err + errText(m.error)) + '</p></div>'); bindHeader(); return; }
        membre = m.data; ls(MK, membre);
        flush().then(function (n) { if (n && PAGE === 'match') window.dispatchEvent(new Event('mts-sqg-synced')); });
        if (PAGE === 'match') viewMatch(); else viewCompte();
      });
    });
  }
  sb.auth.onAuthStateChange(function (ev) {
    if (ev === 'SIGNED_IN' && location.hash.indexOf('access_token') >= 0) history.replaceState(null, '', location.pathname + location.search);
    if (ev === 'SIGNED_IN' && !user) start();
  });
  start();
})();

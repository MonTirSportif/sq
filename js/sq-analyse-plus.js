/* MonTirSportif SQ – L'analyse du match : analyses spatiale, temporelle et autres repères.
   Lit les mêmes données que js/analyse-match.js (localStorage « mts-analyse-match ») ; rien n'est envoyé. */
(function () {
'use strict';
var KEY = 'mts-analyse-match', NS = 'http://www.w3.org/2000/svg';
var LANG = (document.documentElement.lang || 'fr').slice(0, 2);
var L = {
 fr: { loc: 'fr-FR', nopos: 'Pas de positions d’impacts pour ce match (saisi à la main ou import sans positions) : l’analyse spatiale demande une séance importée de la cible SQ.', notime: 'Pas d’heures de tir pour ce match : l’analyse temporelle demande une séance importée de la cible SQ.',
  drift: 'Dérive du point moyen', drift_h: 'Le point moyen de chaque série, relié dans l’ordre du match.', drift_v: '{d} mm entre la 1re et la dernière série', drift_p: 'chemin total {d} mm · vers {dir}', drift_ok: 'Le point moyen reste stable d’une série à l’autre : pas de dérive nette.', drift_ko: 'Le point moyen se déplace de {d} mm vers {dir} au fil du match : vérifiez la prise en main, la position et la fatigue.',
  shape: 'Forme du groupement', shape_v: '{a} × {b} mm', shape_h: 'ellipse qui contient environ 86 % des impacts (2 écarts types)', elong: 'allongement {r} · axe {ax}', round: 'Groupement assez rond : les écarts sont répartis dans toutes les directions.',
  sh_vert: 'Groupement allongé à la verticale : piste fréquente, la respiration ou le moment du départ (coup parti en montée ou en descente).', sh_hor: 'Groupement allongé à l’horizontale : piste fréquente, la tenue de l’arme ou la position du doigt sur la détente.', sh_diag: 'Groupement allongé en diagonale : piste fréquente, une crispation de la main ou un coup de doigt.',
  rose_ser: 'Direction des impacts par série', rose_ser_h: 'Une rose par série ; la direction la plus fréquente de chaque série est en couleur foncée. Seuls les coups hors du 10 sont comptés.', rose_ser_v: '{h} ({n} coups)', rose_ser_0: 'aucun coup hors du 10',
  rose: 'Direction des impacts', rose_h: 'Nombre d’impacts dans chaque direction autour du point visé, comme sur un cadran (12 h en haut). Seuls les coups hors du 10 sont comptés.', rose_top: 'Direction la plus fréquente : {h} h ({n} coups).',
  dist: 'Distance au centre, coup par coup', dist_h: 'Plus la courbe est basse, plus le coup est près du centre. Les traits verticaux séparent les séries.', tr_in: 'Le groupement se resserre au fil du match (environ {d} mm de moins du premier au dernier coup).', tr_out: 'Le groupement s’élargit au fil du match (environ {d} mm de plus du premier au dernier coup) : fatigue ou baisse de concentration ?', tr_flat: 'Pas de tendance nette : la distance au centre reste du même ordre du début à la fin.',
  gap: 'Temps avant chaque coup', gap_h: 'Temps écoulé depuis le coup précédent. Le trait pointillé marque le temps habituel (médiane).', med: 'médiane {t}', c_hi: '10 et plus', c_mid: '9', c_lo: 'moins de 9',
  pace: 'Score selon le rythme', pace_h: 'Les coups classés en trois groupes selon le temps qui les précède.', fast: 'Coups rapides', mid: 'Coups au rythme moyen', slow: 'Coups lents', avg_s: 'moyenne {v} · {n} coups · moins de {t}', avg_m: 'moyenne {v} · {n} coups', avg_l: 'moyenne {v} · {n} coups · plus de {t}', pace_best: 'Vos meilleurs coups sont les coups {w}.', w_fast: 'rapides', w_mid: 'au rythme moyen', w_slow: 'lents',
  corr: 'Lien entre temps et score', corr_v: 'r = {r}', c_none: 'pratiquement aucun lien : le temps pris ne change pas le résultat', c_pos: 'les coups pris plus longtemps sont plutôt meilleurs', c_neg: 'les coups pris plus longtemps sont plutôt moins bons', weak: 'lien faible', modr: 'lien modéré', strong: 'lien fort',
  half: 'Début et fin de match', first: '1re moitié', second: '2e moitié', h_score: 'moyenne par coup', h_dist: 'distance moyenne au centre', h_gap: 'temps moyen entre coups', fatigue: 'La 2e moitié est moins bonne que la 1re ({d} par coup) : pensez à la récupération et à l’endurance du bras.', better2: 'La 2e moitié est meilleure que la 1re (+{d} par coup) : la mise en route est peut-être un peu longue.', even: 'Les deux moitiés du match se valent.',
  rank: 'Score selon le rang dans la série', rank_h: 'Moyenne des 1ers coups de chaque série, des 2es, etc.', rank_lo: 'Le coup n°{k} de la série est le plus faible en moyenne ({v}).',
  sight: 'Les essais', sight_v: '{n} essais', sight_t: '{t} d’essais avant le 1er coup de match', sight_m: 'moyenne des essais {a} · des 10 premiers coups de match {b}', nosight: 'Pas d’essais enregistrés pour ce match.',
  after: 'Après un coup faible', after_h: 'Le coup qui suit un coup nettement en dessous de votre moyenne.', after_v: '{v} en moyenne', after_n: 'sur {n} coups faibles · moyenne générale {m}', reb: 'Vous rebondissez bien : le coup suivant est au niveau de votre moyenne, ou au-dessus.', chain: 'Un coup faible en entraîne souvent un autre : travaillez une routine de remise à zéro entre deux coups.', nofaible: 'Aucun coup nettement faible : rien à mesurer ici.',
  streak: 'Séries de bons coups', st10: 'plus longue suite de {lbl}', st9: 'plus longue suite de 9 et plus', ten_i: '10', ten_d: '10,0 et plus',
  dec: 'Les décimales', dec_v: '{v} de moyenne', dec_h: '{x} mouches ({p} %) · {pl} points décimaux laissés par rapport au maximum',
  reg: 'Constance', reg_v: '{p} %', reg_h: 'des coups à moins d’un point de votre médiane ({m})',
  mm: 'mm', s: 's', note: 'Ce sont des pistes de lecture fréquentes, pas un diagnostic : vérifiez-les avec votre entraîneur.',
  dirs: ['le haut', 'le haut à droite', 'la droite', 'le bas à droite', 'le bas', 'le bas à gauche', 'la gauche', 'le haut à gauche'] },
 en: { loc: 'en-GB', nopos: 'No impact positions for this match (entered by hand or imported without positions): spatial analysis needs a session brought in from the SQ target.', notime: 'No shot times for this match: time analysis needs a session brought in from the SQ target.',
  drift: 'Drift of the mean point', drift_h: 'The mean point of each series, joined in match order.', drift_v: '{d} mm between the 1st and the last series', drift_p: 'total path {d} mm · towards {dir}', drift_ok: 'The mean point stays steady from one series to the next: no clear drift.', drift_ko: 'The mean point moves {d} mm towards {dir} during the match: check your grip, your position and fatigue.',
  shape: 'Group shape', shape_v: '{a} × {b} mm', shape_h: 'ellipse holding about 86 % of the impacts (2 standard deviations)', elong: 'elongation {r} · axis {ax}', round: 'Fairly round group: the misses go in every direction.',
  sh_vert: 'Group stretched vertically: a common cause is breathing or the moment of release (shot going off on the way up or down).', sh_hor: 'Group stretched horizontally: a common cause is the hold or the finger position on the trigger.', sh_diag: 'Group stretched diagonally: a common cause is a tense hand or snatching the trigger.',
  rose_ser: 'Direction of the impacts by series', rose_ser_h: 'One rose per series; the most frequent direction of each series is in the dark colour. Only shots outside the 10 are counted.', rose_ser_v: '{h} ({n} shots)', rose_ser_0: 'no shot outside the 10',
  rose: 'Direction of the impacts', rose_h: 'Number of impacts in each direction around the aiming point, like a clock face (12 o’clock at the top). Only shots outside the 10 are counted.', rose_top: 'Most frequent direction: {h} o’clock ({n} shots).',
  dist: 'Distance from the centre, shot by shot', dist_h: 'The lower the line, the closer the shot to the centre. Vertical lines separate the series.', tr_in: 'The group tightens during the match (about {d} mm less from the first to the last shot).', tr_out: 'The group opens up during the match (about {d} mm more from the first to the last shot): fatigue or loss of focus?', tr_flat: 'No clear trend: the distance from the centre stays about the same from start to finish.',
  gap: 'Time before each shot', gap_h: 'Time since the previous shot. The dotted line marks the usual time (median).', med: 'median {t}', c_hi: '10 and above', c_mid: '9', c_lo: 'below 9',
  pace: 'Score by rhythm', pace_h: 'Shots sorted into three groups by the time before them.', fast: 'Quick shots', mid: 'Shots at average rhythm', slow: 'Slow shots', avg_s: 'average {v} · {n} shots · under {t}', avg_m: 'average {v} · {n} shots', avg_l: 'average {v} · {n} shots · over {t}', pace_best: 'Your best shots are the {w} ones.', w_fast: 'quick', w_mid: 'average-rhythm', w_slow: 'slow',
  corr: 'Link between time and score', corr_v: 'r = {r}', c_none: 'almost no link: the time taken does not change the result', c_pos: 'shots taken longer tend to be better', c_neg: 'shots taken longer tend to be worse', weak: 'weak link', modr: 'moderate link', strong: 'strong link',
  half: 'Start and end of the match', first: '1st half', second: '2nd half', h_score: 'average per shot', h_dist: 'average distance from the centre', h_gap: 'average time between shots', fatigue: 'The 2nd half is weaker than the 1st ({d} per shot): think about recovery and arm endurance.', better2: 'The 2nd half is better than the 1st (+{d} per shot): getting started may take a little long.', even: 'Both halves of the match are on a par.',
  rank: 'Score by place in the series', rank_h: 'Average of the 1st shots of each series, of the 2nd ones, and so on.', rank_lo: 'Shot no. {k} of the series is the weakest on average ({v}).',
  sight: 'Sighting shots', sight_v: '{n} sighters', sight_t: '{t} of sighting before the 1st match shot', sight_m: 'sighters average {a} · first 10 match shots {b}', nosight: 'No sighting shots recorded for this match.',
  after: 'After a weak shot', after_h: 'The shot that follows a shot clearly below your average.', after_v: '{v} on average', after_n: 'over {n} weak shots · overall average {m}', reb: 'You bounce back well: the next shot is at or above your average.', chain: 'A weak shot often leads to another: work on a reset routine between shots.', nofaible: 'No clearly weak shot: nothing to measure here.',
  streak: 'Runs of good shots', st10: 'longest run of {lbl}', st9: 'longest run of 9 and above', ten_i: '10s', ten_d: '10.0 and above',
  dec: 'Decimals', dec_v: '{v} on average', dec_h: '{x} inner tens ({p} %) · {pl} decimal points left compared with the maximum',
  reg: 'Consistency', reg_v: '{p} %', reg_h: 'of shots within one point of your median ({m})',
  mm: 'mm', s: 's', note: 'These are common readings, not a diagnosis: check them with your coach.',
  dirs: ['the top', 'the top right', 'the right', 'the bottom right', 'the bottom', 'the bottom left', 'the left', 'the top left'] },
 es: { loc: 'es-ES', nopos: 'No hay posiciones de los impactos para este match (introducido a mano o importado sin posiciones): el análisis espacial necesita una sesión recuperada de la diana SQ.', notime: 'No hay horas de disparo para este match: el análisis temporal necesita una sesión recuperada de la diana SQ.',
  drift: 'Deriva del punto medio', drift_h: 'El punto medio de cada serie, unido en el orden del match.', drift_v: '{d} mm entre la 1.ª y la última serie', drift_p: 'recorrido total {d} mm · hacia {dir}', drift_ok: 'El punto medio se mantiene estable de una serie a otra: sin deriva clara.', drift_ko: 'El punto medio se desplaza {d} mm hacia {dir} a lo largo del match: revise la empuñadura, la posición y la fatiga.',
  shape: 'Forma de la agrupación', shape_v: '{a} × {b} mm', shape_h: 'elipse que contiene cerca del 86 % de los impactos (2 desviaciones típicas)', elong: 'alargamiento {r} · eje {ax}', round: 'Agrupación bastante redonda: los desvíos van en todas las direcciones.',
  sh_vert: 'Agrupación alargada en vertical: causa frecuente, la respiración o el momento del disparo (en subida o en bajada).', sh_hor: 'Agrupación alargada en horizontal: causa frecuente, la sujeción del arma o la posición del dedo en el disparador.', sh_diag: 'Agrupación alargada en diagonal: causa frecuente, una mano crispada o un golpe de dedo.',
  rose_ser: 'Dirección de los impactos por serie', rose_ser_h: 'Una rosa por serie; la dirección más frecuente de cada serie va en color oscuro. Solo cuentan los disparos fuera del 10.', rose_ser_v: '{h} ({n} disparos)', rose_ser_0: 'ningún disparo fuera del 10',
  rose: 'Dirección de los impactos', rose_h: 'Número de impactos en cada dirección alrededor del punto de mira, como en una esfera de reloj (12 arriba). Solo cuentan los disparos fuera del 10.', rose_top: 'Dirección más frecuente: las {h} ({n} disparos).',
  dist: 'Distancia al centro, disparo a disparo', dist_h: 'Cuanto más baja la curva, más cerca del centro. Las líneas verticales separan las series.', tr_in: 'La agrupación se cierra a lo largo del match (unos {d} mm menos del primer al último disparo).', tr_out: 'La agrupación se abre a lo largo del match (unos {d} mm más del primer al último disparo): ¿fatiga o pérdida de concentración?', tr_flat: 'Sin tendencia clara: la distancia al centro se mantiene similar de principio a fin.',
  gap: 'Tiempo antes de cada disparo', gap_h: 'Tiempo desde el disparo anterior. La línea de puntos marca el tiempo habitual (mediana).', med: 'mediana {t}', c_hi: '10 o más', c_mid: '9', c_lo: 'menos de 9',
  pace: 'Puntuación según el ritmo', pace_h: 'Los disparos en tres grupos según el tiempo que los precede.', fast: 'Disparos rápidos', mid: 'Disparos a ritmo medio', slow: 'Disparos lentos', avg_s: 'media {v} · {n} disparos · menos de {t}', avg_m: 'media {v} · {n} disparos', avg_l: 'media {v} · {n} disparos · más de {t}', pace_best: 'Sus mejores disparos son los {w}.', w_fast: 'rápidos', w_mid: 'de ritmo medio', w_slow: 'lentos',
  corr: 'Relación entre tiempo y puntuación', corr_v: 'r = {r}', c_none: 'casi ninguna relación: el tiempo empleado no cambia el resultado', c_pos: 'los disparos más largos suelen ser mejores', c_neg: 'los disparos más largos suelen ser peores', weak: 'relación débil', modr: 'relación moderada', strong: 'relación fuerte',
  half: 'Principio y final del match', first: '1.ª mitad', second: '2.ª mitad', h_score: 'media por disparo', h_dist: 'distancia media al centro', h_gap: 'tiempo medio entre disparos', fatigue: 'La 2.ª mitad es peor que la 1.ª ({d} por disparo): piense en la recuperación y la resistencia del brazo.', better2: 'La 2.ª mitad es mejor que la 1.ª (+{d} por disparo): quizá cueste un poco arrancar.', even: 'Las dos mitades del match están igualadas.',
  rank: 'Puntuación según el lugar en la serie', rank_h: 'Media de los 1.os disparos de cada serie, de los 2.os, etc.', rank_lo: 'El disparo n.º {k} de la serie es el más débil de media ({v}).',
  sight: 'Los ensayos', sight_v: '{n} ensayos', sight_t: '{t} de ensayos antes del 1.er disparo de match', sight_m: 'media de los ensayos {a} · de los 10 primeros disparos de match {b}', nosight: 'No hay ensayos registrados para este match.',
  after: 'Después de un disparo débil', after_h: 'El disparo que sigue a uno claramente por debajo de su media.', after_v: '{v} de media', after_n: 'sobre {n} disparos débiles · media general {m}', reb: 'Se recupera bien: el disparo siguiente está a la altura de su media o por encima.', chain: 'Un disparo débil suele llevar a otro: trabaje una rutina de puesta a cero entre disparos.', nofaible: 'Ningún disparo claramente débil: nada que medir aquí.',
  streak: 'Rachas de buenos disparos', st10: 'racha más larga de {lbl}', st9: 'racha más larga de 9 o más', ten_i: '10', ten_d: '10,0 o más',
  dec: 'Los decimales', dec_v: '{v} de media', dec_h: '{x} dieces interiores ({p} %) · {pl} puntos decimales dejados respecto al máximo',
  reg: 'Constancia', reg_v: '{p} %', reg_h: 'de los disparos a menos de un punto de su mediana ({m})',
  mm: 'mm', s: 's', note: 'Son lecturas frecuentes, no un diagnóstico: compruébelas con su entrenador.',
  dirs: ['arriba', 'arriba a la derecha', 'la derecha', 'abajo a la derecha', 'abajo', 'abajo a la izquierda', 'la izquierda', 'arriba a la izquierda'] },
 de: { loc: 'de-DE', nopos: 'Keine Trefferpositionen für diesen Wettkampf (von Hand eingegeben oder ohne Positionen übernommen): Die räumliche Auswertung braucht eine von der SQ-Scheibe übernommene Einheit.', notime: 'Keine Schusszeiten für diesen Wettkampf: Die zeitliche Auswertung braucht eine von der SQ-Scheibe übernommene Einheit.',
  drift: 'Wanderung des Mittelpunkts', drift_h: 'Der Mittelpunkt jeder Serie, in der Reihenfolge des Wettkampfs verbunden.', drift_v: '{d} mm zwischen der 1. und der letzten Serie', drift_p: 'Gesamtweg {d} mm · nach {dir}', drift_ok: 'Der Mittelpunkt bleibt von Serie zu Serie stabil: keine deutliche Wanderung.', drift_ko: 'Der Mittelpunkt wandert im Lauf des Wettkampfs um {d} mm nach {dir}: Griff, Anschlag und Ermüdung prüfen.',
  shape: 'Form der Trefferlage', shape_v: '{a} × {b} mm', shape_h: 'Ellipse mit etwa 86 % der Treffer (2 Standardabweichungen)', elong: 'Streckung {r} · Achse {ax}', round: 'Recht runde Trefferlage: Die Abweichungen gehen in alle Richtungen.',
  sh_vert: 'Senkrecht gestreckte Trefferlage: häufige Ursache sind die Atmung oder der Moment der Schussabgabe (beim Heben oder Senken).', sh_hor: 'Waagrecht gestreckte Trefferlage: häufige Ursache sind das Halten der Waffe oder die Fingerlage am Abzug.', sh_diag: 'Schräg gestreckte Trefferlage: häufige Ursache sind eine verkrampfte Hand oder ein Abzugsfehler.',
  rose_ser: 'Richtung der Treffer pro Serie', rose_ser_h: 'Eine Rose pro Serie; die häufigste Richtung jeder Serie ist dunkel. Gezählt werden nur Schüsse außerhalb der 10.', rose_ser_v: '{h} ({n} Schüsse)', rose_ser_0: 'kein Schuss außerhalb der 10',
  rose: 'Richtung der Treffer', rose_h: 'Anzahl der Treffer in jeder Richtung um den Haltepunkt, wie auf einem Zifferblatt (12 Uhr oben). Nur Schüsse außerhalb der 10 zählen.', rose_top: 'Häufigste Richtung: {h} Uhr ({n} Schüsse).',
  dist: 'Abstand zur Mitte, Schuss für Schuss', dist_h: 'Je tiefer die Kurve, desto näher an der Mitte. Senkrechte Linien trennen die Serien.', tr_in: 'Die Trefferlage wird im Lauf des Wettkampfs enger (etwa {d} mm weniger vom ersten bis zum letzten Schuss).', tr_out: 'Die Trefferlage wird im Lauf des Wettkampfs weiter (etwa {d} mm mehr vom ersten bis zum letzten Schuss): Ermüdung oder nachlassende Konzentration?', tr_flat: 'Kein deutlicher Trend: Der Abstand zur Mitte bleibt vom Anfang bis zum Ende ähnlich.',
  gap: 'Zeit vor jedem Schuss', gap_h: 'Zeit seit dem vorigen Schuss. Die gepunktete Linie zeigt die übliche Zeit (Median).', med: 'Median {t}', c_hi: '10 und mehr', c_mid: '9', c_lo: 'unter 9',
  pace: 'Ergebnis nach Rhythmus', pace_h: 'Die Schüsse in drei Gruppen nach der Zeit davor.', fast: 'Schnelle Schüsse', mid: 'Schüsse im mittleren Rhythmus', slow: 'Langsame Schüsse', avg_s: 'Mittel {v} · {n} Schüsse · unter {t}', avg_m: 'Mittel {v} · {n} Schüsse', avg_l: 'Mittel {v} · {n} Schüsse · über {t}', pace_best: 'Ihre besten Schüsse sind die {w}.', w_fast: 'schnellen', w_mid: 'im mittleren Rhythmus', w_slow: 'langsamen',
  corr: 'Zusammenhang zwischen Zeit und Ergebnis', corr_v: 'r = {r}', c_none: 'fast kein Zusammenhang: Die Zeit ändert das Ergebnis nicht', c_pos: 'länger gehaltene Schüsse sind eher besser', c_neg: 'länger gehaltene Schüsse sind eher schwächer', weak: 'schwacher Zusammenhang', modr: 'mittlerer Zusammenhang', strong: 'starker Zusammenhang',
  half: 'Anfang und Ende des Wettkampfs', first: '1. Hälfte', second: '2. Hälfte', h_score: 'Mittel pro Schuss', h_dist: 'mittlerer Abstand zur Mitte', h_gap: 'mittlere Zeit zwischen Schüssen', fatigue: 'Die 2. Hälfte ist schwächer als die 1. ({d} pro Schuss): an Erholung und Ausdauer des Arms denken.', better2: 'Die 2. Hälfte ist besser als die 1. (+{d} pro Schuss): Der Einstieg dauert vielleicht etwas lang.', even: 'Beide Hälften des Wettkampfs sind gleichwertig.',
  rank: 'Ergebnis nach Platz in der Serie', rank_h: 'Mittel der 1. Schüsse jeder Serie, der 2. usw.', rank_lo: 'Schuss Nr. {k} der Serie ist im Mittel der schwächste ({v}).',
  sight: 'Die Probeschüsse', sight_v: '{n} Probeschüsse', sight_t: '{t} Probe vor dem 1. Wertungsschuss', sight_m: 'Mittel der Probeschüsse {a} · der ersten 10 Wertungsschüsse {b}', nosight: 'Keine Probeschüsse für diesen Wettkampf gespeichert.',
  after: 'Nach einem schwachen Schuss', after_h: 'Der Schuss nach einem Schuss deutlich unter Ihrem Mittel.', after_v: '{v} im Mittel', after_n: 'bei {n} schwachen Schüssen · Gesamtmittel {m}', reb: 'Sie fangen sich gut: Der nächste Schuss liegt auf Ihrem Mittel oder darüber.', chain: 'Ein schwacher Schuss zieht oft einen weiteren nach sich: Arbeiten Sie an einer Neustart-Routine zwischen den Schüssen.', nofaible: 'Kein deutlich schwacher Schuss: hier gibt es nichts zu messen.',
  streak: 'Folgen guter Schüsse', st10: 'längste Folge von {lbl}', st9: 'längste Folge von 9 und mehr', ten_i: '10ern', ten_d: '10,0 und mehr',
  dec: 'Die Zehntel', dec_v: '{v} im Mittel', dec_h: '{x} Innenzehner ({p} %) · {pl} Zehntelringe unter dem Maximum',
  reg: 'Beständigkeit', reg_v: '{p} %', reg_h: 'der Schüsse weniger als einen Ring von Ihrem Median ({m}) entfernt',
  mm: 'mm', s: 's', note: 'Das sind häufige Deutungen, keine Diagnose: Prüfen Sie sie mit Ihrem Trainer.',
  dirs: ['oben', 'oben rechts', 'rechts', 'unten rechts', 'unten', 'unten links', 'links', 'oben links'] },
 it: { loc: 'it-IT', nopos: 'Nessuna posizione dei colpi per questa gara (inserita a mano o importata senza posizioni): l’analisi spaziale richiede una sessione recuperata dal bersaglio SQ.', notime: 'Nessun orario di tiro per questa gara: l’analisi temporale richiede una sessione recuperata dal bersaglio SQ.',
  drift: 'Spostamento del punto medio', drift_h: 'Il punto medio di ogni serie, collegato nell’ordine della gara.', drift_v: '{d} mm tra la 1ª e l’ultima serie', drift_p: 'percorso totale {d} mm · verso {dir}', drift_ok: 'Il punto medio resta stabile da una serie all’altra: nessuno spostamento netto.', drift_ko: 'Il punto medio si sposta di {d} mm verso {dir} nel corso della gara: controllate l’impugnatura, la posizione e la fatica.',
  shape: 'Forma della rosata', shape_v: '{a} × {b} mm', shape_h: 'ellisse che contiene circa l’86 % dei colpi (2 deviazioni standard)', elong: 'allungamento {r} · asse {ax}', round: 'Rosata piuttosto rotonda: gli scarti vanno in tutte le direzioni.',
  sh_vert: 'Rosata allungata in verticale: causa frequente, la respirazione o il momento dello sgancio (colpo partito in salita o in discesa).', sh_hor: 'Rosata allungata in orizzontale: causa frequente, la tenuta dell’arma o la posizione del dito sul grilletto.', sh_diag: 'Rosata allungata in diagonale: causa frequente, una mano contratta o uno strappo sul grilletto.',
  rose_ser: 'Direzione dei colpi per serie', rose_ser_h: 'Una rosa per serie; la direzione più frequente di ogni serie è in colore scuro. Contano solo i colpi fuori dal 10.', rose_ser_v: '{h} ({n} colpi)', rose_ser_0: 'nessun colpo fuori dal 10',
  rose: 'Direzione dei colpi', rose_h: 'Numero di colpi in ogni direzione intorno al punto mirato, come su un quadrante (ore 12 in alto). Contano solo i colpi fuori dal 10.', rose_top: 'Direzione più frequente: ore {h} ({n} colpi).',
  dist: 'Distanza dal centro, colpo per colpo', dist_h: 'Più la curva è bassa, più il colpo è vicino al centro. Le linee verticali separano le serie.', tr_in: 'La rosata si stringe nel corso della gara (circa {d} mm in meno dal primo all’ultimo colpo).', tr_out: 'La rosata si allarga nel corso della gara (circa {d} mm in più dal primo all’ultimo colpo): fatica o calo di concentrazione?', tr_flat: 'Nessuna tendenza netta: la distanza dal centro resta simile dall’inizio alla fine.',
  gap: 'Tempo prima di ogni colpo', gap_h: 'Tempo trascorso dal colpo precedente. La linea tratteggiata indica il tempo abituale (mediana).', med: 'mediana {t}', c_hi: '10 e più', c_mid: '9', c_lo: 'meno di 9',
  pace: 'Punteggio secondo il ritmo', pace_h: 'I colpi in tre gruppi secondo il tempo che li precede.', fast: 'Colpi rapidi', mid: 'Colpi a ritmo medio', slow: 'Colpi lenti', avg_s: 'media {v} · {n} colpi · meno di {t}', avg_m: 'media {v} · {n} colpi', avg_l: 'media {v} · {n} colpi · più di {t}', pace_best: 'I vostri colpi migliori sono quelli {w}.', w_fast: 'rapidi', w_mid: 'a ritmo medio', w_slow: 'lenti',
  corr: 'Legame tra tempo e punteggio', corr_v: 'r = {r}', c_none: 'quasi nessun legame: il tempo impiegato non cambia il risultato', c_pos: 'i colpi tenuti più a lungo tendono a essere migliori', c_neg: 'i colpi tenuti più a lungo tendono a essere peggiori', weak: 'legame debole', modr: 'legame moderato', strong: 'legame forte',
  half: 'Inizio e fine della gara', first: '1ª metà', second: '2ª metà', h_score: 'media per colpo', h_dist: 'distanza media dal centro', h_gap: 'tempo medio tra i colpi', fatigue: 'La 2ª metà è peggiore della 1ª ({d} per colpo): pensate al recupero e alla resistenza del braccio.', better2: 'La 2ª metà è migliore della 1ª (+{d} per colpo): forse la partenza è un po’ lenta.', even: 'Le due metà della gara si equivalgono.',
  rank: 'Punteggio secondo il posto nella serie', rank_h: 'Media dei 1i colpi di ogni serie, dei 2i, ecc.', rank_lo: 'Il colpo n. {k} della serie è in media il più debole ({v}).',
  sight: 'Le prove', sight_v: '{n} colpi di prova', sight_t: '{t} di prova prima del 1° colpo di gara', sight_m: 'media delle prove {a} · dei primi 10 colpi di gara {b}', nosight: 'Nessun colpo di prova registrato per questa gara.',
  after: 'Dopo un colpo debole', after_h: 'Il colpo che segue un colpo nettamente sotto la vostra media.', after_v: '{v} in media', after_n: 'su {n} colpi deboli · media generale {m}', reb: 'Vi riprendete bene: il colpo successivo è alla vostra media o sopra.', chain: 'Un colpo debole ne porta spesso un altro: lavorate su una routine di azzeramento tra i colpi.', nofaible: 'Nessun colpo nettamente debole: niente da misurare qui.',
  streak: 'Serie di buoni colpi', st10: 'serie più lunga di {lbl}', st9: 'serie più lunga di 9 e più', ten_i: '10', ten_d: '10,0 e più',
  dec: 'I decimali', dec_v: '{v} in media', dec_h: '{x} 10 interni ({p} %) · {pl} punti decimali lasciati rispetto al massimo',
  reg: 'Costanza', reg_v: '{p} %', reg_h: 'dei colpi a meno di un punto dalla vostra mediana ({m})',
  mm: 'mm', s: 's', note: 'Sono letture frequenti, non una diagnosi: verificatele con il vostro allenatore.',
  dirs: ['l’alto', 'l’alto a destra', 'destra', 'il basso a destra', 'il basso', 'il basso a sinistra', 'sinistra', 'l’alto a sinistra'] },
 pt: { loc: 'pt-PT', nopos: 'Sem posições dos impactos para esta prova (introduzida à mão ou importada sem posições): a análise espacial precisa de uma sessão recuperada do alvo SQ.', notime: 'Sem horas de tiro para esta prova: a análise temporal precisa de uma sessão recuperada do alvo SQ.',
  drift: 'Deriva do ponto médio', drift_h: 'O ponto médio de cada série, ligado pela ordem da prova.', drift_v: '{d} mm entre a 1.ª e a última série', drift_p: 'percurso total {d} mm · para {dir}', drift_ok: 'O ponto médio mantém-se estável de uma série para a outra: sem deriva nítida.', drift_ko: 'O ponto médio desloca-se {d} mm para {dir} ao longo da prova: verifique a empunhadura, a posição e o cansaço.',
  shape: 'Forma do agrupamento', shape_v: '{a} × {b} mm', shape_h: 'elipse que contém cerca de 86 % dos impactos (2 desvios-padrão)', elong: 'alongamento {r} · eixo {ax}', round: 'Agrupamento bastante redondo: os desvios vão em todas as direções.',
  sh_vert: 'Agrupamento alongado na vertical: causa frequente, a respiração ou o momento do disparo (a subir ou a descer).', sh_hor: 'Agrupamento alongado na horizontal: causa frequente, a pega da arma ou a posição do dedo no gatilho.', sh_diag: 'Agrupamento alongado na diagonal: causa frequente, uma mão crispada ou um puxão no gatilho.',
  rose_ser: 'Direção dos impactos por série', rose_ser_h: 'Uma rosa por série; a direção mais frequente de cada série está a cor escura. Só contam os tiros fora do 10.', rose_ser_v: '{h} ({n} tiros)', rose_ser_0: 'nenhum tiro fora do 10',
  rose: 'Direção dos impactos', rose_h: 'Número de impactos em cada direção em torno do ponto visado, como num mostrador (12 h em cima). Só contam os tiros fora do 10.', rose_top: 'Direção mais frequente: {h} h ({n} tiros).',
  dist: 'Distância ao centro, tiro a tiro', dist_h: 'Quanto mais baixa a curva, mais perto do centro. As linhas verticais separam as séries.', tr_in: 'O agrupamento aperta ao longo da prova (cerca de {d} mm a menos do primeiro ao último tiro).', tr_out: 'O agrupamento abre ao longo da prova (cerca de {d} mm a mais do primeiro ao último tiro): cansaço ou perda de concentração?', tr_flat: 'Sem tendência nítida: a distância ao centro mantém-se semelhante do início ao fim.',
  gap: 'Tempo antes de cada tiro', gap_h: 'Tempo desde o tiro anterior. A linha pontilhada marca o tempo habitual (mediana).', med: 'mediana {t}', c_hi: '10 ou mais', c_mid: '9', c_lo: 'menos de 9',
  pace: 'Pontuação segundo o ritmo', pace_h: 'Os tiros em três grupos segundo o tempo que os precede.', fast: 'Tiros rápidos', mid: 'Tiros a ritmo médio', slow: 'Tiros lentos', avg_s: 'média {v} · {n} tiros · menos de {t}', avg_m: 'média {v} · {n} tiros', avg_l: 'média {v} · {n} tiros · mais de {t}', pace_best: 'Os seus melhores tiros são os {w}.', w_fast: 'rápidos', w_mid: 'a ritmo médio', w_slow: 'lentos',
  corr: 'Relação entre tempo e pontuação', corr_v: 'r = {r}', c_none: 'quase nenhuma relação: o tempo gasto não muda o resultado', c_pos: 'os tiros mais demorados tendem a ser melhores', c_neg: 'os tiros mais demorados tendem a ser piores', weak: 'relação fraca', modr: 'relação moderada', strong: 'relação forte',
  half: 'Início e fim da prova', first: '1.ª metade', second: '2.ª metade', h_score: 'média por tiro', h_dist: 'distância média ao centro', h_gap: 'tempo médio entre tiros', fatigue: 'A 2.ª metade é pior do que a 1.ª ({d} por tiro): pense na recuperação e na resistência do braço.', better2: 'A 2.ª metade é melhor do que a 1.ª (+{d} por tiro): talvez o arranque demore um pouco.', even: 'As duas metades da prova equivalem-se.',
  rank: 'Pontuação segundo o lugar na série', rank_h: 'Média dos 1.os tiros de cada série, dos 2.os, etc.', rank_lo: 'O tiro n.º {k} da série é, em média, o mais fraco ({v}).',
  sight: 'Os ensaios', sight_v: '{n} ensaios', sight_t: '{t} de ensaios antes do 1.º tiro de prova', sight_m: 'média dos ensaios {a} · dos 10 primeiros tiros de prova {b}', nosight: 'Sem ensaios registados para esta prova.',
  after: 'Depois de um tiro fraco', after_h: 'O tiro que se segue a um tiro claramente abaixo da sua média.', after_v: '{v} em média', after_n: 'em {n} tiros fracos · média geral {m}', reb: 'Recupera bem: o tiro seguinte está na sua média ou acima.', chain: 'Um tiro fraco leva muitas vezes a outro: trabalhe uma rotina de reinício entre tiros.', nofaible: 'Nenhum tiro claramente fraco: nada a medir aqui.',
  streak: 'Sequências de bons tiros', st10: 'sequência mais longa de {lbl}', st9: 'sequência mais longa de 9 ou mais', ten_i: '10', ten_d: '10,0 ou mais',
  dec: 'As décimas', dec_v: '{v} em média', dec_h: '{x} 10 interiores ({p} %) · {pl} pontos decimais deixados em relação ao máximo',
  reg: 'Constância', reg_v: '{p} %', reg_h: 'dos tiros a menos de um ponto da sua mediana ({m})',
  mm: 'mm', s: 's', note: 'São leituras frequentes, não um diagnóstico: confirme-as com o seu treinador.',
  dirs: ['cima', 'cima à direita', 'a direita', 'baixo à direita', 'baixo', 'baixo à esquerda', 'a esquerda', 'cima à esquerda'] }
};
var T = L[LANG] || L.fr;
var $ = function (id) { return document.getElementById(id); };
function fm(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function nf(v, d) { return (+v).toLocaleString(T.loc, { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
function mean(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null; }
function median(a) { if (!a.length) return null; var s = a.slice().sort(function (x, y) { return x - y; }), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
function sd(a) { if (a.length < 2) return null; var m = mean(a); return Math.sqrt(mean(a.map(function (v) { return (v - m) * (v - m); }))); }
function pearson(a, b) { if (a.length < 4) return null; var ma = mean(a), mb = mean(b), n = 0, da = 0, db = 0; a.forEach(function (v, i) { n += (v - ma) * (b[i] - mb); da += (v - ma) * (v - ma); db += (b[i] - mb) * (b[i] - mb); }); return da && db ? n / Math.sqrt(da * db) : null; }
function dur(sec) { if (sec == null || isNaN(sec)) return '–'; var s = Math.round(sec), m = Math.floor(s / 60), r = s % 60; return m ? m + ' min ' + String(r).padStart(2, '0') + ' s' : r + ' s'; }
function css(v, d) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || d; }
function dirName(x, y) { var a = Math.atan2(x, y) * 180 / Math.PI; a = (a + 360 + 22.5) % 360; return T.dirs[Math.floor(a / 45)]; }
function clockOf(x, y) { var a = (Math.atan2(x, y) * 180 / Math.PI + 360) % 360; var h = Math.round(a / 30) % 12; return h === 0 ? 12 : h; }
function card(title, val, sub, help, cls) { return '<div class="ap-c' + (cls ? ' ' + cls : '') + '"><h4>' + esc(title) + '</h4>' + (val ? '<div class="ap-v">' + val + '</div>' : '') + (sub ? '<div class="ap-s">' + sub + '</div>' : '') + (help ? '<p class="ap-h">' + help + '</p>' : '') + '</div>'; }
function svg(w, h, inner, label) { return '<svg class="ap-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '">' + inner + '</svg>'; }

/* ---------- données ---------- */
function prep(A) {
  var per = A.per || 10, dec = !!A.dec, hit = A.kind === 'hit';
  var v = A.sqv, pos = [], ess = [];
  if (v && Array.isArray(v.shots)) {
    pos = v.shots.filter(function (p) { return !p.e; }).slice().sort(function (a, b) { return (a.o || 0) - (b.o || 0) || (a.t || 0) - (b.t || 0); }).slice(0, A.shots.length);
    ess = v.shots.filter(function (p) { return p.e; }).slice().sort(function (a, b) { return (a.t || 0) - (b.t || 0); });
  }
  var all = (v && v.shots || []).filter(function (p) { return !isNaN(p.t); }), k = all.length && Math.max.apply(null, all.map(function (p) { return p.t; })) > 1e11 ? 1000 : 1;
  var shots = A.shots.map(function (s, i) {
    var p = pos[i], val = p && !isNaN(p.sd) ? (dec ? p.sd : Math.floor(p.sd + 1e-9)) : +s.v;
    if (!p || isNaN(p.sd)) val = +s.v;
    return { i: i, ser: Math.floor(i / per), r: i % per, v: +s.v, sd: p && !isNaN(p.sd) ? p.sd : null, x10: !!s.x || !!(p && p.x10), x: p && isFinite(p.x) ? +p.x : null, y: p && isFinite(p.y) ? -p.y : null, /* la SQ compte y vers le bas : on le remet vers le haut */ t: p && !isNaN(p.t) ? p.t / k : null };
  });
  shots.forEach(function (s, i) { var prev = i ? shots[i - 1].t : (ess.length ? ess[ess.length - 1].t / k : null); s.gap = s.t != null && prev != null && s.t >= prev ? s.t - prev : null; });
  return { A: A, per: per, dec: dec, hit: hit, shots: shots, ess: ess.map(function (p) { return { v: p.sd, t: p.t / k }; }), hasPos: shots.filter(function (s) { return s.x != null; }).length >= 5, hasTime: shots.filter(function (s) { return s.gap != null; }).length >= 5, pistol: !/^c/.test(A.disc || '') };
}

/* ---------- 6. spatial ---------- */
function spatial(D) {
  if (!D.hasPos) return '<p class="an-n">' + esc(T.nopos) + '</p>';
  var P = D.shots.filter(function (s) { return s.x != null; }), h = '';
  var cx = mean(P.map(function (s) { return s.x; })), cy = mean(P.map(function (s) { return s.y; }));
  // séries
  var S = []; P.forEach(function (s) { (S[s.ser] = S[s.ser] || []).push(s); });
  var C = S.filter(Boolean).map(function (a, j) { return { n: a[0].ser + 1, x: mean(a.map(function (s) { return s.x; })), y: mean(a.map(function (s) { return s.y; })) }; });
  // ellipse (covariance)
  var sxx = mean(P.map(function (s) { return (s.x - cx) * (s.x - cx); })), syy = mean(P.map(function (s) { return (s.y - cy) * (s.y - cy); })), sxy = mean(P.map(function (s) { return (s.x - cx) * (s.y - cy); }));
  var tr = sxx + syy, det = sxx * syy - sxy * sxy, l1 = tr / 2 + Math.sqrt(Math.max(0, tr * tr / 4 - det)), l2 = tr / 2 - Math.sqrt(Math.max(0, tr * tr / 4 - det));
  var ang = 0.5 * Math.atan2(2 * sxy, sxx - syy); // angle de l'axe principal depuis l'axe X
  var A2 = 2 * Math.sqrt(l1), B2 = 2 * Math.sqrt(Math.max(l2, 0)), ratio = B2 ? A2 / B2 : 1;
  // dessin
  var ext = Math.max(12, Math.max.apply(null, P.map(function (s) { return Math.max(Math.abs(s.x - cx), Math.abs(s.y - cy)); })) * 1.15, A2 * 1.1);
  var W = 320, sc = (W / 2 - 14) / ext, X = function (v) { return W / 2 + (v - cx) * sc; }, Y = function (v) { return W / 2 - (v - cy) * sc; };
  var g = '<rect width="' + W + '" height="' + W + '" fill="' + css('--card', '#fff') + '"/>';
  var tg = D.pistol ? { r10: 5.75, pas: 8 } : { r10: 0.25, pas: 2.5 };
  for (var k = 10; k >= 1; k--) { var r = (tg.r10 + (10 - k) * tg.pas) * sc; if (r < W * 1.5) g += '<circle cx="' + X(0) + '" cy="' + Y(0) + '" r="' + r + '" fill="none" stroke="' + css('--line', '#ccd') + '"/>'; }
  g += '<line x1="' + X(0) + '" y1="0" x2="' + X(0) + '" y2="' + W + '" stroke="' + css('--line', '#ccd') + '" stroke-dasharray="3 4"/><line x1="0" y1="' + Y(0) + '" x2="' + W + '" y2="' + Y(0) + '" stroke="' + css('--line', '#ccd') + '" stroke-dasharray="3 4"/>';
  P.forEach(function (s) { g += '<circle cx="' + X(s.x) + '" cy="' + Y(s.y) + '" r="3.2" fill="#AEB9C6" opacity=".8"/>'; });
  g += '<ellipse cx="' + X(cx) + '" cy="' + Y(cy) + '" rx="' + (A2 * sc) + '" ry="' + (B2 * sc) + '" transform="rotate(' + (-ang * 180 / Math.PI) + ' ' + X(cx) + ' ' + Y(cy) + ')" fill="#14E5BF" fill-opacity=".12" stroke="#08705F" stroke-width="2" stroke-dasharray="6 4"/>';
  if (C.length > 1) g += '<polyline points="' + C.map(function (c) { return X(c.x) + ',' + Y(c.y); }).join(' ') + '" fill="none" stroke="#0B2B26" stroke-width="2.5" marker-end="url(#apArr)"/>';
  C.forEach(function (c) { g += '<circle cx="' + X(c.x) + '" cy="' + Y(c.y) + '" r="10" fill="#14E5BF" stroke="#08705F" stroke-width="2"/><text x="' + X(c.x) + '" y="' + (Y(c.y) + 4) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#0B2B26">' + c.n + '</text>'; });
  g = '<defs><marker id="apArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#0B2B26"/></marker></defs>' + g;
  var drift = C.length > 1 ? Math.hypot(C[C.length - 1].x - C[0].x, C[C.length - 1].y - C[0].y) : 0, path = 0;
  for (var j = 1; j < C.length; j++) path += Math.hypot(C[j].x - C[j - 1].x, C[j].y - C[j - 1].y);
  var dirD = C.length > 1 ? dirName(C[C.length - 1].x - C[0].x, C[C.length - 1].y - C[0].y) : '';
  var tg10 = D.pistol ? 8 : 2.5, driftKo = drift > tg10 * 0.6;
  // orientation de l'axe principal en heures de cadran
  var deg = (90 - ang * 180 / Math.PI + 360) % 180, h1 = Math.round(deg / 30) % 12, ha = h1 === 0 ? 12 : h1, hb = (h1 + 6) % 12 === 0 ? 12 : (h1 + 6) % 12, ax = (ha === 12 || (hb !== 12 && ha < hb) ? ha + ' h – ' + hb : hb + ' h – ' + ha) + ' h';
  var shapeTxt = ratio < 1.3 ? T.round : (deg < 20 || deg > 160 ? T.sh_vert : (deg > 70 && deg < 110 ? T.sh_hor : T.sh_diag));
  h += '<div class="ap-grid"><div class="ap-fig">' + svg(W, W, g, T.drift) + '<p class="ap-cap">' + esc(T.drift_h) + '</p></div><div class="ap-cards">'
    + (C.length > 1 ? card(T.drift, fm(T.drift_v, { d: nf(drift, 1) }), fm(T.drift_p, { d: nf(path, 1), dir: dirD }), esc(driftKo ? fm(T.drift_ko, { d: nf(drift, 1), dir: dirD }) : T.drift_ok), driftKo ? 'warn' : '') : '')
    + card(T.shape, fm(T.shape_v, { a: nf(A2 * 2, 1), b: nf(B2 * 2, 1) }), fm(T.elong, { r: nf(ratio, 2), ax: ax }) + '<br>' + esc(T.shape_h), esc(shapeTxt), ratio >= 1.3 ? 'warn' : '')
    + '</div></div>';
  // rose
  var out = P.filter(function (s) { return !(D.dec ? s.v >= 10 : s.v >= 10); }), cnt = []; for (var q = 0; q < 12; q++) cnt.push(0);
  out.forEach(function (s) { cnt[clockOf(s.x, s.y) % 12]++; });
  if (out.length) {
    var R = 120, W2 = 300, mx = Math.max.apply(null, cnt), gr = '<circle cx="150" cy="150" r="' + R + '" fill="none" stroke="' + css('--line', '#ccd') + '"/><circle cx="150" cy="150" r="' + R / 2 + '" fill="none" stroke="' + css('--line', '#ccd') + '" stroke-dasharray="3 4"/>';
    cnt.forEach(function (c, i) { var a0 = (i * 30 - 15 - 90) * Math.PI / 180, a1 = (i * 30 + 15 - 90) * Math.PI / 180, rr = mx ? R * c / mx : 0;
      if (c) gr += '<path d="M150,150 L' + (150 + rr * Math.cos(a0)) + ',' + (150 + rr * Math.sin(a0)) + ' A' + rr + ',' + rr + ' 0 0 1 ' + (150 + rr * Math.cos(a1)) + ',' + (150 + rr * Math.sin(a1)) + ' Z" fill="' + (c === mx ? '#08705F' : '#14E5BF') + '" stroke="' + css('--card', '#fff') + '"/>';
      var am = (i * 30 - 90) * Math.PI / 180; gr += '<text x="' + (150 + (R + 14) * Math.cos(am)) + '" y="' + (154 + (R + 14) * Math.sin(am)) + '" text-anchor="middle" font-size="11" fill="' + css('--mut', '#5a6676') + '">' + (i || 12) + '</text>';
      if (c) gr += '<text x="' + (150 + Math.max(rr - 12, 14) * Math.cos(am)) + '" y="' + (154 + Math.max(rr - 12, 14) * Math.sin(am)) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + (c === mx ? '#fff' : '#0B2B26') + '">' + c + '</text>'; });
    var top = cnt.indexOf(mx);
    h += '<h3 class="ap-t">' + esc(T.rose) + '</h3><div class="ap-grid"><div class="ap-fig">' + svg(W2, W2, gr, T.rose) + '</div><div class="ap-cards">' + card(T.rose, fm(T.rose_top, { h: top || 12, n: mx }), '', esc(T.rose_h)) + '</div></div>';
    // rose de chaque série (échelle propre à la série)
    var SR = []; out.forEach(function (s) { (SR[s.ser] = SR[s.ser] || []).push(s); });
    var nser = Math.max.apply(null, D.shots.map(function (s) { return s.ser; })) + 1, mini = '';
    for (var si = 0; si < nser; si++) {
      var cs = []; for (var q2 = 0; q2 < 12; q2++) cs.push(0);
      (SR[si] || []).forEach(function (s) { cs[clockOf(s.x, s.y) % 12]++; });
      var ms = Math.max.apply(null, cs), R3 = 60, g3 = '<circle cx="80" cy="80" r="' + R3 + '" fill="none" stroke="' + css('--line', '#ccd') + '"/>';
      [0, 3, 6, 9].forEach(function (i) { var am = (i * 30 - 90) * Math.PI / 180; g3 += '<text x="' + (80 + (R3 + 11) * Math.cos(am)) + '" y="' + (84 + (R3 + 11) * Math.sin(am)) + '" text-anchor="middle" font-size="10" fill="' + css('--mut', '#5a6676') + '">' + (i || 12) + '</text>'; });
      cs.forEach(function (c, i) { if (!c) return; var a0 = (i * 30 - 15 - 90) * Math.PI / 180, a1 = (i * 30 + 15 - 90) * Math.PI / 180, rr = R3 * c / ms, am = (i * 30 - 90) * Math.PI / 180;
        g3 += '<path d="M80,80 L' + (80 + rr * Math.cos(a0)) + ',' + (80 + rr * Math.sin(a0)) + ' A' + rr + ',' + rr + ' 0 0 1 ' + (80 + rr * Math.cos(a1)) + ',' + (80 + rr * Math.sin(a1)) + ' Z" fill="' + (c === ms ? '#08705F' : '#14E5BF') + '" stroke="' + css('--card', '#fff') + '"/>';
        if (rr > 18) g3 += '<text x="' + (80 + (rr - 10) * Math.cos(am)) + '" y="' + (84 + (rr - 10) * Math.sin(am)) + '" text-anchor="middle" font-size="10" font-weight="700" fill="' + (c === ms ? '#fff' : '#0B2B26') + '">' + c + '</text>'; });
      var tops = []; cs.forEach(function (c, i) { if (c && c === ms) tops.push((i || 12) + ' h'); });
      mini += '<div class="ap-mini"><b>S' + (si + 1) + '</b>' + svg(160, 160, g3, T.rose + ' S' + (si + 1)) + '<small>' + esc(ms ? fm(T.rose_ser_v, { h: tops.join(', '), n: ms }) : T.rose_ser_0) + '</small></div>';
    }
    if (nser > 1) h += '<h3 class="ap-t" data-ps>' + esc(T.rose_ser) + '</h3><style>.ap-minis{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}.ap-mini{border:1px solid var(--line,#d5dbe3);border-radius:12px;padding:8px;text-align:center}.ap-mini b{display:block}.ap-mini svg{width:100%;max-width:160px;height:auto}.ap-mini small{display:block;color:var(--mut,#5a6676);font-size:.82rem}</style><div class="ap-minis">' + mini + '</div><p class="ap-cap">' + esc(T.rose_ser_h) + '</p>';
  }
  // distance au centre coup par coup
  var dist = D.shots.map(function (s) { return s.x != null ? Math.hypot(s.x, s.y) : null; });
  var idx = [], dv = []; dist.forEach(function (d, i) { if (d != null) { idx.push(i); dv.push(d); } });
  var r2 = pearson(idx, dv), slope = 0; if (idx.length > 3) { var mi = mean(idx), md = mean(dv), nn = 0, dd = 0; idx.forEach(function (x, i) { nn += (x - mi) * (dv[i] - md); dd += (x - mi) * (x - mi); }); slope = dd ? nn / dd : 0; }
  var span = slope * (idx[idx.length - 1] - idx[0]), trTxt = Math.abs(span) < (D.pistol ? 3 : 1) || Math.abs(r2 || 0) < .2 ? T.tr_flat : span < 0 ? fm(T.tr_in, { d: nf(-span, 1) }) : fm(T.tr_out, { d: nf(span, 1) });
  h += '<h3 class="ap-t">' + esc(T.dist) + '</h3>' + lineShots(D, dist, T.mm, 1, span, idx) + '<p class="ap-cap">' + esc(T.dist_h) + '</p><p class="an-n"><b>' + esc(trTxt) + '</b></p>';
  h += distBySeries(D, dist);
  return h;
}
function lineShots(D, vals, unit, d, slope, idx) {
  var n = vals.length, ok = vals.filter(function (v) { return v != null; }); if (!ok.length) return '';
  var W = 680, H = 220, L = 62, R = 12, Tp = 14, B = 26, mx = Math.max.apply(null, ok) * 1.1 || 1;
  var x = function (i) { return L + (W - L - R) * (n > 1 ? i / (n - 1) : .5); }, y = function (v) { return Tp + (H - Tp - B) * (1 - v / mx); };
  var g = '', ln = css('--line', '#ccd'), mu = css('--mut', '#5a6676');
  [0, mx / 2, mx / 1.1].forEach(function (v) { g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + ln + '"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="11" fill="' + mu + '">' + nf(v, d) + ' ' + unit + '</text>'; });
  for (var s = 1; s * D.per < n; s++) g += '<line x1="' + x(s * D.per - .5) + '" x2="' + x(s * D.per - .5) + '" y1="' + Tp + '" y2="' + (H - B) + '" stroke="' + ln + '" stroke-dasharray="2 3"/>';
  for (var s2 = 0; s2 * D.per < n; s2++) g += '<text x="' + x(Math.min(n - 1, s2 * D.per + (D.per - 1) / 2)) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="' + mu + '">S' + (s2 + 1) + '</text>';
  g += '<polyline points="' + vals.map(function (v, i) { return v == null ? null : x(i) + ',' + y(v); }).filter(Boolean).join(' ') + '" fill="none" stroke="#14E5BF" stroke-width="2"/>';
  vals.forEach(function (v, i) { if (v != null) g += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3" fill="#08705F"/>'; });
  if (idx && idx.length > 3) { var mi = mean(idx), md = mean(idx.map(function (i) { return vals[i]; })), y0 = md + slope / (idx[idx.length - 1] - idx[0] || 1) * (idx[0] - mi), y1 = md + slope / (idx[idx.length - 1] - idx[0] || 1) * (idx[idx.length - 1] - mi);
    g += '<line x1="' + x(idx[0]) + '" y1="' + y(y0) + '" x2="' + x(idx[idx.length - 1]) + '" y2="' + y(y1) + '" stroke="' + css('--txt', '#1c2430') + '" stroke-width="2" stroke-dasharray="6 5"/>'; }
  return svg(W, H, g, T.dist);
}

/* ---------- 7. temporel ---------- */
var PD = {
  fr: ['Distance au centre, par série', 'Série', 'Distance moyenne', 'Plus près', 'Plus loin', 'Écart type', 'En gras : la série la plus serrée autour du centre. Distances en mm, du centre de la cible au centre de l’impact.'],
  en: ['Distance from the centre, by series', 'Series', 'Average distance', 'Closest', 'Furthest', 'Standard deviation', 'In bold: the series closest to the centre. Distances in mm, from the centre of the target to the centre of the shot.'],
  es: ['Distancia al centro, por serie', 'Serie', 'Distancia media', 'Más cerca', 'Más lejos', 'Desviación típica', 'En negrita: la serie más cerrada alrededor del centro. Distancias en mm, del centro del blanco al centro del impacto.'],
  de: ['Abstand zur Mitte, pro Serie', 'Serie', 'Mittlerer Abstand', 'Am nächsten', 'Am weitesten', 'Standardabweichung', 'Fett: die Serie, die am engsten um die Mitte liegt. Abstände in mm, von der Scheibenmitte zur Treffermitte.'],
  it: ['Distanza dal centro, per serie', 'Serie', 'Distanza media', 'Più vicino', 'Più lontano', 'Deviazione standard', 'In grassetto: la serie più raccolta attorno al centro. Distanze in mm, dal centro del bersaglio al centro dell’impatto.'],
  pt: ['Distância ao centro, por série', 'Série', 'Distância média', 'Mais perto', 'Mais longe', 'Desvio padrão', 'A negrito: a série mais agrupada à volta do centro. Distâncias em mm, do centro do alvo ao centro do impacto.']
};
var TD = PD[LANG] || PD.fr;
function distBySeries(D, dist) {
  var nS = Math.ceil(D.shots.length / D.per), R = [];
  for (var k = 0; k < nS; k++) { var v = []; D.shots.forEach(function (s, i) { if (s.ser === k && dist[i] != null) v.push(dist[i]); }); if (v.length) R.push({ k: k, m: mean(v), lo: Math.min.apply(null, v), hi: Math.max.apply(null, v), sd: v.length > 1 ? Math.sqrt(mean(v.map(function (x) { var d = x - mean(v); return d * d; }))) : null }); }
  if (R.length < 2) return '';
  var best = R.reduce(function (a, r) { return r.m < a.m ? r : a; }), mm = function (v) { return v == null ? '–' : nf(v, 1) + ' mm'; };
  return '<h3 class="ap-t" data-ps>' + esc(TD[0]) + '</h3><div class="ap-tab" style="overflow-x:auto"><table><thead><tr><th scope="col">' + esc(TD[1]) + '</th><th scope="col">' + esc(TD[2]) + '</th><th scope="col">' + esc(TD[3]) + '</th><th scope="col">' + esc(TD[4]) + '</th><th scope="col">' + esc(TD[5]) + '</th></tr></thead><tbody>'
    + R.map(function (r) { var b = r === best; return '<tr' + (b ? ' style="font-weight:700"' : '') + '><th scope="row">S' + (r.k + 1) + '</th><td>' + mm(r.m) + '</td><td>' + mm(r.lo) + '</td><td>' + mm(r.hi) + '</td><td>' + mm(r.sd) + '</td></tr>'; }).join('')
    + '</tbody></table></div><p class="ap-cap">' + esc(TD[6]) + '</p>';
}
var PS = {
  fr: ['Globalement', 'Par série', 'Série', 'Score', 'Temps moyen avant le coup', 'Plus court', 'Plus long', 'Moyenne des coups rapides', 'Moyenne des coups lents', 'Rapides / lents : moins / plus de {t} avant le coup (temps médian du match).'],
  en: ['Overall', 'By series', 'Series', 'Score', 'Average time before the shot', 'Shortest', 'Longest', 'Average of quick shots', 'Average of slow shots', 'Quick / slow: less / more than {t} before the shot (median time of the match).'],
  es: ['Globalmente', 'Por serie', 'Serie', 'Puntuación', 'Tiempo medio antes del disparo', 'Más corto', 'Más largo', 'Media de los disparos rápidos', 'Media de los disparos lentos', 'Rápidos / lentos: menos / más de {t} antes del disparo (tiempo mediano del match).'],
  de: ['Insgesamt', 'Pro Serie', 'Serie', 'Ergebnis', 'Mittlere Zeit vor dem Schuss', 'Kürzeste', 'Längste', 'Mittel der schnellen Schüsse', 'Mittel der langsamen Schüsse', 'Schnell / langsam: weniger / mehr als {t} vor dem Schuss (Median des Wettkampfs).'],
  it: ['Nel complesso', 'Per serie', 'Serie', 'Punteggio', 'Tempo medio prima del colpo', 'Più breve', 'Più lungo', 'Media dei colpi rapidi', 'Media dei colpi lenti', 'Rapidi / lenti: meno / più di {t} prima del colpo (tempo mediano della gara).'],
  pt: ['Globalmente', 'Por série', 'Série', 'Pontuação', 'Tempo médio antes do tiro', 'Mais curto', 'Mais longo', 'Média dos tiros rápidos', 'Média dos tiros lentos', 'Rápidos / lentos: menos / mais de {t} antes do tiro (tempo mediano da prova).']
};
var TP = PS[LANG] || PS.fr;
var PN = {
  fr: { lab: 'Découper le match en', unit: 'parties égales', part: 'Partie {k}', rng: 'coups {a}–{b}', fat: 'La dernière partie est moins bonne que la première ({d} par coup) : pensez à la récupération et à l’endurance du bras.', bet: 'La dernière partie est meilleure que la première (+{d} par coup) : la mise en route est peut-être un peu longue.', even: 'La première et la dernière partie du match se valent.' },
  en: { lab: 'Split the match into', unit: 'equal parts', part: 'Part {k}', rng: 'shots {a}–{b}', fat: 'The last part is weaker than the first ({d} per shot): think about recovery and arm endurance.', bet: 'The last part is better than the first (+{d} per shot): getting started may take a little long.', even: 'The first and last parts of the match are on a par.' },
  es: { lab: 'Dividir el match en', unit: 'partes iguales', part: 'Parte {k}', rng: 'disparos {a}–{b}', fat: 'La última parte es peor que la primera ({d} por disparo): piense en la recuperación y la resistencia del brazo.', bet: 'La última parte es mejor que la primera (+{d} por disparo): quizá cueste un poco arrancar.', even: 'La primera y la última parte del match están igualadas.' },
  de: { lab: 'Wettkampf teilen in', unit: 'gleiche Teile', part: 'Teil {k}', rng: 'Schüsse {a}–{b}', fat: 'Der letzte Teil ist schwächer als der erste ({d} pro Schuss): an Erholung und Ausdauer des Arms denken.', bet: 'Der letzte Teil ist besser als der erste (+{d} pro Schuss): Der Einstieg dauert vielleicht etwas lang.', even: 'Erster und letzter Teil des Wettkampfs sind gleichwertig.' },
  it: { lab: 'Dividere la gara in', unit: 'parti uguali', part: 'Parte {k}', rng: 'colpi {a}–{b}', fat: 'L’ultima parte è peggiore della prima ({d} per colpo): pensate al recupero e alla resistenza del braccio.', bet: 'L’ultima parte è migliore della prima (+{d} per colpo): forse la partenza è un po’ lenta.', even: 'La prima e l’ultima parte della gara si equivalgono.' },
  pt: { lab: 'Dividir a prova em', unit: 'partes iguais', part: 'Parte {k}', rng: 'tiros {a}–{b}', fat: 'A última parte é pior do que a primeira ({d} por tiro): pense na recuperação e na resistência do braço.', bet: 'A última parte é melhor do que a primeira (+{d} por tiro): talvez o arranque demore um pouco.', even: 'A primeira e a última parte da prova equivalem-se.' }
};
var TN = PN[LANG] || PN.fr;
function paceBySeries(D, med) {
  var rows = '', nS = Math.ceil(D.shots.length / D.per), fv = function (v) { return v == null ? '–' : nf(v, 2); };
  for (var k = 0; k < nS; k++) {
    var sh = D.shots.filter(function (s) { return s.ser === k; }), G = sh.filter(function (s) { return s.gap != null; });
    if (!sh.length) continue;
    var gp = G.map(function (s) { return s.gap; }), q = G.filter(function (s) { return s.gap <= med; }), l = G.filter(function (s) { return s.gap > med; });
    var sc = sh.reduce(function (a, s) { return a + s.v; }, 0);
    rows += '<tr><th scope="row">S' + (k + 1) + '</th><td>' + nf(sc, D.dec ? 1 : 0) + '</td><td>' + (gp.length ? dur(mean(gp)) : '–') + '</td><td>' + (gp.length ? dur(Math.min.apply(null, gp)) : '–') + '</td><td>' + (gp.length ? dur(Math.max.apply(null, gp)) : '–') + '</td><td>' + fv(q.length ? mean(q.map(function (s) { return s.v; })) : null) + '</td><td>' + fv(l.length ? mean(l.map(function (s) { return s.v; })) : null) + '</td></tr>';
  }
  if (!rows) return '';
  return '<h3 data-ps>' + esc(TP[1]) + '</h3><div class="ap-tab" style="overflow-x:auto"><table style="max-width:none"><thead><tr><th scope="col">' + esc(TP[2]) + '</th><th scope="col">' + esc(TP[3]) + '</th><th scope="col">' + esc(TP[4]) + '</th><th scope="col">' + esc(TP[5]) + '</th><th scope="col">' + esc(TP[6]) + '</th><th scope="col">' + esc(TP[7]) + '</th><th scope="col">' + esc(TP[8]) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div><p class="ap-cap">' + esc(fm(TP[9], { t: dur(med) })) + '</p>';
}
function temporal(D) {
  if (!D.hasTime) return '<p class="an-n">' + esc(T.notime) + '</p>';
  var S = D.shots.filter(function (s) { return s.gap != null; }), h = '', gaps = S.map(function (s) { return s.gap; }), med = median(gaps);
  var hi = function (s) { return D.hit ? s.v >= 1 : (D.dec ? s.v >= 10 : s.v >= 10); }, midf = function (s) { return !D.hit && Math.floor(s.v + 1e-9) === 9; };
  // barres
  var n = D.shots.length, W = 680, H = 230, Lm = 56, R = 12, Tp = 14, B = 26, mx = Math.min(Math.max.apply(null, gaps), med * 4) * 1.08;
  var bw = (W - Lm - R) / n, y = function (v) { return Tp + (H - Tp - B) * (1 - Math.min(v, mx) / mx); }, g = '', ln = css('--line', '#ccd'), mu = css('--mut', '#5a6676');
  [0, mx / 2, mx].forEach(function (v) { g += '<line x1="' + Lm + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + ln + '"/><text x="' + (Lm - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="11" fill="' + mu + '">' + nf(v, 0) + ' s</text>'; });
  D.shots.forEach(function (s, i) { if (s.gap == null) return; var c = hi(s) ? '#08705F' : midf(s) ? '#14E5BF' : '#AEB9C6';
    g += '<rect x="' + (Lm + i * bw + 1) + '" y="' + y(s.gap) + '" width="' + Math.max(1, bw - 2) + '" height="' + (H - B - y(s.gap)) + '" fill="' + c + '"/>' + (s.gap > mx ? '<text x="' + (Lm + i * bw + bw / 2) + '" y="' + (Tp + 10) + '" text-anchor="middle" font-size="10" fill="' + mu + '">↑</text>' : ''); });
  for (var k = 0; k * D.per < n; k++) g += '<text x="' + (Lm + (k * D.per + D.per / 2) * bw) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="' + mu + '">S' + (k + 1) + '</text>';
  g += '<line x1="' + Lm + '" x2="' + (W - R) + '" y1="' + y(med) + '" y2="' + y(med) + '" stroke="' + css('--txt', '#1c2430') + '" stroke-width="1.5" stroke-dasharray="6 5"/><text x="' + (W - R) + '" y="' + (y(med) - 4) + '" text-anchor="end" font-size="11" fill="' + css('--txt', '#1c2430') + '">' + esc(fm(T.med, { t: dur(med) })) + '</text>';
  h += '<h3>' + esc(TP[0]) + '</h3>';
  h += '<h3 class="ap-t">' + esc(T.gap) + '</h3>' + svg(W, H, g, T.gap) + '<ul class="ap-leg"><li><i style="background:#08705F"></i>' + esc(T.c_hi) + '</li><li><i style="background:#14E5BF"></i>' + esc(T.c_mid) + '</li><li><i style="background:#AEB9C6"></i>' + esc(T.c_lo) + '</li></ul><p class="ap-cap">' + esc(T.gap_h) + '</p>';
  // rythme
  var srt = S.slice().sort(function (a, b) { return a.gap - b.gap; }), t1 = Math.floor(srt.length / 3), grp = [srt.slice(0, t1), srt.slice(t1, srt.length - t1), srt.slice(srt.length - t1)];
  var ms = grp.map(function (a) { return mean(a.map(function (s) { return s.v; })); }), fv = function (v) { return v == null ? '–' : nf(v, 2); };
  var best = ms.indexOf(Math.max.apply(null, ms.filter(function (v) { return v != null; }))), lim1 = grp[0].length ? grp[0][grp[0].length - 1].gap : 0, lim2 = grp[2].length ? grp[2][0].gap : 0;
  var cards = card(T.fast, fv(ms[0]), esc(fm(T.avg_s, { v: fv(ms[0]), n: grp[0].length, t: dur(lim1) })), '', best === 0 ? 'good' : '')
    + card(T.mid, fv(ms[1]), esc(fm(T.avg_m, { v: fv(ms[1]), n: grp[1].length })), '', best === 1 ? 'good' : '')
    + card(T.slow, fv(ms[2]), esc(fm(T.avg_l, { v: fv(ms[2]), n: grp[2].length, t: dur(lim2) })), '', best === 2 ? 'good' : '');
  var r = pearson(S.map(function (s) { return s.gap; }), S.map(function (s) { return s.v; })), ar = Math.abs(r || 0);
  cards += card(T.corr, fm(T.corr_v, { r: r == null ? '–' : nf(r, 2) }), esc(ar < .15 ? T.c_none : r > 0 ? T.c_pos : T.c_neg), esc(ar < .15 ? '' : ar < .35 ? T.weak : ar < .6 ? T.modr : T.strong));
  h += '<h3 class="ap-t">' + esc(T.pace) + '</h3><p class="ap-cap">' + esc(T.pace_h) + '</p><div class="ap-cards ap-row">' + cards + '</div><p class="an-n"><b>' + esc(fm(T.pace_best, { w: [T.w_fast, T.w_mid, T.w_slow][best] })) + '</b></p>';
  h += paceBySeries(D, med);
  // moitiés, ou 2 à 6 parties égales au choix
  var np = 2; try { np = Math.max(2, Math.min(6, parseInt(localStorage.getItem('mts-sq-parts'), 10) || 2)); } catch (e) {}
  var nS = D.shots.length; if (np > nS) np = Math.max(2, Math.min(nS, 6));
  var P = []; for (var pi = 0; pi < np; pi++) { var a0 = Math.round(pi * nS / np), a1 = Math.round((pi + 1) * nS / np); P.push({ a: a0, b: a1, s: D.shots.slice(a0, a1) }); }
  var f = function (a, k) { var v = a.map(k).filter(function (x) { return x != null; }); return v.length ? mean(v) : null; };
  var kv = function (s) { return s.v; }, kd = function (s) { return s.x != null ? Math.hypot(s.x, s.y) : null; }, kg = function (s) { return s.gap; };
  P.forEach(function (p) { p.sc = f(p.s, kv); p.d = f(p.s, kd); p.g = f(p.s, kg); });
  var sc1 = P[0].sc, sc2 = P[np - 1].sc, diff = sc2 - sc1, thr = D.dec ? .08 : .1;
  var msg = np === 2 ? (diff < -thr ? fm(T.fatigue, { d: '−' + nf(-diff, 2) }) : diff > thr ? fm(T.better2, { d: nf(diff, 2) }) : T.even)
    : (diff < -thr ? fm(TN.fat, { d: '−' + nf(-diff, 2) }) : diff > thr ? fm(TN.bet, { d: nf(diff, 2) }) : TN.even);
  var scs = P.map(function (p) { return p.sc; }).filter(function (v) { return v != null; }), bestP = Math.max.apply(null, scs), worstP = Math.min.apply(null, scs);
  var head = P.map(function (p, i) { return '<th scope="col">' + esc(np === 2 ? (i ? T.second : T.first) : fm(TN.part, { k: i + 1 })) + '<br><small style="font-weight:400;white-space:nowrap">' + esc(fm(TN.rng, { a: p.a + 1, b: p.b })) + '</small></th>'; }).join('');
  var row = function (lab, k, fmt, mark) { return '<tr><th scope="row">' + esc(lab) + '</th>' + P.map(function (p) { var v = p[k], hl = mark && np > 2 && scs.length > 2 && bestP !== worstP && (v === bestP ? ' style="font-weight:700;color:#08705F"' : v === worstP ? ' style="font-weight:700;color:#B3261E"' : ''); return '<td' + (hl || '') + '>' + (v == null ? '–' : fmt(v)) + '</td>'; }).join('') + '</tr>'; };
  var pick = '<div class="ap-parts" role="group" aria-label="' + esc(TN.lab) + '" style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:.2rem 0 .6rem"><span style="font-weight:600;margin-right:4px">' + esc(TN.lab) + '</span>'
    + [2, 3, 4, 5, 6].map(function (n) { var on = n === np, dis = n > nS; return '<button type="button" data-ap-parts="' + n + '" aria-pressed="' + on + '"' + (dis ? ' disabled' : '') + ' style="min-width:44px;min-height:44px;border-radius:10px;border:1px solid ' + (on ? '#0e756e' : 'var(--line,#d5dbe3)') + ';background:' + (on ? '#0e756e' : 'var(--card,#fff)') + ';color:' + (on ? '#fff' : 'var(--txt,#1b2430)') + ';font:inherit;font-weight:600;cursor:pointer">' + n + '</button>'; }).join('') + '<span class="ap-cap" style="margin:0 0 0 4px">' + esc(TN.unit) + '</span></div>';
  D._half = '<h3 class="ap-t">' + esc(T.half) + '</h3>' + pick + '<div class="ap-tab" style="overflow-x:auto"><table><thead><tr><th></th>' + head + '</tr></thead><tbody>'
    + row(T.h_score, 'sc', function (v) { return nf(v, 2); }, true) + (P.some(function (p) { return p.d != null; }) ? row(T.h_dist, 'd', function (v) { return nf(v, 1) + ' mm'; }) : '') + row(T.h_gap, 'g', dur) + '</tbody></table></div><p class="an-n"><b>' + esc(msg) + '</b></p>';
  // essais
  if (D.ess.length) {
    var first = D.shots.find(function (s) { return s.t != null; }), tEss = first ? first.t - D.ess[0].t : null, mEss = mean(D.ess.filter(function (e) { return !isNaN(e.v); }).map(function (e) { return D.dec ? e.v : Math.floor(e.v + 1e-9); })), m10 = mean(D.shots.slice(0, 10).map(function (s) { return s.v; }));
    D._ess = '<h3 class="ap-t">' + esc(T.sight) + '</h3><div class="ap-cards ap-row">' + card(T.sight, esc(fm(T.sight_v, { n: D.ess.length })), esc(fm(T.sight_t, { t: dur(tEss) })), esc(fm(T.sight_m, { a: mEss == null ? '–' : nf(mEss, 2), b: nf(m10, 2) }))) + '</div>';
  }
  return h;
}


/* ---------- rang du coup dans la série (score) ---------- */
function rankBlock(D) {
  var r = '';
  // rang dans la série
  var rk = []; for (var q = 0; q < D.per; q++) rk.push(mean(D.shots.filter(function (s) { return s.r === q; }).map(function (s) { return s.v; })));
  if (D.shots.length >= D.per * 2) {
    var ok = rk.filter(function (v) { return v != null; }), lo = Math.min.apply(null, ok), hi2 = Math.max.apply(null, ok), base = Math.max(0, lo - (hi2 - lo || 1) * .6), W3 = 680, H3 = 200, bw3 = (W3 - 50) / D.per, y3 = function (v) { return 14 + (H3 - 40) * (1 - (v - base) / ((hi2 - base) || 1)); }, g3 = '';
    rk.forEach(function (v, i) { if (v == null) return; g3 += '<rect x="' + (40 + i * bw3 + 4) + '" y="' + y3(v) + '" width="' + (bw3 - 8) + '" height="' + (H3 - 26 - y3(v)) + '" fill="' + (v === lo ? '#AEB9C6' : '#14E5BF') + '"/><text x="' + (40 + i * bw3 + bw3 / 2) + '" y="' + (y3(v) - 4) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + css('--txt', '#1c2430') + '">' + nf(v, 2) + '</text><text x="' + (40 + i * bw3 + bw3 / 2) + '" y="' + (H3 - 8) + '" text-anchor="middle" font-size="11" fill="' + css('--mut', '#5a6676') + '">' + (i + 1) + '</text>'; });
    r += '<h3 class="ap-t">' + esc(T.rank) + '</h3>' + svg(W3, H3, g3, T.rank) + '<p class="ap-cap">' + esc(T.rank_h) + '</p><p class="an-n"><b>' + esc(fm(T.rank_lo, { k: rk.indexOf(lo) + 1, v: nf(lo, 2) })) + '</b></p>';
  }
  return r;
}

/* ---------- 8. autres repères ---------- */
function others(D) {
  var V = D.shots.map(function (s) { return s.v; }), m = mean(V), s = sd(V) || 0, h = '', cards = '';
  if (!D.hit) {
    var thr = m - Math.max(s, D.dec ? .4 : .8), nxt = [];
    D.shots.forEach(function (x, i) { if (i < D.shots.length - 1 && x.v < thr) nxt.push(D.shots[i + 1].v); });
    if (nxt.length) { var mn = mean(nxt), good = mn >= m - .1; cards += card(T.after, esc(fm(T.after_v, { v: nf(mn, 2) })), esc(fm(T.after_n, { n: nxt.length, m: nf(m, 2) })), esc(good ? T.reb : T.chain), good ? 'good' : 'warn'); }
    else cards += card(T.after, '', '', esc(T.nofaible));
    var run = function (f) { var b = 0, c = 0; V.forEach(function (v) { c = f(v) ? c + 1 : 0; b = Math.max(b, c); }); return b; };
    var r10 = run(function (v) { return v >= 10; }), r9 = run(function (v) { return v >= 9; });
    cards += card(T.streak, String(r10), esc(fm(T.st10, { lbl: D.dec ? T.ten_d : T.ten_i })) + '<br>' + r9 + ' · ' + esc(T.st9), '');
    var med = median(V), within = V.filter(function (v) { return Math.abs(v - med) < 1; }).length;
    cards += card(T.reg, fm(T.reg_v, { p: Math.round(100 * within / V.length) }), esc(fm(T.reg_h, { m: nf(med, D.dec ? 1 : 0) })), '');
    var sds = D.shots.map(function (x) { return x.sd; }).filter(function (v) { return v != null; });
    if (sds.length && D.pistol) { var xs = D.shots.filter(function (x) { return x.x10; }).length, lost = sds.reduce(function (a, v) { return a + (10.9 - Math.min(10.9, v)); }, 0);
      cards += card(T.dec, esc(fm(T.dec_v, { v: nf(mean(sds), 2) })), esc(fm(T.dec_h, { x: xs, p: Math.round(100 * xs / D.shots.length), pl: nf(lost, 1) })), ''); }
  }
  h += '<div class="ap-cards ap-row">' + cards + '</div><p class="an-n" style="font-style:italic">' + esc(T.note) + '</p>';
  return h;
}

/* ---------- analyse spatio-temporelle : le temps et la position des impacts ---------- */
var STX = { fr: {
  none: 'L’analyse spatio-temporelle demande une séance importée de la cible SQ, avec les positions des impacts et les heures des coups.',
  sc: 'Temps avant le coup et distance au centre', sc_h: 'Chaque point est un coup : à droite les coups longs à partir, en haut les coups loin du centre. Couleur selon la valeur du coup.',
  grp: 'Groupement selon le rythme', grp_h: 'Les coups classés en trois groupes selon le temps qui les précède : distance moyenne au centre et position du point moyen de chaque groupe.',
  dist_v: '{d} mm', dist_s: 'du centre en moyenne · {n} coups', pt: 'point moyen à {d} mm vers {dir}', pt0: 'point moyen centré',
  best: 'Le groupement est le plus serré pour les coups {w}.',
  corr: 'Lien entre temps et distance au centre', c_none: 'pratiquement aucun lien : le temps pris ne change pas la précision', c_pos: 'les coups pris plus longtemps partent plutôt plus loin du centre', c_neg: 'les coups pris plus longtemps sont plutôt plus près du centre',
  norank: 'Le rang dans la série apparaît à partir de deux séries complètes.', nohalf: 'La comparaison début / fin de match demande une séance importée de la cible SQ (heures des coups).' },
 en: {
  none: 'The space-time analysis needs a session imported from the SQ target, with the shot positions and times.', sc: 'Time before the shot and distance from the centre', sc_h: 'Each dot is a shot: on the right the shots that took longer, at the top the shots far from the centre. Colour by shot value.', grp: 'Group by rhythm', grp_h: 'The shots sorted into three groups by the time before them: average distance from the centre and position of the mean point of each group.', dist_v: '{d} mm', dist_s: 'from the centre on average · {n} shots', pt: 'mean point {d} mm towards {dir}', pt0: 'mean point centred', best: 'The group is tightest for the {w} shots.', corr: 'Link between time and distance from the centre', c_none: 'practically no link: the time taken does not change the accuracy', c_pos: 'shots that take longer tend to land further from the centre', c_neg: 'shots that take longer tend to land closer to the centre', norank: 'The position in the series appears from two complete series.', nohalf: 'The start / end comparison needs a session imported from the SQ target (shot times).' },
 de: {
  none: 'Die räumlich-zeitliche Auswertung braucht eine von der SQ-Scheibe importierte Einheit mit Trefferlage und Schusszeiten.', sc: 'Zeit vor dem Schuss und Abstand zur Mitte', sc_h: 'Jeder Punkt ist ein Schuss: rechts die Schüsse, die länger gedauert haben, oben die Schüsse weit von der Mitte. Farbe nach Schusswert.', grp: 'Trefferbild nach Rhythmus', grp_h: 'Die Schüsse in drei Gruppen nach der Zeit davor: mittlerer Abstand zur Mitte und mittlerer Treffpunkt jeder Gruppe.', dist_v: '{d} mm', dist_s: 'im Mittel zur Mitte · {n} Schüsse', pt: 'mittlerer Treffpunkt {d} mm Richtung {dir}', pt0: 'mittlerer Treffpunkt zentriert', best: 'Am engsten ist das Trefferbild bei diesen Schüssen: {w}.', corr: 'Zusammenhang zwischen Zeit und Abstand zur Mitte', c_none: 'praktisch kein Zusammenhang: Die Zeit ändert nichts an der Genauigkeit', c_pos: 'Schüsse, die länger dauern, liegen eher weiter von der Mitte', c_neg: 'Schüsse, die länger dauern, liegen eher näher an der Mitte', norank: 'Die Stelle in der Serie erscheint ab zwei vollständigen Serien.', nohalf: 'Der Vergleich von Anfang und Ende braucht eine von der SQ-Scheibe importierte Einheit (Schusszeiten).' },
 es: {
  none: 'El análisis espacio-temporal necesita una sesión importada del blanco SQ, con las posiciones de los impactos y las horas de los disparos.', sc: 'Tiempo antes del disparo y distancia al centro', sc_h: 'Cada punto es un disparo: a la derecha los que tardaron más, arriba los que están lejos del centro. Color según el valor del disparo.', grp: 'Agrupación según el ritmo', grp_h: 'Los disparos clasificados en tres grupos según el tiempo que los precede: distancia media al centro y posición del punto medio de cada grupo.', dist_v: '{d} mm', dist_s: 'del centro de media · {n} disparos', pt: 'punto medio a {d} mm hacia {dir}', pt0: 'punto medio centrado', best: 'La agrupación es más cerrada en los disparos {w}.', corr: 'Relación entre el tiempo y la distancia al centro', c_none: 'prácticamente ninguna relación: el tiempo empleado no cambia la precisión', c_pos: 'los disparos que tardan más suelen ir más lejos del centro', c_neg: 'los disparos que tardan más suelen ir más cerca del centro', norank: 'El orden en la serie aparece a partir de dos series completas.', nohalf: 'La comparación principio / final del match necesita una sesión importada del blanco SQ (horas de los disparos).' },
 it: {
  none: 'L’analisi spazio-temporale richiede una sessione importata dal bersaglio SQ, con le posizioni e gli orari dei colpi.', sc: 'Tempo prima del colpo e distanza dal centro', sc_h: 'Ogni punto è un colpo: a destra i colpi che hanno richiesto più tempo, in alto i colpi lontani dal centro. Colore secondo il valore del colpo.', grp: 'Rosata secondo il ritmo', grp_h: 'I colpi divisi in tre gruppi secondo il tempo che li precede: distanza media dal centro e posizione del punto medio di ogni gruppo.', dist_v: '{d} mm', dist_s: 'dal centro in media · {n} colpi', pt: 'punto medio a {d} mm verso {dir}', pt0: 'punto medio centrato', best: 'La rosata è più stretta per i colpi {w}.', corr: 'Relazione tra tempo e distanza dal centro', c_none: 'praticamente nessuna relazione: il tempo impiegato non cambia la precisione', c_pos: 'i colpi che richiedono più tempo tendono a finire più lontano dal centro', c_neg: 'i colpi che richiedono più tempo tendono a finire più vicino al centro', norank: 'La posizione nella serie appare a partire da due serie complete.', nohalf: 'Il confronto inizio / fine gara richiede una sessione importata dal bersaglio SQ (orari dei colpi).' },
 pt: {
  none: 'A análise espácio-temporal precisa de uma sessão importada do alvo SQ, com as posições dos impactos e as horas dos tiros.', sc: 'Tempo antes do tiro e distância ao centro', sc_h: 'Cada ponto é um tiro: à direita os tiros que demoraram mais, em cima os tiros longe do centro. Cor consoante o valor do tiro.', grp: 'Agrupamento consoante o ritmo', grp_h: 'Os tiros classificados em três grupos consoante o tempo que os precede: distância média ao centro e posição do ponto médio de cada grupo.', dist_v: '{d} mm', dist_s: 'do centro em média · {n} tiros', pt: 'ponto médio a {d} mm para {dir}', pt0: 'ponto médio centrado', best: 'O agrupamento é mais fechado nos tiros {w}.', corr: 'Relação entre o tempo e a distância ao centro', c_none: 'praticamente nenhuma relação: o tempo gasto não altera a precisão', c_pos: 'os tiros que demoram mais tendem a ir para mais longe do centro', c_neg: 'os tiros que demoram mais tendem a ir para mais perto do centro', norank: 'A ordem na série aparece a partir de duas séries completas.', nohalf: 'A comparação início / fim da prova precisa de uma sessão importada do alvo SQ (horas dos tiros).' } };
var TS = STX[LANG] || STX.fr;
function dirOf(x, y) { var a = (Math.atan2(x, y) * 180 / Math.PI + 360) % 360; return T.dirs[Math.round(a / 45) % 8]; }
function spatioTemp(D) {
  var S = D.shots.filter(function (s) { return s.gap != null && s.x != null; });
  if (!D.hasPos || !D.hasTime || S.length < 6) return '<p class="an-n">' + esc(TS.none) + '</p>';
  var h = '', dst = function (s) { return Math.hypot(s.x, s.y); }, gaps = S.map(function (s) { return s.gap; }), med = median(gaps);
  var hi = function (s) { return D.hit ? s.v >= 1 : s.v >= 10; }, midf = function (s) { return !D.hit && Math.floor(s.v + 1e-9) === 9; };
  // nuage temps / distance
  var W = 680, H = 240, Lm = 62, R = 14, Tp = 14, B = 30, mxg = Math.min(Math.max.apply(null, gaps), med * 4) * 1.08, mxd = Math.max.apply(null, S.map(dst)) * 1.1 || 1;
  var X = function (v) { return Lm + (W - Lm - R) * Math.min(v, mxg) / mxg; }, Y = function (v) { return Tp + (H - Tp - B) * (1 - v / mxd); }, g = '', ln = css('--line', '#ccd'), mu = css('--mut', '#5a6676');
  [0, mxd / 2, mxd / 1.1].forEach(function (v) { g += '<line x1="' + Lm + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + ln + '"/><text x="' + (Lm - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="11" fill="' + mu + '">' + nf(v, 1) + ' ' + T.mm + '</text>'; });
  [0, mxg / 2, mxg / 1.08].forEach(function (v) { g += '<text x="' + X(v) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" fill="' + mu + '">' + esc(dur(v)) + '</text>'; });
  g += '<line x1="' + X(med) + '" x2="' + X(med) + '" y1="' + Tp + '" y2="' + (H - B) + '" stroke="' + css('--txt', '#1c2430') + '" stroke-width="1.5" stroke-dasharray="6 5"/><text x="' + (X(med) + 4) + '" y="' + (Tp + 10) + '" font-size="11" fill="' + css('--txt', '#1c2430') + '">' + esc(fm(T.med, { t: dur(med) })) + '</text>';
  S.forEach(function (s) { g += '<circle cx="' + X(s.gap) + '" cy="' + Y(dst(s)) + '" r="4" fill="' + (hi(s) ? '#08705F' : midf(s) ? '#14E5BF' : '#AEB9C6') + '" stroke="' + css('--card', '#fff') + '"/>'; });
  h += '<h3 class="ap-t">' + esc(TS.sc) + '</h3>' + svg(W, H, g, TS.sc) + '<ul class="ap-leg"><li><i style="background:#08705F"></i>' + esc(T.c_hi) + '</li><li><i style="background:#14E5BF"></i>' + esc(T.c_mid) + '</li><li><i style="background:#AEB9C6"></i>' + esc(T.c_lo) + '</li></ul><p class="ap-cap">' + esc(TS.sc_h) + '</p>';
  // trois groupes de rythme
  var srt = S.slice().sort(function (a, b) { return a.gap - b.gap; }), t1 = Math.floor(srt.length / 3), grp = [srt.slice(0, t1), srt.slice(t1, srt.length - t1), srt.slice(srt.length - t1)];
  var md = grp.map(function (a) { return a.length ? mean(a.map(dst)) : null; }), ok = md.filter(function (v) { return v != null; }), best = md.indexOf(Math.min.apply(null, ok));
  var lab = [T.fast, T.mid, T.slow], cards = '';
  grp.forEach(function (a, i) { if (!a.length) return; var px = mean(a.map(function (s) { return s.x; })), py = mean(a.map(function (s) { return s.y; })), off = Math.hypot(px, py);
    cards += card(lab[i], esc(fm(TS.dist_v, { d: nf(md[i], 1) })), esc(fm(TS.dist_s, { n: a.length })), esc(off < 1 ? TS.pt0 : fm(TS.pt, { d: nf(off, 1), dir: dirOf(px, py) })), i === best ? 'good' : ''); });
  var r = pearson(S.map(function (s) { return s.gap; }), S.map(dst)), ar = Math.abs(r || 0);
  cards += card(TS.corr, fm(T.corr_v, { r: r == null ? '–' : nf(r, 2) }), esc(ar < .15 ? TS.c_none : r > 0 ? TS.c_pos : TS.c_neg), esc(ar < .15 ? '' : ar < .35 ? T.weak : ar < .6 ? T.modr : T.strong));
  h += '<h3 class="ap-t">' + esc(TS.grp) + '</h3><p class="ap-cap">' + esc(TS.grp_h) + '</p><div class="ap-cards ap-row">' + cards + '</div><p class="an-n"><b>' + esc(fm(TS.best, { w: [T.w_fast, T.w_mid, T.w_slow][best] })) + '</b></p>';
  return h;
}

function render() {
  var A = null; try { A = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  var a = $('ap-spat'), b = $('ap-temp'), c = $('ap-autres'); if (!a || !b || !c) return;
  if (!A || !A.shots || !A.shots.length) { a.innerHTML = b.innerHTML = c.innerHTML = ''; ['ap-half', 'ap-rank', 'ap-st', 'ap-ess'].forEach(function (k) { var e = $(k); if (e) e.innerHTML = ''; }); return; }
  var D = prep(A);
  try { a.innerHTML = spatial(D); } catch (e) { a.innerHTML = ''; console.error(e); }
  D._half = ''; D._ess = '';
  try { b.innerHTML = temporal(D); } catch (e) { b.innerHTML = ''; console.error(e); }
  var hf = $('ap-half'), rb = $('ap-rank'), st = $('ap-st'), rh = '';
  try { rh = rankBlock(D); } catch (e) { console.error(e); }
  /* Les essais : dans la carte du score (#ap-ess), sinon avec le rythme du tir */
  var es = $('ap-ess'); if (es) es.innerHTML = D._ess; else b.innerHTML += D._ess;
  if (hf) hf.innerHTML = D._half || '<p class="an-n">' + esc(TS.nohalf) + '</p>'; else b.innerHTML += D._half;
  if (rb) rb.innerHTML = rh || '<p class="an-n">' + esc(TS.norank) + '</p>'; else b.innerHTML += rh;
  if (st) { try { st.innerHTML = spatioTemp(D); } catch (e) { st.innerHTML = ''; console.error(e); } }
  try { c.innerHTML = others(D); } catch (e) { c.innerHTML = ''; console.error(e); }
}
window.addEventListener('storage', function (e) { if (e.key === KEY) render(); });
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-ap-parts]'); if (!b) return; try { localStorage.setItem('mts-sq-parts', b.getAttribute('data-ap-parts')); } catch (x) {} render(); var nb = document.querySelector('[data-ap-parts="' + b.getAttribute('data-ap-parts') + '"]'); if (nb) nb.focus(); });
var last = null; setInterval(function () { var v = null; try { v = localStorage.getItem(KEY); } catch (e) {} if (v !== last) { last = v; render(); } }, 1500);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
})();

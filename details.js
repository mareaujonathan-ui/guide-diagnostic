/* =====================================================================
   MÉTHODES DÉTAILLÉES PAR ÉTAPE (pas à pas)
   Méthode générale (proposition) : toujours vérifier la méthode du
   constructeur (ServiceBox, Dialogys, Autodata) pour le véhicule.
   Champs : appareil, reglage, branchement, etapes[], diag, oscillo, piege, demonte{} (méthode composant déposé)
   ===================================================================== */
window.DETAILS = {
 "d1": {
  "appareil": "Aucun (observation)",
  "etapes": [
   "Mettre le contact sans démarrer.",
   "Regarder si tous les voyants du combiné s'allument (batterie, huile, moteur…).",
   "Allumer les feux de croisement : l'éclairage doit être franc, sans baisser."
  ],
  "piege": "Des voyants qui s'allument faiblement ou qui clignotent au démarrage indiquent déjà une batterie faible ou une mauvaise connexion."
 },
 "d2": {
  "appareil": "Multimètre",
  "reglage": "Tension continue (V⎓), calibre 20 V ou automatique",
  "branchement": "Pointe rouge sur la borne + de la batterie, pointe noire sur la borne − (sur les plots en plomb, pas sur les cosses)",
  "etapes": [
   "Couper le contact et tous les consommateurs ; attendre quelques minutes (ou 1 h si possible) pour une tension de repos fiable.",
   "Brancher la pointe rouge dans la prise V/Ω et la noire dans COM.",
   "Poser les pointes sur les plots de la batterie.",
   "Lire et noter la tension."
  ],
  "piege": "Mesurer juste après une recharge ou un démarrage donne une tension trop haute (charge de surface). Sur Stop & Start, préférer un testeur de batterie.",
  "demonte": {
   "appareil": "Testeur de batterie électronique (CCA) + chargeur",
   "reglage": "Testeur : saisir la norme (EN) et l'intensité de démarrage (CCA) inscrites sur la batterie",
   "branchement": "Pince rouge sur la borne + de la batterie, pince noire sur la borne −",
   "etapes": [
    "Déposer la batterie (noter l'ordre : − en premier au démontage, + en premier au remontage).",
    "Recharger lentement si la tension est inférieure à 12,4 V, puis laisser reposer 1 h.",
    "Lancer le test : le testeur compare le CCA mesuré au CCA nominal.",
    "CCA mesuré nettement inférieur au nominal = batterie à remplacer."
   ],
   "piege": "Une batterie Start & Stop (AGM / EFB) se remplace par la même technologie et doit souvent être déclarée au diag (enregistrement de la batterie)."
  }
 },
 "d2b": {
  "appareil": "Multimètre",
  "reglage": "Tension continue, calibre 2 V ou automatique (lecture en mV)",
  "branchement": "Pointe rouge sur le plot + de la batterie, pointe noire sur la cosse + (même côté) ; faire ensuite pareil côté −",
  "etapes": [
   "Mettre le contact et allumer les feux de croisement (pour faire passer du courant).",
   "Mesurer entre le plot et sa propre cosse, côté +.",
   "Recommencer côté − (plot − / cosse −).",
   "Noter les deux valeurs."
  ],
  "piege": "Une mesure de chute de tension n'a de sens que SOUS CHARGE : sans courant, une mauvaise cosse affiche 0 V."
 },
 "d3": {
  "appareil": "Aucun (écoute) – une 2e personne près du démarreur",
  "etapes": [
   "Vérifier : point mort (ou P), frein de parc serré.",
   "Une personne actionne le démarreur 2 à 3 secondes maximum.",
   "L'autre écoute près du démarreur : un « clac » sec = le solénoïde s'enclenche."
  ],
  "piege": "Ne jamais rester près de la courroie ou du ventilateur pendant l'essai."
 },
 "d4": {
  "appareil": "Multimètre (ou testeur de batterie avec test de démarrage)",
  "reglage": "Tension continue, calibre 20 V ; utiliser la fonction MIN/MAX si le multimètre l'a",
  "branchement": "Pointe rouge sur le plot + de la batterie, pointe noire sur le plot − (sur les plots en plomb, pas sur les cosses)",
  "etapes": [
   "Activer la fonction MIN/MAX (ou demander à quelqu'un de lire).",
   "Désactiver l'injection si le moteur risque de démarrer (ou laisser démarrer).",
   "Actionner le démarreur 3 à 5 secondes.",
   "Relever la tension la plus basse pendant le lancement."
  ],
  "oscillo": "Option oscilloscope : 5 V/div, 500 ms/div. On voit le creux à l'enclenchement puis une tension stable avec de petites ondulations (une par compression).",
  "piege": "Si la batterie est faible, recharger avant de conclure : une batterie déchargée fausse le diagnostic du démarreur."
 },
 "d5": {
  "appareil": "Multimètre",
  "reglage": "Tension continue, calibre 2 V ou automatique",
  "branchement": "Pointe rouge sur le plot + de la batterie, pointe noire sur la borne 30 (gros câble) du démarreur – rallonger les fils de mesure si besoin",
  "etapes": [
   "Désactiver l'injection pour éviter le démarrage (fusible de pompe ou injecteurs débranchés selon méthode).",
   "Brancher le multimètre (fils longs, loin des pièces tournantes).",
   "Actionner le démarreur 3 secondes.",
   "Lire la tension PENDANT l'action."
  ],
  "piege": "Contact coupé, on lit 0 V : c'est normal, la mesure ne vaut que pendant que le démarreur tourne."
 },
 "d6": {
  "appareil": "Multimètre",
  "reglage": "Tension continue, calibre 2 V ou automatique",
  "branchement": "Pendant le lancement : pointe noire sur le plot − de la batterie, pointe rouge sur le carter du démarreur ou le bloc moteur (partie métallique propre, près de la tresse de masse)",
  "etapes": [
   "Injection désactivée.",
   "Actionner le démarreur 3 secondes.",
   "Lire la tension pendant l'action.",
   "Si elle est trop haute, mesurer par tronçons : − batterie / caisse, puis caisse / moteur."
  ],
  "piege": "Ne pas mesurer sur une pièce peinte ou en plastique : choisir une vis ou une patte métallique du bloc."
 },
 "d7": {
  "appareil": "Aucun (observation) puis valise",
  "etapes": [
   "Mettre le contact et observer le voyant antidémarrage (clé, cadenas, voiture avec clé).",
   "Il doit s'allumer quelques secondes puis s'éteindre.",
   "S'il clignote ou reste allumé : essayer le double de la clé.",
   "Lire ensuite les codes défauts antidémarrage à la valise (BSI / UCH / calculateur moteur)."
  ],
  "diag": "Paramètre « état antidémarrage » ou « clé reconnue » dans le calculateur moteur ou le boîtier de servitude."
 },
 "d8": {
  "appareil": "Multimètre (ou lampe témoin à LED)",
  "reglage": "Tension continue, calibre 20 V",
  "branchement": "Pointe rouge sur la borne 50 (petit fil de commande du solénoïde), pointe noire à la masse moteur",
  "etapes": [
   "Repérer la borne 50 sur le démarreur (petit fil, souvent avec cosse plate ou petite vis).",
   "Brancher le multimètre, fils loin des pièces tournantes.",
   "Actionner le démarreur.",
   "Lire la tension PENDANT l'action."
  ],
  "piege": "Ne pas confondre avec la borne 30 (gros câble, toujours sous tension batterie).",
  "demonte": {
   "appareil": "Étau, 2 câbles de démarrage, batterie chargée, pince ampèremétrique, fil avec fusible",
   "reglage": "Pince ampèremétrique DC, calibre 200 A ou plus",
   "branchement": "Câble 1 : + batterie sur la borne 30 du démarreur. Câble 2 : − batterie sur le carter du démarreur. Commande : fil avec fusible entre la borne 30 et la borne 50",
   "etapes": [
    "Serrer le démarreur dans l'étau par son support (jamais par le corps), pignon dégagé.",
    "Brancher le + batterie sur la borne 30 et le − batterie sur le carter.",
    "Toucher brièvement la borne 50 avec le fil relié à la borne 30 : le pignon doit sortir et le moteur tourner franchement.",
    "Mesurer le courant à vide avec la pince et comparer à la valeur constructeur.",
    "Pignon qui sort mais moteur qui ne tourne pas = contacts du solénoïde ou charbons. Rien du tout = solénoïde."
   ],
   "piege": "Démarreur qui tourne sur l'établi mais pas sur la voiture : chercher une chute de tension (câble 30, masse) ou un pignon / couronne abîmé. Garder les mains loin du pignon."
  }
 },
 "d9": {
  "appareil": "Valise de diagnostic",
  "etapes": [
   "Brancher la valise sur la prise OBD (sous le volant) et mettre le contact.",
   "Faire un test global : relever tous les codes défauts de tous les calculateurs.",
   "Ouvrir le calculateur moteur (et le BSI / UCH), puis « Paramètres » ou « Mesures ».",
   "Actionner la pédale d'embrayage (ou mettre en P / N) et vérifier que l'état change à l'écran.",
   "Regarder aussi l'état de l'antidémarrage et la demande de démarrage."
  ],
  "diag": "Contacteur de pédale d'embrayage, position P/N, demande de démarrage, autorisation de démarrage, état antidémarrage.",
  "piege": "Lire les défauts de TOUS les calculateurs avec une valise constructeur ou multimarque professionnelle : un lecteur OBD générique (type ELM327) ne voit en général que le moteur et l'antipollution, ni les codes propres au constructeur, ni les tests actionneurs. Ne pas effacer les codes avant de les avoir notés : ils servent au compte rendu."
 },
 "d10": {
  "appareil": "Multimètre ou boîte à pannes",
  "reglage": "Tension continue, calibre 20 V",
  "branchement": "Pointe noire à la masse ; pointe rouge successivement sur l'entrée de puissance (30), la sortie (87), puis les deux bornes de la bobine (85 / 86)",
  "etapes": [
   "Repérer le relais de démarreur sur le schéma (boîtier de servitude moteur, BFRM…).",
   "Mesurer l'entrée 30 : la tension batterie doit être présente en permanence.",
   "Pendant l'action démarreur, mesurer la sortie 87.",
   "Si rien en 87 : mesurer la commande de la bobine (85 / 86) pendant l'action."
  ],
  "piege": "Sur les relais intégrés dans un boîtier, piquer avec des pointes fines adaptées, sans écarter les alvéoles du connecteur.",
  "demonte": {
   "appareil": "Multimètre + alimentation 12 V (ou batterie) avec fils à fusible",
   "reglage": "Ohmmètre calibre 200 Ω, puis test de continuité",
   "branchement": "Bobine : entre les bornes 85 et 86. Contact : entre les bornes 30 et 87 (et 30 / 87a pour un relais 5 broches)",
   "etapes": [
    "Retirer le relais de la platine (repérer sa position).",
    "Mesurer la résistance de la bobine entre 85 et 86 : généralement 50 à 120 Ω ; infinie = bobine coupée.",
    "Repos : entre 30 et 87 = circuit ouvert (infini) ; entre 30 et 87a = continuité.",
    "Alimenter 85 au + et 86 au − (12 V) : on doit entendre un clic.",
    "Toujours alimenté : entre 30 et 87 = continuité (moins de 1 Ω)."
   ],
   "piege": "Certains relais ont une diode sur la bobine : respecter le + sur 85 et le − sur 86, sinon le relais ne colle pas (et la diode peut griller)."
  }
 },
 "n1": {
  "appareil": "Aucun (observation)",
  "etapes": [
   "Mettre le contact.",
   "Observer le voyant antidémarrage : il doit s'éteindre après quelques secondes.",
   "S'il clignote ou reste allumé : essayer le double de la clé et lire les codes."
  ]
 },
 "n2": {
  "appareil": "Valise de diagnostic",
  "etapes": [
   "Brancher la valise, mettre le contact.",
   "Lancer la communication avec le calculateur moteur.",
   "Si le calculateur ne répond pas alors que les autres répondent : il n'est probablement pas alimenté."
  ],
  "diag": "Liste des calculateurs présents / absents (test global).",
  "piege": "Lire les défauts de TOUS les calculateurs avec une valise constructeur ou multimarque professionnelle : un lecteur OBD générique (type ELM327) ne voit en général que le moteur et l'antipollution, ni les codes propres au constructeur, ni les tests actionneurs. Vérifier d'abord que la valise communique avec les autres calculateurs : si aucun ne répond, le problème vient de la prise diag ou du réseau."
 },
 "n3": {
  "appareil": "Valise de diagnostic (ou oscilloscope sur le capteur)",
  "reglage": "Oscilloscope : capteur inductif 5 V/div et 5 ms/div ; capteur à effet Hall 2 V/div et 5 ms/div",
  "branchement": "Oscilloscope : sonde sur la broche signal du capteur (connecteur branché, piqué par l'arrière), pince de masse sur le − batterie. Capteur inductif (2 fils) au multimètre : connecteur débranché, entre les 2 broches côté capteur",
  "etapes": [
   "Valise branchée, ouvrir les paramètres du calculateur moteur.",
   "Afficher le paramètre « régime moteur ».",
   "Actionner le démarreur 5 secondes en regardant le régime.",
   "Noter la valeur lue."
  ],
  "diag": "Paramètre « régime moteur » (tr/min) pendant le lancement.",
  "oscillo": "Inductif : signal alternatif dont l'amplitude augmente avec la vitesse, avec un « trou » à chaque tour (dents manquantes). Effet Hall : signal carré 0 / 5 V (ou 0 / 12 V) régulier, avec le même trou.",
  "piege": "Un régime affiché à 0 n'est pas forcément le capteur : contrôler aussi le fil, le connecteur et l'entrefer.",
  "demonte": {
   "appareil": "Multimètre (et oscilloscope pour un capteur inductif)",
   "reglage": "Ohmmètre calibre 2 kΩ ; voltmètre alternatif (V~)",
   "branchement": "Capteur inductif (2 broches) : entre les 2 broches du capteur",
   "etapes": [
    "Déposer le capteur et vérifier l'extrémité : propre, sans limaille, sans choc.",
    "Capteur inductif : résistance entre les 2 broches, souvent entre 200 et 1 200 Ω (valeur constructeur).",
    "Passer rapidement un objet métallique devant le capteur : le voltmètre alternatif (ou l'oscilloscope) doit réagir.",
    "Capteur à effet Hall (3 broches) : il ne se teste pas seul ; le contrôler sur le véhicule (alimentation + signal)."
   ],
   "piege": "Au remontage, respecter l'entrefer et contrôler la cible (couronne dentée, dent manquante = repère PMH) : une cible abîmée donne les mêmes symptômes qu'un capteur HS."
  }
 },
 "n4": {
  "appareil": "Aucun",
  "etapes": [
   "Lire le carburant sur la carte grise (case P.3), la trappe à carburant ou la plaque moteur."
  ]
 },
 "e1": {
  "appareil": "Aucun (écoute), puis multimètre si besoin",
  "reglage": "Multimètre : tension continue, calibre 20 V",
  "branchement": "Si on mesure : au connecteur de la pompe (sous la banquette arrière ou la trappe), pointe rouge sur le +, noire sur la masse",
  "etapes": [
   "Ouvrir la trappe à carburant ou se placer près du réservoir.",
   "Mettre le contact : la pompe doit ronronner 2 à 3 secondes.",
   "Si on n'entend rien : refaire l'essai en mesurant la tension au connecteur de pompe (ou en lançant le test actionneur pompe à la valise)."
  ],
  "diag": "Test actionneur « pompe à carburant » ou « relais de pompe ».",
  "demonte": {
   "appareil": "Multimètre",
   "reglage": "Ohmmètre calibre 200 Ω",
   "branchement": "Connecteur de la pompe débranché : entre la broche + et la broche − de la pompe (côté pompe)",
   "etapes": [
    "Déposer le module de pompe (moteur froid, à l'extérieur, réservoir le plus vide possible, extincteur à portée).",
    "Mesurer la résistance du moteur de pompe entre ses 2 broches : quelques ohms ; infinie = moteur coupé.",
    "Vérifier la crépine (colmatée ?), le filtre intégré et le flotteur de jauge.",
    "Contrôle de débit : à faire sur le véhicule (débit en 15 ou 30 s, valeur constructeur)."
   ],
   "piege": "Ne pas faire tourner une pompe à essence à l'air libre avec une alimentation : risque d'étincelle dans les vapeurs d'essence."
  }
 },
 "e2": {
  "appareil": "Manomètre carburant + raccords (ou valise pour l'injection directe)",
  "reglage": "Manomètre gradué 0 à 10 bar ; valise : paramètre pression carburant basse et haute pression",
  "branchement": "Raccord en « T » entre la canalisation d'arrivée et la rampe, ou sur la valve de test si elle existe",
  "etapes": [
   "Dépressuriser le circuit (méthode constructeur), protéger avec un chiffon.",
   "Brancher le manomètre avec le raccord adapté.",
   "Mettre le contact (pompe en fonctionnement) puis démarrer ou lancer.",
   "Lire la pression ; couper : elle doit rester stable quelques minutes (pas de fuite).",
   "Injection directe : lire aussi la haute pression au diag pendant le lancement."
  ],
  "diag": "Pression basse pression et pression de rampe haute pression (consigne / mesure).",
  "piege": "Ne jamais brancher un manomètre basse pression sur un circuit haute pression d'injection directe."
 },
 "e3": {
  "appareil": "Éclateur réglable ou bougie témoin ; oscilloscope en option",
  "reglage": "Oscilloscope sur la commande primaire de bobine : 5 V/div, 1 ms/div (ou sonde haute tension si disponible)",
  "branchement": "Éclateur entre la sortie de la bobine (crayon) et une bonne masse moteur",
  "etapes": [
   "Débrancher les injecteurs (ou leur fusible) pour ne pas noyer le moteur.",
   "Déposer une bobine crayon et la brancher sur l'éclateur, éclateur relié à la masse.",
   "Actionner le démarreur : une étincelle bleue et régulière doit sauter.",
   "Faire chaque cylindre."
  ],
  "oscillo": "Commande primaire : créneau de commande (temps de charge) puis pic de rupture (plusieurs centaines de volts sur le primaire).",
  "piege": "Ne jamais actionner le démarreur avec une bobine en l'air sans masse : on risque de détruire la bobine et le calculateur."
 },
 "e4": {
  "appareil": "Lampe témoin d'injecteur (noid) ou oscilloscope ; multimètre pour la résistance",
  "reglage": "Oscilloscope : 20 V/div, 2 ms/div ; multimètre : ohmmètre, calibre 200 Ω",
  "branchement": "Lampe noid : à la place du connecteur de l'injecteur. Oscilloscope : sonde sur la broche de commande de l'injecteur (fil qui va au calculateur), pince de masse sur le − batterie. Résistance : connecteur débranché, entre les 2 broches de l'injecteur",
  "etapes": [
   "Débrancher un injecteur et brancher la lampe témoin à sa place.",
   "Actionner le démarreur : la lampe doit clignoter.",
   "Batterie débranchée ou connecteur débranché, mesurer la résistance de l'injecteur entre ses 2 broches.",
   "Faire chaque injecteur."
  ],
  "oscillo": "Injecteur à commande par la masse : tension batterie au repos, chute à 0 V pendant l'ouverture, puis pic de self (souvent 40 à 80 V) à la coupure.",
  "piege": "Les injecteurs d'injection directe sont pilotés en haute tension : ne pas utiliser de lampe noid, se fier aux codes défauts et au diag.",
  "demonte": {
   "appareil": "Multimètre ; banc de contrôle / nettoyage d'injecteurs si disponible",
   "reglage": "Ohmmètre calibre 200 Ω",
   "branchement": "Entre les 2 broches de l'injecteur",
   "etapes": [
    "Mesurer la résistance de chaque injecteur entre ses 2 broches.",
    "Injection indirecte haute impédance : environ 12 à 17 Ω ; basse impédance : environ 2 à 5 Ω (valeur constructeur à vérifier).",
    "Comparer les injecteurs entre eux : un écart important = injecteur défectueux.",
    "Sur banc : contrôler le jet (forme, pulvérisation), l'étanchéité (pas de goutte) et le débit comparé."
   ],
   "piege": "Injecteurs d'injection directe essence (haute tension) : pas de test au banc classique, se fier au diag et à la méthode constructeur. Remplacer les joints et bagues téflon au remontage."
  }
 },
 "g1": {
  "appareil": "Aucun",
  "etapes": [
   "Toucher le moteur ou lire la température d'eau au diag.",
   "Moteur froid = moins de 40 °C environ : le préchauffage doit fonctionner."
  ]
 },
 "g2": {
  "appareil": "Multimètre + pince ampèremétrique (ou valise)",
  "reglage": "Ohmmètre calibre 200 Ω ; pince DC calibre 100 A",
  "branchement": "Résistance : fil d'alimentation débranché, pointe rouge sur la borne (tige filetée) de la bougie, pointe noire sur la culasse (masse moteur). Alimentation : pointe rouge sur le fil d'alimentation de la bougie, pointe noire sur le − batterie, préchauffage actif. Courant : pince autour du fil de chaque bougie",
  "etapes": [
   "Lire les codes défauts du préchauffage à la valise.",
   "Mettre le contact et vérifier la tension d'alimentation des bougies (voyant de préchauffage allumé).",
   "Débrancher l'alimentation et mesurer la résistance de chaque bougie.",
   "Ou, plus rapide : pince ampèremétrique sur chaque fil pendant le préchauffage ; une bougie HS ne consomme rien."
  ],
  "diag": "Test actionneur « boîtier de préchauffage » ; codes défauts bougies et boîtier.",
  "piege": "Ne jamais alimenter une bougie céramique en 12 V direct : certaines fonctionnent sous tension plus faible.",
  "demonte": {
   "appareil": "Multimètre",
   "reglage": "Ohmmètre calibre 200 Ω (faire le zéro des cordons)",
   "branchement": "Pointe rouge sur la borne (tige filetée) de la bougie, pointe noire sur le corps (partie filetée) de la bougie",
   "etapes": [
    "Déposer la bougie à froid avec la douille adaptée (dégripper avant ; couple constructeur).",
    "Mesurer la résistance entre la borne et le corps : en général moins de 2 Ω (valeur constructeur à vérifier).",
    "Résistance infinie = bougie coupée.",
    "Contrôler la tige : déformée, fondue ou cassée = chercher aussi un défaut d'injection sur ce cylindre."
   ],
   "piege": "Ne jamais alimenter directement en 12 V une bougie basse tension (4,4 V, 7 V) ou céramique : elle grille. Une bougie qui casse au démontage se retire avec un outillage spécial."
  }
 },
 "g3": {
  "appareil": "Valise de diagnostic",
  "etapes": [
   "Valise branchée, ouvrir les paramètres du calculateur moteur.",
   "Afficher la pression de rail (mesurée) et la consigne.",
   "Actionner le démarreur 5 à 10 secondes.",
   "Noter la pression maximale atteinte pendant le lancement."
  ],
  "diag": "Pression de rail mesurée, pression de rail consigne, commande du régulateur de débit (%).",
  "piege": "Haute pression : ne jamais desserrer un raccord HP moteur tournant ou juste après l'arrêt."
 },
 "g4": {
  "appareil": "Tuyau transparent et dépressiomètre (ou manomètre basse pression)",
  "reglage": "Dépressiomètre gradué en mbar (0 à −1 bar)",
  "branchement": "Entre le filtre à gazole et la pompe haute pression, avec les raccords du coffret",
  "etapes": [
   "Vérifier le niveau de gazole (ne pas se fier qu'à la jauge).",
   "Brancher le tuyau transparent après le filtre : aucune bulle ne doit passer.",
   "Brancher le dépressiomètre et relever la dépression au ralenti (ou sous démarreur, moins de 15 s).",
   "Vérifier la date et l'état du filtre ; par temps froid, vérifier que le gazole n'est pas figé."
  ],
  "piege": "Une prise d'air à un raccord peut ne pas laisser couler de gazole mais laisser entrer de l'air."
 },
 "c1": {
  "appareil": "Multimètre (et valise pour les alternateurs pilotés)",
  "reglage": "Tension continue, calibre 20 V",
  "branchement": "Pointe rouge sur le plot + de la batterie, pointe noire sur le plot − de la batterie",
  "etapes": [
   "Démarrer le moteur, le monter à 2 000 tr/min environ.",
   "Allumer les feux de croisement et le ventilateur d'habitacle.",
   "Lire la tension aux bornes de la batterie.",
   "Alternateur piloté : lire au diag la consigne de tension et la comparer à la mesure."
  ],
  "diag": "Consigne de tension alternateur, taux de charge, codes défauts alternateur / boîtier d'état de charge.",
  "oscillo": "Option : 0,5 V/div en couplage AC, 2 ms/div. L'ondulation doit être régulière et faible ; une « dent » manquante toutes les 3 bosses signale une diode coupée.",
  "piege": "Sur Stop & Start, une tension de 12,8 V en roulant peut être normale (alternateur piloté) : comparer à la valeur constructeur.",
  "demonte": {
   "appareil": "Banc d'essai d'alternateur (ou multimètre pour les contrôles de base)",
   "reglage": "Ohmmètre calibre 200 Ω",
   "branchement": "Rotor : entre les 2 bagues collectrices. Isolement : entre une bague et l'arbre du rotor",
   "etapes": [
    "Sur banc : contrôle du débit et de la tension de régulation selon la valeur constructeur.",
    "Sans banc : démonter le pont de diodes / régulateur et contrôler la longueur des balais.",
    "Résistance du rotor entre les 2 bagues : quelques ohms (souvent 2 à 6 Ω).",
    "Isolement entre une bague et l'arbre : infini ; sinon rotor à la masse.",
    "Contrôler la poulie (roue libre) : elle doit tourner librement dans un sens et bloquer dans l'autre."
   ],
   "piege": "Un alternateur piloté (LIN / BSS) ne régule pas sur un banc ordinaire : il faut un banc compatible."
  }
 },
 "c2": {
  "appareil": "Aucun (contrôle visuel et manuel) – moteur ARRÊTÉ",
  "etapes": [
   "Couper le moteur et retirer la clé.",
   "Regarder la courroie : craquelures, morceaux manquants, faces lustrées.",
   "Vérifier la tension (galet tendeur automatique : repères dans la plage).",
   "Tourner la poulie d'alternateur à la main : roue libre qui bloque dans un sens, libre dans l'autre."
  ]
 },
 "c3": {
  "appareil": "Multimètre",
  "reglage": "Tension continue, calibre 2 V ou automatique",
  "branchement": "Moteur tournant, consommateurs allumés : pointe rouge sur la borne B+ (gros câble de sortie) de l'alternateur, pointe noire sur le plot + de la batterie",
  "etapes": [
   "Moteur tournant vers 2 000 tr/min, feux et ventilateur allumés (pour faire débiter l'alternateur).",
   "Brancher le multimètre (fils longs, loin de la courroie).",
   "Lire la tension : c'est la perte dans le câble de charge.",
   "Faire de même côté masse : carter de l'alternateur / plot − de la batterie."
  ],
  "piege": "Ne pas contrôler un câble de puissance à l'ohmmètre : un câble à moitié coupé affiche quand même presque 0 Ω."
 },
 "c4": {
  "appareil": "Pince ampèremétrique en mA (ou multimètre en série avec batterie annexe)",
  "reglage": "Pince : courant continu, calibre le plus bas (mA). Multimètre : calibre 10 A puis plus bas si possible",
  "branchement": "Pince autour du câble − de la batterie (un seul câble). En série : brancher une batterie annexe en parallèle AVANT de débrancher la cosse, pour ne pas couper l'alimentation",
  "etapes": [
   "Fermer les portes (ou verrouiller les pênes avec un tournevis), capot ouvert avec contacteur de capot leurré si besoin.",
   "Couper le contact, éloigner la clé ou le badge.",
   "Attendre la mise en veille (souvent 5 à 30 min selon le véhicule).",
   "Lire le courant ; s'il est trop haut, chercher le circuit en mesurant la chute de tension aux bornes de chaque fusible (quelques mV = du courant passe)."
  ],
  "piege": "Ouvrir une porte ou mettre le contact réveille les calculateurs : il faut recommencer l'attente."
 },
 "k1": {
  "appareil": "Valise de diagnostic",
  "etapes": [
   "Brancher la valise, mettre le contact.",
   "Ouvrir le calculateur qui pilote l'équipement (BSI / UCH, porte, clim…).",
   "Lancer le « test actionneur » de l'équipement.",
   "Observer si l'équipement fonctionne."
  ],
  "diag": "Test actionneur de l'équipement ; paramètre d'état de l'interrupteur (actionner l'interrupteur et regarder si l'état change).",
  "piege": "Lire les défauts de TOUS les calculateurs avec une valise constructeur ou multimarque professionnelle : un lecteur OBD générique (type ELM327) ne voit en général que le moteur et l'antipollution, ni les codes propres au constructeur, ni les tests actionneurs."
 },
 "k2": {
  "appareil": "Multimètre",
  "reglage": "Tension continue, calibre 20 V",
  "branchement": "Connecteur de l'équipement BRANCHÉ, piqué par l'arrière : pointe rouge sur la broche d'alimentation +, pointe noire sur la broche de masse de l'équipement (repères sur le schéma électrique)",
  "etapes": [
   "Repérer sur le schéma le fil + et le fil de masse de l'équipement.",
   "Laisser le connecteur branché et piquer par l'arrière (pointes fines).",
   "Mettre l'équipement en marche (interrupteur).",
   "Lire la tension aux bornes de l'équipement."
  ],
  "piege": "Mesurer connecteur débranché donne souvent 12 V même avec un fil abîmé : il faut mesurer sous charge.",
  "demonte": {
   "appareil": "Alimentation 12 V (ou batterie) avec 2 fils, dont un avec fusible",
   "reglage": "Fusible de la valeur du circuit d'origine",
   "branchement": "Fil avec fusible du + batterie vers la borne + de l'équipement, fil du − batterie vers sa borne de masse",
   "etapes": [
    "Déposer l'équipement (moteur, lampe, pompe de lave-glace…).",
    "Le brancher directement sur la batterie avec le fil à fusible.",
    "Il fonctionne : l'équipement est bon, la panne est dans le câblage ou la commande.",
    "Il ne fonctionne pas : l'équipement est hors service."
   ],
   "piege": "Ne pas alimenter directement un équipement électronique (calculateur, capteur, moteur piloté) : risque de destruction. Respecter la polarité."
  }
 },
 "k3": {
  "appareil": "Multimètre",
  "reglage": "Tension continue, calibre 20 V",
  "branchement": "Pointe rouge sur le fil + de l'équipement (connecteur branché), pointe noire directement sur le plot − de la batterie (fil de mesure rallongé)",
  "etapes": [
   "Garder l'équipement commandé.",
   "Mesurer entre le + de l'équipement et le − batterie.",
   "Comparer avec la mesure précédente (aux bornes de l'équipement)."
  ]
 },
 "k4": {
  "appareil": "Multimètre ou lampe témoin à LED",
  "reglage": "Tension continue, calibre 20 V",
  "branchement": "Pointe noire à la masse ; pointe rouge sur les 2 plots de contrôle du fusible (sur le dessus)",
  "etapes": [
   "Repérer le fusible sur le schéma ou l'étiquette du boîtier.",
   "Mettre la commande en marche.",
   "Mesurer la tension sur le plot gauche, puis sur le plot droit du fusible, sans le retirer.",
   "La tension doit être présente des deux côtés."
  ],
  "piege": "Un fusible peut paraître bon à l'œil et être coupé (ou avoir une patte coupée) : seule la mesure des deux côtés fait foi."
 },
 "k5": {
  "appareil": "Multimètre ou boîte à pannes",
  "reglage": "Tension continue, calibre 20 V",
  "branchement": "Pointe noire à la masse ; pointe rouge sur la sortie 87 du relais (ou repère constructeur), puis sur l'entrée 30 et la bobine 85 / 86",
  "etapes": [
   "Repérer le relais et son brochage sur le schéma.",
   "Commande active, mesurer la sortie du relais.",
   "Si rien en sortie : vérifier l'entrée 30, puis la commande de la bobine.",
   "Écouter / toucher le relais : un clic à la commande."
  ]
 },
 "m1": {
  "appareil": "Valise de diagnostic",
  "etapes": [
   "Brancher la valise, mettre le contact (ou moteur tournant).",
   "Lire les codes défauts du calculateur moteur.",
   "Noter chaque code ET son état : présent (permanent) ou mémorisé (fugitif).",
   "Relever les « données d'environnement » (régime, température… au moment du défaut) si la valise les affiche."
  ],
  "piege": "Lire les défauts de TOUS les calculateurs avec une valise constructeur ou multimarque professionnelle : un lecteur OBD générique (type ELM327) ne voit en général que le moteur et l'antipollution, ni les codes propres au constructeur, ni les tests actionneurs. Ne pas effacer avant d'avoir noté : on perd le contexte du défaut."
 },
 "m2": {
  "appareil": "Aucun (lecture du code)",
  "etapes": [
   "Lire le libellé du code : capteur (mesure, signal) ou actionneur (commande, électrovanne, moteur).",
   "Repérer le composant et son connecteur sur le schéma constructeur."
  ]
 },
 "m3": {
  "appareil": "Multimètre ou boîte à pannes",
  "reglage": "Tension continue, calibre 20 V",
  "branchement": "Connecteur du capteur BRANCHÉ, piqué par l'arrière : pointe rouge sur la broche alimentation (+5 V), pointe noire sur la broche masse capteur (repères sur le schéma électrique). Puis même mesure avec la pointe noire sur le − batterie pour contrôler la masse",
  "etapes": [
   "Repérer sur le schéma les 3 fils du capteur : alimentation (+5 V), masse, signal.",
   "Contact mis, mesurer entre l'alimentation et la masse capteur.",
   "Mesurer aussi entre la masse capteur et le − batterie (doit être proche de 0 V)."
  ],
  "piege": "Prendre la masse du capteur et non la masse caisse : une masse capteur coupée ne se voit qu'ainsi."
 },
 "m3b": {
  "appareil": "Multimètre ou oscilloscope + valise",
  "reglage": "Multimètre : tension continue 20 V ; oscilloscope : 1 V/div, base de temps selon le capteur (100 ms/div pour une pression ou une température)",
  "branchement": "Connecteur BRANCHÉ, piqué par l'arrière : pointe rouge sur la broche signal du capteur, pointe noire sur la broche masse capteur (repères sur le schéma électrique)",
  "etapes": [
   "Mesurer la tension de signal au connecteur du capteur.",
   "En même temps, lire la même grandeur dans les paramètres de la valise.",
   "Faire varier la grandeur (accélérer, chauffer, appuyer sur la pédale…) et vérifier que les deux suivent.",
   "Comparer à la courbe du constructeur."
  ],
  "diag": "Paramètre du capteur concerné (valeur physique et, si disponible, tension en V).",
  "oscillo": "Le signal doit varier sans « trous » ni coupures ; un trou en bougeant le faisceau = faux contact.",
  "demonte": {
   "appareil": "Multimètre (ohmmètre), thermomètre, eau chaude",
   "reglage": "Ohmmètre, calibre automatique",
   "branchement": "Entre les 2 broches du capteur",
   "etapes": [
    "Capteur de température (CTN) : mesurer la résistance à température ambiante.",
    "Le tremper dans de l'eau chaude avec un thermomètre : la résistance doit baisser quand la température monte.",
    "Comparer aux valeurs du constructeur (courbe résistance / température).",
    "Capteurs à 3 broches (pression, Hall) : à contrôler sur le véhicule (alimentation + signal)."
   ],
   "piege": "Une résistance correcte à froid ne suffit pas : vérifier au moins 2 températures."
  }
 },
 "m4": {
  "appareil": "Valise de diagnostic",
  "etapes": [
   "Moteur chaud (ventilateur déjà enclenché une fois).",
   "Afficher : température d'eau, température d'air, débit d'air ou pression collecteur, sonde lambda, corrections de richesse.",
   "Comparer chaque valeur à la réalité (thermomètre, ralenti, 3 000 tr/min).",
   "Noter le paramètre qui ne correspond pas."
  ],
  "diag": "Température moteur, débit d'air (kg/h) ou pression collecteur (mbar), tension sonde lambda, correction de richesse (%).",
  "oscillo": "Sonde lambda amont binaire : 0,2 V/div, 1 s/div ; elle doit osciller entre environ 0,1 et 0,9 V plusieurs fois par seconde à 2 000 tr/min."
 },
 "x1": {
  "appareil": "Valise de diagnostic",
  "etapes": [
   "Brancher la valise, contact mis.",
   "Lancer le test global (tous les calculateurs).",
   "Noter les calculateurs « absents » ou « ne répondent pas »."
  ],
  "piege": "Lire les défauts de TOUS les calculateurs avec une valise constructeur ou multimarque professionnelle : un lecteur OBD générique (type ELM327) ne voit en général que le moteur et l'antipollution, ni les codes propres au constructeur, ni les tests actionneurs."
 },
 "x2": {
  "appareil": "Multimètre",
  "reglage": "Tension continue, calibre 20 V",
  "branchement": "Au connecteur du calculateur muet (branché, piqué par l'arrière), pointe noire sur la broche de masse, pointe rouge sur chaque broche d'alimentation",
  "etapes": [
   "Repérer sur le schéma : + permanent, + après contact, masse(s) du calculateur.",
   "Mesurer chaque alimentation par rapport à la masse du calculateur, contact mis.",
   "Mesurer la masse du calculateur par rapport au − batterie (doit être proche de 0 V)."
  ]
 },
 "x3": {
  "appareil": "Multimètre",
  "reglage": "Ohmmètre, calibre 200 Ω",
  "branchement": "Prise diagnostic : broche 6 (CAN H) et broche 14 (CAN L)",
  "etapes": [
   "Couper le contact, débrancher la batterie et attendre quelques minutes.",
   "Mesurer la résistance entre les broches 6 et 14 de la prise diag.",
   "Noter la valeur."
  ],
  "piege": "Mesurer batterie branchée fausse la mesure et peut abîmer le multimètre."
 },
 "x4": {
  "appareil": "Multimètre ou oscilloscope 2 voies",
  "reglage": "Multimètre : tension continue 20 V ; oscilloscope : 1 V/div, 10 µs/div, voie 1 sur CAN H, voie 2 sur CAN L",
  "branchement": "Prise diag : broche 6 (CAN H), broche 14 (CAN L), masse sur la broche 4 ou 5",
  "etapes": [
   "Rebrancher la batterie, mettre le contact.",
   "Mesurer CAN H par rapport à la masse, puis CAN L par rapport à la masse.",
   "À l'oscilloscope, observer les deux signaux en même temps."
  ],
  "oscillo": "CAN H et CAN L en miroir : au repos les deux à environ 2,5 V ; en communication CAN H monte vers 3,5 V et CAN L descend vers 1,5 V, en même temps."
 },
 "a1": {
  "appareil": "Station de climatisation ou manomètres BP / HP, thermomètre",
  "branchement": "Raccords rapides bleu sur la valve basse pression, rouge sur la valve haute pression",
  "etapes": [
   "Moteur arrêté depuis au moins 10 minutes.",
   "Brancher les raccords, vannes fermées.",
   "Relever la pression (identique BP / HP à l'arrêt) et la température ambiante.",
   "Comparer à la table pression / température du fluide (R134a ou R1234yf)."
  ],
  "piege": "Seule une personne avec l'attestation d'aptitude fluides frigorigènes peut ouvrir le circuit (récupération, charge)."
 },
 "a2": {
  "appareil": "Observation + valise",
  "etapes": [
   "Moteur tournant, clim demandée.",
   "Regarder l'embrayage du compresseur : le moyeu doit tourner avec la poulie (clic à l'enclenchement).",
   "Compresseur piloté (sans embrayage) : lire au diag la commande de l'électrovanne de régulation (%).",
   "Lire les codes et la pression du capteur de clim au diag."
  ],
  "diag": "Pression fluide (capteur), demande de clim, autorisation compresseur, commande de l'électrovanne (%)."
 },
 "a3": {
  "appareil": "Manomètres BP / HP, thermomètre (aérateurs)",
  "etapes": [
   "Moteur à 1 500 tr/min, clim au maximum, recyclage, pulseur à fond, portes fermées.",
   "Attendre 5 minutes de stabilisation.",
   "Relever la BP, la HP, la température ambiante et celle de l'air aux aérateurs.",
   "Comparer au tableau du constructeur et choisir le cas."
  ],
  "branchement": "Manomètres : raccord bleu sur la valve basse pression (gros tuyau, côté évaporateur), raccord rouge sur la valve haute pression (petit tuyau, côté condenseur). Thermomètre dans l'aérateur central"
 }
};

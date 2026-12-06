/* =====================================================================
   GUIDE DE DIAGNOSTIC – Arbres de recherche de panne par symptôme
   ---------------------------------------------------------------------
   Chaque étape :
     q        : question / contrôle à faire
     pourquoi : explication (affichée en mode Apprenti)
     outil    : matériel à utiliser
     secu     : consigne de sécurité (facultatif)
     mesure   : { cle, unite, indicatif }  -> "cle" relie la mesure aux
                valeurs constructeur enregistrées pour chaque véhicule
     doc      : où trouver la valeur constructeur (ServiceBox / Dialogys / Autodata)
     rep      : [ [libellé, id étape suivante], ... ]
   Une conclusion : fin:true, cause, confirmer, reparer
   Les valeurs "indicatif" sont des valeurs GÉNÉRALES (proposition),
   à confirmer dans la documentation constructeur du véhicule.
   ===================================================================== */

window.ARBRES = [

/* ------------------------------------------------------------------ */
{
  id: "demarreur",
  titre: "Le moteur ne tourne pas",
  sous: "Rien ne se passe ou « clac » au démarrage",
  systeme: "Démarrage",
  debut: "d1",
  etapes: {
    d1: {
      q: "Mettre le contact : les voyants du combiné s'allument-ils normalement ?",
      pourquoi: "Si rien ne s'allume, le problème est en amont (batterie, cosses, alimentation principale) : inutile d'aller voir le démarreur.",
      outil: "Observation",
      rep: [["Oui, voyants normaux", "d3"], ["Non / très faibles", "d2"]]
    },
    d2: {
      q: "Mesurer la tension aux bornes de la batterie (moteur arrêté, consommateurs coupés).",
      pourquoi: "La tension au repos donne l'état de charge : 12,6 V ≈ chargée, 12,4 V ≈ 75 %, 12,2 V ≈ 50 %.",
      outil: "Multimètre (voltmètre DC)",
      mesure: { cle: "bat_repos", unite: "V", indicatif: "≥ 12,4 V (12,6 V batterie chargée)" },
      doc: "Caractéristiques batterie (capacité, CCA) : fiche véhicule ServiceBox / Dialogys / Autodata",
      rep: [["Inférieure à 12,2 V", "f_bat_dech"], ["12,4 V ou plus", "d2b"]]
    },
    d2b: {
      q: "Contrôler les cosses et l'alimentation principale : chute de tension entre la borne + de la batterie et la cosse + (contact mis, phares allumés).",
      pourquoi: "Une cosse oxydée ou desserrée laisse passer peu de courant : la batterie est bonne mais le courant n'arrive pas. On mesure la chute de tension sous charge, pas la continuité à vide.",
      outil: "Multimètre – pointe sur le plot batterie, l'autre sur la cosse",
      mesure: { cle: "chute_cosse", unite: "V", indicatif: "< 0,1 V entre plot et cosse" },
      rep: [["Chute de tension anormale", "f_cosse"], ["Pas de chute, cosses saines", "f_alim_princ"]]
    },
    d3: {
      q: "Actionner le démarreur : entend-on un « clac » (enclenchement du solénoïde) ?",
      pourquoi: "Le clac montre que la commande arrive au démarreur (borne 50). S'il n'y a rien, on cherche côté commande ; s'il y a un clac sans rotation, côté puissance.",
      outil: "Écoute (une 2e personne près du démarreur)",
      secu: "Véhicule au point mort / P, frein de parc serré, mains hors des pièces tournantes.",
      rep: [["Clac mais le moteur ne tourne pas (ou tourne trop lentement)", "d4"], ["Rien du tout", "d7"]]
    },
    d4: {
      q: "Mesurer la tension aux bornes de la batterie PENDANT l'action démarreur.",
      pourquoi: "Une batterie fatiguée tient 12,5 V à vide mais s'effondre dès qu'on lui demande 100 à 200 A.",
      outil: "Multimètre (ou testeur de batterie)",
      mesure: { cle: "bat_lancement", unite: "V", indicatif: "≥ 9,6 V pendant le lancement" },
      rep: [["Chute sous 9,6 V", "f_bat_faible"], ["Reste au-dessus de 9,6 V", "d5"]]
    },
    d5: {
      q: "Chute de tension du câble de puissance : mesurer entre la borne + batterie et la borne 30 du démarreur PENDANT l'action.",
      pourquoi: "Si le câble ou une connexion est résistant, la tension « se perd » dans le câble avant d'arriver au démarreur.",
      outil: "Multimètre – fils longs",
      mesure: { cle: "chute_30", unite: "V", indicatif: "< 0,5 V" },
      doc: "Schéma électrique de la fonction démarrage (doc constructeur)",
      rep: [["Plus de 0,5 V", "f_cable_30"], ["Moins de 0,5 V", "d6"]]
    },
    d6: {
      q: "Chute de tension côté masse : mesurer entre la borne − batterie et le carter moteur PENDANT l'action.",
      pourquoi: "Le courant revient par la tresse de masse moteur. Une tresse coupée ou oxydée bloque le démarrage comme un câble + défectueux.",
      outil: "Multimètre",
      mesure: { cle: "chute_masse", unite: "V", indicatif: "< 0,3 V" },
      rep: [["Plus de 0,3 V", "f_masse_moteur"], ["Moins de 0,3 V", "f_demarreur"]]
    },
    d7: {
      q: "Le voyant antidémarrage (clé / cadenas) clignote-t-il ou reste-t-il allumé ?",
      pourquoi: "Si la clé n'est pas reconnue, le calculateur interdit le démarrage : le démarreur n'est jamais commandé.",
      outil: "Observation du combiné",
      rep: [["Oui", "f_antidem"], ["Non", "d8"]]
    },
    d8: {
      q: "Mesurer la tension sur la borne 50 (commande) du démarreur PENDANT l'action.",
      pourquoi: "Si la commande arrive mais que le démarreur ne réagit pas, c'est le démarreur. Si elle n'arrive pas, on remonte vers le relais et le calculateur.",
      outil: "Multimètre – pointe sur la borne 50, l'autre à la masse",
      mesure: { cle: "borne_50", unite: "V", indicatif: "Proche de la tension batterie (≥ 10 V)" },
      doc: "Schéma électrique démarrage : repère du fil de commande borne 50",
      rep: [["Tension présente", "f_solenoide"], ["0 V", "d9"]]
    },
    d9: {
      q: "Avec l'outil de diagnostic : lire les codes défauts et les paramètres de démarrage (demande de démarrage, pédale d'embrayage / position P-N, autorisation antidémarrage).",
      pourquoi: "Sur les véhicules récents, le calculateur (moteur, BSI, UCH…) n'autorise le démarrage que si toutes les conditions sont réunies. L'outil montre laquelle manque.",
      outil: "Outil de diagnostic (valise)",
      doc: "Paramètres et conditions de démarrage : ServiceBox (BSI / calculateur moteur) ou Dialogys (UCH)",
      rep: [["Une condition n'est pas remplie (contacteur, code…)", "f_condition"], ["Tout est conforme", "d10"]]
    },
    d10: {
      q: "Contrôler le relais de démarreur : tension en sortie du relais (borne 87 ou repère constructeur) PENDANT l'action.",
      pourquoi: "Si le relais sort bien le 12 V mais que la borne 50 reste à 0 V, le fil entre les deux est coupé. Si le relais ne sort rien, il faut contrôler son alimentation (30) et sa commande (85/86).",
      outil: "Multimètre / boîte à pannes",
      mesure: { cle: "relais_dem", unite: "V", indicatif: "Tension batterie en sortie quand le relais est commandé" },
      doc: "Implantation et brochage du relais de démarreur (doc constructeur)",
      rep: [["12 V en sortie du relais", "f_fil_50"], ["0 V en sortie du relais", "f_relais_dem"]]
    },
    f_bat_dech: { fin: true, titre: "Batterie déchargée ou hors service",
      cause: "La tension au repos est trop basse pour démarrer.",
      confirmer: "Recharger puis tester la batterie avec un testeur (conductance / CCA). Si elle se décharge à nouveau, faire le guide « Voyant de charge / batterie qui se décharge ».",
      reparer: "Recharge ou remplacement de la batterie (respecter capacité et technologie : EFB / AGM sur Stop & Start). Initialiser la batterie au diag si le véhicule le demande." },
    f_cosse: { fin: true, titre: "Cosse de batterie défectueuse",
      cause: "Connexion oxydée ou desserrée entre la batterie et le faisceau.",
      confirmer: "Après nettoyage et serrage, la chute de tension doit être quasi nulle.",
      reparer: "Nettoyer, serrer au couple, graisser. Remplacer la cosse si elle est fendue." },
    f_alim_princ: { fin: true, titre: "Alimentation principale coupée",
      cause: "Batterie et cosses bonnes, mais le + n'arrive pas au véhicule : maxi-fusible / boîtier fusibles batterie, câble +, contacteur (antivol) ou masse caisse.",
      confirmer: "Suivre le + depuis la batterie : présence de la tension des deux côtés des maxi-fusibles, puis au boîtier de servitude. Contrôler la masse caisse par chute de tension.",
      reparer: "Remplacer l'élément coupé et chercher la cause s'il s'agit d'un fusible (court-circuit)." },
    f_bat_faible: { fin: true, titre: "Batterie trop faible au lancement",
      cause: "La batterie ne tient pas la charge (élément HS, sulfatation) ou le démarreur consomme trop.",
      confirmer: "Test batterie au testeur de conductance. Si la batterie est bonne, mesurer l'intensité de lancement à la pince ampèremétrique (démarreur qui force ou moteur dur).",
      reparer: "Remplacer la batterie, ou le démarreur si son intensité est anormale." },
    f_cable_30: { fin: true, titre: "Câble de puissance ou connexion résistante",
      cause: "Le câble + ou une de ses connexions (borne 30, cosse, raccord intermédiaire) perd trop de tension.",
      confirmer: "Mesurer la chute par tronçons pour localiser la connexion fautive.",
      reparer: "Nettoyer / resserrer la connexion ou remplacer le câble." },
    f_masse_moteur: { fin: true, titre: "Masse moteur défectueuse",
      cause: "Tresse de masse moteur coupée, oxydée ou desserrée.",
      confirmer: "Mesurer la chute par tronçons (batterie → caisse, caisse → moteur).",
      reparer: "Remplacer ou nettoyer / resserrer la tresse et les points de masse." },
    f_demarreur: { fin: true, titre: "Démarreur défectueux",
      cause: "Alimentation et masse correctes, mais le démarreur ne tourne pas : contacts du solénoïde usés, charbons, induit. Vérifier aussi que le moteur n'est pas bloqué.",
      confirmer: "Tourner le moteur à la main (vilebrequin) pour éliminer un blocage mécanique. Test du démarreur au banc si possible.",
      reparer: "Remplacement du démarreur (ou réparation contacts / charbons selon la politique de l'atelier)." },
    f_antidem: { fin: true, titre: "Antidémarrage : clé non reconnue",
      cause: "Le transpondeur de la clé n'est pas reconnu (pile, clé non appairée, antenne, liaison calculateurs).",
      confirmer: "Essayer le double de la clé. Lire les codes défauts antidémarrage au diag (BSI / UCH / calculateur moteur).",
      reparer: "Selon le code : pile, antenne, apprentissage de la clé avec l'outil constructeur (code d'accès nécessaire)." },
    f_solenoide: { fin: true, titre: "Démarreur / solénoïde défectueux",
      cause: "La commande arrive sur la borne 50 mais le solénoïde ne s'enclenche pas.",
      confirmer: "Vérifier la masse du démarreur (chute de tension carter démarreur → − batterie). Test au banc si possible.",
      reparer: "Remplacement du démarreur." },
    f_condition: { fin: true, titre: "Condition de démarrage non remplie",
      cause: "Le calculateur n'autorise pas le démarrage : contacteur de pédale d'embrayage, contacteur de position P/N, information frein, antidémarrage…",
      confirmer: "Dans les paramètres, faire varier l'élément (appuyer sur la pédale, passer en P) et vérifier que l'état change. Sinon, contrôler le contacteur et son câblage (alimentation, masse, continuité).",
      reparer: "Remplacer / régler le contacteur ou réparer le câblage, effacer les codes et refaire un essai." },
    f_fil_50: { fin: true, titre: "Fil coupé entre le relais et le démarreur",
      cause: "Le relais sort la tension mais elle n'arrive pas à la borne 50 : coupure de fil ou connecteur débranché / oxydé.",
      confirmer: "Mesurer la tension à chaque connecteur intermédiaire, ou la continuité du fil batterie débranchée (< 1 Ω).",
      reparer: "Réparer le fil (raccord étanche) ou le connecteur." },
    f_relais_dem: { fin: true, titre: "Relais de démarreur : pas de sortie",
      cause: "Soit le relais n'est pas alimenté (30), soit il n'est pas commandé (bobine 85/86), soit il est HS.",
      confirmer: "Présence du 12 V sur l'entrée de puissance ; présence de la commande sur la bobine pendant l'action. Si les deux sont là et rien en sortie : relais HS. Si la commande manque : remonter vers le calculateur (fusible, fil, sortie calculateur).",
      reparer: "Remplacer le relais, le fusible ou réparer le fil de commande." }
  }
},

/* ------------------------------------------------------------------ */
{
  id: "non_demarrage",
  titre: "Le moteur tourne mais ne démarre pas",
  sous: "Le démarreur entraîne bien le moteur",
  systeme: "Gestion moteur",
  debut: "n1",
  etapes: {
    n1: {
      q: "Le voyant antidémarrage clignote-t-il ou reste-t-il allumé ?",
      pourquoi: "Sur beaucoup de véhicules, le démarreur tourne mais l'injection est bloquée tant que la clé n'est pas reconnue.",
      outil: "Observation du combiné",
      rep: [["Oui", "f_n_antidem"], ["Non", "n2"]]
    },
    n2: {
      q: "Brancher l'outil de diagnostic : le calculateur moteur communique-t-il ?",
      pourquoi: "S'il ne communique pas, il n'est probablement pas alimenté : pas d'injection, pas d'allumage. C'est le cas de certaines pannes de boîte à pannes sur l'alimentation du calculateur.",
      outil: "Outil de diagnostic",
      rep: [["Oui, il communique", "n3"], ["Non, pas de communication", "f_n_alim_calc"]]
    },
    n3: {
      q: "Lire le régime moteur dans les paramètres PENDANT le lancement.",
      pourquoi: "Sans information de régime, le calculateur ne sait pas où en est le moteur : il ne commande ni injection ni allumage.",
      outil: "Outil de diagnostic (paramètres)",
      mesure: { cle: "regime_lancement", unite: "tr/min", indicatif: "Environ 150 à 300 tr/min au lancement" },
      rep: [["Régime affiché", "n4"], ["Régime à 0", "f_n_capteur_regime"]]
    },
    n4: {
      q: "Quel est le type de moteur ?",
      pourquoi: "La suite des contrôles est différente : l'essence a besoin d'étincelle, le diesel de pression de rail (et de préchauffage à froid).",
      outil: "—",
      rep: [["Essence", "e1"], ["Diesel", "g1"]]
    },
    /* ---- Essence ---- */
    e1: {
      q: "Contact mis : entend-on la pompe à carburant fonctionner 2 à 3 secondes ?",
      pourquoi: "À la mise du contact, le calculateur fait tourner la pompe quelques secondes pour mettre le circuit en pression.",
      outil: "Écoute (trappe de réservoir ouverte si besoin)",
      rep: [["Oui", "e2"], ["Non", "e1b"]]
    },
    e1b: {
      q: "Fusible de la pompe à carburant, contact mis : mesurer la tension EN SORTIE d'emplacement du fusible (côté pompe), pas seulement sur les points de test du dessus.",
      pourquoi: "Sur les deux points de test du dessus, on peut trouver 12 V alors que le fusible ne laisse rien passer (patte coupée, mauvais contact dans l'emplacement). Seule la tension en sortie d'emplacement prouve que le courant passe vers la pompe.",
      outil: "Multimètre (pointe fine), schéma du boîtier fusibles",
      mesure: { cle: "u_fusible_pompe", unite: "V", indicatif: "Tension batterie (environ 12 V) en sortie d'emplacement, contact mis" },
      doc: "Repère et calibre du fusible de pompe : schéma électrique / boîtier fusibles (ServiceBox, Dialogys, Autodata)",
      rep: [["Tension batterie en sortie", "e1c"], ["0 V en sortie, mais 12 V en entrée", "f_e_fusible"], ["0 V partout (entrée et sortie)", "f_e_alim_fus"]]
    },
    e1c: {
      q: "Relais de la pompe : à la mise du contact (ou en test actionneur), mesurer la tension sur la borne de commande du relais (côté calculateur).",
      pourquoi: "Le calculateur commande le relais en mettant sa bobine à la masse quelques secondes. Commande active : la borne tombe vers 0 V. Si elle reste à 12 V, le calculateur ne commande pas (ou le fil de commande est coupé).",
      outil: "Multimètre ou lampe témoin, test actionneur au diag",
      mesure: { cle: "u_cmd_relais_pompe", unite: "V", indicatif: "Commande active : moins de 1 V ; repos : environ 12 V" },
      doc: "Brochage du relais de pompe et de sa commande calculateur : schéma électrique constructeur",
      rep: [["Commande présente (passe vers 0 V)", "e1d"], ["Pas de commande (reste à 12 V)", "f_e_cmd_relais"]]
    },
    e1d: {
      q: "Connecteur de la pompe BRANCHÉ, contact mis (pendant les 2 à 3 secondes) ou en test actionneur : mesurer la tension entre le + et le − de la pompe.",
      pourquoi: "On mesure sous charge. Toute la tension arrive mais la pompe ne tourne pas : la pompe est HS. Rien n'arrive : le relais ou le fil entre le relais et la pompe est en cause.",
      outil: "Multimètre (piquer à l'arrière du connecteur), accès sous la banquette ou par la trappe",
      mesure: { cle: "u_pompe", unite: "V", indicatif: "Proche de la tension batterie (perte totale < 0,5 V)" },
      doc: "Brochage du connecteur de pompe : schéma électrique constructeur",
      rep: [["Tension batterie présente", "e1e"], ["Tension absente ou très faible", "f_e_relais_fil"]]
    },
    e1e: {
      q: "Pompe commandée : mesurer la chute de tension entre la masse de la pompe (borne − du connecteur) et la borne − de la batterie.",
      pourquoi: "Une masse oxydée ou desserrée « vole » de la tension : la pompe ne tourne pas alors que le + est bon.",
      outil: "Multimètre",
      mesure: { cle: "chute_masse_pompe", unite: "V", indicatif: "Moins de 0,2 V" },
      rep: [["Masse correcte (chute faible)", "f_e_pompe"], ["Chute trop élevée", "f_e_masse_pompe"]]
    },
    e2: {
      q: "Contrôler la pression de carburant (ou la lire au diag sur injection directe).",
      pourquoi: "La pompe peut tourner sans donner assez de pression (filtre colmaté, régulateur, pompe usée).",
      outil: "Manomètre carburant ou outil de diagnostic",
      secu: "Carburant sous pression : chiffon, lunettes, pas de flamme. Dépressuriser avant d'ouvrir.",
      mesure: { cle: "pression_ess", unite: "bar", indicatif: "Injection indirecte : environ 3 à 3,5 bar. Injection directe : basse pression ≈ 3 à 6 bar, haute pression lue au diag" },
      doc: "Pressions d'alimentation carburant : fiche moteur ServiceBox / Dialogys / Autodata",
      rep: [["Pression conforme", "e3"], ["Pression faible ou nulle", "f_e_pression"]]
    },
    e3: {
      q: "Y a-t-il une étincelle aux bougies ?",
      pourquoi: "Sans étincelle, le mélange ne s'enflamme pas. Le contrôle se fait avec un éclateur ou à l'oscilloscope sur la commande de bobine.",
      outil: "Éclateur / bougie témoin, ou oscilloscope",
      secu: "Débrancher les injecteurs pendant l'essai. Ne jamais faire fonctionner une bobine sans masse côté haute tension (risque de détruire bobine et calculateur).",
      rep: [["Oui, étincelle", "e4"], ["Non", "ea0"]]
    },
    e4: {
      q: "Les injecteurs sont-ils commandés pendant le lancement ?",
      pourquoi: "L'injecteur reçoit le + (souvent par relais) et le calculateur le commande par la masse. Une lampe témoin (noid) ou l'oscilloscope montre les impulsions.",
      outil: "Lampe témoin d'injecteur ou oscilloscope",
      rep: [["Oui, commandés", "f_e_meca"], ["Non", "ei1"]]
    },
    /* ---- Allumage : pas d'étincelle ---- */
    ea0: {
      q: "Pas d'étincelle sur TOUS les cylindres, ou sur un seul ?",
      pourquoi: "Tous les cylindres : la cause est commune (alimentation des bobines, commande du calculateur, information régime). Un seul : c'est la bobine, la bougie ou le fil de ce cylindre.",
      outil: "Éclateur sur chaque cylindre",
      rep: [["Sur tous les cylindres", "ea1"], ["Sur un seul cylindre", "f_e_bobine_seule"]]
    },
    ea1: {
      q: "Contact mis, connecteur de bobine BRANCHÉ : mesurer l'alimentation + 12 V de la bobine (entre le + et la masse batterie).",
      pourquoi: "Les bobines sont alimentées en + 12 V après contact par un fusible ou un relais. Sans ce +, aucune bobine ne peut produire d'étincelle.",
      outil: "Multimètre (piquer à l'arrière du connecteur)",
      mesure: { cle: "u_alim_bobine", unite: "V", indicatif: "Tension batterie (environ 12 V) contact mis" },
      doc: "Brochage des bobines et fusible / relais d'alimentation : schéma électrique constructeur",
      rep: [["Alimentation correcte", "ea2"], ["Alimentation absente ou faible", "f_e_alim_bobine"]]
    },
    ea2: {
      q: "Masse de la bobine : mesurer la chute de tension entre la borne de masse de la bobine et la borne − de la batterie, pendant le lancement.",
      pourquoi: "Une masse moteur ou bobine mauvaise empêche la bobine de fonctionner même avec un + correct.",
      outil: "Multimètre",
      mesure: { cle: "chute_masse_bobine", unite: "V", indicatif: "Moins de 0,2 V" },
      rep: [["Masse correcte", "ea3"], ["Chute trop élevée", "f_e_masse_bobine"]]
    },
    ea3: {
      q: "Pendant le lancement, le calculateur envoie-t-il la commande des bobines (impulsions) ?",
      pourquoi: "Bobine à 2 fils : le calculateur commande par la masse (impulsions vers 0 V). Bobine crayon à 3 ou 4 fils (module de puissance intégré) : il envoie un petit signal 0-5 V. Sans commande, la bobine ne déclenche pas d'étincelle.",
      outil: "Oscilloscope, ou lampe à LED / lampe témoin de commande",
      doc: "Type de bobine et broche de commande : schéma électrique constructeur",
      rep: [["Oui, commande présente", "f_e_allumage"], ["Non, pas de commande", "f_e_cmd_bobine"]]
    },
    /* ---- Injecteurs non commandés ---- */
    ei1: {
      q: "Contact mis : mesurer le + 12 V au connecteur d'un injecteur (connecteur branché).",
      pourquoi: "En injection indirecte, l'injecteur reçoit un + 12 V par relais et le calculateur le commande par la masse. En injection directe essence (ex. PureTech), il n'y a pas de + permanent : le calculateur pilote l'injecteur en haute tension (plusieurs dizaines de volts). Dans ce cas, ne pas chercher le 12 V : passer à la résistance.",
      outil: "Multimètre",
      secu: "Injection directe : tension de pilotage élevée, ne pas piquer les fils pendant le lancement.",
      mesure: { cle: "u_alim_injecteur", unite: "V", indicatif: "Injection indirecte : tension batterie contact mis. Injection directe : pas de + permanent (normal)" },
      doc: "Brochage des injecteurs et relais / fusible d'injection : schéma électrique constructeur",
      rep: [["+ 12 V présent", "ei2"], ["+ 12 V absent (injection indirecte)", "f_e_alim_inj"], ["Injection directe (pas de + permanent, normal)", "ei2"]]
    },
    ei2: {
      q: "Batterie débranchée, connecteur débranché : mesurer la résistance de l'injecteur.",
      pourquoi: "Bobinage coupé (résistance infinie) ou en court-circuit (presque 0 Ω) : l'injecteur ne s'ouvre pas, et un court-circuit peut empêcher le calculateur de commander les autres.",
      outil: "Multimètre (ohmmètre)",
      mesure: { cle: "res_injecteur_ess", unite: "Ω", indicatif: "Haute impédance : souvent 12 à 16 Ω. Basse impédance / injection directe : souvent 1 à 3 Ω (valeur constructeur à vérifier)" },
      doc: "Résistance des injecteurs : doc constructeur",
      rep: [["Résistance correcte", "ei3"], ["Résistance hors tolérance (infinie, presque 0 ou trop différente)", "f_e_injecteur_hs"]]
    },
    ei3: {
      q: "Batterie débranchée : mesurer la continuité du fil de commande entre le connecteur de l'injecteur et le calculateur (ou la boîte à pannes).",
      pourquoi: "Un fil de commande coupé (ou un fusible de boîte à pannes retiré) empêche la commande d'arriver à l'injecteur.",
      outil: "Multimètre (ohmmètre), boîte à pannes si présente",
      mesure: { cle: "res_fil_cmd_inj", unite: "Ω", indicatif: "Moins de 1 Ω (infini = fil coupé)" },
      doc: "Broche du calculateur pour chaque injecteur : schéma électrique constructeur",
      rep: [["Continuité correcte", "f_e_injecteurs"], ["Fil coupé ou résistant", "f_e_fil_cmd_inj"]]
    },
    /* ---- Diesel ---- */
    g1: {
      q: "Le moteur est-il froid (ou fait-il froid dehors) ?",
      pourquoi: "À froid, un diesel a besoin du préchauffage. À chaud, on peut passer directement à la pression de rail.",
      outil: "—",
      rep: [["Oui, moteur froid", "g2"], ["Non, moteur chaud", "g3"]]
    },
    g2: {
      q: "Contrôler le préchauffage : alimentation des bougies et résistance de chaque bougie (batterie débranchée pour la résistance).",
      pourquoi: "Une ou plusieurs bougies HS, ou un boîtier de préchauffage qui ne les alimente pas, empêchent le démarrage à froid.",
      outil: "Multimètre / pince ampèremétrique / lecture des codes",
      mesure: { cle: "res_bougie_prech", unite: "Ω", indicatif: "Souvent moins de 2 Ω par bougie (une bougie coupée = résistance infinie)" },
      doc: "Caractéristiques des bougies et du boîtier de préchauffage : doc constructeur",
      rep: [["Anomalie sur le préchauffage", "f_g_prech"], ["Préchauffage correct", "g3"]]
    },
    g3: {
      q: "Lire la pression de rail PENDANT le lancement (paramètre outil de diag).",
      pourquoi: "En common rail, le calculateur n'injecte pas tant que la pression de rail n'a pas atteint un minimum.",
      outil: "Outil de diagnostic (paramètres)",
      secu: "Haute pression (jusqu'à plus de 1 500 bar) : ne jamais desserrer un raccord HP moteur tournant ou juste après l'arrêt.",
      mesure: { cle: "pression_rail_lanc", unite: "bar", indicatif: "Souvent au moins 150 à 250 bar au lancement (valeur constructeur à vérifier)" },
      doc: "Pression de rail mini au démarrage : ServiceBox / Dialogys / Autodata",
      rep: [["Pression suffisante", "f_g_injection"], ["Pression insuffisante", "g4"]]
    },
    g4: {
      q: "Contrôler le circuit basse pression : gazole présent, circuit amorcé, pas de bulles (tuyau transparent), filtre en bon état, pompe de gavage / électrique.",
      pourquoi: "La pompe haute pression ne peut pas monter en pression si elle est mal alimentée (prise d'air, filtre colmaté, réservoir vide, gazole figé par le froid).",
      outil: "Tuyau transparent, dépressiomètre / manomètre BP",
      mesure: { cle: "depression_bp", unite: "mbar", indicatif: "Dépression d'aspiration souvent entre 100 et 300 mbar (moins = prise d'air, plus = restriction / filtre colmaté) – valeur constructeur à vérifier" },
      doc: "Dépression / pression du circuit basse pression : ServiceBox / Dialogys / Autodata",
      rep: [["Problème sur la basse pression", "f_g_bp"], ["Basse pression correcte", "g5"]]
    },
    g5: {
      q: "Régulateur de débit (ou de pression) de la pompe haute pression : contact mis, mesurer son alimentation + 12 V au connecteur branché.",
      pourquoi: "Le régulateur reçoit un + 12 V et le calculateur le commande par la masse (signal RCO). Sans alimentation, il reste dans une position qui empêche la montée en pression : le moteur ne démarre pas.",
      outil: "Multimètre, boîte à pannes si présente",
      mesure: { cle: "u_alim_regul", unite: "V", indicatif: "Tension batterie contact mis" },
      doc: "Brochage du régulateur de débit et broches calculateur : schéma électrique constructeur",
      rep: [["Alimentation correcte", "g6"], ["Alimentation absente", "f_g_alim_regul"]]
    },
    g6: {
      q: "Batterie débranchée, connecteur débranché : mesurer la résistance du régulateur de débit, puis la continuité de son fil de commande jusqu'au calculateur.",
      pourquoi: "Bobinage coupé ou fil de commande coupé : le calculateur ne peut plus doser la haute pression (codes défauts du régulateur en général).",
      outil: "Multimètre (ohmmètre)",
      mesure: { cle: "res_regul", unite: "Ω", indicatif: "Souvent 2 à 6 Ω selon le modèle (valeur constructeur à vérifier) ; fil de commande moins de 1 Ω" },
      doc: "Résistance du régulateur : doc constructeur",
      rep: [["Régulateur et fil corrects", "f_g_hp"], ["Résistance ou fil hors tolérance", "f_g_regul"]]
    },
    f_n_antidem: { fin: true, titre: "Antidémarrage : injection verrouillée",
      cause: "La clé n'est pas reconnue : le calculateur moteur bloque l'injection.",
      confirmer: "Essayer le double. Lire les codes antidémarrage (BSI / UCH / calculateur moteur).",
      reparer: "Selon le code : pile, antenne, apprentissage de clé avec l'outil constructeur." },
    f_n_alim_calc: { fin: true, titre: "Calculateur moteur non alimenté",
      cause: "Pas d'alimentation, pas de masse ou pas de + après contact sur le calculateur moteur (fusible, relais principal, fil coupé, connecteur).",
      confirmer: "Au connecteur du calculateur (ou sur la boîte à pannes) : présence du + permanent, du + après contact, de la masse ; contrôle du relais principal. Vérifier que les autres calculateurs communiquent.",
      reparer: "Remplacer le fusible / relais, réparer le fil ou le connecteur." },
    f_n_capteur_regime: { fin: true, titre: "Pas de signal régime (capteur vilebrequin)",
      cause: "Capteur de régime / position vilebrequin HS, fil coupé, entrefer incorrect ou cible abîmée.",
      confirmer: "Capteur inductif : résistance (souvent quelques centaines à environ 1 500 Ω) et signal alternatif à l'oscilloscope. Capteur à effet Hall : alimentation (5 ou 12 V), masse et signal carré. Contrôler la continuité jusqu'au calculateur.",
      reparer: "Remplacer le capteur ou réparer le câblage. Effacer les codes." },
    f_e_pompe: { fin: true, titre: "Pompe à carburant HS",
      cause: "La pompe reçoit toute la tension et sa masse est bonne, mais elle ne tourne pas.",
      confirmer: "Pompe débranchée : résistance du moteur de pompe (quelques ohms ; infinie = bobinage coupé). Taper légèrement sur le réservoir pendant la commande peut la faire repartir (charbons usés) : ça confirme la panne.",
      reparer: "Remplacer la pompe (ou le module de jauge-pompe) selon la méthode constructeur." },
    f_e_fusible: { fin: true, titre: "Fusible de pompe coupé ou mauvais contact",
      cause: "Le courant arrive à l'entrée du fusible mais ne ressort pas : fusible fondu, patte coupée ou cassée, ou mauvais contact dans l'emplacement.",
      confirmer: "Fusible déposé : continuité (0 Ω) et état des pattes ; état des contacts de l'emplacement. Si le fusible est fondu, rechercher le court-circuit (pompe, fil) avant d'en remettre un.",
      reparer: "Remplacer le fusible par un fusible neuf du même calibre ; réparer l'emplacement si besoin." },
    f_e_alim_fus: { fin: true, titre: "Boîtier fusibles non alimenté",
      cause: "Ni entrée ni sortie : l'alimentation du boîtier (ou de cette rangée de fusibles) manque : relais principal, + après contact, fusible maxi, câble.",
      confirmer: "Contrôler les autres fusibles de la même alimentation, le relais principal (ou de puissance) et le câble d'alimentation du boîtier.",
      reparer: "Réparer l'alimentation du boîtier (fusible maxi, relais, câble)." },
    f_e_cmd_relais: { fin: true, titre: "Relais de pompe non commandé",
      cause: "Le calculateur ne met pas la commande du relais à la masse : fil de commande coupé (boîte à pannes), connecteur, calculateur, ou condition non remplie (antidémarrage, information choc).",
      confirmer: "Continuité du fil de commande entre le relais et le calculateur (batterie débranchée) ; lire les codes défauts du relais ; vérifier l'antidémarrage et l'information choc.",
      reparer: "Réparer le fil ou le connecteur ; remplacer le calculateur en dernier recours (après avis du formateur / chef d'atelier)." },
    f_e_relais_fil: { fin: true, titre: "Relais de pompe HS ou fil vers la pompe coupé",
      cause: "Le relais est commandé mais le + n'arrive pas à la pompe : contacts du relais HS, ou fil / connecteur entre le relais et la pompe coupé.",
      confirmer: "Tension en sortie du relais (borne 87) pendant la commande : présente → fil ou connecteur vers la pompe ; absente → relais HS (le remplacer par un relais identique pour essai).",
      reparer: "Remplacer le relais ou réparer le fil / le connecteur." },
    f_e_masse_pompe: { fin: true, titre: "Masse de la pompe défectueuse",
      cause: "Point de masse oxydé, desserré ou fil de masse coupé.",
      confirmer: "Chute de tension par tronçons pour localiser la mauvaise connexion.",
      reparer: "Nettoyer et resserrer le point de masse, ou réparer le fil." },
    f_e_bobine_seule: { fin: true, titre: "Bobine, bougie ou fil d'un seul cylindre",
      cause: "Un seul cylindre sans étincelle : bobine de ce cylindre HS, bougie défectueuse, connecteur ou fil de commande de cette bobine.",
      confirmer: "Permuter la bobine avec celle d'un autre cylindre : si le défaut suit la bobine, elle est HS. Sinon contrôler la bougie, le connecteur et le fil de commande de ce cylindre.",
      reparer: "Remplacer la bobine ou la bougie, ou réparer le fil / connecteur." },
    f_e_alim_bobine: { fin: true, titre: "Bobines non alimentées",
      cause: "Le + 12 V des bobines manque : fusible (patte coupée ou fondu), relais, fil d'alimentation ou connecteur.",
      confirmer: "Tension en sortie d'emplacement du fusible des bobines, puis en sortie du relais, puis au connecteur de bobine (méthode par tronçons).",
      reparer: "Remplacer le fusible / relais ou réparer le fil." },
    f_e_masse_bobine: { fin: true, titre: "Masse des bobines défectueuse",
      cause: "Tresse de masse moteur, point de masse ou fil de masse des bobines oxydé ou desserré.",
      confirmer: "Chute de tension par tronçons, moteur en lancement.",
      reparer: "Nettoyer et resserrer la masse, remplacer la tresse ou réparer le fil." },
    f_e_cmd_bobine: { fin: true, titre: "Bobines non commandées",
      cause: "Le calculateur n'envoie pas la commande : fil de commande coupé (boîte à pannes), information régime absente, ou sortie calculateur défectueuse.",
      confirmer: "Continuité des fils de commande jusqu'au calculateur ; lire les codes défauts d'allumage ; vérifier le régime lu au diag pendant le lancement.",
      reparer: "Réparer le câblage ; remplacer le calculateur en dernier recours (après avis du formateur / chef d'atelier)." },
    f_e_alim_inj: { fin: true, titre: "Injecteurs non alimentés",
      cause: "Le + 12 V des injecteurs manque : fusible, relais d'injection (ou relais principal), fil ou connecteur.",
      confirmer: "Méthode par tronçons : sortie du fusible, sortie du relais, connecteur d'injecteur.",
      reparer: "Remplacer le fusible / relais ou réparer le fil." },
    f_e_injecteur_hs: { fin: true, titre: "Injecteur HS",
      cause: "Bobinage de l'injecteur coupé ou en court-circuit.",
      confirmer: "Comparer la résistance avec les autres injecteurs et avec la valeur constructeur.",
      reparer: "Remplacer l'injecteur (joints neufs, codage au diag si nécessaire)." },
    f_e_fil_cmd_inj: { fin: true, titre: "Fil de commande d'injecteur coupé",
      cause: "Coupure ou mauvais contact entre l'injecteur et le calculateur (fil, connecteur, boîte à pannes).",
      confirmer: "Continuité par tronçons ; sur boîte à pannes, vérifier le fusible / pont de la liaison.",
      reparer: "Réparer le fil ou le connecteur." },
    f_g_alim_regul: { fin: true, titre: "Régulateur de débit non alimenté",
      cause: "Le + 12 V du régulateur de débit manque : fusible, relais, fil d'alimentation ou liaison de boîte à pannes.",
      confirmer: "Tension par tronçons depuis le fusible / relais jusqu'au connecteur du régulateur ; lire les codes défauts du régulateur.",
      reparer: "Remplacer le fusible / relais ou réparer le fil." },
    f_g_regul: { fin: true, titre: "Régulateur de débit HS ou fil de commande coupé",
      cause: "Bobinage du régulateur coupé / en court-circuit, ou fil de commande coupé jusqu'au calculateur.",
      confirmer: "Comparer à la valeur constructeur ; continuité du fil de commande ; codes défauts du régulateur.",
      reparer: "Remplacer le régulateur (ou la pompe HP selon le montage) ou réparer le fil." },
    f_e_pression: { fin: true, titre: "Pression de carburant insuffisante",
      cause: "Filtre colmaté, régulateur de pression, pompe usée, fuite, crépine bouchée.",
      confirmer: "Mesurer le débit de la pompe et la tenue en pression moteur arrêté.",
      reparer: "Remplacer l'élément défaillant (filtre, régulateur, pompe)." },
    f_e_allumage: { fin: true, titre: "Pas d'allumage",
      cause: "Bobine non alimentée, pas de commande du calculateur, ou bobine HS.",
      confirmer: "Alimentation 12 V de la bobine (contact mis), masse, commande à l'oscilloscope pendant le lancement. Si une seule bobine : comparer avec les autres.",
      reparer: "Remplacer la bobine ou réparer l'alimentation / la commande." },
    f_e_injecteurs: { fin: true, titre: "Injecteurs non commandés",
      cause: "Pas de + sur les injecteurs (relais / fusible) ou pas de commande calculateur (fil coupé, sortie calculateur).",
      confirmer: "Présence du + au connecteur injecteur contact mis ; continuité du fil de commande jusqu'au calculateur ; codes défauts injecteurs.",
      reparer: "Réparer l'alimentation ou le câblage ; remplacer le calculateur en dernier recours (après avis du formateur / chef d'atelier)." },
    f_e_meca: { fin: true, titre: "Partie mécanique à contrôler",
      cause: "Carburant, étincelle et injection présents : vérifier la compression et le calage de la distribution (courroie sautée ou cassée).",
      confirmer: "Test de compression (comparer les cylindres) ; contrôle du calage de distribution ; contrôler aussi le capteur d'arbre à cames (codes de cohérence).",
      reparer: "Selon le résultat : distribution, segmentation, soupapes, joint de culasse." },
    f_g_prech: { fin: true, titre: "Défaut de préchauffage",
      cause: "Bougie(s) de préchauffage HS ou boîtier de préchauffage / commande défaillant.",
      confirmer: "Résistance et intensité de chaque bougie ; commande du boîtier (codes défauts, test actionneur).",
      reparer: "Remplacer la ou les bougies ou le boîtier, au couple constructeur." },
    f_g_bp: { fin: true, titre: "Défaut d'alimentation basse pression",
      cause: "Prise d'air, désamorçage, filtre colmaté, pompe de gavage / électrique HS, gazole figé.",
      confirmer: "Localiser la prise d'air (bulles), mesurer la dépression / pression BP, vérifier le filtre.",
      reparer: "Réparer la fuite, remplacer le filtre, réamorcer selon la méthode constructeur." },
    f_g_hp: { fin: true, titre: "Défaut de montée en pression haute pression",
      cause: "Fuite excessive par les retours d'injecteurs, régulateur / actuateur de débit, capteur de pression de rail, pompe HP.",
      confirmer: "Test de débit de retour des injecteurs (éprouvettes) ; contrôle du capteur de pression rail (alimentation 5 V, signal) ; test actionneur du régulateur.",
      reparer: "Remplacer l'élément défaillant. Attention à la propreté absolue sur le circuit HP." },
    f_g_injection: { fin: true, titre: "Pression correcte : contrôler injection et mécanique",
      cause: "Pression de rail atteinte mais pas de démarrage : injecteurs non commandés, calage de distribution, compression.",
      confirmer: "Codes défauts injecteurs, commande des injecteurs (oscilloscope / diag), contrôle du calage, test de compression.",
      reparer: "Selon le contrôle qui ne va pas." }
  }
},

/* ------------------------------------------------------------------ */
{
  id: "charge",
  titre: "Voyant de charge / batterie qui se décharge",
  sous: "Voyant batterie allumé, batterie à plat le matin",
  systeme: "Charge",
  debut: "c1",
  etapes: {
    c1: {
      q: "Moteur tournant à environ 2 000 tr/min, quelques consommateurs allumés : mesurer la tension aux bornes de la batterie.",
      pourquoi: "C'est la tension de charge. Attention : les alternateurs pilotés (Stop & Start) font varier volontairement la tension ; dans ce cas, comparer avec la consigne lue au diag.",
      outil: "Multimètre",
      mesure: { cle: "tension_charge", unite: "V", indicatif: "Environ 13,5 à 14,8 V (alternateur piloté : comparer à la consigne du diag)" },
      doc: "Tension de régulation / type d'alternateur : doc constructeur",
      rep: [["Moins de 13 V", "c2"], ["Plus de 15 V", "f_c_surcharge"], ["Normale", "c4"]]
    },
    c2: {
      q: "La courroie d'accessoires est-elle en bon état et correctement tendue (galet, poulie débrayable) ?",
      pourquoi: "Une courroie qui patine fait tourner l'alternateur trop lentement.",
      outil: "Contrôle visuel et manuel",
      secu: "Moteur arrêté pour toucher la courroie.",
      rep: [["Non", "f_c_courroie"], ["Oui", "c3"]]
    },
    c3: {
      q: "Chute de tension du câble de charge : mesurer entre la borne B+ de l'alternateur et le + batterie, moteur tournant avec consommateurs.",
      pourquoi: "Si le câble ou une connexion est résistant, l'alternateur charge mais le courant n'arrive pas à la batterie.",
      outil: "Multimètre",
      mesure: { cle: "chute_bplus", unite: "V", indicatif: "< 0,5 V" },
      rep: [["Plus de 0,5 V", "f_c_cable"], ["Moins de 0,5 V", "f_c_alternateur"]]
    },
    c4: {
      q: "Mesurer le courant de fuite (consommation au repos) après la mise en veille des calculateurs.",
      pourquoi: "Un consommateur qui reste alimenté (plafonnier, calculateur qui ne s'endort pas, accessoire ajouté) vide la batterie pendant la nuit. Il faut attendre la mise en veille, souvent plusieurs minutes, parfois jusqu'à 30 min.",
      outil: "Pince ampèremétrique de précision (mA), ou ampèremètre en série avec shunt pour ne pas réveiller les calculateurs",
      secu: "Ne pas ouvrir les portes ni mettre le contact pendant la mesure (réveil des calculateurs).",
      mesure: { cle: "courant_fuite", unite: "mA", indicatif: "Souvent moins de 50 mA après mise en veille" },
      doc: "Courant de veille maxi et temps de mise en veille : doc constructeur",
      rep: [["Courant trop élevé", "f_c_fuite"], ["Courant normal", "f_c_batterie"]]
    },
    f_c_surcharge: { fin: true, titre: "Surcharge : régulateur défaillant",
      cause: "Le régulateur de l'alternateur (ou sa commande sur un alternateur piloté) laisse monter la tension. Risque pour la batterie et les calculateurs.",
      confirmer: "Lire la consigne de charge au diag (alternateur piloté) ; vérifier la masse de l'alternateur.",
      reparer: "Remplacer le régulateur ou l'alternateur ; contrôler l'état de la batterie." },
    f_c_courroie: { fin: true, titre: "Courroie d'accessoires / entraînement",
      cause: "Courroie usée, détendue, galet tendeur ou poulie débrayable défaillants.",
      confirmer: "Contrôle de l'usure (rainures, craquelures) et de la tension.",
      reparer: "Remplacer la courroie et le galet si nécessaire, selon la méthode constructeur." },
    f_c_cable: { fin: true, titre: "Câble de charge résistant",
      cause: "Câble B+, cosse ou fusible de charge défectueux.",
      confirmer: "Mesurer la chute par tronçons pour localiser la connexion.",
      reparer: "Nettoyer / resserrer ou remplacer le câble ou le fusible." },
    f_c_alternateur: { fin: true, titre: "Alternateur défectueux",
      cause: "Régulateur, charbons, diodes ou bobinages.",
      confirmer: "Codes défauts (alternateur piloté) ; ondulation à l'oscilloscope (diode coupée) ; test au banc.",
      reparer: "Remplacer ou faire réparer l'alternateur." },
    f_c_fuite: { fin: true, titre: "Consommateur parasite",
      cause: "Un circuit reste alimenté véhicule à l'arrêt.",
      confirmer: "Repérer le circuit sans réveiller les calculateurs : mesurer la petite chute de tension aux bornes de chaque fusible (quelques mV = courant qui passe), plutôt que de retirer les fusibles un par un.",
      reparer: "Réparer le circuit concerné (contacteur, relais collé, calculateur qui ne s'endort pas, accessoire)." },
    f_c_batterie: { fin: true, titre: "Batterie en fin de vie / usage",
      cause: "Charge et consommation au repos correctes : la batterie ne garde plus sa charge ou les trajets sont trop courts.",
      confirmer: "Test batterie au testeur de conductance après recharge complète.",
      reparer: "Remplacer la batterie (bonne technologie, initialisation au diag si nécessaire)." }
  }
},

/* ------------------------------------------------------------------ */
{
  id: "consommateur",
  titre: "Un équipement électrique ne fonctionne pas",
  sous: "Lampe, moteur d'essuie-glace, ventilateur, lève-vitre…",
  systeme: "Électricité",
  debut: "k1",
  etapes: {
    k1: {
      q: "Avec l'outil de diag, faire un test actionneur de l'équipement (si disponible). Fonctionne-t-il ?",
      pourquoi: "Si le test actionneur fait fonctionner l'équipement, la sortie du calculateur et le câblage sont bons : la panne est côté commande (interrupteur, information d'entrée).",
      outil: "Outil de diagnostic",
      rep: [["Oui, il fonctionne en test", "f_k_commande"], ["Non / pas de test possible", "k2"]]
    },
    k2: {
      q: "Commande active, connecteur BRANCHÉ : mesurer la tension entre le + et le − de l'équipement.",
      pourquoi: "On mesure sous charge. Si toute la tension arrive aux bornes et que l'équipement ne marche pas, c'est lui qui est HS. Si on trouve une tension partielle, une résistance « vole » de la tension quelque part.",
      outil: "Multimètre (piquer à l'arrière du connecteur, sans l'abîmer)",
      mesure: { cle: "u_consommateur", unite: "V", indicatif: "Proche de la tension batterie (perte totale < 0,5 V)" },
      doc: "Schéma électrique de la fonction : doc constructeur",
      rep: [["Tension batterie présente", "f_k_equipement"], ["Tension partielle (ex. 6 à 10 V)", "f_k_resistance"], ["0 V ou presque", "k3"]]
    },
    k3: {
      q: "Mesurer entre le + de l'équipement et une bonne masse (− batterie).",
      pourquoi: "Si on trouve 12 V par rapport à la batterie mais 0 V aux bornes de l'équipement, c'est que sa masse est coupée.",
      outil: "Multimètre",
      mesure: { cle: "u_plus_masse", unite: "V", indicatif: "Tension batterie" },
      rep: [["Tension batterie", "f_k_masse"], ["0 V", "k4"]]
    },
    k4: {
      q: "Contrôler le fusible de ce circuit : mesurer la tension des DEUX côtés du fusible (sur les plots de contrôle), commande active.",
      pourquoi: "Un fusible peut avoir l'air bon et être coupé (ou avoir une patte coupée). La tension doit être présente de chaque côté : si on ne la trouve que d'un côté, il est coupé.",
      outil: "Multimètre ou lampe témoin",
      doc: "Implantation et calibre des fusibles : doc constructeur / notice",
      rep: [["Tension d'un seul côté", "f_k_fusible"], ["Tension des deux côtés", "k5"], ["Pas de tension du tout", "f_k_amont"]]
    },
    k5: {
      q: "Le circuit passe-t-il par un relais ? Mesurer la tension en sortie du relais (borne 87 ou repère constructeur), commande active.",
      pourquoi: "Le relais a une entrée de puissance (30), une sortie (87) et une bobine de commande (85 / 86). On regarde d'abord si la sortie donne la tension.",
      outil: "Multimètre / boîte à pannes",
      mesure: { cle: "relais_sortie", unite: "V", indicatif: "Tension batterie en sortie quand le relais est commandé" },
      rep: [["Pas de relais sur ce circuit", "f_k_fil"], ["12 V en sortie du relais", "f_k_fil"], ["0 V en sortie du relais", "f_k_relais"]]
    },
    f_k_commande: { fin: true, titre: "Panne côté commande",
      cause: "L'équipement et son câblage fonctionnent : interrupteur, commodo, information d'entrée du calculateur ou liaison multiplexée.",
      confirmer: "Dans les paramètres du diag, regarder si l'état de l'interrupteur change quand on l'actionne. Sinon : contrôler l'interrupteur, son alimentation, sa masse et son fil jusqu'au calculateur.",
      reparer: "Remplacer l'interrupteur ou réparer le câblage ; en multiplexé, contrôler le réseau (guide Multiplexage)." },
    f_k_equipement: { fin: true, titre: "Équipement hors service",
      cause: "Toute la tension arrive mais l'équipement ne fonctionne pas : ampoule grillée, moteur HS ou grippé, élément coupé.",
      confirmer: "Contrôler l'équipement débranché (résistance, essai en alimentation directe protégée par un fusible).",
      reparer: "Remplacer l'équipement." },
    f_k_resistance: { fin: true, titre: "Résistance parasite dans le circuit",
      cause: "Une connexion oxydée, un fil endommagé ou une résistance ajoutée prend une partie de la tension.",
      confirmer: "Mesurer la chute de tension par tronçons (côté + puis côté masse), commande active : le tronçon qui « prend » la tension est fautif.",
      reparer: "Nettoyer / réparer la connexion ou le fil." },
    f_k_masse: { fin: true, titre: "Masse de l'équipement coupée",
      cause: "Fil de masse coupé, point de masse desserré / oxydé ou connecteur.",
      confirmer: "Chute de tension entre le − de l'équipement et le − batterie (commande active) ; contrôle du point de masse sur le schéma.",
      reparer: "Réparer le fil ou nettoyer / resserrer le point de masse." },
    f_k_fusible: { fin: true, titre: "Fusible coupé",
      cause: "Le fusible est coupé. Il a pu fondre à cause d'un court-circuit : chercher la cause avant de remettre un fusible neuf.",
      confirmer: "Contrôler l'isolement du circuit à la masse (batterie débranchée) avant remplacement.",
      reparer: "Remplacer le fusible par un fusible de même calibre, après avoir réparé la cause." },
    f_k_amont: { fin: true, titre: "Pas d'alimentation en amont du fusible",
      cause: "Le boîtier de fusibles n'est pas alimenté : maxi-fusible, relais d'alimentation (+ après contact, + accessoires), BSI / UCH.",
      confirmer: "Remonter l'alimentation sur le schéma : maxi-fusibles, relais de puissance, codes défauts du boîtier de servitude.",
      reparer: "Remplacer l'élément coupé et rechercher la cause." },
    f_k_fil: { fin: true, titre: "Fil coupé ou connecteur débranché",
      cause: "La tension sort du fusible / relais mais n'arrive pas à l'équipement : coupure de fil (parfois cachée dans la gaine) ou connecteur intermédiaire.",
      confirmer: "Mesurer la tension à chaque connecteur intermédiaire ; ou batterie débranchée, continuité du fil (< 1 Ω) en le bougeant sur sa longueur.",
      reparer: "Réparer le fil (raccord étanche) ou le connecteur." },
    f_k_relais: { fin: true, titre: "Relais : pas de sortie",
      cause: "Relais non alimenté (30), non commandé (bobine 85 / 86) ou HS.",
      confirmer: "Tension sur l'entrée de puissance ; tension et masse sur la bobine, commande active. Les deux présentes mais rien en sortie : relais HS.",
      reparer: "Remplacer le relais ou réparer l'alimentation / la commande." }
  }
},

/* ------------------------------------------------------------------ */
{
  id: "voyant_moteur",
  titre: "Voyant moteur / moteur qui fonctionne mal",
  sous: "Voyant allumé, manque de puissance, ralenti instable",
  systeme: "Gestion moteur",
  debut: "m1",
  etapes: {
    m1: {
      q: "Lire les codes défauts du calculateur moteur. Y a-t-il un code ?",
      pourquoi: "Le code oriente la recherche mais ne donne pas la pièce à changer : il dit seulement que le calculateur voit une valeur anormale sur un circuit.",
      outil: "Outil de diagnostic",
      rep: [["Oui, code permanent (présent)", "m2"], ["Oui, code fugitif (mémorisé)", "f_m_fugitif"], ["Aucun code", "m4"]]
    },
    m2: {
      q: "Le code concerne-t-il un capteur ou un actionneur ?",
      pourquoi: "La méthode change : pour un capteur on vérifie alimentation, masse et signal ; pour un actionneur, alimentation et commande.",
      outil: "Libellé du code",
      rep: [["Un capteur", "m3"], ["Un actionneur (injecteur, électrovanne, papillon…)", "f_m_actionneur"]]
    },
    m3: {
      q: "Au connecteur du capteur (branché, contact mis) : mesurer l'alimentation du capteur.",
      pourquoi: "La plupart des capteurs sont alimentés en 5 V par le calculateur (certains en 12 V). Sans alimentation correcte, le signal est faux.",
      outil: "Multimètre / boîte à pannes",
      mesure: { cle: "alim_5v", unite: "V", indicatif: "5 V ± 0,25 V (ou 12 V selon le capteur)" },
      doc: "Brochage du capteur et du calculateur : schéma électrique constructeur",
      rep: [["Alimentation absente ou incorrecte", "f_m_alim_capteur"], ["Alimentation correcte", "m3b"]]
    },
    m3b: {
      q: "Mesurer le signal du capteur et le comparer avec la valeur lue au diag (paramètres).",
      pourquoi: "Si la valeur au connecteur est bonne mais que le diag lit autre chose, le fil de signal ou le connecteur côté calculateur est en cause. Si la valeur au connecteur est déjà fausse, c'est le capteur (ou sa masse).",
      outil: "Multimètre / oscilloscope + outil de diagnostic",
      mesure: { cle: "signal_capteur", unite: "V", indicatif: "Capteur 5 V : signal en général entre 0,5 et 4,5 V selon la grandeur mesurée" },
      doc: "Courbe / valeurs du capteur : doc constructeur",
      rep: [["Signal correct au capteur mais faux au diag", "f_m_fil_signal"], ["Signal déjà faux au capteur", "f_m_capteur"]]
    },
    m4: {
      q: "Moteur chaud : lire les paramètres. Quel paramètre est incohérent ?",
      pourquoi: "Sans code, on compare chaque valeur à la réalité : température moteur, débit d'air / pression collecteur, sonde lambda, corrections de richesse.",
      outil: "Outil de diagnostic (paramètres)",
      mesure: { cle: "lambda_amont", unite: "V", indicatif: "Sonde lambda amont binaire (essence) : oscille entre ≈ 0,1 et 0,9 V en boucle fermée" },
      rep: [["Température moteur (ne correspond pas à la réalité)", "f_m_temp"], ["Débit d'air / pression collecteur", "f_m_air"], ["Sonde lambda figée", "f_m_lambda"], ["Tout est cohérent", "f_m_meca"]]
    },
    f_m_fugitif: { fin: true, titre: "Défaut fugitif : faux contact probable",
      cause: "Le défaut apparaît puis disparaît : connecteur, fil frotté, oxydation, vibration.",
      confirmer: "Paramètres affichés, bouger le faisceau et les connecteurs du circuit concerné (test de secouage) ; noter les conditions d'apparition (froid, chaud, vibrations).",
      reparer: "Réparer la connexion, effacer les codes et faire un essai routier." },
    f_m_actionneur: { fin: true, titre: "Contrôle de l'actionneur",
      cause: "Actionneur HS, alimentation absente ou commande coupée.",
      confirmer: "Test actionneur au diag ; alimentation au connecteur ; résistance de l'actionneur ; commande à l'oscilloscope (signal RCO).",
      reparer: "Remplacer l'actionneur ou réparer le câblage." },
    f_m_alim_capteur: { fin: true, titre: "Alimentation du capteur défaillante",
      cause: "Fil d'alimentation coupé ou en court-circuit. Attention : plusieurs capteurs partagent souvent le même 5 V ; un capteur en court-circuit peut faire chuter le 5 V des autres.",
      confirmer: "Mesurer le 5 V au calculateur ; débrancher les capteurs un par un pour voir si le 5 V revient.",
      reparer: "Réparer le fil ou remplacer le capteur en court-circuit." },
    f_m_fil_signal: { fin: true, titre: "Fil de signal ou connecteur défectueux",
      cause: "Le capteur donne une bonne valeur mais elle n'arrive pas correctement au calculateur (coupure, résistance ajoutée, court-circuit).",
      confirmer: "Continuité et isolement du fil de signal entre capteur et calculateur (batterie débranchée).",
      reparer: "Réparer le fil ou le connecteur." },
    f_m_capteur: { fin: true, titre: "Capteur défectueux (ou masse capteur)",
      cause: "Le signal est faux dès le capteur, alors que l'alimentation est bonne.",
      confirmer: "Vérifier la masse du capteur (chute de tension), puis la valeur du capteur selon sa courbe constructeur.",
      reparer: "Remplacer le capteur, effacer les codes, essai." },
    f_m_temp: { fin: true, titre: "Information température moteur erronée",
      cause: "Sonde de température (CTN), son câblage ou le thermostat (moteur qui ne chauffe pas).",
      confirmer: "Comparer à un thermomètre ; résistance de la sonde selon la courbe constructeur ; vérifier le thermostat.",
      reparer: "Remplacer la sonde / le thermostat ou réparer le câblage." },
    f_m_air: { fin: true, titre: "Mesure d'air incohérente",
      cause: "Débitmètre encrassé / HS, capteur de pression collecteur, prise d'air, fuite sur le circuit d'air (turbo).",
      confirmer: "Comparer la valeur à la valeur constructeur au ralenti et à 3 000 tr/min ; rechercher les fuites d'air (fumigène).",
      reparer: "Remplacer le capteur ou réparer la fuite." },
    f_m_lambda: { fin: true, titre: "Sonde lambda défaillante",
      cause: "Sonde encrassée, chauffage de sonde HS, prise d'air à l'échappement, câblage.",
      confirmer: "Résistance du chauffage, alimentation du chauffage, signal à l'oscilloscope (vitesse de basculement).",
      reparer: "Remplacer la sonde ou réparer le câblage / la fuite." },
    f_m_meca: { fin: true, titre: "Contrôles mécaniques et périphériques",
      cause: "Paramètres cohérents : allumage (bougies, bobines), compression, filtre à air, échappement / catalyseur ou FAP colmaté, EGR.",
      confirmer: "Compression, état des bougies, pression différentielle FAP (diesel), contre-pression échappement.",
      reparer: "Selon le contrôle qui ne va pas." }
  }
},

/* ------------------------------------------------------------------ */
{
  id: "multiplexage",
  titre: "Calculateur muet / défauts multiplexage",
  sous: "Plusieurs fonctions en panne, pas de communication",
  systeme: "Multiplexage",
  debut: "x1",
  etapes: {
    x1: {
      q: "Avec l'outil de diag (test global), combien de calculateurs ne communiquent pas ?",
      pourquoi: "Un seul calculateur muet : on regarde ce calculateur (alimentation, sa liaison). Plusieurs ou tous : on regarde le réseau lui-même.",
      outil: "Outil de diagnostic",
      rep: [["Un seul calculateur", "x2"], ["Plusieurs ou tous", "x3"]]
    },
    x2: {
      q: "Contrôler l'alimentation du calculateur muet : + permanent, + après contact et masse, au connecteur (branché).",
      pourquoi: "Un calculateur non alimenté ne parle pas sur le réseau. C'est la cause la plus fréquente.",
      outil: "Multimètre / boîte à pannes",
      doc: "Brochage du calculateur : schéma électrique constructeur",
      rep: [["Alimentation ou masse absente", "f_x_alim"], ["Alimentation correcte", "f_x_liaison"]]
    },
    x3: {
      q: "Batterie débranchée : mesurer la résistance entre CAN H et CAN L (à la prise diagnostic, broches 6 et 14).",
      pourquoi: "Le réseau CAN a deux résistances de fin de ligne de 120 Ω montées en parallèle : on doit donc mesurer environ 60 Ω.",
      outil: "Ohmmètre",
      mesure: { cle: "can_res", unite: "Ω", indicatif: "≈ 60 Ω" },
      doc: "Architecture du réseau CAN (emplacement des résistances de fin de ligne) : doc constructeur",
      rep: [["≈ 60 Ω", "x4"], ["≈ 120 Ω", "f_x_120"], ["≈ 0 Ω", "f_x_cc"], ["Infinie", "f_x_coupure"]]
    },
    x4: {
      q: "Batterie rebranchée, contact mis : mesurer CAN H et CAN L par rapport à la masse.",
      pourquoi: "Au repos chaque fil est à ≈ 2,5 V ; en communication CAN H monte vers 3,5 V et CAN L descend vers 1,5 V. Au multimètre on lit une moyenne : CAN H un peu au-dessus de 2,5 V, CAN L un peu en dessous.",
      outil: "Multimètre ou oscilloscope (2 voies)",
      mesure: { cle: "can_tensions", unite: "V", indicatif: "CAN H ≈ 2,6 à 2,8 V ; CAN L ≈ 2,2 à 2,4 V (multimètre)" },
      rep: [["Un fil à 0 V ou à 12 V", "f_x_cc_fil"], ["Valeurs correctes", "f_x_perturbateur"]]
    },
    f_x_alim: { fin: true, titre: "Calculateur non alimenté",
      cause: "Fusible, relais, fil d'alimentation ou masse du calculateur.",
      confirmer: "Remonter l'alimentation sur le schéma.",
      reparer: "Remplacer le fusible / relais ou réparer le fil." },
    f_x_liaison: { fin: true, titre: "Liaison réseau du calculateur ou calculateur HS",
      cause: "Fils CAN H / CAN L coupés entre le réseau et ce calculateur, connecteur, ou calculateur défectueux.",
      confirmer: "Continuité des fils CAN jusqu'au connecteur du calculateur ; tensions CAN au connecteur.",
      reparer: "Réparer les fils. Remplacement du calculateur en dernier recours (programmation / codage avec l'outil constructeur)." },
    f_x_120: { fin: true, titre: "Une résistance de fin de ligne n'est plus vue",
      cause: "Coupure d'une branche du réseau ou calculateur contenant une résistance de fin de ligne débranché.",
      confirmer: "Repérer les calculateurs de fin de ligne sur le schéma, mesurer depuis plusieurs points pour localiser la coupure.",
      reparer: "Réparer la coupure / rebrancher le calculateur." },
    f_x_cc: { fin: true, titre: "Court-circuit entre CAN H et CAN L",
      cause: "Fils écrasés ou en contact, connecteur endommagé, calculateur en défaut interne.",
      confirmer: "Débrancher les calculateurs un par un jusqu'à ce que la résistance revienne à ≈ 60 Ω.",
      reparer: "Réparer les fils ou remplacer le calculateur fautif." },
    f_x_coupure: { fin: true, titre: "Réseau coupé (ou prise diag)",
      cause: "Les deux fils CAN coupés entre la prise diagnostic et le réseau, ou passerelle (BSI / UCH) débranchée.",
      confirmer: "Mesurer la résistance directement au connecteur d'un calculateur du réseau.",
      reparer: "Réparer le faisceau / la prise de diagnostic." },
    f_x_cc_fil: { fin: true, titre: "Fil CAN en court-circuit à la masse ou au +",
      cause: "Un des fils du réseau touche la masse ou un + : tout le réseau est perturbé.",
      confirmer: "Débrancher les calculateurs / tronçons un par un pour localiser le court-circuit ; contrôle de l'isolement batterie débranchée.",
      reparer: "Réparer le fil." },
    f_x_perturbateur: { fin: true, titre: "Calculateur perturbateur ou défaut intermittent",
      cause: "Le réseau est électriquement correct : un calculateur perturbe les échanges, ou le défaut est intermittent.",
      confirmer: "Visualiser les trames à l'oscilloscope ; débrancher les calculateurs un par un en surveillant la communication ; lire les codes de chaque calculateur (absence de communication avec…).",
      reparer: "Remplacer / reprogrammer le calculateur fautif ou réparer la connexion intermittente." }
  }
},

/* ------------------------------------------------------------------ */
{
  id: "clim",
  titre: "La climatisation ne refroidit pas",
  sous: "Air pas assez froid ou compresseur inactif",
  systeme: "Climatisation",
  debut: "a1",
  etapes: {
    a1: {
      q: "Moteur arrêté depuis un moment : lire la pression statique du circuit (manomètres de la station) et la comparer à la température ambiante.",
      pourquoi: "À l'arrêt, la pression du circuit dépend de la température ambiante. Une pression très basse veut dire qu'il manque du fluide (fuite).",
      outil: "Station de climatisation / manomètres, thermomètre",
      secu: "Réglementaire : intervenir sur le circuit (ouvrir, récupérer, charger) demande une attestation d'aptitude à la manipulation des fluides frigorigènes. Lunettes et gants.",
      mesure: { cle: "clim_statique", unite: "bar", indicatif: "Environ 5 à 7 bar à 20-25 °C (selon fluide : voir table pression / température)" },
      doc: "Type et quantité de fluide (R134a / R1234yf), étiquette sous le capot + doc constructeur",
      rep: [["Très basse (moins de 2 bar)", "f_a_fuite"], ["Conforme", "a2"]]
    },
    a2: {
      q: "Moteur tournant, clim demandée : le compresseur s'enclenche-t-il (embrayage) ou est-il piloté (paramètre au diag) ?",
      pourquoi: "Le calculateur n'autorise le compresseur que si les conditions sont bonnes (pression, température évaporateur, charge moteur).",
      outil: "Observation / outil de diagnostic",
      rep: [["Non", "f_a_commande"], ["Oui", "a3"]]
    },
    a3: {
      q: "Moteur à environ 1 500 tr/min, clim au maxi : relever les pressions BP et HP. Quel cas ?",
      pourquoi: "La combinaison BP / HP indique le type de défaut. Comparer avec les valeurs constructeur pour la température ambiante.",
      outil: "Manomètres BP / HP",
      mesure: { cle: "clim_bp_hp", unite: "bar", indicatif: "Dépend du fluide et de la température : voir doc constructeur" },
      doc: "Pressions de fonctionnement : doc constructeur / station",
      rep: [["BP basse + HP basse", "f_a_manque"], ["BP haute + HP basse", "f_a_compresseur"], ["BP basse + HP haute", "f_a_restriction"], ["BP haute + HP haute", "f_a_condenseur"], ["Pressions normales", "f_a_habitacle"]]
    },
    f_a_fuite: { fin: true, titre: "Fuite sur le circuit",
      cause: "Le circuit a perdu son fluide.",
      confirmer: "Recherche de fuite (traceur UV, détecteur électronique, azote selon méthode).",
      reparer: "Réparer la fuite, tirer au vide, charger la quantité constructeur (personnel avec attestation)." },
    f_a_commande: { fin: true, titre: "Commande du compresseur",
      cause: "Fusible / relais d'embrayage, bobine d'embrayage, capteur de pression, électrovanne de compresseur piloté, information du calculateur.",
      confirmer: "Codes défauts et paramètres clim au diag ; alimentation de l'embrayage ou de l'électrovanne ; signal du capteur de pression (souvent 5 V).",
      reparer: "Selon l'élément : fusible, relais, capteur, embrayage, câblage." },
    f_a_manque: { fin: true, titre: "Manque de fluide",
      cause: "Charge insuffisante : il y a une fuite.",
      confirmer: "Recherche de fuite ; peser la quantité récupérée.",
      reparer: "Réparer la fuite, vide, charge à la quantité constructeur." },
    f_a_compresseur: { fin: true, titre: "Compresseur inefficace",
      cause: "Le compresseur ne comprime plus assez (usure, électrovanne de régulation sur compresseur piloté).",
      confirmer: "Contrôler la commande de l'électrovanne (compresseur piloté) et l'entraînement.",
      reparer: "Remplacement du compresseur (et rinçage / filtre déshydrateur selon méthode)." },
    f_a_restriction: { fin: true, titre: "Restriction dans le circuit",
      cause: "Détendeur / orifice calibré ou filtre déshydrateur bouché, humidité (givrage).",
      confirmer: "Repérer la zone qui givre ou l'écart de température de part et d'autre d'un élément.",
      reparer: "Remplacer l'élément bouché et le filtre déshydrateur, vide prolongé, recharge." },
    f_a_condenseur: { fin: true, titre: "Mauvaise évacuation de la chaleur ou surcharge",
      cause: "Condenseur encrassé, motoventilateur qui ne fonctionne pas, ou trop de fluide.",
      confirmer: "Contrôler le motoventilateur (guide « Équipement électrique ») et la propreté du condenseur ; peser la charge.",
      reparer: "Nettoyer le condenseur, réparer le ventilateur ou corriger la charge." },
    f_a_habitacle: { fin: true, titre: "Distribution d'air habitacle",
      cause: "Circuit froid correct : volet de mixage / moteur de volet, filtre habitacle colmaté, pulseur, réglage de la commande.",
      confirmer: "Température d'air en sortie d'aérateur ; tests actionneurs des volets au diag.",
      reparer: "Remplacer le filtre, le moteur de volet ou recalibrer les volets." }
  }
}

];

/* Véhicules de l'atelier (modifiables ensuite depuis la feuille Google) */
window.VEHICULES_DEFAUT = [
  "DZ-638-XJ – Citroën C3 (I) 1.4 – KFV (TU3JP)",
  "AR-915-ZD – Peugeot 308 (I) 1.6 VTi – EP6 (5FW)",
  "CT-028-CJ – Peugeot 308 (I) 1.6 HDi – DV6TED4 (9HZ)",
  "CT-520-AX – Peugeot 3008 Hybrid4 2.0 HDi – DW10CTED4 (RHC)",
  "DQ-375-NY – Peugeot 208 1.4 HDi – DV4C (8HR)",
  "FJ-254-ZL – Peugeot 208 1.2 PureTech – EB2ADT (HNP)",
  "BV-475-TY – Peugeot 206 2.0 HDi – DW10TD (RHY)",
  "BD-910-XW – Peugeot 207 1.4 HDi – DV4C (8HR)",
  "sans immat. – Peugeot 508 SW (R8) 1.6 PureTech 225 – EP6FADTX (5GG)",
  "AY-848-HZ – Peugeot 307 2.0 HDi – DW10TD (RHY)",
  "DL-792-JJ – Peugeot 206 1.4 – TU3JP (KFW)",
  "BX-328-ST – Ford Focus (II) 1.6 TDCi – G8DE",
  "2455 XR 49 – Renault Clio II 1.4 – E7J 780",
  "ER-160-HY – Renault Clio II 1.2 – D7F 720",
  "AE-341-CK – Renault Clio II 1.5 dCi – K9K 714",
  "EY-894-DP – Renault Mégane IV 1.3 TCe 140 – H5H 450",
  "1893 TV 85 – Renault Clio I 1.2 – E7F 700",
  "BH-952-DT – Renault Clio II 1.2 – D7F 720",
  "8116 WA 49 – Renault Clio I 1.4 – E7J 754",
  "DD-938-KS – Citroën C3 (II) 1.4 HDi – DV4C (8HR)",
  "EG-983-HQ – Renault Clio IV 0.9 TCe 90 – H4Bt 400",
  "FC-055-QY – Dacia Logan 1.4 – K7J 710",
  "8415 ZF 49 – Renault Twingo (I) 1.2 – D7F 702",
  "6228 ZW 49 – Renault Modus 1.4 16V – K4J 770",
  "DK-312-MD – Renault Clio IV 1.5 dCi 75 – K9K 612",
  "EL-875-ML – Citroën Xsara 1.8 – LFX (XU7JB)",
  "sans immat. – Nissan Qashqai (J12) 1.3 DIG-T mild hybrid 12 V – HR13DDT",
  "DZ-134-EL – Toyota Yaris (II) 1.0 VVT-i – 1KR-FE",
  "GE-837-TH – Ford Puma (II) 1.0 EcoBoost Flexifuel 125 – B7JG"
];

/* =====================================================================
   VALEURS CONSTRUCTEUR PRÉ-REMPLIES (relevées dans la documentation)
   Clé = "cle" d'une mesure, ou id d'une conclusion (fiche véhicule).
   Une valeur saisie ensuite par un formateur dans l'appli la remplace.
   ===================================================================== */

/* Évaluation automatique des mesures : seuils GÉNÉRAUX (indicatifs).
   Une valeur constructeur avec min / max (ou noEval) les remplace.
   bas / ok / haut / zero = index de la réponse proposée. */
window.EVALS = {
  d2:  {min:12.2, bas:0, ok:1},
  d2b: {max:0.1, haut:0, ok:1},
  d4:  {min:9.6, bas:0, ok:1},
  d5:  {max:0.5, haut:0, ok:1},
  d6:  {max:0.3, haut:0, ok:1},
  d8:  {min:9, ok:0, bas:1},
  d10: {min:9, ok:0, bas:1},
  n3:  {min:50, ok:0, bas:1},
  e2:  {min:2.5, bas:1, haut:1, ok:0},
  e1b: {min:11, zero:0.5, zeroIdx:1, bas:1, ok:0},
  e1c: {max:1.5, haut:1, ok:0},
  e1d: {min:11, bas:1, ok:0},
  e1e: {max:0.2, haut:1, ok:0},
  ea1: {min:11, bas:1, ok:0},
  ea2: {max:0.2, haut:1, ok:0},
  ei3: {max:1, haut:1, ok:0},
  g4:  {min:100, max:300, bas:0, haut:0, ok:1},
  g5:  {min:11, bas:1, ok:0},
  g2:  {max:2, haut:0, ok:1},
  g3:  {min:150, bas:1, ok:0},
  c1:  {min:13, max:15, bas:0, haut:1, ok:2},
  c3:  {max:0.5, haut:0, ok:1},
  c4:  {max:50, haut:0, ok:1},
  k2:  {zero:1, zeroIdx:2, min:11.5, bas:1, ok:0},
  k3:  {min:11, ok:0, bas:1},
  k5:  {min:9, ok:1, bas:2},
  m3:  {min:4.75, max:5.25, bas:0, haut:0, ok:1},
  x3:  {type:"can"},
  a1:  {min:2, bas:0, ok:1}
};

window.PARC = [
 {
  "label": "DZ-638-XJ – Citroën C3 (I) 1.4 – KFV (TU3JP)",
  "immat": "DZ-638-XJ",
  "vin": "",
  "carb": "E",
  "moteur": "TU3JP",
  "marque": "Citroën",
  "modele": "C3 (I)"
 },
 {
  "label": "AR-915-ZD – Peugeot 308 (I) 1.6 VTi – EP6 (5FW)",
  "immat": "AR-915-ZD",
  "vin": "",
  "carb": "E",
  "moteur": "EP6",
  "marque": "Peugeot",
  "modele": "308 (I)"
 },
 {
  "label": "CT-028-CJ – Peugeot 308 (I) 1.6 HDi – DV6TED4 (9HZ)",
  "immat": "CT-028-CJ",
  "vin": "",
  "carb": "D",
  "moteur": "DV6TED4",
  "marque": "Peugeot",
  "modele": "308 (I)"
 },
 {
  "label": "CT-520-AX – Peugeot 3008 Hybrid4 2.0 HDi – DW10CTED4 (RHC)",
  "immat": "CT-520-AX",
  "vin": "",
  "carb": "D",
  "moteur": "DW10CTED4",
  "marque": "Peugeot",
  "modele": "3008 Hybrid4"
 },
 {
  "label": "DQ-375-NY – Peugeot 208 1.4 HDi – DV4C (8HR)",
  "immat": "DQ-375-NY",
  "vin": "",
  "carb": "D",
  "moteur": "DV4C",
  "marque": "Peugeot",
  "modele": "208"
 },
 {
  "label": "FJ-254-ZL – Peugeot 208 1.2 PureTech – EB2ADT (HNP)",
  "immat": "FJ-254-ZL",
  "vin": "",
  "carb": "E",
  "moteur": "EB2ADT",
  "marque": "Peugeot",
  "modele": "208"
 },
 {
  "label": "BV-475-TY – Peugeot 206 2.0 HDi – DW10TD (RHY)",
  "immat": "BV-475-TY",
  "vin": "",
  "carb": "D",
  "moteur": "DW10TD",
  "marque": "Peugeot",
  "modele": "206"
 },
 {
  "label": "BD-910-XW – Peugeot 207 1.4 HDi – DV4C (8HR)",
  "immat": "BD-910-XW",
  "vin": "VF3WA8HZCAE077839",
  "carb": "D",
  "moteur": "DV4TD",
  "marque": "Peugeot",
  "modele": "207"
 },
 {
  "label": "sans immat. – Peugeot 508 SW (R8) 1.6 PureTech 225 – EP6FADTX (5GG)",
  "immat": "",
  "vin": "VR3F45GGRJY071969",
  "carb": "E",
  "moteur": "EP6FADTX",
  "marque": "Peugeot",
  "modele": "508 SW (R8)"
 },
 {
  "label": "AY-848-HZ – Peugeot 307 2.0 HDi – DW10TD (RHY)",
  "immat": "AY-848-HZ",
  "vin": "",
  "carb": "D",
  "moteur": "DW10TD",
  "marque": "Peugeot",
  "modele": "307"
 },
 {
  "label": "DL-792-JJ – Peugeot 206 1.4 – TU3JP (KFW)",
  "immat": "DL-792-JJ",
  "vin": "",
  "carb": "E",
  "moteur": "TU3JP",
  "marque": "Peugeot",
  "modele": "206"
 },
 {
  "label": "BX-328-ST – Ford Focus (II) 1.6 TDCi – G8DE",
  "immat": "BX-328-ST",
  "vin": "",
  "carb": "D",
  "moteur": "G8DE",
  "marque": "Ford",
  "modele": "Focus (II)"
 },
 {
  "label": "2455 XR 49 – Renault Clio II 1.4 – E7J 780",
  "immat": "2455 XR 49",
  "vin": "VF1BB0S0F20837307",
  "carb": "E",
  "moteur": "E7J",
  "marque": "Renault",
  "modele": "Clio II"
 },
 {
  "label": "ER-160-HY – Renault Clio II 1.2 – D7F 720",
  "immat": "ER-160-HY",
  "vin": "",
  "carb": "E",
  "moteur": "D7F",
  "marque": "Renault",
  "modele": "Clio II"
 },
 {
  "label": "AE-341-CK – Renault Clio II 1.5 dCi – K9K 714",
  "immat": "AE-341-CK",
  "vin": "",
  "carb": "D",
  "moteur": "K9K",
  "marque": "Renault",
  "modele": "Clio II"
 },
 {
  "label": "EY-894-DP – Renault Mégane IV 1.3 TCe 140 – H5H 450",
  "immat": "EY-894-DP",
  "vin": "",
  "carb": "E",
  "moteur": "H5H",
  "marque": "Renault",
  "modele": "Mégane IV"
 },
 {
  "label": "1893 TV 85 – Renault Clio I 1.2 – E7F 700",
  "immat": "1893 TV 85",
  "vin": "",
  "carb": "E",
  "moteur": "E7F",
  "marque": "Renault",
  "modele": "Clio I"
 },
 {
  "label": "BH-952-DT – Renault Clio II 1.2 – D7F 720",
  "immat": "BH-952-DT",
  "vin": "",
  "carb": "E",
  "moteur": "D7F",
  "marque": "Renault",
  "modele": "Clio II"
 },
 {
  "label": "8116 WA 49 – Renault Clio I 1.4 – E7J 754",
  "immat": "8116 WA 49",
  "vin": "",
  "carb": "E",
  "moteur": "E7J",
  "marque": "Renault",
  "modele": "Clio I"
 },
 {
  "label": "DD-938-KS – Citroën C3 (II) 1.4 HDi – DV4C (8HR)",
  "immat": "DD-938-KS",
  "vin": "",
  "carb": "D",
  "moteur": "DV4C",
  "marque": "Citroën",
  "modele": "C3 (II)"
 },
 {
  "label": "EG-983-HQ – Renault Clio IV 0.9 TCe 90 – H4Bt 400",
  "immat": "EG-983-HQ",
  "vin": "VF15R220A56239978",
  "carb": "E",
  "moteur": "H4Bt",
  "marque": "Renault",
  "modele": "Clio IV"
 },
 {
  "label": "FC-055-QY – Dacia Logan 1.4 – K7J 710",
  "immat": "FC-055-QY",
  "vin": "",
  "carb": "E",
  "moteur": "K7J",
  "marque": "Dacia",
  "modele": "Logan"
 },
 {
  "label": "8415 ZF 49 – Renault Twingo (I) 1.2 – D7F 702",
  "immat": "8415 ZF 49",
  "vin": "",
  "carb": "E",
  "moteur": "D7F",
  "marque": "Renault",
  "modele": "Twingo (I)"
 },
 {
  "label": "6228 ZW 49 – Renault Modus 1.4 16V – K4J 770",
  "immat": "6228 ZW 49",
  "vin": "VF1JP0J0535105367",
  "carb": "E",
  "moteur": "K4J",
  "marque": "Renault",
  "modele": "Modus"
 },
 {
  "label": "DK-312-MD – Renault Clio IV 1.5 dCi 75 – K9K 612",
  "immat": "DK-312-MD",
  "vin": "",
  "carb": "D",
  "moteur": "K9K",
  "marque": "Renault",
  "modele": "Clio IV"
 },
 {
  "label": "EL-875-ML – Citroën Xsara 1.8 – LFX (XU7JB)",
  "immat": "EL-875-ML",
  "vin": "",
  "carb": "E",
  "moteur": "XU7JB",
  "marque": "Citroën",
  "modele": "Xsara"
 },
 {
  "label": "sans immat. – Nissan Qashqai (J12) 1.3 DIG-T mild hybrid 12 V – HR13DDT",
  "immat": "",
  "vin": "SJNTAAJ12U1990412",
  "carb": "E",
  "moteur": "HR13DDT",
  "marque": "Nissan",
  "modele": "Qashqai (J12)"
 },
 {
  "label": "DZ-134-EL – Toyota Yaris (II) 1.0 VVT-i – 1KR-FE",
  "immat": "DZ-134-EL",
  "vin": "VNKKG96370A012383",
  "carb": "E",
  "moteur": "1KR-FE",
  "marque": "Toyota",
  "modele": "Yaris (II)"
 },
 {
  "label": "GE-837-TH – Ford Puma (II) 1.0 EcoBoost Flexifuel 125 – B7JG",
  "immat": "GE-837-TH",
  "vin": "WF02XXERK2ME19813",
  "carb": "E",
  "moteur": "B7JG",
  "marque": "Ford",
  "modele": "Puma (II)"
 },
 {
  "label": "HG-611-MN – Hyundai Tucson IV 1.6 T-GDi Hybrid 48V 160 – G4FU",
  "immat": "HG-611-MN",
  "vin": "",
  "carb": "E",
  "moteur": "G4FU",
  "marque": "Hyundai",
  "modele": "Tucson IV 1.6 T-GDi Hybrid 48V 160",
  "annees": "2024-2025",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "BC-734-PK – Citroën C5 III 1.6 HDi 109 – 9HZ (DV6TED4)",
  "immat": "BC-734-PK",
  "vin": "",
  "carb": "D",
  "moteur": "DV6TED4",
  "marque": "Citroën",
  "modele": "C5 III 1.6 HDi 109",
  "annees": "2007-2011",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "BQ-709-RQ – Volkswagen Polo 1.4 TDI PD 69 – BNM/BWB",
  "immat": "BQ-709-RQ",
  "vin": "",
  "carb": "D",
  "moteur": "BNM",
  "marque": "Volkswagen",
  "modele": "Polo 1.4 TDI PD 69",
  "annees": "2005-2009",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "DV-639-TS – Citroën C4 II 1.6 HDi 114 – 9HD (DV6C)",
  "immat": "DV-639-TS",
  "vin": "",
  "carb": "D",
  "moteur": "DV6C",
  "marque": "Citroën",
  "modele": "C4 II 1.6 HDi 114",
  "annees": "2012-2015",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "AX-108-DD – BMW Série 7 745d – 44 8D 1",
  "immat": "AX-108-DD",
  "vin": "",
  "carb": "D",
  "moteur": "44 8D 1",
  "marque": "BMW",
  "modele": "Série 7 745d",
  "annees": "2005-2008",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "GA-943-DX – Kia Rio 1.0 T-GDi – G3LC/G3LE",
  "immat": "GA-943-DX",
  "vin": "",
  "carb": "E",
  "moteur": "G3LC",
  "marque": "Kia",
  "modele": "Rio 1.0 T-GDi",
  "annees": "2017-2024",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "BC-845-PZ – Citroën C4 Picasso 1.6 HDi 109 – 9HY/9HZ (DV6TED4)",
  "immat": "BC-845-PZ",
  "vin": "",
  "carb": "D",
  "moteur": "DV6TED4",
  "marque": "Citroën",
  "modele": "C4 Picasso 1.6 HDi 109",
  "annees": "2006-2010",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "EF-828-QW – Peugeot 5008 1.6 BlueHDi 120 – DV6FC (BHZ)",
  "immat": "EF-828-QW",
  "vin": "",
  "carb": "D",
  "moteur": "DV6FC",
  "marque": "Peugeot",
  "modele": "5008 1.6 BlueHDi 120",
  "annees": "2014-2017",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "ES-893-ZN – Renault Clio IV 1.5 dCi 90 – K9K 608/628/638/639",
  "immat": "ES-893-ZN",
  "vin": "",
  "carb": "D",
  "moteur": "K9K",
  "marque": "Renault",
  "modele": "Clio IV 1.5 dCi 90",
  "annees": "2012-2019",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "ER-544-AE – Citroën C3 I 1.4 – KFV (TU3JP)",
  "immat": "ER-544-AE",
  "vin": "",
  "carb": "E",
  "moteur": "TU3JP",
  "marque": "Citroën",
  "modele": "C3 I 1.4",
  "annees": "2002-2010",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "EK-842-MC – Renault Clio IV 1.5 dCi 90 – K9K 608/628/638/639",
  "immat": "EK-842-MC",
  "vin": "",
  "carb": "D",
  "moteur": "K9K",
  "marque": "Renault",
  "modele": "Clio IV 1.5 dCi 90",
  "annees": "2012-2019",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "AR-566-RK – Ford C-Max 1.6 TDCi 90 – GPDA/HHDA/HHDB",
  "immat": "AR-566-RK",
  "vin": "",
  "carb": "D",
  "moteur": "GPDA",
  "marque": "Ford",
  "modele": "C-Max 1.6 TDCi 90",
  "annees": "2007-2010",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "CD-019-SX – Renault Clio II 1.6 – K7M 744/745",
  "immat": "CD-019-SX",
  "vin": "",
  "carb": "E",
  "moteur": "K7M",
  "marque": "Renault",
  "modele": "Clio II 1.6",
  "annees": "1998-2003",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "CF-011-PR – Citroën C3 Picasso 1.6 HDi 111 – 9HR (DV6C)",
  "immat": "CF-011-PR",
  "vin": "",
  "carb": "D",
  "moteur": "DV6C",
  "marque": "Citroën",
  "modele": "C3 Picasso 1.6 HDi 111",
  "annees": "2010-2014",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "DG-061-ZL – Peugeot 2008 1.6 e-HDi 92 – DV6D (9HP)",
  "immat": "DG-061-ZL",
  "vin": "",
  "carb": "D",
  "moteur": "DV6D",
  "marque": "Peugeot",
  "modele": "2008 1.6 e-HDi 92",
  "annees": "2013-2015",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "CJ-330-QZ – Peugeot 206 CC 1.6 HDi 110 – DV6TED4 (9HZ)",
  "immat": "CJ-330-QZ",
  "vin": "",
  "carb": "D",
  "moteur": "DV6TED4",
  "marque": "Peugeot",
  "modele": "206 CC 1.6 HDi 110",
  "annees": "2005-2007",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "ED-554-CK – Citroën C3 II 1.0 VTi 68 – ZMZ (EB0)",
  "immat": "ED-554-CK",
  "vin": "",
  "carb": "E",
  "moteur": "EB0",
  "marque": "Citroën",
  "modele": "C3 II 1.0 VTi 68",
  "annees": "2012-2016",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "AJ-099-DG – Citroën C3 I 1.6 – NFU (TU5JP4)",
  "immat": "AJ-099-DG",
  "vin": "",
  "carb": "E",
  "moteur": "TU5JP4",
  "marque": "Citroën",
  "modele": "C3 I 1.6",
  "annees": "2002-2010",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "FM-868-KK – Peugeot 308 II 1.5 BlueHDi – DV5RC (YHZ)",
  "immat": "FM-868-KK",
  "vin": "",
  "carb": "D",
  "moteur": "DV5RC",
  "marque": "Peugeot",
  "modele": "308 II 1.5 BlueHDi",
  "annees": "2017-2021",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "GG-993-NX – Renault Arkana 1.6 E-Tech Hybrid – H4M 632",
  "immat": "GG-993-NX",
  "vin": "",
  "carb": "E",
  "moteur": "H4M",
  "marque": "Renault",
  "modele": "Arkana 1.6 E-Tech Hybrid",
  "annees": "2021-2026",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "GP-030-NH – Peugeot 5008 II 1.2 PureTech – EB2ADTS (HNS)/EB2DTS (HNY)",
  "immat": "GP-030-NH",
  "vin": "",
  "carb": "E",
  "moteur": "EB2ADTS",
  "marque": "Peugeot",
  "modele": "5008 II 1.2 PureTech",
  "annees": "2018-2024",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "DV-402-VJ – Smart Fortwo 1.0 – 281.920 (H4D)",
  "immat": "DV-402-VJ",
  "vin": "",
  "carb": "E",
  "moteur": "281.920",
  "marque": "Smart",
  "modele": "Fortwo 1.0",
  "annees": "2015-2019",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "EJ-358-MK – Peugeot 208 1.6 HDi – DV6ETEDM (9HK)",
  "immat": "EJ-358-MK",
  "vin": "",
  "carb": "D",
  "moteur": "DV6ETEDM",
  "marque": "Peugeot",
  "modele": "208 1.6 HDi",
  "annees": "2013-2015",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "AR-165-GA – Alfa Romeo MiTo 1.6 JTDM 16V – 955A3.000",
  "immat": "AR-165-GA",
  "vin": "",
  "carb": "D",
  "moteur": "955A3.000",
  "marque": "Alfa Romeo",
  "modele": "MiTo 1.6 JTDM 16V",
  "annees": "2008-2016",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "FX-591-VE – Renault Clio I 1.2 – E7F 700/750",
  "immat": "FX-591-VE",
  "vin": "",
  "carb": "E",
  "moteur": "E7F",
  "marque": "Renault",
  "modele": "Clio I 1.2",
  "annees": "1990-1996",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "FZ-305-AW – Mercedes-Benz Classe C 220 CDI – 646.963",
  "immat": "FZ-305-AW",
  "vin": "",
  "carb": "D",
  "moteur": "646.963",
  "marque": "Mercedes-Benz",
  "modele": "Classe C 220 CDI",
  "annees": "2004-2008",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "BC-209-WQ – Peugeot 106 1.0 – TU9MZ (CDY)",
  "immat": "BC-209-WQ",
  "vin": "",
  "carb": "E",
  "moteur": "TU9MZ",
  "marque": "Peugeot",
  "modele": "106 1.0",
  "annees": "1993-1996",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "CL-318-RK – Citroën Saxo 1.6 – NFZ (TU5JP)",
  "immat": "CL-318-RK",
  "vin": "",
  "carb": "E",
  "moteur": "TU5JP",
  "marque": "Citroën",
  "modele": "Saxo 1.6",
  "annees": "1996-2000",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "BP-206-FX – Peugeot 206 1.4 HDi – DV4TD (8HX/8HZ)",
  "immat": "BP-206-FX",
  "vin": "",
  "carb": "D",
  "moteur": "DV4TD",
  "marque": "Peugeot",
  "modele": "206 1.4 HDi",
  "annees": "2001-2009",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "BQ-777-HS – Peugeot 5008 2.0 BlueHDi – DW10FD (AHX)/DW10CTED4 (RHE)",
  "immat": "BQ-777-HS",
  "vin": "",
  "carb": "D",
  "moteur": "DW10FD",
  "marque": "Peugeot",
  "modele": "5008 2.0 BlueHDi",
  "annees": "2014-2017",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "HD-469-CH – Opel Corsa F 1.2 Turbo – EB2ADTD (HNK)",
  "immat": "HD-469-CH",
  "vin": "",
  "carb": "E",
  "moteur": "EB2ADTD",
  "marque": "Opel",
  "modele": "Corsa F 1.2 Turbo",
  "annees": "2019-2023",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "FT-349-LP – Renault Mégane IV 1.5 Blue dCi 115 – K9K 872/876/877",
  "immat": "FT-349-LP",
  "vin": "",
  "carb": "D",
  "moteur": "K9K",
  "marque": "Renault",
  "modele": "Mégane IV 1.5 Blue dCi 115",
  "annees": "2018-2024",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "GT-728-LB – Cupra Formentor 1.5 TSI 150 – DPCA",
  "immat": "GT-728-LB",
  "vin": "",
  "carb": "E",
  "moteur": "DPCA",
  "marque": "Cupra",
  "modele": "Formentor 1.5 TSI 150",
  "annees": "2021-2024",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "BM-220-RR – Nissan Qashqai 2.0 dCi – M9R",
  "immat": "BM-220-RR",
  "vin": "",
  "carb": "D",
  "moteur": "M9R",
  "marque": "Nissan",
  "modele": "Qashqai 2.0 dCi",
  "annees": "2007-2014",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "BA-107-GF – Citroën C5 II 2.0 HDi 136 – RHR (DW10BTED4)",
  "immat": "BA-107-GF",
  "vin": "",
  "carb": "D",
  "moteur": "DW10BTED4",
  "marque": "Citroën",
  "modele": "C5 II 2.0 HDi 136",
  "annees": "2004-2008",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "FN-045-RR – Mercedes-Benz GLA 200 CDI – 651.930",
  "immat": "FN-045-RR",
  "vin": "",
  "carb": "D",
  "moteur": "651.930",
  "marque": "Mercedes-Benz",
  "modele": "GLA 200 CDI",
  "annees": "2014-2019",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "FR-432-WX – Citroën Berlingo I 1.9 D – DJY (XUD9)",
  "immat": "FR-432-WX",
  "vin": "",
  "carb": "D",
  "moteur": "XUD9",
  "marque": "Citroën",
  "modele": "Berlingo I 1.9 D",
  "annees": "1996-1999",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "HD-719-QG – Citroën Berlingo I 1.8 D – A9A (XUD7)",
  "immat": "HD-719-QG",
  "vin": "",
  "carb": "D",
  "moteur": "XUD7",
  "marque": "Citroën",
  "modele": "Berlingo I 1.8 D",
  "annees": "1996-1999",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "DS-942-PS – Peugeot 308 II 2.0 BlueHDi – DW10FD (AHX)",
  "immat": "DS-942-PS",
  "vin": "",
  "carb": "D",
  "moteur": "DW10FD",
  "marque": "Peugeot",
  "modele": "308 II 2.0 BlueHDi",
  "annees": "2018-2020",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "HF-817-BD – Dacia Duster 1.0 ECO-G 100 (GPL) – H4D 480",
  "immat": "HF-817-BD",
  "vin": "",
  "carb": "E",
  "moteur": "H4D",
  "marque": "Dacia",
  "modele": "Duster 1.0 ECO-G 100 (GPL)",
  "annees": "2023-2026",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "GW-046-SM – Opel Mokka B 1.2 Turbo – EB2ADTS (HNS)",
  "immat": "GW-046-SM",
  "vin": "",
  "carb": "E",
  "moteur": "EB2ADTS",
  "marque": "Opel",
  "modele": "Mokka B 1.2 Turbo",
  "annees": "2020-2026",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "HD-625-RP – Renault Trafic III 2.0 dCi – M9R 717",
  "immat": "HD-625-RP",
  "vin": "",
  "carb": "D",
  "moteur": "M9R",
  "marque": "Renault",
  "modele": "Trafic III 2.0 dCi",
  "annees": "2021-2026",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "DG-444-DL – Peugeot 308 1.6 HDi 92 – DV6D (9HP)",
  "immat": "DG-444-DL",
  "vin": "",
  "carb": "D",
  "moteur": "DV6D",
  "marque": "Peugeot",
  "modele": "308 1.6 HDi 92",
  "annees": "2013-2015",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "EN-482-QF – Renault Clio II 1.2 – D7F 720/726/746/764/766",
  "immat": "EN-482-QF",
  "vin": "",
  "carb": "E",
  "moteur": "D7F",
  "marque": "Renault",
  "modele": "Clio II 1.2",
  "annees": "1998-2011",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "AV-102-DM – Fiat Doblo Cargo 1.4 16V – 843A1.000",
  "immat": "AV-102-DM",
  "vin": "",
  "carb": "E",
  "moteur": "843A1.000",
  "marque": "Fiat",
  "modele": "Doblo Cargo 1.4 16V",
  "annees": "2010-2019",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "ET-990-HY – Seat Leon 1.6 TDI CR – DDYA/DGTE",
  "immat": "ET-990-HY",
  "vin": "",
  "carb": "D",
  "moteur": "DDYA",
  "marque": "Seat",
  "modele": "Leon 1.6 TDI CR",
  "annees": "2016-2018",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "AE-199-YD – Peugeot 207 1.6 HDi – DV6ATED4 (9HX)/DV6TED4 (9HV)",
  "immat": "AE-199-YD",
  "vin": "",
  "carb": "D",
  "moteur": "DV6ATED4",
  "marque": "Peugeot",
  "modele": "207 1.6 HDi",
  "annees": "2006-2010",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "FM-778-GD – Mercedes-Benz Vito 116 BlueTEC 4Matic – 651.950",
  "immat": "FM-778-GD",
  "vin": "",
  "carb": "D",
  "moteur": "651.950",
  "marque": "Mercedes-Benz",
  "modele": "Vito 116 BlueTEC 4Matic",
  "annees": "2015-2016",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "GE-376-LK – Peugeot 3008 II 1.5 BlueHDi – DV5RC (YHZ)",
  "immat": "GE-376-LK",
  "vin": "",
  "carb": "D",
  "moteur": "DV5RC",
  "marque": "Peugeot",
  "modele": "3008 II 1.5 BlueHDi",
  "annees": "2018-2023",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "HE-559-DP – Hyundai i30 1.6 CRDi – D4FB (U2)",
  "immat": "HE-559-DP",
  "vin": "",
  "carb": "D",
  "moteur": "D4FB",
  "marque": "Hyundai",
  "modele": "i30 1.6 CRDi",
  "annees": "2012-2015",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "EW-041-XF – Peugeot Boxer III 2.0 BlueHDi – DW10FUD (AHN)",
  "immat": "EW-041-XF",
  "vin": "",
  "carb": "D",
  "moteur": "DW10FUD",
  "marque": "Peugeot",
  "modele": "Boxer III 2.0 BlueHDi",
  "annees": "2015-2019",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "DD-424-YR – Peugeot 206 2.0 HDi – DW10TD (RHY)",
  "immat": "DD-424-YR",
  "vin": "",
  "carb": "D",
  "moteur": "DW10TD",
  "marque": "Peugeot",
  "modele": "206 2.0 HDi",
  "annees": "1999-2006",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "HE-684-XR – Peugeot 3008 III 1.2 Hybrid 145 – EB2LTDH2 (HPY)",
  "immat": "HE-684-XR",
  "vin": "",
  "carb": "E",
  "moteur": "EB2LTDH2",
  "marque": "Peugeot",
  "modele": "3008 III 1.2 Hybrid 145",
  "annees": "2025-2026",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "HF-952-TY – MINI Aceman SE (électrique) – HC0002N0",
  "immat": "HF-952-TY",
  "vin": "",
  "carb": "",
  "moteur": "HC0002N0",
  "marque": "MINI",
  "modele": "Aceman SE (électrique)",
  "annees": "2024-2026",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "BC-468-FE – Renault Scénic III 1.5 dCi – K9K 830",
  "immat": "BC-468-FE",
  "vin": "",
  "carb": "D",
  "moteur": "K9K",
  "marque": "Renault",
  "modele": "Scénic III 1.5 dCi",
  "annees": "2009-2011",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "HH-010-KR – Audi Q5 50 TFSI e (hybride rechargeable) – DRYA",
  "immat": "HH-010-KR",
  "vin": "",
  "carb": "E",
  "moteur": "DRYA",
  "marque": "Audi",
  "modele": "Q5 50 TFSI e (hybride rechargeable)",
  "annees": "2020-2025",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "BZ-628-YR – Peugeot 5008 1.6 e-HDi – DV6C (9HR)",
  "immat": "BZ-628-YR",
  "vin": "",
  "carb": "D",
  "moteur": "DV6C",
  "marque": "Peugeot",
  "modele": "5008 1.6 e-HDi",
  "annees": "2011-2013",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "BD-556-XF – Citroën C2 1.6 – NFU (TU5JP4)",
  "immat": "BD-556-XF",
  "vin": "",
  "carb": "E",
  "moteur": "TU5JP4",
  "marque": "Citroën",
  "modele": "C2 1.6",
  "annees": "2003-2010",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "AG-077-RK – Peugeot 308 1.6 HDi 110 – DV6TED4 (9HZ)",
  "immat": "AG-077-RK",
  "vin": "",
  "carb": "D",
  "moteur": "DV6TED4",
  "marque": "Peugeot",
  "modele": "308 1.6 HDi 110",
  "annees": "2007-2010",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "AE-903-YT – Peugeot 407 2.0 HDi – DW10BTED4 (RHR)",
  "immat": "AE-903-YT",
  "vin": "",
  "carb": "D",
  "moteur": "DW10BTED4",
  "marque": "Peugeot",
  "modele": "407 2.0 HDi",
  "annees": "2004-2010",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 },
 {
  "label": "GH-776-DT – Renault Mégane Scénic 1.4 16V – K4J 750/714",
  "immat": "GH-776-DT",
  "vin": "",
  "carb": "E",
  "moteur": "K4J",
  "marque": "Renault",
  "modele": "Mégane Scénic 1.4 16V",
  "annees": "1999-2000",
  "source": "Autodata (recherche par immatriculation)",
  "multi": true
 },
 {
  "label": "GJ-128-GC – Renault Scénic II 1.9 dCi – F9Q 812",
  "immat": "GJ-128-GC",
  "vin": "",
  "carb": "D",
  "moteur": "F9Q",
  "marque": "Renault",
  "modele": "Scénic II 1.9 dCi",
  "annees": "2003-2007",
  "source": "Autodata (recherche par immatriculation)",
  "multi": false
 }
];


/* Valeurs constructeur par TYPE MOTEUR (s'appliquent à tous les véhicules de ce moteur) */
window.VALEURS_MOTEUR = {};
(function(){
  const S = "ServiceBox – Valeurs de contrôle et de réglage : moteur DV6A - DV6AU - DV6B - DV6BU - DV6TED4 (B1BB017XP0)";
  const v = {
    f_g_bp: { valeur:"Dépression du circuit basse pression (manomètre 1604-A ou 4073-T.A), au ralenti ou sous démarreur moins de 15 s : normale entre 100 et 300 mbar (7,5 à 22,5 cmHg) ; moins de 100 mbar = prise d'air ; plus de 300 mbar = restriction (filtre à carburant colmaté…).", source:S, maj:"2026-12-06" },
    f_g_injection: { valeur:"Compression (cylindres 1 à 4 dans l'ordre) : écart entre 2 cylindres 5 bar maximum. Pression de suralimentation : 0,2 ± 0,1 bar à 2 500 tr/min ; 0,7 ± 0,1 bar à 4 000 tr/min. Pompe à vide : 0,9 ± 0,1 bar au ralenti. Pression d'huile moteur chaud (110 °C) : mini 1,3 bar à 1 000 tr/min, 3,5 bar à 4 000 tr/min.", source:S, maj:"2026-12-06" },
    f_g_hp: { valeur:"Codes défauts constructeur (calculateur Bosch EDC16C34) : P0087 / P1113 pression rail trop basse ; P0088 / P1166 trop haute ; P0093 régulateur de débit ; P0001 / P0003 / P0004 signal du régulateur de débit ; P0192 / P0193 capteur de pression rail ; P1586 / P1587 alimentation du capteur de pression rail.", source:"ServiceBox – D6AY012LP0", maj:"2026-12-06" },
    f_g_prech: { valeur:"Codes défauts constructeur (calculateur Bosch EDC16C34) : P1349 / P1350 commande du relais de préchauffage ; P1351 relais alimenté mais bougies non alimentées ; P1352 relais non alimenté mais bougies alimentées.", source:"ServiceBox – D6AY012LP0", maj:"2026-12-06" }
  };
  window.VALEURS_MOTEUR["DV6TED4"] = v; window.VALEURS_MOTEUR["DV6ATED4"] = v;
})();

window.VALEURS_DEFAUT = {
  "DZ-134-EL – Toyota Yaris (II) 1.0 VVT-i – 1KR-FE": {
    "res_injecteur_ess": {"min": 11.6, "max": 12.4, "valeur": "Résistance de l'injecteur : 11,6 à 12,4 Ω. Commande broche B43 du calculateur : impulsions de 3 ms au ralenti.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 12)", "maj": "2026-12-06"}
  },
  "EL-875-ML – Citroën Xsara 1.8 – LFX (XU7JB)": {
    "pression_ess": {"min": 2.8, "max": 3.2, "valeur": "Régulateur WEBER RPM 40 en bout de rampe : pression de régulation 3 bar. Pompe immergée 12 V, débit 115 à 120 l/h.", "source": "ServiceBox Xsara – Caractéristiques : système d'injection multipoint Magneti-Marelli 1AP20 (B1HB29P0)", "maj": "2026-12-06"},
    "res_injecteur_ess": {"min": 13.5, "max": 15.5, "valeur": "Injecteurs WEBER IWP 149 (Picojet), connecteur 2 voies noir : résistance 14,5 Ω. Attention : Autodata (repris dans Pannes atelier, panne n° 9) indique 16 Ω ; la valeur constructeur est 14,5 Ω.", "source": "ServiceBox Xsara – Caractéristiques : système d'injection multipoint Magneti-Marelli 1AP20, moteur LFX (B1HB29P0)", "maj": "2026-12-06"},
    "u_alim_injecteur": {"min": 11, "valeur": "Broche 1 (fil 1211) et masse, moteur lancé : 11 à 14 V.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 9)", "maj": "2026-12-06"},
    "u_alim_bobine": {"min": 11, "valeur": "Bobine, fil 1226 et masse, moteur lancé : 11 à 14 V. Résistance primaire (fils 113 et 1226) : 0,8 Ω.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 10)", "maj": "2026-12-06"}
  },
  "EG-983-HQ – Renault Clio IV 0.9 TCe 90 – H4Bt 400": {
    "f_e_allumage": {"valeur": "Méthode Renault (pas de valeur de résistance des bobines dans la doc) : contrôler les connecteurs des bobines 1309, 1310, 1311 ; avec l'outil de diagnostic, RZ003 (autorise 20 s de démarreur) et VP036 (coupe les injecteurs), puis contrôler l'étincelle de chaque ensemble bobine + bougie sur une masse châssis sous démarreur. Pas d'étincelle : essayer une bougie neuve ; toujours rien = remplacer la bobine.", "source": "Dialogys (VIN VF15R220A56239978) – MD ensemble de bobines d'allumage : contrôle fonctionnel global (G000_010_335_O, 108)", "maj": "2026-12-06"},
    "u_alim_injecteur": {"min": 10, "valeur": "Connecteur de l'injecteur débranché : tension d'alimentation entre 3FB et une masse châssis : 10 V < U < 12 V.", "source": "Dialogys (VIN VF15R220A56239978) – MD injecteurs : valeurs de référence (G000_010_032_O, 102)", "maj": "2026-12-06"},
    "res_injecteur_ess": {"min": 10.5, "max": 13.7, "valeur": "Connecteur de l'injecteur débranché, température ambiante 20 °C : résistance interne entre 3FB et 3CR (injecteur 1), 3CS (2), 3CT (3) : 10,5 Ω < R < 13,7 Ω. Autodata donne la même valeur.", "source": "Dialogys (VIN VF15R220A56239978) – MD injecteurs : valeurs de référence (G000_010_032_O, 102)", "maj": "2026-12-06"}
  },
  "2455 XR 49 – Renault Clio II 1.4 – E7J 780": {
    "res_injecteur_ess": {"min": 13.5, "max": 15.5, "valeur": "Injecteur, broches 1 et 2 (fils el et ws) : 13,5 à 15,5 Ω.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 9)", "maj": "2026-12-06"},
    "u_alim_injecteur": {"min": 11, "valeur": "Broche 1 (fil el) et masse, contact mis : 11 à 14 V.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 9)", "maj": "2026-12-06"},
    "u_alim_bobine": {"min": 11, "valeur": "Bobine, broche 2 (fil ge) et masse, contact mis : 11 à 14 V. Résistance primaire entre 1 et 2 : 0,5 Ω.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 10)", "maj": "2026-12-06"}
  },
  "AR-915-ZD – Peugeot 308 (I) 1.6 VTi – EP6 (5FW)": {
    "res_injecteur_ess": {"valeur": "Injecteur, broches 1 et 2 (fils 1150A et 1321) : 12 Ω.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 7)", "maj": "2026-12-06"},
    "u_alim_injecteur": {"min": 11, "valeur": "Broche 1 (fil 1150A) et masse, moteur lancé : 11 à 14 V.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 7)", "maj": "2026-12-06"},
    "u_alim_bobine": {"min": 11, "valeur": "Bobine, broche 3 (fil 1131A) et masse, moteur lancé : 11 à 14 V. Masse : broche 2 (fil M1131) et masse = 0 Ω.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 8)", "maj": "2026-12-06"}
  },
  "DZ-638-XJ – Citroën C3 (I) 1.4 – KFV (TU3JP)": {
    "pression_ess": {"min": 3.3, "max": 3.7, "valeur": "Régulateur de pression intégré à l'ensemble pompe-jauge : 3,5 bar. Pompe électrique immergée 12 V.", "source": "ServiceBox C3 – Caractéristiques : système d'injection multipoint (B1HB6BP0)", "maj": "2026-12-06"},
    "res_injecteur_ess": {"min": 13.5, "max": 15.5, "valeur": "Injecteur SAGEM (TU3JP), connecteur 2 voies noir : résistance 14,5 Ω (broches 1 et 2, fils 1211 et 1321). Autodata donne la même valeur.", "source": "ServiceBox C3 – Caractéristiques : système d'injection multipoint (B1HB6BP0)", "maj": "2026-12-06"},
    "u_alim_injecteur": {"min": 11, "valeur": "Broche 1 (fil 1211) et masse, moteur lancé : 11 à 14 V.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 8)", "maj": "2026-12-06"},
    "u_alim_bobine": {"min": 11, "valeur": "Bobine, broche 4 (fil 1150) et masse, moteur lancé : 11 à 14 V. Résistance primaire entre 1 et 4 (fils 1151 et 1150) : 3 à 4 Ω.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 9)", "maj": "2026-12-06"}
  },
  "sans immat. – Nissan Qashqai (J12) 1.3 DIG-T mild hybrid 12 V – HR13DDT": {
    "res_injecteur_ess": {"min": 1.2, "max": 1.5, "valeur": "Injection directe : injecteur, broches 1 et 2, à 20 °C : 1,2 à 1,5 Ω.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 10)", "maj": "2026-12-06"},
    "chute_masse_bobine": {"valeur": "Bobine : broche 1 (fil rt) et masse, contact mis = 11 à 14 V ; broche 4 (fil sw) et masse = 0 Ω.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 11)", "maj": "2026-12-06"},
    "u_alim_bobine": {
      min: 11,
      "valeur": "Fusible F124 20 A (boîtier compartiment moteur 2) : alimente la pompe à carburant et les bobines d'allumage. Contact mis : + 12 V en sortie d'emplacement. Fusible coupé : le moteur ne démarre pas (relevé formateur).",
      "source": "Autodata + relevé formateur (repris de l'application Pannes atelier, panne n° 1 du Qashqai)",
      "maj": "2026-12-06"
    }
  },
  "EY-894-DP – Renault Mégane IV 1.3 TCe 140 – H5H 450": {
    "u_alim_bobine": {"min": 11, "valeur": "Bobine, broche 1 (fil rs) et masse, contact mis : 11 à 14 V. Masse : broche 2 (fil sw) et masse = 0 Ω.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 12)", "maj": "2026-12-06"},
    bat_repos: {
      min: 12.55,
      valeur: "Supérieure à 12,55 V (paramètre PR120 « tension batterie 12 V à vide » au diag)",
      source: "Dialogys – MD batterie 12V, contrôle fonctionnel global (E000_010_001_O)", maj: "2026-12-06" },
    tension_charge: {
      min: 13.5,
      max: 14.5,
      valeur: "13,5 à 14,5 V, après avoir forcé la consigne alternateur à 14 V au diag (commande SC090, contrôle PR1317)",
      source: "Dialogys – MD alternateur, contrôle fonctionnel global (E000_010_002_O)", maj: "2026-12-06" },
    pression_ess: {
      noEval: true,
      valeur: "4,5 bar constante, moteur tournant (manomètre Mot.1311-01 + raccords Mot.1987 sur l'arrivée de la rampe)",
      source: "Dialogys – MR « Pression de carburant : contrôle » (RPR-000122264)", maj: "2026-12-06" },
    res_injecteur_ess: {
      valeur: "1,23 à 1,5 Ω entre les fils 3L (+ injecteur) et 3CR (commande −) – injecteur basse impédance",
      source: "Dialogys – MD injecteurs, méthode de diagnostic (G000_010_032_O)", maj: "2026-12-06" },
    f_n_capteur_regime: {
      valeur: "Capteur PMH (organe 149) à effet Hall alimenté en 5 V : fil 3BGA = + 5 V, fil 3BG = signal, fil 3BL = signal −. Cible du volant moteur : 58 dents (contrôler qu'aucune n'est cassée et que la cible n'a pas de jeu).",
      source: "Dialogys – MD capteur de point mort haut (G000_010_062_O)", maj: "2026-12-06" }
  },
  "6228 ZW 49 – Renault Modus 1.4 16V – K4J 770": {
    "res_injecteur_ess": {"min": 14, "max": 15, "valeur": "Injecteur, broches 1 et 2 (fils br et ws) : 14 à 15 Ω.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 11)", "maj": "2026-12-06"},
    "u_alim_injecteur": {"min": 11, "valeur": "Broche 1 (fil br) et masse, contact mis : 11 à 14 V.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 11)", "maj": "2026-12-06"},
    "u_alim_bobine": {"min": 11, "valeur": "Bobine, broche 1 (fil br) et masse, contact mis : 11 à 14 V. Résistance primaire entre 1 et 2 : 0,8 Ω.", "source": "Autodata (repris de l'application Pannes atelier, panne n° 12)", "maj": "2026-12-06"},
    f_a_fuite: {
      valeur: "Charge en fluide : 510 ± 35 g. Compresseur Sanden SD6V12, huile Sanden SP 10 : 135 ± 10 cm³. Après éclatement d'un tuyau ou fuite rapide : ajouter 100 cm³ d'huile.",
      source: "Dialogys – MR « ensemble refroidissement de l'habitacle : pièces et ingrédients » (RDE-000261544)", maj: "2026-12-06" },
    f_a_manque: {
      valeur: "Charge en fluide : 510 ± 35 g (peser la quantité récupérée à la station). Huile Sanden SP 10 : 135 ± 10 cm³.",
      source: "Dialogys – MR « ensemble refroidissement de l'habitacle : pièces et ingrédients » (RDE-000261544)", maj: "2026-12-06" },
    f_a_habitacle: {
      valeur: "Test d'efficacité Renault (thermomètre 2 sondes, véhicule à l'ombre, ≥ 15 °C, clim au plus froid, pulseur au maxi, 10 min moteur tournant) : température à la grille d'auvent moins la plus chaude des 2 aérateurs ≥ 5 °C, et écart entre aérateurs gauche et droit ≤ 2 °C. Si une condition n'est pas remplie : le conditionnement d'air ne fonctionne pas correctement.",
      source: "Dialogys – MR « ensemble refroidissement de l'habitacle : contrôle » (RPR-001887612)", maj: "2026-12-06" }
  },
  "sans immat. – Peugeot 508 SW (R8) 1.6 PureTech 225 – EP6FADTX (5GG)": {
    "bat_repos": {
      min: 12.4,
          "valeur": "Véhicule au repos (aucune sollicitation depuis 1 h, ou : projecteurs allumés 2 min, éteints, ouvrants fermés sans verrouiller, attendre 10 min). Batterie normale ou EF : plus de 12,4 V = bonne ; 12 à 12,4 V = à recharger ; moins de 12 V = à remplacer. Batterie AGM : plus de 12,6 V = bonne ; 12 à 12,6 V = à recharger. Après recharge : plus de 12,8 V. Le constructeur préconise un testeur de batterie (le voltmètre ne mesure que l'état de charge).",
          "source": "ServiceBox – Préparation véhicule neuf : contrôle de la batterie de servitude – véhicules PEUGEOT (E3B70104P0)",
          "maj": "2026-12-06"
      },
    pression_ess: {
      min: 4.5,
      max: 5.5,
      valeur: "Pression carburant (basse pression) : 5 ± 0,5 bar – moteur EP injection directe (PureTech)",
      source: "ServiceBox – Valeurs de contrôle et de réglage : moteur EP injection directe (B1BB017QP0)", maj: "2026-12-06" },
    tension_charge: {
      noEval: true,
      valeur: "Alternateur piloté « Volt Control » : la tension varie normalement. Tension stabilisée 12,85 ± 0,25 V ; tension de charge (lestage, décélération) 14,55 ± 0,65 V ; délestage 12,3 V. Pour contrôler la charge : allumer les feux de croisement, la tension mini pilotée passe alors à 14,1 V. Une tension de 12,8 V en roulage stabilisé n'est PAS une panne.",
      source: "ServiceBox – Fonctionnement : gestion de l'alternateur piloté « Volt Control » (D4EA09R5P0)", maj: "2026-12-06" },
    chute_bplus: {
      max: 0.3,
      valeur: "Moins de 300 mV (0,3 V) entre la borne vissée de l'alternateur et la cosse + batterie, moteur tournant, feux de détresse et dégivrage de lunette arrière activés. Ne pas contrôler un câble de puissance à l'ohmmètre.",
      source: "ServiceBox – Généralités : décharge de la batterie de servitude (D6AA017PP0)", maj: "2026-12-06" },
    courant_fuite: {
      max: 25,
      valeur: "Seuil de défaut : 20 mA (batterie L2, 60 Ah) ou 25 mA (L2 EF 70 Ah / L2 EFR 60 Ah). Ampèremètre en série (calibre 10 A DC) branché avec une batterie annexe pour ne pas couper l'alimentation ; contact coupé, clé ou badge à plus de 4 m ; attendre 5 min (35 min si le courant reste élevé). Penser d'abord aux fusibles du frein de parking électrique et de l'ESP.",
      source: "ServiceBox – Généralités : décharge de la batterie de servitude (D6AA017PP0)", maj: "2026-12-06" },
    f_e_meca: {
      valeur: "Compression (moteur Euro 6) : mesurer dans l'ordre les cylindres 1, 2, 3, 4 ; l'écart entre 2 cylindres ne doit pas dépasser 3 bar. Pression d'huile moteur chaud (80 °C) : ralenti 1,7 ± 0,3 bar ; 2 000 tr/min 2 ± 0,3 bar ; 4 000 tr/min 3,5 ± 0,3 bar.",
      source: "ServiceBox – Valeurs de contrôle et de réglage : moteur EP injection directe (B1BB017QP0)", maj: "2026-12-06" }
  },
  "FJ-254-ZL – Peugeot 208 1.2 PureTech – EB2ADT (HNP)": {
    "res_injecteur_ess": {"min": 1, "max": 2, "valeur": "Injection directe : injecteur, broches 1 et 2 (fils 1211B et 1321B, 1212B et 1322B…) : 1 à 2 Ω. Pas de + 12 V permanent à l'injecteur (pilotage par le calculateur).", "source": "Autodata (repris de l'application Pannes atelier, panne n° 9)", "maj": "2026-12-06"},
    "u_alim_bobine": {"min": 11, "valeur": "Broche A2 du calculateur = + 12 V des bobines ; commande bobine 1 = broche A85 (ralenti : 5 V / 1 ms).", "source": "Repérage constructeur + valeurs Autodata (repris de l'application Pannes atelier, panne n° 34)", "maj": "2026-12-06"},
    "u_fusible_pompe": {
      min: 11,
      "valeur": "Fusible F20 30 A, boîtier compartiment moteur (gestion moteur, pompe à carburant). Contact mis : + 12 V sur les deux points de test du dessus ET en sortie d'emplacement. Attention au piège de l'atelier : fusible à patte coupée = 12 V sur les deux points de test mais 0 V en sortie.",
      "source": "Autodata (fusible F20, repris de l'application Pannes atelier, panne n° 1 de la 208 FJ-254-ZL)",
      "maj": "2026-12-06"
    },
    "bat_repos": {
      min: 12.4,
          "valeur": "Véhicule au repos (aucune sollicitation depuis 1 h, ou : projecteurs allumés 2 min, éteints, ouvrants fermés sans verrouiller, attendre 10 min). Batterie normale ou EF : plus de 12,4 V = bonne ; 12 à 12,4 V = à recharger ; moins de 12 V = à remplacer. Batterie AGM : plus de 12,6 V = bonne ; 12 à 12,6 V = à recharger. Après recharge : plus de 12,8 V. Le constructeur préconise un testeur de batterie (le voltmètre ne mesure que l'état de charge).",
          "source": "ServiceBox – Préparation véhicule neuf : contrôle de la batterie de servitude – véhicules PEUGEOT (E3B70104P0)",
          "maj": "2026-12-06"
      },
      "pression_ess": {
      min: 4.8,
      max: 5.2,
          "valeur": "Pression du circuit carburant : 5 ± 0,2 bar",
          "source": "ServiceBox – Valeurs de contrôle et de réglage : moteur EB injection directe (B1BB01CNP0)",
          "maj": "2026-12-06"
      },
      "tension_charge": {
      min: 13,
          "valeur": "Contrôle préliminaire constructeur : moteur tournant avec un consommateur électrique activé, la tension doit être supérieure à 13 V (alternateur piloté). Codes liés : P0562 16 tension trop basse, P0563 17 tension trop élevée, P13BE 01 régulation de tension, P065A 07 alternateur piloté.",
          "source": "ServiceBox – Aide au diagnostic : problème de démarrage EB2ADT (Continental VD56) (D6AY05NRP0)",
          "maj": "2026-12-06"
      },
      "f_e_meca": {
          "valeur": "Compression (3 cylindres, dans l'ordre 1, 2, 3) : nominale 12 ± 0,3 bar, minimale 9 ± 0,3 bar ; écart entre 2 cylindres 3 bar maximum. Taux de fuite maxi : 10 % (< 30 000 km), 12 % (30 000 à 100 000 km), 16 % (> 100 000 km).",
          "source": "ServiceBox – Valeurs de contrôle et de réglage : moteur EB injection directe (B1BB01CNP0)",
          "maj": "2026-12-06"
      },
      "f_relais_dem": {
          "valeur": "Codes défauts constructeur : P0615 11 / 12 / 13 / 71 = commande du relais du démarreur (court-circuit masse / court-circuit au + / circuit ouvert / actionneur bloqué). Le relais est piloté par le calculateur moteur via le boîtier de servitude moteur.",
          "source": "ServiceBox – Aide au diagnostic : problème de démarrage EB2ADT (Continental VD56) (D6AY05NRP0)",
          "maj": "2026-12-06"
      },
      "f_condition": {
          "valeur": "Codes défauts constructeur : P1A8D 11 / 13 et P1A8E 12 = ligne d'autorisation de (re)démarrage entre calculateur moteur et boîtier de servitude moteur ; B1805 62 = défaut du démarreur (BSI). Vérifier aussi le télécodage « type de démarrage » et « type de boîte de vitesses » (BSI et calculateur moteur).",
          "source": "ServiceBox – Aide au diagnostic : problème de démarrage EB2ADT (Continental VD56) (D6AY05NRP0)",
          "maj": "2026-12-06"
      },
      "f_antidem": {
          "valeur": "Au diag : l'état « antidémarrage codé (ADC) » et « réveil commandé à distance (RCD) » du calculateur moteur doit être « Déverrouillé ». Codes : B1808 87 (déverrouillage antidémarrage), P0513 62 (antidémarrage codé), B173D / B173E (identification / authentification de la clé), B1836 (antenne transpondeur).",
          "source": "ServiceBox – Aide au diagnostic : problème de démarrage EB2ADT (Continental VD56) (D6AY05NRP0)",
          "maj": "2026-12-06"
      },
      "f_n_antidem": {
          "valeur": "Au diag : l'état « antidémarrage codé (ADC) » du calculateur moteur doit être « Déverrouillé ». Codes : B1808 87, P0513 62, B173D 86, B173E 86 / 87.",
          "source": "ServiceBox – Aide au diagnostic : problème de démarrage EB2ADT (Continental VD56) (D6AY05NRP0)",
          "maj": "2026-12-06"
      },
      "f_n_alim_calc": {
          "valeur": "Contrôle préliminaire constructeur : communication entre l'outil de diagnostic et le calculateur moteur. Codes liés : P0215 01 commande du relais principal, P0685 13 / P0686 11 / P0687 12 commande du relais de puissance, B1623 11 / 12 relais + après contact (BSI).",
          "source": "ServiceBox – Aide au diagnostic : problème de démarrage EB2ADT (Continental VD56) (D6AY05NRP0)",
          "maj": "2026-12-06"
      },
      "f_n_capteur_regime": {
          "valeur": "Codes défauts constructeur du capteur de position vilebrequin : P0335 31 / P0336 31 / P0339 31 signal absent ; P0315 62, P0336 64, P0339 29 signal incohérent.",
          "source": "ServiceBox – Aide au diagnostic : problème de démarrage EB2ADT (Continental VD56) (D6AY05NRP0)",
          "maj": "2026-12-06"
      },
      "f_e_pompe": {
          "valeur": "Codes défauts constructeur de la pompe basse pression carburant : P064A 01 défaut électrique ; P062A 38 / 71 / 94 ; P2635 94.",
          "source": "ServiceBox – Aide au diagnostic : problème de démarrage EB2ADT (Continental VD56) (D6AY05NRP0)",
          "maj": "2026-12-06"
      },
      "f_e_pression": {
          "valeur": "Pression du circuit carburant : 5 ± 0,2 bar. Code haute pression : P0087 21 pression trop basse ; P0191 28 capteur haute pression ; P2291 26 montée en pression lente au démarrage.",
          "source": "ServiceBox – Valeurs de contrôle et de réglage : moteur EB injection directe (B1BB01CNP0) / ServiceBox – Aide au diagnostic : problème de démarrage EB2ADT (Continental VD56) (D6AY05NRP0)",
          "maj": "2026-12-06"
      },
      "f_e_allumage": {
          "valeur": "Codes défauts constructeur : P0351 / P0352 / P0353 14 = commande bobine cylindre 1 / 2 / 3 (court-circuit masse ou circuit ouvert) ; P2301 / P2304 / P2307 12 = bobine en court-circuit au +.",
          "source": "ServiceBox – Aide au diagnostic : problème de démarrage EB2ADT (Continental VD56) (D6AY05NRP0)",
          "maj": "2026-12-06"
      },
      "f_e_injecteurs": {
          "valeur": "Codes défauts constructeur : P0201 / P0202 / P0203 14 (court-circuit masse ou circuit ouvert), P1259 / P1260 / P1261 13 (circuit ouvert), P0262 / P0265 / P0268 12 (court-circuit au +) – cylindres 1 / 2 / 3.",
          "source": "ServiceBox – Aide au diagnostic : problème de démarrage EB2ADT (Continental VD56) (D6AY05NRP0)",
          "maj": "2026-12-06"
      },
      "f_m_alim_capteur": {
          "valeur": "Le calculateur a 3 alimentations 5 V capteurs : codes P0658 01 (n° 1), P2670 01 (n° 2), P2685 01 (n° 3). Un capteur en court-circuit fait tomber toute son alimentation 5 V.",
          "source": "ServiceBox – Aide au diagnostic : problème de démarrage EB2ADT (Continental VD56) (D6AY05NRP0)",
          "maj": "2026-12-06"
      }
  },
  "BD-910-XW – Peugeot 207 1.4 HDi – DV4C (8HR)": {
      "bat_repos": {
      min: 12.4,
          "valeur": "Véhicule au repos (aucune sollicitation depuis 1 h, ou : projecteurs allumés 2 min, éteints, ouvrants fermés sans verrouiller, attendre 10 min). Batterie normale ou EF : plus de 12,4 V = bonne ; 12 à 12,4 V = à recharger ; moins de 12 V = à remplacer. Batterie AGM : plus de 12,6 V = bonne ; 12 à 12,6 V = à recharger. Après recharge : plus de 12,8 V. Le constructeur préconise un testeur de batterie (le voltmètre ne mesure que l'état de charge).",
          "source": "ServiceBox – Préparation véhicule neuf : contrôle de la batterie de servitude – véhicules PEUGEOT (E3B70104P0)",
          "maj": "2026-12-06"
      },
      "f_g_bp": {
          "valeur": "Dépression du circuit basse pression (manomètre 1604-A ou 4073-T.A), au ralenti ou sous démarreur moins de 15 s : normale entre 100 et 300 mbar (7,5 à 22,5 cmHg) ; moins de 100 mbar = prise d'air ; plus de 300 mbar = restriction (filtre à carburant colmaté…).",
          "source": "ServiceBox – Valeurs de contrôle et de réglage : moteur type DV4C - DV6D - DV6E - DV6U (B1BB017VP0, même moteur DV4C 8HR, consulté sur la C3 A51)",
          "maj": "2026-12-06"
      },
      "f_g_injection": {
          "valeur": "Compression (cylindres 1, 2, 3, 4 dans l'ordre) : écart entre 2 cylindres 5 bar maximum. Pression de suralimentation : 0,2 bar à 2 500 tr/min ; 0,6 bar à 4 000 tr/min. Pompe à vide : 0,9 ± 0,1 bar au ralenti. Pression d'huile moteur chaud (110 °C) : 1,3 bar mini à 1 000 tr/min, 3,5 bar mini à 4 000 tr/min.",
          "source": "ServiceBox – Valeurs de contrôle et de réglage : moteur type DV4C - DV6D - DV6E - DV6U (B1BB017VP0, même moteur DV4C 8HR, consulté sur la C3 A51)",
          "maj": "2026-12-06"
      }
  },
  "DD-938-KS – Citroën C3 (II) 1.4 HDi – DV4C (8HR)": {
    "u_alim_regul": {
      min: 11,
      "valeur": "Broche B29 du calculateur moteur = + 12 V contact mis (alimentation de la vanne de commande du débit de carburant) ; broche B2 = commande. Sur la boîte à pannes de l'atelier : liaison B29 (borne 29 du connecteur 53 voies marron d'après le relevé formateur).",
      "source": "Autodata (repris de l'application Pannes atelier, pannes n° 24 et 47 de la C3 II DD-938-KS) – brochage absent des méthodes ServiceBox consultées, à vérifier sur le schéma électrique",
      "maj": "2026-12-06"
    },
      "bat_repos": {
      min: 12.4,
          "valeur": "Véhicule au repos (aucune sollicitation depuis 1 h, ou : projecteurs allumés 2 min, éteints, ouvrants fermés sans verrouiller, attendre 10 min). Batterie normale ou EF : plus de 12,4 V = bonne ; 12 à 12,4 V = à recharger ; moins de 12 V = à remplacer. Batterie AGM : plus de 12,6 V = bonne ; 12 à 12,6 V = à recharger. Après recharge : plus de 12,8 V. Le constructeur préconise un testeur de batterie (le voltmètre ne mesure que l'état de charge).",
          "source": "ServiceBox – Préparation véhicule neuf : contrôle de la batterie de servitude – véhicules CITROËN (E3B70103P0)",
          "maj": "2026-12-06"
      },
      "f_g_bp": {
          "valeur": "Dépression du circuit basse pression (manomètre 1604-A ou 4073-T.A), au ralenti ou sous démarreur moins de 15 s : normale entre 100 et 300 mbar (7,5 à 22,5 cmHg) ; moins de 100 mbar = prise d'air ; plus de 300 mbar = restriction (filtre à carburant colmaté…).",
          "source": "ServiceBox C3 (A51) DV4C – Valeurs de contrôle et de réglage : moteur type DV4C - DV6D - DV6E - DV6U (B1BB017VP0) ; méthode : Contrôle circuit d'alimentation carburant basse pression (B1HD014MP0), manomètre branché entre le filtre et la pompe haute pression",
          "maj": "2026-12-06"
      },
      "depression_bp": {
          min: 100, max: 300,
          "valeur": "Manomètre 1604-A (ou 4073-T.A) branché en dérivation en sortie du filtre à carburant, avant la pompe haute pression, circuit amorcé à la pompe manuelle. Au ralenti, ou sous démarreur moins de 15 s si le moteur ne démarre pas : dépression normale entre 100 et 300 mbar (7,5 à 22,5 cmHg). Moins de 100 mbar = prise d'air ; plus de 300 mbar = bouchon (filtre à gazole colmaté).",
          "source": "ServiceBox C3 (A51) DV4C – Valeurs de contrôle et de réglage DV4C - DV6D - DV6E - DV6U (B1BB017VP0) + méthode B1HD014MP0",
          "maj": "2026-12-06"
      },
      "f_g_hp": {
          "valeur": "DV4C (8HR) = injection BOSCH. Contrôles préliminaires : batterie, codes défauts, pression de rail en mesures paramètres, au moins 15 litres dans le réservoir, qualité du gazole, circuit basse pression. Injecteurs : débit de retour de fuite (bidons 1613-F, raccords 1613-J / 1613-Q), démarreur 15 s si le moteur ne démarre pas : remplacer celui qui retourne plus que les autres. Pompe HP : capteur d'arbre à cames débranché, fausse rampe 1613-A + afficheur 1613-D, sous démarreur : plus de 300 bar = pompe correcte ; moins de 300 bar = contrôler le régulateur de pression par remplacement (s'il existe en pièce), sinon remplacer la pompe.",
          "source": "ServiceBox C3 (A51) DV4C – Contrôle : circuit haute pression carburant, système injection Bosch (B1HD2UP0)",
          "maj": "2026-12-06"
      },
      "res_regul": {
          "valeur": "ServiceBox ne donne pas de valeur de résistance pour le régulateur : la méthode constructeur le contrôle par remplacement par un régulateur neuf, puis nouveau contrôle de la pompe HP (plus de 300 bar = régulateur d'origine défectueux). La mesure de résistance reste un contrôle électrique d'atelier (comparer à la doc Autodata / Bosch).",
          "source": "ServiceBox C3 (A51) DV4C – Contrôle : circuit haute pression carburant (B1HD2UP0)",
          "maj": "2026-12-06"
      },
      "f_g_injection": {
          "valeur": "Compression (cylindres 1, 2, 3, 4 dans l'ordre) : écart entre 2 cylindres 5 bar maximum. Pression de suralimentation : 0,2 bar à 2 500 tr/min ; 0,6 bar à 4 000 tr/min. Pompe à vide : 0,9 ± 0,1 bar au ralenti. Pression d'huile moteur chaud (110 °C) : 1,3 bar mini à 1 000 tr/min, 3,5 bar mini à 4 000 tr/min.",
          "source": "ServiceBox C3 (A51) DV4C – Valeurs de contrôle et de réglage : moteur type DV4C - DV6D - DV6E - DV6U (B1BB017VP0)",
          "maj": "2026-12-06"
      },
      "f_a_habitacle": {
          "valeur": "Contrôle d'efficacité constructeur : véhicule à l'abri, moteur chaud au ralenti, clim tout froid en mode dégivrage pare-brise, pulseur maxi, air extérieur, aérateurs fermés. Après 3 min, relever la température en sortie de dégivrage, la haute et la basse pression, plus la température et l'hygrométrie de l'atelier, puis comparer à l'abaque constructeur (ou au menu Entretien de DiagBox).",
          "source": "ServiceBox – Entretien : efficacité circuit de climatisation (C5HD010QP0)",
          "maj": "2026-12-06"
      }
  }
};

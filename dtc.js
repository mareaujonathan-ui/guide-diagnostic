/* =====================================================================
   CODES DÉFAUTS
   1) DTC_GEN : codes génériques normalisés (SAE J2012 / ISO 15031-6),
      même signification pour toutes les marques. Libellés traduits.
   2) DTC_FTB : type de défaut (2 caractères après le code, ex. P0335 31),
      normalisé ISO 14229-1 / SAE J2012-DA, utilisé par PSA, Renault…
   3) DTC_VEH : codes constructeur relevés dans la documentation
      officielle, par véhicule (source indiquée).
   4) dtcRoute() : vers quel contrôle du guide envoyer selon le code.
   ===================================================================== */

window.DTC_GEN = {
  P0010:"Actionneur de déphasage d'arbre à cames A (admission) : circuit",
  P0011:"Calage de l'arbre à cames A (admission) : avance excessive ou performance",
  P0012:"Calage de l'arbre à cames A (admission) : retard excessif",
  P0013:"Actionneur de déphasage d'arbre à cames B (échappement) : circuit",
  P0014:"Calage de l'arbre à cames B (échappement) : avance excessive ou performance",
  P0015:"Calage de l'arbre à cames B (échappement) : retard excessif",
  P0016:"Corrélation position vilebrequin / arbre à cames (capteur A)",
  P0030:"Commande de chauffage de sonde lambda amont : circuit",
  P0036:"Commande de chauffage de sonde lambda aval : circuit",
  P0045:"Commande de régulation de suralimentation (turbo) : circuit",
  P0069:"Corrélation pression collecteur / pression atmosphérique",
  P0087:"Pression de rampe / circuit carburant trop basse",
  P0088:"Pression de rampe / circuit carburant trop haute",
  P0089:"Régulateur de pression carburant : performance",
  P0093:"Fuite importante du circuit carburant détectée",
  P0100:"Débitmètre d'air : circuit",
  P0101:"Débitmètre d'air : plage / performance",
  P0102:"Débitmètre d'air : signal bas",
  P0103:"Débitmètre d'air : signal haut",
  P0105:"Capteur de pression collecteur d'admission : circuit",
  P0106:"Capteur de pression collecteur d'admission : plage / performance",
  P0107:"Capteur de pression collecteur d'admission : signal bas",
  P0108:"Capteur de pression collecteur d'admission : signal haut",
  P0110:"Capteur de température d'air d'admission : circuit",
  P0111:"Capteur de température d'air d'admission : plage / performance",
  P0112:"Capteur de température d'air d'admission : signal bas",
  P0113:"Capteur de température d'air d'admission : signal haut",
  P0115:"Capteur de température de liquide de refroidissement : circuit",
  P0116:"Capteur de température de liquide de refroidissement : plage / performance",
  P0117:"Capteur de température de liquide de refroidissement : signal bas",
  P0118:"Capteur de température de liquide de refroidissement : signal haut",
  P0120:"Capteur de position papillon / pédale A : circuit",
  P0121:"Capteur de position papillon / pédale A : plage / performance",
  P0122:"Capteur de position papillon / pédale A : signal bas",
  P0123:"Capteur de position papillon / pédale A : signal haut",
  P0125:"Température de liquide insuffisante pour la régulation de richesse en boucle fermée",
  P0128:"Thermostat : température de liquide inférieure à la température de régulation",
  P0130:"Sonde lambda amont (rangée 1, sonde 1) : circuit",
  P0131:"Sonde lambda amont : tension basse",
  P0132:"Sonde lambda amont : tension haute",
  P0133:"Sonde lambda amont : réponse lente",
  P0134:"Sonde lambda amont : pas d'activité",
  P0135:"Chauffage de sonde lambda amont : circuit",
  P0136:"Sonde lambda aval (rangée 1, sonde 2) : circuit",
  P0137:"Sonde lambda aval : tension basse",
  P0138:"Sonde lambda aval : tension haute",
  P0139:"Sonde lambda aval : réponse lente",
  P0140:"Sonde lambda aval : pas d'activité",
  P0141:"Chauffage de sonde lambda aval : circuit",
  P0170:"Correction de richesse (rangée 1)",
  P0171:"Mélange trop pauvre (rangée 1)",
  P0172:"Mélange trop riche (rangée 1)",
  P0180:"Capteur de température de carburant : circuit",
  P0190:"Capteur de pression de rampe carburant : circuit",
  P0191:"Capteur de pression de rampe carburant : plage / performance",
  P0192:"Capteur de pression de rampe carburant : signal bas",
  P0193:"Capteur de pression de rampe carburant : signal haut",
  P0200:"Circuit des injecteurs",
  P0201:"Injecteur cylindre 1 : circuit", P0202:"Injecteur cylindre 2 : circuit",
  P0203:"Injecteur cylindre 3 : circuit", P0204:"Injecteur cylindre 4 : circuit",
  P0205:"Injecteur cylindre 5 : circuit", P0206:"Injecteur cylindre 6 : circuit",
  P0217:"Surchauffe moteur",
  P0219:"Survitesse moteur",
  P0220:"Capteur de position papillon / pédale B : circuit",
  P0230:"Pompe à carburant : circuit primaire (relais)",
  P0234:"Suralimentation excessive",
  P0235:"Capteur de pression de suralimentation : circuit",
  P0236:"Capteur de pression de suralimentation : plage / performance",
  P0237:"Capteur de pression de suralimentation : signal bas",
  P0238:"Capteur de pression de suralimentation : signal haut",
  P0261:"Injecteur cylindre 1 : circuit bas", P0262:"Injecteur cylindre 1 : circuit haut",
  P0264:"Injecteur cylindre 2 : circuit bas", P0265:"Injecteur cylindre 2 : circuit haut",
  P0267:"Injecteur cylindre 3 : circuit bas", P0268:"Injecteur cylindre 3 : circuit haut",
  P0270:"Injecteur cylindre 4 : circuit bas", P0271:"Injecteur cylindre 4 : circuit haut",
  P0299:"Suralimentation insuffisante",
  P0300:"Ratés de combustion aléatoires ou sur plusieurs cylindres",
  P0301:"Ratés de combustion cylindre 1", P0302:"Ratés de combustion cylindre 2",
  P0303:"Ratés de combustion cylindre 3", P0304:"Ratés de combustion cylindre 4",
  P0305:"Ratés de combustion cylindre 5", P0306:"Ratés de combustion cylindre 6",
  P0315:"Variation de la cible vilebrequin non apprise",
  P0325:"Capteur de cliquetis 1 : circuit", P0326:"Capteur de cliquetis 1 : plage / performance",
  P0327:"Capteur de cliquetis 1 : signal bas", P0328:"Capteur de cliquetis 1 : signal haut",
  P0335:"Capteur de position vilebrequin : circuit",
  P0336:"Capteur de position vilebrequin : plage / performance",
  P0337:"Capteur de position vilebrequin : signal bas",
  P0338:"Capteur de position vilebrequin : signal haut",
  P0339:"Capteur de position vilebrequin : intermittent",
  P0340:"Capteur de position d'arbre à cames A : circuit",
  P0341:"Capteur de position d'arbre à cames A : plage / performance",
  P0342:"Capteur de position d'arbre à cames A : signal bas",
  P0343:"Capteur de position d'arbre à cames A : signal haut",
  P0344:"Capteur de position d'arbre à cames A : intermittent",
  P0351:"Bobine d'allumage A (cylindre 1) : circuit primaire / secondaire",
  P0352:"Bobine d'allumage B (cylindre 2) : circuit primaire / secondaire",
  P0353:"Bobine d'allumage C (cylindre 3) : circuit primaire / secondaire",
  P0354:"Bobine d'allumage D (cylindre 4) : circuit primaire / secondaire",
  P0365:"Capteur de position d'arbre à cames B : circuit",
  P0366:"Capteur de position d'arbre à cames B : plage / performance",
  P0380:"Bougies de préchauffage : circuit A",
  P0381:"Témoin de préchauffage : circuit",
  P0382:"Bougies de préchauffage : circuit B",
  P0400:"Recirculation des gaz d'échappement (EGR) : débit",
  P0401:"EGR : débit insuffisant", P0402:"EGR : débit excessif",
  P0403:"Commande de vanne EGR : circuit", P0404:"Vanne EGR : plage / performance",
  P0405:"Capteur de position de vanne EGR : signal bas", P0406:"Capteur de position de vanne EGR : signal haut",
  P0420:"Efficacité du catalyseur sous le seuil (rangée 1)",
  P0443:"Électrovanne de purge canister : circuit",
  P0444:"Électrovanne de purge canister : circuit ouvert",
  P0445:"Électrovanne de purge canister : court-circuit",
  P0460:"Capteur de niveau de carburant : circuit",
  P0480:"Commande du motoventilateur 1 : circuit",
  P0481:"Commande du motoventilateur 2 : circuit",
  P0500:"Capteur de vitesse véhicule",
  P0505:"Régulation de ralenti",
  P0506:"Régime de ralenti inférieur au régime prévu",
  P0507:"Régime de ralenti supérieur au régime prévu",
  P0520:"Capteur / contacteur de pression d'huile : circuit",
  P0521:"Capteur / contacteur de pression d'huile : plage / performance",
  P0522:"Capteur / contacteur de pression d'huile : signal bas",
  P0523:"Capteur / contacteur de pression d'huile : signal haut",
  P0530:"Capteur de pression du fluide frigorigène : circuit",
  P0532:"Capteur de pression du fluide frigorigène : signal bas",
  P0533:"Capteur de pression du fluide frigorigène : signal haut",
  P0560:"Tension d'alimentation (système)",
  P0562:"Tension d'alimentation basse",
  P0563:"Tension d'alimentation haute",
  P0571:"Contacteur de frein A : circuit",
  P0600:"Liaison de communication série",
  P0601:"Calculateur : erreur de somme de contrôle mémoire interne",
  P0602:"Calculateur : erreur de programmation",
  P0603:"Calculateur : mémoire permanente (KAM)",
  P0604:"Calculateur : mémoire vive (RAM)",
  P0605:"Calculateur : mémoire morte (ROM)",
  P0606:"Calculateur : processeur",
  P0615:"Relais de démarreur : circuit",
  P0616:"Relais de démarreur : circuit bas",
  P0617:"Relais de démarreur : circuit haut",
  P0620:"Commande de l'alternateur : circuit",
  P0621:"Témoin de charge : circuit",
  P0622:"Commande d'excitation de l'alternateur : circuit",
  P0627:"Commande de pompe à carburant : circuit ouvert",
  P0628:"Commande de pompe à carburant : circuit bas",
  P0629:"Commande de pompe à carburant : circuit haut",
  P0641:"Tension de référence capteurs A : circuit ouvert",
  P0642:"Tension de référence capteurs A : circuit bas",
  P0643:"Tension de référence capteurs A : circuit haut",
  P0651:"Tension de référence capteurs B : circuit ouvert",
  P0652:"Tension de référence capteurs B : circuit bas",
  P0653:"Tension de référence capteurs B : circuit haut",
  P0670:"Boîtier de préchauffage : circuit",
  P0671:"Bougie de préchauffage cylindre 1 : circuit", P0672:"Bougie de préchauffage cylindre 2 : circuit",
  P0673:"Bougie de préchauffage cylindre 3 : circuit", P0674:"Bougie de préchauffage cylindre 4 : circuit",
  P0685:"Relais d'alimentation du calculateur : circuit ouvert",
  P0686:"Relais d'alimentation du calculateur : circuit bas",
  P0687:"Relais d'alimentation du calculateur : circuit haut",
  P0697:"Tension de référence capteurs C : circuit ouvert",
  P0700:"Boîte de vitesses : défaut mémorisé dans le calculateur de boîte",
  P0705:"Capteur de position du sélecteur de vitesses : circuit",
  P0715:"Capteur de vitesse d'entrée / turbine de boîte : circuit",
  P2002:"Filtre à particules : efficacité sous le seuil",
  P2100:"Moteur du boîtier papillon : circuit ouvert",
  P2135:"Corrélation des capteurs de position papillon / pédale A et B",
  P2138:"Corrélation des capteurs de position de pédale D et E",
  P2263:"Système de suralimentation : performance",
  P242F:"Filtre à particules : colmatage par les cendres",
  P2452:"Capteur de pression différentielle du filtre à particules : circuit",
  P2453:"Capteur de pression différentielle du filtre à particules : plage / performance",
  P2454:"Capteur de pression différentielle du filtre à particules : signal bas",
  P2455:"Capteur de pression différentielle du filtre à particules : signal haut",
  P2463:"Filtre à particules : colmatage par les suies",
  U0001:"Réseau CAN haute vitesse : défaut",
  U0073:"Bus de communication A hors service",
  U0100:"Perte de communication avec le calculateur moteur",
  U0101:"Perte de communication avec le calculateur de boîte de vitesses",
  U0121:"Perte de communication avec le calculateur ABS / ESP",
  U0140:"Perte de communication avec le boîtier de servitude (BSI / UCH)",
  U0151:"Perte de communication avec le calculateur d'airbag",
  U0155:"Perte de communication avec le combiné d'instruments",
  U0164:"Perte de communication avec le calculateur de climatisation"
};

/* Type de défaut (2 caractères après le code) – ISO 14229-1 / SAE J2012-DA */
window.DTC_FTB = {
  "00":"Pas d'information complémentaire", "01":"Défaut électrique (général)", "02":"Défaut de signal (général)",
  "04":"Défaut interne du système", "05":"Défaut de programmation du système", "06":"Défaut de stratégie (algorithme)",
  "07":"Défaut mécanique", "08":"Défaut de signal / message réseau", "09":"Défaut du composant",
  "11":"Court-circuit à la masse", "12":"Court-circuit au plus (batterie)", "13":"Circuit ouvert",
  "14":"Court-circuit à la masse ou circuit ouvert", "15":"Court-circuit au plus ou circuit ouvert",
  "16":"Tension du circuit sous le seuil", "17":"Tension du circuit au-dessus du seuil",
  "19":"Courant du circuit au-dessus du seuil", "1C":"Tension du circuit hors plage", "1D":"Courant hors plage",
  "1E":"Résistance hors plage", "21":"Amplitude du signal inférieure au minimum", "22":"Amplitude du signal supérieure au maximum",
  "25":"Forme d'onde du signal incorrecte", "26":"Vitesse de variation du signal trop lente", "27":"Vitesse de variation du signal trop rapide",
  "28":"Dérive du signal hors plage (réglage du zéro)", "29":"Signal invalide", "2F":"Signal erratique",
  "31":"Signal absent", "36":"Fréquence du signal trop basse", "37":"Fréquence du signal trop haute", "38":"Fréquence du signal incorrecte",
  "41":"Erreur de somme de contrôle", "44":"Défaut mémoire de données", "45":"Défaut mémoire programme",
  "46":"Défaut mémoire de calibration / paramètres", "47":"Défaut du chien de garde / microcontrôleur de sécurité",
  "48":"Défaut du logiciel de surveillance", "49":"Défaut électronique interne", "51":"Non programmé",
  "54":"Calibration manquante", "55":"Non configuré", "56":"Configuration invalide / incompatible",
  "62":"Comparaison de signaux incorrecte", "64":"Signal non plausible", "66":"Trop d'événements / transitions du signal",
  "68":"Information d'événement", "71":"Actionneur bloqué", "72":"Actionneur bloqué ouvert", "73":"Actionneur bloqué fermé",
  "74":"Actionneur qui patine (retard d'asservissement)", "77":"Position commandée non atteinte", "78":"Alignement ou réglage incorrect",
  "7B":"Niveau de fluide trop bas", "86":"Signal invalide (réseau)", "87":"Message absent (réseau)", "88":"Bus hors service",
  "94":"Fonctionnement inattendu", "95":"Montage incorrect", "96":"Défaut interne du composant",
  "97":"Fonctionnement du composant ou du système bloqué", "98":"Température du composant ou du système trop haute"
};

/* Codes constructeur relevés dans la documentation officielle */
const SRC_208 = "ServiceBox – Aide au diagnostic : problème de démarrage, moteurs EB2ADT - EB2ADTS (Continental VD56) (D6AY05NRP0)";
const L208 = `P000A 74|Capteur de position d'arbre à cames d'admission (déphasage) : retard d'asservissement
P000B 74|Capteur de position d'arbre à cames d'échappement (déphasage) : retard d'asservissement
P0011 74|Capteur de position d'arbre à cames d'admission : retard d'asservissement
P0012 71|Capteur de position d'arbre à cames d'admission : actionneur bloqué
P0014 74|Capteur de position d'arbre à cames d'échappement : retard d'asservissement
P0015 71|Capteur de position d'arbre à cames d'échappement : actionneur bloqué
P003C 74|Commande du déphaseur d'arbre à cames d'admission : retard d'asservissement
P005A 74|Commande du déphaseur d'arbre à cames d'échappement : retard d'asservissement
P0087 21|Pression du circuit haute pression carburant trop basse : valeur inférieure à la consigne
P0115 64|Température d'eau moteur : signal incohérent
P0115 98|Température d'eau moteur : température interne trop haute
P0171 64|Régulation de richesse (mélange trop pauvre) : signal incohérent
P0172 64|Régulation de richesse (mélange trop riche) : signal incohérent
P0191 28|Signal du capteur haute pression carburant : dérive à la baisse ou à la hausse
P0201 14|Commande de l'injecteur cylindre 1 : court-circuit à la masse ou circuit ouvert
P0202 14|Commande de l'injecteur cylindre 2 : court-circuit à la masse ou circuit ouvert
P0203 14|Commande de l'injecteur cylindre 3 : court-circuit à la masse ou circuit ouvert
P0215 01|Commande du relais principal : défaut électrique
P023A 13|Commande de la pompe à eau additionnelle du turbo : circuit ouvert
P023B 11|Commande de la pompe à eau additionnelle du turbo : court-circuit à la masse
P0261 11|Commande de l'injecteur cylindre 1 : court-circuit à la masse
P0262 12|Commande de l'injecteur cylindre 1 : court-circuit au plus
P0264 11|Commande de l'injecteur cylindre 2 : court-circuit à la masse
P0265 12|Commande de l'injecteur cylindre 2 : court-circuit au plus
P0267 11|Commande de l'injecteur cylindre 3 : court-circuit à la masse
P0268 12|Commande de l'injecteur cylindre 3 : court-circuit au plus
P0300 94|Ratés de combustion : comportement inattendu
P0301 94|Ratés de combustion cylindre 1
P0302 94|Ratés de combustion cylindre 2
P0303 94|Ratés de combustion cylindre 3
P0315 09|Signal du capteur de position du vilebrequin : défaut non caractérisé
P0315 62|Signal du capteur de position du vilebrequin : incohérence du signal
P0335 22|Signal du capteur de position du vilebrequin : valeur supérieure à la consigne
P0335 31|Signal du capteur de position du vilebrequin : signal absent
P0336 31|Signal du capteur de position du vilebrequin : signal absent
P0336 64|Signal du capteur de position du vilebrequin : signal incohérent
P0339 29|Signal du capteur de position du vilebrequin : information incohérente
P0339 31|Signal du capteur de position du vilebrequin : signal absent
P0340 31|Signal du capteur de position d'arbre à cames d'admission : signal absent
P0341 64|Signal du capteur de position d'arbre à cames d'admission : signal incohérent
P0344 64|Signal du capteur de position d'arbre à cames d'admission : signal incohérent
P0351 14|Commande de la bobine d'allumage cylindre 1 : court-circuit à la masse ou circuit ouvert
P0352 14|Commande de la bobine d'allumage cylindre 2 : court-circuit à la masse ou circuit ouvert
P0353 14|Commande de la bobine d'allumage cylindre 3 : court-circuit à la masse ou circuit ouvert
P0365 31|Signal du capteur de position d'arbre à cames d'échappement : signal absent
P0366 64|Signal du capteur de position d'arbre à cames d'échappement : signal incohérent
P0369 64|Signal du capteur de position d'arbre à cames d'échappement : signal incohérent
P0444 14|Commande de l'électrovanne de purge canister : court-circuit à la masse ou circuit ouvert
P0480 01|Groupe motoventilateur : défaut électrique
P0480 62|Groupe motoventilateur : incohérence du signal
P0480 96|Groupe motoventilateur : défaut interne
P0481 73|Groupe motoventilateur : actionneur bloqué fermé
P0513 62|Antidémarrage codé : incohérence du signal
P0520 11|Signal du capteur de pression d'huile : court-circuit à la masse
P0520 12|Signal du capteur de pression d'huile : court-circuit au plus
P0520 21|Signal du capteur de pression d'huile : valeur inférieure à la consigne
P0520 22|Signal du capteur de pression d'huile : valeur supérieure à la consigne
P0525 64|Calculateur moteur (information vitesse véhicule) : signal incohérent
P0562 16|Batterie de servitude : tension trop basse
P0563 17|Batterie de servitude : tension trop élevée
P058B 01|Batterie de servitude ou boîtier d'état de charge batterie : défaut électrique
P058B 1D|Batterie de servitude ou boîtier d'état de charge batterie : intensité hors plage
P058C 98|Batterie de servitude ou boîtier d'état de charge batterie : température interne trop haute
P0603 46|Calculateur moteur : défaut interne
P0615 11|Commande du relais du démarreur : court-circuit à la masse
P0615 12|Commande du relais du démarreur : court-circuit au plus
P0615 13|Commande du relais du démarreur : circuit ouvert
P0615 71|Commande du relais du démarreur : actionneur bloqué
P062A 38|Pompe basse pression carburant : fréquence incorrecte
P062A 71|Pompe basse pression carburant : actionneur bloqué
P062A 94|Pompe basse pression carburant : comportement inattendu
P062C 29|Bridage vitesse véhicule : information incohérente
P062C 54|Bridage vitesse véhicule : absence de télécodage
P064A 01|Pompe basse pression carburant : défaut électrique
P0658 01|Alimentation 5 V des capteurs n° 1 : défaut électrique
P065A 07|Alternateur piloté : défaut mécanique
P0666 11|Capteur de température interne du calculateur moteur : court-circuit à la masse
P0666 12|Capteur de température interne du calculateur moteur : court-circuit au plus
P0685 13|Commande du relais de puissance : circuit ouvert
P0686 11|Commande du relais de puissance : court-circuit à la masse
P0687 12|Commande du relais de puissance : court-circuit au plus
P0691 11|Commande du motoventilateur grande vitesse : court-circuit à la masse
P0693 11|Commande du motoventilateur petite vitesse : court-circuit à la masse
P06AF 47|Calculateur moteur : défaut interne
P1032 66|Auto-allumage avant étincelle (Rumble), faible occurrence
P1033 66|Auto-allumage avant étincelle (Rumble), moyenne occurrence
P1034 66|Auto-allumage avant étincelle (Rumble), forte occurrence
P1035 66|Fin de vie du piston liée à l'auto-allumage avant étincelle
P1037 66|Piston non protégé lié à l'auto-allumage avant étincelle (casse moteur prématurée)
P1038 66|Limitation faible du remplissage liée à l'auto-allumage avant étincelle
P1039 66|Limitation forte du remplissage liée à l'auto-allumage avant étincelle
P1153 77|Commande du boîtier papillon motorisé : consigne inatteignable
P1199 7B|Niveau de carburant sur la réserve : niveau trop faible
P11A8 78|Déphaseur d'arbre à cames d'échappement : apprentissage non réalisé
P11A9 78|Déphaseur d'arbre à cames d'admission : apprentissage non réalisé
P1259 13|Commande de l'injecteur cylindre 1 : circuit ouvert
P1260 13|Commande de l'injecteur cylindre 2 : circuit ouvert
P1261 13|Commande de l'injecteur cylindre 3 : circuit ouvert
P12A1 72|Injecteur cylindre 1 : bloqué ouvert
P12A4 72|Injecteur cylindre 2 : bloqué ouvert
P12A7 72|Injecteur cylindre 3 : bloqué ouvert
P1336 94|Ratés de combustion avec risque de destruction du catalyseur
P1337 94|Combustion du cylindre 1 : comportement inattendu
P1338 94|Combustion du cylindre 2 : comportement inattendu
P1339 94|Combustion du cylindre 3 : comportement inattendu
P1385 66|Information de supercliquetis : fréquence trop élevée
P13BE 01|Régulation de tension de la batterie de servitude : défaut électrique
P1412 09|Filtre à particules surchargé
P15A0 22|Pression du circuit d'huile moteur : valeur supérieure à la consigne
P15A1 21|Pression du circuit d'huile moteur : valeur inférieure à la consigne
P15A2 22|Pression du circuit d'huile moteur : valeur supérieure à la consigne
P15A2 25|Pression du circuit d'huile moteur : variation incohérente du signal
P15A3 12|Commande de la régulation de pression d'huile : court-circuit au plus
P15A4 13|Commande de la régulation de pression d'huile : circuit ouvert
P15A7 22|Pression du circuit d'huile moteur : valeur supérieure à la consigne
P15A8 21|Pression du circuit d'huile moteur : valeur inférieure à la consigne
P1612 46|Mémoire EEPROM (antidémarrage codé) : défaut interne
P1613 56|Télécodage : configuration invalide
P1632 01|Calculateur moteur : défaut électrique
P1632 51|Calculateur moteur : absence de programmation
P1648 06|Calculateur moteur : défaut interne
P16A5 12|Commande du réchauffeur des vapeurs d'huile : court-circuit au plus
P16A6 11|Commande du réchauffeur des vapeurs d'huile : court-circuit à la masse
P16A7 13|Commande du réchauffeur des vapeurs d'huile : circuit ouvert
P16A8 12|Réchauffeur du recyclage des vapeurs d'huile : court-circuit au plus
P16C7 56|Régulation, limitation et bridage de vitesse : configuration invalide
P16E8 95|Capteur de pression différentielle du filtre à particules : montage incorrect
P1A8D 11|Ligne d'autorisation de redémarrage : court-circuit à la masse
P1A8D 13|Ligne d'autorisation de redémarrage : circuit ouvert
P1A8E 12|Ligne d'autorisation de redémarrage : court-circuit au plus
P2088 11|Déphaseur d'arbre à cames d'admission : court-circuit à la masse
P2089 12|Déphaseur d'arbre à cames d'admission : court-circuit au plus
P2090 11|Déphaseur d'arbre à cames d'échappement : court-circuit à la masse
P2091 12|Déphaseur d'arbre à cames d'échappement : court-circuit au plus
P2101 96|Commande du boîtier papillon motorisé : défaut interne
P2173 97|Boîtier papillon motorisé : dysfonctionnement
P2175 97|Boîtier papillon motorisé : dysfonctionnement
P2176 64|Boîtier papillon motorisé : signal incohérent
P2227 28|Capteur de pression atmosphérique : dérive
P226D 95|Filtre à particules : montage incorrect
P2291 26|Surveillance du démarrage (pression de rampe haute pression) : réponse lente
P2301 12|Bobine d'allumage cylindre 1 : court-circuit au plus
P2304 12|Bobine d'allumage cylindre 2 : court-circuit au plus
P2307 12|Bobine d'allumage cylindre 3 : court-circuit au plus
P2463 97|Filtre à particules surchargé
P246C 97|Filtre à particules colmaté
P2583 64|Information de distance intervéhicules : signal incohérent
P2635 94|Pompe basse pression carburant : comportement inattendu
P2670 01|Alimentation 5 V des capteurs n° 2 : défaut électrique
P2685 01|Alimentation 5 V des capteurs n° 3 : défaut électrique
P3015 01|Capteur de position du boîtier papillon motorisé : défaut électrique
P3059 05|Calculateur moteur (fonction Stop and Start) : défaut interne
P3068 22|Seuil d'adaptation atteint, levée de soupape variable d'échappement
P306B 22|Seuil d'adaptation atteint, levée de soupape variable d'admission
P3072 44|Calculateur moteur : télécodage incorrect
U0141 87|Communication avec le boîtier de servitude intelligent : informations manquantes
U1149 87|Communication avec le calculateur de boîte de vitesses : informations manquantes
U1400 01|Réseau LIN : défaut électrique
U1349 08|Communication avec le calculateur de boîte de vitesses : communication invalide
B1004 96|Défaut interne du boîtier de servitude intelligent (ou de la commande sous volant)
B173D 86|Identification de la clé ou de la télécommande mains libres : identifiant invalide
B173E 86|Authentification de la clé : code d'authentification erroné
B173E 87|Authentification de la clé : code d'authentification non reçu
B1805 62|Défaut du démarreur : non caractérisé
B1808 87|Déverrouillage de l'antidémarrage par le calculateur moteur : demande manquante
B180F 87|Authentification de la clé : pas de réponse à la demande
U1F0E 88|Émission et réception sur le réseau CAN intersystème
U1F10 08|Boîtier de servitude intelligent muet sur le réseau CAN intersystème
U1F2E 87|Absence de communication avec le calculateur moteur
U1F2F 87|Absence de communication avec le calculateur de boîte de vitesses
U1F48 87|Absence de communication avec l'ABS / ESP
U1F07 08|Défaut du réseau CAN information divertissement
B1623 11|Relais + après contact (+APC) : court-circuit à la masse
B1623 12|Relais + après contact (+APC) : court-circuit au plus
B1832 04|Commande sous volant : défaut interne
B1833 04|Transpondeur de clé : défaut interne
B1836 00|Antenne transpondeur
B1836 12|Antenne transpondeur : court-circuit au plus
B1837 01|Communication avec le transpondeur
U1F03 87|Absence de communication avec le boîtier de servitude intelligent
U1F0A 88|Défaut du réseau CAN
U1F0F 88|Calculateur muet sur le réseau CAN`;

window.DTC_VEH = {};
(function(){
  const t = {};
  L208.split("\n").forEach(l=>{ const [c,lib]=l.split("|"); t[c.trim()] = lib.trim(); });
  window.DTC_VEH["FJ-254-ZL – Peugeot 208 1.2 PureTech – EB2ADT (HNP)"] = { source: SRC_208, codes: t };
})();

/* ---------- Familles (quand le code n'est pas dans les listes) ---------- */
window.dtcFamille = function(code){
  const L = code[0], d1 = code[1], d2 = code[2];
  const gen = (L==="P" && (d1==="0"||d1==="2"||(d1==="3"&&"4567890ABCDEF".includes(d2)&&d2>="4"))) || (L!=="P" && d1==="0");
  const nature = gen ? "Code générique (même sens pour toutes les marques)" : "Code spécifique au constructeur : libellé exact à lire à la valise ou dans la doc constructeur";
  let sys = "";
  if(L==="P"){
    sys = ({ "0":"mesure d'air et de carburant, commandes auxiliaires", "1":"mesure d'air et de carburant", "2":"mesure d'air et de carburant (injecteurs)",
             "3":"allumage, ratés de combustion", "4":"dépollution", "5":"vitesse véhicule, ralenti, entrées auxiliaires",
             "6":"calculateur et sorties", "7":"boîte de vitesses", "8":"boîte de vitesses", "9":"boîte de vitesses", "A":"hybride / électrique" })[d2] || "groupe motopropulseur";
    sys = "Groupe motopropulseur – " + sys;
  } else sys = ({B:"Carrosserie / habitacle", C:"Châssis (freins, direction, suspension)", U:"Réseau de communication (multiplexage)"})[L] || "";
  return { generique: gen, nature, systeme: sys };
};

/* ---------- Lecture d'un code ---------- */
window.dtcNormaliser = function(txt){
  return (txt||"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim().split(" ").reduce((acc,t,i,arr)=>{
    if(/^[PBCU][0-9A-F]{4}$/.test(t)){
      const nx = arr[i+1];
      acc.push(nx && /^[0-9A-F]{2}$/.test(nx) ? t+" "+nx : t);
    } else if(/^[PBCU][0-9A-F]{6}$/.test(t)) acc.push(t.slice(0,5)+" "+t.slice(5));
    return acc;
  },[]);
};

window.dtcLire = function(code, vehicule, extra){
  const base = code.slice(0,5), ftb = code.length>5 ? code.slice(6) : "";
  const r = { code, base, ftb, libelle:"", source:"", type: ftb ? (window.DTC_FTB[ftb]||"type de défaut non répertorié") : "" };
  const perso = (extra||{})[code] || (extra||{})[base];
  let veh = window.DTC_VEH[vehicule];
  if(!veh){ const pv=(window.PARC||[]).find(p=>p.label===vehicule); const m = pv ? pv.moteur : ((vehicule||"").split(" – ").pop()||"").toUpperCase(); veh = (window.DTC_MOTEUR||{})[m]; }
  if(perso){ r.libelle = perso.libelle; r.source = perso.source || "Saisi par l'administrateur"; }
  else if(veh && veh.codes[code]){ r.libelle = veh.codes[code]; r.source = veh.source; }
  else if(veh && Object.keys(veh.codes).some(k=>k.startsWith(base))){
    const vars = Object.keys(veh.codes).filter(k=>k.startsWith(base));
    if(vars.length===1){ r.libelle = veh.codes[vars[0]]+" (code "+vars[0]+")"; }
    else r.libelle = (window.DTC_GEN[base] ? window.DTC_GEN[base]+". " : "") + "Sur ce véhicule : " + vars.map(k=>k.slice(6)+" = "+veh.codes[k].split(" : ").pop()).join(" ; ") + ". Note les 2 caractères après le code pour préciser.";
    r.source = veh.source;
  } else if(window.DTC_GEN[base]){ r.libelle = window.DTC_GEN[base]; r.source = "Code générique SAE J2012 / ISO 15031-6 (libellé traduit)"; }
  r.famille = window.dtcFamille(base);
  r.route = window.dtcRoute(base);
  return r;
};

/* ---------- Vers quel contrôle aller ---------- */
window.dtcRoute = function(c){
  const n = parseInt(c.slice(2),16), L=c[0], d1=c[1];
  const R = (a,e,txt)=>({arbre:a, etape:e, txt});
  if(L==="U") return R("multiplexage","x1","Réseau multiplexé");
  if(L==="B"){
    if(/^B1(7|8)/.test(c)) return R("demarreur","d7","Antidémarrage / clé");
    if(/^B16/.test(c)) return R("charge","c1","Alimentation électrique");
    return R("consommateur","k1","Équipement électrique");
  }
  if(L==="C") return R("consommateur","k1","Châssis : contrôle électrique du composant");
  if(L!=="P") return null;
  const is = (a,b)=> (d1==="0"||d1==="2") && n>=parseInt(a,16) && n<=parseInt(b,16) && c[1]===a[0];
  const P = c.slice(1); // ex. "0335"
  const between=(a,b)=>P>=a && P<=b;
  if(between("0335","0339")||P==="0315"||between("0320","0322")) return R("non_demarrage","n3","Signal de régime moteur");
  if(between("0340","0349")||between("0365","0369")) return R("voyant_moteur","m3","Capteur d'arbre à cames");
  if(between("0350","0362")||between("2300","2310")) return R("non_demarrage","e3","Allumage");
  if(between("0380","0384")||between("0670","0684")) return R("non_demarrage","g2","Préchauffage");
  if(between("0200","0212")||between("0261","0284")||between("1259","1261")||between("12A0","12A9")) return R("voyant_moteur","f_m_actionneur","Injecteurs (actionneurs)");
  if(between("0300","0312")||between("1336","1339")) return R("voyant_moteur","f_m_meca","Ratés de combustion");
  if(between("0087","0094")||between("0190","0194")||P==="2291") return R("non_demarrage","e2","Pression de carburant");
  if(between("0230","0233")||between("0627","062A")||P==="064A"||P==="2635") return R("non_demarrage","e1","Pompe à carburant");
  if(between("0560","0563")||between("0620","0625")||P==="065A"||P==="13BE"||P==="058B"||P==="058C") return R("charge","c1","Charge / tension batterie");
  if(between("0615","0617")||P==="1A8D"||P==="1A8E") return R("demarreur","d10","Relais de démarreur");
  if(P==="0513"||P==="1612") return R("demarreur","d7","Antidémarrage");
  if(P==="0215"||between("0685","0687")) return R("non_demarrage","n2","Alimentation du calculateur moteur");
  if(between("0641","0643")||between("0651","0653")||P==="0697"||P==="0698"||P==="0699"||P==="0658"||P==="2670"||P==="2685") return R("voyant_moteur","m3","Alimentation 5 V des capteurs");
  if(between("0480","0485")||between("0691","0698")) return R("consommateur","k1","Motoventilateur");
  if(between("0530","0534")) return R("clim","a1","Climatisation");
  if(between("0130","0167")||between("0030","0064")) return R("voyant_moteur","f_m_lambda","Sonde lambda");
  if(between("0115","0119")||P==="0125"||P==="0128") return R("voyant_moteur","f_m_temp","Température moteur");
  if(between("0100","0109")||between("0068","0069")) return R("voyant_moteur","f_m_air","Mesure d'air");
  if(c[1]==="0"||c[1]==="1"||c[1]==="2") return R("voyant_moteur","m2","Capteur ou actionneur");
  return R("voyant_moteur","m1","Gestion moteur");
};

/* ---------- Codes constructeur par TYPE MOTEUR (valables pour tous les véhicules de ce moteur) ---------- */
const SRC_DV6B = "ServiceBox – Aide au diagnostic : problème de démarrage, moteur DV6 (Bosch EDC16C34) (D6AY012LP0) – vérifier au diag que le calculateur est bien un Bosch EDC16C34";
const L_DV6B = `P0001|Signal régulateur de débit carburant : température connecteur calculateur
P0003|Signal régulateur de débit carburant : court-circuit à la masse
P0004|Signal régulateur de débit carburant : court-circuit au plus
P0016|Signal arbre à cames : incohérence entre le signal régime moteur et le signal arbre à cames
P0069|Signal pression turbocompresseur : cohérence avec la pression atmosphérique
P0087|Régulation haute pression carburant : pression rail mesurée trop basse par rapport à la consigne
P0088|Régulation haute pression carburant : pression rail mesurée trop haute par rapport à la consigne
P0093|Régulation haute pression carburant : le régulateur de débit carburant s'ouvre moins que la consigne
P0107|Capteur de pression atmosphérique : court-circuit à la masse
P0108|Signal pression atmosphérique : court-circuit au plus ou circuit ouvert
P0192|Signal pression carburant : court-circuit à la masse
P0193|Signal pression carburant : circuit ouvert ou court-circuit au plus
P0201|Commande injecteur cylindre 1 : circuit ouvert
P0202|Commande injecteur cylindre 2 : circuit ouvert
P0203|Commande injecteur cylindre 3 : circuit ouvert
P0204|Commande injecteur cylindre 4 : circuit ouvert
P0215|Commande relais d'alimentation : court-circuit à la masse, court-circuit au plus ou circuit ouvert
P0262|Commande injecteur cylindre 1 : court-circuit au plus
P0265|Commande injecteur cylindre 2 : court-circuit au plus
P0268|Commande injecteur cylindre 3 : court-circuit au plus
P0271|Commande injecteur cylindre 4 : court-circuit au plus
P0335|Signal régime moteur : absence de signal ou signal erroné
P0339|Signal régime moteur : signal erroné
P0341|Signal arbre à cames : signal erroné ou absent
P0344|Signal arbre à cames : signal erroné, intermittent
P0402|Circuit d'air : quantité d'air mesurée plus basse que la consigne
P0406|Signal de recopie de position de la vanne EGR électrique : tension du signal
P0409|Signal de recopie de position de la vanne EGR électrique : collage de la vanne
P050B|Surveillance du démarrage : temps de démarrage trop long
P0513|Surveillance du démarrage : temps de déverrouillage de l'antidémarrage trop long
P0562|Signal tension batterie : tension batterie trop faible
P0563|Signal tension batterie : tension batterie trop forte
P0615|Démarrage et arrêt moteur pilotés : température excessive du relais de démarreur
P0616|Démarrage et arrêt moteur pilotés : court-circuit à la masse (relais de démarreur)
P0617|Démarrage et arrêt moteur pilotés : court-circuit au plus batterie (relais de démarreur)
P0658|Alimentation commune 5 V n° 1 : tension trop basse
P0659|Alimentation commune 5 V n° 1 : tension trop haute
P0686|Commande relais de puissance : court-circuit à la masse
P0687|Commande relais de puissance : court-circuit au plus
P1113|Régulation haute pression carburant : pression rail mesurée inférieure à la pression minimale
P1166|Régulation haute pression carburant : pression rail mesurée supérieure à la pression maximale
P1197|Commande injecteurs : défaut interne du calculateur
P1199|Régulation haute pression carburant : stratégie antipanne sèche
P1349|Circuit relais de préchauffage : court-circuit au plus batterie ou température excessive
P1350|Circuit relais de préchauffage : commande en court-circuit à la masse ou circuit ouvert
P1351|Circuit relais de préchauffage : relais alimenté et bougies non alimentées
P1352|Circuit relais de préchauffage : relais non alimenté et bougies alimentées
P1366|Commande injecteur cylindre 1 : tension injecteur trop faible
P1367|Commande injecteur cylindre 2 : tension injecteur trop faible
P1368|Commande injecteur cylindre 3 : tension injecteur trop faible
P1369|Commande injecteur cylindre 4 : tension injecteur trop faible
P1447|Signal capteur de pression différentielle (filtre à particules) : filtre à particules colmaté
P1526|Information de charge alternateur : défaut alternateur
P1527|Information de charge alternateur : signal de charge inférieur au seuil minimum
P1528|Information de charge alternateur : signal de charge supérieur au seuil maximum
P1586|Alimentation du capteur de pression rail, du débitmètre et de la recopie de vanne EGR : tension trop basse
P1587|Alimentation du capteur de pression rail, du débitmètre et de la recopie de vanne EGR : tension trop haute
P1600|Télécodage injecteurs : caractérisation des injecteurs incorrecte
P1612|Antidémarrage codé : erreur de lecture ou d'écriture du code
P1613|Télécodage classe injecteurs : non effectué ou incorrect
P1639|Relais d'alimentation du système d'injection (étage de puissance) : circuit ouvert
P1640|Relais d'alimentation du système d'injection (étage de puissance) : température excessive
P2144|Commande de la vanne électrique EGR : court-circuit à la masse
P2145|Commande de la vanne électrique EGR : court-circuit au plus
P2146|Banc d'injecteurs 1 : circuit ouvert
P2148|Banc d'injecteurs 1 : court-circuit à la masse ou entre deux fils
P2149|Banc d'injecteurs 2 : circuit ouvert
P2150|Banc d'injecteurs 2 : court-circuit à la masse
P2151|Banc d'injecteurs 2 : court-circuit entre deux fils
P2670|Alimentation des capteurs 5 V n° 2 : tension trop basse
P2671|Alimentation des capteurs 5 V n° 2 : tension trop haute
P3007|Signal débitmètre : débit d'air trop faible
9528|BSI : absence de mise en mouvement du démarreur
F4BA|BSI : défaut antidémarrage
F527|BSI : antidémarrage codé, transpondeur reconnu par le calculateur moteur
F9A0|BSI : relais de commande du démarreur
FC83|Module sous volant : antenne du transpondeur`;
const SRC_DV6C = "ServiceBox – Aide au diagnostic : problème de démarrage, moteur DV6C (Continental SID 807) (D6AY015NP0) – extrait ; liste complète dans le document";
const L_DV6C = `P0087|Circuit carburant : pression mesurée dans le rail inférieure à la consigne
P0088|Circuit carburant : pression mesurée dans le rail supérieure à la consigne
P0093|Circuit carburant : incohérence de pression carburant avec le régulateur de débit bloqué
P0190|Circuit carburant : à l'arrêt, la pression du rail diminue trop lentement
P0191|Mesure de la pression du rail : variation de tension hors tolérance
P0192|Mesure de la pression du rail : court-circuit à la masse
P0193|Mesure de la pression du rail : court-circuit au plus
P0201|Commande de l'injecteur 1 : circuit ouvert
P0202|Commande de l'injecteur 2 : circuit ouvert
P0203|Commande de l'injecteur 3 : circuit ouvert
P0204|Commande de l'injecteur 4 : circuit ouvert
P0215|Commande du relais principal : mauvais fonctionnement du relais
P0262|Commande de l'injecteur 1 : court-circuit au plus (faisceau, injecteur)
P0265|Commande de l'injecteur 2 : court-circuit au plus (faisceau, injecteur)
P0268|Commande de l'injecteur 3 : court-circuit au plus (faisceau, injecteur)
P0271|Commande de l'injecteur 4 : court-circuit au plus (faisceau, injecteur)
P0335|Mesure du régime moteur : perte de signal
P0336|Mesure du régime moteur : signal absent au démarrage
P0339|Mesure du régime moteur : augmentation brutale de la mesure
P0341|Mesure de la position de l'arbre à cames : signal non disponible
P050B|Surveillance du démarrage : temps de démarrage trop long
P0513|Surveillance du démarrage : temps de déverrouillage de l'antidémarrage trop long
P0562|Mesure de la tension batterie : tension du système trop basse
P0563|Mesure de la tension batterie : tension du système trop haute
P0658|Alimentation des capteurs 5 V n° 1 : défaut (capteurs de pédale, de pression…)
P0685|Commande du relais de puissance : circuit ouvert
P0687|Commande du relais de puissance : court-circuit au plus
F401|BSI : incohérence de position de clé
9528|BSI : absence de mise en mouvement du démarreur`;
window.DTC_MOTEUR = {};
(function(){
  const lire = L => { const t={}; L.split("\n").forEach(l=>{ const [c,lib]=l.split("|"); t[c.trim()]=lib.trim(); }); return t; };
  const b = { source: SRC_DV6B, codes: lire(L_DV6B) }, c = { source: SRC_DV6C, codes: lire(L_DV6C) };
  window.DTC_MOTEUR["DV6TED4"] = b; window.DTC_MOTEUR["DV6ATED4"] = b; window.DTC_MOTEUR["DV6C"] = c;
})();

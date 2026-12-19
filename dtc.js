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
/* Libellés constructeur : non inclus (données protégées). Le libellé exact se lit à la valise
   ou dans la documentation constructeur ; l'administrateur peut saisir ses propres libellés dans l'appli. */
window.DTC_VEH = {};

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

window.DTC_MOTEUR = {};

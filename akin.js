/* =====================================================================
   MODE ASSISTÉ – moteur de calcul commun + scénario « Le moteur ne démarre pas »
   (le scénario « broute / manque de puissance » est dans akin_puissance.js)
   L'appli garde toutes les pannes possibles avec une probabilité,
   pose à chaque fois la question qui en élimine le plus (en préférant
   les contrôles simples), et apprend des pannes confirmées.
   Probabilités = estimations d'atelier (proposition), pas des données
   constructeur. Les pannes renvoient aux conclusions des guides
   (window.ARBRES) pour la cause, la confirmation et la réparation.
   ===================================================================== */
(function(){

/* ---------- Les pannes possibles ----------
   g : "nt" = le moteur ne tourne pas, "t" = tourne mais ne démarre pas
   carb : "E" / "D" / "" (les deux)
   p : fréquence de départ (plus c'est haut, plus c'est courant)
   fin : [guide, conclusion] pour cause / confirmation / réparation
   etape : [guide, étape] pour le contrôle détaillé pas à pas            */
const PANNES = {
  bat:          {titre:"Batterie déchargée ou hors service", g:"nt", carb:"", p:10, fin:["demarreur","f_bat_dech"], etape:["demarreur","d2"]},
  cosse:        {titre:"Cosse de batterie / connexion principale", g:"nt", carb:"", p:4, fin:["demarreur","f_cosse"], etape:["demarreur","d2b"]},
  cable:        {titre:"Câble de puissance ou masse moteur résistant", g:"nt", carb:"", p:3, fin:["demarreur","f_cable_30"], etape:["demarreur","d5"]},
  demarreur:    {titre:"Démarreur ou solénoïde défectueux", g:"nt", carb:"", p:5, fin:["demarreur","f_demarreur"], etape:["demarreur","d8"]},
  commande:     {titre:"Commande du démarreur (relais, fusible, fil borne 50)", g:"nt", carb:"", p:3, fin:["demarreur","f_relais_dem"], etape:["demarreur","d10"]},
  antidem_dem:  {titre:"Antidémarrage : clé non reconnue (démarreur bloqué)", g:"nt", carb:"", p:2, fin:["demarreur","f_antidem"], etape:["demarreur","d7"]},
  condition:    {titre:"Condition de démarrage non remplie (embrayage, P/N, frein)", g:"nt", carb:"", p:2, fin:["demarreur","f_condition"], etape:["demarreur","d7"]},
  bloque:       {titre:"Moteur bloqué mécaniquement", g:"nt", carb:"", p:0.5,
                 cause:"Moteur grippé, liquide dans un cylindre (eau, carburant), accessoire ou alternateur bloqué.",
                 confirmer:"Tourner le moteur à la main par la vis de vilebrequin (bougies ou injecteurs déposés si liquide suspecté).",
                 reparer:"Selon la cause : dépose des bougies/injecteurs, vidange du liquide, remise en état mécanique."},
  lent:         {titre:"Régime de lancement trop faible", g:"t", carb:"", p:3, fin:["demarreur","f_bat_faible"], etape:["non_demarrage","n3"]},
  antidem_inj:  {titre:"Antidémarrage : injection verrouillée", g:"t", carb:"", p:3, fin:["non_demarrage","f_n_antidem"], etape:["non_demarrage","n1"]},
  alim_calc:    {titre:"Calculateur moteur non alimenté", g:"t", carb:"", p:2, fin:["non_demarrage","f_n_alim_calc"], etape:["non_demarrage","n2"]},
  regime:       {titre:"Pas de signal régime (capteur vilebrequin)", g:"t", carb:"", p:3, fin:["non_demarrage","f_n_capteur_regime"], etape:["non_demarrage","n3"]},
  vide:         {titre:"Panne de carburant (réservoir vide ou jauge fausse)", g:"t", carb:"", p:3,
                 cause:"Réservoir vide, jauge erronée, mauvais carburant ou carburant figé (gazole par grand froid).",
                 confirmer:"Ajouter quelques litres de carburant ; vérifier le carburant au filtre ou au retour.",
                 reparer:"Faire le plein ; diesel : réamorcer selon la méthode constructeur. Mauvais carburant : vidanger le circuit."},
  pompe_ess:    {titre:"Pompe à carburant non alimentée ou HS", g:"t", carb:"E", p:4, fin:["non_demarrage","f_e_pompe"], etape:["non_demarrage","e1"]},
  pression_ess: {titre:"Pression d'essence insuffisante", g:"t", carb:"E", p:3, fin:["non_demarrage","f_e_pression"], etape:["non_demarrage","e2"]},
  allumage:     {titre:"Pas d'allumage", g:"t", carb:"E", p:3, fin:["non_demarrage","f_e_allumage"], etape:["non_demarrage","e3"]},
  inj_ess:      {titre:"Injecteurs essence non commandés", g:"t", carb:"E", p:2, fin:["non_demarrage","f_e_injecteurs"], etape:["non_demarrage","e4"]},
  prech:        {titre:"Défaut de préchauffage", g:"t", carb:"D", p:4, fin:["non_demarrage","f_g_prech"], etape:["non_demarrage","g2"]},
  bp:           {titre:"Défaut d'alimentation basse pression (prise d'air, filtre, gavage)", g:"t", carb:"D", p:4, fin:["non_demarrage","f_g_bp"], etape:["non_demarrage","g1"]},
  hp:           {titre:"Défaut de montée en pression haute pression (pompe HP, régulateur, capteur rail)", g:"t", carb:"D", p:3, fin:["non_demarrage","f_g_hp"], etape:["non_demarrage","g3"]},
  inj_d:        {titre:"Injecteurs diesel (fuite de retour excessive ou commande)", g:"t", carb:"D", p:2, fin:["non_demarrage","f_g_injection"], etape:["non_demarrage","g4"]},
  meca:         {titre:"Distribution / compression (calage, courroie, chaîne)", g:"t", carb:"", p:1.5, fin:["non_demarrage","f_e_meca"], etape:["non_demarrage","e3"]}
};

/* ---------- Les questions ----------
   cout : 1 = observation, 2 = multimètre ou valise, 3 = outillage spécifique / démontage
   det : id de la méthode détaillée (details.js)
   pour : réponse la plus probable pour chaque panne :
     "rep" ou {rep:proba, …}. Panne non citée : réponse "neutre" (voir neutre)
   neutre : réponse attendue pour les pannes non citées (sinon question sans effet pour elles) */
const QUESTIONS = [
 { id:"bruit", q:"Que se passe-t-il quand on actionne le démarreur ?", cout:1,
   aide:"Point mort (ou P), frein serré. Une personne actionne le démarreur 3 secondes, l'autre écoute.",
   reps:[["rien","Rien du tout"],["clac","Un « clac » ou des cliquetis, le moteur ne tourne pas"],["lent","Le moteur tourne lentement"],["normal","Le moteur tourne à vitesse normale"]],
   pour:{ bat:{clac:.45,lent:.4,rien:.15}, cosse:{rien:.3,clac:.45,lent:.25}, cable:{clac:.5,lent:.4,rien:.1}, demarreur:{rien:.35,clac:.55,lent:.1},
          commande:"rien", antidem_dem:"rien", condition:"rien", bloque:{clac:.6,rien:.3,lent:.1}, lent:{lent:.85,normal:.15} },
   neutre:{normal:.88,lent:.1,clac:.01,rien:.01} },
 { id:"voyants", q:"Contact mis : comment sont les voyants du combiné ?", cout:1, det:"d1",
   aide:"Mettre le contact sans démarrer, allumer les feux de croisement.",
   reps:[["normaux","Normaux, éclairage franc"],["faibles","Faibles, ils clignotent ou baissent"],["aucun","Aucun voyant"]],
   pour:{ bat:{faibles:.6,aucun:.3,normaux:.1}, cosse:{faibles:.35,aucun:.45,normaux:.2}, lent:{normaux:.6,faibles:.4} },
   neutre:{normaux:.94,faibles:.04,aucun:.02} },
 { id:"antidem", q:"Le voyant antidémarrage (clé, cadenas, voiture) clignote-t-il, ou un message « clé non détectée » s'affiche-t-il ?", cout:1,
   aide:"Regarder le combiné contact mis et pendant l'essai. Essayer aussi le double de la clé.",
   reps:[["oui","Oui (ou le double démarre)"],["non","Non"]],
   pour:{ antidem_dem:{oui:.8,non:.2}, antidem_inj:{oui:.8,non:.2} }, neutre:{non:.95,oui:.05} },
 { id:"condition", q:"En forçant les conditions (embrayage enfoncé à fond, levier sur P ou N, frein appuyé, clé dans le bon sens), le démarreur fonctionne-t-il ?", cout:1,
   aide:"Enfoncer l'embrayage jusqu'au plancher (contacteur d'embrayage), ou mettre le levier sur P puis sur N, appuyer sur le frein, puis actionner le démarreur. Essayer aussi en bougeant légèrement le levier.",
   reps:[["oui","Oui, ça démarre comme ça"],["non","Non, rien ne change"]],
   pour:{ condition:{oui:.85,non:.15} }, neutre:{non:.97,oui:.03} },
 { id:"vide", q:"Est-on sûr qu'il y a du carburant (le bon) dans le réservoir ?", cout:1,
   aide:"La jauge peut mentir. En cas de doute, ajouter 5 litres. Diesel par grand froid : le gazole peut figer.",
   reps:[["sur","Oui, sûr"],["doute","Pas sûr / réserve / grand froid / doute sur le carburant"]],
   pour:{ vide:{doute:.85,sur:.15}, bp:{doute:.3,sur:.7} }, neutre:{sur:.9,doute:.1} },
 { id:"bat_repos", q:"Tension de la batterie au repos ?", cout:2, det:"d2", unite:"V",
   reps:[["bas","Moins de 12,2 V"],["moyen","Entre 12,2 et 12,4 V"],["ok","Plus de 12,4 V"]],
   seuils:[[12.2,"bas"],[12.4,"moyen"],[Infinity,"ok"]],
   pour:{ bat:{bas:.7,moyen:.25,ok:.05}, lent:{bas:.45,moyen:.35,ok:.2} }, neutre:{ok:.75,moyen:.2,bas:.05} },
 { id:"bat_lanc", q:"Tension de la batterie PENDANT le lancement ?", cout:2, det:"d4", unite:"V",
   reps:[["bas","Moins de 9,6 V"],["ok","9,6 V ou plus"]], seuils:[[9.6,"bas"],[Infinity,"ok"]],
   pour:{ bat:{bas:.85,ok:.15}, lent:{bas:.65,ok:.35}, demarreur:{bas:.4,ok:.6}, bloque:{bas:.5,ok:.5} }, neutre:{ok:.9,bas:.1} },
 { id:"chute_cosse", q:"Chute de tension entre plot et cosse de batterie (feux allumés) ?", cout:2, det:"d2b", unite:"V",
   reps:[["haut","Plus de 0,2 V (d'un côté ou de l'autre)"],["ok","0,2 V ou moins"]], seuils:[[0.2,"ok"],[Infinity,"haut"]],
   pour:{ cosse:{haut:.9,ok:.1} }, neutre:{ok:.95,haut:.05} },
 { id:"chute_cable", q:"Chute de tension pendant le lancement : batterie + → borne 30 du démarreur, puis batterie − → bloc moteur ?", cout:2, det:"d5", unite:"V",
   reps:[["haut","Plus de 0,5 V sur un des deux"],["ok","0,5 V ou moins sur les deux"]], seuils:[[0.5,"ok"],[Infinity,"haut"]],
   pour:{ cable:{haut:.9,ok:.1} }, neutre:{ok:.93,haut:.07} },
 { id:"borne50", q:"Tension sur la borne 50 (commande) du démarreur pendant qu'on actionne la clé ?", cout:2, det:"d8", unite:"V",
   reps:[["ok","Plus de 10,5 V"],["absente","Absente ou très faible"]], seuils:[[10.5,"absente"],[Infinity,"ok"]],
   pour:{ demarreur:{ok:.9,absente:.1}, commande:{absente:.9,ok:.1}, antidem_dem:{absente:.85,ok:.15}, condition:{absente:.9,ok:.1}, bloque:{ok:.9,absente:.1}, bat:{ok:.6,absente:.4} },
   neutre:{ok:.85,absente:.15}, seulement:"nt" },
 { id:"main", q:"Le moteur tourne-t-il à la main (clé sur la vis de vilebrequin, boîte au point mort) ?", cout:3,
   aide:"Contact coupé, boîte au point mort. Mettre une clé à douille sur la vis de poulie de vilebrequin et tourner dans le sens de rotation du moteur. Si un liquide dans un cylindre est suspecté, déposer d'abord les bougies ou les injecteurs.",
   reps:[["libre","Oui, il tourne (avec les compressions)"],["bloque","Non, il est bloqué"]],
   pour:{ bloque:{bloque:.9,libre:.1} }, neutre:{libre:.98,bloque:.02}, seulement:"nt" },
 { id:"diag_com", q:"La valise de diagnostic communique-t-elle avec le calculateur moteur ?", cout:2, det:"x1",
   reps:[["oui","Oui"],["non","Non, calculateur muet"]],
   pour:{ alim_calc:{non:.9,oui:.1} }, neutre:{oui:.96,non:.04} },
 { id:"regime", q:"Régime moteur lu à la valise PENDANT le lancement ?", cout:2, det:"n3", unite:"tr/min",
   reps:[["zero","0 tr/min"],["bas","Moins de 150 tr/min"],["ok","150 tr/min ou plus"]], seuils:[[1,"zero"],[150,"bas"],[Infinity,"ok"]],
   pour:{ regime:{zero:.9,bas:.05,ok:.05}, lent:{bas:.8,ok:.15,zero:.05}, bat:{bas:.5,ok:.4,zero:.1}, alim_calc:{zero:.34,bas:.33,ok:.33} },
   neutre:{ok:.9,bas:.07,zero:.03}, seulement:"t" },
 { id:"pompe_bruit", q:"À la mise du contact, entend-on la pompe à carburant tourner 2 à 3 secondes (sous la banquette ou au réservoir) ?", cout:1, carb:"E",
   aide:"Moteur et radio coupés, porte ouverte. Une personne met le contact pendant qu'une autre écoute près du réservoir (banquette arrière ou trappe) : la pompe ronronne 2 à 3 s. Sinon : test actionneur pompe à la valise.",
   reps:[["oui","Oui"],["non","Non"]],
   pour:{ pompe_ess:{non:.85,oui:.15}, alim_calc:{non:.6,oui:.4}, antidem_inj:{non:.35,oui:.65} }, neutre:{oui:.88,non:.12} },
 { id:"pression_ess", q:"Pression d'essence (manomètre ou lecture au diag) au lancement ?", cout:3, carb:"E", det:"e2", unite:"bar",
   aide:"Brancher un manomètre sur la valve de la rampe (ou lire le paramètre « pression carburant » à la valise sur injection directe) et comparer à la valeur constructeur affichée plus bas dans l'appli.",
   reps:[["zero","Nulle"],["basse","Inférieure à la valeur constructeur"],["ok","Conforme"]],
   pour:{ pompe_ess:{zero:.8,basse:.2}, pression_ess:{basse:.8,zero:.1,ok:.1}, vide:{zero:.6,basse:.4}, alim_calc:{zero:.7,ok:.3} },
   neutre:{ok:.9,basse:.07,zero:.03} },
 { id:"etincelle", q:"Y a-t-il une étincelle (éclateur) ou un signal de commande des bobines au lancement ?", cout:2, carb:"E", det:"e3",
   reps:[["oui","Oui"],["non","Non"]],
   pour:{ allumage:{non:.9,oui:.1}, regime:{non:.85,oui:.15}, alim_calc:{non:.85,oui:.15}, antidem_inj:{oui:.6,non:.4} }, neutre:{oui:.92,non:.08} },
 { id:"inj_ess", q:"Les injecteurs sont-ils commandés au lancement (lampe témoin, oscilloscope) ?", cout:2, carb:"E", det:"e4",
   reps:[["oui","Oui"],["non","Non"]],
   pour:{ inj_ess:{non:.85,oui:.15}, antidem_inj:{non:.85,oui:.15}, regime:{non:.85,oui:.15}, alim_calc:{non:.9,oui:.1} }, neutre:{oui:.92,non:.08} },
 { id:"froid", q:"Le moteur démarre-t-il mieux à chaud, en insistant, ou avec beaucoup de fumée blanche ?", cout:1, carb:"D",
   aide:"Demander au client si la panne arrive surtout moteur froid. Au lancement, observer l'échappement : beaucoup de fumée blanche = gazole injecté mais pas brûlé (souvent préchauffage).",
   reps:[["oui","Oui, surtout à froid"],["non","Non, aucune différence"]],
   pour:{ prech:{oui:.8,non:.2}, bp:{oui:.35,non:.65}, inj_d:{oui:.4,non:.6} }, neutre:{non:.85,oui:.15} },
 { id:"bougies", q:"Préchauffage : alimentation et résistance des bougies ?", cout:2, carb:"D", det:"g2", unite:"Ω",
   reps:[["ok","Alimentées et toutes conformes"],["nok","Une bougie coupée ou pas d'alimentation"]],
   pour:{ prech:{nok:.85,ok:.15} }, neutre:{ok:.92,nok:.08} },
 { id:"bp", q:"Circuit basse pression : bulles d'air, filtre ou dépression anormale (amorçage) ?", cout:2, carb:"D", det:"g1",
   reps:[["nok","Oui : air, filtre colmaté ou dépression anormale"],["ok","Non, circuit BP correct"]],
   pour:{ bp:{nok:.85,ok:.15}, vide:{nok:.7,ok:.3} }, neutre:{ok:.9,nok:.1} },
 { id:"rail", q:"Pression de rail lue à la valise PENDANT le lancement ?", cout:2, carb:"D", det:"g3", unite:"bar",
   reps:[["basse","Moins de 200 bar (ou nulle)"],["ok","200 bar ou plus"]], seuils:[[200,"basse"],[Infinity,"ok"]],
   pour:{ hp:{basse:.9,ok:.1}, bp:{basse:.85,ok:.15}, vide:{basse:.9,ok:.1}, inj_d:{basse:.65,ok:.35}, regime:{basse:.7,ok:.3}, alim_calc:{basse:.5,ok:.5}, lent:{basse:.6,ok:.4} },
   neutre:{ok:.88,basse:.12} },
 { id:"retour", q:"Débit de retour (fuite) des injecteurs au lancement (test aux éprouvettes) ?", cout:3, carb:"D", det:"g4",
   reps:[["haut","Excessif sur un ou plusieurs injecteurs"],["ok","Normal"]],
   pour:{ inj_d:{haut:.85,ok:.15} }, neutre:{ok:.93,haut:.07} },
 { id:"bruit_rapide", q:"Le bruit du lancement est-il anormalement rapide et régulier (pas de « coups » de compression) ?", cout:1,
   aide:"Écouter le démarreur : normalement le régime « pompe » à chaque compression. Un bruit très rapide et régulier = pas de compression (courroie ou chaîne de distribution cassée, calage). Vérifier ensuite que l'arbre à cames tourne (bouchon de remplissage d'huile ou capot de distribution).",
   reps:[["oui","Oui"],["non","Non, bruit normal"]],
   pour:{ meca:{oui:.8,non:.2} }, neutre:{non:.95,oui:.05}, seulement:"t" }
];

/* ---------- Codes défaut : indices de départ ---------- */
const INDICES_CODES = [
  [/^P03(3[5-9])/, {regime:6}], [/^P03(4\d)|^P001[6-9]/, {meca:3, regime:2}],
  [/^P008[7-9]|^P009[0-4]|^P019[0-4]|^P000[1-4]|^P062[89]/, {hp:4, bp:3}],
  [/^P03(8[0-4])|^P06(7\d|8[0-4])/, {prech:6}], [/^P023[0-2]|^P062[7-9]/, {pompe_ess:5}],
  [/^P03(0\d|5\d|6[0-2])/, {allumage:4}], [/^P02(0\d|6\d|7[0-2])/, {inj_ess:3, inj_d:3}],
  [/^P056[0-3]/, {bat:3, lent:2}], [/^P061[5-7]/, {commande:5}], [/^P0633|^P1612|^B1\d{3}/, {antidem_dem:3, antidem_inj:4}],
  [/^U0(00[1-3]|1\d\d)/, {alim_calc:2}], [/^P0(46[0-4])/, {vide:2}]
];
const INDICES_LIBELLES = [
  [/préchauffage|bougie/i, {prech:5}], [/rail|haute pression|régulateur de (débit|pression)/i, {hp:4, bp:2}],
  [/vilebrequin|régime moteur|point mort haut/i, {regime:5}], [/antidémarrage|transpondeur|clé/i, {antidem_dem:3, antidem_inj:4}],
  [/pompe à carburant|pompe de gavage/i, {pompe_ess:4, bp:3}], [/démarreur/i, {commande:3, demarreur:3}],
  [/bobine|allumage/i, {allumage:4}], [/injecteur/i, {inj_ess:3, inj_d:3}], [/arbre à cames|calage/i, {meca:3}]
];

/* ---------- Description libre du mécanicien : mots-clés (règles fixes, pas d'IA) ---------- */
const INDICES_TEXTE = [
  [/\bclac|cliquet|claque/i, {demarreur:2, bat:1.5, cosse:1.5, cable:1.5}],
  [/lent|mou|peine|faibl/i, {bat:2, lent:2, cosse:1.3}],
  [/rien ne se passe|aucun bruit|ne fait rien|pas de bruit/i, {commande:2, antidem_dem:1.5, condition:1.5, cosse:1.5}],
  [/fum[ée]e blanche/i, {prech:3, inj_d:1.5}],
  [/[àa] froid|le matin|gel/i, {prech:2.5, bp:1.5}],
  [/panne s[eè]che|plus d.?(essence|gazole|carburant)|r[ée]serve|jauge/i, {vide:4}],
  [/plein|mauvais carburant|essence dans.*diesel|gazole dans/i, {vide:3, bp:2}],
  [/cl[ée]|badge|antid[ée]marr|transpondeur|cadenas/i, {antidem_dem:3, antidem_inj:3}],
  [/filtre|bulle|amor[çc]/i, {bp:3}],
  [/courroie|distribution|calage|cass/i, {meca:3}],
  [/compte.?tours|r[ée]gime.{0,10}0/i, {regime:3}],
  [/pompe/i, {pompe_ess:2, bp:1.5}],
  [/bougie|bobine|allumage|[ée]tincelle/i, {allumage:2.5, prech:1.5}],
  [/batterie|voyants? faible/i, {bat:2.5, cosse:1.5}],
  [/apr[eè]s (un |une )?(choc|accident)/i, {pompe_ess:2, alim_calc:1.5}]
];
function symptomeDepuisTexte(t){
  t = String(t||"").toLowerCase(); if(t.length<6) return null;
  const tourne = /tourne|lance|entra[iî]n/.test(t), ntourne = /ne tourne pas|tourne pas|rien ne se passe|clac|cliquet|d[ée]marreur ne/.test(t);
  if(/ne d[ée]marre|d[ée]marre pas|ne part pas|part pas|d[ée]marrage/.test(t)) return ntourne ? "demarreur" : (tourne ? "non_demarrage" : null);
  if(/ne tourne pas|d[ée]marreur/.test(t)) return "demarreur";
  if(/clim|ne refroidit|air chaud|pas de froid/.test(t)) return "clim";
  if(/batterie (se )?d[ée]charg|voyant (de )?(batterie|charge)|alternateur/.test(t)) return "charge";
  if(/calculateur|communique|multiplex|plusieurs voyants|r[ée]seau can/.test(t)) return "multiplexage";
  if(/brout|punch|tire pas|n.avance pas|manque de puissance|rat[ée]s|voyant moteur|voyant orange|perte de puissance|mode d[ée]grad|[àa]-?coups|ralenti|cale/.test(t)) return "voyant_moteur";
  if(/ne fonctionne pas|ne marche pas|l[eè]ve.?vitre|feu|phare|essuie|ventilat|klaxon|clignot/.test(t)) return "consommateur";
  return null;
}

/* ---------- Moteur de calcul ---------- */
function proba(q, pid, rep){
  const r = q.pour[pid] !== undefined ? q.pour[pid] : q.neutre;
  if(typeof r === "string") return rep===r ? .9 : .1/(q.reps.length-1);
  const v = r && r[rep]; return Math.max(v===undefined ? .02 : v, .02);
}
function normaliser(P){ const s=Object.values(P).reduce((a,b)=>a+b,0)||1; for(const k in P) P[k]/=s; return P; }

function creerMoteur(D){
  const {PANNES, QUESTIONS} = D;
  const groupeDe = id => PANNES[id].g || "";
  return {
  PANNES, QUESTIONS, id:D.id, nom:D.nom,
  /* Probabilités de départ : fréquence × véhicule × symptôme × codes × description × expérience */
  depart(ctx){
    const P = {};
    for(const [id,p] of Object.entries(PANNES)){
      if(ctx.carb && p.carb && p.carb!==ctx.carb){ continue; }
      let w = p.p;
      if(D.poidsSymptome) w *= D.poidsSymptome(ctx, id, p);
      (ctx.codes||[]).forEach(c=>{ (D.INDICES_CODES||[]).forEach(([re,b])=>{ if(re.test(c) && b[id]) w *= b[id]; }); });
      (ctx.libelles||[]).forEach(l=>{ (D.INDICES_LIBELLES||[]).forEach(([re,b])=>{ if(re.test(l) && b[id]) w *= b[id]; }); });
      if(ctx.texte) (D.INDICES_TEXTE||[]).forEach(([re,b])=>{ if(re.test(ctx.texte) && b[id]) w *= b[id]; });
      const e = (ctx.experience||{})[id]; if(e) w *= 1 + 2*e.moteur + .5*e.famille;   // apprentissage
      P[id] = w;
    }
    return normaliser(P);
  },
  /* Mise à jour après une réponse (null = je ne sais pas) */
  maj(P, qid, rep){
    if(!rep) return P;
    const q = QUESTIONS.find(x=>x.id===qid), N = {};
    for(const id in P) N[id] = P[id] * proba(q, id, rep);
    return normaliser(N);
  },
  /* Question qui apporte le plus d'information, divisée par sa difficulté */
  suivante(P, ctx, dejaPosees){
    const H = X => -Object.values(X).reduce((s,p)=>s+(p>0?p*Math.log2(p):0),0);
    const p1 = QUESTIONS.find(q=>q.premier && !dejaPosees.includes(q.id)); if(p1) return p1;
    const h0 = H(P); let best=null, bestScore=0;
    const groupe = Object.entries(P).reduce((g,[id,p])=>{ g[groupeDe(id)]=(g[groupeDe(id)]||0)+p; return g; },{});
    for(const q of QUESTIONS){
      if(dejaPosees.includes(q.id)) continue;
      if(q.carb && ctx.carb && q.carb!==ctx.carb) continue;
      if(q.seulement && (groupe[q.seulement]||0) < .15) continue;
      if(q.si && q.si.reduce((s,id)=>s+(P[id]||0),0) < .15) continue;
      let gain = h0;
      for(const [r] of q.reps){
        let pr = 0; const N = {};
        for(const id in P){ const x = P[id]*proba(q,id,r); N[id]=x; pr+=x; }
        if(pr>0){ normaliser(N); gain -= pr*H(N); }
      }
      const ex = D.expCout || [0.9, 0.6];
      const score = gain / Math.pow(q.cout, ctx.apprenti?ex[1]:ex[0]);
      if(gain > .03 && score > bestScore){ bestScore = score; best = q; }
    }
    return best;
  },
  classement(P){ return Object.entries(P).sort((a,b)=>b[1]-a[1]); },
  reponseDepuisValeur(q, v){
    if(!q.seuils || !isFinite(v)) return null;
    for(const [s,r] of q.seuils) if(v < s) return r;
    return q.seuils[q.seuils.length-1][1];
  }
  };
}
window.creerMoteurEnquete = creerMoteur;
window.ENQUETE = Object.assign(creerMoteur({ id:"demarrage", nom:"le moteur ne démarre pas", PANNES, QUESTIONS, INDICES_CODES, INDICES_LIBELLES, INDICES_TEXTE,
  poidsSymptome(ctx, id, p){
    if(ctx.symptome==="demarreur") return p.g==="nt" ? 1 : (id==="lent"?.5:.05);
    if(ctx.symptome==="non_demarrage") return p.g==="t" ? 1 : (id==="bat"?.4:.05);
    return 1;
  } }), { symptomeDepuisTexte });
window.ENQUETES = { demarrage: window.ENQUETE };
})();

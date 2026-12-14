/* =====================================================================
   ATLAS D'OSCILLOGRAMMES – dessins originaux (allure typique, pas une
   capture réelle). Pour chaque signal : réglage conseillé, un bon signal
   et un ou deux signaux défectueux avec leur interprétation.
   Méthode générale (proposition) : comparer à un signal de référence
   du constructeur quand il existe.
   ===================================================================== */
(function(){

/* f(t) avec t de 0 à 1 (largeur de l'écran) → tension en volts */
const PI2 = Math.PI*2;
const bruit = (t,k)=> (Math.sin(t*913.7*k)+Math.sin(t*577.3*k+1.3))*0.5;

/* capteur inductif : 30 dents par écran, trou (2 dents manquantes) au milieu */
function inductif(amp, opts){
  opts = opts||{};
  return t=>{
    const n = 36, x = t*n, dent = Math.floor(x), ph = x-dent;
    if(dent>=17 && dent<19) return opts.sansTrou ? amp*Math.sin(ph*PI2) : 0;   // dents manquantes
    if(opts.dentAbimee && dent===8) return amp*0.25*Math.sin(ph*PI2);
    let v = amp*Math.sin(ph*PI2);
    if(dent===19) v *= 1.6;  // grande alternance après le trou
    if(opts.parasite) v += 1.2*bruit(t,3);
    return v;
  };
}
function hall(haut, opts){
  opts = opts||{};
  return t=>{
    const n=36, x=t*n, dent=Math.floor(x), ph=x-dent;
    if(dent>=17 && dent<19 && !opts.sansTrou) return 0;
    if(opts.manque && (dent===7 || dent===26)) return 0;
    let v = ph<0.5 ? haut : 0;
    if(opts.parasite) v += 0.35*bruit(t,2);
    return v;
  };
}
/* injecteur essence commandé par la masse */
function injecteur(pic, tension0){
  return t=>{
    const u = (t*2)%1;              // 2 injections par écran
    if(u<0.15) return 12.5;
    if(u<0.40) return tension0;     // ouverture (mise à la masse)
    if(u<0.43) return 12.5 + (pic-12.5)*(1-(u-0.40)/0.03);   // pic de self
    if(u<0.50) return 12.5 + (pic>20? 4*Math.sin((u-0.43)*PI2*40)*Math.exp(-(u-0.43)*60):0);
    return 12.5;
  };
}
/* primaire de bobine */
function primaire(picV, combustion, dureeComb){
  return t=>{
    const u = (t*2)%1;
    if(u<0.12) return 12.5;
    if(u<0.35) return 1.0;                                     // temps de charge
    if(u<0.36) return picV;                                    // pic de rupture
    if(u<0.36+dureeComb) return combustion + 4*bruit(u,1);     // ligne de combustion
    if(u<0.36+dureeComb+0.08) return 12.5 + 18*Math.sin((u-0.36-dureeComb)*PI2*30)*Math.exp(-(u-0.36-dureeComb)*40);
    return 12.5;
  };
}
/* sonde lambda */
const lambdaOsc = (f,min,max)=> t => min + (max-min)*(0.5+0.5*Math.tanh(4*Math.sin(t*PI2*f)));
const lambdaStable = v => t => v + 0.02*Math.sin(t*PI2*2) + 0.01*bruit(t,1);
/* réseau CAN */
function can(ligne, defaut){
  return t=>{
    const bits = [0,1,1,0,1,0,0,1,0,1,1,1,0,0,1,0,1,0,1,1,0,1,0,0];
    const b = bits[Math.floor(t*bits.length)%bits.length];
    if(defaut==="h_bloque" && ligne==="H") return 2.5 + 0.05*bruit(t,2);
    if(defaut==="parasite") return (ligne==="H" ? (b?3.5:2.5) : (b?1.5:2.5)) + 0.45*bruit(t,4);
    return ligne==="H" ? (b?3.5:2.5) : (b?1.5:2.5);
  };
}
/* ondulation de charge (couplage AC) */
function ondulation(diodeHS){
  return t=>{
    const x = t*18, k = Math.floor(x), ph = x-k;
    let v = 0.25*Math.abs(Math.sin(ph*Math.PI)) - 0.16;
    if(diodeHS && k%3===2) v = -0.45 + 0.1*ph;
    return v;
  };
}

/* ---------- L'atlas ---------- */
const ATLAS = {
  ckp_ind: { titre:"Capteur de régime inductif (2 fils)", reglage:"Calibre 5 V/div (augmenter si besoin), base de temps 10 à 20 ms/div, au lancement ou au ralenti",
    min:-12, max:12, unite:"V",
    bon:{ f:inductif(6), texte:"Signal alternatif régulier, amplitude identique sur chaque dent ; le « trou » (dents manquantes) revient à chaque tour avec une grande alternance juste après." },
    mauvais:[ {f:inductif(1.2), texte:"Amplitude trop faible : entrefer trop grand, capteur encrassé (limaille) ou capteur fatigué. Le calculateur peut ne pas « voir » le régime au lancement."},
              {f:inductif(6,{dentAbimee:true, parasite:true}), texte:"Dent qui « s'écrase » et parasites : cible abîmée ou faisceau qui capte des parasites (blindage, cheminement près des câbles d'allumage)."} ] },
  ckp_hall: { titre:"Capteur de régime / d'arbre à cames à effet Hall (3 fils)", reglage:"Calibre 2 V/div, base de temps 10 à 20 ms/div, sonde sur le fil signal, masse sur le − batterie",
    min:-1, max:7, unite:"V",
    bon:{ f:hall(5), texte:"Créneaux nets de 0 à 5 V (ou 0 à 12 V selon le capteur), fronts droits, le trou de repère revient à chaque tour." },
    mauvais:[ {f:hall(2.2,{parasite:true}), texte:"Niveau haut trop bas et bruité : alimentation du capteur faible, mauvaise masse ou résistance dans le fil signal."},
              {f:hall(5,{manque:true}), texte:"Créneaux qui manquent : faux contact, cible encrassée ou capteur défaillant à chaud. Bouger le faisceau pendant la mesure."} ] },
  inj_ess: { titre:"Injecteur essence (commande par la masse)", reglage:"Calibre 20 V/div, base de temps 1 à 2 ms/div, sonde sur le fil de commande (côté calculateur)",
    min:-5, max:85, unite:"V",
    bon:{ f:injecteur(70, 0.3), texte:"Tension batterie au repos, chute à environ 0 V pendant l'ouverture (temps d'injection), puis pic de self (souvent 40 à 80 V) à la fermeture." },
    mauvais:[ {f:injecteur(12.5, 0.3), texte:"Pas de pic à la fermeture : bobinage de l'injecteur coupé ou en court-circuit (mesurer sa résistance)."},
              {f:injecteur(60, 6), texte:"La tension ne descend pas à 0 V pendant l'ouverture : mauvaise masse du calculateur ou étage de commande fatigué."} ] },
  bobine_prim: { titre:"Primaire de bobine d'allumage", reglage:"Calibre 50 à 100 V/div, base de temps 1 à 2 ms/div, sonde sur la commande primaire (bobine classique ou jumostatique)",
    min:-10, max:300, unite:"V",
    bon:{ f:primaire(360, 45, 0.12), texte:"Temps de charge (tension proche de 0 V), pic de rupture de plusieurs centaines de volts, ligne de combustion stable d'environ 1 à 2 ms, puis oscillations qui s'amortissent." },
    mauvais:[ {f:primaire(400, 80, 0.04), texte:"Ligne de combustion haute et très courte : écartement de bougie trop grand, bougie usée ou mélange trop pauvre sur ce cylindre."},
              {f:primaire(140, 20, 0.2), texte:"Pic de rupture faible et combustion longue : bougie encrassée ou court-circuit à la masse (fuite d'isolant). Comparer avec les autres cylindres."} ] },
  lambda_amont: { titre:"Sonde lambda amont (binaire, avant catalyseur)", reglage:"Calibre 0,2 V/div, base de temps 1 s/div, moteur chaud à environ 2 000 tr/min",
    min:0, max:1, unite:"V",
    bon:{ f:lambdaOsc(14,0.1,0.85), texte:"Oscillation régulière entre environ 0,1 V (pauvre) et 0,9 V (riche), plusieurs fois par seconde : la régulation fonctionne." },
    mauvais:[ {f:lambdaOsc(3,0.3,0.6), texte:"Oscillation lente et de faible amplitude : sonde paresseuse (vieillie, encrassée). Souvent codes P0133 / P0171."},
              {f:lambdaStable(0.12), texte:"Bloquée vers 0,1 V : mélange pauvre (prise d'air, débit d'injecteur) ou sonde HS. Faire le test d'enrichissement."} ] },
  lambda_aval: { titre:"Sonde lambda aval (après catalyseur)", reglage:"Calibre 0,2 V/div, base de temps 1 s/div, en même temps que la sonde amont si l'oscilloscope a 2 voies",
    min:0, max:1, unite:"V",
    bon:{ f:lambdaStable(0.65), texte:"Tension presque stable vers 0,6 à 0,7 V pendant que la sonde amont oscille : le catalyseur stocke l'oxygène et fait son travail." },
    mauvais:[ {f:lambdaOsc(14,0.15,0.8), texte:"La sonde aval recopie la sonde amont : catalyseur inefficace (code P0420 / P0430). Vérifier d'abord l'absence de fuite d'échappement et de raté d'allumage."} ] },
  can_h: { titre:"Réseau CAN – fil CAN H", reglage:"Calibre 1 V/div, base de temps 20 à 50 µs/div, 2 voies (CAN H et CAN L), masse sur le − batterie, contact mis",
    min:0, max:5, unite:"V",
    bon:{ f:can("H"), texte:"Au repos 2,5 V ; pendant la communication CAN H monte vers 3,5 V en même temps que CAN L descend vers 1,5 V (signaux en miroir)." },
    mauvais:[ {f:can("H","h_bloque"), texte:"CAN H bloqué à 2,5 V (ou à 0 V / 12 V) : fil coupé, en court-circuit, ou calculateur qui bloque le réseau. Débrancher les calculateurs un par un."},
              {f:can("H","parasite"), texte:"Signal très bruité : résistances de terminaison incorrectes (mesurer environ 60 Ω entre CAN H et CAN L, batterie débranchée), fils non torsadés ou raccord défectueux."} ] },
  alternateur: { titre:"Ondulation de l'alternateur", reglage:"Couplage AC, calibre 0,2 à 0,5 V/div, base de temps 2 ms/div, moteur à 1 500 tr/min avec des consommateurs",
    min:-0.6, max:0.4, unite:"V",
    bon:{ f:ondulation(false), texte:"Petites bosses régulières et identiques : redressement correct par toutes les diodes." },
    mauvais:[ {f:ondulation(true), texte:"Une bosse sur trois s'effondre : diode coupée ou phase du stator coupée. L'alternateur débite moins et la batterie se décharge."} ] }
};

/* étape (details.js) → oscillogrammes à afficher */
const PAR_ETAPE = { n3:["ckp_ind","ckp_hall"], e3:["bobine_prim"], e4:["inj_ess"], m4:["lambda_amont","lambda_aval"], x4:["can_h"], c1:["alternateur"] };

function svg(f, min, max, couleur, unite){
  const W=320, H=150, N=480;
  let d="";
  for(let i=0;i<=N;i++){
    const t=i/N, v=f(t);
    const y = H - (Math.max(min,Math.min(max,v))-min)/(max-min)*(H-10) - 5;
    d += (i?"L":"M")+(t*W).toFixed(1)+" "+y.toFixed(1);
  }
  let grille="";
  for(let i=1;i<10;i++) grille+=`<line x1="${i*W/10}" y1="0" x2="${i*W/10}" y2="${H}"/>`;
  for(let i=1;i<6;i++)  grille+=`<line x1="0" y1="${i*H/6}" x2="${W}" y2="${i*H/6}"/>`;
  const y0 = (min<0 && max>0) ? H - (0-min)/(max-min)*(H-10) - 5 : null;
  return `<svg viewBox="0 0 ${W} ${H}" class="osc-svg" role="img" aria-label="oscillogramme">
    <rect width="${W}" height="${H}" fill="#0d1b14"/>
    <g stroke="#24402f" stroke-width="1">${grille}</g>
    ${y0!==null?`<line x1="0" y1="${y0}" x2="${W}" y2="${y0}" stroke="#4d7a5e" stroke-dasharray="4 3"/><text x="4" y="${y0-3}" fill="#7fb08f" font-size="10">0 ${unite}</text>`:""}
    <path d="${d}" fill="none" stroke="${couleur}" stroke-width="2" stroke-linejoin="round"/>
  </svg>`;
}

window.OSCILLO = {
  ATLAS, PAR_ETAPE,
  html(cle, sansTitre){
    const a = ATLAS[cle]; if(!a) return "";
    const esc = s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    return `<div class="osc">
      ${sansTitre?"":`<div class="osc-t">📈 ${esc(a.titre)}</div>`}
      <div class="petitxt">Réglage conseillé : ${esc(a.reglage)}</div>
      <div class="osc-cas bon"><div class="osc-l">✔ Bon signal</div>${svg(a.bon.f,a.min,a.max,"#4ade80",a.unite)}<p>${esc(a.bon.texte)}</p></div>
      ${a.mauvais.map(m=>`<div class="osc-cas mauvais"><div class="osc-l">✖ Signal défectueux</div>${svg(m.f,a.min,a.max,"#f87171",a.unite)}<p>${esc(m.texte)}</p></div>`).join("")}
      <div class="petitxt">Allure typique dessinée pour l'apprentissage, pas une capture réelle : comparer aussi au signal de référence du constructeur.</div>
    </div>`;
  },
  pourEtape(id){ return (PAR_ETAPE[id]||[]).map(k=>this.html(k)).join(""); }
};
})();

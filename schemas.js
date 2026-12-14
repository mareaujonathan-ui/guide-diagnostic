/* =====================================================================
   SCHÉMAS DE CIRCUITS avec points de mesure numérotés.
   Schémas de principe dessinés pour l'apprentissage (proposition) :
   le câblage réel, les couleurs de fils et les numéros de broches sont
   sur le schéma électrique du constructeur.
   ===================================================================== */
(function(){

const C = { fil:"#1f2937", plus:"#dc2626", masse:"#2563eb", sig:"#16a34a", txt:"#111827", boite:"#f3f4f6" };

function boite(x,y,w,h,t,sous){
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${C.boite}" stroke="${C.fil}" stroke-width="1.6"/>
    <text x="${x+w/2}" y="${y+h/2+(sous?-2:4)}" text-anchor="middle" font-size="11" font-weight="700" fill="${C.txt}">${t}</text>
    ${sous?`<text x="${x+w/2}" y="${y+h/2+11}" text-anchor="middle" font-size="9" fill="#4b5563">${sous}</text>`:""}`;
}
const fil = (pts,coul,ep)=>`<polyline points="${pts.map(p=>p.join(",")).join(" ")}" fill="none" stroke="${coul||C.fil}" stroke-width="${ep||2}" stroke-linejoin="round"/>`;
const borne = (x,y,t,dx,dy)=>`<circle cx="${x}" cy="${y}" r="3" fill="#fff" stroke="${C.fil}" stroke-width="1.4"/><text x="${x+(dx||5)}" y="${y+(dy||-5)}" font-size="9" font-weight="700" fill="${C.txt}">${t}</text>`;
const masse = (x,y)=>`<line x1="${x}" y1="${y}" x2="${x}" y2="${y+6}" stroke="${C.masse}" stroke-width="2"/><line x1="${x-8}" y1="${y+6}" x2="${x+8}" y2="${y+6}" stroke="${C.masse}" stroke-width="2"/><line x1="${x-5}" y1="${y+9}" x2="${x+5}" y2="${y+9}" stroke="${C.masse}" stroke-width="2"/><line x1="${x-2}" y1="${y+12}" x2="${x+2}" y2="${y+12}" stroke="${C.masse}" stroke-width="2"/>`;
const pt = (n,x,y)=>`<circle cx="${x}" cy="${y}" r="9" fill="#f59e0b" stroke="#fff" stroke-width="1.5"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${n}</text>`;
const txt = (x,y,t,c,s)=>`<text x="${x}" y="${y}" font-size="${s||9}" fill="${c||'#4b5563'}">${t}</text>`;
const batterie = (x,y)=>`<rect x="${x}" y="${y}" width="56" height="34" rx="4" fill="#fff" stroke="${C.fil}" stroke-width="1.6"/>
  <text x="${x+28}" y="${y+22}" text-anchor="middle" font-size="11" font-weight="700">12 V</text>
  <text x="${x+8}" y="${y-3}" font-size="11" font-weight="800" fill="${C.plus}">+</text><text x="${x+44}" y="${y-3}" font-size="12" font-weight="800" fill="${C.masse}">−</text>`;

const SCHEMAS = {
 demarrage: { titre:"Circuit de démarrage",
  svg:()=>`
   ${batterie(20,150)}
   ${fil([[30,150],[30,40],[300,40],[300,120]],C.plus,3)}${txt(140,34,"câble de puissance (borne 30)")}
   ${boite(255,120,90,52,"Démarreur","solénoïde + moteur")}
   ${borne(300,120,"30",6,-4)}${borne(262,146,"50",-18,-6)}
   ${fil([[66,184],[66,192]],C.masse,3)}${masse(66,192)}${txt(80,203,"masse")}
   ${fil([[300,172],[300,192]],C.masse,3)}${masse(300,192)}${txt(312,198,"carter")}
   ${boite(120,95,70,40,"Relais","démarreur")}
   ${fil([[30,70],[100,70],[100,105],[120,105]],C.plus)}${txt(36,64,"fusible")}
   ${fil([[190,115],[230,115],[230,146],[262,146]],C.sig)}${txt(196,108,"87 → fil 50")}
   ${boite(120,170,70,34,"Contacteur","clé / bouton")}
   ${fil([[155,170],[155,135]],C.sig)}
   ${pt(1,20,150)}${pt(2,330,112)}${pt(3,262,166)}${pt(4,280,205)}${pt(5,206,128)}`,
  points:[
   ["1","Tension batterie : entre plot + et plot − (au repos > 12,4 V ; au lancement ≥ 9,6 V)","d2"],
   ["2","Chute de tension câble + : entre plot + batterie et borne 30 du démarreur, pendant le lancement (≤ 0,5 V)","d5"],
   ["3","Commande : entre borne 50 et masse, pendant l'action sur la clé (> 10,5 V)","d8"],
   ["4","Chute de tension masse : entre plot − batterie et carter du démarreur, pendant le lancement (≤ 0,5 V)","d6"],
   ["5","Relais : entre sortie 87 du relais et masse, clé sur démarrage (tension batterie)","d10"] ] },

 charge: { titre:"Circuit de charge",
  svg:()=>`
   ${batterie(24,140)}
   ${boite(240,110,100,56,"Alternateur","B+ / D+ ou LIN")}
   ${borne(250,118,"B+",-22,-4)}${borne(330,118,"D+",4,-6)}
   ${fil([[34,140],[34,60],[250,60],[250,118]],C.plus,3)}${txt(90,54,"câble de charge (B+)")}
   ${fil([[34,80],[150,80]],C.plus)}${boite(150,68,60,26,"Témoin","de charge")}${fil([[210,80],[330,80],[330,118]],C.sig)}
   ${fil([[70,174],[70,182]],C.masse,3)}${masse(70,182)}${txt(84,193,"masse batterie")}
   ${fil([[290,166],[290,190]],C.masse,3)}${masse(290,190)}${txt(302,198,"masse")}
   ${pt(1,24,140)}${pt(2,250,100)}${pt(3,268,200)}`,
  points:[
   ["1","Tension de charge : entre plot + et plot − batterie, moteur à 2 000 tr/min (environ 13,5 à 14,8 V selon le véhicule)","c1"],
   ["2","Chute de tension câble de charge : entre borne B+ de l'alternateur et plot + batterie, moteur tournant, consommateurs allumés (≤ 0,5 V)","c3"],
   ["3","Chute de tension masse : entre carter de l'alternateur et plot − batterie, mêmes conditions (≤ 0,2 V)","c3"] ] },

 relais: { titre:"Relais (4 ou 5 broches)",
  svg:()=>`
   <rect x="110" y="40" width="140" height="150" rx="8" fill="#fff" stroke="${C.fil}" stroke-width="1.8"/>
   <rect x="130" y="70" width="34" height="70" rx="3" fill="${C.boite}" stroke="${C.fil}"/>${txt(132,155,"bobine",C.txt,10)}
   ${fil([[147,70],[147,55],[60,55]],C.sig)}${borne(60,55,"86",-20,4)}
   ${fil([[147,140],[147,175],[60,175]],C.sig)}${borne(60,175,"85",-20,4)}
   ${fil([[300,55],[215,55],[215,90]])}${borne(300,55,"30",6,4)}
   <line x1="215" y1="90" x2="232" y2="122" stroke="${C.fil}" stroke-width="2.2"/>
   ${fil([[232,128],[232,140],[300,140]])}${borne(300,140,"87",6,4)}
   ${fil([[205,128],[205,175],[300,175]],"#9ca3af")}${borne(300,175,"87a",6,4)}
   ${txt(176,124,"contact")}
   ${pt(1,40,115)}${pt(2,320,98)}`,
  points:[
   ["1","Bobine : entre 85 et 86 (relais déposé : 50 à 120 Ω ; en place : tension de commande quand le relais doit coller)","d10"],
   ["2","Contact : entre 30 et 87 (relais alimenté : continuité, moins de 1 Ω ; au repos : circuit ouvert). 87a : fermé au repos","d10"] ] },

 capteur3: { titre:"Capteur à 3 fils (pression, position, effet Hall)",
  svg:()=>`
   <rect x="20" y="50" width="110" height="140" rx="6" fill="${C.boite}" stroke="${C.fil}" stroke-width="1.6"/><text x="75" y="68" text-anchor="middle" font-size="11" font-weight="700">Calculateur</text>
   ${txt(30,92,"+5 V",C.plus,10)}${txt(30,130,"signal",C.sig,10)}${txt(30,168,"masse capteur",C.masse,10)}
   ${boite(250,60,74,130,"Capteur","")}
   ${fil([[130,88],[250,88]],C.plus)}${borne(130,88,"",0,0)}${borne(250,88,"1",-12,-6)}
   ${fil([[130,126],[250,126]],C.sig)}${borne(130,126,"",0,0)}${borne(250,126,"2",-12,-6)}
   ${fil([[130,164],[250,164]],C.masse)}${borne(130,164,"",0,0)}${borne(250,164,"3",-12,-6)}
   ${txt(150,80,"alimentation")}${txt(150,118,"retour signal")}${txt(150,156,"masse")}
   ${pt(1,340,88)}${pt(2,340,126)}${pt(3,190,184)}`,
  points:[
   ["1","Alimentation : connecteur branché, entre broche +5 V et broche masse capteur (environ 5 V)","m3"],
   ["2","Signal : entre broche signal et broche masse capteur ; doit varier avec la grandeur mesurée (pression, position…)","m3b"],
   ["3","Qualité de la masse : entre broche masse capteur et plot − batterie (≤ 0,1 V)","m3"] ] },

 inductif: { titre:"Capteur de régime inductif (2 fils)",
  svg:()=>`
   ${boite(20,70,110,100,"Calculateur","entrée régime")}
   <circle cx="285" cy="120" r="34" fill="none" stroke="${C.fil}" stroke-width="2" stroke-dasharray="6 4"/>${txt(258,170,"cible (couronne)")}
   ${boite(210,95,44,50,"Capt.","")}
   ${fil([[130,105],[210,105]],C.sig)}${fil([[130,135],[210,135]],C.masse)}
   ${borne(210,105,"1",-12,-6)}${borne(210,135,"2",-12,14)}
   ${txt(140,98,"signal")}${txt(140,150,"retour")}
   ${pt(1,170,80)}${pt(2,232,180)}`,
  points:[
   ["1","Signal : oscilloscope entre broche signal et masse, au lancement (signal alternatif, voir l'atlas)","n3"],
   ["2","Résistance : connecteur débranché, entre les 2 broches côté capteur (souvent 200 à 1 200 Ω)","n3"] ] },

 injecteur: { titre:"Injecteur commandé par la masse",
  svg:()=>`
   ${boite(20,40,90,40,"Relais","principal")}
   ${boite(240,40,90,60,"Injecteur","bobinage")}
   ${boite(240,150,90,50,"Calculateur","étage de commande")}
   ${fil([[110,60],[240,60]],C.plus)}${txt(118,52,"+12 V (contact mis)")}
   ${fil([[285,100],[285,150]],C.sig)}${txt(196,128,"commande (masse)")}
   ${fil([[285,200],[285,206]],C.masse)}${masse(285,206)}
   ${pt(1,222,44)}${pt(2,300,125)}${pt(3,222,92)}`,
  points:[
   ["1","Alimentation : entre broche + de l'injecteur et masse, contact mis (tension batterie)","e4"],
   ["2","Commande : oscilloscope entre broche de commande et masse, au lancement (voir l'atlas : chute à 0 V puis pic de self)","e4"],
   ["3","Bobinage : connecteur débranché, entre les 2 broches de l'injecteur (essence : environ 12 à 17 Ω ou 2 à 5 Ω)","e4"] ] },

 can: { titre:"Réseau CAN",
  svg:()=>`
   ${fil([[20,80],[340,80]],"#ea580c",2.5)}${txt(24,72,"CAN H","#ea580c",10)}
   ${fil([[20,140],[340,140]],"#0891b2",2.5)}${txt(24,160,"CAN L","#0891b2",10)}
   ${boite(30,92,46,36,"120 Ω","")}${fil([[53,80],[53,92]])}${fil([[53,128],[53,140]])}
   ${boite(284,92,46,36,"120 Ω","")}${fil([[307,80],[307,92]])}${fil([[307,128],[307,140]])}
   ${boite(110,170,70,34,"Calculateur","moteur")}${fil([[130,80],[130,170]],"#ea580c")}${fil([[160,140],[160,170]],"#0891b2")}
   ${boite(200,20,70,34,"Calculateur","BSI / habitacle")}${fil([[220,54],[220,80]],"#ea580c")}${fil([[250,54],[250,140]],"#0891b2")}
   ${boite(210,170,80,34,"Prise diag","6 = H, 14 = L")}${fil([[235,80],[235,170]],"#ea580c")}${fil([[265,140],[265,170]],"#0891b2")}
   ${pt(1,200,110)}${pt(2,310,190)}`,
  points:[
   ["1","Résistance de terminaison : batterie débranchée, entre broche 6 (CAN H) et broche 14 (CAN L) de la prise diag (environ 60 Ω = deux 120 Ω en parallèle ; 120 Ω = une terminaison coupée)","x3"],
   ["2","Tensions : contact mis, entre broche 6 et masse (environ 2,5 à 3,5 V) puis broche 14 et masse (environ 1,5 à 2,5 V) ; à l'oscilloscope, signaux en miroir","x4"] ] }
};

const PAR_ETAPE = { d2:["demarrage"], d2b:["demarrage"], d4:["demarrage"], d5:["demarrage"], d6:["demarrage"], d8:["demarrage"], d10:["relais","demarrage"],
  c1:["charge"], c3:["charge"], m3:["capteur3"], m3b:["capteur3"], n3:["inductif"], e4:["injecteur"], x3:["can"], x4:["can"] };

window.SCHEMAS = {
  SCHEMAS, PAR_ETAPE,
  html(cle, etape, sansTitre){
    const s = SCHEMAS[cle]; if(!s) return "";
    const esc = t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    return `<div class="sch">
      ${sansTitre?"":`<div class="osc-t">🔌 ${esc(s.titre)}</div>`}
      <svg viewBox="0 0 360 225" class="sch-svg" role="img" aria-label="schéma ${esc(s.titre)}" font-family="system-ui,sans-serif">${s.svg()}</svg>
      <ol class="sch-pts">${s.points.map(([n,t,e])=>`<li class="${etape&&e===etape?"ici":""}"><span class="sch-n">${n}</span>${esc(t)}${etape&&e===etape?" <b>← contrôle en cours</b>":""}</li>`).join("")}</ol>
      <div class="petitxt">Schéma de principe (proposition) : câblage réel, couleurs de fils et numéros de broches sur le schéma électrique du constructeur.</div>
    </div>`;
  },
  pourEtape(id){ return (PAR_ETAPE[id]||[]).map(k=>this.html(k,id)).join(""); }
};
})();

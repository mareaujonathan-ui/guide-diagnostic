/* ===================== Stockage local ===================== */
const LS = {
  get(k, def){ try{ const v = localStorage.getItem("gd_"+k); return v===null?def:JSON.parse(v);}catch(e){return def;} },
  set(k, v){ try{ localStorage.setItem("gd_"+k, JSON.stringify(v)); }catch(e){} }
};
const esc = s => String(s==null?"":s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $ = id => document.getElementById(id);
const norm = s => String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const famille = m => ((String(m||"").toUpperCase().match(/^[A-Z]+\d+/)||[String(m||"").toUpperCase()])[0]);

/* ===================== État ===================== */
let cfg = LS.get("cfg", { url:"", nom:"", mode:"apprenti" });
let parc = LS.get("parc", null) || window.PARC.slice();
let valeurs = LS.get("valeurs", {});        // saisies formateurs : valeurs[vehicule][cle]
let codesPerso = LS.get("codesPerso", {});  // codesPerso[vehicule][code] = {libelle, source}
let historique = LS.get("historique", []);  // diagnostics de cet appareil
let experience = LS.get("experience", []);  // diagnostics partagés (feuille Google)
let formateurOK = false, codeFormateur = "";
let diag = null;
let brouillon = LS.get("brouillon", {});    // formulaire de départ

function enregistrerCfg(){ LS.set("cfg", cfg); $("badgeMode").textContent = cfg.mode==="atelier" ? "Atelier" : "Apprenti"; }
function toast(msg){ const t=document.createElement("div"); t.className="toast"; t.textContent=msg; document.body.appendChild(t); setTimeout(()=>t.remove(),2800); }

/* ===================== Google (Apps Script) ===================== */
async function apiGet(action){ const r = await fetch(cfg.url+"?action="+encodeURIComponent(action)); return r.json(); }
async function apiPost(obj){ const r = await fetch(cfg.url,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(obj)}); return r.json(); }
async function synchroniser(silencieux){
  if(!cfg.url) return;
  try{
    const d = await apiGet("donnees");
    if(d && d.ok){
      if(Array.isArray(d.valeurs)){ const v={}; d.valeurs.forEach(x=>{(v[x.vehicule]=v[x.vehicule]||{})[x.cle]={valeur:x.valeur,source:x.source,maj:x.maj};}); valeurs=v; LS.set("valeurs",valeurs); }
      if(Array.isArray(d.codes)){ const c={}; d.codes.forEach(x=>{(c[x.vehicule]=c[x.vehicule]||{})[x.code]={libelle:x.libelle,source:x.source};}); codesPerso=c; LS.set("codesPerso",codesPerso); }
      if(Array.isArray(d.vehicules) && d.vehicules.length){
        d.vehicules.forEach(x=>{ if(!parc.find(p=>p.label===x.label)) parc.push(x); }); LS.set("parc",parc);
      }
      if(Array.isArray(d.experience)){ experience=d.experience; LS.set("experience",experience); }
      if(!silencieux) toast("Données à jour");
    }
  }catch(e){ if(!silencieux) toast("Pas de connexion à la feuille Google"); }
  for(const h of historique.filter(h=>!h.envoye)){
    try{ const r=await apiPost(Object.assign({action:"diag"},h)); if(r&&r.ok) h.envoye=true; }catch(e){ break; }
  }
  LS.set("historique",historique);
}

/* ===================== Demandes d'information à l'administrateur ===================== */
let demandesEnvoyees = LS.get("demandes", {});
async function demander(type, element, detail){
  if(!diag || !diag.vehicule) return;
  const v = diag.vehicule;
  const cle = [type, element, v.moteur||v.label].join("|");
  if(demandesEnvoyees[cle]) return;
  demandesEnvoyees[cle] = Date.now(); LS.set("demandes", demandesEnvoyees);
  const d = { action:"demande", type, element, detail:detail||"", vehicule:v.label, immat:v.immat||"", vin:v.vin||"", moteur:v.moteur||"", technicien:cfg.nom||"" };
  if(!cfg.url) return;
  try{ await apiPost(d); }catch(e){ delete demandesEnvoyees[cle]; LS.set("demandes", demandesEnvoyees); }
}

/* Confirmation dans la page (pas de fenêtre du navigateur qui bloque l'écran tactile) */
function confirmer(msg, oui, non){
  return new Promise(res=>{
    const o=document.createElement("div"); o.className="confirmeur";
    o.innerHTML=`<div class="carte"><p style="font-size:19px;margin:0 0 14px">${esc(msg)}</p><div class="ligne"><button class="btn" data-r="1">${esc(oui||"Oui")}</button><button class="btn sec" data-r="0">${esc(non||"Non, rester")}</button></div></div>`;
    o.onclick=ev=>{ const b=ev.target.closest("button[data-r]"); if(!b && ev.target!==o) return; o.remove(); res(!!b && b.dataset.r==="1"); };
    document.body.appendChild(o); o.querySelector("button[data-r='0']").focus();
  });
}
/* ===================== Navigation ===================== */
let ecranCourant="accueil";
function aller(e){
  ecranCourant=e;
  document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("actif",b.dataset.ecran===e));
  ({accueil:ecranAccueil, analyse:ecranAnalyse, etape:ecranEtape, historique:ecranHistorique, valeurs:ecranValeurs, reglages:ecranReglages})[e]();
  window.scrollTo(0,0);
}
document.querySelectorAll("nav button").forEach(b=>b.onclick=async ()=>{
  if(diag && (ecranCourant==="etape") && !(await confirmer("Quitter le diagnostic en cours ? Il ne sera pas enregistré.","Quitter","Non, continuer"))) return;
  if(ecranCourant==="etape") diag=null;
  aller(b.dataset.ecran);
});

/* ===================== Véhicule ===================== */
function trouverVehicule(saisie){
  const n = norm(saisie); if(n.length<4) return null;
  return parc.find(p => (p.immat && norm(p.immat)===n) || (p.vin && norm(p.vin)===n) || norm(p.label).startsWith(n) || p.label===saisie) || null;
}
function vehiculeCourant(){
  const b = brouillon;
  const p = trouverVehicule(b.ident||"");
  if(p) return Object.assign({horsParc:false}, p);
  if(!b.ident && !b.manuel) return null;
  const n = norm(b.ident);
  const estVin = n.length===17;
  const immat = estVin ? "" : (b.ident||"").toUpperCase().trim();
  const vin = estVin ? n : norm(b.vin||"");
  const modele = [b.marque, b.modele].filter(Boolean).join(" ");
  const moteur = (b.moteur||"").toUpperCase().trim();
  return { horsParc:true, immat, vin, moteur, carb:b.carb||"", marque:b.marque||"", modele:b.modele||"", annee:b.annee||"",
    label: `${immat || (vin?"VIN "+vin:"sans immat.")} – ${modele || "véhicule hors parc"}${b.annee?" ("+b.annee+")":""}${moteur?" – "+moteur:""}` };
}
function valeurPour(veh, cle){
  const v=(valeurs[veh]||{})[cle]; if(v && v.valeur) return v;
  const d=((window.VALEURS_DEFAUT||{})[veh]||{})[cle]; if(d) return d;
  const pv=parc.find(p=>p.label===veh); const m = pv ? pv.moteur : (diag&&diag.vehicule&&diag.vehicule.label===veh ? diag.vehicule.moteur : "");
  const vm=((window.VALEURS_MOTEUR||{})[String(m||"").toUpperCase()]||{})[cle];
  return vm ? Object.assign({moteur:true}, vm) : undefined;
}

/* ===================== Accueil : nouveau diagnostic ===================== */
function ecranAccueil(){
  const b = brouillon;
  $("app").innerHTML = `
    <div class="carte">
      <div class="bascule" id="bascMode">
        <button data-m="apprenti" class="${cfg.mode!=="atelier"?"on":""}">Mode Apprenti</button>
        <button data-m="atelier" class="${cfg.mode==="atelier"?"on":""}">Mode Atelier</button>
      </div>
      <label class="champ" for="txtNom">Ton nom</label>
      <input id="txtNom" value="${esc(cfg.nom)}" placeholder="Prénom NOM">
    </div>

    <h2>1. Le véhicule</h2>
    <div class="carte">
      <label class="champ" style="margin-top:0" for="ident">Immatriculation ou numéro VIN</label>
      <input id="ident" list="listeParc" value="${esc(b.ident||"")}" placeholder="ex. FJ-254-ZL ou VF3…" autocomplete="off" autocapitalize="characters">
      <datalist id="listeParc">${parc.map(p=>`<option value="${esc(p.label)}">`).join("")}</datalist>
      <div id="vehInfo"></div>
      <button class="btn sec petit" id="manuel" style="margin-top:10px">Pas de plaque / saisir le véhicule à la main</button>
    </div>

    <h2>2. L'effet client</h2>
    <div class="carte">
      <label class="champ" style="margin-top:0" for="effet">Ce que dit le client / ce que tu constates</label>
      <textarea id="effet" placeholder="ex. le moteur tourne mais ne démarre pas, depuis ce matin, voyant moteur allumé">${esc(b.effet||"")}</textarea>
      <label class="champ">Symptôme le plus proche</label>
      <div class="grille" id="grilleSym">
        ${window.ARBRES.map(a=>`<button class="symptome ${b.symptome===a.id?"choisi":""}" data-a="${a.id}">
          <div class="sys">${esc(a.systeme)}</div><div class="t">${esc(a.titre)}</div><div class="s">${esc(a.sous)}</div></button>`).join("")}
      </div>
    </div>

    <h2>3. Les codes défauts</h2>
    <div class="carte">
      <label class="champ" style="margin-top:0" for="codes">Codes lus à la valise (laisser vide s'il n'y en a pas)</label>
      <textarea id="codes" placeholder="ex. P0335 31  P0562" style="min-height:60px">${esc(b.codes||"")}</textarea>
      <div id="codesInfo"></div>
    </div>

    <button class="btn vert" id="lancer">Lancer le diagnostic</button>`;

  document.querySelectorAll("#bascMode button").forEach(x=>x.onclick=()=>{ cfg.mode=x.dataset.m; enregistrerCfg(); ecranAccueil(); });
  $("txtNom").onchange = e=>{ cfg.nom=e.target.value.trim(); enregistrerCfg(); };
  const majVeh = ()=>{
    b.ident = $("ident").value; LS.set("brouillon",b);
    const p = trouverVehicule(b.ident);
    if(p){
      $("vehInfo").innerHTML = `<div class="info i-officiel"><b>${p.ajoute?"Véhicule déjà enregistré":"Véhicule reconnu"}</b>${esc(p.label)}<div class="petitxt">Moteur ${esc(p.moteur)} · ${p.carb==="D"?"diesel":"essence"}${p.vin?" · VIN "+esc(p.vin):""}</div></div>`;
    } else if(norm(b.ident).length>=4 || b.manuel){
      const estVin = norm(b.ident).length===17;
      $("vehInfo").innerHTML = `<div class="info i-indic"><b>Véhicule non reconnu : saisie à la main</b>Plaque étrangère, VIN refusé, véhicule client… Remplis ce que tu sais : le véhicule sera enregistré pour tout le monde, et ses pannes seront retrouvées pour le même code moteur.</div>
        <label class="champ" for="marque">Marque</label><input id="marque" value="${esc(b.marque||"")}" placeholder="ex. Renault, Ford, Vauxhall…">
        <label class="champ" for="modele">Modèle et version</label><input id="modele" value="${esc(b.modele||"")}" placeholder="ex. Clio IV 1.5 dCi 90">
        <label class="champ" for="annee">Année</label><input id="annee" inputmode="numeric" value="${esc(b.annee||"")}" placeholder="ex. 2016">
        ${estVin?"":`<label class="champ" for="vin">VIN (facultatif)</label><input id="vin" value="${esc(b.vin||"")}" placeholder="17 caractères, case E de la carte grise" autocapitalize="characters">`}
        <label class="champ" for="moteur">Code moteur (important)</label><input id="moteur" value="${esc(b.moteur||"")}" placeholder="ex. K9K, EB2ADT, DV6, M9R…" autocapitalize="characters">
        <p class="petitxt">Où le trouver : plaque ou gravure sur le bloc moteur, doc constructeur avec le VIN, ou Autodata.</p>
        <label class="champ" for="carb">Carburant</label><select id="carb"><option value="">—</option><option value="E" ${b.carb==="E"?"selected":""}>Essence</option><option value="D" ${b.carb==="D"?"selected":""}>Diesel</option></select>`;
      ["marque","modele","annee","vin","moteur","carb"].forEach(k=>{ if($(k)) $(k).onchange=e=>{ b[k]=e.target.value.trim(); LS.set("brouillon",b); majCodes(); }; });
    } else $("vehInfo").innerHTML="";
    majCodes();
  };
  const majCodes = ()=>{
    b.codes = $("codes").value; LS.set("brouillon",b);
    const v = vehiculeCourant(); const L = window.dtcNormaliser(b.codes);
    $("codesInfo").innerHTML = L.map(c=>{
      const r = window.dtcLire(c, v&&v.label, codesPerso[v&&v.label]);
      return `<div class="info ${r.libelle?"i-pourquoi":"i-doc"}"><b>${esc(c)}${r.type?" · "+esc(r.type):""}</b>${esc(r.libelle||r.famille.systeme)}
        <div class="petitxt">${esc(r.libelle?r.source:r.famille.nature)}</div></div>`;}).join("");
  };
  $("ident").oninput = majVeh;
  $("manuel").onclick = ()=>{ b.manuel = true; LS.set("brouillon",b); majVeh(); }; $("codes").oninput = majCodes; $("effet").oninput = e=>{ b.effet=e.target.value; LS.set("brouillon",b); };
  document.querySelectorAll(".symptome").forEach(x=>x.onclick=()=>{
    b.symptome = b.symptome===x.dataset.a ? "" : x.dataset.a; LS.set("brouillon",b);
    document.querySelectorAll(".symptome").forEach(y=>y.classList.toggle("choisi", y.dataset.a===b.symptome));
  });
  majVeh();
  $("lancer").onclick = async ()=>{
    cfg.nom=$("txtNom").value.trim(); enregistrerCfg();
    const v = vehiculeCourant();
    if(!v){ toast("Saisis l'immatriculation ou le VIN"); $("ident").focus(); return; }
    const codes = window.dtcNormaliser(b.codes);
    if(!b.symptome && !codes.length){ toast("Choisis un symptôme ou saisis un code défaut"); return; }
    if(v.horsParc && !v.moteur){ if(!(await confirmer("Sans code moteur, l'appli ne pourra pas te montrer les pannes déjà vues sur ce moteur. Continuer quand même ?","Continuer","Non, saisir le code moteur"))) return; }
    diag = { id: Date.now().toString(36), debut:new Date().toISOString(), vehicule:v, effet:(b.effet||"").trim(), symptome:b.symptome||"", codes, arbre:null, pile:[], reponses:[] };
    aller("analyse");
  };
}

/* ===================== Analyse : déjà vu + par où commencer ===================== */
function dejaVu(){
  const v = diag.vehicule; if(!v.moteur) return [];
  const bases = diag.codes.map(c=>c.slice(0,5));
  const toutes = experience.concat(historique.filter(h=>!experience.find(e=>e.id===h.id)));
  return toutes.map(h=>{
    let s=0;
    if(h.moteur && norm(h.moteur)===norm(v.moteur)) s+=3; else if(h.moteur && famille(h.moteur)===famille(v.moteur)) s+=1; else return null;
    const hc = String(h.codes||"").toUpperCase();
    bases.forEach(b=>{ if(hc.includes(b)) s+=3; });
    if(diag.symptome && h.symptomeId===diag.symptome) s+=2;
    if(!/oui/i.test(h.confirme||"")) s-=2;
    return s>=3 ? Object.assign({score:s},h) : null;
  }).filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,6);
}
function routeParLibelle(lib){
  const t=(lib||"").toLowerCase(), R=(a,e,txt)=>({arbre:a,etape:e,txt});
  if(/préchauffage|bougie(s)? de préchauffage/.test(t)) return R("non_demarrage","g2","Préchauffage");
  if(/pression (du )?rail|haute pression carburant|régulateur de débit/.test(t)) return R("non_demarrage","g3","Pression de rail / haute pression");
  if(/régime moteur|vilebrequin|point mort haut/.test(t)) return R("non_demarrage","n3","Signal de régime moteur");
  if(/arbre à cames/.test(t)) return R("voyant_moteur","m3","Capteur d'arbre à cames");
  if(/antidémarrage|transpondeur|clé/.test(t)) return R("demarreur","d7","Antidémarrage / clé");
  if(/démarreur/.test(t)) return R("demarreur","d10","Commande du démarreur");
  if(/5 ?v/.test(t)) return R("voyant_moteur","m3","Alimentation 5 V des capteurs");
  if(/relais (principal|de puissance|d'alimentation)/.test(t)) return R("non_demarrage","n2","Alimentation du calculateur moteur");
  if(/injecteur/.test(t)) return R("voyant_moteur","f_m_actionneur","Injecteurs (actionneurs)");
  if(/tension batterie|tension du système|alternateur|charge/.test(t)) return R("charge","c1","Charge / tension batterie");
  if(/can|communication|réseau|muet/.test(t)) return R("multiplexage","x1","Réseau multiplexé");
  return null;
}
function routePour(code){
  const lu = window.dtcLire(code, diag.vehicule.label, codesPerso[diag.vehicule.label]);
  let r = (lu.source && !/générique/i.test(lu.source) ? routeParLibelle(lu.libelle) : null) || window.dtcRoute(code.slice(0,5)); if(!r) return null;
  if(diag.vehicule.carb==="D" && r.arbre==="non_demarrage" && ["e1","e2","e3","e4"].includes(r.etape)) r = Object.assign({},r,{etape: r.etape==="e3"?"g1":"g3"});
  if(diag.vehicule.carb==="E" && r.arbre==="non_demarrage" && ["g1","g2","g3","g4"].includes(r.etape)) r = Object.assign({},r,{etape:"e1"});
  return r;
}
function demarrer(arbreId, etapeId, origine){
  const a = window.ARBRES.find(x=>x.id===arbreId);
  diag.arbre = a; diag.pile=[etapeId||a.debut]; diag.reponses=[]; diag.origine = origine;
  aller("etape");
}
function ecranAnalyse(){
  const v = diag.vehicule, dv = dejaVu();
  const sym = window.ARBRES.find(a=>a.id===diag.symptome);
  diag.codes.forEach(c=>{ const r=window.dtcLire(c,v.label,codesPerso[v.label]); if(!r.libelle) demander("code", c, "Libellé inconnu. "+r.famille.systeme+" – "+r.famille.nature); });
  if(v.horsParc) demander("vehicule", v.moteur?"véhicule hors parc":"code moteur manquant", [v.marque,v.modele,v.annee].filter(Boolean).join(" ")+(v.carb?" – "+(v.carb==="D"?"diesel":"essence"):""));
  $("app").innerHTML = `
    <div class="fil">${esc(v.label)}</div>
    <h2>Déjà rencontré sur ce moteur</h2>
    ${dv.length ? dv.map(h=>`<div class="carte deja">
        <div class="ligne" style="justify-content:space-between"><b>${esc(h.panneTrouvee||h.conclusion)}</b><span class="tag ${/oui/i.test(h.confirme)?"ok":"att"}">${/oui/i.test(h.confirme)?"Panne confirmée":"Non confirmée"}</span></div>
        <div class="petitxt">${esc(h.vehicule)} · moteur ${esc(h.moteur)} · ${esc(new Date(h.date).toLocaleDateString("fr-FR"))} · ${esc(h.technicien||"")}</div>
        ${h.codes?`<div class="petitxt">Codes : ${esc(h.codes)}</div>`:""}
        ${h.effet?`<div class="petitxt">Effet client : ${esc(h.effet)}</div>`:""}
        ${h.commentaire?`<p style="margin:6px 0 0">${esc(h.commentaire)}</p>`:""}
      </div>`).join("") : `<div class="carte petitxt">${v.moteur?"Aucun diagnostic enregistré pour l'instant sur le moteur "+esc(v.moteur)+" avec ces codes ou ce symptôme.":"Code moteur inconnu : impossible de chercher les pannes déjà vues."}</div>`}

    <h2>Par où commencer ?</h2>
    ${diag.codes.map((c,i)=>{ const r=window.dtcLire(c,v.label,codesPerso[v.label]); const ro=routePour(c);
      return `<div class="carte">
        <b>${esc(c)}</b>${r.type?` <span class="tag">${esc(r.type)}</span>`:""}
        <p style="margin:6px 0">${esc(r.libelle||r.famille.systeme)}</p>
        <div class="petitxt">${esc(r.libelle?r.source:r.famille.nature)}</div>
        ${ro?`<button class="btn rep" data-c="${i}" style="margin-top:10px">Contrôler : ${esc(ro.txt)} →</button>`:""}
      </div>`;}).join("")}
    ${sym?`<div class="carte"><b>Effet client : ${esc(sym.titre)}</b><p class="petitxt" style="margin:6px 0">Suivre la méthode complète depuis le début.</p>
      <button class="btn ${diag.codes.length?"sec":"rep"}" id="parSym">Commencer par l'effet client →</button></div>`:""}
    ${diag.codes.length?`<p class="petitxt">Conseil : traite les codes dans l'ordre de priorité indiqué par la doc constructeur ; un code d'alimentation (tension batterie, 5 V capteurs) se traite en premier.</p>`:""}
    <button class="btn sec" id="modif">← Modifier les informations</button>`;
  document.querySelectorAll("[data-c]").forEach(x=>x.onclick=()=>{ const c=diag.codes[+x.dataset.c]; const ro=routePour(c); demarrer(ro.arbre, ro.etape, "Code "+c); });
  if($("parSym")) $("parSym").onclick=()=>demarrer(sym.id, sym.debut, "Effet client");
  $("modif").onclick=()=>{ diag=null; aller("accueil"); };
}

/* ===================== Évaluation d'une mesure ===================== */
function lireNombre(t){
  t=String(t||"").trim(); if(!t) return NaN;
  if(/inf|∞|^ol$|^o\.l/i.test(t)) return Infinity;
  return parseFloat(t.replace(",",".").replace(/[^0-9.\-]/g,""));
}
function evaluer(id, e, texte){
  const cfgE = (window.EVALS||{})[id]; if(!cfgE || !e.mesure) return null;
  const v = lireNombre(texte); if(isNaN(v)) return null;
  const vc = valeurPour(diag.vehicule.label, e.mesure.cle);
  const u = e.mesure.unite;
  if(vc && vc.noEval) return { info:"Pour ce véhicule, compare ta mesure à la valeur constructeur (en vert) pour choisir la suite." };
  if(cfgE.type==="can"){
    if(v<10) return {idx:2, texte:`${texte} Ω : presque 0 Ω`};
    if(v>=40 && v<=80) return {idx:0, texte:`${texte} Ω : environ 60 Ω`};
    if(v>=100 && v<=140) return {idx:1, texte:`${texte} Ω : environ 120 Ω`};
    if(v>1000) return {idx:3, texte:`résistance infinie`};
    return { info:`${texte} Ω ne correspond à aucun cas type : contrôle les connexions et refais la mesure.` };
  }
  const constr = vc && (vc.min!=null || vc.max!=null);
  const min = constr ? vc.min : cfgE.min, max = constr ? vc.max : cfgE.max;
  const ref = constr ? "valeur constructeur" : "valeur indicative";
  if(cfgE.zero!=null && v<=cfgE.zero) return {idx:cfgE.zeroIdx, texte:`${texte} ${u} : quasiment 0`};
  if(min!=null && v<min) return {idx:cfgE.bas, texte:`${texte} ${u} est inférieur au minimum (${String(min).replace(".",",")} ${u}, ${ref})`, nok:true};
  if(max!=null && v>max) return {idx:(cfgE.haut!=null?cfgE.haut:cfgE.bas), texte:`${texte} ${u} est supérieur au maximum (${String(max).replace(".",",")} ${u}, ${ref})`, nok:true};
  return {idx:cfgE.ok, texte:`${texte} ${u} est dans la plage attendue (${ref})`};
}

/* ===================== Étape ===================== */
function blocValeur(m){
  const vc = valeurPour(diag.vehicule.label, m.cle);
  const off = vc && vc.valeur ? `<div class="info i-officiel"><b>Valeur constructeur – ${vc.moteur?"moteur "+esc(diag.vehicule.moteur):"ce véhicule"}</b>${esc(vc.valeur)}<div class="petitxt">Source : ${esc(vc.source||"non précisée")}</div></div>` : "";
  const ind = `<div class="info i-indic"><b>Valeur indicative générale (à confirmer)</b>${esc(m.indicatif)}</div>`;
  return off + (off ? `<details><summary>Voir la valeur indicative générale</summary>${ind}</details>` : ind);
}
function ecranEtape(){
  if(!diag || !diag.arbre){ aller("accueil"); return; }
  const a=diag.arbre, id=diag.pile[diag.pile.length-1], e=a.etapes[id];
  if(e.fin) return ecranFin(e, id);
  const apprenti = cfg.mode!=="atelier", m=e.mesure;
  const deja = diag.reponses.find(r=>r.etape===id)||{};
  const manque = m && !valeurPour(diag.vehicule.label, m.cle);
  if(manque) demander("valeur", m.cle, e.q+" – valeur indicative actuelle : "+m.indicatif);
  $("app").innerHTML = `
    <div class="fil">${esc(diag.vehicule.label)} · ${esc(a.titre)} · étape ${diag.pile.length}</div>
    <div class="carte">
      <div class="question">${esc(e.q)}</div>
      ${e.outil?`<div class="outil">🔧 ${esc(e.outil)}</div>`:""}
      ${e.secu?`<div class="info i-secu"><b>Sécurité</b>${esc(e.secu)}</div>`:""}
      ${e.pourquoi?(apprenti?`<div class="info i-pourquoi"><b>Pourquoi ce contrôle ?</b>${esc(e.pourquoi)}</div>`:`<details><summary>Pourquoi ce contrôle ?</summary><div class="info i-pourquoi">${esc(e.pourquoi)}</div></details>`):""}
      ${e.doc?`<div class="info i-doc"><b>Où trouver la valeur constructeur</b>${esc(e.doc)}</div>`:""}
      ${m?`
        <label class="champ" for="valMes"><b>Ta mesure ou ta lecture de paramètre (obligatoire)</b></label>
        <div class="mesure"><input id="valMes" inputmode="decimal" value="${esc(deja.valeur||"")}" placeholder="Valeur trouvée"><span class="u">${esc(m.unite)}</span></div>
        <div id="zoneVal">${(!apprenti||deja.valeur)?blocValeur(m):`<p class="petitxt">La valeur attendue s'affiche quand tu as noté ta mesure.</p>`}</div>
        <div id="zoneEval"></div>
        ${manque?`<p class="petitxt">Pas encore de valeur constructeur pour ce véhicule : une demande a été envoyée à l'administrateur.</p>`:""}`:""}
      <label class="champ" for="constat">${m?"Remarque (facultatif)":"Ce que tu constates (conseillé)"}</label>
      <input id="constat" value="${esc(deja.constat||"")}" placeholder="${m?"ex. mesuré au connecteur C1 voie 3":"ex. voyants faibles, clac au démarreur…"}">
    </div>
    <h3>Résultat du contrôle</h3>
    <div id="reps">${e.rep.map((r,i)=>`<button class="btn rep" data-i="${i}">${esc(r[0])}</button>`).join("")}</div>
    <div class="ligne" style="margin-top:14px">
      ${diag.pile.length>1?`<button class="btn sec petit" id="retour">← Étape précédente</button>`:`<button class="btn sec petit" id="retour">← Analyse</button>`}
      <button class="btn sec petit" id="abandon">Abandonner</button>
    </div>`;
  const majEval = ()=>{
    if(!m) return;
    const t=$("valMes").value.trim();
    if(t) $("zoneVal").innerHTML = blocValeur(m);
    const ev = evaluer(id, e, t);
    document.querySelectorAll("#reps .btn").forEach(b=>{ b.classList.remove("propose"); b.disabled = !t; b.querySelector(".prop")&&b.querySelector(".prop").remove(); });
    if(!t){ $("zoneEval").innerHTML = `<div class="info i-doc">Note d'abord ta mesure pour continuer.</div>`; return; }
    if(!ev){ $("zoneEval").innerHTML=""; return; }
    if(ev.info){ $("zoneEval").innerHTML = `<div class="info i-indic"><b>À toi de comparer</b>${esc(ev.info)}</div>`; return; }
    $("zoneEval").innerHTML = `<div class="info ${ev.nok?"i-secu":"i-officiel"}"><b>Analyse de ta mesure</b>${esc(ev.texte)}<br>→ suite proposée : <b>${esc(e.rep[ev.idx][0])}</b></div>`;
    const b = document.querySelector(`#reps .btn[data-i="${ev.idx}"]`);
    if(b){ b.classList.add("propose"); b.insertAdjacentHTML("beforeend",` <span class="prop">✔ proposé</span>`); }
  };
  if(m){ $("valMes").oninput = majEval; majEval(); }
  document.querySelectorAll("#reps .btn").forEach(b=>b.onclick=async ()=>{
    const r=e.rep[+b.dataset.i];
    const val = m?$("valMes").value.trim():"";
    if(m && !val){ toast("Note d'abord ta mesure"); return; }
    const ev = m?evaluer(id,e,val):null;
    if(ev && ev.idx!=null && ev.idx!==+b.dataset.i && !(await confirmer("Ta mesure proposait « "+e.rep[ev.idx][0]+" ». Continuer quand même avec « "+r[0]+" » ?","Continuer quand même","Non, revoir"))) return;
    diag.reponses = diag.reponses.filter(x=>x.etape!==id);
    diag.reponses.push({etape:id, q:e.q, reponse:r[0], valeur:val, unite:m?m.unite:"", constat:$("constat").value.trim(), analyse: ev&&ev.texte||""});
    diag.pile.push(r[1]); ecranEtape(); window.scrollTo(0,0);
  });
  $("retour").onclick=()=>{ if(diag.pile.length>1){ diag.pile.pop(); ecranEtape(); } else aller("analyse"); window.scrollTo(0,0); };
  $("abandon").onclick=async ()=>{ if(await confirmer("Abandonner ce diagnostic ? Il ne sera pas enregistré.","Abandonner","Non, continuer")){ diag=null; aller("accueil"); } };
}

/* ===================== Conclusion + compte rendu ===================== */
function compteRendu(f, conf, trouvee, com){
  const v=diag.vehicule, L=[];
  L.push("DIAGNOSTIC – "+new Date().toLocaleString("fr-FR"));
  L.push("Technicien : "+(cfg.nom||"—")+" (mode "+(cfg.mode==="atelier"?"Atelier":"Apprenti")+")");
  L.push("Véhicule : "+v.label+(v.vin?" – VIN "+v.vin:"")+" – moteur "+(v.moteur||"inconnu"));
  if(diag.effet) L.push("Effet client : "+diag.effet);
  if(diag.codes.length) L.push("Codes défauts : "+diag.codes.map(c=>{const r=window.dtcLire(c,v.label,codesPerso[v.label]);return c+(r.libelle?" ("+r.libelle+")":"");}).join(" ; "));
  L.push("Point de départ : "+(diag.origine||"")+" – guide « "+diag.arbre.titre+" »");
  L.push(""); L.push("Contrôles réalisés :");
  diag.pile.slice(0,-1).forEach((id,i)=>{ const r=diag.reponses.find(x=>x.etape===id)||{};
    L.push(`${i+1}. ${r.q} → ${r.reponse}${r.valeur?` [mesuré : ${r.valeur} ${r.unite}]`:""}${r.constat?` (${r.constat})`:""}`); });
  L.push(""); L.push("Cause probable : "+f.titre);
  L.push("Panne confirmée : "+conf+(trouvee?" – panne trouvée : "+trouvee:""));
  if(com) L.push("Commentaire : "+com);
  return L.join("\n");
}
function ecranFin(f, fid){
  const v=diag.vehicule, n=valeurPour(v.label, fid);
  $("app").innerHTML = `
    <div class="fil">${esc(v.label)} · ${esc(diag.arbre.titre)}</div>
    <div class="carte">
      <div class="petitxt">Cause probable</div>
      <div class="fin-titre">${esc(f.titre)}</div>
      <p>${esc(f.cause)}</p>
      <div class="info i-pourquoi"><b>Contrôle de confirmation</b>${esc(f.confirmer)}</div>
      <div class="info i-officiel"><b>Remise en état</b>${esc(f.reparer)}</div>
      ${n&&n.valeur?`<div class="info i-officiel"><b>Données constructeur – ${n.moteur?"moteur "+esc(v.moteur):"ce véhicule"}</b>${esc(n.valeur)}<div class="petitxt">Source : ${esc(n.source||"")}</div></div>`:""}
    </div>
    <div class="carte">
      <label class="champ" style="margin-top:0">La panne est-elle confirmée ?</label>
      <select id="selConf"><option>Pas encore vérifiée</option><option>Oui, panne confirmée</option><option>Non, ce n'était pas ça</option></select>
      <label class="champ" for="txtTrouve">Panne trouvée exactement (élément, fil, valeur)</label>
      <input id="txtTrouve" placeholder="ex. fil 3BG coupé au connecteur du capteur PMH">
      <label class="champ" for="txtCom">Ce qui aurait fait gagner du temps / remarques</label>
      <textarea id="txtCom" placeholder="ex. regarder d'abord le connecteur, il est fragile sur ce moteur"></textarea>
    </div>
    <button class="btn vert" id="enreg">Enregistrer le diagnostic</button>
    <div class="ligne"><button class="btn sec petit" id="retour">← Étape précédente</button></div>`;
  $("retour").onclick=()=>{ diag.pile.pop(); ecranEtape(); };
  $("enreg").onclick = async ()=>{
    const conf=$("selConf").value, trouvee=$("txtTrouve").value.trim(), com=$("txtCom").value.trim();
    if(/^Oui/.test(conf) && !trouvee){ toast("Écris la panne trouvée : elle servira aux autres sur ce moteur"); $("txtTrouve").focus(); return; }
    const h = { id:diag.id, date:new Date().toISOString(), technicien:cfg.nom||"", mode:cfg.mode,
      vehicule:v.label, immat:v.immat||"", vin:v.vin||"", moteur:v.moteur||"", famille:famille(v.moteur), carb:v.carb||"",
      effet:diag.effet, codes:diag.codes.join(" "), symptomeId:diag.symptome, symptome:diag.arbre.titre,
      conclusion:f.titre, confirme:conf, panneTrouvee:trouvee, commentaire:com,
      parcours:compteRendu(f,conf,trouvee,com), envoye:false };
    historique.unshift(h); LS.set("historique",historique);
    if(v.horsParc && !parc.find(p=>p.label===v.label)){
      const nv = {label:v.label, immat:v.immat, vin:v.vin, moteur:v.moteur, carb:v.carb, marque:v.marque, modele:v.modele, ajoute:true};
      parc.push(nv); LS.set("parc",parc);
      if(cfg.url){ try{ await apiPost({action:"vehicule", vehicule:nv}); }catch(e){} }
    }
    $("enreg").disabled=true; $("enreg").textContent="Enregistrement…";
    if(cfg.url){ try{ const r=await apiPost(Object.assign({action:"diag"},h)); if(r&&r.ok){ h.envoye=true; LS.set("historique",historique);} }catch(e){} }
    toast(h.envoye?"Diagnostic enregistré et partagé":"Enregistré sur cet appareil (envoi plus tard)");
    brouillon={}; LS.set("brouillon",brouillon);
    const cr=h.parcours; diag=null; afficherCR(cr);
  };
}
function afficherCR(cr){
  ecranCourant="historique";
  $("app").innerHTML = `<h2>Compte rendu</h2><div class="carte"><pre class="cr">${esc(cr)}</pre></div>
    <button class="btn vert" id="copier">Copier le compte rendu</button>
    <button class="btn sec" id="nouveau">Nouveau diagnostic</button>`;
  $("copier").onclick=async()=>{ try{ await navigator.clipboard.writeText(cr); toast("Copié"); }catch(e){ toast("Copie impossible : sélectionne le texte"); } };
  $("nouveau").onclick=()=>aller("accueil");
}

/* ===================== Historique ===================== */
function ecranHistorique(){
  const nonEnv = historique.filter(h=>!h.envoye).length;
  $("app").innerHTML = `<h2>Historique</h2>
    ${nonEnv && cfg.url?`<button class="btn sec" id="renv">Envoyer les ${nonEnv} diagnostic(s) en attente</button>`:""}
    ${historique.length? historique.map((h,i)=>`
      <div class="carte">
        <div class="ligne" style="justify-content:space-between"><b>${esc(h.panneTrouvee||h.conclusion)}</b>
          <span class="tag ${h.envoye?"ok":"att"}">${h.envoye?"Partagé":"Sur l'appareil"}</span></div>
        <div class="petitxt">${new Date(h.date).toLocaleString("fr-FR")} · ${esc(h.vehicule)} · ${esc(h.technicien||"—")}</div>
        <div class="petitxt">${esc(h.confirme)}${h.codes?" · codes "+esc(h.codes):""}</div>
        <details><summary>Compte rendu</summary><pre class="cr">${esc(h.parcours)}</pre><button class="btn sec petit" data-cp="${i}">Copier</button></details>
      </div>`).join("") : `<div class="vide">Aucun diagnostic enregistré sur cet appareil.</div>`}`;
  if($("renv")) $("renv").onclick=async()=>{ await synchroniser(true); ecranHistorique(); };
  document.querySelectorAll("[data-cp]").forEach(b=>b.onclick=async()=>{ try{ await navigator.clipboard.writeText(historique[+b.dataset.cp].parcours); toast("Copié"); }catch(e){} });
}

/* ===================== Formateurs : valeurs et codes ===================== */
function toutesLesMesures(){
  const liste=[], vues=new Set();
  window.ARBRES.forEach(a=>Object.values(a.etapes).forEach(e=>{ if(e.mesure && !vues.has(e.mesure.cle)){ vues.add(e.mesure.cle); liste.push({arbre:a.titre,e}); } }));
  return liste;
}
function ecranValeurs(){
  if(!formateurOK){
    $("app").innerHTML = `<h2>Espace administrateur</h2>
      <div class="carte"><p>Réservé à l'administrateur : saisie des valeurs constructeur et des libellés de codes défauts.</p>
      <label class="champ" for="code">Code administrateur</label><input id="code" type="password" autocomplete="off">
      <button class="btn vert" id="ok" style="margin-top:12px">Entrer</button>
      ${cfg.url?"":`<p class="petitxt">Feuille Google non reliée (Réglages) : les saisies resteront sur cet appareil.</p>`}</div>`;
    $("ok").onclick=async()=>{
      const c=$("code").value.trim(); if(!c) return;
      if(cfg.url){ try{ const r=await apiPost({action:"verif",code:c}); if(!(r&&r.ok)){ toast("Code incorrect"); return; } }catch(e){ toast("Pas de connexion"); return; } }
      formateurOK=true; codeFormateur=c; ecranValeurs();
    };
    return;
  }
  const vSel = LS.get("vehValeurs", parc[0].label);
  const vv = Object.assign({}, (window.VALEURS_DEFAUT||{})[vSel]||{}, valeurs[vSel]||{});
  const cp = codesPerso[vSel]||{};
  const SRC=["ServiceBox","Dialogys","Autodata","Mesure sur véhicule sain"];
  $("app").innerHTML = `<h2>Espace administrateur</h2>
    <div class="carte"><label class="champ" style="margin-top:0" for="selVV">Véhicule</label>
      <select id="selVV">${parc.map(p=>`<option ${p.label===vSel?"selected":""}>${esc(p.label)}</option>`).join("")}</select></div>
    <h3>Codes défauts constructeur de ce véhicule</h3>
    <div class="carte">
      <div class="ligne"><input id="nCode" placeholder="Code (ex. P1A8D 11)" style="flex:1;min-width:130px"><input id="nLib" placeholder="Libellé exact de la doc" style="flex:3;min-width:180px"></div>
      <div class="ligne" style="margin-top:8px"><select id="nSrc" style="flex:1">${SRC.map(s=>`<option>${s}</option>`).join("")}</select><button class="btn sec petit" id="addCode">Ajouter le code</button></div>
      ${Object.keys(cp).length?`<ul class="parcours" style="margin-top:10px">${Object.entries(cp).map(([k,x])=>`<li><b>${esc(k)}</b> : ${esc(x.libelle)} <span class="petitxt">(${esc(x.source)})</span></li>`).join("")}</ul>`:""}
    </div>
    <h3>Valeurs constructeur</h3>
    <div class="carte">${toutesLesMesures().map(({arbre,e})=>{const x=vv[e.mesure.cle]||{};return `
      <div class="val-ligne"><div class="petitxt">${esc(arbre)}</div><div class="q">${esc(e.q)}</div>
        <div class="ind">Indicatif : ${esc(e.mesure.indicatif)}</div>
        <div class="ligne">
          <input data-cle="${e.mesure.cle}" class="vIn" value="${esc(x.valeur||"")}" placeholder="Valeur constructeur" style="flex:2;min-width:150px"><span class="u">${esc(e.mesure.unite)}</span>
          <select data-cle="${e.mesure.cle}" class="sIn" style="flex:1;min-width:130px">${SRC.concat(x.source&&!SRC.includes(x.source)?[x.source]:[]).map(s=>`<option ${x.source===s?"selected":""}>${esc(s)}</option>`).join("")}</select>
          <button class="btn sec petit sav" data-cle="${e.mesure.cle}">Enregistrer</button>
        </div></div>`;}).join("")}</div>`;
  $("selVV").onchange=e=>{ LS.set("vehValeurs",e.target.value); ecranValeurs(); };
  $("addCode").onclick=async()=>{
    const c=window.dtcNormaliser($("nCode").value)[0], lib=$("nLib").value.trim(), src=$("nSrc").value;
    if(!c||!lib){ toast("Code ou libellé manquant"); return; }
    (codesPerso[vSel]=codesPerso[vSel]||{})[c]={libelle:lib,source:src}; LS.set("codesPerso",codesPerso);
    if(cfg.url){ try{ const r=await apiPost({action:"code",code:codeFormateur,vehicule:vSel,dtc:c,libelle:lib,source:src}); toast(r&&r.ok?"Code partagé":"Refusé : code administrateur"); }catch(e){ toast("Gardé sur l'appareil"); } } else toast("Gardé sur cet appareil");
    ecranValeurs();
  };
  document.querySelectorAll(".sav").forEach(b=>b.onclick=async()=>{
    const cle=b.dataset.cle, valeur=document.querySelector(`.vIn[data-cle="${cle}"]`).value.trim(), source=document.querySelector(`.sIn[data-cle="${cle}"]`).value;
    (valeurs[vSel]=valeurs[vSel]||{})[cle]={valeur,source,maj:new Date().toISOString()}; LS.set("valeurs",valeurs);
    if(cfg.url){ try{ const r=await apiPost({action:"valeur",code:codeFormateur,vehicule:vSel,cle,valeur,source}); toast(r&&r.ok?"Valeur partagée":"Refusé : code administrateur"); }catch(e){ toast("Gardée sur l'appareil"); } } else toast("Gardée sur cet appareil");
  });
}

/* ===================== Réglages ===================== */
function ecranReglages(){
  $("app").innerHTML = `<h2>Réglages</h2>
    <div class="carte">
      <label class="champ" style="margin-top:0" for="url">Adresse de la feuille Google (application Web Apps Script)</label>
      <input id="url" value="${esc(cfg.url)}" placeholder="https://script.google.com/macros/s/…/exec">
      <p class="petitxt">Partage les diagnostics (pannes déjà vues par moteur), les valeurs et les codes constructeur entre tous les appareils.</p>
      <button class="btn vert" id="sav">Enregistrer et synchroniser</button>
    </div>
    <div class="carte"><h3 style="margin-top:0">Codes défauts</h3>
      <p class="petitxt">Codes génériques (P0…, P2…, U0…) : libellés normalisés SAE J2012 / ISO 15031-6, valables pour toutes les marques. Type de défaut (2 caractères après le code) : norme ISO 14229. Codes constructeur (P1…, B1…, U1…) : seulement ceux relevés dans la doc officielle ou saisis par l'administrateur ; sinon, lire le libellé à la valise.</p></div>
    <div class="carte"><h3 style="margin-top:0">À venir</h3>
      <p class="petitxt">Lecture en direct par prise OBD (boîtier Bluetooth ELM327 compatible BLE, Chrome sur Android) : codes et paramètres OBD normalisés uniquement.</p></div>`;
  $("sav").onclick=async()=>{ cfg.url=$("url").value.trim(); enregistrerCfg(); await synchroniser(false); };
}

/* ===================== Démarrage ===================== */
if(window.CONFIG_URL && !cfg.url){ cfg.url = window.CONFIG_URL; }
enregistrerCfg();
aller("accueil");
synchroniser(true);
if("serviceWorker" in navigator){ navigator.serviceWorker.register("sw.js").catch(()=>{}); }

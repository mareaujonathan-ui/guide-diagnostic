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
if(cfg.nom && !cfg.prenom && !cfg.nomFamille){ const p=String(cfg.nom).trim().split(/\s+/); cfg.prenom=p.shift()||""; cfg.nomFamille=p.join(" "); }
function identite(){ return [cfg.nom, cfg.garage].filter(Boolean).join(" – "); }
async function demander(type, element, detail){
  if(!diag || !diag.vehicule) return;
  const v = diag.vehicule;
  const cle = [type, element, v.moteur||v.label].join("|");
  if(demandesEnvoyees[cle]) return;
  demandesEnvoyees[cle] = Date.now(); LS.set("demandes", demandesEnvoyees);
  const d = { action:"demande", type, element, detail:detail||"", vehicule:v.label, immat:v.immat||"", vin:v.vin||"", moteur:v.moteur||"", technicien:identite() };
  if(!d.immat && !d.vin) return;
  if(!cfg.url) return;
  try{ await apiPost(d); }catch(e){ delete demandesEnvoyees[cle]; LS.set("demandes", demandesEnvoyees); }
}

/* ===================== Navigation ===================== */
let ecranCourant="accueil";
function aller(e){
  ecranCourant=e;
  document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("actif",b.dataset.ecran===e));
  ({accueil:ecranAccueil, analyse:ecranAnalyse, etape:ecranEtape, enquete:ecranEnquete, historique:ecranHistorique, valeurs:ecranValeurs, reglages:ecranReglages, atlas:ecranAtlas, schemas:ecranSchemas, suivi:ecranSuivi, base:ecranBase})[e]();
  window.scrollTo(0,0);
}
document.querySelectorAll("nav button[data-ecran]").forEach(b=>b.onclick=()=>{
  if(diag && (ecranCourant==="etape"||ecranCourant==="enquete") && !confirm("Quitter le diagnostic en cours ?")) return;
  if(ecranCourant==="etape"||ecranCourant==="enquete"){ diag=null; quitterPartage(); }
  aller(b.dataset.ecran);
});

/* ===================== Contact : demande d'aide ou d'information ===================== */
function contexteContact(){
  const L=[]; let v=null;
  if(diag && diag.vehicule){
    v=diag.vehicule;
    const sym=window.ARBRES.find(x=>x.id===diag.symptome);
    if(sym) L.push("Effet client : "+sym.titre+(diag.effet?" – "+diag.effet:""));
    else if(diag.effet) L.push("Effet client : "+diag.effet);
    if(diag.codes.length) L.push("Codes : "+diag.codes.join(" "));
    if(diag.enq && diag.enq.reps.length) L.push("Mode assisté : "+diag.enq.reps.map(r=>r.question+" → "+r.texte+(r.valeur?" ("+r.valeur+" "+r.unite+")":"")).join(" | "));
    if(diag.reponses && diag.reponses.length) L.push("Contrôles : "+diag.reponses.map(r=>r.q+" → "+r.reponse+(r.valeur?" ("+r.valeur+" "+r.unite+")":"")).join(" | "));
  } else {
    try{ v=vehiculeCourant(); }catch(e){}
    if(brouillon.effet) L.push("Effet client : "+brouillon.effet);
    if(brouillon.codes) L.push("Codes : "+brouillon.codes);
  }
  return {v, texte:L.join("\n")};
}
function ouvrirContact(){
  const c=contexteContact(), v=c.v||{};
  const fond=document.createElement("div"); fond.className="modal-fond";
  fond.innerHTML=`<div class="modal carte">
    <h2 style="margin-top:0">Demander de l'aide</h2>
    <p class="petitxt">Ta demande est envoyée à l'administrateur de l'appli, qui cherche l'information dans la documentation constructeur et te répond.</p>
    <label class="champ" for="ctType">Ta demande</label>
    <select id="ctType"><option value="info">Besoin d'une information (valeur, schéma, méthode…)</option><option value="panne">Aide pour trouver la panne</option><option value="autre">Autre (bug, idée…)</option></select>
    <label class="champ" for="ctPrenom">Prénom (obligatoire)</label><input id="ctPrenom" value="${esc(cfg.prenom||"")}">
    <label class="champ" for="ctNom">Nom (obligatoire)</label><input id="ctNom" value="${esc(cfg.nomFamille||"")}">
    <label class="champ" for="ctGarage">Garage (facultatif)</label><input id="ctGarage" value="${esc(cfg.garage||"")}">
    <label class="champ" for="ctJoindre">Téléphone ou e-mail pour te répondre (obligatoire)</label><input id="ctJoindre" value="${esc(cfg.joindre||"")}" inputmode="email" placeholder="06… ou adresse e-mail">
    <label class="champ" for="ctIdent">Immatriculation ou VIN (obligatoire)</label><input id="ctIdent" value="${esc(v.immat||v.vin||"")}" placeholder="AB-123-CD ou 17 caractères">
    <label class="champ" for="ctVeh">Véhicule (marque, modèle, moteur)</label><input id="ctVeh" value="${esc(v.label&&!/^sans immat/.test(v.label)?v.label:[v.marque,v.modele,v.moteur].filter(Boolean).join(" "))}">
    <label class="champ" for="ctMsg">Ton message (obligatoire)</label><textarea id="ctMsg" placeholder="ex. il me faut la valeur de résistance des bougies de préchauffage / je ne trouve pas pourquoi le moteur cale à chaud…"></textarea>
    ${c.texte?`<label class="champ">Joint automatiquement (diagnostic en cours)</label><pre class="cr petitxt" style="max-height:140px;overflow:auto">${esc(c.texte)}</pre>`:""}
    <button class="btn vert" id="ctEnvoyer">Envoyer la demande</button>
    <button class="btn sec" id="ctFermer">Fermer</button>
  </div>`;
  document.body.appendChild(fond);
  const fermer=()=>fond.remove();
  fond.onclick=e=>{ if(e.target===fond) fermer(); };
  $("ctFermer").onclick=fermer;
  $("ctEnvoyer").onclick=async()=>{
    const g=id=>$(id).value.trim();
    const prenom=g("ctPrenom"), nom=g("ctNom"), joindre=g("ctJoindre"), ident=norm(g("ctIdent")), msg=g("ctMsg");
    if(!prenom){ toast("Prénom obligatoire"); $("ctPrenom").focus(); return; }
    if(!nom){ toast("Nom obligatoire"); $("ctNom").focus(); return; }
    if(!joindre){ toast("Indique un téléphone ou un e-mail pour la réponse"); $("ctJoindre").focus(); return; }
    if(ident.length<4){ toast("Immatriculation ou VIN obligatoire"); $("ctIdent").focus(); return; }
    if(!msg){ toast("Écris ton message"); $("ctMsg").focus(); return; }
    cfg.prenom=prenom; cfg.nomFamille=nom; cfg.nom=[prenom,nom.toUpperCase()].join(" "); cfg.garage=g("ctGarage"); cfg.joindre=joindre; enregistrerCfg();
    const estVin=ident.length===17, immat=estVin?"":(/^[A-Z]{2}\d{3}[A-Z]{2}$/.test(ident)?ident.slice(0,2)+"-"+ident.slice(2,5)+"-"+ident.slice(5):ident);
    const type={info:"contact – information",panne:"contact – aide panne",autre:"contact – autre"}[$("ctType").value];
    const d={action:"demande", type, element:msg.slice(0,80),
      detail:"Message : "+msg+"\nRépondre à : "+joindre+(c.texte?"\n\n"+c.texte:""),
      vehicule:g("ctVeh")||(v.label||""), immat, vin:estVin?ident:(v.vin||""), moteur:v.moteur||"", technicien:identite()+" ("+joindre+")"};
    if(!cfg.url){ toast("Serveur non configuré : demande non envoyée"); return; }
    $("ctEnvoyer").disabled=true; $("ctEnvoyer").textContent="Envoi…";
    try{ const r=await apiPost(d); if(r&&r.ok){ toast("Demande envoyée : tu seras recontacté"); fermer(); return; } }catch(e){}
    $("ctEnvoyer").disabled=false; $("ctEnvoyer").textContent="Envoyer la demande";
    toast("Envoi impossible : vérifie la connexion et réessaie");
  };
}
document.querySelectorAll("nav button[data-contact]").forEach(b=>b.onclick=ouvrirContact);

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
      <label class="champ" for="txtPrenom">Ton prénom (obligatoire)</label>
      <input id="txtPrenom" value="${esc(cfg.prenom||"")}" placeholder="Prénom" autocomplete="given-name">
      <label class="champ" for="txtNom">Ton nom (obligatoire)</label>
      <input id="txtNom" value="${esc(cfg.nomFamille||"")}" placeholder="NOM" autocomplete="family-name">
      <label class="champ" for="txtGarage">Ton garage (facultatif)</label>
      <input id="txtGarage" value="${esc(cfg.garage||"")}" placeholder="Nom du garage, ville">
      <label class="champ" for="txtOutil">Ta valise de diagnostic (pour le compte rendu)</label>
      <input id="txtOutil" list="listeOutils" value="${esc(cfg.outil||"")}" placeholder="ex. DiagBox, Clip, Bosch KTS, Texa…">
      <datalist id="listeOutils"><option value="Valise constructeur (DiagBox, Clip, ODIS…)"><option value="Valise multimarque professionnelle (Bosch, Texa, Autel, Launch…)"><option value="Aucune valise disponible"></datalist>
      <label class="champ" for="selFormation">Ta formation (facultatif, pour le suivi de progression)</label>
      <select id="selFormation">${FORMATIONS.map(f=>`<option ${cfg.formation===f?"selected":""} value="${esc(f)}">${esc(f||"—")}</option>`).join("")}</select>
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
      <label class="champ" style="margin-top:0" for="effet">Décris la panne avec tes mots (ce que dit le client, ce que tu constates)</label>
      <textarea id="effet" placeholder="ex. le moteur tourne mais ne démarre pas, depuis ce matin, voyant moteur allumé">${esc(b.effet||"")}</textarea>
      <div id="symSugg"></div>
      <label class="champ">Symptôme le plus proche</label>
      <div class="grille" id="grilleSym">
        ${window.ARBRES.map(a=>`<button class="symptome ${b.symptome===a.id?"choisi":""}" data-a="${a.id}">
          <div class="sys">${esc(a.systeme)}</div><div class="t">${esc(a.titre)}</div><div class="s">${esc(a.sous)}</div></button>`).join("")}
      </div>
    </div>

    <h2>3. Les codes défauts <span class="petitxt">(facultatif)</span></h2>
    <div class="carte">
      <label class="champ" style="margin-top:0" for="codes">Codes lus à la valise, s'il y en a</label>
      <textarea id="codes" placeholder="ex. P0335 31  P0562" style="min-height:60px">${esc(b.codes||"")}</textarea>
      <div id="codesInfo"></div>
    </div>

    <button class="btn vert" id="lancer">Lancer le diagnostic</button>
    <button class="btn sec" id="rejoindre">Rejoindre le diagnostic d'un collègue (code)</button>
    <button class="btn sec" id="ouvBase">Base de pannes (consulter ou ajouter)</button>`;

  document.querySelectorAll("#bascMode button").forEach(x=>x.onclick=()=>{ cfg.mode=x.dataset.m; enregistrerCfg(); ecranAccueil(); });
  const majNom = ()=>{ cfg.prenom=$("txtPrenom").value.trim(); cfg.nomFamille=$("txtNom").value.trim(); cfg.nom=[cfg.prenom, cfg.nomFamille.toUpperCase()].filter(Boolean).join(" "); enregistrerCfg(); };
  $("txtPrenom").onchange = majNom; $("txtNom").onchange = majNom;
  $("txtGarage").onchange = e=>{ cfg.garage=e.target.value.trim(); enregistrerCfg(); };
  $("selFormation").onchange = e=>{ cfg.formation=e.target.value; enregistrerCfg(); };
  $("txtOutil").onchange = e=>{ cfg.outil=e.target.value.trim(); enregistrerCfg(); };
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
  $("manuel").onclick = ()=>{ b.manuel = true; LS.set("brouillon",b); majVeh(); }; $("codes").oninput = majCodes; $("effet").oninput = e=>{ b.effet=e.target.value; LS.set("brouillon",b); suggSym(); };
  const suggSym = ()=>{
    const s = window.ENQUETE && window.ENQUETE.symptomeDepuisTexte(b.effet), a = s && window.ARBRES.find(x=>x.id===s);
    $("symSugg").innerHTML = a && b.symptome!==s ? `<div class="sugg">D'après ta description : <b>${esc(a.titre)}</b> <button type="button" class="btn sec petit" id="okSugg">Choisir</button></div>` : "";
    if($("okSugg")) $("okSugg").onclick=()=>{ b.symptome=s; LS.set("brouillon",b); document.querySelectorAll(".symptome").forEach(y=>y.classList.toggle("choisi", y.dataset.a===s)); suggSym(); };
  };
  suggSym();
  document.querySelectorAll(".symptome").forEach(x=>x.onclick=()=>{
    b.symptome = b.symptome===x.dataset.a ? "" : x.dataset.a; LS.set("brouillon",b);
    document.querySelectorAll(".symptome").forEach(y=>y.classList.toggle("choisi", y.dataset.a===b.symptome));
  });
  majVeh();
  $("ouvBase").onclick = ()=>aller("base");
  $("rejoindre").onclick = rejoindreDiag;
  $("lancer").onclick = ()=>{
    majNom(); cfg.garage=$("txtGarage").value.trim(); enregistrerCfg();
    if(!cfg.prenom){ toast("Écris ton prénom : il est obligatoire"); $("txtPrenom").focus(); return; }
    if(!cfg.nomFamille){ toast("Écris ton nom : il est obligatoire"); $("txtNom").focus(); return; }
    const v = vehiculeCourant();
    if(!v){ toast("Saisis l'immatriculation ou le VIN"); $("ident").focus(); return; }
    if(!v.immat && !v.vin){
      let s = prompt("L'immatriculation ou le numéro de série (VIN) est obligatoire.\nSaisis l'un ou l'autre :","");
      s = norm(s||"");
      if(s.length<4){ toast("Diagnostic impossible sans immatriculation ou VIN"); $("ident").focus(); return; }
      if(s.length===17) v.vin=s; else v.immat=s.length===7&&/^[A-Z]{2}\d{3}[A-Z]{2}$/.test(s)?s.slice(0,2)+"-"+s.slice(2,5)+"-"+s.slice(5):s;
      if(v.horsParc) v.label = v.label.replace(/^sans immat\./, v.immat || ("VIN "+v.vin));
    }
    const codes = window.dtcNormaliser(b.codes);
    if(!b.symptome && !codes.length){ toast("Choisis un effet client (les codes défauts sont facultatifs)"); return; }
    if(v.horsParc && !v.moteur){ if(!confirm("Sans code moteur, l'appli ne pourra pas te montrer les pannes déjà vues sur ce moteur. Continuer quand même ?")) return; }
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
  $("app").innerHTML = `${barrePartage()}
    <div class="fil">${esc(v.label)}</div>
    ${carteConnues(v.moteur)}
    <h2>Déjà rencontré sur ce moteur</h2>
    ${dv.length ? dv.map(h=>`<div class="carte deja">
        <div class="ligne" style="justify-content:space-between"><b>${esc(h.panneTrouvee||h.conclusion)}</b><span class="tag ${/oui/i.test(h.confirme)?"ok":"att"}">${/oui/i.test(h.confirme)?"Panne confirmée":"Non confirmée"}</span></div>
        <div class="petitxt">${esc(h.vehicule)} · moteur ${esc(h.moteur)} · ${esc(new Date(h.date).toLocaleDateString("fr-FR"))} · ${esc(h.technicien||"")}</div>
        ${h.codes?`<div class="petitxt">Codes : ${esc(h.codes)}</div>`:""}
        ${h.effet?`<div class="petitxt">Effet client : ${esc(h.effet)}</div>`:""}
        ${h.commentaire?`<p style="margin:6px 0 0">${esc(h.commentaire)}</p>`:""}
      </div>`).join("") : `<div class="carte petitxt">${v.moteur?"Aucun diagnostic enregistré pour l'instant sur le moteur "+esc(v.moteur)+" avec ces codes ou ce symptôme.":"Code moteur inconnu : impossible de chercher les pannes déjà vues."}</div>`}

    ${enqueteUtile()||puissanceUtile()?`<div class="carte enq-carte"><b>Mode assisté</b>
      <p class="petitxt" style="margin:6px 0">L'appli pose les questions et les contrôles les plus utiles un par un, du plus simple au plus lourd, classe les pannes possibles et t'indique la plus probable.</p>
      ${puissanceUtile()?`<button class="btn vert" id="enqP">Broute, manque de puissance, à-coups →</button>`:""}
      ${enqueteUtile()?`<button class="btn ${puissanceUtile()?"sec":"vert"}" id="enq">Le moteur ne démarre pas →</button>`:""}</div>`:""}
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
  if($("enq")) $("enq").onclick=()=>lancerEnquete("demarrage");
  if($("enqP")) $("enqP").onclick=()=>lancerEnquete("puissance");
}

/* ===================== Diagnostic à plusieurs (code de partage) ===================== */
let partage = null;   // {code, v, timer, notes:[]}
function etatPartage(){
  return { id:diag.id, debut:diag.debut, vehicule:diag.vehicule, effet:diag.effet, symptome:diag.symptome, codes:diag.codes,
    origine:diag.origine||"", arbreId: diag.arbre?diag.arbre.id:null, pile:diag.pile||[], reponses:diag.reponses||[],
    enq: diag.enq ? {P:diag.enq.P, depart:diag.enq.depart, reps:diag.enq.reps, exclues:diag.enq.exclues, forceResultat:diag.enq.forceResultat} : null,
    ecran: ecranCourant, notes: partage?partage.notes:[] };
}
function appliquerPartage(s){
  diag = { id:s.id, debut:s.debut, vehicule:s.vehicule, effet:s.effet, symptome:s.symptome, codes:s.codes||[], origine:s.origine,
    arbre: s.arbreId ? window.ARBRES.find(a=>a.id===s.arbreId) : null, pile:s.pile||[], reponses:s.reponses||[], enq:s.enq };
  partage.notes = s.notes||[];
}
async function envoyerPartage(){
  if(!partage || !diag || !cfg.url) return;
  partage.v = Date.now();
  const data = Object.assign(etatPartage(), {v:partage.v, par:identite()});
  try{ await apiPost({action:"sess", code:partage.code, data}); }catch(e){}
}
async function lirePartage(code){
  const r = await fetch(cfg.url+"?action=sess&code="+encodeURIComponent(code)); const j = await r.json();
  return j && j.data ? (typeof j.data==="string" ? JSON.parse(j.data) : j.data) : null;
}
function demarrerSuivi(){
  if(partage.timer) clearInterval(partage.timer);
  partage.timer = setInterval(async()=>{
    if(!partage || !diag) return;
    try{
      const s = await lirePartage(partage.code); if(!s || !(s.v > partage.v)) return;
      const a = document.activeElement; if(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.value) return;   // ne pas écraser une saisie en cours
      partage.v = s.v; appliquerPartage(s);
      toast((s.par||"Un collègue")+" a mis à jour le diagnostic");
      rafraichirEcranPartage(s.ecran);
    }catch(e){}
  }, 4000);
}
function rafraichirEcranPartage(ecr){
  const e = ["analyse","etape","enquete"].includes(ecr) ? ecr : (diag.enq ? "enquete" : (diag.arbre ? "etape" : "analyse"));
  ecranCourant=e; ({analyse:ecranAnalyse, etape:ecranEtape, enquete:ecranEnquete})[e]();
}
async function partagerDiag(){
  if(!cfg.url){ toast("Serveur non configuré"); return; }
  if(!partage){ partage = {code: String(Math.floor(1000+Math.random()*9000)), v:0, notes:[]}; }
  await envoyerPartage(); demarrerSuivi(); rafraichirEcranPartage(ecranCourant);
}
async function rejoindreDiag(){
  if(!cfg.url){ toast("Serveur non configuré"); return; }
  const code = (prompt("Code du diagnostic partagé (4 chiffres) :","")||"").replace(/\D/g,"");
  if(code.length!==4) return;
  try{
    partage = {code, v:0, notes:[]};
    const s = await lirePartage(code);
    if(!s){ partage=null; toast("Aucun diagnostic en cours avec ce code"); return; }
    partage.v = s.v; appliquerPartage(s); demarrerSuivi();
    toast("Tu as rejoint le diagnostic de "+(s.par||"ton collègue"));
    rafraichirEcranPartage(s.ecran);
  }catch(e){ partage=null; toast("Connexion impossible"); }
}
function quitterPartage(){ if(partage && partage.timer) clearInterval(partage.timer); partage=null; }
function barrePartage(){
  if(!diag) return "";
  if(!partage) return `<div class="part-barre"><span>Besoin d'un collègue ?</span><button class="btn sec petit" id="btnPartager">Travailler à plusieurs</button></div>`;
  const n = partage.notes||[];
  return `<div class="part-barre on"><div><b>Diagnostic partagé – code ${esc(partage.code)}</b><div class="petitxt">Les collègues touchent « Rejoindre un diagnostic » sur l'accueil et tapent ce code. Synchronisation toutes les 4 secondes.</div></div>
    <details class="part-notes"><summary>Notes de l'équipe (${n.length})</summary>
      ${n.slice(-6).map(x=>`<div class="part-note"><b>${esc(x.nom)}</b> <span class="petitxt">${esc(x.h)}</span><br>${esc(x.t)}</div>`).join("")}
      <div class="ligne"><input id="noteTxt" placeholder="ex. j'ai 11,8 V à la batterie, je passe au démarreur"><button class="btn sec petit" id="noteEnv">Envoyer</button></div>
      <button class="btn sec petit" id="btnQuitterP">Ne plus partager sur ce téléphone</button>
    </details></div>`;
}
function brancherPartage(){
  if($("btnPartager")) $("btnPartager").onclick=partagerDiag;
  if($("noteEnv")) $("noteEnv").onclick=async()=>{ const t=$("noteTxt").value.trim(); if(!t) return;
    partage.notes.push({nom:cfg.prenom||identite()||"?", t, h:new Date().toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})});
    $("noteTxt").value=""; await envoyerPartage(); rafraichirEcranPartage(ecranCourant); };
  if($("btnQuitterP")) $("btnQuitterP").onclick=()=>{ quitterPartage(); rafraichirEcranPartage(ecranCourant); };
  if(partage) envoyerPartageDiffere();
}
let _envT=null, _dernierEnvoi="";
function envoyerPartageDiffere(){ clearTimeout(_envT); _envT=setTimeout(()=>{ if(!partage||!diag) return; const s=JSON.stringify(etatPartage()); if(s!==_dernierEnvoi){ _dernierEnvoi=s; envoyerPartage(); } }, 600); }

/* ===================== Mode assisté (pannes classées par probabilité) ===================== */
function EQ(sc){ const E=window.ENQUETES||{}; return E[sc || (diag&&diag.enq&&diag.enq.sc) || "demarrage"] || window.ENQUETE; }
function puissanceUtile(){ const P=(window.ENQUETES||{}).puissance; return !!(P && P.utile(diag.symptome, diag.effet, diag.codes)); }
function enqueteUtile(){
  if(!window.ENQUETE) return false;
  if(["demarreur","non_demarrage"].includes(diag.symptome)) return true;
  return !diag.symptome || diag.codes.some(c=>/^P0(33|34|38|67|68|08|09|19|23|30|61|63)|^P000/.test(c));
}
function finPanne(id){
  const p = EQ().PANNES[id];
  if(p.fin){ const a=window.ARBRES.find(x=>x.id===p.fin[0]); const f=a&&a.etapes[p.fin[1]]; if(f) return Object.assign({}, f, {titre:p.titre}); }
  return {titre:p.titre, cause:p.cause||"", confirmer:p.confirmer||"", reparer:p.reparer||""};
}
function experienceEnquete(v){
  const E=EQ().PANNES, res={};
  const titres = {}; for(const [id,p] of Object.entries(E)){ titres[p.titre]=id; if(p.fin){ const a=window.ARBRES.find(x=>x.id===p.fin[0]); const f=a&&a.etapes[p.fin[1]]; if(f&&!titres[f.titre]) titres[f.titre]=id; } }
  const toutes = experience.concat(historique.filter(h=>!experience.find(e=>e.id===h.id)));
  toutes.forEach(h=>{
    if(!/oui/i.test(h.confirme||"")) return; const id=titres[h.conclusion]; if(!id || !v.moteur || !h.moteur) return;
    res[id]=res[id]||{moteur:0,famille:0};
    if(norm(h.moteur)===norm(v.moteur)) res[id].moteur++; else if(famille(h.moteur)===famille(v.moteur)) res[id].famille++;
  });
  return res;
}
function ctxEnquete(){
  const v=diag.vehicule;
  return { carb:v.carb||"", symptome:diag.symptome, texte:diag.effet||"", codes:diag.codes.map(c=>c.slice(0,5)), apprenti:cfg.mode!=="atelier",
    libelles: diag.codes.map(c=>window.dtcLire(c,v.label,codesPerso[v.label]).libelle||"").filter(Boolean),
    experience: experienceEnquete(v) };
}
function lancerEnquete(sc){
  sc = sc||"demarrage"; const ctx=ctxEnquete();
  diag.enq = { sc, P: EQ(sc).depart(ctx), depart:null, reps:[], exclues:[], forceResultat:false };
  diag.enq.depart = Object.assign({}, diag.enq.P);
  diag.origine = "Mode assisté";
  aller("enquete");
}
function recalculerEnquete(){
  const E=EQ(), q=diag.enq; let P=Object.assign({}, q.depart);
  q.exclues.forEach(id=>{ P[id]=0; });
  q.reps.forEach(r=>{ P=E.maj(P, r.q, r.rep); });
  q.exclues.forEach(id=>{ P[id]=0; });
  const s=Object.values(P).reduce((a,b)=>a+b,0)||1; for(const k in P) P[k]/=s;
  q.P=P;
}
function barresEnquete(n){
  const E=EQ(), c=E.classement(diag.enq.P).filter(x=>x[1]>0).slice(0,n);
  return c.map(([id,p])=>`<div class="barre"><div class="barre-t"><span>${esc(E.PANNES[id].titre)}</span><b>${Math.round(p*100)} %</b></div>
    <div class="barre-f"><div style="width:${Math.max(2,Math.round(p*100))}%"></div></div></div>`).join("");
}
function ecranEnquete(){
  if(!diag || !diag.enq){ aller("accueil"); return; }
  const E=EQ(), q=diag.enq, v=diag.vehicule, apprenti=cfg.mode!=="atelier";
  const c=E.classement(q.P), posees=q.reps.map(r=>r.q);
  const suiv = q.forceResultat ? null : E.suivante(q.P, ctxEnquete(), posees);
  if(!suiv || c[0][1] >= .85) return ecranEnqueteResultat();
  $("app").innerHTML = `${barrePartage()}
    <div class="fil">${esc(v.label)} · Mode assisté · question ${q.reps.length+1}</div>
    <div class="carte">
      <div class="petitxt" style="margin-bottom:6px">Pannes les plus probables pour l'instant</div>
      ${barresEnquete(3)}
    </div>
    <div class="carte">
      <div class="question">${esc(suiv.q)}</div>
      <div id="methEnq">
      ${suiv.aide?`<div class="info i-pourquoi"><b>Comment vérifier</b>${esc(suiv.aide)}</div>`:""}
      ${suiv.det?blocDetails(suiv.det, apprenti):""}
      </div>
      ${suiv.unite?`<label class="champ" for="valEnq">Ta mesure (facultatif, l'appli choisit la réponse)</label>
        <div class="mesure"><input id="valEnq" inputmode="decimal" placeholder="Valeur trouvée"><span class="u">${esc(suiv.unite)}</span></div>`:""}
    </div>
    <div id="repsEnq">${suiv.reps.map(([id,t])=>`<button class="btn rep" data-r="${id}">${esc(t)}</button>`).join("")}</div>
    <button class="btn sec" id="jsp">Je ne sais pas : quel contrôle faire ?</button>
    <button class="btn sec" data-r="" id="passer" style="display:none">Passer cette question (je n'ai pas l'appareil)</button>
    <div class="ligne" style="margin-top:14px">
      ${q.reps.length?`<button class="btn sec petit" id="annul">← Annuler la dernière réponse</button>`:`<button class="btn sec petit" id="annul">← Analyse</button>`}
      <button class="btn sec petit" id="voirRes">Voir le résultat</button>
    </div>`;
  if($("valEnq")) $("valEnq").oninput=()=>{
    const r=E.reponseDepuisValeur(suiv, lireNombre($("valEnq").value));
    document.querySelectorAll("#repsEnq .btn").forEach(b=>{ b.classList.toggle("propose", b.dataset.r===r); const s=b.querySelector(".prop"); if(s) s.remove(); if(b.dataset.r===r) b.insertAdjacentHTML("beforeend",` <span class="prop">✔ proposé</span>`); });
  };
  $("jsp").onclick=()=>{
    const m=$("methEnq"); m.querySelectorAll("details").forEach(d=>d.open=true);
    if(!m.innerText.trim()) m.innerHTML=`<div class="info i-pourquoi"><b>Contrôle à faire</b>${esc(suiv.q)}</div>`;
    m.classList.add("surbrillance"); m.scrollIntoView({behavior:"smooth",block:"start"});
    $("jsp").style.display="none"; $("passer").style.display="block";
    toast("Fais ce contrôle, puis choisis la réponse");
  };
  document.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{
    const rep=b.dataset.r||null, val=$("valEnq")?$("valEnq").value.trim():"";
    const txt = rep ? suiv.reps.find(x=>x[0]===rep)[1] : "Non contrôlé (pas l'appareil)";
    q.reps.push({q:suiv.id, question:suiv.q, rep, texte:txt, valeur:val, unite:suiv.unite||""});
    recalculerEnquete(); ecranEnquete(); window.scrollTo(0,0);
  });
  $("annul").onclick=()=>{ if(q.reps.length){ q.reps.pop(); recalculerEnquete(); ecranEnquete(); } else { diag.enq=null; aller("analyse"); } window.scrollTo(0,0); };
  $("voirRes").onclick=()=>{ q.forceResultat=true; ecranEnquete(); window.scrollTo(0,0); };
}
function ecranEnqueteResultat(){
  const E=EQ(), q=diag.enq, v=diag.vehicule;
  const c=E.classement(q.P).filter(x=>x[1]>0);
  if(!c.length) return ecranEnqueteFin(null);
  const [id,p]=c[0], pa=E.PANNES[id], f=finPanne(id), n=pa.fin?valeurPour(v.label, pa.fin[1]):null;
  $("app").innerHTML = `${barrePartage()}
    <div class="fil">${esc(v.label)} · Mode assisté · ${q.reps.length} réponse(s)</div>
    <div class="carte">
      <div class="petitxt">Panne la plus probable${p<.6?" (encore incertaine : fais le contrôle de confirmation)":""}</div>
      <div class="fin-titre">${esc(pa.titre)} – ${Math.round(p*100)} %</div>
      ${f.cause?`<p>${esc(f.cause)}</p>`:""}
      <div class="info i-pourquoi"><b>Contrôle pour le prouver</b>${esc(f.confirmer)}</div>
      ${f.reparer?`<div class="info i-officiel"><b>Remise en état</b>${esc(f.reparer)}</div>`:""}
      ${n&&n.valeur?`<div class="info i-officiel"><b>Données constructeur – ${n.moteur?"moteur "+esc(v.moteur):"ce véhicule"}</b>${esc(n.valeur)}<div class="petitxt">Source : ${esc(n.source||"")}</div></div>`:""}
      ${pa.etape?`<button class="btn sec" id="pasapas">Faire le contrôle pas à pas →</button>`:""}
    </div>
    ${c.length>1?`<div class="carte"><div class="petitxt" style="margin-bottom:6px">Autres possibilités</div>${barresEnquete(4).split('<div class="barre">').slice(2).map(x=>'<div class="barre">'+x).join("")}</div>`:""}
    <button class="btn vert" id="cestca">✔ Contrôle fait : c'est bien cette panne</button>
    <button class="btn rep" id="pasca">✖ Ce n'est pas ça, continuer</button>
    <button class="btn sec" id="aucune">Aucune de ces pannes</button>
    <div class="ligne"><button class="btn sec petit" id="annul">← Annuler la dernière réponse</button></div>`;
  $("cestca").onclick=()=>ecranEnqueteFin(id);
  $("pasca").onclick=()=>{ q.exclues.push(id); q.forceResultat=false; recalculerEnquete(); ecranEnquete(); window.scrollTo(0,0); };
  $("aucune").onclick=()=>ecranEnqueteFin(null);
  if($("pasapas")) $("pasapas").onclick=()=>{ diag.arbre=window.ARBRES.find(x=>x.id===pa.etape[0]); diag.pile=[pa.etape[1]]; diag.reponses=[]; diag.origine="Mode assisté → "+pa.titre; aller("etape"); };
  $("annul").onclick=()=>{ q.forceResultat=false; if(q.reps.length) q.reps.pop(); recalculerEnquete(); ecranEnquete(); window.scrollTo(0,0); };
}
function compteRenduEnquete(titre, conf, trouvee, com){
  const v=diag.vehicule, L=[], E=EQ();
  L.push("DIAGNOSTIC (mode assisté – "+EQ().nom+") – "+new Date().toLocaleString("fr-FR"));
  L.push("Technicien : "+(identite()||"—")+" (mode "+(cfg.mode==="atelier"?"Atelier":"Apprenti")+")");
  L.push("Véhicule : "+v.label+(v.vin?" – VIN "+v.vin:"")+" – moteur "+(v.moteur||"inconnu"));
  if(cfg.outil) L.push("Outil de diagnostic : "+cfg.outil);
  if(diag.effet) L.push("Effet client : "+diag.effet);
  if(diag.codes.length) L.push("Codes défauts : "+diag.codes.map(c=>{const r=window.dtcLire(c,v.label,codesPerso[v.label]);return c+(r.libelle?" ("+r.libelle+")":"");}).join(" ; "));
  L.push(""); L.push("Questions et contrôles :");
  diag.enq.reps.forEach((r,i)=>L.push(`${i+1}. ${r.question} → ${r.texte}${r.valeur?` [mesuré : ${r.valeur} ${r.unite}]`:""}`));
  if(diag.enq.exclues.length) L.push("Pannes écartées après contrôle : "+diag.enq.exclues.map(id=>E.PANNES[id].titre).join(" ; "));
  L.push(""); L.push("Conclusion : "+titre);
  L.push("Panne confirmée : "+conf+(trouvee?" – panne trouvée : "+trouvee:""));
  if(com) L.push("Commentaire : "+com);
  return L.join("\n");
}
function ecranEnqueteFin(id){
  const v=diag.vehicule, E=EQ(), titre = id ? E.PANNES[id].titre : "Panne hors liste (mode assisté)";
  $("app").innerHTML = `
    <div class="fil">${esc(v.label)} · Mode assisté</div>
    <div class="carte">
      <div class="petitxt">${id?"Panne retenue":"Panne non prévue dans la liste"}</div>
      <div class="fin-titre">${esc(titre)}</div>
      ${id?"":`<p class="petitxt">Décris ce que tu as trouvé : l'administrateur est prévenu et ajoutera cette panne au mode assisté.</p>`}
      <label class="champ">La panne est-elle confirmée ?</label>
      <select id="selConf">${id?"<option>Oui, panne confirmée</option><option>Pas encore vérifiée</option>":"<option>Oui, panne confirmée</option><option>Pas encore trouvée</option>"}</select>
      <label class="champ" for="txtTrouve">Panne trouvée exactement (élément, fil, valeur)</label>
      <input id="txtTrouve" placeholder="ex. bougie n°3 coupée (résistance infinie)">
      <label class="champ" for="txtCom">Ce qui aurait fait gagner du temps / remarques</label>
      <textarea id="txtCom"></textarea>
    </div>
    <button class="btn vert" id="enreg">Enregistrer le diagnostic</button>
    <div class="ligne"><button class="btn sec petit" id="retour">← Retour au mode assisté</button></div>`;
  $("retour").onclick=()=>{ diag.enq.forceResultat=false; ecranEnquete(); };
  $("enreg").onclick = async ()=>{
    const conf=$("selConf").value, trouvee=$("txtTrouve").value.trim(), com=$("txtCom").value.trim();
    if((/^Oui/.test(conf)||!id) && !trouvee){ toast("Écris la panne trouvée : elle servira aux autres sur ce moteur"); $("txtTrouve").focus(); return; }
    if(!id) demander("panne", trouvee, "Panne absente du mode assisté – "+(diag.symptome||"")+" – "+(diag.codes.join(" ")||"sans code"));
    const h = { id:diag.id, date:new Date().toISOString(), technicien:identite(), mode:cfg.mode,
      vehicule:v.label, immat:v.immat||"", vin:v.vin||"", moteur:v.moteur||"", famille:famille(v.moteur), carb:v.carb||"",
      effet:diag.effet, codes:diag.codes.join(" "), symptomeId:diag.symptome, symptome:"Mode assisté – "+EQ().nom,
      conclusion:titre, confirme:conf, panneTrouvee:trouvee, commentaire:com,
      parcours:compteRenduEnquete(titre,conf,trouvee,com), envoye:false };
    await enregistrerDiag(h, v);
  };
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
/* Méthode détaillée (details.js) : dépliée en mode Apprenti, repliée en mode Atelier */
function blocDetails(id, apprenti){
  const d = window.DETAILS && window.DETAILS[id];
  const c = apprenti && window.COURS ? window.COURS.pour(id) : null;
  if(!d && !c) return "";
  const ligne = (t,v)=> v?`<tr><th>${t}</th><td>${esc(v)}</td></tr>`:"";
  const methode = x => `<table class="man-tab"><tr><th class="man-hd" colspan="2">Préparation de la mesure</th></tr>${ligne("Appareil",x.appareil)}${ligne("Réglage",x.reglage)}${ligne("Entre quelles bornes",x.branchement)}</table>
    ${x.etapes&&x.etapes.length?`<h4 class="man-h">Déroulé</h4><ol class="man-ol">${x.etapes.map(t=>`<li>${esc(t)}</li>`).join("")}</ol>`:""}
    ${x.diag?`<h4 class="man-h">Paramètre à lire au diagnostic</h4><p class="man-p">${esc(x.diag)}</p>`:""}
    ${x.oscillo?`<h4 class="man-h">À l'oscilloscope</h4><p class="man-p">${esc(x.oscillo)}</p>`:""}
    ${x.piege?`<div class="man-box atelier"><div class="man-lab">EN ATELIER <span>Point de vigilance</span></div><p>${esc(x.piege)}</p></div>`:""}`;
  const T = apprenti && window.COURS ? window.COURS.tomes(id) : null;
  const cours = c ? `<h3 class="man-t">Rappel de cours : ${esc(c.titre)}</h3>
    ${T&&T.definition?`<div class="man-box"><div class="man-lab">DÉFINITION</div><p>${esc(T.definition)}</p></div>`
      :`<table class="man-tab man-cours"><tr><th class="man-hd" colspan="2">Ce qu'il faut savoir</th></tr>${ligne("Rôle",c.role)}${ligne("Constitution",c.constitution)}${ligne("Fonctionnement",c.fonctionnement)}</table>`}
    ${T&&T.retenir&&T.retenir.length?`<div class="man-box"><div class="man-lab">À RETENIR</div><ul>${T.retenir.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`
      : (c.reperes&&c.reperes.length?`<div class="man-box"><div class="man-lab">À RETENIR <span>Valeurs repères (ordres de grandeur)</span></div><ul>${c.reperes.map(r=>`<li>${esc(r[0])} : <b>${esc(r[1])}</b></li>`).join("")}</ul></div>`:"")}
    ${T&&T.atelier&&T.atelier.points.length?`<div class="man-box atelier"><div class="man-lab">EN ATELIER <span>${esc(T.atelier.titre)}</span></div><ul>${T.atelier.points.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:""}
    ${T?`<p class="man-ref">Extrait du cours : <b>${esc(T.tome)}</b></p>`:""}` : "";
  const onglets = d && d.demonte ? `<div class="onglets"><button type="button" class="on" onclick="basculeDem(this,0)">Sur véhicule</button><button type="button" onclick="basculeDem(this,1)">Pièce démontée</button></div>` : "";
  const meth = d ? `<h3 class="man-t">Méthode de contrôle</h3>${onglets}
    <div class="dem-v">${methode(d)}</div>${d.demonte?`<div class="dem-d" style="display:none">${methode(d.demonte)}</div>`:""}
    ${window.SCHEMAS && window.SCHEMAS.PAR_ETAPE[id] ? `<details class="osc-det"><summary>Schéma et points de mesure</summary>${window.SCHEMAS.pourEtape(id)}</details>` : ""}
    ${window.OSCILLO && window.OSCILLO.PAR_ETAPE[id] ? `<details class="osc-det"><summary>Oscillogrammes : bon et mauvais signal</summary>${window.OSCILLO.pourEtape(id)}</details>` : ""}` : "";
  const corps = `<div class="man">${cours}${meth}<p class="man-src">Méthode générale (proposition) : vérifier la méthode et les valeurs du constructeur.</p></div>`;
  return apprenti ? corps : `<details><summary>Méthode détaillée</summary>${corps}</details>`;
}
function basculeDem(btn, i){
  const box=btn.closest(".man");
  box.querySelectorAll(".onglets button").forEach((b,k)=>b.classList.toggle("on",k===i));
  box.querySelector(".dem-v").style.display = i?"none":"";
  box.querySelector(".dem-d").style.display = i?"":"none";
}

function ecranEtape(){
  if(!diag || !diag.arbre){ aller("accueil"); return; }
  const a=diag.arbre, id=diag.pile[diag.pile.length-1], e=a.etapes[id];
  if(e.fin) return ecranFin(e, id);
  const apprenti = cfg.mode!=="atelier", m=e.mesure;
  const deja = diag.reponses.find(r=>r.etape===id)||{};
  const manque = m && !valeurPour(diag.vehicule.label, m.cle);
  if(manque) demander("valeur", m.cle, e.q+" – valeur indicative actuelle : "+m.indicatif);
  $("app").innerHTML = `${barrePartage()}
    <div class="fil">${esc(diag.vehicule.label)} · ${esc(a.titre)} · étape ${diag.pile.length}</div>
    <div class="carte">
      <div class="question">${esc(e.q)}</div>
      ${e.outil?`<div class="outil"><b>Outillage :</b> ${esc(e.outil)}</div>`:""}
      ${e.secu?`<div class="info i-secu"><b>Sécurité</b>${esc(e.secu)}</div>`:""}
      ${e.pourquoi?(apprenti?`<div class="info i-pourquoi"><b>Pourquoi ce contrôle ?</b>${esc(e.pourquoi)}</div>`:`<details><summary>Pourquoi ce contrôle ?</summary><div class="info i-pourquoi">${esc(e.pourquoi)}</div></details>`):""}
      ${blocDetails(id, apprenti)}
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
  document.querySelectorAll("#reps .btn").forEach(b=>b.onclick=()=>{
    const r=e.rep[+b.dataset.i];
    const val = m?$("valMes").value.trim():"";
    if(m && !val){ toast("Note d'abord ta mesure"); return; }
    const ev = m?evaluer(id,e,val):null;
    if(ev && ev.idx!=null && ev.idx!==+b.dataset.i && !confirm("Ta mesure proposait « "+e.rep[ev.idx][0]+" ». Continuer quand même avec « "+r[0]+" » ?")) return;
    diag.reponses = diag.reponses.filter(x=>x.etape!==id);
    diag.reponses.push({etape:id, q:e.q, reponse:r[0], valeur:val, unite:m?m.unite:"", constat:$("constat").value.trim(), analyse: ev&&ev.texte||"", coherent: (ev && ev.idx!=null) ? ev.idx===+b.dataset.i : null});
    diag.pile.push(r[1]); ecranEtape(); window.scrollTo(0,0);
  });
  $("retour").onclick=()=>{ if(diag.pile.length>1){ diag.pile.pop(); ecranEtape(); } else aller("analyse"); window.scrollTo(0,0); };
  $("abandon").onclick=()=>{ if(confirm("Abandonner ce diagnostic ?")){ diag=null; aller("accueil"); } };
}

/* ===================== Conclusion + compte rendu ===================== */
function compteRendu(f, conf, trouvee, com){
  const v=diag.vehicule, L=[];
  L.push("DIAGNOSTIC – "+new Date().toLocaleString("fr-FR"));
  L.push("Technicien : "+(identite()||"—")+" (mode "+(cfg.mode==="atelier"?"Atelier":"Apprenti")+")");
  L.push("Véhicule : "+v.label+(v.vin?" – VIN "+v.vin:"")+" – moteur "+(v.moteur||"inconnu"));
  if(cfg.outil) L.push("Outil de diagnostic : "+cfg.outil);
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
    const h = { id:diag.id, date:new Date().toISOString(), technicien:identite(), mode:cfg.mode,
      vehicule:v.label, immat:v.immat||"", vin:v.vin||"", moteur:v.moteur||"", famille:famille(v.moteur), carb:v.carb||"",
      effet:diag.effet, codes:diag.codes.join(" "), symptomeId:diag.symptome, symptome:diag.arbre.titre,
      conclusion:f.titre, confirme:conf, panneTrouvee:trouvee, commentaire:com,
      parcours:compteRendu(f,conf,trouvee,com), envoye:false };
    await enregistrerDiag(h, v);
  };
}
async function enregistrerDiag(h, v){
    const st = statsDiag(); h.formation = cfg.formation||""; h.stats = st;
    h.mode = [cfg.mode, h.formation, "mesures "+st.coherentes+"/"+st.evaluees, "passées "+st.passees, st.duree+" min"].filter(Boolean).join(" | ");
    historique.unshift(h); LS.set("historique",historique);
    if(v.horsParc && !parc.find(p=>p.label===v.label)){
      const nv = {label:v.label, immat:v.immat, vin:v.vin, moteur:v.moteur, carb:v.carb, marque:v.marque, modele:v.modele, ajoute:true};
      parc.push(nv); LS.set("parc",parc);
      if(cfg.url){ try{ await apiPost({action:"vehicule", vehicule:nv}); }catch(e){} }
    }
    if($("enreg")) $("enreg").disabled=true; if($("enreg")) $("enreg").textContent="Enregistrement…";
    if(cfg.url){ try{ const r=await apiPost(Object.assign({action:"diag"},h)); if(r&&r.ok){ h.envoye=true; LS.set("historique",historique);} }catch(e){} }
    toast(h.envoye?"Diagnostic enregistré et partagé":"Enregistré sur cet appareil (envoi plus tard)");
    brouillon={}; LS.set("brouillon",brouillon);
    const cr=h.parcours; diag=null; quitterPartage(); afficherCR(cr);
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
    <button class="btn sec" id="ouvSuivi">Suivi de progression des apprentis</button>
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
  $("ouvSuivi").onclick=()=>aller("suivi");
  document.querySelectorAll("[data-cp]").forEach(b=>b.onclick=async()=>{ try{ await navigator.clipboard.writeText(historique[+b.dataset.cp].parcours); toast("Copié"); }catch(e){} });
}

/* ===================== Suivi de progression (proposition) ===================== */
const FORMATIONS = ["", "TFP MA (mécanicien automobile)", "TFP TEAVA", "Bac Pro MV – Terminale", "Bac Pro MV – 1re", "Bac Pro MV – 2nde", "CAP MV", "Garage / autre"];
function statsDiag(){
  const R = (diag && diag.reponses) || [], Q = (diag && diag.enq && diag.enq.reps) || [];
  let mesures = R.filter(r=>r.valeur).length + Q.filter(r=>r.valeur).length;
  let evaluees = R.filter(r=>r.coherent!==null && r.coherent!==undefined).length;
  let coherentes = R.filter(r=>r.coherent===true).length;
  // mode assisté : une mesure saisie dont la réponse choisie correspond à la valeur compte comme cohérente
  Q.forEach(r=>{ if(!r.valeur || !r.rep) return; const q=Object.values(window.ENQUETES||{}).map(E=>E.QUESTIONS.find(x=>x.id===r.q)).find(Boolean); const att=q?window.ENQUETE.reponseDepuisValeur(q, lireNombre(r.valeur)):null; if(att){ evaluees++; if(att===r.rep) coherentes++; } });
  const passees = Q.filter(r=>!r.rep).length;
  const etapes = R.length + Q.length;
  const duree = diag && diag.debut ? Math.max(1, Math.round((Date.now()-new Date(diag.debut).getTime())/60000)) : 0;
  return { etapes, mesures, evaluees, coherentes, passees, duree };
}
function lireStats(h){
  if(h.stats) return Object.assign({formation:h.formation||""}, h.stats);
  const m = String(h.mode||""); if(!/mesures \d+\/\d+/.test(m)) return null;
  const p = m.split(" | "), g=(re)=>{ const x=m.match(re); return x?x.slice(1).map(Number):null; };
  const me=g(/mesures (\d+)\/(\d+)/)||[0,0], pa=g(/passées (\d+)/)||[0], du=g(/(\d+) min/)||[0];
  return { formation: p.length>4 ? p[1] : (p[1] && !/^mesures/.test(p[1]) ? p[1] : ""), coherentes:me[0], evaluees:me[1], passees:pa[0], duree:du[0], etapes:null, mesures:null };
}
function donneesSuivi(){
  const toutes = experience.concat(historique.filter(h=>!experience.find(e=>e.id===h.id)));
  const parNom = {};
  toutes.forEach(h=>{
    if(!/^apprenti/i.test(String(h.mode||""))) return;
    const s=lireStats(h); if(!s) return;
    const nom = String(h.technicien||"—").replace(/\s*\(.*\)$/,"");
    const p = parNom[nom] = parNom[nom] || {nom, formation:"", diags:[], conf:0, coh:0, ev:0, pass:0, duree:0};
    if(s.formation) p.formation=s.formation;
    p.diags.push(h); if(/^oui/i.test(h.confirme||"")) p.conf++;
    p.coh+=s.coherentes; p.ev+=s.evaluees; p.pass+=s.passees; p.duree+=s.duree;
  });
  return Object.values(parNom).sort((a,b)=>a.nom.localeCompare(b.nom));
}
function bilanApprenti(p){
  const L=[], pc=(a,b)=>b?Math.round(100*a/b)+" %":"—";
  L.push("SUIVI DE PROGRESSION – DIAGNOSTIC (proposition d'indicateurs)");
  L.push("Apprenant : "+p.nom+(p.formation?" – "+p.formation:""));
  L.push("Édité le "+new Date().toLocaleDateString("fr-FR"));
  L.push("");
  L.push("Diagnostics réalisés : "+p.diags.length);
  L.push("Pannes confirmées : "+p.conf+" ("+pc(p.conf,p.diags.length)+")");
  L.push("Mesures interprétées correctement : "+p.coh+" / "+p.ev+" ("+pc(p.coh,p.ev)+")");
  L.push("Contrôles passés faute d'appareil : "+p.pass);
  L.push("Durée moyenne d'un diagnostic : "+(p.diags.length?Math.round(p.duree/p.diags.length):0)+" min");
  L.push(""); L.push("Détail :");
  p.diags.slice().sort((a,b)=>new Date(a.date)-new Date(b.date)).forEach(h=>{ const s=lireStats(h)||{};
    L.push("- "+new Date(h.date).toLocaleDateString("fr-FR")+" · "+h.vehicule+" · "+(h.panneTrouvee||h.conclusion)+" · "+(h.confirme||"")+" · mesures "+(s.coherentes||0)+"/"+(s.evaluees||0)+" · "+(s.duree||0)+" min"); });
  L.push(""); L.push("Indicateurs proposés par l'application, à rapprocher des compétences du référentiel de la formation.");
  return L.join("\n");
}
function ecranSuivi(){
  const D = donneesSuivi(), pc=(a,b)=>b?Math.round(100*a/b)+" %":"—";
  $("app").innerHTML = `<h2>Suivi de progression</h2>
    <p class="petitxt">Diagnostics faits en mode Apprenti, sur cet appareil et partagés. Indicateurs proposés par l'application (proposition), à rapprocher des compétences du référentiel.</p>
    ${D.length? D.map((p,i)=>`<div class="carte">
      <div class="ligne" style="justify-content:space-between"><b>${esc(p.nom)}</b><span class="tag">${esc(p.formation||"formation non précisée")}</span></div>
      <div class="suivi-grille">
        <div><b>${p.diags.length}</b><span>diagnostics</span></div>
        <div><b>${pc(p.conf,p.diags.length)}</b><span>pannes confirmées</span></div>
        <div><b>${pc(p.coh,p.ev)}</b><span>mesures bien interprétées</span></div>
        <div><b>${p.diags.length?Math.round(p.duree/p.diags.length):0} min</b><span>durée moyenne</span></div>
      </div>
      <details><summary>Bilan détaillé</summary><pre class="cr">${esc(bilanApprenti(p))}</pre><button class="btn sec petit" data-bil="${i}">Copier le bilan</button></details>
    </div>`).join("") : `<div class="vide">Aucun diagnostic en mode Apprenti pour l'instant. Les apprentis choisissent le mode Apprenti et leur formation sur l'écran d'accueil.</div>`}
    <button class="btn sec" id="retSuivi">← Historique</button>`;
  document.querySelectorAll("[data-bil]").forEach(b=>b.onclick=async()=>{ try{ await navigator.clipboard.writeText(bilanApprenti(D[+b.dataset.bil])); toast("Bilan copié"); }catch(e){ toast("Copie impossible : sélectionne le texte"); } });
  $("retSuivi").onclick=()=>aller("historique");
}

/* ===================== Base de pannes ===================== */
function ficheConnue(x){
  return `<div class="carte base-fiche"><div class="ligne" style="justify-content:space-between"><b>${esc(x.titre)}</b><span class="tag att">Panne connue – à confirmer</span></div>
    <div class="petitxt">${esc(x.moteurs)} · ${esc(x.marques)}</div>
    <table class="man-tab" style="margin-top:8px">
      <tr><th>Symptômes</th><td>${esc(x.symptomes)}</td></tr>${x.codes?`<tr><th>Codes</th><td>${esc(x.codes)}</td></tr>`:""}
      <tr><th>Cause</th><td>${esc(x.cause)}</td></tr><tr><th>Contrôle</th><td>${esc(x.controle)}</td></tr><tr><th>Remise en état</th><td>${esc(x.solution)}</td></tr></table></div>`;
}
function carteConnues(moteur){
  const L = window.PANNES_CONNUES ? window.PANNES_CONNUES.pourMoteur(moteur) : [];
  if(!L.length) return "";
  return `<h2>Pannes connues sur ce type de moteur</h2><p class="petitxt">Pistes fréquemment rapportées en atelier (non officiel) : à confirmer par un contrôle. Vérifier aussi les notes techniques et les campagnes de rappel du constructeur.</p>
    ${L.map(x=>`<details class="carte"><summary><b>${esc(x.titre)}</b></summary>${ficheConnue(x)}</details>`).join("")}`;
}
function pannesConfirmees(){
  const toutes = experience.concat(historique.filter(h=>!experience.find(e=>e.id===h.id)));
  return toutes.filter(h=>/^oui/i.test(h.confirme||"") && (h.panneTrouvee||h.conclusion));
}
function ecranBase(){
  const q = (window._baseQ||"");
  const t = q.toLowerCase();
  const conf = pannesConfirmees().filter(h=>!t || [h.vehicule,h.moteur,h.panneTrouvee,h.conclusion,h.codes,h.effet,h.commentaire,h.symptome].join(" ").toLowerCase().includes(t)).slice(0,60);
  const connues = window.PANNES_CONNUES ? window.PANNES_CONNUES.rechercher(t) : [];
  $("app").innerHTML = `<h2>Base de pannes</h2>
    <p class="petitxt">Pannes confirmées par les utilisateurs de l'appli, puis pannes connues servant de point de départ. Chaque diagnostic confirmé et chaque ajout enrichit la base pour tout le monde.</p>
    <input id="baseQ" value="${esc(q)}" placeholder="Rechercher : marque, moteur (ex. DV6, K9K), code défaut, symptôme…">
    <button class="btn vert" id="ajPanne" style="margin-top:10px">Ajouter une panne que je connais</button>
    <h3>Confirmées par les utilisateurs (${conf.length})</h3>
    ${conf.length? conf.map(h=>`<div class="carte deja"><div class="ligne" style="justify-content:space-between"><b>${esc(h.panneTrouvee||h.conclusion)}</b><span class="tag ok">Confirmée</span></div>
      <div class="petitxt">${esc(h.vehicule||"")} · moteur ${esc(h.moteur||"?")} · ${h.date?esc(new Date(h.date).toLocaleDateString("fr-FR")):""} · ${esc(String(h.technicien||"").replace(/\s*\(.*\)$/,""))}</div>
      ${h.effet?`<div class="petitxt">Symptôme : ${esc(h.effet)}</div>`:""}${h.codes?`<div class="petitxt">Codes : ${esc(h.codes)}</div>`:""}
      ${h.commentaire?`<p style="margin:6px 0 0">${esc(h.commentaire)}</p>`:""}</div>`).join("") : `<div class="vide">Aucune panne confirmée ne correspond pour l'instant.</div>`}
    <h3>Pannes connues – point de départ (${connues.length})</h3>
    <p class="petitxt">Non officiel : pistes à confirmer par un contrôle.</p>
    ${connues.map(ficheConnue).join("")}`;
  let tm; $("baseQ").oninput=e=>{ clearTimeout(tm); tm=setTimeout(()=>{ window._baseQ=e.target.value; ecranBase(); const i=$("baseQ"); i.focus(); i.setSelectionRange(i.value.length,i.value.length); },350); };
  $("ajPanne").onclick=ecranAjoutPanne;
}
function ecranAjoutPanne(){
  $("app").innerHTML = `<h2>Ajouter une panne à la base</h2>
    <p class="petitxt">Une panne que tu as trouvée et réparée : elle aidera ceux qui auront le même moteur.</p>
    <div class="carte">
      <label class="champ" for="apVeh">Marque et modèle (obligatoire)</label><input id="apVeh" placeholder="ex. Peugeot 308 II">
      <label class="champ" for="apMot">Code moteur (obligatoire)</label><input id="apMot" placeholder="ex. DV6FC, K9K, EB2ADTS">
      <label class="champ" for="apSym">Symptôme / effet client (obligatoire)</label><input id="apSym" placeholder="ex. démarrage difficile à froid">
      <label class="champ" for="apCodes">Codes défauts (facultatif)</label><input id="apCodes" placeholder="ex. P0380">
      <label class="champ" for="apCause">Panne trouvée (obligatoire)</label><input id="apCause" placeholder="ex. bougie de préchauffage n°2 coupée">
      <label class="champ" for="apSol">Contrôle qui l'a prouvée et réparation (obligatoire)</label><textarea id="apSol" placeholder="ex. résistance infinie à l'ohmmètre ; remplacement du jeu de bougies"></textarea>
      <label class="champ" for="apKm">Kilométrage (facultatif)</label><input id="apKm" inputmode="numeric" placeholder="ex. 145000">
    </div>
    <button class="btn vert" id="apEnv">Ajouter à la base</button>
    <button class="btn sec" id="apRet">← Base de pannes</button>`;
  $("apRet").onclick=()=>aller("base");
  $("apEnv").onclick=async()=>{
    const g=id=>$(id).value.trim(), veh=g("apVeh"), mot=g("apMot").toUpperCase(), sym=g("apSym"), cause=g("apCause"), sol=g("apSol");
    if(!cfg.prenom||!cfg.nomFamille){ toast("Renseigne d'abord ton prénom et ton nom sur l'accueil"); return; }
    if(!veh||!mot||!sym||!cause||!sol){ toast("Remplis les champs obligatoires"); return; }
    const h={ id:"b"+Date.now().toString(36), date:new Date().toISOString(), technicien:identite(), mode:"ajout base",
      vehicule:veh, immat:"", vin:"", moteur:mot, famille:famille(mot), carb:"", effet:sym, codes:g("apCodes").toUpperCase(), symptomeId:"", symptome:"Ajout à la base de pannes",
      conclusion:cause, confirme:"Oui, panne confirmée", panneTrouvee:cause, commentaire:sol+(g("apKm")?" – "+g("apKm")+" km":""),
      parcours:"AJOUT À LA BASE DE PANNES\nVéhicule : "+veh+" – moteur "+mot+"\nSymptôme : "+sym+(g("apCodes")?"\nCodes : "+g("apCodes"):"")+"\nPanne trouvée : "+cause+"\nContrôle et réparation : "+sol+(g("apKm")?"\nKilométrage : "+g("apKm")+" km":"")+"\nAjouté par : "+identite(), envoye:false };
    historique.unshift(h); LS.set("historique",historique);
    $("apEnv").disabled=true;
    if(cfg.url){ try{ const r=await apiPost(Object.assign({action:"diag"},h)); if(r&&r.ok){ h.envoye=true; LS.set("historique",historique);} }catch(e){} }
    toast(h.envoye?"Panne ajoutée à la base, merci !":"Enregistrée sur ce téléphone (envoi plus tard)");
    window._baseQ=mot; aller("base");
  };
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
function ecranAtlas(){
  const O=window.OSCILLO;
  $("app").innerHTML = `<h2>Atlas des oscillogrammes</h2>
    <p class="petitxt">Bon signal et signaux défectueux pour les capteurs et actionneurs les plus contrôlés. Touche un signal pour l'ouvrir.</p>
    ${Object.keys(O.ATLAS).map(k=>`<details class="carte osc-det"><summary>${esc(O.ATLAS[k].titre)}</summary>${O.html(k,true)}</details>`).join("")}
    <button class="btn sec" id="retAtlas">← Réglages</button>`;
  $("retAtlas").onclick=()=>aller("reglages");
}
function ecranSchemas(){
  const S=window.SCHEMAS;
  $("app").innerHTML = `<h2>Schémas de circuits</h2>
    <p class="petitxt">Schémas de principe avec les points de mesure numérotés et la valeur attendue. Touche un circuit pour l'ouvrir.</p>
    ${Object.keys(S.SCHEMAS).map(k=>`<details class="carte osc-det"><summary>${esc(S.SCHEMAS[k].titre)}</summary>${S.html(k,null,true)}</details>`).join("")}
    <button class="btn sec" id="retSch">← Réglages</button>`;
  $("retSch").onclick=()=>aller("reglages");
}
function ecranReglages(){
  $("app").innerHTML = `<h2>Réglages</h2>
    <button class="btn sec" id="ouvSch">Schémas de circuits</button>
    <button class="btn sec" id="ouvAtlas">Atlas des oscillogrammes</button>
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
  $("ouvAtlas").onclick=()=>aller("atlas"); $("ouvSch").onclick=()=>aller("schemas");
  $("sav").onclick=async()=>{ cfg.url=$("url").value.trim(); enregistrerCfg(); await synchroniser(false); };
}

/* ===================== Démarrage ===================== */
if(window.CONFIG_URL && !cfg.url){ cfg.url = window.CONFIG_URL; }
enregistrerCfg();
new MutationObserver(()=>{ if(document.getElementById("btnPartager")||document.getElementById("noteEnv")) { if(!$("app").dataset.pb){ $("app").dataset.pb="1"; setTimeout(()=>{ delete $("app").dataset.pb; brancherPartage(); },0); } } }).observe($("app"),{childList:true});
aller("accueil");
synchroniser(true);
if("serviceWorker" in navigator){ navigator.serviceWorker.register("sw.js").catch(()=>{}); }

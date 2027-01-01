(()=>{'use strict';
// Interactivité commune à tous les outils : lecture au survol, plein écran, Ctrl+Z, passage d'un outil à l'autre
const VIF=(()=>{
  const hote=()=>document.fullscreenElement||document.body;
  const flotte=t=>{document.getElementById('vif-avis')?.remove();const d=document.createElement('p');d.id='vif-avis';d.setAttribute('role','status');d.textContent=t;hote().append(d);setTimeout(()=>d.remove(),7000)};
  if(!window.cpVif){window.cpVif=1;
    const s=document.createElement('style');s.textContent='#vif-bulle,#vif-avis{position:fixed;z-index:98;background:#123A58;color:#fff;border-radius:4px;font:600 16px/1.35 "Encode Sans",Arial,sans-serif;margin:0;pointer-events:none}#vif-bulle{left:0;top:0;padding:7px 12px;max-width:280px;font-variant-numeric:tabular-nums}#vif-avis{left:50%;bottom:28px;transform:translateX(-50%);padding:14px 22px;width:max-content;max-width:min(92vw,620px);box-shadow:0 8px 24px rgba(18,58,88,.3)}svg [data-b]{cursor:help}svg [data-val],svg [data-lg]{cursor:pointer}svg [data-b]:hover{filter:brightness(1.12)}.oz:fullscreen{background:#fff;overflow:auto;padding:28px max(28px,calc((100vw - 1280px)/2));margin:0;max-width:none;width:100%}@media print{#vif-bulle,#vif-avis{display:none}}';document.head.append(s);
    let b=null,t=0;const ote=()=>{b?.remove();b=null};
    addEventListener('pointerover',ev=>{const n=ev.target;if(!n.closest||!n.closest('svg'))return;let c=n;while(c&&c.tagName!=='svg'&&!c.dataset.b){const ti=[...c.children].find(x=>x.tagName==='title');if(ti){c.dataset.b=ti.textContent;ti.remove();break}c=c.parentNode}if(!c||c.tagName==='svg')return;
      ote();b=document.createElement('div');b.id='vif-bulle';b.textContent=c.dataset.b;hote().append(b);const r=c.getBoundingClientRect(),w=b.offsetWidth,h=b.offsetHeight;b.style.transform=`translate(${Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2))}px,${r.top-h-9<6?r.bottom+9:r.top-h-9}px)`;clearTimeout(t);if(ev.pointerType==='touch')t=setTimeout(ote,2600)});
    addEventListener('pointerout',ev=>{if(ev.pointerType!=='touch'&&b)ote()});addEventListener('scroll',ote,{passive:true,capture:true});
    // Ctrl+Z et Ctrl+Y agissent sur l'outil affiché, sauf pendant la saisie d'un texte
    addEventListener('keydown',ev=>{if(!(ev.ctrlKey||ev.metaKey)||ev.altKey||ev.target.closest?.('input:not([type=range]):not([type=checkbox]),textarea,select'))return;const k=ev.key.toLowerCase(),r=k==='y'||(k==='z'&&ev.shiftKey);if(!r&&k!=='z')return;const x=[...document.querySelectorAll(r?'[id$="-refaire"]':'[id$="-annule"]')].find(n=>n.offsetParent&&!n.disabled);if(x){ev.preventDefault();x.click()}})}
  // « Plein écran » : l'outil seul, pour l'animer devant un groupe
  const plein=id=>{const z=document.querySelector('.oz-'+id),i=z&&[...z.querySelectorAll('button')].find(b=>/-(print|image)$/.test(b.id)||b.id==='b-image');if(!i||!document.fullscreenEnabled||!z.requestFullscreen)return;const b=document.createElement('button');b.type='button';b.textContent='Plein écran';b.dataset.vif='plein';i.parentNode.append(b);b.onclick=()=>document.fullscreenElement?document.exitFullscreen():z.requestFullscreen().catch(()=>flotte('Le plein écran n’est pas disponible ici.'));document.addEventListener('fullscreenchange',()=>{b.textContent=document.fullscreenElement===z?'Quitter le plein écran':'Plein écran'})};
  const lire=c=>{try{return JSON.parse(localStorage.getItem(c))}catch{return null}};
  // « Continuer avec » : prépare le travail de l'outil suivant. L'ancien contenu de cet outil se retrouve avec « Annuler ».
  const suite=(id,cle,nom,l)=>{const z=document.querySelector('.oz-'+id);if(!z)return;const d=document.createElement('div');d.className='vif-s';d.innerHTML='<p>Continuer avec ce travail</p><div class="rb"></div>';l.forEach(([c,page,t,f])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{let s=null;try{s=f(lire(cle))}catch{}if(!s){flotte('Il n’y a encore rien à transmettre. Complétez d’abord cet outil.');return}try{localStorage.setItem('cp-arrivee',JSON.stringify({c,s,de:nom}))}catch{}location.href=page};d.lastChild.append(b)});z.append(d)};
  const arrivee=c=>{const a=lire('cp-arrivee');if(a?.c!==c)return null;try{localStorage.removeItem('cp-arrivee')}catch{}setTimeout(()=>flotte(`Repris de « ${a.de} ». « Annuler » retrouve votre contenu précédent.`),400);return a.s};
  // « Rétablir » : ajouté après « Annuler ». lire() rend l'état en texte, poser(texte) le remet en gardant l'historique
  const refaire=(id,lireE,poser)=>{const a=document.getElementById(id);if(!a)return;const f=[],b=document.createElement('button');b.type='button';b.textContent='Rétablir';b.id=id.replace(/annule$/,'refaire');b.disabled=true;a.after(b);let avant='';const maj=()=>{b.disabled=!f.length||f.at(-1)[0]!==lireE()},bientot=()=>setTimeout(maj,0);
    a.addEventListener('click',()=>{avant=lireE()},true);a.addEventListener('click',()=>setTimeout(()=>{const j=lireE();if(j!==avant)f.push([j,avant]);if(f.length>40)f.shift();maj()},0));b.onclick=()=>{if(f.length&&f.at(-1)[0]===lireE()){const j=f.pop()[1];poser(j)}maj()};
    for(const t of['input','change','click','pointerup','keyup'])document.addEventListener(t,bientot)};
  return{plein,suite,arrivee,flotte,refaire}})();

// Fonctions partagées par les outils Ishikawa et 5 pourquoi. construire.js les place dans la page, au repère /*COMMUN*/.
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const ECRAN='"Encode Sans",Arial,sans-serif',FICHIER='"Segoe UI",Arial,sans-serif'; // une image enregistrée n'a pas accès aux polices du site
const toile=document.createElement('canvas').getContext('2d');
function couper(t,w,taille,police,gras){
  toile.font=`${gras?600:400} ${taille}px ${police}`;const large=s=>toile.measureText(s).width,o=[];let l='';
  for(let m of String(t).trim().split(/[ \n]+/)){
    while(m.length>1&&large(m)>w){let j=m.length;while(j>1&&large(m.slice(0,j))>w)j--;if(l)o.push(l);l='';o.push(m.slice(0,j));m=m.slice(j)}
    const n=l?l+' '+m:m;if(large(n)<=w)l=n;else{o.push(l);l=m}
  }
  o.push(l);return o;
}
const largeur=(t,taille,police,gras)=>{toile.font=`${gras?600:400} ${taille}px ${police}`;return toile.measureText(t).width};
const texteSvg=(l,x,y,taille,coul,o='')=>l.map((s,i)=>`<text x="${x}" y="${y+i*Math.round(taille*1.27)}" font-size="${taille}" fill="${coul}" ${o}>${esc(s)}</text>`).join('');
const debut=(w,h,police,nom,o='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family='${police}' ${o} aria-label="${esc(nom)}">`;
const enTexte=(rangs,s)=>rangs.map(l=>l.map(c=>{c=String(c);if(/^[=+\-@]/.test(c))c="'"+c;return s===';'?'"'+c.replace(/"/g,'""')+'"':c.replace(/[\t\r\n]+/g,' ')}).join(s)).join('\r\n');
// Boutons Enregistrer, Copier et Imprimer. p : préfixe des identifiants ; svg() et rangs() donnent le contenu.
function sorties(p,nom,svg,rangs){
  let sortie=null;const dire=t=>{$(p+'-message').textContent=t};
  const local=(n,b)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
  if(window.claude?.use)window.claude.use('downloads').then(d=>{if(d)sortie=(n,b)=>d.save({filename:n,data:b});else $(p+'-image').hidden=$(p+'-csv').hidden=true}).catch(()=>{});
  else{sortie=async(n,b)=>local(n,b);$(p+'-print').hidden=false;$(p+'-print').onclick=()=>print()}
  async function garder(n,b){
    if(!sortie){dire('L’enregistrement n’est pas encore prêt. Réessayez dans un instant.');return}
    try{await sortie(n,b);dire(`Fichier « ${n} » enregistré.`)}catch(x){dire(x?.code==='declined'?'Enregistrement annulé.':'Le fichier n’a pas pu être enregistré ici. Utilisez le bouton de copie.')}
  }
  $(p+'-image').onclick=()=>{
    const im=new Image();im.onerror=()=>dire('L’image n’a pas pu être créée.');
    im.onload=()=>{const m=28,c=document.createElement('canvas');c.width=(im.width+2*m)*2;c.height=(im.height+2*m)*2;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,2*m,2*m,im.width*2,im.height*2);c.toBlob(b=>garder(nom+'.png',b))};
    im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg());
  };
  $(p+'-csv').onclick=()=>garder(nom+'.csv',new Blob(['\ufeff'+enTexte(rangs(),';')],{type:'text/csv'}));
  $(p+'-copie').onclick=async()=>{try{await navigator.clipboard.writeText(enTexte(rangs(),'\t'));dire('Tableau copié. Collez-le dans Excel ou dans un document.')}catch{dire('La copie a été refusée par le navigateur.')}};
  return dire;
}
// Reprise du travail en cours : page rechargée, ou navigateur rouvert
function reprendre(cle,propre,lire,poser){
  const hot=window.claude?.hot,f=d=>{let s=propre(d?.e);if(!s)try{s=propre(JSON.parse(localStorage.getItem(cle)))}catch{}poser(s)};
  hot?.snapshot?.(()=>({e:lire()}));hot?.ready?hot.ready(f):f(hot?.data);
}
// Redessine un schéma quand sa largeur change ou quand la police arrive
function suivre(el,f){const g=()=>{const w=Math.round(el.clientWidth);if(w>0)f(w)};new ResizeObserver(g).observe(el);document.fonts?.ready.then(g)}
// Glisser-déposer à la souris, au stylet et au doigt (appui prolongé, ou départ immédiat sur la poignée .poig).
// prise : ce qui se prend ; nom(el) : étiquette ; corps(el) : élément grisé ; viser(el,x,y) : null ou {el,trait:[x,y,largeur],ok()}
const POIG='<svg viewBox="0 0 14 20" width="14" height="20" fill="currentColor" aria-hidden="true"><circle cx="4" cy="4" r="1.800"/><circle cx="10" cy="4" r="1.800"/><circle cx="4" cy="10" r="1.800"/><circle cx="10" cy="10" r="1.800"/><circle cx="4" cy="16" r="1.800"/><circle cx="10" cy="16" r="1.800"/></svg>';
const sousPoint=(x,y,q)=>{for(const n of document.elementsFromPoint(x,y)){const r=n.closest(q);if(r)return r}return null};
function glisser(zone,{prise,nom,corps=x=>x,viser}){
  if(!document.getElementById('gd-css')){const s=document.createElement('style');s.id='gd-css';s.textContent='.gd-on,.gd-on *{cursor:grabbing!important;user-select:none!important;-webkit-user-select:none!important}.gd-pris{opacity:.35;outline:0!important}.gd-ici{outline:3px solid #2571A5;outline-offset:-2px;background:#E8F1F8!important}rect.gd-ici{outline:0;fill:#DCEAF5!important;stroke:#2571A5!important;stroke-width:2!important}#gd-nom,#gd-trait{position:fixed;left:0;top:0;z-index:99;pointer-events:none}#gd-nom{max-width:260px;padding:9px 14px;background:#fff;border:2px solid #1D5F8E;border-radius:4px;box-shadow:0 8px 22px rgba(18,58,88,.28);font:600 16px/1.3 "Encode Sans",Arial,sans-serif;color:#1B2733;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#gd-trait{height:4px;border-radius:2px;background:#BF4A00}.poig{touch-action:none;cursor:grab!important}';document.head.append(s)}
  const st=document.createElement('style');st.textContent=prise.split(',').map(q=>'#'+zone.id+' '+q).join(',')+'{cursor:grab;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}';document.head.append(st);
  let g=null;const hote=()=>document.fullscreenElement||document.body,ote=()=>{g?.but?.el?.classList.remove('gd-ici');document.getElementById('gd-trait')?.remove()};
  const voir=()=>{ote();const b=g.but=viser(g.el,g.x,g.y);g.et.style.transform=`translate(${Math.min(g.x+14,innerWidth-g.et.offsetWidth-6)}px,${g.y+16}px)`;if(!b)return;b.el?.classList.add('gd-ici');if(b.trait){const t=document.createElement('div');t.id='gd-trait';t.style.width=b.trait[2]+'px';t.style.transform=`translate(${b.trait[0]}px,${b.trait[1]-2}px)`;hote().append(t)}};
  const partir=()=>{g.on=true;clearTimeout(g.t);corps(g.el).classList.add('gd-pris');document.documentElement.classList.add('gd-on');g.et=document.createElement('div');g.et.id='gd-nom';g.et.textContent=nom(g.el);hote().append(g.et);if(g.doigt)navigator.vibrate?.(15);voir();
    const suite=()=>{if(!g?.on)return;const h=70,d=g.y<h?g.y-h:g.y>innerHeight-h?g.y-innerHeight+h:0;if(d){const f=document.fullscreenElement,a=f?f.scrollTop:scrollY;(f||window).scrollBy({top:d/5,behavior:'instant'});if((f?f.scrollTop:scrollY)!==a)voir()}requestAnimationFrame(suite)};requestAnimationFrame(suite)};
  const finir=poser=>{if(!g)return;const k=g;clearTimeout(k.t);if(k.on){ote();k.et.remove();corps(k.el).classList.remove('gd-pris');document.documentElement.classList.remove('gd-on');const stop=ev=>{ev.stopPropagation();ev.preventDefault()};addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>removeEventListener('click',stop,true),60)}g=null;if(k.on&&poser)k.but?.ok()};
  zone.addEventListener('pointerdown',ev=>{if(g||ev.button||!ev.isPrimary||ev.target.closest('input,textarea,select'))return;const el=ev.target.closest(prise);if(!el||!zone.contains(el))return;
    g={el,id:ev.pointerId,x:ev.clientX,y:ev.clientY,x0:ev.clientX,y0:ev.clientY,doigt:ev.pointerType==='touch'};g.libre=!g.doigt||!!ev.target.closest('.poig');if(!g.libre)g.t=setTimeout(()=>g&&!g.on&&partir(),350)});
  addEventListener('pointermove',ev=>{if(!g||ev.pointerId!==g.id)return;g.x=ev.clientX;g.y=ev.clientY;if(g.on)voir();else if(Math.hypot(g.x-g.x0,g.y-g.y0)>(g.libre?5:9)){if(g.libre)partir();else{clearTimeout(g.t);g=null}}});
  addEventListener('pointerup',ev=>{if(g&&ev.pointerId===g.id)finir(true)});addEventListener('pointercancel',ev=>{if(g&&ev.pointerId===g.id)finir(false)});
  addEventListener('keydown',ev=>{if(g?.on&&ev.key==='Escape'){ev.preventDefault();finir(false)}});
  zone.addEventListener('touchmove',ev=>{if(g?.on)ev.preventDefault()},{passive:false});zone.addEventListener('contextmenu',ev=>{if(g?.doigt)ev.preventDefault()});zone.addEventListener('dragstart',ev=>ev.preventDefault());
}
// Place d'un dépôt dans une liste : premier élément dont le milieu est sous le pointeur, et trait à afficher
function placer(els,y,boite){const i=els.findIndex(n=>{const r=n.getBoundingClientRect();return r.top+r.height/2>y}),b=boite.getBoundingClientRect();
  const a=i<0?els.at(-1)?.getBoundingClientRect().bottom:els[i].getBoundingClientRect().top,p=i>0?els[i-1].getBoundingClientRect().bottom:null;return{i:i<0?els.length:i,trait:a==null?null:[b.left+6,i>0&&p<=a?(p+a)/2:a,Math.max(20,b.width-12)]}}

{

/*CALCUL*/
const DEG=['','Cause possible','Cause probable','Cause avérée'],MAX=8;
const PERSONNE=['inattention','erreur humaine','étourderie','négligence','négligent','a oublié','ont oublié','pas fait attention','pas concentré','mauvaise volonté','paresse','distrait'];
const remarque=t=>PERSONNE.some(m=>t.toLowerCase().includes(m))?'Cette réponse désigne une personne. Demandez ce qui a permis l’erreur.':'';
const rep=(t,p=0,k=[],r=false,a=['','',''])=>({t,p,k,r,a});
// Parcourt l'arbre : chaque réponse avec sa profondeur, son chemin et la suite de réponses qui y mène
function* parcours(l,ch=[],s=[]){for(let i=0;i<l.length;i++){const x=l[i],c=[...ch,i],t=[...s,x];yield{x,c,s:t,i};yield*parcours(x.k,c,t)}}
const DET=/^(Le|La|Les|L’|L'|Un|Une|Des|Du|Aucun|Aucune|Ce|Cet|Cette|Ces|Il|Elle|Ils|Elles|On|Nous|Seul|Seule|Chaque|Personne|Notre|Nos)(?=[\s’']|(?<=[’'])|$)/;
const net=t=>t.trim().replace(/[\s.;,]+$/,''),bas=t=>net(t).replace(DET,m=>m.toLowerCase());
const relire=(s,pb)=>[net(s.at(-1).t),...s.slice(0,-1).reverse().map(x=>bas(x.t)),bas(pb)].filter(Boolean);
function bilan(e){
  const T=[...parcours(e[e.mode])].filter(n=>n.x.t.trim()),R=T.filter(n=>n.x.r);
  if(!e.pb.trim())return{lecture:'Décrivez d’abord le problème.',avis:'',R};
  if(!T.length)return{lecture:e.mode==='c'?'Demandez « Pourquoi ? » une première fois.':'Demandez pourquoi c’est un problème.',avis:'',R};
  if(e.mode==='e')return{lecture:e.fin.trim()?'Votre conclusion est écrite. Vérifiez-la avec les personnes concernées.':'Écrivez votre conclusion : est-ce encore un problème ?',avis:'',R};
  const haute=R.find(n=>n.c.length<3),sans=R.filter(n=>!n.x.a[0].trim()).length;
  return{R,lecture:!R.length?'Continuez jusqu’à une cause sur laquelle vous pouvez agir.':R.length===1?`Cause racine : ${bas(R[0].x.t)}.`:`${R.length} causes racines trouvées.`,
    avis:haute?`Vous vous arrêtez après ${haute.c.length===1?'un seul « pourquoi »':'deux « pourquoi »'}. Vérifiez que l’action empêchera le retour du problème.`:sans?`${sans>1?sans+' causes racines n’ont':'Une cause racine n’a'} pas encore d’action.`:''};
}
/*FIN*/
function dessin(e,w,police){
  const m=e.mode,T=[...parcours(e[m])].filter(n=>n.x.t.trim()),prof=Math.max(1,...T.map(n=>n.c.length)),pas=Math.min(44,Math.max(16,(w-230)/prof)),L=Math.max(190,w-prof*pas),TT=16,LH=20;
  const q=m==='c'?'Pourquoi ?':'Pourquoi est-ce un problème ?';let s='',y=0;const bases={};
  const boite=(X,t,fond,trait,coul,o={})=>{const l=couper(t,L-26,TT,police,o.gras),h=l.length*LH+20+(o.sur?19:0);s+=`<rect x="${X+.75}" y="${y+.75}" width="${L-1.5}" height="${h-1.5}" rx="3" fill="${fond}" stroke="${trait}" stroke-width="1.5" ${o.tirets?'stroke-dasharray="5 4"':''}/>`+(o.sur?texteSvg([o.sur],X+13,y+24,14,coul,'opacity=".85"'):'')+texteSvg(l,X+13,y+25.5+(o.sur?19:0),TT,coul,o.gras?'font-weight="600"':'');return h};
  let h=boite(0,e.pb.trim()||'Problème','#BF4A00','#BF4A00','#fff',{gras:true,sur:'Problème'});y+=h;bases['']=y;
  for(const n of T){
    const X=n.c.length*pas,p=n.c.slice(0,-1).join('.'),xp=X-pas+Math.min(16,pas*.45);y+=8;
    s+=texteSvg([n.i?'Autre réponse':q],X+2,y+14,14.5,'#1D5F8E','font-weight="600"');
    if(m==='c'&&n.x.p){const t=DEG[n.x.p].toLowerCase();s+=texteSvg([t],X+L-largeur(t,14,police)-2,y+14,14,'#566472')}
    y+=21;const ym=y+20;s=`<path d="M${xp} ${bases[p]}V${ym}H${X-3}" fill="none" stroke="#2571A5" stroke-width="2"/><path d="M${X-8} ${ym-5}L${X} ${ym}L${X-8} ${ym+5}z" fill="#2571A5"/>`+s;
    h=n.x.r&&m==='c'?boite(X,n.x.t,'#123A58','#123A58','#fff',{gras:true,sur:'Cause racine'}):m==='e'?boite(X,n.x.t,'#FDF0E6','#D35400','#1B2733'):boite(X,n.x.t,'#E8F1F8',n.x.p===3?'#123A58':'#2571A5','#1B2733',{tirets:n.x.p===1});
    y+=h;bases[n.c.join('.')]=y;
  }
  if(m==='e'&&e.fin.trim()){y+=18;y+=boite(0,e.fin,'#123A58','#123A58','#fff',{gras:true,sur:'Conclusion'})}
  return debut(w,y+2,police,'Les 5 pourquoi : '+(e.pb||'problème'),'role="img"')+s+'</svg>';
}
const EX={
axes:{mode:'c',pb:'Le tour n° 3 produit des axes hors tolérance pendant la première heure',fin:'',e:[],c:[
rep('Les cotes dérivent tant que la machine est froide',3,[rep('La production démarre sans mise en température',3,[rep('La gamme ne prévoit pas de mise en température',3,[rep('La gamme n’a pas été revue à l’arrivée du tour n° 3',2,[rep('Aucune revue des gammes n’est prévue pour une nouvelle machine',2,[],true,['Ajouter la revue des gammes à la liste de réception d’une machine','Responsable des méthodes','15 janvier'])])])])]),
rep('Le défaut n’est vu qu’au contrôle final',3,[rep('La première pièce de la journée n’est pas mesurée',3,[rep('Le plan de contrôle prévoit un seul contrôle par série',3,[],true,['Mesurer la première pièce, puis une pièce toutes les 15 minutes pendant la première heure','Responsable qualité','8 janvier'])])])]},
machine:{mode:'c',pb:'La machine a fabriqué des pièces non conformes',fin:'',e:[],c:[rep('La machine s’est déréglée',0,[rep('La maintenance n’a pas été effectuée sur un organe critique de la machine',0,[rep('La personne chargée de la maintenance ne savait pas que cet organe devait être remplacé',0,[rep('Le nouveau personnel chargé de la maintenance de la machine n’a pas été formé',0,[rep('Les connaissances sur le fonctionnement de la machine n’ont pas été formalisées',0,[],true)])])])])]},
outil:{mode:'e',pb:'Un outil est cassé dans un atelier',c:[],e:[rep('La fin d’un ordre de fabrication de 100 pièces ne peut pas être réalisée',0,[rep('Les trois dernières pièces du lot manquent à cause de l’outil cassé',0,[rep('Le besoin réel n’est que de 95 pièces, et 97 pièces sont disponibles')])])],fin:'Ce n’est plus un problème : la réalisation des trois dernières pièces est devenue inutile.'}};
function propre(s){if(!s||!Array.isArray(s.c)||!Array.isArray(s.e))return null;
  const f=(l,n)=>n>MAX||!Array.isArray(l)?[]:l.filter(x=>x&&typeof x==='object').map(x=>({t:String(x.t||''),p:[1,2,3].includes(x.p)?x.p:0,k:f(x.k,n+1),r:!!x.r,a:[0,1,2].map(i=>String(x.a?.[i]||''))}));
  return{mode:s.mode==='e'?'e':'c',pb:String(s.pb||''),fin:String(s.fin||''),c:f(s.c,1),e:f(s.e,1)}}
let e=propre(EX.axes),pile=[];const garni=()=>{for(const m of['c','e'])if(!e[m].length)e[m].push(rep(''))};
const dire=sorties('w','5-pourquoi',()=>dessin(e,760,FICHIER),()=>[['Problème',e.pb,'','','','',''],['Niveau','Réponse','Degré de confiance','Cause racine','Action','Responsable','Échéance'],...[...parcours(e[e.mode])].filter(n=>n.x.t.trim()).map(({x,c})=>[c.length,x.t,DEG[x.p],x.r?'Oui':'',...x.a]),...(e.mode==='e'?[['Conclusion',e.fin,'','','','','']]:[])]);
const retenir=()=>{pile.push(JSON.stringify(e));if(pile.length>30)pile.shift();$('w-annule').disabled=false};
const chemin=s=>s.split('.').map(Number),liste=c=>c.slice(0,-1).reduce((l,i)=>l[i].k,e[e.mode]),noeud=s=>{const c=chemin(s);return liste(c)[c.at(-1)]};
const graphe=()=>{const w=Math.round($('w-graphe').clientWidth);if(w>0)$('w-graphe').innerHTML=dessin(e,w,ECRAN)};
function bloc(l,p){
  const n=p?p.split('.').length+1:1,c=e.mode==='c',dep=[...parcours(e[e.mode])].length>1;
  return`<div class="q-bloc"><p>${n}. ${c?'Pourquoi ?':'Pourquoi est-ce un problème ?'}</p>${l.map((x,i)=>{const q=(p?p+'.':'')+i,f=!x.k.length;
    return`<div class="rep${x.r&&c?' racine':''}" data-p="${q}"><textarea rows="1" maxlength="220" aria-label="Réponse ${q.split('.').map(v=>+v+1).join('.')}" placeholder="Parce que…">${esc(x.t)}</textarea><p class="r-avis" role="status">${c?remarque(x.t):''}</p><div class="rep-o">${dep?`<button data-g="dep" class="poig" aria-label="Déplacer la réponse ${q.split('.').map(v=>+v+1).join('.')} : glissez, ou utilisez les flèches du clavier">${POIG}</button>`:''}${c?`<select aria-label="Degré de confiance"><option value="0">À évaluer</option>${[1,2,3].map(d=>`<option value="${d}"${x.p===d?' selected':''}>${DEG[d].slice(6).replace(/^./,m=>m.toUpperCase())}</option>`).join('')}</select>`:''}${f&&!x.r&&n<MAX?`<button data-g="creuser">${c?'Demander pourquoi':'Continuer'}</button>`:''}${f&&c?`<button data-g="racine" aria-pressed="${x.r}">Cause racine</button>`:''}${c&&x.t.trim()?'<button data-g="autre">Autre réponse</button>':''}<button data-g="ote" class="x" aria-label="Supprimer cette réponse">×</button></div>${f?'':bloc(x.k,q)}</div>`}).join('')}</div>`;
}
const ajuster=t=>{t.style.height='auto';t.style.height=t.scrollHeight+2+'px'},ajusterTout=()=>{if($('w-arbre').clientWidth)document.querySelectorAll('.pq .rep textarea,#w-pb,.act textarea').forEach(ajuster)};
function suite(neuf){
  const b=bilan(e),c=e.mode==='c';$('w-lecture').textContent=b.lecture;$('w-avis').textContent=b.avis;graphe();
  $('w-relire').hidden=!b.R.length;if(b.R.length)$('w-relire').innerHTML='<h2>Relire dans l’autre sens</h2><p>Chaque « donc » doit rester logique. Sinon, il manque une étape.</p>'+b.R.map(n=>`<p>${relire(n.s,e.pb).map(esc).join(', <strong>donc</strong> ')}.</p>`).join('');
  $('w-actions').hidden=!b.R.length;if(neuf)$('w-actions').innerHTML='<h2>Agir sur la cause racine</h2>'+b.R.map(n=>{const p=n.c.join('.');return`<h3>${esc(net(n.x.t))}</h3><div class="act" data-p="${p}">${['Action à engager','Responsable','Échéance'].map((l,i)=>`<div><label for="w-a${i}-${p}">${l}</label>${i?`<input id="w-a${i}-${p}" data-i="${i}" maxlength="80" autocomplete="off" value="${esc(n.x.a[i])}">`:`<textarea id="w-a0-${p}" data-i="0" rows="1" maxlength="220">${esc(n.x.a[0])}</textarea>`}</div>`).join('')}</div>`}).join('');
  for(const i of['w-image','w-csv','w-copie'])$(i).disabled=!e[e.mode].some(x=>x.t.trim());$('w-annule').disabled=!pile.length;
  try{localStorage.setItem('cp-5pourquoi-1',JSON.stringify(e))}catch{}
}
function tout(){
  garni();$('w-glisse').hidden=[...parcours(e[e.mode])].length<2;$('w-pb').value=e.pb;$('w-fin').value=e.fin;$('w-fin-z').hidden=e.mode==='c';
  document.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===e.mode));
  $('w-arbre').innerHTML=bloc(e[e.mode],'');suite(true);ajusterTout();
}
const viser=p=>$('w-arbre').querySelector(`[data-p="${p}"] textarea`)?.focus();
const poser=s=>{retenir();e=propre(s);tout()};
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{e.mode=b.dataset.w;tout()});
$('w-pb').oninput=()=>{e.pb=$('w-pb').value;ajuster($('w-pb'));suite()};$('w-pb').onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();viser('0')}};$('w-fin').oninput=()=>{e.fin=$('w-fin').value;suite()};
$('w-arbre').oninput=ev=>{const d=ev.target.closest('.rep'),x=noeud(d.dataset.p);if(ev.target.tagName==='SELECT'){retenir();x.p=+ev.target.value}else{const vide=!x.t.trim();x.t=ev.target.value;ajuster(ev.target);if(e.mode==='c')d.querySelector('.r-avis').textContent=remarque(x.t);
  if(vide!==!x.t.trim()&&e.mode==='c'){const p=d.dataset.p,s=ev.target.selectionStart;$('w-arbre').innerHTML=bloc(e[e.mode],'');ajusterTout();viser(p);const t=$('w-arbre').querySelector(`[data-p="${p}"] textarea`);t.setSelectionRange(s,s)}}suite()};
let avant='';for(const z of['w-arbre','w-actions','w-pb','w-fin']){$(z).addEventListener('focusin',()=>{avant=JSON.stringify(e)});$(z).addEventListener('change',ev=>{if(ev.target.tagName!=='SELECT'&&avant&&avant!==JSON.stringify(e)){pile.push(avant);avant=JSON.stringify(e);$('w-annule').disabled=false;if(z==='w-arbre'){suite(true);ajusterTout()}}})}
$('w-arbre').onkeydown=ev=>{if(ev.key!=='Enter'||ev.shiftKey||ev.target.tagName!=='TEXTAREA')return;ev.preventDefault();ev.target.closest('.rep').querySelector(':scope>.rep-o [data-g=creuser]')?.click()};
$('w-arbre').onclick=ev=>{const b=ev.target.closest('[data-g]');if(!b)return;const g=b.dataset.g;
  const p=b.closest('.rep').dataset.p,x=noeud(p);
  if(g==='autre'){retenir();const c=chemin(p),l=liste(c);let j=l.findIndex(y=>!y.t.trim());if(j<0)j=l.push(rep(''))-1;tout();viser([...c.slice(0,-1),j].join('.'))}
  if(g==='creuser'){if(!x.t.trim()){viser(p);return}retenir();x.k.push(rep(''));tout();viser(p+'.0')}
  if(g==='racine'){if(!x.t.trim()){viser(p);return}retenir();x.r=!x.r;tout();$('w-arbre').querySelector(`[data-p="${p}"] [data-g=racine]`).focus()}
  if(g==='ote'){retenir();const c=chemin(p);liste(c).splice(c.at(-1),1);tout();dire(x.k.length?'Réponse supprimée avec sa suite. « Annuler » la rétablit.':'Réponse supprimée. « Annuler » la rétablit.')}};
// Déplacer une réponse avec sa suite
const haut=x=>1+Math.max(0,...x.k.map(haut)),dans=(x,y)=>x===y||x.k.some(k=>dans(k,y)),trouve=x=>[...parcours(e[e.mode])].find(n=>n.x===x);
const permis=(x,y,ou)=>!dans(x,y)&&trouve(y).c.length-(ou==='sous'?0:1)+haut(x)<=MAX;
function deplacer(x,y,ou){const s=JSON.stringify(e),l=liste(trouve(x).c);l.splice(l.indexOf(x),1);let t='Réponse déplacée.';
  if(ou==='sous'){y.k=y.k.filter(k=>k.t.trim()||k.k.length);y.k.push(x);if(y.r){y.r=false;t='Réponse déplacée. La réponse du dessus n’est plus une cause racine.'}}else{const d=liste(trouve(y).c);d.splice(d.indexOf(y)+(ou==='apres'?1:0),0,x)}
  if(s===JSON.stringify(e))return;pile.push(s);if(pile.length>30)pile.shift();tout();dire(t+' « Annuler » revient en arrière.');$('w-arbre').querySelector(`[data-p="${trouve(x).c.join('.')}"]>.rep-o .poig`)?.focus({preventScroll:true})}
glisser($('w-arbre'),{prise:'.poig',corps:b=>b.closest('.rep'),nom:b=>noeud(b.closest('.rep').dataset.p).t.trim()||'Réponse vide',viser(b,px,py){const x=noeud(b.closest('.rep').dataset.p),z=$('w-arbre').getBoundingClientRect();if(px<z.left-40||px>z.right+40)return null;
  let m=null;for(const r of $('w-arbre').querySelectorAll('.rep')){const a=r.getBoundingClientRect(),o=r.querySelector(':scope>.rep-o').getBoundingClientRect(),d=py<a.top?a.top-py:py>o.bottom?py-o.bottom:0;if(!m||d<m.d)m={d,r,a,h:o.bottom-a.top}}
  if(!m||m.d>60)return null;const y=noeud(m.r.dataset.p),q=(py-m.a.top)/m.h,ou=q<.25?'avant':q>.8&&!y.k.length?'apres':'sous';if(!permis(x,y,ou))return null;
  return ou==='sous'?{el:m.r.querySelector('textarea'),ok:()=>deplacer(x,y,ou)}:{trait:[m.a.left,ou==='avant'?m.a.top-5:m.a.top+m.h+5,m.a.width],ok:()=>deplacer(x,y,ou)}}});
$('w-arbre').addEventListener('keydown',ev=>{const b=ev.target.closest('.poig');if(!b||!/^Arrow/.test(ev.key))return;ev.preventDefault();const c=chemin(b.closest('.rep').dataset.p),l=liste(c),i=c.at(-1),x=l[i],[y,ou]={ArrowUp:[l[i-1],'avant'],ArrowDown:[l[i+1],'apres'],ArrowRight:[l[i-1],'sous'],ArrowLeft:[c.length>1&&noeud(c.slice(0,-1).join('.')),'apres']}[ev.key];if(y&&permis(x,y,ou))deplacer(x,y,ou)});
$('w-actions').oninput=ev=>{const x=noeud(ev.target.closest('.act').dataset.p);x.a[+ev.target.dataset.i]=ev.target.value;if(ev.target.tagName==='TEXTAREA')ajuster(ev.target);suite()};
$('w-neuve').onclick=()=>{poser({mode:e.mode,pb:'',fin:'',c:[],e:[]});dire('Nouvelle analyse. « Annuler » rétablit la précédente.');$('w-pb').focus()};
$('w-annule').onclick=()=>{if(pile.length){e=propre(JSON.parse(pile.pop()));tout();dire('')}};
document.querySelectorAll('[data-wex]').forEach(b=>b.onclick=()=>poser(EX[b.dataset.wex]));
document.addEventListener('outil:exemple',ev=>{if(EX[ev.detail])poser(EX[ev.detail])});
VIF.refaire('w-annule',()=>JSON.stringify(e),j=>{retenir();e=propre(JSON.parse(j));tout()});
reprendre('cp-5pourquoi-1',propre,()=>e,s=>{if(s)e=s;const a=propre(VIF.arrivee('cp-5pourquoi-1'));if(a){pile.push(JSON.stringify(e));e=a}tout()});
suivre($('w-graphe'),graphe);suivre($('w-arbre'),ajusterTout);
// Schémas du cours
const suiteDe=n=>n?[rep('Parce que…',0,suiteDe(n-1),n===1)]:[],FIG={principe:{mode:'c',pb:'Ce qui est constaté',fin:'',c:suiteDe(5)},machine:EX.machine,outil:EX.outil,axes:EX.axes};
document.querySelectorAll('[data-cinq]').forEach(d=>suivre(d,w=>{d.innerHTML=dessin(FIG[d.dataset.cinq],Math.min(w,620),ECRAN)}));
}

VIF.plein('5pourquoi');
VIF.suite('5pourquoi','cp-5pourquoi-1',"5 pourquoi",[['cp-planaction-1','outil-fiche-action.html#outil','Plan d’action',e=>{const o=[],f=l=>l.forEach(x=>{if(x.r)o.push({a:x.a[0]||'Agir sur : '+x.t,q:x.a[1],t:'Corrective'});f(x.k)});f(e[e.mode]);return o.length?{h:{o:'Résoudre : '+e.pb},l:o}:null}]]);
})();
(()=>{const Q=[
['Quand arrêtez-vous de demander « Pourquoi ? » ?',['Toujours après cinq questions','Quand je peux agir durablement sur la cause','Quand je trouve la personne responsable'],1,'Cinq est une moyenne. L’objectif est une cause sur laquelle vous pouvez agir.'],
['Réponse obtenue : « L’opérateur a oublié le contrôle. » Que faites-vous ?',['Je demande ce qui a permis cet oubli','Je note la cause racine','Je rappelle la consigne à l’opérateur'],0,'Le pourquoi ne cherche pas un coupable, il cherche une cause.'],
['Un problème a deux explications indépendantes. Que faites-vous ?',['Je garde la plus simple','Je recommence avec un autre problème','Je creuse les deux branches'],2,'Un problème peut avoir plusieurs causes racines.'],
['Comment vérifiez-vous la logique de la chaîne ?',['Je compte cinq réponses','Je la relis depuis la cause racine en disant « donc »','Je choisis la réponse la plus courte'],1,'Si un « donc » sonne faux, il manque une étape ou la réponse est inexacte.'],
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

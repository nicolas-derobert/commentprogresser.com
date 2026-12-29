(()=>{'use strict';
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
  const n=p?p.split('.').length+1:1,c=e.mode==='c';
  return`<div class="q-bloc"><p>${n}. ${c?'Pourquoi ?':'Pourquoi est-ce un problème ?'}</p>${l.map((x,i)=>{const q=(p?p+'.':'')+i,f=!x.k.length;
    return`<div class="rep${x.r&&c?' racine':''}" data-p="${q}"><textarea rows="1" maxlength="220" aria-label="Réponse ${q.split('.').map(v=>+v+1).join('.')}" placeholder="Parce que…">${esc(x.t)}</textarea><p class="r-avis" role="status">${c?remarque(x.t):''}</p><div class="rep-o">${c?`<select aria-label="Degré de confiance"><option value="0">À évaluer</option>${[1,2,3].map(d=>`<option value="${d}"${x.p===d?' selected':''}>${DEG[d].slice(6).replace(/^./,m=>m.toUpperCase())}</option>`).join('')}</select>`:''}${f&&!x.r&&n<MAX?`<button data-g="creuser">${c?'Demander pourquoi':'Continuer'}</button>`:''}${f&&c?`<button data-g="racine" aria-pressed="${x.r}">Cause racine</button>`:''}${c&&x.t.trim()?'<button data-g="autre">Autre réponse</button>':''}<button data-g="ote" class="x" aria-label="Supprimer cette réponse">×</button></div>${f?'':bloc(x.k,q)}</div>`}).join('')}</div>`;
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
  garni();$('w-pb').value=e.pb;$('w-fin').value=e.fin;$('w-fin-z').hidden=e.mode==='c';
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
$('w-actions').oninput=ev=>{const x=noeud(ev.target.closest('.act').dataset.p);x.a[+ev.target.dataset.i]=ev.target.value;if(ev.target.tagName==='TEXTAREA')ajuster(ev.target);suite()};
$('w-neuve').onclick=()=>{poser({mode:e.mode,pb:'',fin:'',c:[],e:[]});dire('Nouvelle analyse. « Annuler » rétablit la précédente.');$('w-pb').focus()};
$('w-annule').onclick=()=>{if(pile.length){e=propre(JSON.parse(pile.pop()));tout();dire('')}};
document.querySelectorAll('[data-wex]').forEach(b=>b.onclick=()=>poser(EX[b.dataset.wex]));
document.addEventListener('outil:exemple',ev=>{if(EX[ev.detail])poser(EX[ev.detail])});
reprendre('cp-5pourquoi-1',propre,()=>e,s=>{if(s)e=s;tout()});
suivre($('w-graphe'),graphe);suivre($('w-arbre'),ajusterTout);
// Schémas du cours
const suiteDe=n=>n?[rep('Parce que…',0,suiteDe(n-1),n===1)]:[],FIG={principe:{mode:'c',pb:'Ce qui est constaté',fin:'',c:suiteDe(5)},machine:EX.machine,outil:EX.outil,axes:EX.axes};
document.querySelectorAll('[data-cinq]').forEach(d=>suivre(d,w=>{d.innerHTML=dessin(FIG[d.dataset.cinq],Math.min(w,620),ECRAN)}));
}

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

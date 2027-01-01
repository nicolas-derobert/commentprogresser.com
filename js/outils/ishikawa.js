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
const FAM={milieu:['Milieu','température, luminosité, humidité, pression, ambiance'],moyens:['Moyens','machines, outils'],methode:['Méthode','choix des méthodes, marche à suivre, document décrivant la tâche, application de la méthode'],matiere:['Matière','référence d’un acier, huile, papier, informations'],mo:['Main-d’œuvre','connaissances, compétences, comportement, organisation de l’équipe'],mesure:['Mesure','instrument, étalonnage, conditions de contrôle']};
const INF=['Sans effet','Faible','Modérée','Forte'],PROB=['Écartée','Possible','Probable','Avérée'];
const actives=e=>Object.keys(FAM).filter(f=>f!=='mesure'||e.six);
const ecartee=x=>x.p===0||x.i===0,note=x=>ecartee(x)?-1:(x.i||0)*(x.p||0);
function bilan(e){
  const l=e.c.filter(x=>x.f),a=e.c.length-l.length,eval_=l.filter(x=>note(x)>0),ok=eval_.some(x=>x.c)?eval_.filter(x=>x.c):eval_;
  const m=ok.slice().sort((x,y)=>note(y)-note(x)||y.i-x.i)[0],reste=l.filter(x=>!ecartee(x)&&(x.i==null||x.p==null)).length;
  const vides=actives(e).filter(f=>!l.some(x=>x.f===f)).map(f=>FAM[f][0].toLowerCase());
  const sans=l.find(x=>x.p===3&&!x.v.trim());
  return{
    lecture:!e.effet.trim()?'Décrivez d’abord l’effet constaté.':!e.c.length?'Ajoutez les causes possibles, une par une.':m?`Cause à ${m.p===3?'traiter':'vérifier'} en premier : « ${m.t} ».`:'Choisissez une cause, puis notez son influence et sa probabilité.',
    avis:!e.c.length?'':a?`${a>1?a+' causes restent':'Une cause reste'} à classer dans une famille.`:vides.length?`Aucune cause dans : ${vides.join(', ')}. Reprenez la réflexion famille par famille.`:sans?`« ${sans.t} » est notée avérée. Indiquez la preuve dans « Vérification ».`:reste?`${reste>1?reste+' causes restent':'Une cause reste'} à évaluer.`:''};
}
/*FIN*/
const PIED='Influence : 1 faible, 2 modérée, 3 forte. Probabilité : 1 possible, 2 probable, 3 avérée. C : cause contrôlable.';
const NI=['#fff','#fff','#F3B489','#BF4A00'],NP=['#fff','#fff','#2571A5','#123A58'];
function pastilles(x,X,Y){ // carré : influence ; rond : probabilité ; C : contrôlable
  let s='',a=X;const T=(t,c)=>{s+=`<text x="${a+9}" y="${Y+13.5}" text-anchor="middle" font-size="12.5" font-weight="600" fill="${c}">${t}</text>`;a+=22};
  if(x.i!=null){s+=`<rect x="${a}" y="${Y}" width="18" height="18" fill="${NI[x.i]}" stroke="#BF4A00"/>`;T(x.i,x.i===3?'#fff':x.i===2?'#1B2733':'#B84700')}
  if(x.p!=null){s+=`<circle cx="${a+9}" cy="${Y+9}" r="9" fill="${NP[x.p]}" stroke="${x.p===3?'#123A58':'#2571A5'}"/>`;T(x.p,x.p>1?'#fff':'#1D5F8E')}
  if(x.c){s+=`<rect x="${a}" y="${Y}" width="18" height="18" fill="#fff" stroke="#1B2733"/>`;T('C','#1B2733')}
  return s;
}
function dessin(e,w,police,o={}){
  const nom=f=>o.noms||FAM[f][0],A=actives(e),par=f=>e.c.filter(x=>x.f===f),TT=14.5,LH=18,actif=o.actif;
  const bout=(q,lib)=>actif?` role="button" tabindex="0" ${q} aria-label="${esc(lib)}"`:'';
  const bloc=(x,X,Y,tw,l)=>{const h=l.length*LH,b=x.i!=null||x.p!=null||x.c,off=ecartee(x);
    return`<g${bout(`data-c="${x.id}"`,'Cause : '+x.t)}${o.pale&&!b?' opacity=".45"':off?' opacity=".6"':''}>${o.sel&&x.id===o.sel?`<rect x="${X-5}" y="${Y-3}" width="${tw+10}" height="${h+(b?22:0)+8}" fill="#E8F1F8"/>`:`<rect x="${X}" y="${Y}" width="${tw}" height="${h+(b?22:0)}" fill="transparent"/>`}${b?pastilles(x,X,Y):''}${texteSvg(l,X,Y+(b?22:0)+13.5,TT,'#1B2733',(off?'text-decoration="line-through"':'')+(note(x)>=6?' font-weight="600"':''))}</g>`};
  const boite=(f,X,Y,L,H)=>`<g${bout(`data-f="${f}"`,'Ajouter une cause : '+nom(f))}><rect x="${X}" y="${Y}" width="${L}" height="${H}" rx="3" fill="#1D5F8E"/><text x="${X+L/2}" y="${Y+H/2+5.5}" text-anchor="middle" font-size="16" font-weight="600" fill="#fff">${esc(nom(f))}</text></g>`;
  const zn=(f,X,Y,L,H)=>actif?`<rect data-z="${f}" x="${X}" y="${Y}" width="${L}" height="${H}" rx="4" fill="transparent"/>`:'';let Z='';
  const effet=e.effet.trim()||'Effet constaté',lab=`Diagramme d’Ishikawa : ${effet}`,role=actif?'role="group"':'role="img"';
  const mes=(x,tw)=>{const l=couper(x.t,tw,TT,police,note(x)>=6),b=x.i!=null||x.p!=null||x.c;return{x,l,h:l.length*LH+(b?22:0)+6}};
  if(w<700){ // téléphone : l'arête principale devient verticale
    const le=couper(effet,w-28,18,police,true),he=le.length*23+22;let s='',y=he+26,fin=y;
    for(const f of A){const yz=y;const L=Math.max(130,largeur(nom(f),16,police,true)+28);s+=`<path d="M13 ${y+17}H34" stroke="#2571A5" stroke-width="2"/>`+boite(f,34,y,L,34);fin=y+17;y+=34;
      const y0=y;let yl=y;for(const x of par(f)){const m=mes(x,w-68);y+=12;s+=`<path d="M46 ${y+9}H58" stroke="#2571A5" stroke-width="1.5"/>`+bloc(x,64,y,w-68,m.l);yl=y+9;y+=m.h-6}
      if(yl>y0)s=`<path d="M46 ${y0}V${yl}" stroke="#2571A5" stroke-width="1.5"/>`+s;Z+=zn(f,26,yz-4,w-26,y-yz+12);y+=20}
    return debut(w,y,police,lab,role)+Z+`<path d="M13 ${fin}V${he+8}" stroke="#2571A5" stroke-width="4"/><path d="M4 ${he+14}L13 ${he}L22 ${he+14}z" fill="#2571A5"/>`+s+`<rect width="${w}" height="${he}" rx="3" fill="#BF4A00"/>`+texteSvg(le,14,29,18,'#fff','font-weight="600"')+'</svg>';
  }
  const le0=w<900?142:200,col=(w-le0-30)/3,haut=A.slice(0,3),bas=A.slice(3),HB=34,x0=col*.7,x1=col-4,tw=x0-20;
  const cote=(F,dec)=>{const l=F.map((f,i)=>({f,X:i*col+dec,m:par(f).map(x=>mes(x,tw))}));return{l,H:Math.max(o.court?84:116,...l.map(q=>q.m.reduce((a,m)=>a+m.h+12,18)))}};
  const h=cote(haut,0),b=cote(bas,bas.length<3?col*.5:0),le=couper(effet,le0-24,17,police,true),he=le.length*22+26;
  const Y=Math.max(HB+h.H,he/2),fin=Math.max(Y+b.H+HB,Y+he/2),yB=Y+b.H,pied=o.legende?44:2;let s='';
  for(const[q,sens]of[[h,1],[b,-1]])for(const{f,X,m}of q.l){
    Z+=zn(f,X,sens>0?0:Y+4,col-6,sens>0?Y-4:yB+HB-Y-4);const L=Math.max(120,largeur(nom(f),16,police,true)+28),ya=sens>0?HB:yB,bx=y=>X+x1+(x0-x1)*(y-Y)/(ya-Y);
    s+=`<path d="M${X+x0} ${ya}L${X+x1} ${Y}" stroke="#2571A5" stroke-width="2"/>`+boite(f,Math.max(0,X+x0-L/2),sens>0?0:yB,L,HB);
    const libre=(q.H-m.reduce((a,k)=>a+k.h,0))/(m.length+1);let y=sens>0?HB:Y;
    for(const k of m){y+=libre;const yl=y+k.h;const X2=bx(yl);s+=`<path d="M${X} ${yl}H${X2-5}" stroke="#6BA6CE" stroke-width="1.3"/><path d="M${X2-9} ${yl-4.5}L${X2-1} ${yl}L${X2-9} ${yl+4.5}z" fill="#2571A5"/>`+bloc(k.x,X,y-2,tw,k.l);y+=k.h}
  }
  return debut(w,fin+pied,police,lab,role)+Z+`<path d="M0 ${Y}H${w-le0-12}" stroke="#2571A5" stroke-width="4"/><path d="M${w-le0-18} ${Y-10}L${w-le0} ${Y}L${w-le0-18} ${Y+10}z" fill="#2571A5"/>`+s+`<rect x="${w-le0}" y="${Y-he/2}" width="${le0}" height="${he}" rx="3" fill="#BF4A00"/>`+texteSvg(le,w-le0/2,Y-he/2+30,17,'#fff','font-weight="600" text-anchor="middle"')+(o.legende?texteSvg([PIED],0,fin+34,15,'#566472'):'')+'</svg>';
}
const mk=(f,t,i=null,p=null,c=false,v='')=>({f,t,i,p,c,v});
const EX={
axes:{effet:'Axes hors tolérance pendant la première heure',six:false,c:[
mk('milieu','Atelier à 15 °C le matin',2,2,false,'Relever la température de l’atelier toutes les 30 minutes.'),
mk('moyens','Tour froid au démarrage',3,3,true,'Dérive mesurée : 0,07 mm entre 6 h et 7 h, puis cote stable.'),
mk('moyens','Outil de finition usé',2,1,true,'Comparer les cotes avant et après un changement d’outil.'),
mk('methode','Aucune mise en température dans la gamme',3,2,true,'Relire la gamme du tour n° 3 avec le régleur.'),
mk('methode','Un seul contrôle par série',1,3,true,'Constaté sur les fiches de contrôle de novembre.'),
mk('matiere','Dureté variable d’un lot à l’autre',2,0,false,'Certificats des trois lots comparés : duretés identiques.'),
mk('mo','Correcteurs d’outil mal saisis',2,1,true,'Comparer les valeurs saisies avec la fiche de réglage.')]},
raye:{effet:'Composant rayé',six:false,c:[mk('moyens','Mauvais chiffon',1,2,true),mk('moyens','Conditionnements sales'),mk('methode','Technique de manipulation',2,1,true),mk('matiere','Composant avec faiblesse',3,3,true),mk('mo','Inattention',2,1,true)]},
pizza:{effet:'Pizza brûlée',six:false,c:[mk('milieu','Cuisine mal éclairée'),mk('moyens','Four déréglé'),mk('methode','Cuisson trop longue'),mk('methode','Température trop élevée'),mk('matiere','Pâte trop fine'),mk('matiere','Sauce trop sucrée'),mk('mo','Minuteur oublié'),mk('mo','Inattention')]}};
let suivant=1;const n03=v=>v===0||v===1||v===2||v===3?v:null;
function propre(s){if(!s||!Array.isArray(s.c))return null;return{effet:String(s.effet||''),six:!!s.six,c:s.c.filter(x=>x&&x.t).map(x=>({id:suivant++,t:String(x.t),f:x.f in FAM?x.f:'',i:n03(x.i),p:n03(x.p),c:!!x.c,v:String(x.v||'')}))}}
let e=propre(EX.axes),sel=e.c[1].id,pile=[];
const dire=sorties('k','ishikawa',()=>dessin(e,1240,FICHIER,{legende:true}),()=>[['Effet constaté',e.effet,'','','',''],['Cause','Famille','Contrôlable','Influence','Probabilité','Vérification'],...e.c.slice().sort((a,b)=>note(b)-note(a)).map(x=>[x.t,x.f?FAM[x.f][0]:'À classer',x.c?'Oui':'Non',x.i==null?'':INF[x.i],x.p==null?'':PROB[x.p],x.v])]);
const retenir=()=>{pile.push(JSON.stringify(e));if(pile.length>30)pile.shift();$('k-annule').disabled=false};
const choisie=()=>e.c.find(x=>x.id===sel),options=v=>`<option value="">À classer</option>`+actives(e).map(f=>`<option value="${f}"${f===v?' selected':''}>${FAM[f][0]}</option>`).join('');
const graphe=()=>{const w=Math.round($('k-graphe').clientWidth);if(w>0)$('k-graphe').innerHTML=dessin(e,w,ECRAN,{actif:true,sel})};
function suite(){
  const b=bilan(e);$('k-lecture').textContent=b.lecture;$('k-avis').textContent=b.avis;graphe();
  const r=e.c.filter(x=>!x.f);$('k-reserve').hidden=!r.length;$('k-reserve').innerHTML=r.map(x=>`<li><span>${esc(x.t)}</span><select data-r="${x.id}" aria-label="Classer : ${esc(x.t)}">${options('')}</select></li>`).join('');
  $('k-cip').innerHTML=[3,2,1].map(i=>`<tr><th scope="row">${INF[i]}</th>${[1,2,3].map(p=>`<td data-i="${i}" data-p="${p}"${i*p>=6?' class="fortes"':''}>${e.c.filter(x=>x.i===i&&x.p===p).map(x=>`<button data-c="${x.id}"${x.id===sel?' aria-current="true"':''}>${esc(x.t)}</button>`).join('')}</td>`).join('')}</tr>`).join('');
  const ec=e.c.filter(ecartee),no=e.c.filter(x=>!ecartee(x)&&(x.i==null||x.p==null)),puces=l=>`<div class="puces">${l.map(x=>`<button data-c="${x.id}"${x.id===sel?' aria-current="true"':''}>${esc(x.t)}</button>`).join('')}</div>`;
  $('k-hors').innerHTML=(no.length?'<p>À évaluer : glissez chaque cause dans une case, ou choisissez-la pour la noter.</p>'+puces(no):'')+(ec.length?'<p>Écartées ou sans effet :</p>'+puces(ec):'');
  for(const i of['k-image','k-csv','k-copie'])$(i).disabled=!e.c.length;$('k-annule').disabled=!pile.length;
  try{localStorage.setItem('cp-ishikawa-1',JSON.stringify(e))}catch{}
}
function fiche(){
  const x=choisie();if(!x){$('k-fiche').innerHTML='<h2>Évaluer une cause</h2><p>Choisissez une cause dans le diagramme. Vous noterez son influence et sa probabilité.</p>';return}
  const ch=(k,l,v)=>`<div class="choix" role="group" aria-labelledby="k-l${k}">${l.map((t,j)=>`<button data-k="${k}" data-v="${j}" aria-pressed="${v===j}">${t}</button>`).join('')}</div>`;
  $('k-fiche').innerHTML=`<h2>Évaluer la cause</h2><label for="k-t">Cause</label><input id="k-t" maxlength="110" autocomplete="off" value="${esc(x.t)}">
<div class="champ"><label for="k-f">Famille</label><select id="k-f">${options(x.f)}</select></div>
<label class="coche champ"><input type="checkbox" id="k-c"${x.c?' checked':''}> Nous pouvons agir dessus (cause contrôlable)</label>
<div class="champ"><label id="k-li">Influence sur le problème</label>${ch('i',INF,x.i)}</div>
<div class="champ"><label id="k-lp">Probabilité</label>${ch('p',PROB,x.p)}</div>
<div class="champ"><label for="k-v">Vérification</label><textarea id="k-v" maxlength="400" placeholder="Quelle observation, quelle mesure ou quel essai le prouve ?">${esc(x.v)}</textarea></div>
<div class="rb"><button id="k-suppr">Supprimer la cause</button></div>`;
}
function tout(){$('k-effet').value=e.effet;$('k-six').checked=e.six;const f=$('k-fam').value;$('k-fam').innerHTML=options(f);aide();fiche();suite()}
const aide=()=>{const f=$('k-fam').value;$('k-aide').textContent=f?`Pensez à : ${FAM[f][1]}.`:'Listez d’abord toutes les idées. Vous classerez ensuite chaque cause dans une famille.'};
const poser=(s,i)=>{retenir();e=propre(s);sel=e.c[i]?.id;tout()};
const prendre=(id,va)=>{sel=id;fiche();suite();if(va){const r=$('k-fiche').getBoundingClientRect();if(r.top>innerHeight*.75||r.top<60)window.scrollTo({top:scrollY+r.top-80})}};
$('k-form').onsubmit=ev=>{ev.preventDefault();const t=$('k-cause').value.trim(),f=$('k-fam').value;if(!t){$('k-cause').focus();return}retenir();e.c.push({id:suivant++,...mk(f,t)});sel=e.c.at(-1).id;$('k-cause').value='';fiche();suite();dire(f?`Cause ajoutée dans « ${FAM[f][0]} ».`:'Cause ajoutée à la liste des causes à classer.');$('k-cause').focus({preventScroll:true})};
$('k-fam').onchange=aide;
$('k-effet').oninput=()=>{e.effet=$('k-effet').value;suite()};
$('k-six').onchange=()=>{retenir();e.six=$('k-six').checked;if(!e.six)for(const x of e.c)if(x.f==='mesure')x.f='';tout()};
$('k-reserve').onchange=ev=>{const x=e.c.find(y=>y.id===+ev.target.dataset.r);if(x&&ev.target.value){retenir();x.f=ev.target.value;sel=x.id;fiche();suite();$('k-reserve').querySelector('select')?.focus()}};
function clic(ev){const g=ev.target.closest('[data-c],[data-f]');if(!g)return;ev.preventDefault();if(g.dataset.c)prendre(+g.dataset.c,true);else{$('k-fam').value=g.dataset.f;aide();$('k-cause').focus()}}
$('k-graphe').onclick=clic;$('k-graphe').onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' ')clic(ev)};
$('k-hors').onclick=$('k-cip').onclick=ev=>{const b=ev.target.closest('[data-c]');if(b)prendre(+b.dataset.c,true)};
$('k-fiche').onclick=ev=>{const b=ev.target.closest('button'),x=choisie();if(!b||!x)return;retenir();if(b.id==='k-suppr'){e.c=e.c.filter(y=>y!==x);sel=null;fiche();suite();dire('Cause supprimée. « Annuler » la rétablit.');return}
  const v=+b.dataset.v;x[b.dataset.k]=x[b.dataset.k]===v?null:v;for(const y of $('k-fiche').querySelectorAll(`[data-k=${b.dataset.k}]`))y.setAttribute('aria-pressed',+y.dataset.v===x[b.dataset.k]);suite()};
// Glisser une cause : famille et ordre dans le diagramme, case de la matrice, liste à classer
const agir=(x,f,t)=>{const s=JSON.stringify(e);f();if(s===JSON.stringify(e))return;pile.push(s);if(pile.length>30)pile.shift();sel=x.id;fiche();suite();dire(t+' « Annuler » revient en arrière.')};
const viserCause=(el,px,py)=>{const id=+(el.dataset.c||el.querySelector('[data-r]')?.dataset.r),x=e.c.find(y=>y.id===id);if(!x)return null;let z=sousPoint(px,py,'#k-graphe [data-z]');
  if(z){const f=z.dataset.z,l=[...$('k-graphe').querySelectorAll('g[data-c]')].filter(g=>+g.dataset.c!==id&&e.c.find(y=>y.id===+g.dataset.c).f===f),q=placer(l,py,z),av=l[q.i]&&+l[q.i].dataset.c;
    return{el:z,trait:q.trait,ok:()=>agir(x,()=>{const l=e.c.filter(y=>y!==x),j=av?l.findIndex(y=>y.id===av):l.findLastIndex(y=>y.f===f)+1||l.length;x.f=f;l.splice(j,0,x);e.c=l},`Cause placée dans « ${FAM[f][0]} ».`)}}
  z=sousPoint(px,py,'#k-cip td');if(z)return{el:z,ok:()=>agir(x,()=>{x.i=+z.dataset.i;x.p=+z.dataset.p},`Influence ${INF[z.dataset.i].toLowerCase()}, cause ${PROB[z.dataset.p].toLowerCase()}.`)};
  z=sousPoint(px,py,'#k-hors');if(z&&!el.closest('#k-hors'))return{el:z,ok:()=>agir(x,()=>{x.i=x.p=null},'Évaluation retirée.')};
  z=sousPoint(px,py,'#k-reserve');return z&&x.f?{el:z,ok:()=>agir(x,()=>{x.f=''},'Cause remise dans la liste à classer.')}:null};
for(const[z,q]of[['k-graphe','g[data-c]'],['k-cip','[data-c]'],['k-hors','[data-c]'],['k-reserve','li']])glisser($(z),{prise:q,nom:el=>e.c.find(y=>y.id===+(el.dataset.c||el.querySelector('[data-r]').dataset.r)).t,viser:viserCause});
let avant='';$('k-fiche').addEventListener('focusin',()=>{avant=JSON.stringify(e)});
$('k-fiche').oninput=ev=>{const x=choisie(),i=ev.target.id;if(!x)return;if(i==='k-t')x.t=ev.target.value||'Cause sans nom';if(i==='k-v')x.v=ev.target.value;if(i==='k-f')x.f=ev.target.value;if(i==='k-c')x.c=ev.target.checked;suite()};
$('k-fiche').addEventListener('change',()=>{if(avant&&avant!==JSON.stringify(e)){pile.push(avant);avant=JSON.stringify(e);$('k-annule').disabled=false}});
$('k-neuve').onclick=()=>{poser({effet:'',six:e.six,c:[]});dire('Nouveau diagramme. « Annuler » rétablit le précédent.');$('k-effet').focus()};
$('k-annule').onclick=()=>{if(!pile.length)return;const s=JSON.parse(pile.pop()),i=s.c.findIndex(x=>x.id===sel);e=propre(s);sel=e.c[i]?.id;tout();dire('')};
document.querySelectorAll('[data-kex]').forEach(b=>b.onclick=()=>poser(EX[b.dataset.kex],0));
document.addEventListener('outil:exemple',ev=>{if(EX[ev.detail])poser(EX[ev.detail],0)});
VIF.refaire('k-annule',()=>JSON.stringify(e).replace(/"id":\d+,?/g,''),j=>{retenir();e=propre(JSON.parse(j));sel=e.c[0]?.id;tout()});
reprendre('cp-ishikawa-1',propre,()=>e,s=>{if(s){e=s;sel=e.c[0]?.id}const a=propre(VIF.arrivee('cp-ishikawa-1'));if(a){pile.push(JSON.stringify(e));e=a;sel=null}tout()});
suivre($('k-graphe'),graphe);
// Schémas du cours
const base=()=>['milieu','moyens','methode','matiere','mo'].flatMap(f=>[1,2,3].map(n=>mk(f,'Cause '+n))),notes=(l,k)=>{const c=base();for(const[n,v]of l)c[n][k]=v;return c};
const C5=[[3,true],[5,true],[6,true],[12,true],[14,true]],I5=[[3,3],[5,1],[6,1],[12,2],[14,3]],P5=[[3,1],[5,1],[6,2],[12,1],[14,3]];
const FIG={modele:[{effet:'Effet',c:[]},{noms:'Causes',court:true}],cinq:[{effet:'Problème',c:base()}],controle:[{effet:'Problème',c:notes(C5,'c')},{pale:true}],raye:[EX.raye]};
FIG.influence=[{effet:'Problème',c:FIG.controle[0].c.map((x,n)=>({...x,i:I5.find(q=>q[0]===n)?.[1]??null}))},{pale:true}];
FIG.proba=[{effet:'Problème',c:FIG.influence[0].c.map((x,n)=>({...x,p:P5.find(q=>q[0]===n)?.[1]??null}))},{pale:true}];
document.querySelectorAll('[data-ish]').forEach(d=>{const[f,o]=FIG[d.dataset.ish],s={...f,c:f.c.map(x=>({...x}))};suivre(d,w=>{d.innerHTML=dessin(s,w,ECRAN,o)})});
}

VIF.plein('ishikawa');
VIF.suite('ishikawa','cp-ishikawa-1',"Ishikawa",[['cp-5pourquoi-1','outil-5-pourquoi.html#outil','5 pourquoi',e=>{const c=[...e.c].sort((a,b)=>((b.i??-1)+(b.p??-1))-((a.i??-1)+(a.p??-1)))[0];return c?{mode:'c',pb:c.t,c:[],e:[]}:null}],
['cp-planaction-1','outil-fiche-action.html#outil','Plan d’action',e=>{const l=e.c.filter(c=>c.i!=null&&c.p!=null&&c.i+c.p>=4).sort((a,b)=>b.i+b.p-a.i-a.p);return l.length?{h:{o:'Trouver la cause : '+e.effet},l:l.map(c=>({a:'Vérifier : '+c.t,t:'Investigation'}))}:null}]]);
})();
(()=>{const Q=[
['Dans quelle famille classez-vous « atelier trop froid le matin » ?',['Milieu','Matière','Moyens'],0,'La température fait partie de l’environnement de travail.'],
['Une cause a une influence forte, mais rien ne la confirme encore. Que faites-vous ?',['Je lance l’action corrective','Je la vérifie par une mesure ou un essai','Je la supprime du diagramme'],1,'Une cause possible devient avérée quand une preuve existe.'],
['Que place-t-on à la tête du poisson ?',['La cause principale','L’action à mener','L’effet constaté'],2,'Les causes se placent sur les arêtes.'],
['Une famille reste vide. Que faites-vous ?',['Je reprends la réflexion sur cette famille','Je supprime la famille sans y réfléchir','J’y déplace une cause au hasard'],0,'Passer en revue chaque famille évite d’oublier des causes. Une famille peut ensuite rester vide.'],
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

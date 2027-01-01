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


const N=(v,d=0)=>{const s=Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d});return /^-[0,\s]*$/.test(s)?s.slice(1):s.replace('-','−')};
const nombre=s=>{s=String(s).replace(/[\s\u00a0\u202f]/g,'').replace(',','.').replace('−','-');return s===''?NaN:Number(s)};
const calme=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
const normale=()=>{let a=0;while(!a)a=Math.random();return Math.sqrt(-2*Math.log(a))*Math.cos(2*Math.PI*Math.random())};
const entre=(a,b)=>a+Math.random()*(b-a),un=l=>l[Math.floor(Math.random()*l.length)];
const moy=a=>a.reduce((s,x)=>s+x,0)/a.length,ect=a=>{if(a.length<2)return 0;const m=moy(a);return Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1))};
const T=(x,y,t,c='',a='middle')=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${a}" class="${c}">${t}</text>`,L=(x,y,X,Y,c)=>`<line class="${c}" x1="${(+x).toFixed(1)}" y1="${(+y).toFixed(1)}" x2="${(+X).toFixed(1)}" y2="${(+Y).toFixed(1)}"/>`;
const SVG=(w,h,nom,s)=>`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(nom)}">${s}</svg>`;
const pas=(a,b,n)=>{const e=(b-a)/n,p=10**Math.floor(Math.log10(e)),k=e/p;return p*(k<=1?1:k<=2?2:k<=5?5:10)},grad=(a,b,n)=>{const p=pas(a,b,n),o=[];for(let i=Math.ceil(a/p-1e-9);i*p<=b+p*1e-9;i++)o.push(i*p);return o};
// boucle d'animation : f(dt en ms) renvoie false pour s'arrêter
const boucle=f=>{let r=0,a=0;const g=t=>{const d=Math.min(48,t-(a||t));a=t;if(f(d)===false){r=0}else r=requestAnimationFrame(g)};return()=>{if(!r){a=0;r=requestAnimationFrame(g)}}};

{const TY={d:'Début ou fin',a:'Action',q:'Décision',o:'Document',p:'Autre procédure'},id=()=>'e'+Math.random().toString(36).slice(2,8);
const ic=t=>`<svg viewBox="0 0 30 20" fill="none" stroke="#1D5F8E" stroke-width="1.8" aria-hidden="true">${{d:'<rect x="1.500" y="4" width="27" height="12" rx="6"/>',a:'<rect x="2" y="3" width="26" height="14"/>',q:'<path d="M15 1.500L28.500 10L15 18.500L1.500 10z" stroke="#BF4A00"/>',o:'<path d="M2 2.500h26v13q-6.500 -4 -13 0t-13 0z"/>',p:'<path d="M2 3h26v14H2zM6 3v14M24 3v14"/>'}[t]}</svg>`;
const ex=(t,c,l)=>{const I=l.map((_,i)=>'x'+i);return{t,c,l:l.map(([ty,x,a,s,n],i)=>({i:I[i],y:ty,x,a,s:s===undefined||s===null?'':s==='.'?'.':I[s],n:n===undefined?'':n==='.'?'.':I[n]}))}};
const EX={lot:ex('Réception d’un lot de pièces',true,[['d','Lot livré','Magasin'],['a','Vérifier le bon de livraison','Magasin'],['a','Prélever l’échantillon','Contrôle'],['a','Mesurer les pièces','Contrôle'],['q','Échantillon conforme ?','Contrôle',null,7],['a','Ranger en stock','Magasin'],['d','Fin','Magasin','.'],['o','Rédiger la fiche de non-conformité','Contrôle'],['a','Décider : trier, retourner ou accepter sous dérogation','Responsable qualité'],['d','Fin','Responsable qualité','.']]),
frais:ex('Remboursement d’une note de frais',true,[['d','Dépense faite','Collaborateur'],['o','Remplir la note et joindre les reçus','Collaborateur'],['q','Reçus complets ?','Comptabilité',null,1],['q','Montant autorisé ?','Responsable',null,1],['a','Payer la note','Comptabilité'],['d','Fin','Comptabilité','.']]),
net:ex('Panne Internet à la maison',false,[['d','Plus d’Internet',''],['q','Le voyant de la box est vert ?','',null,3],['a','Redémarrer l’ordinateur','',4],['a','Éteindre la box 30 secondes, puis la rallumer',''],['q','Internet fonctionne ?','',null,6],['d','Fin','','.'],['a','Appeler l’opérateur',''],['d','Attendre le dépannage','','.']]),
rh:ex('Recrutement d’un technicien',true,[['d','Besoin exprimé','Service demandeur'],['o','Écrire le profil du poste','Service demandeur'],['a','Publier l’annonce','Ressources humaines'],['a','Trier les candidatures','Ressources humaines'],['a','Mener les entretiens','Service demandeur'],['q','Candidat retenu ?','Service demandeur',null,2],['o','Préparer le contrat','Ressources humaines'],['d','Fin','Ressources humaines','.']])};
let e=EX.lot,sel=null,pile=[];const txt=(s,n)=>String(s??'').slice(0,n);
const propre=o=>{if(!o||!Array.isArray(o.l)||!o.l.length)return null;const l=o.l.slice(0,60).map(s=>({i:txt(s.i,12)||id(),y:TY[s.y]?s.y:'a',x:txt(s.x,140),a:txt(s.a,40),s:txt(s.s,12),n:txt(s.n,12)}));const k=l.map(s=>s.i);l.forEach(s=>{if(s.s&&s.s!=='.'&&!k.includes(s.s))s.s='';if(s.n&&s.n!=='.'&&!k.includes(s.n))s.n=''});return{t:txt(o.t,90),c:!!o.c,l}};
const retenir=()=>{const j=JSON.stringify(e);if(pile.at(-1)!==j)pile.push(j);if(pile.length>60)pile.shift()},garde=()=>{try{localStorage.setItem('cp-logigramme-1',JSON.stringify(e))}catch{}};
function dessin(police){const l=e.l,LA=e.c?[...new Set(l.map(s=>s.a.trim()||'Sans nom'))]:['' ],nl=LA.length,LW=e.c?Math.max(224,nl<3?270:224):300,Wn=190,gap=52,tete=e.c?44:0,ti=e.t.trim()?46:10,N0=[];let y=ti+tete+gap*.75;
 const idx=Object.fromEntries(l.map((s,i)=>[s.i,i])),AR=[];l.forEach((s,i)=>{const q=s.y==='q',t=couper(s.x||'…',q?122:Wn-26,15,police,s.y==='d'),h=q?Math.max(84,t.length*19*1.55+38):Math.max(46,t.length*19+24)+(s.y==='o'?10:0);N0.push({s,t,h,w:q?214:Wn,y,k:e.c?LA.indexOf(s.a.trim()||'Sans nom'):0});y+=h+gap});
 const suiv=(v,i)=>v==='.'?null:v===''?(i+1<l.length?i+1:null):idx[v];l.forEach((s,i)=>{const o=suiv(s.s,i);if(o!=null&&!(s.y==='d'&&i&&s.s===''&&/^fin/i.test(s.x)))AR.push({i,o,q:s.y==='q'?'Oui':''});if(s.y==='q'){const n=s.n===''?null:suiv(s.n,i);if(n!=null)AR.push({i,o:n,q:'Non'})}});
 const D=[[],[]];AR.forEach(a=>{a.dr=a.o===a.i+1&&!AR.some(b=>b!==a&&b.dr&&b.i===a.i);if(a.dr)return;const aut=AR.find(b=>b!==a&&b.i===a.i&&!b.dr&&b.c!=null);a.c=aut?1-aut.c:0;const p=Math.min(a.i,a.o)-.5,q=Math.max(a.i,a.o);let k=0;while(D[a.c].some(z=>z[0]===k&&z[1]<q&&z[2]>p))k++;D[a.c].push([k,p,q]);a.k=k});const mg=c=>D[c].length?30+Math.max(...D[c].map(z=>z[0]))*17+16:6,G=mg(1),W=G+LW*nl+mg(0),H=y-gap*.4;N0.forEach(n=>n.x=G+(n.k+.5)*LW);
 const co='#33495A',fl=(x,y,d)=>{const p={b:`M${x} ${y}l-6 -9h12z`,g:`M${x} ${y}l9 -5.500v11z`,d:`M${x} ${y}l-9 -5.500v11z`}[d];return`<path d="${p}" fill="${co}"/>`},tr=d=>`<path d="${d}" fill="none" stroke="${co}" stroke-width="1.8" stroke-linejoin="round"/>`,ec=(x,y,t,a='start')=>`<text x="${x}" y="${y}" font-size="14" font-weight="600" fill="#BF4A00" text-anchor="${a}">${t}</text>`;
 let s=debut(W,H,police,e.t||'Logigramme','role="img"')+(e.t.trim()?`<text x="${G}" y="24" font-size="19" font-weight="600" fill="#1B2733">${esc(e.t)}</text>`:'');
 if(e.c)LA.forEach((a,i)=>{const x=G+i*LW;s+=`<rect${police===ECRAN?` data-l="${esc(a)}"`:''} x="${x}" y="${ti}" width="${LW}" height="${H-ti-2}" fill="${i%2?'#fff':'#F5F9FC'}" stroke="#CBD8E3"/><rect x="${x}" y="${ti}" width="${LW}" height="${tete-6}" fill="#1D5F8E"/>`+`<text x="${x+LW/2}" y="${ti+24}" font-size="15" font-weight="600" fill="#fff" text-anchor="middle">${esc(couper(a,LW-16,15,police,1)[0])}</text>`});
 AR.forEach(a=>{const A=N0[a.i],B=N0[a.o],yb=A.y+A.h;if(a.dr){if(A.x===B.x)s+=tr(`M${A.x} ${yb}V${B.y-4}`);else s+=tr(`M${A.x} ${yb}V${B.y-34}H${B.x}V${B.y-4}`);s+=fl(B.x,B.y,'b');if(a.q)s+=ec(A.x+8,yb+16,a.q)}else{const g=a.c?-1:1,X=a.c?G-24-a.k*17:G+LW*nl+24+a.k*17,ya=A.y+A.h/2,yj=B.y-15,vi=!AR.some(b=>b.dr&&b.o===a.o);s+=tr(`M${A.x+g*A.w/2} ${ya}H${X}V${yj}H${B.x+(vi?0:g*5)}${vi?`V${B.y-4}`:''}`)+(vi?fl(B.x,B.y,'b'):fl(B.x+g*1,yj,a.c?'d':'g'));if(a.q)s+=ec(A.x+g*(A.w/2+6),ya-7,a.q,a.c?'end':'start')}});
 N0.forEach((n,i)=>{const{x,y,w,h,t}=n,L=x-w/2,k=n.s.y,f={d:`<rect x="${L}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="#123A58" stroke="#123A58" stroke-width="1.800"/>`,a:`<rect x="${L}" y="${y}" width="${w}" height="${h}" rx="3" fill="#E8F1F8" stroke="#1D5F8E" stroke-width="1.800"/>`,q:`<path d="M${x} ${y}L${x+w/2} ${y+h/2}L${x} ${y+h}L${L} ${y+h/2}z" fill="#FCEBDD" stroke="#D9661F" stroke-width="1.800"/>`,o:`<path d="M${L} ${y}h${w}v${h-6}q${-w/4} -12 ${-w/2} 0t${-w/2} 0z" fill="#fff" stroke="#1D5F8E" stroke-width="1.800"/>`,p:`<rect x="${L}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="#1D5F8E" stroke-width="1.800"/><path d="M${L+9} ${y}v${h}M${L+w-9} ${y}v${h}" stroke="#1D5F8E" stroke-width="1.800"/>`}[k];s+=`<g data-n="${n.s.i}"${police===ECRAN&&n.s.i===sel?' class="sel"':''}>${f}${texteSvg(t,x,y+(h-(k==='o'?10:0))/2-(t.length-1)*9.5+5,15,k==='d'?'#fff':'#1B2733',`text-anchor="middle"${k==='d'?' font-weight="600"':''}`)}</g>`});return s+'</svg>'}
const graphe=()=>{$('lg-g').innerHTML=dessin(ECRAN);avis()};
function avis(){const l=e.l,a=[];l.forEach((s,i)=>{if(!s.x.trim())a.push(`Écrivez le texte de l’étape ${i+1}.`);if(s.y==='q'&&!s.n)a.push(`Étape ${i+1} : choisissez la suite si la réponse est non.`)});const vu=new Set([0]),f=[0];while(f.length){const i=f.pop(),s=l[i],go=v=>{const j=v==='.'?-1:v===''?i+1:l.findIndex(x=>x.i===v);if(j>=0&&j<l.length&&!vu.has(j)){vu.add(j);f.push(j)}};go(s.s);if(s.y==='q'&&s.n)go(s.n)}l.forEach((s,i)=>{if(!vu.has(i))a.push(`Aucune flèche n’arrive à l’étape ${i+1}.`)});$('lg-avis').textContent=a[0]||''}
const opt=(v,moi,q)=>(q?`<option value=""${v===''?' selected':''}>À choisir</option>`:`<option value=""${v===''?' selected':''}>L’étape suivante</option>`)+e.l.map((s,i)=>s.i===moi?'':`<option value="${s.i}"${v===s.i?' selected':''}>${i+1}. ${esc(s.x.slice(0,38)||'Sans texte')}</option>`).join('')+`<option value="."${v==='.'?' selected':''}>Aucune : le chemin s’arrête</option>`;
function liste(){$('lg-s').innerHTML=e.l.map((s,i)=>`<li data-i="${s.i}"><button type="button" class="li" aria-expanded="${s.i===sel}"><b>${i+1}</b>${ic(s.y)}<span>${esc(s.x)||'Sans texte'}</span><i class="poig">${POIG}</i></button>${s.i===sel?`<div class="lg-e"><div><label for="lg-x">Texte</label><textarea id="lg-x" data-k="x" maxlength="140" style="min-height:76px;margin:0">${esc(s.x)}</textarea></div><div class="paire"><div><label for="lg-y">Forme</label><select id="lg-y" data-k="y">${Object.entries(TY).map(([k,t])=>`<option value="${k}"${k===s.y?' selected':''}>${t}</option>`).join('')}</select></div><div><label for="lg-a">Qui ?</label><input id="lg-a" data-k="a" maxlength="40" value="${esc(s.a)}" list="lg-qui"></div></div><div><label for="lg-o">${s.y==='q'?'Si oui, aller à':'Ensuite, aller à'}</label><select id="lg-o" data-k="s">${opt(s.s,s.i)}</select></div>${s.y==='q'?`<div><label for="lg-z">Si non, aller à</label><select id="lg-z" data-k="n">${opt(s.n,s.i,1)}</select></div>`:''}<div class="rb"><button type="button" data-g="h"${i?'':' disabled'}>Monter</button><button type="button" data-g="b"${i<e.l.length-1?'':' disabled'}>Descendre</button><button type="button" data-g="s"${e.l.length>1?'':' disabled'}>Supprimer</button></div></div>`:''}</li>`).join('')+`<datalist id="lg-qui">${[...new Set(e.l.map(s=>s.a).filter(Boolean))].map(a=>`<option value="${esc(a)}">`).join('')}</datalist>`}
const tout=()=>{if(document.activeElement!==$('lg-t'))$('lg-t').value=e.t;$('lg-c').checked=e.c;liste();graphe();garde();$('lg-annule').disabled=!pile.length};
$('lg-s').onclick=ev=>{const li=ev.target.closest('li'),g=ev.target.closest('[data-g]');if(!li)return;const i=e.l.findIndex(s=>s.i===li.dataset.i);if(g){retenir();if(g.dataset.g==='s'){const m=e.l[i].i;e.l.splice(i,1);e.l.forEach(s=>{if(s.s===m)s.s='';if(s.n===m)s.n=''});sel=(e.l[i]||e.l[i-1]).i}else{const j=i+(g.dataset.g==='h'?-1:1);[e.l[i],e.l[j]]=[e.l[j],e.l[i]]}tout();return}if(ev.target.closest('.li')){sel=sel===li.dataset.i?null:li.dataset.i;tout();$('lg-s').querySelector(`[data-i="${li.dataset.i}"] .li`).focus()}};
$('lg-s').onfocusin=ev=>{if(ev.target.dataset.k)retenir()};$('lg-s').oninput=ev=>{const k=ev.target.dataset.k;if(!k)return;const s=e.l.find(s=>s.i===sel);s[k]=ev.target.value;if(k==='y'){tout();$('lg-y').focus()}else{if(k==='x')$('lg-s').querySelector(`[data-i="${sel}"] .li span`).textContent=s.x||'Sans texte';graphe();garde();$('lg-annule').disabled=false}};
$('lg-g').onclick=ev=>{const g=ev.target.closest('[data-n]');if(g){sel=g.dataset.n;tout();const x=$('lg-x');x.focus({preventScroll:innerWidth>1000})}};
$('lg-plus').onclick=()=>{retenir();const i=e.l.findIndex(s=>s.i===sel),k=i<0?(e.l.length>1&&e.l.at(-1).y==='d'?e.l.length-1:e.l.length):i+1,n={i:id(),y:'a',x:'',a:(e.l[k-1]||{}).a||'',s:'',n:''};e.l.splice(k,0,n);sel=n.i;tout();$('lg-x').focus()};
$('lg-t').oninput=()=>{e.t=$('lg-t').value;graphe();garde()};$('lg-c').onchange=()=>{retenir();e.c=$('lg-c').checked;tout()};$('lg-annule').onclick=()=>{let j=pile.pop();if(j===JSON.stringify(e))j=pile.pop();if(j)e=propre(JSON.parse(j));tout()};
VIF.refaire('lg-annule',()=>JSON.stringify(e),j=>{retenir();e=propre(JSON.parse(j));tout()});
$('lg-neuf').onclick=()=>{retenir();e={t:'',c:false,l:[{i:id(),y:'d',x:'Début',a:'',s:'',n:''},{i:id(),y:'a',x:'',a:'',s:'',n:''},{i:id(),y:'d',x:'Fin',a:'',s:'.',n:''}]};sel=e.l[1].i;tout();$('lg-t').focus()};document.querySelectorAll('[data-lg]').forEach(b=>b.onclick=()=>{retenir();e=propre(JSON.parse(JSON.stringify(EX[b.dataset.lg])));sel=null;tout()});
const nom=v=>v==='.'?'Fin du chemin':v===''?'Étape suivante':'Étape '+(e.l.findIndex(s=>s.i===v)+1);const dire=sorties('lg','logigramme',()=>dessin(FICHIER),()=>[['Étape','Forme','Texte','Qui','Ensuite','Si non'],...e.l.map((s,i)=>[i+1,TY[s.y],s.x,s.a,nom(s.s),s.y==='q'?nom(s.n):''])]);
const bouge=(s,av,a)=>{const j=JSON.stringify(e),l=e.l.filter(x=>x!==s),k=av?l.findIndex(x=>x.i===av):l.length;l.splice(k,0,s);e.l=l;if(a!==undefined)s.a=a;if(j===JSON.stringify(e))return;pile.push(j);if(pile.length>60)pile.shift();tout();dire('Étape déplacée. « Annuler » revient en arrière.')};
const etape=i=>e.l.find(s=>s.i===i);
glisser($('lg-s'),{prise:'.li',nom:b=>etape(b.closest('li').dataset.i).x||'Sans texte',viser(b,x,y){const z=$('lg-s').getBoundingClientRect();if(x<z.left-60||x>z.right+60)return null;const s=etape(b.closest('li').dataset.i),l=[...$('lg-s').querySelectorAll('.li')].filter(n=>n!==b),q=placer(l,y,$('lg-s'));return{trait:q.trait,ok:()=>bouge(s,l[q.i]?.closest('li').dataset.i)}}});
glisser($('lg-g'),{prise:'[data-n]',nom:g=>etape(g.dataset.n).x||'Sans texte',viser(g,x,y){const z=$('lg-g').getBoundingClientRect();if(x<z.left||x>z.right||y<z.top-40||y>z.bottom+40)return null;const s=etape(g.dataset.n),c=sousPoint(x,y,'[data-l]'),l=[...$('lg-g').querySelectorAll('[data-n]')].filter(n=>n!==g),q=placer(l,y,c||$('lg-g').querySelector('svg')),a=c?c.dataset.l==='Sans nom'?'':c.dataset.l:undefined;return{el:c,trait:q.trait,ok:()=>bouge(s,l[q.i]?.dataset.n,a)}}});
reprendre('cp-logigramme-1',propre,()=>e,s=>{if(s)e=s;tout()});document.fonts&&document.fonts.ready.then(graphe);}

VIF.plein('logigramme');
})();
(()=>{const Q=[
['Quelle forme représente une décision ?',['Le rectangle','Le losange','L’ovale'],1,'Le losange contient une question. Il a au moins deux sorties, par exemple oui et non.'],
['Vous décrivez un processus existant pour l’améliorer. Que dessinez-vous d’abord ?',['Ce qui se passe vraiment','Ce que prévoit la procédure','Le processus idéal'],0,'Observez le terrain. Les écarts avec la procédure sont souvent les premières pistes.'],
['À quoi sert un couloir ?',['À montrer qui fait chaque étape','À mesurer la durée','À classer les documents'],0,'Chaque passage d’un couloir à l’autre est une transmission, donc un risque d’attente ou d’erreur.'],
['Une étape n’a aucune flèche d’entrée. Que faut-il faire ?',['La laisser','La relier ou la supprimer','La mettre en couleur'],1,'Personne ne peut arriver à cette étape : le logigramme est incomplet.']
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

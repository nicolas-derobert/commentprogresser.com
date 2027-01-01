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

{const CA=[['doc','Documents'],['asp','Aspect'],['fon','Fonction'],['dim','Dimensions']],q=(c,n,v,m,f)=>({c,n,v,m,f}),d=(n,a,b,z,m,f)=>({c:'dim',n,a,b,z,m,f});
const E1={t:'Axe de guidage',r:'AX-120',l:'L-045',m:'p',s:[q('doc','Certificat matière','Acier 1.4301','Lecture du certificat','1 par lot'),q('asp','Surface du diamètre','Aucune rayure visible à 30 cm','Œil nu','1 pièce sur 10'),q('fon','Montage dans la bague','Glisse sans point dur','Bague étalon','1 pièce sur 20'),d('Diamètre de guidage','12','-0,018','0','Micromètre 0–25','5 par heure'),d('Longueur totale','48','-0,1','0,1','Pied à coulisse','1 pièce sur 20')],v:{}};
const E2={t:'Capot de protection',r:'CP-07',l:'R-2112',m:'r',s:[q('doc','Bon de livraison','Référence et quantité justes','Lecture','1 par lot'),q('asp','Bavures','Aucune bavure coupante','Toucher et œil nu','80 pièces'),q('asp','Couleur','Comme la pièce de référence','Pièce de référence','13 pièces'),q('fon','Clipsage','Tient et se retire à la main','Montage sur support','13 pièces'),d('Largeur','64','-0,2','0,2','Pied à coulisse','13 pièces'),d('Épaisseur','2','-0,1','0,1','Pied à coulisse','13 pièces')],v:{}};
let e=E1,mode=1;const tx=(s,n)=>String(s??'').slice(0,n),propre=o=>!o||!Array.isArray(o.s)?null:{t:tx(o.t,60),r:tx(o.r,40),l:tx(o.l,40),m:o.m==='r'?'r':'p',s:o.s.slice(0,60).map(s=>({c:CA.some(c=>c[0]===s.c)?s.c:'dim',n:tx(s.n,80),v:tx(s.v,120),a:tx(s.a,14),b:tx(s.b,14),z:tx(s.z,14),m:tx(s.m,60),f:tx(s.f,40)})),v:Object.fromEntries(Object.entries(o.v||{}).map(([k,v])=>[k,tx(v,14)]))},cop=o=>propre(JSON.parse(JSON.stringify(o)));e=cop(E1);
const garde=()=>{try{localStorage.setItem('cp-gamme-1',JSON.stringify(e))}catch{}},ch=(i,k,t,v,p='')=>`<div><label for="ga-${k}${i}">${t}</label><input id="ga-${k}${i}" data-s="${i}" data-k="${k}" value="${esc(v)}" ${p}></div>`,lim=s=>{const n=nombre(s.a),b=nombre(s.b),z=nombre(s.z);return isFinite(n)&&isFinite(b)&&isFinite(z)&&b<=z?[n+b,n+z]:null},dc=s=>Math.max(...[s.a,s.b,s.z].map(x=>(String(x).split(/[.,]/)[1]||'').length)),ordre=()=>CA.flatMap(([c])=>e.s.map((s,i)=>[s,i]).filter(([s])=>s.c===c)),etat=(s,i)=>{const v=e.v[i];if(v===undefined||v==='')return'';if(s.c!=='dim')return v;const l=lim(s),x=nombre(v);return!l||!isFinite(x)?'':x>=l[0]-1e-9&&x<=l[1]+1e-9?'bon':'mal'};
function ecrire(){let k=0;const fq=e.m==='p'?'Fréquence':'Échantillon';$('ga-z').innerHTML=CA.map(([c,t])=>`<section class="ga-t" data-z="${c}"><h3>${t}</h3>${e.s.map((s,i)=>s.c!==c?'':`<div class="ga-c" data-o="${i}"><div class="ga-l"><button type="button" class="poig" aria-label="Déplacer la ligne ${++k} : glissez, ou utilisez les flèches du clavier"><b>${k}</b>${POIG}</button>${ch(i,'n','Caractéristique',s.n,'maxlength="80"')}${c==='dim'?`<div class="tr">${ch(i,'a','Cote',s.a,'inputmode="decimal"')}${ch(i,'b','Écart mini',s.b,'inputmode="decimal"')}${ch(i,'z','Écart maxi',s.z,'inputmode="decimal"')}</div>`:ch(i,'v','Résultat attendu',s.v,'maxlength="120"')}${ch(i,'m','Moyen',s.m,'maxlength="60"')}${ch(i,'f',fq,s.f,'maxlength="40"')}<button type="button" class="x" data-x="${i}" aria-label="Supprimer la ligne ${k}">×</button></div></div>`).join('')}<button type="button" class="aj" data-aj="${c}">Ajouter une ligne</button></section>`).join('')}
function controler(){$('ga-z').innerHTML=CA.map(([c,t])=>{const l=ordre().map((x,k)=>[...x,k]).filter(([s])=>s.c===c);return l.length?`<section class="ga-t"><h3>${t}</h3>${l.map(([s,i,k])=>{const L=c==='dim'&&lim(s),D=dc(s);return`<div class="ga-c" data-c="${i}"><div class="ga-r"><b>${k+1}</b><div><strong>${esc(s.n)||'Sans nom'}</strong><small>${esc(s.f)}</small></div><div>${c==='dim'?(L?`${N(L[0],D)} à ${N(L[1],D)} mm`:'Cote à compléter'):esc(s.v)}</div><div><small>${esc(s.m)}</small></div>${c==='dim'?`<input inputmode="decimal" data-v="${i}" value="${esc(e.v[i]||'')}" aria-label="Mesure : ${esc(s.n)}" placeholder="Mesure"${L?'':' disabled'}>`:`<div class="o"><button type="button" data-v="${i}" data-r="bon" aria-pressed="${e.v[i]==='bon'}">Bon</button><button type="button" data-v="${i}" data-r="mal" aria-pressed="${e.v[i]==='mal'}">Mauvais</button></div>`}<span class="et"></span></div></div>`}).join('')}</section>`:''}).join('');bilan()}
function bilan(){const r=e.s.map(etat),n=r.length,f=r.filter(Boolean).length,m=r.filter(x=>x==='mal').length;$('ga-z').querySelectorAll('[data-c]').forEach(d=>{const x=r[+d.dataset.c],s=d.querySelector('.et');d.classList.toggle('mal',x==='mal');s.className='et '+x;s.textContent=x==='bon'?'Conforme':x==='mal'?'Non conforme':''});$('ga-l').textContent=!n?'La gamme est vide. Ajoutez des lignes à l’étape 1.':f<n?`${f} ${f>1?'points contrôlés':'point contrôlé'} sur ${n}${m?`, ${m} non ${m>1?'conformes':'conforme'}`:''}.`:m?`Pièce non conforme : ${m} ${m>1?'écarts':'écart'} sur ${n} points.`:`Pièce conforme : les ${n} points sont bons.`;$('ga-b').innerHTML=n&&f===n?`<div class="verdict${m?' mal':''}"><p><strong>${m?'Isolez la pièce et prévenez le responsable.':'Vous pouvez libérer la pièce.'}</strong>${m?'<br>'+e.s.filter((s,i)=>r[i]==='mal').map(s=>esc(s.n)).join(', ')+'.':''}</p></div>`:''}
function tout(){$('ga-glisse').hidden=mode!==1||e.s.length<2;document.querySelectorAll('[data-h]').forEach(i=>i.value=e[i.dataset.h]);$('ga-m1').setAttribute('aria-pressed',mode===1);$('ga-m2').setAttribute('aria-pressed',mode===2);$('ga-suite').textContent=mode===1?'Contrôler une pièce avec cette gamme':'Pièce suivante';$('ga-b').innerHTML='';if(mode===1){ecrire();$('ga-l').textContent=`Gamme de ${e.s.length} ${e.s.length>1?'points':'point'} de contrôle.`}else controler();garde()}
document.querySelectorAll('[data-h]').forEach(i=>i.oninput=()=>{e[i.dataset.h]=i.value;garde();if(i.dataset.h==='m'&&mode===1)ecrire()});
$('ga-z').oninput=ev=>{const t=ev.target;if(t.dataset.k){e.s[+t.dataset.s][t.dataset.k]=t.value;e.v={};garde()}else if(t.dataset.v){e.v[t.dataset.v]=t.value;garde();bilan()}};
$('ga-z').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.x){e.s.splice(+b.dataset.x,1);e.v={};tout()}else if(b.dataset.aj){e.s.push({c:b.dataset.aj,n:'',v:'',a:'',b:'',z:'',m:'',f:''});e.v={};tout();$('ga-n'+(e.s.length-1)).focus()}else if(b.dataset.r){e.v[b.dataset.v]=b.dataset.r;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));garde();bilan()}};
$('ga-m1').onclick=()=>{mode=1;tout()};$('ga-m2').onclick=()=>{mode=2;tout()};$('ga-suite').onclick=()=>{if(mode===2)e.v={};mode=2;tout();$('ga-l').scrollIntoView({block:'nearest'})};$('ga-0').onclick=()=>{e={t:'',r:'',l:'',m:'p',s:CA.map(([c])=>({c,n:'',v:'',a:'',b:'',z:'',m:'',f:''})),v:{}};mode=1;tout();$('ga-ti').focus()};$('ga-e1').onclick=()=>{e=cop(E1);mode=1;tout()};$('ga-e2').onclick=()=>{e=cop(E2);mode=1;tout()};
const dire=sorties('ga','gamme-de-controle',()=>'',()=>[['Pièce',e.t],['Référence',e.r],['Lot',e.l],[],['N°','Famille','Caractéristique','Attendu',e.m==='p'?'Fréquence':'Échantillon','Moyen','Résultat','Décision'],...ordre().map(([s,i],k)=>{const l=s.c==='dim'&&lim(s),x=etat(s,i);return[k+1,CA.find(c=>c[0]===s.c)[1],s.n,s.c==='dim'?(l?N(l[0],dc(s))+' à '+N(l[1],dc(s)):''):s.v,s.f,s.m,s.c==='dim'?e.v[i]||'':'',x==='bon'?'Conforme':x==='mal'?'Non conforme':'']})]);
// Déplacer une ligne : les mesures déjà saisies suivent leur ligne
const bouge=(s,av,c)=>{const V=new Map(e.s.map((x,i)=>[x,e.v[i]])),a=JSON.stringify(e.s),l=e.s.filter(x=>x!==s);l.splice(av?l.indexOf(av):l.length,0,s);if(s.c!==c)V.delete(s);s.c=c;e.s=l;if(a===JSON.stringify(l))return;e.v={};l.forEach((x,i)=>{if(V.get(x)!==undefined)e.v[i]=V.get(x)});tout();dire('Ligne déplacée.');$('ga-z').querySelector(`[data-o="${l.indexOf(s)}"] .poig`)?.focus({preventScroll:true})};
glisser($('ga-z'),{prise:'.poig',corps:b=>b.closest('.ga-c'),nom:b=>e.s[b.closest('.ga-c').dataset.o].n||'Sans nom',viser(b,x,y){const z=sousPoint(x,y,'#ga-z [data-z]');if(!z)return null;const m=b.closest('.ga-c'),s=e.s[m.dataset.o],l=[...z.querySelectorAll('.ga-c')].filter(n=>n!==m),q=placer(l,y,z);return{el:z.querySelector('h3').nextElementSibling===null?z:null,trait:q.trait||[z.getBoundingClientRect().left+6,z.querySelector('h3').getBoundingClientRect().bottom+4,z.clientWidth-12],ok:()=>bouge(s,l[q.i]&&e.s[l[q.i].dataset.o],z.dataset.z)}}});
$('ga-z').addEventListener('keydown',ev=>{const b=ev.target.closest('.poig');if(!b||(ev.key!=='ArrowUp'&&ev.key!=='ArrowDown'))return;ev.preventDefault();const h=ev.key==='ArrowUp',s=e.s[b.closest('.ga-c').dataset.o],l=e.s.filter(x=>x.c===s.c),i=l.indexOf(s),n=CA.findIndex(c=>c[0]===s.c),v=CA[n+(h?-1:1)];
  if(h?i>0:i<l.length-1)bouge(s,h?l[i-1]:l[i+2],s.c);else if(v)bouge(s,h?undefined:e.s.find(x=>x.c===v[0]),v[0])});
reprendre('cp-gamme-1',propre,()=>e,s=>{if(s)e=s;tout()});}

VIF.plein('gamme');
})();
(()=>{const Q=[
['Une gamme indique « aspect correct ». Que corriger ?',['Rien','Décrire ce qui est accepté et refusé, avec les conditions d’observation','Ajouter une cote'],1,'Deux contrôleurs doivent arriver à la même décision. Une pièce de référence aide beaucoup.'],
['Dans quel ordre placer les contrôles ?',['Du plus simple et rapide au plus long','Au hasard','Les dimensions en premier'],0,'Un document manquant ou un défaut visible arrête le contrôle avant les mesures longues.'],
['Une cote est non conforme. Que faites-vous ?',['Je mesure jusqu’à obtenir une bonne valeur','J’isole la pièce et je signale l’écart','Je change la tolérance'],1,'Isoler la pièce évite de la mélanger avec les bonnes. La décision revient au responsable.'],
['Qui choisit la fréquence de contrôle ?',['Le risque et la stabilité du procédé','Le temps restant','Le client uniquement'],0,'Un procédé stable et une cote peu critique demandent moins de contrôles.']
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

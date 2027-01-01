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

// Fonctions communes aux moteurs : boutons, mémoire du navigateur, annulation, champs
const date=s=>s?s.split('-').reverse().join('.'):'';
const BOUTONS=(p,img=true)=>`<div class="rb mo-b"><button type="button" id="${p}-image"${img?'':' hidden'}>Enregistrer l’image</button><button type="button" id="${p}-csv">Enregistrer pour Excel</button><button type="button" id="${p}-copie">Copier le tableau</button><button type="button" id="${p}-print" hidden>Imprimer</button></div><p id="${p}-message" class="petit" role="status"></p>`;
const BARRE=(p,ex)=>`<div class="rb mo-b"><button type="button" class="fort" id="${p}-neuf">Commencer le mien</button><button type="button" id="${p}-annule" disabled>Annuler</button>${Object.entries(ex).map(([k,v])=>`<button type="button" data-ex="${k}">Exemple : ${v.nom}</button>`).join('')}</div>`;
// Historique, mémoire du navigateur et exemples, communs aux trois moteurs
function memoire(p,cle,propre,vide,ex,tout){
  const m={e:propre(Object.values(ex)[0]),pile:[]};const copie=x=>JSON.parse(JSON.stringify(x));
  m.garde=()=>{try{localStorage.setItem(cle,JSON.stringify(m.e))}catch{}};
  m.retenir=()=>{const j=JSON.stringify(m.e);if(m.pile.at(-1)!==j)m.pile.push(j);if(m.pile.length>40)m.pile.shift();$(p+'-annule').disabled=false};
  m.agir=f=>{const j=JSON.stringify(m.e);f();if(j===JSON.stringify(m.e))return false;if(m.pile.at(-1)!==j)m.pile.push(j);if(m.pile.length>40)m.pile.shift();tout();return true};
  m.demarrer=()=>{$(p+'-neuf').onclick=()=>{m.retenir();m.e=propre(vide());tout(true)};$(p+'-annule').onclick=()=>{let j=m.pile.pop();if(j===JSON.stringify(m.e))j=m.pile.pop();if(j)m.e=propre(JSON.parse(j));tout(false,true)};
    document.querySelectorAll(`#${p} [data-ex]`).forEach(b=>b.onclick=()=>{m.retenir();m.e=propre(copie(ex[b.dataset.ex]));tout()});
    VIF.refaire(p+'-annule',()=>JSON.stringify(m.e),j=>{m.retenir();m.e=propre(JSON.parse(j));tout()});
    reprendre(cle,propre,()=>m.e,s=>{if(s)m.e=s;const a=VIF.arrivee(cle),n=a&&propre(a);if(n){m.retenir();m.e=n}tout()})};
  return m}
// Gestes sur un dessin : tirer un point ou une barre. debut(élément) rend l'état ; aller(dx,dy,événement,état) ; fin(état) ; clic(élément,état)
const tirer=(zone,q,{debut,aller,fin,clic})=>{let g=null;zone.addEventListener('touchstart',ev=>{if(ev.target.closest(q))ev.preventDefault()},{passive:false});zone.addEventListener('pointerdown',ev=>{if(g||ev.button||!ev.isPrimary)return;const n=ev.target.closest(q);if(!n)return;g={n,s:debut(n),id:ev.pointerId,x:ev.clientX,y:ev.clientY,on:false,doigt:ev.pointerType==='touch'};
    // Au doigt, le dessin refait pendant le geste retire l'élément touché : lui seul continue de recevoir le mouvement
    if(g.doigt){const c=ev.target,k=g,o={passive:false},au=e=>{const t=e.touches[0]||e.changedTouches[0];return{clientX:t.clientX,clientY:t.clientY,pointerId:k.id,type:e.type==='touchend'?'pointerup':e.type,pointerType:'touch'}},mv=e=>{if(g===k){e.preventDefault();avancer(au(e))}},fi=e=>{c.removeEventListener('touchmove',mv,o);if(g===k)f(au(e))};c.addEventListener('touchmove',mv,o);c.addEventListener('touchend',fi,{once:true});c.addEventListener('touchcancel',fi,{once:true});return}
    try{zone.setPointerCapture(ev.pointerId)}catch{}});
  const avancer=ev=>{if(!g||ev.pointerId!==g.id)return;const x=ev.clientX-g.x,y=ev.clientY-g.y;if(!g.on&&Math.hypot(x,y)<4)return;g.on=true;const h=zone.getBoundingClientRect().top;aller(x,y,ev,g.s);const d=zone.getBoundingClientRect().top-h;if(d)(document.fullscreenElement||window).scrollBy({top:d,behavior:'instant'})};zone.addEventListener('pointermove',ev=>{if(!g?.doigt)avancer(ev)});
  const f=ev=>{if(!g||ev.pointerId!==g.id)return;const k=g;g=null;if(k.on)fin(k.s);else if(ev.type==='pointerup')clic?.(k.n,k.s,ev)};for(const t of['pointerup','pointercancel'])zone.addEventListener(t,ev=>{if(!g?.doigt)f(ev)})};
const repere=(svg,o)=>svg.replace('<svg ','<svg '+Object.entries(o).map(([k,v])=>`data-${k}="${v}"`).join(' ')+' ');
// Mouvement court quand une carte ou une ligne change de place ; cle(élément) la reconnaît avant et après
const filer=(zone,q,cle,f,sauf)=>{if(calme||!zone.animate){f();return}const a=new Map([...zone.querySelectorAll(q)].map(n=>[cle(n),n.getBoundingClientRect()]));f();let neufs=[];zone.querySelectorAll(q).forEach(n=>{const k=cle(n),r=a.get(k);if(k===sauf){n.animate([{boxShadow:'0 0 0 3px #2571A5'},{boxShadow:'0 0 0 3px rgba(37,113,165,0)'}],{duration:700});return}if(!r){neufs.push(n);return}const s=n.getBoundingClientRect(),x=r.left-s.left,y=r.top-s.top;if(Math.abs(x)+Math.abs(y)>2)n.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.7,.3,1)'})});if(a.size&&neufs.length<4)neufs.forEach(n=>n.animate([{opacity:0},{opacity:1}],{duration:220}))};
const txt=(s,n)=>String(s??'').slice(0,n);
const champ=(c,v,id,attr)=>c.type==='note'?`<div class="mo-note" role="group" aria-label="${esc(c.t)}">${Array.from({length:(c.max||3)+1-(c.min??1)},(_,i)=>i+(c.min??1)).map(n=>`<button type="button" ${attr} data-note="${n}" aria-pressed="${String(v)===String(n)}">${c.noms?c.noms[n-(c.min??1)]:n}</button>`).join('')}</div>`:c.type==='choix'?`<select id="${id}" ${attr}><option value=""></option>${c.o.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('')}</select>`:c.type==='zone'?`<textarea id="${id}" ${attr} maxlength="${c.max||400}" placeholder="${esc(c.ph||'')}">${esc(v)}</textarea>`:c.type==='coche'?`<input type="checkbox" id="${id}" ${attr}${v?' checked':''}>`:`<input id="${id}" ${attr} type="${c.type==='date'?'date':c.type==='heure'?'time':c.type==='moment'?'datetime-local':'text'}"${c.type==='nombre'?' inputmode="decimal"':''} maxlength="${c.max||140}" autocomplete="off" placeholder="${esc(c.ph||'')}" value="${esc(v)}">`;
// pl(2,'carte') : « 2 cartes » ; J(3) : date dans trois jours
const pl=(n,s,q)=>`${Number(n).toLocaleString('fr-FR')}\u00a0${n>=2?(q||s.split(' ').map(x=>/[sx]$/.test(x)?x:x+'s').join(' ')):s}`;
const J=(n,h)=>{const d=new Date();d.setDate(d.getDate()+n);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)+(h?'T'+h:'')};
const jourFr=d=>d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/ 1 /,' 1er ')+' à '+d.getHours()+' h '+String(d.getMinutes()).padStart(2,'0');

// Arbre : boîtes reliées, à glisser l'une sur l'autre. o : {id,cle,nom,racine,types:[{i,t,f,b,c}],cote(n)->-1|1,ajout,lecture(e,fils),ex} ; e : {n:[{i,p,t,k}]}, racine en tête
function arbre(o){
  const p=o.id,TY=o.types||[];let sel=null,nid=1,large=800,vue=null;
  const propre=s=>{if(!s||!Array.isArray(s.n)||!s.n.length)return null;let l=s.n;if(Array.isArray(l[0])){const r=[],f=[];l.forEach(([d,t,k],i)=>{f[d]=i+1;r.push({i:i+1,p:d?f[d-1]:0,t,k:k||''})});l=r}l=l.slice(0,90).map(n=>({i:+n.i,p:+n.p||0,t:txt(n.t,120),k:TY.some(y=>y.i===n.k)?n.k:''}));const ok=new Set([l[0].i]);l[0].p=0;let k;do{k=ok.size;l.forEach(n=>{if(n.p&&ok.has(n.p))ok.add(n.i)})}while(ok.size!==k);l=l.filter(n=>ok.has(n.i));nid=1+Math.max(...l.map(n=>n.i));return{n:l}};
  const el=$(p);el.classList.add('mo');
  el.innerHTML=`${o.intro?`<p class="petit">${o.intro}</p>`:''}<p class="lect" id="${p}-l" aria-live="polite"></p><p class="petit">Touchez une boîte pour la modifier, ou son « + » pour la prolonger. Entrée ajoute une boîte au même niveau. Glissez une boîte sur une autre pour la rattacher ailleurs. Au doigt, gardez l’appui un instant, puis glissez.</p>${TY.length?`<ul class="leg">${TY.map(t=>`<li><i style="background:${t.f};border:1.5px solid ${t.b}"></i>${t.t}</li>`).join('')}</ul>`:''}<div class="defile mo-a" id="${p}-g" tabindex="-1"></div><div class="mo-e" id="${p}-e"></div>${BARRE(p,o.ex)}${BOUTONS(p)}`;
  const m=memoire(p,o.cle,propre,()=>({n:[[0,'']]}),o.ex,tout),G=$(p+'-g'),E=$(p+'-e');
  const fils=i=>m.e.n.filter(n=>n.p===i),noeud=i=>m.e.n.find(n=>n.i===+i),sous=i=>fils(i).flatMap(n=>[n,...sous(n.i)]),prof=n=>{let d=0;while(n&&n.p){n=noeud(n.p);d++}return d};
  function dessin(pol,ecran){const nc=[0,0];fils(m.e.n[0].i).forEach((n,i)=>{const c=(o.cote?o.cote(n,i):1)>0?1:0,d=Math.max(...[n,...sous(n.i)].map(prof));nc[c]=Math.max(nc[c],d)});const co=nc[0]+nc[1]+1,pe=ecran&&large<560,LB=pe?158:ecran?Math.round(Math.max(164,Math.min(200,(large-10-(co-1)*34)/co))):200,EC=pe?34:ecran&&co>1?Math.max(34,Math.min(62,(large-10-co*LB)/(co-1))):62,B={};const mes=n=>{const l=couper(n.t||(n.p?'À compléter':o.racine),LB-24,15,pol,!n.p);return B[n.i]={n,l,h:Math.max(44,l.length*19+20)}};m.e.n.forEach(mes);const R=m.e.n[0],C=[[],[]];fils(R.i).forEach((n,i)=>C[(o.cote?o.cote(n,i):1)>0?1:0].push(n));
    const H=[0,0];let pm=[0,0];const pose=(n,d,c)=>{const b=B[n.i],f=fils(n.i);pm[c]=Math.max(pm[c],d);b.d=d;b.c=c;if(!f.length){b.y=H[c]+b.h/2;H[c]+=b.h+12}else{const y0=H[c];f.forEach(x=>pose(x,d+1,c));const ys=f.map(x=>B[x.i].y);b.y=(ys[0]+ys.at(-1))/2;if(H[c]-y0<b.h+12){const k=(b.h+12-(H[c]-y0))/2;const dec=x=>{B[x.i].y+=k;fils(x.i).forEach(dec)};f.forEach(dec);b.y=(B[f[0].i].y+B[f.at(-1).i].y)/2;H[c]=y0+b.h+12}}};
    C.forEach((l,c)=>l.forEach(n=>pose(n,1,c)));const r=B[R.i],h=Math.max(H[0],H[1],r.h+12),x0=pm[0]*(LB+EC);r.y=h/2;r.x=x0;C.forEach((l,c)=>{const k=(h-H[c])/2;const dec=x=>{const b=B[x.i];b.y+=k;b.x=x0+(c?1:-1)*b.d*(LB+EC);fils(x.i).forEach(dec)};l.forEach(dec)});
    const W=(pm[0]+pm[1]+1)*(LB+EC)-EC,col=n=>TY.find(t=>t.i===n.k)||{f:'#fff',b:'#8FA9BD'};let s='';
    for(const n of m.e.n)if(n.p){const a=B[n.p],b=B[n.i],v=b.x>a.x,X=v?a.x+LB:a.x,Y=v?b.x:b.x+LB,q=(X+Y)/2;s+=`<path d="M${X+4} ${a.y+4}C${q+4} ${a.y+4} ${q+4} ${b.y+4} ${Y+4} ${b.y+4}" fill="none" stroke="#7E98AC" stroke-width="2"/>`}
    for(const n of m.e.n){const b=B[n.i],c=n.p?col(n):{f:'#1D5F8E',b:'#1D5F8E'};s+=`<g ${ecran?`class="nd" data-i="${n.i}" role="button" tabindex="0" aria-label="${esc(b.l.join(' '))}"`:''}><rect x="${b.x+4}" y="${(b.y-b.h/2+4).toFixed(1)}" width="${LB}" height="${b.h}" rx="4" fill="${c.f}" stroke="${ecran&&n.i===sel?'#BF4A00':c.b}" stroke-width="${ecran&&n.i===sel?3:1.5}"/>${texteSvg(b.l,b.x+16,b.y-b.h/2+4+(b.h-b.l.length*19)/2+14.5,15,n.p?(c.c||'#1B2733'):'#fff',n.p?'':'font-weight="600"')}</g>${ecran?(()=>{const g=n.p?b.c===0:C[1].length===0&&C[0].length>0,cx=g?b.x+4:b.x+LB+4,cy=(b.y+4).toFixed(1);return`<g class="pls${n.i===sel?' vu':''}" data-pl="${n.i}" aria-hidden="true"><circle cx="${cx}" cy="${cy}" r="12" fill="#BF4A00"/><path d="M${cx-6} ${cy}h12M${cx} ${cy-6}v12" stroke="#fff" stroke-width="2.2"/></g>`})():''}`}
    return debut(W+8+(ecran?10:0),h+8,pol,o.nom,ecran?'':'role="img"')+s+'</svg>'}
  function panneau(){const n=sel&&noeud(sel);if(!n){E.innerHTML='';E.hidden=true;return}E.hidden=false;const fr=n.p?fils(n.p):[],k=fr.indexOf(n);E.innerHTML=`<label for="${p}-t">${n.p?'Texte de la boîte':o.racine}</label><textarea id="${p}-t" maxlength="120">${esc(n.t)}</textarea>${TY.length&&n.p?`<label for="${p}-k">Type</label><select id="${p}-k"><option value=""></option>${TY.map(t=>`<option value="${t.i}"${t.i===n.k?' selected':''}>${t.t}</option>`).join('')}</select>`:''}<div class="rb"><button type="button" class="fort" data-a="plus">${o.ajout}</button>${k>0?'<button type="button" data-a="haut">Monter</button>':''}${n.p&&k<fr.length-1?'<button type="button" data-a="bas">Descendre</button>':''}${n.p?'<button type="button" data-a="x">Supprimer</button>':''}<button type="button" data-a="ok">Fermer</button></div>`}
  function dess(){const x=G.scrollLeft;G.innerHTML=dessin(ECRAN,true);if(vue!==m.e&&large<560&&o.cote){const r=G.querySelector('.nd rect');G.scrollLeft=+r.getAttribute('x')+r.width.baseVal.value/2-large/2;vue=m.e}else G.scrollLeft=x;$(p+'-l').textContent=o.lecture(m.e,fils,sous);m.garde()}
  function tout(neuf){if(sel&&!noeud(sel))sel=null;if(neuf)sel=m.e.n[0].i;dess();panneau();$(p+'-annule').disabled=!m.pile.length;if(neuf)$(p+'-t').focus()}
  const dire=sorties(p,o.nom,()=>dessin(FICHIER,false),()=>{const r=[['Niveau','Texte',...(TY.length?['Type']:[]),'Rattaché à']],v=n=>{r.push([prof(n),n.t,...(TY.length?[TY.find(t=>t.i===n.k)?.t||'']:[]),noeud(n.p)?.t||'']);fils(n.i).forEach(v)};v(m.e.n[0]);return r});
  const choisir=i=>{sel=+i;dess();panneau();$(p+'-annule').disabled=!m.pile.length;$(p+'-t').focus({preventScroll:true});const r=E.getBoundingClientRect();if(r.bottom>innerHeight)scrollBy({top:Math.min(r.bottom-innerHeight+20,r.top-90),behavior:calme?'instant':'smooth'})};
  const greffer=(q,av)=>{let i;m.agir(()=>{i=nid++;const x={i,p:q.i,t:'',k:o.suite?o.suite(q):''};if(av)m.e.n.splice(m.e.n.indexOf(av)+1,0,x);else m.e.n.push(x)});choisir(i)};
  G.onclick=ev=>{const a=ev.target.closest('.pls');if(a){greffer(noeud(a.dataset.pl));return}const n=ev.target.closest('.nd');if(n)choisir(n.dataset.i)};G.onkeydown=ev=>{const n=ev.target.closest('.nd');if(n&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();choisir(n.dataset.i)}};
  E.onfocusin=ev=>{if(ev.target.matches('textarea,select'))m.retenir()};E.oninput=ev=>{const n=noeud(sel);if(ev.target.id===p+'-t')n.t=ev.target.value.replace(/\n/g,' ');else n.k=ev.target.value;dess()};
  E.onkeydown=ev=>{if(ev.target.id!==p+'-t'||ev.key!=='Enter'||ev.isComposing)return;ev.preventDefault();const n=noeud(sel);if(!n.t.trim())return;if(n.p)greffer(noeud(n.p),n);else greffer(n)};
  E.onclick=ev=>{const a=ev.target.closest('button')?.dataset.a,n=sel&&noeud(sel);if(!a||!n)return;if(a==='ok'){const i=sel;sel=null;tout();G.querySelector(`[data-i="${i}"]`)?.focus({preventScroll:true});return}
    if(a==='plus'){greffer(n);return}
    if(a==='x'){const q=n.p,nb=sous(n.i).length;m.agir(()=>{const s=new Set([n,...sous(n.i)]);m.e.n=m.e.n.filter(x=>!s.has(x))});dire(nb?`Boîte supprimée avec ses ${nb} suite${nb>1?'s':''}. « Annuler » les rétablit.`:'Boîte supprimée. « Annuler » la rétablit.');choisir(q);return}
    m.agir(()=>{const f=fils(n.p),v=f[f.indexOf(n)+(a==='haut'?-1:1)],A=m.e.n.indexOf(n),B=m.e.n.indexOf(v);[m.e.n[A],m.e.n[B]]=[v,n]});panneau()};
  glisser(G,{prise:'.nd',nom:g=>noeud(g.dataset.i).t||'Boîte vide',viser(g,x,y){const n=noeud(g.dataset.i),c=sousPoint(x,y,`#${p}-g .nd`);if(!n.p||!c)return null;const d=noeud(c.dataset.i);if(d===n||d.i===n.p||sous(n.i).includes(d))return null;return{el:c.querySelector('rect'),ok(){m.agir(()=>{n.p=d.i;m.e.n=m.e.n.filter(x=>x!==n).concat(n)});dire(`Boîte rattachée à « ${d.t||'la boîte vide'} ».`)}}}});
  m.demarrer();suivre(G,w=>{if(w!==large){large=w;dess()}});return m}


const ID='x-arbre';
const MO=arbre({id:ID,cle:'cp-arbre-1',nom:'Arbre des causes',racine:'Problème à expliquer',ajout:'Ajouter une cause',types:[{i:'p',t:'Cause à vérifier',f:'#FFF3CF',b:'#D9BB5A'},{i:'v',t:'Cause vérifiée',f:'#D7E8F4',b:'#6FA3C8'},{i:'r',t:'Cause racine',f:'#BF4A00',b:'#BF4A00',c:'#fff'},{i:'e',t:'Écartée',f:'#EDEFF1',b:'#B9C3CB'}],suite:()=>'p',intro:'Pour chaque boîte, posez la question : quelles causes ont pu produire cet effet ?',
lecture(e,fils){const r=e.n.filter(n=>n.k==='r'),f=e.n.filter(n=>n.p&&!fils(n.i).length&&n.k!=='r'&&n.k!=='e'),v=e.n.filter(n=>!n.t).length;if(!e.n[0].t)return'Commencez par écrire le problème dans la première boîte.';if(e.n.length===1)return'Quelles sont les causes directes de ce problème ?';if(v)return`${pl(v,'boîte')} à compléter.`;if(f.length)return`${pl(f.length,'branche')} à prolonger, par exemple « ${f[0].t} ». Pourquoi ?`;return r.length?`${pl(r.length,'cause racine','causes racines')} : agissez sur ${r.map(n=>'« '+n.t+' »').join(', ')}.`:'Toutes les causes sont écartées : cherchez d’autres pistes.'},
ex:{a:{nom:'chute dans l’atelier',n:[[0,'Une personne glisse dans l’allée'],[1,'Le sol est mouillé','v'],[2,'La machine 7 fuit','v'],[3,'Le joint est usé','v'],[4,'Le joint n’est pas dans le plan d’entretien','r'],[2,'La fuite n’est pas signalée','p'],[1,'La personne marche vite','v'],[2,'Le chariot est en retard','p'],[1,'Les semelles sont lisses','e']]}}})

VIF.plein('arbre');
VIF.suite('arbre','cp-arbre-1',"Arbre des causes",[['cp-planaction-1','outil-fiche-action.html#outil','Plan d’action',e=>{const l=e.n.filter(n=>n.k==='r');return l.length?{h:{o:'Éviter : '+e.n[0].t},l:l.map(n=>({a:'Agir sur : '+n.t,t:'Corrective'}))}:null}]]);
})();
(()=>{const Q=[
['Quand arrête-t-on de chercher des causes sur une branche ?',['Après trois niveaux','Quand la cause est assez précise pour agir dessus','Quand on trouve un responsable'],1,'On s’arrête à la cause racine. On cherche des causes, pas des coupables.'],
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

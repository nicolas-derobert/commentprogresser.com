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

// Calcul immédiat. o : {id,cle,nom,champs:[{k,t,u,aide,type}],calc(v,e)->{erreur}|{lecture,avis,chiffres:[[t,v,classe]],dessin(w),html,rangs},ex:{a:{nom,v:{}}}}
let gel=null; // échelle figée pendant qu'un point est tiré
const enFr=(x,d)=>N(x,d).replace(/[\s\u00a0\u202f]/g,'').replace('−','-');
// remplace la valeur n° i d'une liste saisie, sans toucher aux séparateurs
const remplacer=(s,i,f)=>{let n=-1;return String(s).split(/([\n\t;]+|\s+(?=[-−\d]))/).map((x,j)=>j%2||!x.trim()?x:++n===i?x.replace(x.trim(),f(x.trim())):x).join('')};
const dansLigne=(s,i,f)=>{let n=-1;return String(s).split('\n').map(l=>l.trim()&&++n===i?f(l):l).join('\n')};
const deci=s=>Math.min(6,(String(s).split(/[,.]/)[1]||'').length);
function calcul(o){
  const p=o.id,C=o.champs;const propre=s=>{if(!s||!s.v)return null;return{v:Object.fromEntries(C.map(c=>[c.k,txt(s.v[c.k]??'',c.type==='zone'?20000:60)]))}};
  const el=$(p);el.classList.add('mo');el.innerHTML=`${o.intro?`<p class="petit">${o.intro}</p>`:''}<div class="pl mo-p"><div class="mo-ch">${C.map(c=>`<div class="champ"><label for="${p}-v-${c.k}">${c.t}</label>${champ({...c,max:c.type==='zone'?20000:60,type:c.type||'nombre'},'',`${p}-v-${c.k}`,`data-k="${c.k}"`)}${c.cur?`<input type="range" id="${p}-r-${c.k}" data-r="${c.k}" min="0" max="1000" step="1" aria-label="${c.t.replace(/<[^>]+>/g,'')} : curseur">`:''}${c.aide?`<p class="petit">${c.aide}</p>`:''}</div>`).join('')}</div><div><p class="lect" id="${p}-l" aria-live="polite"></p><p class="avis" id="${p}-a"></p><div class="graphe" id="${p}-d"></div>${o.geste?`<p class="petit mo-g">${o.geste}</p>`:''}<dl class="chiffres" id="${p}-c"></dl><div id="${p}-b" class="mo-r"></div></div></div>${BARRE(p,o.ex)}${BOUTONS(p,!!o.image)}`;
  const m=memoire(p,o.cle,propre,()=>({v:{}}),o.ex,tout);let R={},W=0;
  const lireV=()=>Object.fromEntries(C.map(c=>[c.k,!c.type||c.type==='nombre'?nombre(m.e.v[c.k]):m.e.v[c.k]]));
  // Curseurs : cur=[mini, maxi ou fonction des valeurs, pas, échelle resserrée vers le bas]
  const bornes=c=>{const v=lireV(),a=c.cur[0],b=typeof c.cur[1]==='function'?c.cur[1](v):c.cur[1];return[a,Math.max(a+c.cur[2],b||0),c.cur[2],c.cur[3]?3:1]};
  const regler=sauf=>{for(const c of C)if(c.cur){const r=$(p+'-r-'+c.k),[a,b,,e]=bornes(c),x=nombre(m.e.v[c.k]);if(c.k!==sauf)r.value=isFinite(x)?1000*Math.pow(Math.min(1,Math.max(0,(x-a)/(b-a))),1/e):0;r.setAttribute('aria-valuetext',m.e.v[c.k]||'vide')}};
  const ecrire=(k,x)=>{m.e.v[k]=x;$(p+'-v-'+k).value=x};
  const glisse=r=>{const c=C.find(y=>y.k===r.dataset.r),[a,b,q,e]=bornes(c),x=a+(b-a)*Math.pow(r.value/1000,e),Q=e>1&&x>1000?100:e>1&&x>200?10:q;ecrire(c.k,enFr(Math.min(b,Math.max(a,a+Math.round((x-a)/Q)*Q)),deci(String(q))));for(const d of C)if(d.cur&&d!==c&&typeof d.cur[1]==='function'){const y=bornes(d)[1];if(nombre(m.e.v[d.k])>y)ecrire(d.k,enFr(y,deci(String(d.cur[2]))))}bilan(c.k)};
  function bilan(sauf){regler(sauf);R=o.calc(lireV(),m.e.v)||{};$(p+'-l').textContent=R.erreur||R.lecture||'';$(p+'-a').textContent=R.avis||'';$(p+'-c').innerHTML=(R.chiffres||[]).map(([t,v,c])=>`<div><dt>${t}</dt><dd class="${c||''}">${v}</dd></div>`).join('');$(p+'-c').hidden=!R.chiffres;$(p+'-b').innerHTML=R.html||'';$(p+'-d').innerHTML=R.dessin&&W?R.dessin(W):'';for(const b of['image','csv','copie'])$(p+'-'+b).disabled=!!R.erreur;$(p+'-annule').disabled=!m.pile.length;m.garde()}
  function tout(neuf){for(const c of C){$(p+'-v-'+c.k).value=m.e.v[c.k]}bilan();if(neuf===true)$(p+'-v-'+C[0].k).focus()}
  const TXT=s=>String(s).replace(/<[^>]+>/g,'').replace(/&nbsp;/g,'\u00a0');
  sorties(p,o.nom,()=>debut(760,(R.hauteur||300),FICHIER,o.nom).replace('>','><style>text{font-size:14px;fill:#566472}.fort{font-weight:600;fill:#1B2733}.g-gr{stroke:#D5DFE7}.g-ax{stroke:#8FA9BD}.g-lim{stroke:#BF4A00;stroke-width:1.6;stroke-dasharray:7 4}.g-moy{stroke:#123A58;stroke-width:1.5}.g-c{fill:none;stroke:#123A58;stroke-width:2.4}</style>')+R.dessin(760)+'</svg>',()=>[...C.filter(c=>c.type!=='zone').map(c=>[TXT(c.t),m.e.v[c.k]]),[],...(R.chiffres||[]).map(([t,v])=>[TXT(t),TXT(v)]),...(R.rangs||[])]);
  el.addEventListener('focusin',ev=>{if(ev.target.dataset.k||ev.target.dataset.r)m.retenir()});el.addEventListener('pointerdown',ev=>{if(ev.target.dataset.r)m.retenir()});el.addEventListener('input',ev=>{if(ev.target.dataset.r){glisse(ev.target);return}const k=ev.target.dataset.k;if(k){m.e.v[k]=ev.target.value;bilan()}});el.addEventListener('click',ev=>{const b=ev.target.closest('[data-val]');if(b&&o.choisit){m.agir(()=>{m.e.v[o.choisit]=b.dataset.val});return}if(ev.target.closest('[data-re]')){bilan();el.querySelector('[data-re]')?.focus({preventScroll:true})}});
  // Un point du graphique se tire : sa valeur change dans la liste. Un clic montre la ligne d'origine.
  const Z=$(p+'-d');if(o.tire)tirer(Z,'[data-pt]',{debut:n=>{const[k,i]=n.dataset.pt.split(':');return{k,i:+i,v:{...m.e.v}}},aller(x,y,ev,s){const S=()=>Z.querySelector('svg');if(!s.va){s.va=1;m.retenir();const a=+S().dataset.a,e=+S().dataset.e;gel=[a-.25*e,a+1.25*e];Z.innerHTML=R.dessin(W);el.classList.add('mo-tir')}
    const r=S().getBoundingClientRect(),q=S().dataset,t=((q.axe==='y'?ev.clientY-r.top:ev.clientX-r.left)-q.g)/q.w;ecrire(s.k,o.tire(s.v[s.k],s.i,+q.a+Math.min(1,Math.max(0,t))*q.e,s.v));bilan()},
    fin(){gel=null;el.classList.remove('mo-tir');tout()},clic(n,s,ev){if(ev.pointerType==='touch')return;const t=$(p+'-v-'+s.k),l=t.value.split('\n'),i=o.ligne?o.ligne(t.value,s.i):s.i;let d=0,c=-1;for(const x of l){if(x.trim()&&++c===i){t.focus({preventScroll:true});t.setSelectionRange(d,d+x.length);t.scrollTop=Math.max(0,t.scrollHeight*l.indexOf(x)/l.length-60);break}d+=x.length+1}}});
  m.demarrer();suivre($(p+'-d'),w=>{if(w!==W){W=w;$(p+'-d').innerHTML=R.dessin?R.dessin(W):''}});return m}
// Diagramme en bâtons pour une loi de probabilité : P(k), bâtons choisis en orange
const batons=(w,P,k0,choisi,marque)=>{const H=250,g=44,mx=Math.max(...P,1e-9),n=P.length,l=(w-g-8)/n,y=v=>H-34-(H-54)*v/mx;let s='';for(const t of grad(0,mx,4))s+=L(g,y(t),w,y(t),'g-gr')+T(g-7,y(t)+5,N(t,mx<.05?3:2),'','end');P.forEach((v,i)=>{s+=`<rect data-val="${i+k0}" x="${(g+i*l+l*.1).toFixed(1)}" y="${y(v).toFixed(1)}" width="${Math.max(1,l*.8).toFixed(1)}" height="${Math.max(0,H-34-y(v)).toFixed(1)}" fill="${choisi(i+k0)?'#D35400':'#2571A5'}"><title>${i+k0} : ${N(v,4)}</title></rect><rect data-val="${i+k0}" x="${(g+i*l).toFixed(1)}" y="10" width="${l.toFixed(1)}" height="${H-44}" fill="transparent"><title>${i+k0} : ${N(v,4)}</title></rect>`});const e=Math.max(1,Math.ceil(n/(w<480?7:14)));P.forEach((v,i)=>{if((i+k0)%e===0)s+=T(g+i*l+l/2,H-14,i+k0)});return SVG(w,H,'Probabilité de chaque valeur',s)};
const serie=s=>String(s).split(/[\n\t;]+|\s+(?=[-−\d])/).map(x=>x.trim()).filter(Boolean).map(nombre);
const pourc=(x,d=2)=>{const v=x*100;return(x>0&&v<10**-d?'moins de '+N(10**-d,d):x<1&&v>100-10**-d?'plus de '+N(100-10**-d,d):N(v,d).replace(/,0+$/,''))+' %'};
// lois : logarithme de factorielle, normale, Student
const lgam=x=>{const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.001208650973866179,-.000005395239384953];let y=x,t=x+5.5;t-=(x+.5)*Math.log(t);let s=1.000000000190015;for(const k of c)s+=k/++y;return-t+Math.log(2.5066282746310005*s/x)};
const binom=(n,p,k)=>p<=0?+(k===0):p>=1?+(k===n):Math.exp(lgam(n+1)-lgam(k+1)-lgam(n-k+1)+k*Math.log(p)+(n-k)*Math.log(1-p)),pois=(u,k)=>u<=0?+(k===0):Math.exp(-u+k*Math.log(u)-lgam(k+1));
const beta=(a,b,x)=>{if(x<=0)return 0;if(x>=1)return 1;const f=Math.exp(lgam(a+b)-lgam(a)-lgam(b)+a*Math.log(x)+b*Math.log(1-x));const cf=(a,b,x)=>{let c=1,d=1-(a+b)*x/(a+1);d=1/(Math.abs(d)<1e-30?1e-30:d);let h=d;for(let m=1;m<300;m++){const k=2*m;let t=m*(b-m)*x/((a-1+k)*(a+k));d=1+t*d;d=1/(Math.abs(d)<1e-30?1e-30:d);c=1+t/c;if(Math.abs(c)<1e-30)c=1e-30;h*=d*c;t=-(a+m)*(a+b+m)*x/((a+k)*(a+1+k));d=1+t*d;d=1/(Math.abs(d)<1e-30?1e-30:d);c=1+t/c;if(Math.abs(c)<1e-30)c=1e-30;const e=d*c;h*=e;if(Math.abs(e-1)<1e-12)break}return h};return x<(a+1)/(a+b+2)?f*cf(a,b,x)/a:1-f*cf(b,a,1-x)/b};
const queueT=(t,n)=>beta(n/2,.5,n/(n+t*t)); // probabilité bilatérale de Student
const qT=(a,n)=>{let b=0,h=1000;for(let i=0;i<80;i++){const c=(b+h)/2;if(queueT(c,n)>a)b=c;else h=c}return(b+h)/2};
const qN=a=>qT(a,1e7),phi=z=>{const q=queueT(Math.abs(z),1e7)/2;return z>0?1-q:q},zDe=p=>{let b=-9,h=9;for(let i=0;i<70;i++){const c=(b+h)/2;if(phi(c)<p)b=c;else h=c}return(b+h)/2};


const ID='x-cartemesure';
const K={d2:[0,0,1.128,1.693,2.059,2.326,2.534,2.704,2.847,2.97,3.078],A2:[0,0,1.88,1.023,.729,.577,.483,.419,.373,.337,.308],D3:[0,0,0,0,0,0,0,.076,.136,.184,.223],D4:[0,0,3.267,2.574,2.282,2.114,2.004,1.924,1.864,1.816,1.777]};
const signaux=(a,c,lo,hi)=>{const s=new Set(),m=[];a.forEach((x,i)=>{if(x>hi||x<lo)s.add(i)});if(s.size)m.push(`${pl(s.size,'point')} hors des limites`);let r=0,g=0;for(let i=0;i<a.length;i++){const k=Math.sign(a[i]-c);r=k&&k===g?r+1:k?1:0;g=k;if(r>=9){for(let j=0;j<9;j++)s.add(i-j);if(r===9)m.push('9 points de suite du même côté de la moyenne')}}let t=1,w=0;for(let i=1;i<a.length;i++){const k=Math.sign(a[i]-a[i-1]);t=k&&k===w?t+1:k?2:1;w=k;if(t>=6){for(let j=0;j<6;j++)s.add(i-j);if(t===6)m.push(`6 points de suite en ${k>0?'hausse':'baisse'}`)}}return{s,m:[...new Set(m)]}};
const ech=(a,lo,hi)=>gel||[Math.min(...a,...[].concat(lo)),Math.max(...a,...[].concat(hi))];
const tracer=(W,y0,h,t,a,c,lo,hi,d,S,pt)=>{const[mn,mx]=pt?ech(a,lo,hi):[Math.min(...a,...[].concat(lo)),Math.max(...a,...[].concat(hi))],E=(mx-mn)||1,Y=v=>y0+h-10-(h-44)*(v-mn)/E,g=62,X=i=>g+(W-g-12)*(a.length<2?.5:i/(a.length-1)),AR=(v,i)=>Array.isArray(v)?v[i]:v;let s=T(0,y0+14,t,'fort','start');const esc2=v=>a.map((_,i)=>`${i?'H'+((X(i-1)+X(i))/2).toFixed(1)+'V':'M'+X(0)+' '}${Y(AR(v,i)).toFixed(1)}`).join('')+`H${X(a.length-1)}`;s+=`<path d="${esc2(hi)}" class="g-lim" fill="none"/><path d="${esc2(lo)}" class="g-lim" fill="none"/>`+L(g,Y(c),W-12,Y(c),'g-moy')+[[AR(hi,a.length-1)],[c],[AR(lo,a.length-1)]].map(([v])=>T(g-8,Y(v)+5,N(v,d),'','end')).join('')+`<path d="M${a.map((v,i)=>X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('L')}" class="g-c"/>`+a.map((v,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="5" fill="${S.has(i)?'#D35400':'#1D5F8E'}"${pt?` stroke="transparent" stroke-width="12" data-pt="x:${i}"`:''}><title>Échantillon ${i+1} : ${N(v,d)}</title></circle>`).join('');return s};
const gen=(n,k,f,z=7)=>{const r=()=>{z=(z*16807)%2147483647;return z/2147483647};return Array.from({length:k},(_,i)=>Array.from({length:n},()=>N(f(i)+.03*(r()+r()+r()+r()-2)*1.7,2)).join(' ; ')).join('\n')};
const VL=l=>l.split(/[;\t]|\s+/).filter(x=>x.trim());
const MO=calcul({id:ID,cle:'cp-cartemesure-1',nom:'Carte de contrôle',ligne:(s,i)=>i,geste:'Faites glisser un point de la première carte vers le haut ou vers le bas : tout l’échantillon se décale, et la carte réagit. Un clic sur un point montre sa ligne de mesures.',
tire:(s,i,x)=>dansLigne(s,i,l=>{const a=VL(l),m=moy(a.map(nombre));return a.map(y=>{const d=Math.max(2,deci(y));return enFr(nombre(y)+x-m,d)}).join(' ; ')}),image:true,champs:[{k:'x',t:'Mesures : un échantillon par ligne',type:'zone',aide:'Séparez les pièces par un point-virgule ou une tabulation. De 2 à 10 pièces par échantillon. Une seule valeur par ligne donne une carte individuelle.'}],
calc(v){const R=String(v.x).split('\n').map(l=>l.trim()).filter(Boolean).map(l=>l.split(/[;\t]|\s+/).map(x=>x.trim()).filter(Boolean).map(nombre)),n=R[0]?.length||0;if(R.length<2)return{erreur:'Entrez au moins deux échantillons.'};if(R.some(l=>l.some(x=>!isFinite(x))))return{erreur:`Ligne ${R.findIndex(l=>l.some(x=>!isFinite(x)))+1} : une valeur n’est pas un nombre.`};if(R.some(l=>l.length!==n))return{erreur:`Ligne ${R.findIndex(l=>l.length!==n)+1} : chaque échantillon doit contenir ${pl(n,'pièce')}.`};if(n>10)return{erreur:'Dix pièces au plus par échantillon pour une carte moyenne et étendue.'};
const I=n===1,X=I?R.map(l=>l[0]):R.map(moy),E=I?X.slice(1).map((x,i)=>Math.abs(x-X[i])):R.map(l=>Math.max(...l)-Math.min(...l)),m=moy(X),r=moy(E),k=I?2:n,s=r/K.d2[k],l=I?2.66*r:K.A2[n]*r,d=Math.min(5,Math.max(...R.flat().map(x=>(String(x).split('.')[1]||'').length))+1),a=signaux(X,m,m-l,m+l),b=signaux(E,r,K.D3[k]*r,K.D4[k]*r),F=x=>N(x,d),nx=I?'valeurs':'moyennes',ne=I?'étendues mobiles':'étendues',M=[...a.m.map(x=>x+' (carte des '+nx+')'),...b.m.map(x=>x+' (carte des '+ne+')')];return{lecture:M.length?'Une cause spéciale est probable. Cherchez ce qui a changé.':'Aucun signal : les variations observées sont celles des causes communes.',avis:M.length?M.join('. ')+'.':R.length<20?`${R.length} échantillons : il en faut au moins 20 pour une carte d’étude fiable.`:'',chiffres:[[I?'Moyenne':'Moyenne des moyennes',F(m)],['Limites des '+nx,F(m-l)+' à '+F(m+l)],['Étendue moyenne',F(r)],['Limite haute des '+ne,F(K.D4[k]*r)],['Écart-type estimé',N(s,d+1)]],hauteur:490,dessin:W=>{const[mn,mx]=ech(X,m-l,m+l);return repere(SVG(W,490,'Cartes de contrôle',tracer(W,0,235,I?'Valeurs individuelles':'Moyennes',X,m,m-l,m+l,d,a.s,1)+tracer(W,255,235,I?'Étendues mobiles':'Étendues',E,r,K.D3[k]*r,K.D4[k]*r,d,b.s)),{axe:'y',a:mn,e:(mx-mn)||1,g:225,w:-191})},rangs:[[],['Échantillon',I?'Valeur':'Moyenne','Étendue'],...X.map((x,i)=>[i+1,F(x),I?(i?F(E[i-1]):''):F(E[i])])],html:`<p class="petit" style="margin-top:12px">Signaux recherchés : un point hors des limites, neuf points de suite du même côté, six points de suite en hausse ou en baisse. Les limites de contrôle ne sont pas des tolérances.</p>`}},
ex:{a:{nom:'processus stable',v:{x:gen(5,20,()=>19.98)}},b:{nom:'dérive de l’outil',v:{x:gen(5,20,i=>19.97+(i>11?(i-11)*.013:0))}},c:{nom:'valeurs individuelles',v:{x:gen(1,22,()=>19.98,23)}}}})

VIF.plein('cartemesure');
VIF.suite('cartemesure','cp-cartemesure-1',"Carte de contrôle",[['cp-descriptive-1','statistique-parametre-statistiques-moyenne-mediane-etendue-ecart-type.html#outil','Paramètres statistiques',e=>e.v.x?{v:{x:e.v.x.split(/[\n;\t]+/).map(x=>x.trim()).filter(Boolean).join('\n')}}:null]]);
})();
(()=>{const Q=[
['Une moyenne sort des limites, mais toutes les pièces sont dans la tolérance. Que faire ?',['Rien, les pièces sont bonnes','Chercher la cause','Élargir les limites de contrôle'],1,'La carte surveille la stabilité du processus. Le signal arrive avant les pièces mauvaises.'],
['Combien d’échantillons faut-il pour une carte d’étude initiale ?',['5','Au moins 20','100'],1,'En dessous, les limites calculées sont trop incertaines.'],
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

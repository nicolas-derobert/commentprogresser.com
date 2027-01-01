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

// Petits graphiques en barres, pour l'écran et l'image
const barres=(l,w=innerWidth<620?innerWidth-40:620,u='')=>{const mx=Math.max(1e-9,...l.map(x=>x[1])),g=Math.min(190,w*.36);return SVG(w,l.length*38+4,'Graphique en barres',l.map(([t,v,c,s],i)=>`<text x="${g-10}" y="${i*38+24}" text-anchor="end" font-size="15" fill="#33424F">${esc(t)}</text><rect x="${g}" y="${i*38+7}" width="${Math.max(1,(w-g-96)*v/mx).toFixed(1)}" height="24" rx="2" fill="${c||'#2571A5'}"/><text x="${g+(w-g-96)*v/mx+8}" y="${i*38+24}" font-size="15" font-weight="600" fill="#1B2733">${s??N(v)+u}</text>`).join(''))};
// Fiche à remplir et tableau de lignes à réordonner. o : {id,cle,nom,tete:[champs],cols:[champs],groupes:[{i,t}],ligne:'une action',bilan(e)->{lecture,html,avis},svg(e),ex}
function lignes(o){
  const p=o.id,T=o.tete||[],C=o.cols||[],GR=o.groupes;
  const net=(k,v)=>k.type==='coche'?!!v:txt(v,k.max||(k.type==='zone'?400:140));
  const propre=s=>{if(!s||typeof s!=='object'||(C.length&&!Array.isArray(s.l)))return null;const h=s.h||{};return{h:Object.fromEntries(T.map(k=>[k.k,net(k,h[k.k])])),l:(s.l||[]).slice(0,120).map(r=>{const a=Array.isArray(r);return{...(GR?{g:GR.some(g=>g.i===(a?r[0]:r.g))?(a?r[0]:r.g):GR[0].i}:{}),...Object.fromEntries(C.map((k,i)=>[k.k,net(k,a?r[i+(GR?1:0)]:r[k.k])]))}})}};
  const vierge=g=>({...(GR?{g}:{}),...Object.fromEntries(C.map(k=>[k.k,k.type==='coche'?false:k.def||'']))});
  let depot=null;const el=$(p);el.classList.add('mo');const large=C.length?`style="--gc:${C.map(k=>k.w||'minmax(0,1fr)').join(' ')}"`:'';
  el.innerHTML=`${o.intro?`<p class="petit">${o.intro}</p>`:''}<p class="lect" id="${p}-l" aria-live="polite"></p><p class="avis" id="${p}-a"></p>${T.length?`<div class="mo-h" id="${p}-h">${T.map(k=>`<div class="${k.type==='zone'||k.large?'lg':''}">${k.type==='note'?`<span class="et">${k.t}</span>`:`<label for="${p}-h${k.k}">${k.t}</label>`}${champ(k,'',`${p}-h${k.k}`,`data-h="${k.k}"`)}${k.aide?`<p class="petit">${k.aide}</p>`:''}</div>`).join('')}</div>`:''}
${C.length?`<p class="petit">Glissez la poignée d’une ligne pour la déplacer.</p><div class="mo-l" id="${p}-g" ${large}></div>`:''}${GR||!C.length?'':`<div class="rb mo-b"><button type="button" id="${p}-plus">Ajouter ${o.ligne||'une ligne'}</button></div>`}<div id="${p}-b" class="mo-r"></div>${BARRE(p,o.ex)}${BOUTONS(p,!!o.svg)}`;
  const m=memoire(p,o.cle,propre,()=>o.vide?o.vide():{h:{},l:C.length?(GR||[{i:0}]).map(g=>vierge(g.i)):[]},o.ex,tout);
  const rangee=(r,i,n)=>`<div class="mo-rg" data-i="${i}"><button type="button" class="poig" aria-label="Déplacer la ligne ${n} : glissez, ou utilisez les flèches du clavier"><b>${n}</b>${POIG}</button>${C.map(k=>`<div class="c-${k.type||'texte'}">${k.type==='note'?`<span class="et">${k.t}</span>`:`<label for="${p}-${k.k}${i}">${k.t}</label>`}${champ(k,r[k.k],`${p}-${k.k}${i}`,`data-c="${k.k}"`)}</div>`).join('')}<button type="button" class="x" data-x="1" aria-label="Supprimer la ligne ${n}">×</button></div>`;
  function tout(neuf){if(C.length&&$(p+'-g').children.length){filer($(p+'-g'),'.mo-rg',n=>n.cle||(n.cle=m.e.l[n.dataset.i]),()=>{dessine(neuf);$(p+'-g').querySelectorAll('.mo-rg').forEach(n=>{n.cle=m.e.l[n.dataset.i]})},depot)}else{dessine(neuf);$(p+'-g')?.querySelectorAll('.mo-rg').forEach(n=>{n.cle=m.e.l[n.dataset.i]})}depot=null}
  function dessine(neuf){for(const k of T){const c=$(p+'-h'+k.k);if(c){if(k.type==='coche')c.checked=m.e.h[k.k];else if(c.value!==m.e.h[k.k])c.value=m.e.h[k.k]}else el.querySelectorAll(`[data-h="${k.k}"]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.note===m.e.h[k.k]))}
    if(C.length){let n=0;$(p+'-g').innerHTML=(GR||[{}]).map(g=>`<section data-z="${g.i??''}">${g.t?`<h3>${g.t}</h3>`:''}${m.e.l.map((r,i)=>GR&&r.g!==g.i?'':rangee(r,i,++n)).join('')}${GR?`<button type="button" class="aj" data-aj="${g.i}">Ajouter ${o.ligne||'une ligne'}</button>`:''}</section>`).join('')}
    bilan();if(neuf)el.querySelector('input,textarea')?.focus()}
  function bilan(){const b=o.bilan(m.e);$(p+'-l').textContent=b.lecture||'';$(p+'-a').textContent=b.avis||'';$(p+'-b').innerHTML=b.html||'';$(p+'-annule').disabled=!m.pile.length;if(b.apres)b.apres($(p+'-b'));if(b.lignes)$(p+'-g')?.querySelectorAll('.mo-rg').forEach(d=>{d.className='mo-rg '+(b.lignes(m.e.l[+d.dataset.i])||'')});m.garde()}
  const val=(k,x)=>k.type==='date'||k.type==='moment'?(x?x.replace('T',' '):'').replace(/^(\d+)-(\d+)-(\d+)/,'$3.$2.$1'):k.type==='coche'?(x?'Oui':'Non'):k.type==='note'&&k.noms&&x!==''?k.noms[x-(k.min??1)]:x;
  const dire=sorties(p,o.nom,()=>o.svg(m.e),()=>[...T.map(k=>[k.t,val(k,m.e.h[k.k])]),...(C.length?[[],[...(GR?['Partie']:[]),...C.map(k=>k.t)],...(GR?GR.flatMap(g=>m.e.l.filter(r=>r.g===g.i)):m.e.l).map(r=>[...(GR?[GR.find(g=>g.i===r.g).t.replace(/<[^>]+>/g,'')]:[]),...C.map(k=>val(k,r[k.k]))])]:[]),...(o.rangs?o.rangs(m.e):[])]);
  el.addEventListener('focusin',ev=>{if(ev.target.dataset.h||ev.target.dataset.c)m.retenir()});
  el.addEventListener('input',ev=>{const t=ev.target,v=t.type==='checkbox'?t.checked:t.value;if(t.dataset.h)m.e.h[t.dataset.h]=v;else if(t.dataset.c)m.e.l[+t.closest('.mo-rg').dataset.i][t.dataset.c]=v;else return;bilan()});
  el.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.note!==undefined){const li=b.closest('.mo-rg')?.dataset.i,s=(li?`[data-i="${li}"] [data-c="${b.dataset.c}"]`:`[data-h="${b.dataset.h}"]`)+`[data-note="${b.dataset.note}"]`;m.agir(()=>{const c=b.dataset.h?m.e.h:m.e.l[+b.closest('.mo-rg').dataset.i],k=b.dataset.h||b.dataset.c;c[k]=c[k]===b.dataset.note?'':b.dataset.note});el.querySelector(s)?.focus({preventScroll:true});return}
    if(b.dataset.x){m.agir(()=>m.e.l.splice(+b.closest('.mo-rg').dataset.i,1));dire('Ligne supprimée. « Annuler » la rétablit.')}else if(b.dataset.aj!==undefined||b.id===p+'-plus'){m.agir(()=>m.e.l.push(vierge(b.dataset.aj)));$(p+'-g').querySelector(`[data-i="${m.e.l.length-1}"] input,[data-i="${m.e.l.length-1}"] textarea`)?.focus()}});
  if(C.length){const bouge=(r,av,g)=>{depot=r;if(m.agir(()=>{const l=m.e.l.filter(x=>x!==r);l.splice(av?l.indexOf(av):l.length,0,r);if(GR)r.g=g;m.e.l=l})){dire('Ligne déplacée. « Annuler » revient en arrière.');$(p+'-g').querySelector(`[data-i="${m.e.l.indexOf(r)}"] .poig`).focus({preventScroll:true})}},G=$(p+'-g');
    glisser(G,{prise:'.poig',corps:b=>b.closest('.mo-rg'),nom:b=>{const r=m.e.l[b.closest('.mo-rg').dataset.i];return String(C.filter(k=>k.type!=='coche').map(k=>r[k.k]).find(Boolean)||'Ligne vide')},viser(b,x,y){const z=sousPoint(x,y,`#${p}-g [data-z]`);if(!z)return null;const moi=b.closest('.mo-rg'),l=[...z.querySelectorAll('.mo-rg')].filter(n=>n!==moi),q=placer(l,y,z),r=(z.querySelector('h3')||z).getBoundingClientRect();return{el:GR&&!l.length?z:null,trait:q.trait||[r.left+6,r.bottom+3,r.width-12],ok:()=>bouge(m.e.l[moi.dataset.i],l[q.i]&&m.e.l[l[q.i].dataset.i],z.dataset.z)}}});
    G.addEventListener('keydown',ev=>{const b=ev.target.closest('.poig'),h=ev.key==='ArrowUp';if(!b||(!h&&ev.key!=='ArrowDown'))return;ev.preventDefault();const r=m.e.l[b.closest('.mo-rg').dataset.i],l=m.e.l.filter(x=>!GR||x.g===r.g),i=l.indexOf(r);if(h?i>0:i<l.length-1)bouge(r,h?l[i-1]:l[i+2],r.g);else if(GR){const v=GR[GR.findIndex(g=>g.i===r.g)+(h?-1:1)];if(v)bouge(r,h?undefined:m.e.l.find(x=>x.g===v.i),v.i)}})}
  if(C.length){const G=$(p+'-g'),viser=(i,k)=>G.querySelector(`[data-i="${i}"] [data-c="${k}"]`)?.focus();
    // Entrée passe à la ligne suivante ; un tableau copié d'Excel remplit les cases
    G.addEventListener('keydown',ev=>{const t=ev.target;if(ev.key!=='Enter'||t.tagName!=='INPUT'||t.type==='checkbox')return;ev.preventDefault();const r=m.e.l[+t.closest('.mo-rg').dataset.i],l=m.e.l.filter(x=>!GR||x.g===r.g),s=l[l.indexOf(r)+1];if(s)viser(m.e.l.indexOf(s),t.dataset.c);else{m.agir(()=>m.e.l.push(vierge(r.g)));viser(m.e.l.length-1,C[0].k)}});
    const lu=(k,v)=>{v=v.trim();if(k.type==='coche')return/^(oui|x|vrai|fait|1)$/i.test(v);if(k.type==='date'){const d=v.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);return d?`${d[3]}-${d[2].padStart(2,'0')}-${d[1].padStart(2,'0')}`:/^\d{4}-\d\d-\d\d$/.test(v)?v:''}if(k.type==='choix')return k.o.find(x=>x.toLowerCase()===v.toLowerCase())||'';if(k.type==='note')return/^\d$/.test(v)?v:'';return net(k,v)};
    G.addEventListener('paste',ev=>{const t=ev.target,c=t.dataset?.c,x=ev.clipboardData?.getData('text/plain')||'';if(!c||!(x.includes('\t')||(t.tagName==='INPUT'&&/\n./.test(x))))return;ev.preventDefault();const i=+t.closest('.mo-rg').dataset.i,j=C.findIndex(k=>k.k===c),R=x.replace(/[\r\n]+$/,'').split(/\r?\n/).slice(0,100).map(l=>l.split('\t')),g=m.e.l[i].g;m.agir(()=>R.forEach((r,a)=>{while(!m.e.l[i+a])m.e.l.push(vierge(g));r.forEach((v,b)=>{const k=C[j+b];if(k)m.e.l[i+a][k.k]=lu(k,v)})}));dire(`${pl(R.length,'ligne collée')}. « Annuler » revient en arrière.`)})}
  if(o.tire)tirer($(p+'-b'),o.tire.q,{debut:n=>o.tire.debut(n,m.e),aller(x,y,ev,s){if(!s.va){s.va=1;m.retenir();o.tire.geler?.(s)}o.tire.aller(x,y,s,m.e,$(p+'-b').querySelector('svg'));for(const k of C){const c=$(`${p}-${k.k}${s.i}`);if(c&&k.type!=='coche')c.value=m.e.l[s.i][k.k]}bilan()},fin(){o.tire.fin?.();tout()}});
  m.re=bilan;m.demarrer();return m}


const ID='x-projet';
let gel=null;const jx=x=>new Date(x)/864e5,xj=d=>new Date(d*864e5).toISOString().slice(0,10);
const gantt=(l,w,T)=>{const D=jx,[a,b]=gel||[Math.min(...l.map(r=>D(r.d))),Math.max(...l.map(r=>D(r.f)))+1],g=w<620?110:200,X=d=>g+(w-g-8)*(d-a)/(b-a),H=l.length*36+34;const e=Math.max(1,Math.ceil((b-a)/(w<620?4:8)));let s='';for(let d=a;d<b;d+=e)s+=`<line x1="${X(d)}" x2="${X(d)}" y1="24" y2="${H}" stroke="#DCE5EC"/>`+`<text x="${X(d)+3}" y="16" font-size="14" fill="#566472">${new Date(d*864e5).toISOString().slice(5,10).split('-').reverse().join('.')}</text>`;const t=D(J(0));l.forEach((r,i)=>{const y=30+i*36,x=X(D(r.d)),W=Math.max(4,X(D(r.f)+1)-x),p=Math.min(100,Math.max(0,nombre(r.p)||0));s+=`<text x="${g-8}" y="${y+19}" text-anchor="end" font-size="15" fill="#33424F">${esc(couper(r.a,g-12,15,ECRAN)[0])}</text><rect x="${x}" y="${y}" width="${W}" height="26" rx="3" fill="#BFD5E5"/><rect x="${x}" y="${y}" width="${W*p/100}" height="26" rx="3" fill="#2571A5"/>`;if(T){const i2=T.indexOf(r),b=`${r.a} : du ${date(r.d)} au ${date(r.f)}`,z=(k,x,W,c)=>`<rect data-bar="${i2}:${k}" x="${x}" y="${y-3}" width="${W}" height="32" fill="transparent" style="cursor:${c}"><title>${esc(b)}</title></rect>`;s+=z('m',x,W,'grab')+`<path d="M${x+W-5} ${y+8}v10M${x+W-9} ${y+8}v10" stroke="#123A58" stroke-width="1.5"/>`+z('f',x+W-Math.min(12,W*.3),12+Math.min(12,W*.3),'ew-resize')}});if(t>=a&&t<b)s+=`<line x1="${X(t)}" x2="${X(t)}" y1="20" y2="${H}" stroke="#D35400" stroke-width="2"/>`;return repere(SVG(w,H,'Diagramme de Gantt',s),{u:(w-g-8)/(b-a),a,b})},bonnes=e=>e.l.filter(r=>r.a&&r.d&&r.f&&r.d<=r.f);
const MO=lignes({id:ID,cle:'cp-projet-1',nom:'Planning de projet',tire:{q:'[data-bar]',debut(n,e){const[i,k]=n.dataset.bar.split(':'),r=e.l[i],q=n.closest('svg').dataset;return{i:+i,k,d:jx(r.d),f:jx(r.f),q:[+q.a,+q.b]}},geler(s){const m=Math.max(7,(s.q[1]-s.q[0])*.2);gel=[s.q[0]-(s.k==='m'?m:0),s.q[1]+m]},aller(x,y,s,e,svg){const n=Math.round(x/(s.u||(s.u=+svg.dataset.u*(s.q[1]-s.q[0])/(gel[1]-gel[0])))),r=e.l[s.i];if(s.k==='m'){const m=Math.min(gel[1]-1-s.f,Math.max(gel[0]-s.d,n));r.d=xj(s.d+m);r.f=xj(s.f+m)}else r.f=xj(Math.min(gel[1]-1,Math.max(s.d,s.f+n)))},fin(){gel=null}},ligne:'une tâche',tete:[{k:'p',t:'Projet',ph:'Déménager l’atelier'},{k:'c',t:'Chef de projet'}],cols:[{k:'a',t:'Tâche',type:'zone',w:'minmax(0,2fr)'},{k:'q',t:'Responsable',w:'minmax(0,1fr)'},{k:'d',t:'Début',type:'date',w:'150px'},{k:'f',t:'Fin',type:'date',w:'150px'},{k:'p',t:'Fait, en %',type:'nombre',w:'90px'}],
bilan(e){const l=e.l.filter(r=>r.a),b=bonnes(e),r=b.filter(x=>x.f<J(0)&&(nombre(x.p)||0)<100),f=b.map(x=>x.f).sort().at(-1),m=l.length-b.length;return{lecture:!b.length?'Listez les tâches, puis donnez un début et une fin.':`Fin du projet le ${date(f)}.`+(r.length?` En retard : ${r.map(x=>'« '+x.a+' »').join(', ')}.`:' Aucune tâche en retard.'),avis:m?`${pl(m,'tâche')} sans dates, ou avec une fin avant le début.`:'',html:b.length?`<div class="defile">${gantt(b,Math.max(340,Math.min(1120,$(ID).clientWidth||900)),e.l)}</div><p class="petit" style="margin-top:8px">Faites glisser une barre pour déplacer la tâche, ou son bord droit pour changer la fin. La ligne orange marque la date du jour.</p>`:'',lignes:x=>r.includes(x)?'mal':''}},
svg:e=>gantt(bonnes(e),1000).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" font-family="Arial" '),
ex:{a:{nom:'déménager un atelier',h:{p:'Déménager l’atelier de montage',c:'Responsable production'},l:[['Dessiner le nouveau plan','Méthodes',J(-20),J(-10),'100'],['Préparer le sol et l’électricité','Maintenance',J(-12),J(-1),'80'],['Faire deux semaines de stock','Production',J(-5),J(6),'40'],['Déplacer les machines','Transporteur',J(7),J(9),'0'],['Régler et valider les premières pièces','Qualité',J(10),J(14),'0']]}}})

VIF.plein('projet');
})();
(()=>{const Q=[
['À quoi sert un diagramme de Gantt ?',['À trouver la cause d’un retard','À voir les tâches dans le temps','À calculer un coût'],1,'Il place chaque tâche sur le calendrier, avec son avancement.'],
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

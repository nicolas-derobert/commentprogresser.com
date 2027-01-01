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

const graine=s=>()=>{s=s*16807%2147483647;return s/2147483647},serie=(n,s,f)=>{const r=graine(s),g=()=>Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r());return Array.from({length:n},(_,i)=>f(g(),i))};
const EX={pain:{q:'Poids',u:'g',a:'240',b:'260',v:serie(60,71,g=>(250+g*2.6).toFixed(0))},axe:{q:'Diamètre',u:'mm',a:'11,95',b:'12,05',v:serie(80,11,g=>(12.012+g*.016).toFixed(2))},deux:{q:'Longueur',u:'mm',a:'',b:'',v:serie(90,5,(g,i)=>((i%2?49.7:50.4)+g*.14).toFixed(1))}};
let V=[],D=0,K=0,H=null,W=0,lib=true;const dec=s=>{const m=String(s).replace(',','.').match(/\.(\d+)/);return m?m[1].length:0};
function lire(){const mots=$('hi-t').value.split(/[\s;]+/).filter(Boolean),v=[];let d=0,faux=[];for(const m of mots){const x=nombre(m);if(isFinite(x)){v.push(x);d=Math.max(d,Math.min(6,dec(m)))}else faux.push(m)}
 const a=nombre($('hi-a').value),b=nombre($('hi-b').value);$('hi-err').textContent=faux.length?`Valeur non lue : ${faux.slice(0,3).join(', ')}${faux.length>3?'…':''}`:v.length<5?'Donnez au moins 5 mesures.':a>=b?'La cote maxi doit dépasser la cote mini.':'';
 if(v.length<5||v.length>5000)return;V=v;D=d;if(lib)K=conseil();calculer()}
const conseil=()=>Math.max(2,Math.min(24,Math.round(Math.sqrt(V.length))));
function calculer(){const r=10**-D,q=V.map(v=>Math.round(v/r)),mi=Math.min(...q),ma=Math.max(...q),w=Math.max(1,Math.ceil((ma-mi+1)/K-1e-9)),k=Math.ceil((ma-mi+1)/w),c=Array(k).fill(0);q.forEach(v=>c[Math.floor((v-mi)/w)]++);const a=nombre($('hi-a').value),b=nombre($('hi-b').value);H={c,k,r,w,mi,ma,bas:i=>(mi+i*w-.5)*r,m:moy(V),e:ect(V),a,b,hors:V.filter(v=>v<a||v>b).length};$('hi-k').value=K;$('hi-ok').textContent=k;dire();graphe()}
const cl=i=>`${N((H.mi+i*H.w)*H.r,D)}${H.w>1?` à ${N((H.mi+(i+1)*H.w-1)*H.r,D)}`:''}`,uu=()=>$('hi-u').value.trim()?' '+$('hi-u').value.trim():'';
function dire(){const n=V.length,t=isFinite(H.a)||isFinite(H.b),u=uu();$('hi-l').textContent=t?(H.hors?`${N(H.hors/n*100,1)} % des mesures sont hors tolérance (${H.hors} sur ${n}).`:`Les ${n} mesures sont dans la tolérance.`):`${n} mesures, de ${N(H.mi*H.r,D)} à ${N(H.ma*H.r,D)}${u}.`;
 $('hi-s').innerHTML=[['Mesures',N(n)],['Moyenne',N(H.m,D+1)],['Écart-type',N(H.e,D+2)],['Mini',N(H.mi*H.r,D)],['Maxi',N(H.ma*H.r,D)]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
 $('hi-e').innerHTML=[['Étendue','Maxi moins mini',`${N(H.ma*H.r,D)} − ${N(H.mi*H.r,D)} = ${N((H.ma-H.mi)*H.r,D)}`],['Nombre de classes',(lib?`Racine carrée de ${n} : ${N(Math.sqrt(n),1)}, soit ${K}`:`Choisi avec le curseur : ${K}`)+(H.k!==K?'. Avec la largeur arrondie, il en reste :':''),H.k],['Largeur de classe','Étendue divisée par le nombre de classes, arrondie au pas de mesure',N(H.w*H.r,D)],['Comptage','Chaque mesure va dans une seule classe',`${n} mesures placées`]].map(([a,b,c])=>`<li><strong>${a}</strong>${b}<b>${c}</b></li>`).join('');
 let s=0;$('hi-c').innerHTML=H.c.map((c,i)=>{s+=c;return`<tr><td>${cl(i)}</td><td>${c}</td><td>${N(c/n*100,1)} %</td><td>${N(s/n*100,1)} %</td></tr>`}).join('')}
function dessin(w,h,police){const n=V.length,g=44,b=h-54,t=34,lo=H.bas(0),hi=H.bas(H.k),A=Math.min(lo,isFinite(H.a)?H.a:lo),Z=Math.max(hi,isFinite(H.b)?H.b:hi),m=(Z-A)*.04,x=v=>g+(v-A+m)/(Z-A+2*m)*(w-g-8),lar=H.w*H.r,gau=v=>n*lar*Math.exp(-.5*((v-H.m)/H.e)**2)/(H.e*Math.sqrt(2*Math.PI)),mx=Math.max(...H.c,$('hi-cc').checked&&H.e?gau(H.m):0)*1.08,y=v=>b-v/mx*(b-t),at=police?`font-family='${police}' font-size="14" fill="#566472"`:'';
 const tx=(X,Y,s,c,a='middle')=>`<text x="${X.toFixed(1)}" y="${Y.toFixed(1)}" text-anchor="${a}" class="${c||''}" ${at}>${s}</text>`,li=(X,Y,X2,Y2,c,co)=>`<line class="${c}" x1="${X}" y1="${Y}" x2="${X2}" y2="${Y2}" stroke="${co}"/>`;
 let s='<defs><linearGradient id="hi-d" x1="0" x2="1"><stop offset="0" stop-color="#1D5F8E"/><stop offset=".4" stop-color="#4C93C2"/><stop offset="1" stop-color="#1D5F8E"/></linearGradient></defs>';for(const v of grad(0,mx,5).filter(v=>v%1===0))s+=li(g,y(v),w,y(v),'g-gr','#CBD8E3')+tx(g-8,y(v)+5,v,'','end');
 if($('hi-ce').checked&&H.e){const l=Math.max(g,x(H.m-H.e)),r=Math.min(w,x(H.m+H.e));s+=`<rect x="${l}" y="${t}" width="${r-l}" height="${b-t}" fill="#E8F1F8"/>`+tx((l+r)/2,b+44,`± 1 écart-type : ${N(H.e,D+2)}`)}
 H.c.forEach((c,i)=>{const l=x(H.bas(i)),r=x(H.bas(i+1)),mil=(H.bas(i)+H.bas(i+1))/2,hors=mil<H.a||mil>H.b;s+=`<rect class="hi-b${hors?' hors':''}" ${police?`fill="${hors?'#E27A32':'#2571A5'}"`:''} x="${l+1}" y="${y(c)}" width="${Math.max(1,r-l-2)}" height="${b-y(c)}"><title>${cl(i)} : ${c}</title></rect>`;if(c&&r-l>20)s+=tx((l+r)/2,y(c)-6,c,'fort')});
 s+=li(g,b,w,b,'g-ax','#9FB3C3');for(const v of grad(A,Z,w<520?4:8))s+=tx(x(v),b+21,N(v,Math.max(0,-Math.floor(Math.log10(pas(A,Z,w<520?4:8))+1e-9))));
 if($('hi-cc').checked&&H.e){const d=[];for(let i=0;i<=140;i++){const v=A-m+(Z-A+2*m)*i/140;d.push(x(v).toFixed(1)+' '+y(gau(v)).toFixed(1))}s+=`<path class="g-c" fill="none" stroke="#123A58" stroke-width="2.4" d="M${d.join('L')}"/>`}
 for(const[v,q]of[[H.a,'Mini'],[H.b,'Maxi']])if(isFinite(v))s+=`<line class="g-lim" stroke="#BF4A00" stroke-width="1.6" stroke-dasharray="7 4" x1="${x(v)}" x2="${x(v)}" y1="${t-8}" y2="${b}"/>`+tx(x(v),16,q,'fort');
 if($('hi-cm').checked)s+=`<line class="g-moy" stroke="#123A58" stroke-width="1.8" x1="${x(H.m)}" x2="${x(H.m)}" y1="${t-8}" y2="${b}"/>`+tx(x(H.m),16,'Moyenne '+N(H.m,D+1),'fort');
 const q=$('hi-q').value.trim();s+=$('hi-ce').checked?'':tx(g+(w-g)/2,h-6,esc((q||'Mesure')+(uu()?' ('+uu().trim()+')':'')));return`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Histogramme : ${esc($('hi-l').textContent)}">${s}</svg>`}
function graphe(){if(W&&H)$('hi-g').innerHTML=dessin(W,W<520?320:400)}
for(const i of['hi-t','hi-a','hi-b'])$(i).oninput=lire;for(const i of['hi-q','hi-u'])$(i).oninput=()=>{if(H){dire();graphe()}};for(const i of['hi-cm','hi-ce','hi-cc'])$(i).onchange=graphe;$('hi-k').oninput=()=>{K=+$('hi-k').value;lib=false;calculer()};$('hi-auto').onclick=()=>{lib=true;K=conseil();calculer()};
const exemple=k=>{const e=EX[k];$('hi-t').value=e.v.join('\n').replace(/\./g,',');$('hi-q').value=e.q;$('hi-u').value=e.u;$('hi-a').value=e.a;$('hi-b').value=e.b;lib=true;lire()};document.querySelectorAll('[data-hi]').forEach(b=>b.onclick=()=>exemple(b.dataset.hi));
sorties('hi','histogramme',()=>dessin(1000,520,FICHIER),()=>[['Classe','Nombre','Part (%)'],...H.c.map((c,i)=>[cl(i),c,N(c/V.length*100,1)])]);exemple('pain');{const a=VIF.arrivee('cp-histogramme');if(a?.v){$('hi-t').value=String(a.v);for(const i of['hi-q','hi-u','hi-a','hi-b'])$(i).value='';lire()}}suivre($('hi-g'),w=>{W=w;graphe()});
// construire à la main
let M=[],pl=[],i0=0;const G0=6,W0=2;function neuve(){const c=entre(15,21);M=Array.from({length:20},()=>Math.round((c+normale()*2.4)*10)/10);const d=2*Math.floor((c-6)/2);M=M.map(v=>Math.max(d,Math.min(d+11.9,v)));pl=Array.from({length:G0},(_,i)=>({a:d+i*W0,v:[]}));i0=0;$('hm-r').textContent='';main()}
function main(){const f=i0>=M.length;$('hm-v').textContent=f?'20 / 20':N(M[i0],1);$('hm-l').textContent=f?`L’histogramme est construit. La classe la plus remplie va de ${pl.reduce((x,y)=>y.v.length>x.v.length?y:x).a} à ${pl.reduce((x,y)=>y.v.length>x.v.length?y:x).a+W0}.`:`Mesure ${i0+1} sur 20 : dans quelle classe va-t-elle ?`;$('hm-reste').disabled=f;$('hm-c').innerHTML=pl.map((p,i)=>`<button type="button" data-hm="${i}" ${f?'disabled style="opacity:1"':''} aria-label="Classe ${p.a} à ${p.a+W0}, ${p.v.length} mesures">${[...p.v].reverse().map((v,j)=>`<i${j||f?' style="animation:none"':''}>${N(v,1)}</i>`).join('')}<span>${p.a} à ${p.a+W0}</span></button>`).join('')}
$('hm-c').onclick=e=>{const b=e.target.closest('button');if(!b||i0>=M.length)return;const p=pl[+b.dataset.hm],v=M[i0];if(v>=p.a&&v<p.a+W0){p.v.push(v);i0++;$('hm-r').textContent='Juste.';main()}else $('hm-r').textContent=`${N(v,1)} ${v<p.a?'est plus petit que '+p.a:v===p.a+W0?'commence la classe suivante':'est plus grand que '+(p.a+W0)}. Essayez une autre classe.`};
$('hm-reste').onclick=()=>{while(i0<M.length){const v=M[i0++];pl.find(p=>v>=p.a&&v<p.a+W0).v.push(v)}$('hm-r').textContent='';main()};$('hm-n').onclick=neuve;neuve();
const mode=m=>{$('hi-v1').hidden=m!==1;$('hi-v2').hidden=m!==2;$('hi-m1').setAttribute('aria-pressed',m===1);$('hi-m2').setAttribute('aria-pressed',m===2)};$('hi-m1').onclick=()=>mode(1);$('hi-m2').onclick=()=>mode(2);

VIF.plein('histogramme');
})();
(()=>{const Q=[
['Vous avez 100 mesures. Combien de classes conseille la règle de la racine carrée ?',['5','10','50'],1,'La racine carrée de 100 est 10. C’est un point de départ, à ajuster pour que la forme reste lisible.'],
['L’histogramme montre deux bosses séparées. Que chercher d’abord ?',['Une erreur de calcul','Deux origines mélangées, par exemple deux machines','Un manque de mesures'],1,'Deux bosses indiquent souvent deux populations. Séparez les mesures par machine, équipe ou lot, puis tracez chaque histogramme.'],
['Les barres sont bien groupées, mais proches de la cote maxi. Que faire ?',['Recentrer le réglage','Changer de machine','Augmenter le nombre de classes'],0,'La dispersion est bonne. Seul le centrage est à corriger.'],
['Que représente la hauteur d’une barre ?',['La valeur moyenne de la classe','Le nombre de mesures dans la classe','La largeur de la classe'],1,'Chaque barre compte les mesures de sa classe, quand toutes les classes ont la même largeur.']
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

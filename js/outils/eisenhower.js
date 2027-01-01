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
// Glisser-déposer à la souris, au stylet et au doigt (appui prolongé, ou départ immédiat sur la poignée .poig).
// prise : ce qui se prend ; nom(el) : étiquette ; corps(el) : élément grisé ; viser(el,x,y) : null ou {el,trait:[x,y,largeur],ok()}
const POIG='<svg viewBox="0 0 14 20" width="14" height="20" fill="currentColor" aria-hidden="true"><circle cx="4" cy="4" r="1.800"/><circle cx="10" cy="4" r="1.800"/><circle cx="4" cy="10" r="1.800"/><circle cx="10" cy="10" r="1.800"/><circle cx="4" cy="16" r="1.800"/><circle cx="10" cy="16" r="1.800"/></svg>';
const sousPoint=(x,y,q)=>{for(const n of document.elementsFromPoint(x,y)){const r=n.closest(q);if(r)return r}return null};
function glisser(zone,{prise,nom,corps=x=>x,viser}){
  if(!document.getElementById('gd-css')){const s=document.createElement('style');s.id='gd-css';s.textContent='.gd-on,.gd-on *{cursor:grabbing!important;user-select:none!important;-webkit-user-select:none!important}.gd-pris{opacity:.35;outline:0!important}.gd-ici{outline:3px solid #2571A5;outline-offset:-2px;background:#E8F1F8!important}rect.gd-ici{outline:0;fill:#DCEAF5!important;stroke:#2571A5!important;stroke-width:2!important}#gd-nom,#gd-trait{position:fixed;left:0;top:0;z-index:99;pointer-events:none}#gd-nom{max-width:260px;padding:9px 14px;background:#fff;border:2px solid #1D5F8E;border-radius:4px;box-shadow:0 8px 22px rgba(18,58,88,.28);font:600 16px/1.3 "Encode Sans",Arial,sans-serif;color:#1B2733;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#gd-trait{height:4px;border-radius:2px;background:#BF4A00}.poig{touch-action:none;cursor:grab!important}';document.head.append(s)}
  const st=document.createElement('style');st.textContent=prise.split(',').map(q=>'#'+zone.id+' '+q).join(',')+'{cursor:grab;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}';document.head.append(st);
  let g=null;const ote=()=>{g?.but?.el?.classList.remove('gd-ici');document.getElementById('gd-trait')?.remove()};
  const voir=()=>{ote();const b=g.but=viser(g.el,g.x,g.y);g.et.style.transform=`translate(${Math.min(g.x+14,innerWidth-g.et.offsetWidth-6)}px,${g.y+16}px)`;if(!b)return;b.el?.classList.add('gd-ici');if(b.trait){const t=document.createElement('div');t.id='gd-trait';t.style.width=b.trait[2]+'px';t.style.transform=`translate(${b.trait[0]}px,${b.trait[1]-2}px)`;document.body.append(t)}};
  const partir=()=>{g.on=true;clearTimeout(g.t);corps(g.el).classList.add('gd-pris');document.documentElement.classList.add('gd-on');g.et=document.createElement('div');g.et.id='gd-nom';g.et.textContent=nom(g.el);document.body.append(g.et);if(g.doigt)navigator.vibrate?.(15);voir();
    const suite=()=>{if(!g?.on)return;const h=70,d=g.y<h?g.y-h:g.y>innerHeight-h?g.y-innerHeight+h:0;if(d){const a=scrollY;window.scrollBy({top:d/5,behavior:'instant'});if(scrollY!==a)voir()}requestAnimationFrame(suite)};requestAnimationFrame(suite)};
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
    reprendre(cle,propre,()=>m.e,s=>{if(s)m.e=s;tout()})};
  return m}
const txt=(s,n)=>String(s??'').slice(0,n);
const champ=(c,v,id,attr)=>c.type==='note'?`<div class="mo-note" role="group" aria-label="${esc(c.t)}">${Array.from({length:(c.max||3)+1-(c.min??1)},(_,i)=>i+(c.min??1)).map(n=>`<button type="button" ${attr} data-note="${n}" aria-pressed="${String(v)===String(n)}">${c.noms?c.noms[n-(c.min??1)]:n}</button>`).join('')}</div>`:c.type==='choix'?`<select id="${id}" ${attr}><option value=""></option>${c.o.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('')}</select>`:c.type==='zone'?`<textarea id="${id}" ${attr} maxlength="${c.max||400}" placeholder="${esc(c.ph||'')}">${esc(v)}</textarea>`:c.type==='coche'?`<input type="checkbox" id="${id}" ${attr}${v?' checked':''}>`:`<input id="${id}" ${attr} type="${c.type==='date'?'date':c.type==='heure'?'time':c.type==='moment'?'datetime-local':'text'}"${c.type==='nombre'?' inputmode="decimal"':''} maxlength="${c.max||140}" autocomplete="off" placeholder="${esc(c.ph||'')}" value="${esc(v)}">`;
// pl(2,'carte') : « 2 cartes » ; J(3) : date dans trois jours
const pl=(n,s,q)=>`${Number(n).toLocaleString('fr-FR')}\u00a0${n>=2?(q||s.split(' ').map(x=>/[sx]$/.test(x)?x:x+'s').join(' ')):s}`;
const J=(n,h)=>{const d=new Date();d.setDate(d.getDate()+n);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)+(h?'T'+h:'')};
const jourFr=d=>d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/ 1 /,' 1er ')+' à '+d.getHours()+' h '+String(d.getMinutes()).padStart(2,'0');

// Tableau de cartes à glisser. o : {id,cle,nom,sujet:[libellé,exemple],zones:[{i,t,q}],grille,idee,ou,champs,votes,poids,libre,reserve,minuteur,lecture(e,par),ex}
function cartes(o){
  const p=o.id,Z=o.zones,CH=o.champs||[];let sel=null,nid=1,temps=null;
  const propre=s=>{if(!s||!Array.isArray(s.c))return null;const z=o.libre?(Array.isArray(s.z)?s.z.slice(0,14).map(g=>({i:txt(g.i,12),t:txt(g.t,60)})):[]):undefined,ok=i=>(z||Z).some(y=>y.i===i);nid=Math.max(nid,1+Math.max(0,...s.c.map(c=>+c?.i||0)));return{s:txt(s.s,160),...(z?{z}:{}),c:s.c.slice(0,150).map(c=>Array.isArray(c)?{z:c[0],t:c[1],...c[2]}:c).filter(c=>c&&c.t).map(c=>({i:Number.isInteger(c.i)?c.i:nid++,z:ok(c.z)?c.z:'',t:txt(c.t,200),v:Math.max(0,+c.v||0),...Object.fromEntries(CH.map(k=>[k.k,txt(c[k.k],140)]))}))}};
  const zones=()=>o.libre?m.e.z:Z,par=z=>m.e.c.filter(c=>c.z===z),nomZ=i=>zones().find(z=>z.i===i)?.t||o.reserve||'À classer',carte=i=>m.e.c.find(c=>c.i===+i);
  const el=$(p);el.classList.add('mo');
  el.innerHTML=`${o.intro?`<p class="petit">${o.intro}</p>`:''}<label for="${p}-s">${o.sujet[0]}</label><input id="${p}-s" maxlength="160" autocomplete="off" placeholder="${esc(o.sujet[1])}">
<form class="mo-f" id="${p}-f"><div><label for="${p}-t">${o.idee||'Nouvelle carte'}</label><input id="${p}-t" maxlength="200" autocomplete="off" placeholder="Écrivez, puis Entrée"></div><div><label for="${p}-z">${o.ou||'Où ?'}</label><select id="${p}-z"></select></div><button class="fort">Ajouter</button></form>
<p class="lect" id="${p}-l" aria-live="polite"></p>${o.minuteur?`<div class="rb mo-b mo-m"><output id="${p}-h">${o.minuteur}:00</output><button type="button" id="${p}-go">Démarrer le minuteur</button><button type="button" data-min="-1" aria-label="Une minute de moins">−1 min</button><button type="button" data-min="1" aria-label="Une minute de plus">+1 min</button></div>`:''}
<p class="petit">Glissez les cartes d’une zone à l’autre. Au doigt, gardez l’appui un instant, puis glissez. Touchez une carte pour la modifier.</p>
<div class="mo-z ${o.grille||''}" id="${p}-g"></div>${o.libre?`<div class="rb mo-b"><button type="button" id="${p}-zone">Ajouter un groupe</button></div>`:''}${BARRE(p,o.ex)}${BOUTONS(p)}`;
  const m=memoire(p,o.cle,propre,()=>({s:'',c:[],z:o.libre?[]:undefined}),o.ex,tout);
  const opt=(v,r)=>(r?`<option value="">${o.reserve||'À classer'}</option>`:'')+zones().map(z=>`<option value="${z.i}"${z.i===v?' selected':''}>${esc(z.t)}</option>`).join('');
  const fiche=c=>`<div class="mo-e"><label for="${p}-et">Texte</label><textarea id="${p}-et" data-k="t" maxlength="200">${esc(c.t)}</textarea><label for="${p}-ez">${o.ou||'Zone'}</label><select id="${p}-ez" data-k="z">${opt(c.z,true)}</select>${CH.map(k=>`${k.type==='note'?`<span class="et">${k.t}</span>`:`<label for="${p}-e${k.k}">${k.t}</label>`}${champ(k,c[k.k],`${p}-e${k.k}`,`data-k="${k.k}"`)}`).join('')}<div class="rb"><button type="button" data-g="ok">Fermer</button><button type="button" data-g="x">Supprimer</button></div></div>`;
  const vue=c=>`<li class="mo-c${c.i===sel?' ouv':''}" data-i="${c.i}"><div class="mo-t"><button type="button" class="mo-n" aria-expanded="${c.i===sel}">${esc(c.t)}</button>${o.votes?`<button type="button" class="mo-v" data-g="v" aria-label="Voter pour : ${esc(c.t)} (${c.v||0})">${c.v?c.v+' voix':'Voter'}</button>`:''}</div>${c.i===sel?fiche(c):CH.some(k=>c[k.k])?`<small>${CH.filter(k=>c[k.k]).map(k=>k.court?k.court(c[k.k]):esc(k.type==='date'?date(c[k.k]):c[k.k])).join(', ')}</small>`:''}</li>`;
  function bloc(z){const l=par(z.i);return`<section data-z="${z.i}" class="${z.f||''}"><header>${o.libre&&z.i?`<input data-zt="${z.i}" value="${esc(z.t)}" maxlength="60" aria-label="Nom du groupe" placeholder="Nom du groupe"><button type="button" data-zx="${z.i}" aria-label="Supprimer le groupe ${esc(z.t)}">×</button>`:`<h3>${esc(z.t)}</h3>${l.length?`<b>${o.poids?l.reduce((s,c)=>s+(+c[o.poids]||1),0):l.length}</b>`:''}`}</header>${z.q?`<p>${z.q}</p>`:''}<ul>${l.map(vue).join('')}</ul></section>`}
  function tout(neuf){if($(p+'-s').value!==m.e.s)$(p+'-s').value=m.e.s;const g=$(p+'-z').value;$(p+'-z').innerHTML=opt(g,o.libre||o.reserve);
    const r=par('');$(p+'-g').innerHTML=((r.length||o.reserve)?bloc({i:'',t:o.reserve||'À classer',f:'res'}):'')+zones().map(bloc).join('');
    $(p+'-l').textContent=!m.e.c.length?(o.vide||'Ajoutez une première carte.'):o.lecture(m.e,par);$(p+'-annule').disabled=!m.pile.length;for(const b of['image','csv','copie'])$(p+'-'+b).disabled=!m.e.c.length;m.garde();if(neuf){sel=null;$(p+'-s').focus()}}
  const LW=300,image=()=>{const zs=[...(par('').length?[{i:'',t:o.reserve||'À classer'}]:[]),...zones()].filter(z=>zones().length<6||par(z.i).length),n=o.grille==='deux'?2:o.grille==='trois'?3:Math.min(4,zs.length||1);let y=m.e.s?52:6,s=m.e.s?texteSvg([m.e.s],0,26,22,'#1B2733','font-weight="600"'):'';
    for(let i=0;i<zs.length;i+=n){let h=0;const b=zs.slice(i,i+n).map((z,j)=>{const x=j*(LW+16);let q=y+46,b=texteSvg(couper(z.t,LW-24,16,FICHIER,true).slice(0,1),x+12,y+25,16,'#fff','font-weight="600"');for(const c of par(z.i)){const d=CH.filter(k=>c[k.k]).map(k=>k.type==='date'?date(c[k.k]):k.court?k.court(c[k.k]):c[k.k]).concat(o.votes&&c.v?[c.v+' voix']:[]).join(', '),l=couper(c.t,LW-44,16,FICHIER),l2=d?couper(d,LW-44,14,FICHIER):[],H=l.length*20+l2.length*18+20;b+=`<rect x="${x+10}" y="${q}" width="${LW-20}" height="${H}" rx="3" fill="#fff" stroke="#CBD8E3"/>`+texteSvg(l,x+22,q+24,16,'#1B2733')+texteSvg(l2,x+22,q+24+l.length*20,14,'#566472');q+=H+8}h=Math.max(h,q-y+4);return b});
      s+=b.map((t,j)=>`<rect x="${j*(LW+16)}" y="${y}" width="${LW}" height="${h}" rx="4" fill="#EEF4F9"/><rect x="${j*(LW+16)}" y="${y}" width="${LW}" height="36" rx="4" fill="#1D5F8E"/>${t}`).join('');y+=h+16}
    return debut(n*(LW+16)-16,y,FICHIER,m.e.s||o.nom,'role="img"')+s+'</svg>'};
  const dire=sorties(p,o.nom,image,()=>[[o.sujet[0],m.e.s],[o.ou||'Zone','Carte',...CH.map(k=>k.t),...(o.votes?['Votes']:[])],...['',...zones().map(z=>z.i)].flatMap(z=>par(z).map(c=>[nomZ(z),c.t,...CH.map(k=>k.type==='date'?date(c[k.k]):c[k.k]),...(o.votes?[c.v]:[])]))]);
  const bouge=(c,z,av)=>{if(m.agir(()=>{const l=m.e.c.filter(x=>x!==c);c.z=z;l.splice(av?l.findIndex(x=>x.i===+av):l.length,0,c);m.e.c=l}))dire(`Carte placée dans « ${nomZ(z)} ».`)};
  $(p+'-f').onsubmit=ev=>{ev.preventDefault();const t=$(p+'-t').value.trim();if(!t){$(p+'-t').focus();return}m.agir(()=>{m.e.c.push({i:nid++,z:$(p+'-z').value,t,v:0,...Object.fromEntries(CH.map(k=>[k.k,'']))})});$(p+'-t').value='';$(p+'-t').focus({preventScroll:true})};
  $(p+'-s').oninput=()=>{m.e.s=$(p+'-s').value;m.garde()};
  const G=$(p+'-g');
  G.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.zx){m.agir(()=>{m.e.c.forEach(c=>{if(c.z===b.dataset.zx)c.z=''});m.e.z=m.e.z.filter(z=>z.i!==b.dataset.zx)});return}
    const c=carte(b.closest('.mo-c').dataset.i);if(b.dataset.note!==undefined){m.agir(()=>{const k=b.dataset.k;c[k]=c[k]===b.dataset.note?'':b.dataset.note});return}
    if(b.dataset.g==='v'){m.agir(()=>c.v++);G.querySelector(`[data-i="${c.i}"] .mo-v`)?.focus();return}if(b.dataset.g==='x'){sel=null;m.agir(()=>{m.e.c=m.e.c.filter(x=>x!==c)});dire('Carte supprimée. « Annuler » la rétablit.');return}
    sel=sel===c.i?null:c.i;tout();(sel?$(p+'-et'):G.querySelector(`[data-i="${c.i}"] .mo-n`))?.focus({preventScroll:true})};
  G.onfocusin=ev=>{if(ev.target.dataset.k||ev.target.dataset.zt)m.retenir()};
  G.oninput=ev=>{const t=ev.target;if(t.dataset.zt){m.e.z.find(z=>z.i===t.dataset.zt).t=t.value;m.garde();return}if(!t.dataset.k)return;const c=carte(t.closest('.mo-c').dataset.i);c[t.dataset.k]=t.value;if(t.dataset.k==='z'){tout();$(p+'-ez').focus()}else{if(t.dataset.k==='t')t.closest('.mo-c').querySelector('.mo-n').textContent=t.value||'Sans texte';$(p+'-l').textContent=o.lecture(m.e,par);m.garde()}};
  glisser(G,{prise:'.mo-t',corps:b=>b.closest('.mo-c'),nom:b=>carte(b.closest('.mo-c').dataset.i).t,viser(b,x,y){const s=sousPoint(x,y,`#${p}-g [data-z]`);if(!s)return null;const moi=b.closest('.mo-c'),l=[...s.querySelectorAll('.mo-c')].filter(n=>n!==moi),u=s.querySelector('ul'),q=placer(l,y,u),r=u.getBoundingClientRect();return{el:s,trait:q.trait||[r.left+6,r.top+4,r.width-12],ok:()=>bouge(carte(moi.dataset.i),s.dataset.z,l[q.i]?.dataset.i)}}});
  if(o.libre)$(p+'-zone').onclick=()=>{let i;m.agir(()=>{i='g'+Math.random().toString(36).slice(2,7);m.e.z.push({i,t:''})});G.querySelector(`[data-zt="${i}"]`).focus()};
  if(o.minuteur){let d=o.minuteur*60,r=d,h=null;const a=()=>{$(p+'-h').textContent=`${Math.floor(r/60)}:${String(r%60).padStart(2,'0')}`},stop=()=>{clearInterval(h);h=null;$(p+'-go').textContent=r&&r<d?'Reprendre':'Démarrer le minuteur'};
    $(p+'-go').onclick=()=>{if(h){stop();return}if(!r)r=d;const fin=Date.now()+r*1000;$(p+'-go').textContent='Pause';h=setInterval(()=>{r=Math.max(0,Math.round((fin-Date.now())/1000));a();if(!r){stop();dire('Temps écoulé.')}},250)};
    el.querySelectorAll('[data-min]').forEach(b=>b.onclick=()=>{if(h)stop();r=Math.max(60,Math.min(5400,r+60*b.dataset.min));d=r;a()})}
  m.demarrer();return m}


const ID='x-eisenhower';
const MO=cartes({id:ID,cle:'cp-eisenhower-1',nom:'Matrice d’Eisenhower',sujet:['Semaine ou projet','Semaine 12, atelier montage'],grille:'deux',idee:'Nouvelle tâche',ou:'Quadrant',reserve:'Tâches à classer',
zones:[{i:'f',t:'Important et urgent',q:'Je le fais maintenant, moi-même.'},{i:'p',t:'Important, pas urgent',q:'Je fixe une date.'},{i:'d',t:'Urgent, pas important',q:'Je délègue.'},{i:'s',t:'Ni urgent, ni important',q:'Je supprime.'}],
champs:[{k:'q',t:'Confiée à'},{k:'d',t:'Échéance',type:'date'}],
lecture(e,par){const f=par('f').length,p=par('p'),d=par('d'),r=par('').length,sd=p.filter(c=>!c.d).length,sq=d.filter(c=>!c.q).length;if(r)return`${pl(r,'tâche')} à classer. Posez deux questions : est-ce important ? Est-ce urgent ?`;if(sd)return`${pl(sd,'tâche')} à planifier sans échéance : touchez la carte pour fixer une date.`;if(sq)return`${pl(sq,'tâche')} à déléguer sans destinataire : touchez la carte pour indiquer à qui.`;return f>3?`${pl(f,'tâche')} à faire tout de suite : c’est beaucoup. Laquelle peut changer de quadrant ?`:`Commencez par « ${(par('f')[0]||p[0]||d[0]||par('s')[0]).t} ».`},
ex:{a:{nom:'chef d’atelier',s:'Semaine en cours, atelier montage',c:[['f','Trier les pièces bloquées chez le client'],['f','Réparer la fuite de la presse 2'],['p','Former deux personnes au poste 4',{d:J(12)}],['p','Préparer l’audit interne'],['d','Commander les gants',{q:'Magasinier'}],['d','Répondre à l’enquête du fournisseur'],['s','Refaire la présentation de l’an dernier'],['','Mettre à jour la gamme de contrôle'],['','Réserver la salle de réunion']]},b:{nom:'étudiant',s:'Avant les examens',c:[['f','Rendre le rapport de stage demain'],['p','Réviser les statistiques',{d:J(8)}],['p','Faire du sport deux fois'],['d','Acheter les billets de train'],['s','Trier les photos du téléphone'],['','Relancer le maître de stage']]}}})

})();
(()=>{const Q=[
['Une tâche est importante mais pas urgente. Que faites-vous ?',['Je la fais tout de suite','Je fixe une date pour la faire','Je la supprime'],1,'Ces tâches préparent l’avenir. Sans date, elles sont toujours repoussées, jusqu’à devenir urgentes.'],
['Une tâche est urgente mais pas importante. Que dit la matrice ?',['La déléguer','La planifier le mois prochain','La faire soi-même en premier'],0,'Elle doit être faite vite, mais pas forcément par vous.'],
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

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

// Petits graphiques en barres, pour l'écran et l'image
const barres=(l,w=innerWidth<620?innerWidth-40:620,u='')=>{const mx=Math.max(1e-9,...l.map(x=>x[1])),g=Math.min(190,w*.36);return SVG(w,l.length*38+4,'Graphique en barres',l.map(([t,v,c,s],i)=>`<text x="${g-10}" y="${i*38+24}" text-anchor="end" font-size="15" fill="#33424F">${esc(t)}</text><rect x="${g}" y="${i*38+7}" width="${Math.max(1,(w-g-96)*v/mx).toFixed(1)}" height="24" rx="2" fill="${c||'#2571A5'}"/><text x="${g+(w-g-96)*v/mx+8}" y="${i*38+24}" font-size="15" font-weight="600" fill="#1B2733">${s??N(v)+u}</text>`).join(''))};
// Matrice lignes × colonnes. o : {id,cle,nom,coin,sujet,ligne,colonne,cell:{cycle:[['valeur','classe']],compteur,note},poids,typeLigne,finLigne:{t,f},finCol:{t,f},bilan(e),ex} ; e : {s,c:[noms],l:[{n,v:[],p,b}]}
function matrice(o){
  const p=o.id,CY=o.cell.cycle,num=v=>nombre(v??'')||0;
  const propre=s=>{if(!s||!Array.isArray(s.c)||!Array.isArray(s.l))return null;const c=s.c.slice(0,14).map(x=>txt(x,40));return{s:txt(s.s,140),c,l:s.l.slice(0,40).map(r=>{const a=Array.isArray(r)?{n:r[0],v:r.slice(1,1+c.length),p:r[c.length+1],b:r[c.length+2]}:r;return{n:txt(a.n,80),v:c.map((_,i)=>txt(a.v?.[i],12)),p:txt(a.p,6),b:!!a.b}})}};
  const el=$(p);el.classList.add('mo');el.innerHTML=`${o.intro?`<p class="petit">${o.intro}</p>`:''}<label for="${p}-s">${o.sujet[0]}</label><input id="${p}-s" maxlength="140" autocomplete="off" placeholder="${esc(o.sujet[1])}"><p class="lect" id="${p}-l" aria-live="polite" style="margin-top:20px"></p><p class="avis" id="${p}-a"></p><div class="defile"><table class="mo-x" id="${p}-g"></table></div><div class="rb mo-b"><button type="button" id="${p}-pl">Ajouter ${o.ligne}</button><button type="button" id="${p}-pc">Ajouter ${o.colonne}</button></div><p class="petit">${o.aide}</p><div id="${p}-b" class="mo-r"></div>${BARRE(p,o.ex)}${BOUTONS(p,!!o.svg)}`;
  const m=memoire(p,o.cle,propre,()=>o.vide||({s:'',c:['',''],l:[['','',''],['','','']]}),o.ex,tout);const G=$(p+'-g');
  const cel=(r,v,i,j)=>o.cell.compteur?`<button type="button" class="ct" data-j="${j}" aria-label="Ajouter un : ${esc(r.n)}, ${esc(m.e.c[j])}"><b>${num(v)||''}</b><span aria-hidden="true">${bat(num(v))}</span></button>`:CY&&!(o.typeLigne&&!r.b)?`<button type="button" class="cy ${(CY.find(c=>c[0]===v)||[,''])[1]}" data-j="${j}" aria-label="${esc(r.n)}, ${esc(m.e.c[j])} : ${esc(v||'vide')}">${esc(v)||'·'}</button>`:`<input data-v="${j}" value="${esc(v)}" maxlength="12"${o.cell.texte?'':' inputmode="decimal"'} aria-label="${esc(r.n)}, ${esc(m.e.c[j])}">`;
  const bat=n=>{if(!n)return'';if(n>25)return'';let s='';for(let i=0;i<Math.ceil(n/5);i++){const k=Math.min(5,n-i*5);s+=`<svg viewBox="0 0 24 18" width="24" height="18">${[3,8,13,18].slice(0,k).map(x=>`<path d="M${x} 2v14"/>`).join('')}${k===5?'<path d="M0 14L22 4"/>':''}</svg>`}return s};
  const fl=()=>o.finLigne?[].concat(o.finLigne):[];
  function tout(neuf){const e=m.e;if($(p+'-s').value!==e.s)$(p+'-s').value=e.s;G.innerHTML=`<thead><tr><th scope="col"></th><th scope="col">${o.coin}</th>${o.poids?`<th scope="col">${o.poids}</th>`:''}${e.c.map((c,j)=>`<th scope="col"><div class="tc"><input data-tc="${j}" value="${esc(c)}" maxlength="40" aria-label="Colonne ${j+1}" placeholder="Nom"><button type="button" class="x" data-xc="${j}" aria-label="Supprimer la colonne ${esc(c)}">×</button></div></th>`).join('')}${fl().map(f=>`<th scope="col">${f.t}</th>`).join('')}<th></th></tr></thead><tbody>${e.l.map((r,i)=>`<tr data-i="${i}"><td><button type="button" class="poig" aria-label="Déplacer ${esc(r.n)||'la ligne'} : glissez, ou utilisez les flèches du clavier">${POIG}</button></td><th scope="row"><textarea data-n="1" rows="1" maxlength="80" aria-label="Ligne ${i+1}" placeholder="Nom">${esc(r.n)}</textarea>${o.typeLigne?`<button type="button" class="ty" data-ty="1" aria-pressed="${r.b}">${r.b?o.typeLigne[1]:o.typeLigne[0]}</button>`:''}</th>${o.poids?`<td>${o.typeLigne&&r.b?'':`<input data-p="1" value="${esc(r.p)}" inputmode="decimal" maxlength="4" aria-label="${o.poids} : ${esc(r.n)}">`}</td>`:''}${r.v.map((v,j)=>`<td>${cel(r,v,i,j)}</td>`).join('')}${fl().map(()=>'<td class="fin"></td>').join('')}<td><button type="button" class="x" data-xl="1" aria-label="Supprimer ${esc(r.n)||'la ligne'}">×</button></td></tr>`).join('')}</tbody>${o.finCol?`<tfoot>${[].concat(o.finCol).map(f=>`<tr><td></td><th scope="row">${f.t}</th>${o.poids?'<td></td>':''}${e.c.map(()=>'<td></td>').join('')}${fl().map(()=>'<td></td>').join('')}<td></td></tr>`).join('')}</tfoot>`:''}`;bilan();if(neuf)$(p+'-s').focus()}
  function bilan(){const e=m.e,b=o.bilan(e);$(p+'-l').textContent=b.lecture||'';$(p+'-a').textContent=b.avis||'';$(p+'-b').innerHTML=b.html||'';$(p+'-annule').disabled=!m.pile.length;G.querySelectorAll('tbody tr').forEach((tr,i)=>{tr.className=b.lignes?.(e.l[i],i)||'';fl().forEach((f,k)=>{tr.querySelectorAll('.fin')[k].textContent=f.f(e.l[i],i,e)})});if(o.finCol)G.querySelectorAll('tfoot tr').forEach((tr,k)=>{const f=[].concat(o.finCol)[k],d=o.poids?2:1,T=tr.querySelectorAll('td');e.c.forEach((_,j)=>{const t=f.f(j,e);T[j+d].textContent=t;T[j+d].className=f.c?.(j,e)||''})});m.garde()}
  const dire=sorties(p,o.nom,()=>o.svg(m.e),()=>[[o.sujet[0],m.e.s],[o.coin,...(o.poids?[o.poids]:[]),...m.e.c,...fl().map(f=>f.t)],...m.e.l.map((r,i)=>[r.n,...(o.poids?[r.p]:[]),...r.v,...fl().map(f=>f.f(r,i,m.e))]),...(o.finCol?[].concat(o.finCol).map(f=>[f.t,...(o.poids?['']:[]),...m.e.c.map((_,j)=>f.f(j,m.e))]):[])]);
  $(p+'-s').oninput=()=>{m.e.s=$(p+'-s').value;m.garde()};$(p+'-pl').onclick=()=>{m.agir(()=>m.e.l.push({n:'',v:m.e.c.map(()=>''),p:'',b:false}));G.querySelector('tbody tr:last-child [data-n]').focus()};$(p+'-pc').onclick=()=>{if(m.e.c.length>13){dire('Le tableau contient déjà 14 colonnes.');return}m.agir(()=>{m.e.c.push('');m.e.l.forEach(r=>r.v.push(''))});G.querySelector('thead th:nth-last-child(2) input,thead [data-tc="'+(m.e.c.length-1)+'"]').focus()};
  G.addEventListener('focusin',ev=>{if(ev.target.matches('input,textarea'))m.retenir()});
  G.addEventListener('input',ev=>{const t=ev.target,d=t.dataset,r=m.e.l[t.closest('tr').dataset.i];if(d.tc!==undefined)m.e.c[+d.tc]=t.value;else if(d.n)r.n=t.value.replace(/\n/g,' ');else if(d.p)r.p=t.value;else if(d.v!==undefined)r.v[+d.v]=t.value;bilan()});
  const cellule=(b,s)=>{const i=+b.closest('tr').dataset.i,j=+b.dataset.j;m.agir(()=>{const r=m.e.l[i];if(o.cell.compteur)r.v[j]=String(Math.max(0,num(r.v[j])+s)||'');else{const k=['',...CY.map(c=>c[0])];r.v[j]=k[(k.indexOf(r.v[j])+s+k.length)%k.length]}});G.querySelector(`tr[data-i="${i}"] [data-j="${j}"]`).focus({preventScroll:true})};
  G.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const i=+b.closest('tr').dataset.i;if(b.dataset.j)cellule(b,1);else if(b.dataset.xl)m.agir(()=>m.e.l.splice(i,1));else if(b.dataset.xc){if(m.e.c.length>1)m.agir(()=>{const j=+b.dataset.xc;m.e.c.splice(j,1);m.e.l.forEach(r=>r.v.splice(j,1))})}else if(b.dataset.ty)m.agir(()=>{const r=m.e.l[i];r.b=!r.b;r.v=r.v.map(()=>'')})});
  G.addEventListener('keydown',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.j&&(ev.key==='-'||ev.key==='Backspace'||ev.key==='Delete')){ev.preventDefault();cellule(b,-1)}if(b.matches('.poig')&&(ev.key==='ArrowUp'||ev.key==='ArrowDown')){ev.preventDefault();const i=+b.closest('tr').dataset.i,k=i+(ev.key==='ArrowUp'?-1:1);if(k<0||k>=m.e.l.length)return;m.agir(()=>{[m.e.l[i],m.e.l[k]]=[m.e.l[k],m.e.l[i]]});G.querySelector(`tr[data-i="${k}"] .poig`).focus()}});
  if(o.cell.compteur)G.addEventListener('contextmenu',ev=>{const b=ev.target.closest('.ct');if(b){ev.preventDefault();cellule(b,-1)}});
  glisser(G,{prise:'.poig',corps:b=>b.closest('tr'),nom:b=>m.e.l[b.closest('tr').dataset.i].n||'Ligne',viser(b,x,y){const r=G.getBoundingClientRect();if(y<r.top-30||y>r.bottom+30)return null;const tr=b.closest('tr'),l=[...G.querySelectorAll('tbody tr')].filter(n=>n!==tr),q=placer(l,y,G.closest('.defile'));return{trait:q.trait,ok:()=>m.agir(()=>{const a=m.e.l[tr.dataset.i],av=l[q.i]&&m.e.l[l[q.i].dataset.i],L=m.e.l.filter(z=>z!==a);L.splice(av?L.indexOf(av):L.length,0,a);m.e.l=L})}}});
  m.demarrer();return m}


const ID='x-grille';
const elim=(j,e)=>e.l.some(r=>r.b&&r.v[j]==='ko'),totG=(j,e)=>e.l.filter(r=>!r.b).reduce((s,r)=>s+(nombre(r.v[j])||0)*(nombre(r.p)||1),0);
const MO=matrice({id:ID,cle:'cp-grille-1',nom:'Grille de décision',coin:'Critères',sujet:['Décision à prendre','Quel restaurant pour l’équipe ?'],ligne:'un critère',colonne:'une solution',poids:'Poids',typeLigne:['Souhait : 1 à 10','Impératif : ok, ko'],cell:{cycle:[['ok','n3'],['ko','n1']]},aide:'Touchez « Souhait » ou « Impératif » sous un critère pour changer son type. Un seul « ko » à un impératif élimine la solution.',
finCol:{t:'Total pondéré',f:(j,e)=>elim(j,e)?'éliminée':N(totG(j,e)),c:(j,e)=>elim(j,e)?'mal':'bon'},
bilan(e){const o=e.c.map((n,j)=>({n,t:totG(j,e),x:elim(j,e)})),b=o.filter(x=>!x.x).sort((a,c)=>c.t-a.t),h=e.l.filter(r=>!r.b).some(r=>r.v.some(v=>v!==''&&!(nombre(v)>=1&&nombre(v)<=10))),q=e.l.some(r=>r.v.some(v=>v===''));return{lecture:!b.length?'Toutes les solutions sont éliminées : cherchez-en d’autres, ou vérifiez les impératifs.':!b[0].t?'Notez chaque solution de 1 à 10 pour chaque souhait.':b[1]&&b[1].t===b[0].t?`Égalité entre « ${b[0].n} » et « ${b[1].n} ».`:`« ${b[0].n} » est la meilleure option, avec ${N(b[0].t)} points.`,avis:h?'Une note doit aller de 1 à 10.':q?'Certaines cases sont vides et comptent pour zéro.':b[1]&&b[0].t-b[1].t<=b[0].t*.05&&b[0].t>b[1].t?'L’écart avec la deuxième option est faible : vérifiez les poids.':'',html:b.length&&b[0].t?barres(o.map(x=>[x.n||'Sans nom',x.x?0:x.t,x===b[0]?'#D35400':'#2571A5',x.x?'éliminée':undefined])):''}},
svg:e=>barres(e.c.map((n,j)=>[n,elim(j,e)?0:totG(j,e),'#2571A5',elim(j,e)?'éliminée':undefined]),760).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" font-family="Arial" '),
ex:{a:{nom:'restaurant',s:'Quel restaurant pour le repas d’équipe ?',c:['La Terrasse','Le Marché','Chez Lou'],l:[['Ouvert le jeudi soir','ok','ok','ko','',true],['Plats sans viande','ok','ok','ok','',true],['Prix','5','8','9','6'],['Calme','8','5','6','4'],['Proche de l’atelier','9','6','7','3']]},b:{nom:'machine',s:'Quelle machine acheter ?',c:['Modèle A','Modèle B'],l:[['Conforme aux normes de sécurité','ok','ok','',true],['Livrée avant l’été','ok','ok','',true],['Coût d’utilisation','6','8','5'],['Facilité de réglage','9','6','4'],['Service après-vente','7','7','3']]}}})

})();
(()=>{const Q=[
['Une solution a la meilleure note, mais un « ko » à un impératif. Que faire ?',['La choisir quand même','L’éliminer','Baisser le poids du critère'],1,'Un impératif n’est pas négociable. S’il l’est, c’est un souhait.'],
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

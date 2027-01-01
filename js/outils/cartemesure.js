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

// Calcul immédiat. o : {id,cle,nom,champs:[{k,t,u,aide,type}],calc(v,e)->{erreur}|{lecture,avis,chiffres:[[t,v,classe]],dessin(w),html,rangs},ex:{a:{nom,v:{}}}}
function calcul(o){
  const p=o.id,C=o.champs;const propre=s=>{if(!s||!s.v)return null;return{v:Object.fromEntries(C.map(c=>[c.k,txt(s.v[c.k]??'',c.type==='zone'?20000:60)]))}};
  const el=$(p);el.classList.add('mo');el.innerHTML=`${o.intro?`<p class="petit">${o.intro}</p>`:''}<div class="pl mo-p"><div class="mo-ch">${C.map(c=>`<div class="champ"><label for="${p}-v-${c.k}">${c.t}</label>${champ({...c,max:c.type==='zone'?20000:60,type:c.type||'nombre'},'',`${p}-v-${c.k}`,`data-k="${c.k}"`)}${c.aide?`<p class="petit">${c.aide}</p>`:''}</div>`).join('')}</div><div><p class="lect" id="${p}-l" aria-live="polite"></p><p class="avis" id="${p}-a"></p><div class="graphe" id="${p}-d"></div><dl class="chiffres" id="${p}-c"></dl><div id="${p}-b" class="mo-r"></div></div></div>${BARRE(p,o.ex)}${BOUTONS(p,!!o.image)}`;
  const m=memoire(p,o.cle,propre,()=>({v:{}}),o.ex,tout);let R={},W=0;
  const lireV=()=>Object.fromEntries(C.map(c=>[c.k,!c.type||c.type==='nombre'?nombre(m.e.v[c.k]):m.e.v[c.k]]));
  function bilan(){R=o.calc(lireV(),m.e.v)||{};$(p+'-l').textContent=R.erreur||R.lecture||'';$(p+'-a').textContent=R.avis||'';$(p+'-c').innerHTML=(R.chiffres||[]).map(([t,v,c])=>`<div><dt>${t}</dt><dd class="${c||''}">${v}</dd></div>`).join('');$(p+'-c').hidden=!R.chiffres;$(p+'-b').innerHTML=R.html||'';$(p+'-d').innerHTML=R.dessin&&W?R.dessin(W):'';for(const b of['image','csv','copie'])$(p+'-'+b).disabled=!!R.erreur;$(p+'-annule').disabled=!m.pile.length;m.garde()}
  function tout(neuf){for(const c of C){$(p+'-v-'+c.k).value=m.e.v[c.k]}bilan();if(neuf===true)$(p+'-v-'+C[0].k).focus()}
  const TXT=s=>String(s).replace(/<[^>]+>/g,'').replace(/&nbsp;/g,'\u00a0');
  sorties(p,o.nom,()=>debut(760,(R.hauteur||300),FICHIER,o.nom).replace('>','><style>text{font-size:14px;fill:#566472}.fort{font-weight:600;fill:#1B2733}.g-gr{stroke:#D5DFE7}.g-ax{stroke:#8FA9BD}.g-lim{stroke:#BF4A00;stroke-width:1.6;stroke-dasharray:7 4}.g-moy{stroke:#123A58;stroke-width:1.5}.g-c{fill:none;stroke:#123A58;stroke-width:2.4}</style>')+R.dessin(760)+'</svg>',()=>[...C.filter(c=>c.type!=='zone').map(c=>[TXT(c.t),m.e.v[c.k]]),[],...(R.chiffres||[]).map(([t,v])=>[TXT(t),TXT(v)]),...(R.rangs||[])]);
  el.addEventListener('focusin',ev=>{if(ev.target.dataset.k)m.retenir()});el.addEventListener('input',ev=>{const k=ev.target.dataset.k;if(k){m.e.v[k]=ev.target.value;bilan()}});el.addEventListener('click',ev=>{if(ev.target.closest('[data-re]')){bilan();el.querySelector('[data-re]')?.focus({preventScroll:true})}});
  m.demarrer();suivre($(p+'-d'),w=>{if(w!==W){W=w;$(p+'-d').innerHTML=R.dessin?R.dessin(W):''}});return m}
// Diagramme en bâtons pour une loi de probabilité : P(k), bâtons choisis en orange
const batons=(w,P,k0,choisi,marque)=>{const H=250,g=44,mx=Math.max(...P,1e-9),n=P.length,l=(w-g-8)/n,y=v=>H-34-(H-54)*v/mx;let s='';for(const t of grad(0,mx,4))s+=L(g,y(t),w,y(t),'g-gr')+T(g-7,y(t)+5,N(t,mx<.05?3:2),'','end');P.forEach((v,i)=>{s+=`<rect x="${(g+i*l+l*.1).toFixed(1)}" y="${y(v).toFixed(1)}" width="${Math.max(1,l*.8).toFixed(1)}" height="${Math.max(0,H-34-y(v)).toFixed(1)}" fill="${choisi(i+k0)?'#D35400':'#2571A5'}"><title>${i+k0} : ${N(v,4)}</title></rect>`});const e=Math.max(1,Math.ceil(n/(w<480?7:14)));P.forEach((v,i)=>{if((i+k0)%e===0)s+=T(g+i*l+l/2,H-14,i+k0)});return SVG(w,H,'Probabilité de chaque valeur',s)};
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
const tracer=(W,y0,h,t,a,c,lo,hi,d,S)=>{const mn=Math.min(...a,...[].concat(lo)),mx=Math.max(...a,...[].concat(hi)),E=(mx-mn)||1,Y=v=>y0+h-10-(h-44)*(v-mn)/E,g=62,X=i=>g+(W-g-12)*(a.length<2?.5:i/(a.length-1)),AR=(v,i)=>Array.isArray(v)?v[i]:v;let s=T(0,y0+14,t,'fort','start');const esc2=v=>a.map((_,i)=>`${i?'H'+((X(i-1)+X(i))/2).toFixed(1)+'V':'M'+X(0)+' '}${Y(AR(v,i)).toFixed(1)}`).join('')+`H${X(a.length-1)}`;s+=`<path d="${esc2(hi)}" class="g-lim" fill="none"/><path d="${esc2(lo)}" class="g-lim" fill="none"/>`+L(g,Y(c),W-12,Y(c),'g-moy')+[[AR(hi,a.length-1)],[c],[AR(lo,a.length-1)]].map(([v])=>T(g-8,Y(v)+5,N(v,d),'','end')).join('')+`<path d="M${a.map((v,i)=>X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('L')}" class="g-c"/>`+a.map((v,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="5" fill="${S.has(i)?'#D35400':'#1D5F8E'}"><title>Échantillon ${i+1} : ${N(v,d)}</title></circle>`).join('');return s};
const gen=(n,k,f,z=7)=>{const r=()=>{z=(z*16807)%2147483647;return z/2147483647};return Array.from({length:k},(_,i)=>Array.from({length:n},()=>N(f(i)+.03*(r()+r()+r()+r()-2)*1.7,2)).join(' ; ')).join('\n')};
const MO=calcul({id:ID,cle:'cp-cartemesure-1',nom:'Carte de contrôle',image:true,champs:[{k:'x',t:'Mesures : un échantillon par ligne',type:'zone',aide:'Séparez les pièces par un point-virgule ou une tabulation. De 2 à 10 pièces par échantillon. Une seule valeur par ligne donne une carte individuelle.'}],
calc(v){const R=String(v.x).split('\n').map(l=>l.trim()).filter(Boolean).map(l=>l.split(/[;\t]|\s+/).map(x=>x.trim()).filter(Boolean).map(nombre)),n=R[0]?.length||0;if(R.length<2)return{erreur:'Entrez au moins deux échantillons.'};if(R.some(l=>l.some(x=>!isFinite(x))))return{erreur:`Ligne ${R.findIndex(l=>l.some(x=>!isFinite(x)))+1} : une valeur n’est pas un nombre.`};if(R.some(l=>l.length!==n))return{erreur:`Ligne ${R.findIndex(l=>l.length!==n)+1} : chaque échantillon doit contenir ${pl(n,'pièce')}.`};if(n>10)return{erreur:'Dix pièces au plus par échantillon pour une carte moyenne et étendue.'};
const I=n===1,X=I?R.map(l=>l[0]):R.map(moy),E=I?X.slice(1).map((x,i)=>Math.abs(x-X[i])):R.map(l=>Math.max(...l)-Math.min(...l)),m=moy(X),r=moy(E),k=I?2:n,s=r/K.d2[k],l=I?2.66*r:K.A2[n]*r,d=Math.min(5,Math.max(...R.flat().map(x=>(String(x).split('.')[1]||'').length))+1),a=signaux(X,m,m-l,m+l),b=signaux(E,r,K.D3[k]*r,K.D4[k]*r),F=x=>N(x,d),nx=I?'valeurs':'moyennes',ne=I?'étendues mobiles':'étendues',M=[...a.m.map(x=>x+' (carte des '+nx+')'),...b.m.map(x=>x+' (carte des '+ne+')')];return{lecture:M.length?'Une cause spéciale est probable. Cherchez ce qui a changé.':'Aucun signal : les variations observées sont celles des causes communes.',avis:M.length?M.join('. ')+'.':R.length<20?`${R.length} échantillons : il en faut au moins 20 pour une carte d’étude fiable.`:'',chiffres:[[I?'Moyenne':'Moyenne des moyennes',F(m)],['Limites des '+nx,F(m-l)+' à '+F(m+l)],['Étendue moyenne',F(r)],['Limite haute des '+ne,F(K.D4[k]*r)],['Écart-type estimé',N(s,d+1)]],hauteur:490,dessin:W=>SVG(W,490,'Cartes de contrôle',tracer(W,0,235,I?'Valeurs individuelles':'Moyennes',X,m,m-l,m+l,d,a.s)+tracer(W,255,235,I?'Étendues mobiles':'Étendues',E,r,K.D3[k]*r,K.D4[k]*r,d,b.s)),rangs:[[],['Échantillon',I?'Valeur':'Moyenne','Étendue'],...X.map((x,i)=>[i+1,F(x),I?(i?F(E[i-1]):''):F(E[i])])],html:`<p class="petit" style="margin-top:12px">Signaux recherchés : un point hors des limites, neuf points de suite du même côté, six points de suite en hausse ou en baisse. Les limites de contrôle ne sont pas des tolérances.</p>`}},
ex:{a:{nom:'processus stable',v:{x:gen(5,20,()=>19.98)}},b:{nom:'dérive de l’outil',v:{x:gen(5,20,i=>19.97+(i>11?(i-11)*.013:0))}},c:{nom:'valeurs individuelles',v:{x:gen(1,22,()=>19.98,23)}}}})

})();
(()=>{const Q=[
['Une moyenne sort des limites, mais toutes les pièces sont dans la tolérance. Que faire ?',['Rien, les pièces sont bonnes','Chercher la cause','Élargir les limites de contrôle'],1,'La carte surveille la stabilité du processus. Le signal arrive avant les pièces mauvaises.'],
['Combien d’échantillons faut-il pour une carte d’étude initiale ?',['5','Au moins 20','100'],1,'En dessous, les limites calculées sont trop incertaines.'],
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

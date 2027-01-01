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

const K1={2:.8862,3:.5908},K2={2:.7071,3:.5231},K3={2:.7071,3:.5231,4:.4467,5:.4030,6:.3742,7:.3534,8:.3375,9:.3249,10:.3146},CO=['#1D5F8E','#E27A32','#6BA6CE'],OP=['A','B','C'];let n=10,k=3,e=3,X=[],W=0,Z=null;
for(let i=2;i<=10;i++)$('rr-n').add(new Option(i,i,i===10,i===10));const cle=(o,t,p)=>((o*3+t)*10+p);
function table(){let s='<thead><tr><th rowspan="2">Pièce</th>';for(let o=0;o<k;o++)s+=`<th colspan="${e}" class="sep">Opérateur ${OP[o]}</th>`;s+='</tr><tr>';for(let o=0;o<k;o++)for(let t=0;t<e;t++)s+=`<th class="${t?'':'sep'}">Essai ${t+1}</th>`;s+='</tr></thead><tbody>';for(let p=0;p<n;p++){s+=`<tr><td>${p+1}</td>`;for(let o=0;o<k;o++)for(let t=0;t<e;t++)s+=`<td class="${t?'':'sep'}"><input inputmode="decimal" data-l="${p}" data-c="${o*e+t}" aria-label="Pièce ${p+1}, opérateur ${OP[o]}, essai ${t+1}" value="${esc(X[cle(o,t,p)]??'')}"></td>`;s+='</tr>'}$('rr-t').innerHTML=s+'</tbody>';$('rr-t').style.minWidth=70+k*e*82+'px'}
const poser=(l,c,v)=>{const o=Math.floor(c/e);if(l<n&&o<k){X[cle(o,c%e,l)]=v;return true}};
function calcul(){Z=null;const M=[];let vide=0,faux=0;for(let o=0;o<k;o++){M[o]=[];for(let p=0;p<n;p++){M[o][p]=[];for(let t=0;t<e;t++){const b=X[cle(o,t,p)]??'',v=nombre(b);if(String(b).trim()==='')vide++;else if(!isFinite(v))faux++;M[o][p][t]=v}}}
 $('rr-t').querySelectorAll('input').forEach(i=>i.toggleAttribute('aria-invalid',i.value.trim()!==''&&!isFinite(nombre(i.value))));$('rr-t').querySelectorAll('[aria-invalid]').forEach(i=>i.setAttribute('aria-invalid','true'));
 const a=nombre($('rr-a').value),b=nombre($('rr-b').value),tol=a<b?b-a:null;$('rr-err').textContent=faux?`${faux} ${faux>1?'mesures ne sont pas des nombres':'mesure n’est pas un nombre'}.`:a>=b?'La cote maxi doit dépasser la cote mini.':'';
 if(!vide&&!faux){const R=[],mo=M.map(l=>moy(l.map(moy)));M.forEach(l=>l.forEach(c=>R.push(Math.max(...c)-Math.min(...c))));const EV=moy(R)*K1[e],dx=Math.max(...mo)-Math.min(...mo),AV=Math.sqrt(Math.max(0,(dx*K2[k])**2-EV**2/(n*e))),RR=Math.hypot(EV,AV),mp=[];for(let p=0;p<n;p++)mp.push(moy(M.map(l=>moy(l[p]))));const PV=(Math.max(...mp)-Math.min(...mp))*K3[n],TV=Math.hypot(RR,PV);if(TV>0)Z={M:M.map(l=>l.map(moy)),EV,AV,RR,PV,TV,pr:RR/TV*100,ndc:RR?Math.floor(1.41*PV/RR):null,tol,pt:tol?600*RR/tol:null}}
 affiche(vide)}
function affiche(vide){const c=$('rr-c');c.hidden=!Z;if(!Z){$('rr-l').textContent=vide?`Il manque ${vide} ${vide>1?'mesures':'mesure'} pour calculer.`:'Corrigez les mesures pour calculer.';for(const i of['rr-j','rr-g','rr-s','rr-v','rr-lg'])$(i).innerHTML='';$('rr-image').disabled=$('rr-csv').disabled=$('rr-copie').disabled=true;return}
 $('rr-image').disabled=$('rr-csv').disabled=$('rr-copie').disabled=false;const p=v=>v/Z.TV*100,r=Z.pr;c.style.left=`calc(${Math.min(100,r)}% - 1px)`;c.dataset.v=N(r,1)+' %';c.classList.toggle('fin',r>90);c.classList.toggle('deb',r<8);
 const n5=Z.ndc===null||Z.ndc>=5;$('rr-l').textContent=r<10?`Bon moyen de mesure : le R&R vaut ${N(r,1)} % de la variation totale.`:r<=30?`Moyen de mesure acceptable sous conditions : R&R de ${N(r,1)} %.`:`Moyen de mesure insuffisant : R&R de ${N(r,1)} %.`;
 $('rr-j').innerHTML=[['Répétabilité (instrument)',Z.EV],['Reproductibilité (opérateurs)',Z.AV],['R&R (les deux)',Z.RR,1],['Différences entre les pièces',Z.PV]].map(([t,v,f])=>`<div${f?' class="fort-l"':''}><dt>${esc(t)}</dt><dd><i style="width:${p(v).toFixed(1)}%"></i></dd><dd>${N(p(v),1)} %</dd></div>`).join('');
 const d=Math.max(2,2-Math.floor(Math.log10(Z.TV)));$('rr-s').innerHTML=[['Répétabilité EV',N(Z.EV,d)],['Reproductibilité AV',N(Z.AV,d)],['R&R',N(Z.RR,d)],['Pièces PV',N(Z.PV,d)],['Catégories distinctes (ndc)',Z.ndc===null?'∞':Z.ndc,n5?'':'mal'],...(Z.pt?[['R&R sur la tolérance',N(Z.pt,1)+' %',Z.pt>30?'mal':'']]:[])].map(([a,b,m])=>`<div><dt>${esc(a)}</dt><dd class="${m||''}">${b}</dd></div>`).join('');
 const cause=Z.EV>=Z.AV?'La variation vient surtout de l’instrument. Vérifiez son état, sa résolution et la tenue de la pièce.':'La variation vient surtout des opérateurs. Comparez leurs gestes, puis écrivez une méthode commune.';$('rr-v').className='verdict'+(r>30||!n5?' mal':'');$('rr-v').innerHTML=`<p><strong>${r<10&&n5?'Vous pouvez utiliser ce moyen de mesure.':r<=30&&n5?'À discuter selon l’importance de la cote et le coût du moyen.':r<=30?'Le moyen distingue mal les pièces.':'N’utilisez pas ce moyen pour décider.'}</strong><br>${r<10&&n5?'Il voit bien les différences entre les pièces.':cause}${n5?'':` Il sépare les pièces en ${Z.ndc} ${Z.ndc>1?'groupes':'groupe'} seulement, au lieu de 5 au minimum.`}</p>`;
 $('rr-lg').innerHTML=Z.M.map((_,o)=>`<li><i class="ro" style="background:${CO[o]}"></i>Opérateur ${OP[o]}</li>`).join('');graphe()}
function dessin(w,h,police){const g=58,b=h-34,v=Z.M.flat(),mi=Math.min(...v),ma=Math.max(...v),q=(ma-mi||1)*.08,A=mi-q,B=ma+q,x=i=>g+(i+.5)*(w-g-6)/n,y=t=>b-(t-A)/(B-A)*(b-14),ps=pas(A,B,5),d=Math.max(0,-Math.floor(Math.log10(ps)+1e-9)),at=police?`font-family='${police}' font-size="14" fill="#566472"`:'',tx=(X,Y,s,a)=>`<text x="${X}" y="${Y}" text-anchor="${a}" ${at}>${s}</text>`;let s='';for(const t of grad(A,B,5))s+=`<line class="g-gr" stroke="#CBD8E3" x1="${g}" x2="${w}" y1="${y(t)}" y2="${y(t)}"/>`+tx(g-8,y(t)+5,N(t,d),'end');for(let i=0;i<n;i++)s+=tx(x(i),b+22,i+1,'middle');
 Z.M.forEach((l,o)=>{s+=`<path fill="none" stroke="${CO[o]}" stroke-width="2.4" stroke-linejoin="round" d="M${l.map((t,i)=>x(i).toFixed(1)+' '+y(t).toFixed(1)).join('L')}"/>`+l.map((t,i)=>`<circle cx="${x(i)}" cy="${y(t)}" r="4.5" fill="${CO[o]}" stroke="#fff" stroke-width="1.5"><title>Opérateur ${OP[o]}, pièce ${i+1} : ${N(t,d+2)}</title></circle>`).join('')});return s}
function graphe(){if(W&&Z)$('rr-g').innerHTML=SVG(W,300,'Moyenne de chaque opérateur pour chaque pièce',dessin(W,300))}
$('rr-t').oninput=ev=>{const i=ev.target;poser(+i.dataset.l,+i.dataset.c,i.value);calcul()};
$('rr-t').addEventListener('paste',ev=>{const t=ev.clipboardData.getData('text');if(!/[\t\n]/.test(t.trim()))return;ev.preventDefault();const l0=+ev.target.dataset.l,c0=+ev.target.dataset.c;t.replace(/\r/g,'').replace(/\n+$/,'').split('\n').forEach((l,i)=>l.split('\t').forEach((v,j)=>poser(l0+i,c0+j,v.trim())));table();calcul()});
$('rr-t').addEventListener('keydown',ev=>{const i=ev.target,d={Enter:1,ArrowDown:1,ArrowUp:-1}[ev.key];if(!d||!i.dataset)return;const s=$('rr-t').querySelector(`[data-l="${+i.dataset.l+d}"][data-c="${i.dataset.c}"]`);if(s){ev.preventDefault();s.focus();s.select()}});
const change=()=>{n=+$('rr-n').value;k=+$('rr-k').value;e=+$('rr-e').value;table();calcul()};for(const i of['rr-n','rr-k','rr-e'])$(i).onchange=change;$('rr-a').oninput=$('rr-b').oninput=calcul;
const EX={bon:[.004,[0,.002,-.002]],ev:[.045,[0,.004,-.003]],av:[.006,[0,.055,-.05]]};function exemple(t){const[s,b]=EX[t],P=[20.02,19.86,20.14,19.95,20.08,19.79,20.19,20.0,19.9,20.11];X=[];for(let o=0;o<3;o++)for(let q=0;q<3;q++)for(let p=0;p<10;p++)X[cle(o,q,p)]=(P[p]+b[o]+normale()*s).toFixed(3).replace('.',',');$('rr-a').value='19,7';$('rr-b').value='20,3';table();calcul()}
document.querySelectorAll('[data-rr]').forEach(b=>b.onclick=()=>exemple(b.dataset.rr));$('rr-0').onclick=()=>{X=[];$('rr-a').value=$('rr-b').value='';table();calcul()};
sorties('rr','etude-r-et-r',()=>`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="470" viewBox="0 0 900 470" font-family='${FICHIER}'><text x="0" y="22" font-size="20" font-weight="600" fill="#1B2733">${esc($('rr-l').textContent)}</text><text x="0" y="48" font-size="15" fill="#566472">Répétabilité ${N(Z.EV/Z.TV*100,1)} % · Reproductibilité ${N(Z.AV/Z.TV*100,1)} % · Pièces ${N(Z.PV/Z.TV*100,1)} % · ndc ${Z.ndc??'∞'}</text><g transform="translate(0 74)">${dessin(900,390,FICHIER)}</g></svg>`,()=>{const h=['Pièce'];for(let o=0;o<k;o++)for(let t=0;t<e;t++)h.push(`Op. ${OP[o]} essai ${t+1}`);const r=[h];for(let p=0;p<n;p++){const l=[p+1];for(let o=0;o<k;o++)for(let t=0;t<e;t++)l.push(X[cle(o,t,p)]);r.push(l)}return[...r,[],['EV',N(Z.EV,5)],['AV',N(Z.AV,5)],['R&R',N(Z.RR,5)],['PV',N(Z.PV,5)],['% R&R',N(Z.pr,1)],['ndc',Z.ndc??''],...(Z.pt?[['% tolérance',N(Z.pt,1)]]:[])]});
exemple('bon');suivre($('rr-g'),w=>{W=w;graphe()});

VIF.plein('rr');
})();
(()=>{const Q=[
['Le même opérateur mesure trois fois la même pièce et trouve trois valeurs différentes. Que voit-on ?',['La répétabilité','La reproductibilité','L’étalonnage'],0,'Même personne, même pièce, même instrument : l’écart vient de la répétabilité.'],
['Le R&R vaut 25 % de la variation totale. Que conclure ?',['Le moyen est bon','Le moyen est acceptable sous conditions','Le moyen est à rejeter'],1,'Entre 10 et 30 %, la décision dépend de l’importance de la cote et du coût d’un meilleur moyen.'],
['La reproductibilité est très supérieure à la répétabilité. Par quoi commencer ?',['Changer d’instrument','Écrire une méthode commune et former les opérateurs','Mesurer plus de pièces'],1,'Chaque opérateur est régulier, mais les opérateurs diffèrent entre eux. La méthode est la première piste.'],
['Toutes les mesures sont décalées de 0,05 mm. Le R&R le montre-t-il ?',['Oui','Non'],1,'Le R&R étudie la dispersion, pas la justesse. Un étalonnage révèle ce décalage.']
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

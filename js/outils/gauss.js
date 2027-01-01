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

// Courbe de Gauss réglable, avec mesure de pièces. Aucune bibliothèque.
(function(){'use strict';const $=i=>document.getElementById(i);if(!$('gg'))return;
const f=(v,n)=>v.toFixed(n).replace('.',','),A=44,Z=56,B=.5,calme=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;let z=[],m=50,e=1,l=48,u=52,chute=[],reste=0,raf=0,av=0;
const tir=()=>{let a=0;while(!a)a=Math.random();return Math.sqrt(-2*Math.log(a))*Math.cos(2*Math.PI*Math.random())};
const erf=x=>{const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+.3275911*x);return s*(1-((((1.061405429*t-1.453152027)*t+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x))},cdf=x=>.5*(1+erf((x-m)/(e*Math.SQRT2)));
function dessin(){const el=$('gg'),W=el.clientWidth,H=el.clientHeight;if(!W)return;const h=34,b=H-138,x=v=>(v-A)/(Z-A)*W,g=v=>Math.exp(-.5*((v-m)/e)**2)/(e*Math.sqrt(2*Math.PI)),top=.4/.75*1.12,y=d=>b-Math.min(1,d/top)*(b-h),
 tr=(p,q)=>{const d=[];for(let i=0;i<=120;i++){const t=p+(q-p)*i/120;d.push(x(t).toFixed(1)+' '+y(g(t)).toFixed(1))}return d.join('L')},zone=(k,c)=>`<path fill="${c}" d="M${x(m-k*e)} ${b}L${tr(m-k*e,m+k*e)}L${x(m+k*e)} ${b}Z"/>`,T=(X,Y,t,c='')=>`<text x="${X}" y="${Y}" text-anchor="middle" class="${c}">${t}</text>`;
 let s=zone(3,'#E3EEF6')+zone(2,'#C6DCEB')+zone(1,'#9CC3DE');const c=Array((Z-A)/B).fill(0);let dedans=0;z.forEach(q=>{const v=m+q*e,i=Math.floor((v-A)/B);if(i>=0&&i<c.length)c[i]++;if(v>=l&&v<=u)dedans++});const N=Math.max(z.length,40);
 c.forEach((n,i)=>{if(!n)return;const a=A+i*B,Y=y(n/(N*B)),hors=a+B/2<l||a+B/2>u;s+=`<rect class="g-b2${hors?' hors':''}" x="${x(a)+1}" y="${Y}" width="${x(a+B)-x(a)-2}" height="${b-Y}" rx="2"/>`});
 s+=`<path class="g-c" d="M${tr(A,Z)}"/><line class="g-ax" x1="0" x2="${W}" y1="${b}" y2="${b}"/>`;for(let v=A+(W<520?2:1);v<Z;v+=W<520?2:1)s+=T(x(v),b+20,v);
 for(const[v,n]of[[l,'Mini'],[u,'Maxi']])if(v>A&&v<Z)s+=`<line class="g-lim" x1="${x(v)}" x2="${x(v)}" y1="${h-8}" y2="${b}"/>`+T(x(v),16,n,'fort');s+=`<line class="g-moy" x1="${x(m)}" x2="${x(m)}" y1="${h-8}" y2="${b}"/>`;
 [[1,'68,27 %'],[2,'95,45 %'],[3,'99,73 %']].forEach(([k,p],i)=>{const Y=b+46+i*32,a=x(m-k*e),q=x(m+k*e);s+=`<path class="g-cote" d="M${a} ${Y-9}v18M${q} ${Y-9}v18M${a+2} ${Y}H${q-2}M${a+9} ${Y-4}L${a+2} ${Y}l7 4M${q-9} ${Y-4}L${q-2} ${Y}l-7 4"/><rect x="${x(m)-34}" y="${Y-11}" width="68" height="22" fill="#fff"/>`+T(x(m),Y+5,p,'pct')});
 chute.forEach(o=>{const X=x(m+o.z*e);s+=`<circle class="bille" cx="${X}" cy="${h-20+(b-h+14)*o.t*o.t}" r="5"/>`});
 el.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe de Gauss, zones à un, deux et trois écarts-types et pièces mesurées">${s}</svg>`;
 const att=(cdf(u)-cdf(l))*100;$('g-att').textContent=f(att,2)+' %';$('g-mes').textContent=z.length?f(dedans/z.length*100,1)+' %':'–';$('g-n').textContent=z.length.toLocaleString('fr-FR');$('g-om').textContent=f(m,1)+' mm';$('g-oe').textContent=f(e,2)+' mm';
 $('g-0').disabled=!z.length&&!chute.length;$('g-200').disabled=$('g-1').disabled=reste>0||z.length>=5000}
const phrase=()=>{$('g-lect').textContent=`${f((cdf(u)-cdf(l))*100,2)} % des pièces attendues entre ${f(l,1)} et ${f(u,1)} mm.`};
function image(ts){raf=0;const dt=Math.min(50,ts-(av||ts));av=ts;if(reste>0){const n=Math.min(reste,reste>1||chute.length?2:1);for(let i=0;i<n;i++)chute.push({z:tir(),t:-i*.05});reste-=n}chute.forEach(o=>o.t+=dt/420);chute=chute.filter(o=>{if(o.t<1)return true;z.push(o.z);return false});dessin();if(chute.length||reste>0)raf=requestAnimationFrame(image)}
function mesurer(n){if(calme){for(let i=0;i<n;i++)z.push(tir());dessin();return}reste+=n;if(!raf){av=0;raf=requestAnimationFrame(image)}}
function lire(){m=+$('g-m').value;e=+$('g-e').value;const a=parseFloat($('g-l').value),b=parseFloat($('g-u').value),bon=isFinite(a)&&isFinite(b)&&a<b;$('g-err').textContent=bon?'':'La cote maxi doit dépasser la cote mini.';$('g-l').setAttribute('aria-invalid',!bon);$('g-u').setAttribute('aria-invalid',!bon);if(bon){l=a;u=b}phrase();dessin()}
for(const i of['g-m','g-e','g-l','g-u'])$(i).addEventListener('input',lire);$('g-200').onclick=()=>mesurer(200);$('g-1').onclick=()=>mesurer(1);$('g-0').onclick=()=>{z=[];chute=[];reste=0;dessin()};new ResizeObserver(dessin).observe($('gg'));for(let i=0;i<60;i++)z.push(tir());window.gauss={mesurer,etat:()=>({z,l,u,m,e})};lire()})();

VIF.plein('gauss');
})();
(()=>{const Q=[
['Quelle part des valeurs se trouve entre moyenne − 1 écart-type et moyenne + 1 écart-type ?',['50 %','68 %','95 %'],1,'Pour une loi normale, 68,27 % des valeurs sont à moins d’un écart-type de la moyenne.'],
['L’écart-type double et la moyenne ne change pas. Que devient la courbe ?',['Elle se déplace vers la droite','Elle devient plus large et plus basse','Elle devient plus étroite et plus haute'],1,'L’écart-type règle la largeur. L’aire sous la courbe reste égale à 100 %, donc la courbe baisse quand elle s’élargit.'],
['Des axes ont une moyenne de 20,00 mm et un écart-type de 0,02 mm. Entre quelles cotes se trouvent environ 95 % des axes ?',['19,98 et 20,02 mm','19,96 et 20,04 mm','19,94 et 20,06 mm'],1,'95 % correspondent à deux écarts-types de chaque côté : 20,00 ± 0,04 mm.'],
['La moyenne se décale vers la cote maxi. Les cotes et l’écart-type ne changent pas. Que se passe-t-il ?',['La part de pièces hors tolérance augmente','Rien ne change','La courbe s’élargit'],0,'La courbe garde sa forme, mais une plus grande partie dépasse la cote maxi.']
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

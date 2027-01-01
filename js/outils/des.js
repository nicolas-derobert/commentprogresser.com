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


/*DEBUT*/const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
function suivre(el,f){let v=0;new ResizeObserver(()=>{const w=Math.round(el.clientWidth);if(w>0&&w!==v){v=w;f(w)}}).observe(el)}/*FIN*/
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

let n=3,C=[],der=[1,4,6],W=0,jeu=0;const P=[,[[2,2]],[[1,1],[3,3]],[[1,1],[2,2],[3,3]],[[1,1],[1,3],[3,1],[3,3]],[[1,1],[1,3],[2,2],[3,1],[3,3]],[[1,1],[1,2],[1,3],[3,1],[3,2],[3,3]]];
const de=(v,r)=>`<svg class="de${r?' roule':''}" viewBox="0 0 76 76" aria-hidden="true"><defs><linearGradient id="de-f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#D5E0E9"/></linearGradient></defs><rect x="2" y="2" width="72" height="72" rx="15" fill="#A9BCCB"/><rect x="2" y="2" width="70" height="70" rx="15" fill="url(#de-f)"/>${P[v].map(([a,b])=>`<circle cx="${a*18.5}" cy="${b*18.5}" r="6.6" fill="#123A58"/><circle cx="${a*18.5-1.6}" cy="${b*18.5-1.8}" r="1.7" fill="#5C86A5"/>`).join('')}</svg>`;
const exact=()=>{let o=[1];for(let i=0;i<n;i++){const q=Array(o.length+5).fill(0);o.forEach((v,k)=>{for(let f=0;f<6;f++)q[k+f]+=v/6});o=q}return o};
const tirer=()=>Array.from({length:n},()=>1+Math.floor(Math.random()*6)),som=a=>a.reduce((x,y)=>x+y,0);
function tapis(r){$('de-t').innerHTML=der.map(v=>de(v,r)).join('')+(n>1?`<span class="somme">= ${som(der)}</span>`:'')}
function graphe(){if(!W)return;const H=W<520?300:360,g=46,h=20,b=H-42,t=exact(),N0=som(C),K=t.length,l=(W-g-6)/K,mx=Math.max(...t,...C.map(c=>N0?c/N0:0))*1.12,y=v=>b-v/mx*(b-h),X=k=>g+(k+.5)*l;let s='';
 for(const v of grad(0,mx,4))s+=L(g,y(v),W,y(v),'g-gr')+T(g-8,y(v)+5,N(v*100)+' %','','end');
 s+='<defs><linearGradient id="de-b" x1="0" x2="1"><stop offset="0" stop-color="#1D5F8E"/><stop offset=".4" stop-color="#4C93C2"/><stop offset="1" stop-color="#1D5F8E"/></linearGradient></defs>';
 C.forEach((c,k)=>{const f=N0?c/N0:0;s+=`<rect x="${X(k)-l*.4}" y="${y(f)}" width="${l*.8}" height="${b-y(f)}" rx="2" fill="url(#de-b)"><title>Somme ${k+n} : ${N(c)} lancers, ${N(f*100,1)} % (attendu ${N(t[k]*100,1)} %)</title></rect>`;if(l>=20||!(k%2))s+=T(X(k),b+20,k+n)});
 s+=L(g,b,W,b,'g-ax');if(n>1){const m=(K-1)/2,e=Math.sqrt(n*35/12),d=[];for(let i=0;i<=120;i++){const k=-.5+i/120*K;d.push(X(k).toFixed(1)+' '+y(Math.exp(-.5*((k-m)/e)**2)/(e*Math.sqrt(2*Math.PI))).toFixed(1))}s+=`<path class="g-c" d="M${d.join('L')}"/>`}
 t.forEach((v,k)=>s+=`<circle cx="${X(k)}" cy="${y(v)}" r="4.5" fill="#E27A32" stroke="#fff" stroke-width="1.5"/>`);s+=T(g+(W-g)/2,H-3,n>1?'Somme des dés':'Face du dé');$('de-g').innerHTML=SVG(W,H,'Fréquence de chaque somme, comparée à la probabilité exacte',s);$('de-lc').hidden=n<2}
function tout(r){tapis(r);graphe();const q=som(C);let m=0,v=0;C.forEach((c,k)=>m+=c*(k+n));m/=q||1;C.forEach((c,k)=>v+=c*(k+n-m)**2);$('de-on').textContent=n;$('de-c').textContent=N(q);$('de-m').textContent=q?N(m,2):'–';$('de-mt').textContent=N(n*3.5,2);$('de-e').textContent=q>1?N(Math.sqrt(v/(q-1)),2):'–';$('de-et').textContent=N(Math.sqrt(n*35/12),2);$('de-0').disabled=!q;
 $('de-l').textContent=n===1?'Avec un seul dé, chaque face sort environ une fois sur six.':n===2?'Avec deux dés, le 7 sort le plus souvent : six combinaisons sur 36.':`Avec ${n} dés, les sommes se regroupent autour de ${N(n*3.5,1)} et suivent presque la courbe de Gauss.`}
function lancer(k){if(k===10&&!calme){let i=0;const j=++jeu,f=()=>{if(j!==jeu)return;der=tirer();C[som(der)-n]++;tout(true);if(++i<10)setTimeout(f,230)};return f()}jeu++;for(let i=0;i<k;i++){der=tirer();C[som(der)-n]++}tout(k<11)}
const zero=()=>{jeu++;C=Array(5*n+1).fill(0);tout()};$('de-n').oninput=()=>{n=+$('de-n').value;der=tirer();zero()};for(const k of[1,10,100,1000])$('de-'+k).onclick=()=>lancer(k);$('de-0').onclick=zero;zero();for(let i=0;i<200;i++)C[som(tirer())-n]++;tout();suivre($('de-g'),w=>{W=w;graphe()});

VIF.plein('des');
})();
(()=>{const Q=[
['On lance deux dés. Quelle somme a le plus de chances de sortir ?',['6','7','12'],1,'Six combinaisons sur 36 donnent 7. C’est la somme qui a le plus de combinaisons.'],
['Quelle est la probabilité d’obtenir 6 avec un seul dé ?',['1 sur 6','1 sur 12','1 sur 36'],0,'Les six faces ont la même chance : 1/6, soit environ 16,7 %.'],
['On augmente le nombre de dés. Que devient la forme des sommes ?',['Elle devient plate','Elle ressemble de plus en plus à la courbe de Gauss','Elle se décale vers les petites valeurs'],1,'C’est l’idée du théorème central limite : une somme de nombreux hasards indépendants suit presque une loi normale.'],
['Vous lancez un dé 10 fois et le 3 sort 4 fois. Que conclure ?',['Le dé est truqué','Rien : 10 lancers ne suffisent pas','Le 3 sortira moins souvent ensuite'],1,'Avec peu de lancers, de grands écarts sont courants. Le dé ne garde aucun souvenir des lancers précédents.']
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

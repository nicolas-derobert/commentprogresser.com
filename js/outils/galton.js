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

const cv=$('ga-c').firstElementChild,x=cv.getContext('2d');let R=12,p=.5,B=[],vol=[],file=0,att=0,choc={},W=0,H=0;
const binom=()=>{let o=[1];for(let i=0;i<R;i++){const q=Array(o.length+1).fill(0);o.forEach((v,k)=>{q[k]+=v*(1-p);q[k+1]+=v*p});o=q}return o};
const total=()=>B.reduce((a,b)=>a+b,0);
function chiffres(){const n=total();$('ga-n').textContent=N(n);$('ga-mt').textContent=N(R*p,1);$('ga-et').textContent=N(Math.sqrt(R*p*(1-p)),2);let m=0,v=0;B.forEach((c,k)=>m+=c*k);m/=n||1;B.forEach((c,k)=>v+=c*(k-m)**2);$('ga-m').textContent=n?N(m,1):'–';$('ga-e').textContent=n>1?N(Math.sqrt(v/n),2):'–';
 const k=B.indexOf(Math.max(...B));$('ga-l').textContent=!n?'Lâchez une bille, puis cent.':n<30?'Avec peu de billes, la forme reste irrégulière.':`La case ${k} est la plus remplie : ${N(B[k]/n*100,0)} % des billes.`;$('ga-0').disabled=!n&&!vol.length;$('ga-100').disabled=$('ga-1').disabled=file>0}
const rond=(X,Y,r,a,b)=>{const g=x.createRadialGradient(X-r*.35,Y-r*.4,r*.1,X,Y,r);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,7);x.fill()};
function G(){const dx=Math.min((W-24)/(R+1),52),haut=78,bas=Math.min(230,H*.38),dy=(H-haut-bas-30)/R;return{dx,haut,bas,dy,cx:W/2,r:Math.max(3.2,Math.min(7.5,dx*.17,dy*.24)),y:j=>haut+j*dy,x:(j,k)=>W/2+(k-j/2)*dx,sol:H-30,plaf:H-30-bas+26}}
function dessin(){if(!W)return;const g=G(),{dx,r}=g,d=Math.min(2,devicePixelRatio||1);x.setTransform(d,0,0,d,0,0);let f=x.createLinearGradient(0,0,0,H);f.addColorStop(0,'#F7FAFC');f.addColorStop(1,'#DFEAF2');x.fillStyle=f;x.fillRect(0,0,W,H);
 // trémie
 const e=r*1.7;x.fillStyle='#CBD8E3';x.beginPath();x.moveTo(g.cx-90,10);x.lineTo(g.cx-e,44);x.lineTo(g.cx-e,62);x.lineTo(g.cx-e-7,62);x.lineTo(g.cx-e-7,49);x.lineTo(g.cx-98,14);x.closePath();x.moveTo(g.cx+90,10);x.lineTo(g.cx+e,44);x.lineTo(g.cx+e,62);x.lineTo(g.cx+e+7,62);x.lineTo(g.cx+e+7,49);x.lineTo(g.cx+98,14);x.closePath();x.fill();
 for(let i=0;i<3;i++)for(let k=-(2-i)*2-1;k<=(2-i)*2+1;k++)if(Math.abs(k)*r*2.05<76-i*26)rond(g.cx+k*r*2.05,18+i*r*1.75-2,r*.95,'#F6B78C','#D9661F');
 // cases
 const t=binom(),n=total(),mx=Math.max(1,...B,...t.map(v=>v*n)),ht=g.sol-g.plaf-8,u=Math.min(r*2,ht/mx);x.fillStyle='#fff';x.fillRect(g.x(R,0)-dx/2,g.plaf-14,dx*(R+1),g.sol-g.plaf+14);
 B.forEach((c,k)=>{const X=g.x(R,k);if(u>=r*1.7){for(let i=0;i<c;i++)rond(X,g.sol-r-i*u,r,'#7DB4D8','#1D5F8E')}else if(c){const h=c*u,l=dx*.72,q=x.createLinearGradient(X-l/2,0,X+l/2,0);q.addColorStop(0,'#1D5F8E');q.addColorStop(.35,'#5FA0CA');q.addColorStop(1,'#1D5F8E');x.fillStyle=q;x.beginPath();x.roundRect(X-l/2,g.sol-h,l,h,[3,3,0,0]);x.fill()}});
 x.strokeStyle='#9FB3C3';x.lineWidth=2;for(let k=0;k<=R+1;k++){const X=g.x(R,k)-dx/2;x.beginPath();x.moveTo(X,g.plaf-14);x.lineTo(X,g.sol);x.stroke()}x.beginPath();x.moveTo(g.x(R,0)-dx/2-1,g.sol);x.lineTo(g.x(R,R)+dx/2+1,g.sol);x.stroke();
 if(n>=10){x.strokeStyle='#BF4A00';x.lineWidth=2.5;x.lineJoin='round';x.beginPath();t.forEach((v,k)=>x[k?'lineTo':'moveTo'](g.x(R,k),g.sol-v*n*u));x.stroke();t.forEach((v,k)=>{x.fillStyle='#BF4A00';x.beginPath();x.arc(g.x(R,k),g.sol-v*n*u,3.2,0,7);x.fill()})}
 x.fillStyle='#566472';x.textAlign='center';x.font='600 14px "Encode Sans",Arial';B.forEach((c,k)=>x.fillText(k,g.x(R,k),H-9));
 // clous
 for(let j=0;j<R;j++)for(let k=0;k<=j;k++){const X=g.x(j,k),Y=g.y(j),c=choc[j+'-'+k]||0;if(c>0){x.fillStyle=`rgba(226,122,50,${c*.45})`;x.beginPath();x.arc(X,Y,r*1.9,0,7);x.fill()}x.fillStyle='rgba(18,58,88,.14)';x.beginPath();x.arc(X+1.5,Y+2.5,r*.72,0,7);x.fill();rond(X,Y,r*.72,'#fff','#7D95A8')}
 vol.forEach(b=>rond(b.x,b.y,r,'#FBD0B0','#D9661F'))}
const lance=()=>({j:-1,k:0,t:0,x:W/2,y:50,s:0});
function bouge(b,dt){const g=G();b.t+=dt/(b.j<0?170:b.j<R?Math.max(105,190-R*5):230);while(b.t>=1){b.t-=1;if(b.j>=R){B[b.k]++;return false}b.j++;if(b.j<R){choc[b.j+'-'+b.k]=1;b.s=Math.random()<p?1:0;b.v=b.k;b.k+=b.s}else b.s=0}
 const t=b.t,h=g.r*1.7;if(b.j<0){b.x=W/2;b.y=46+(g.y(0)-h-46)*t*t}else if(b.j<R){const a=g.x(b.j,b.v),z=g.x(b.j+1,b.k),Y=g.y(b.j)-h,q=b.j===R-1?g.y(R)-h:g.y(b.j+1)-h;b.x=a+(z-a)*t;b.y=Y+(q-Y)*(-.7*t+1.7*t*t)}else{b.x=g.x(R,b.k);const Y=g.y(R)-h,n=total(),u=Math.min(g.r*2,(g.sol-g.plaf-8)/Math.max(1,...B));b.y=Y+(g.sol-B[b.k]*u-g.r-Y)*t*t}return true}
const va=boucle(dt=>{att-=dt;if(file&&att<=0){vol.push(lance());file--;att=75}for(const k in choc)if((choc[k]-=dt/260)<=0)delete choc[k];const a=vol.length;vol=vol.filter(b=>bouge(b,dt));if(vol.length!==a||!file)chiffres();dessin();return!!(vol.length||file||Object.keys(choc).length)});
const direct=n=>{for(let i=0;i<n;i++){let k=0;for(let j=0;j<R;j++)k+=Math.random()<p;B[k]++}chiffres();dessin()};
const lacher=n=>{if(calme)return direct(n);file+=n;att=0;chiffres();va()};
function regler(){R=+$('ga-r').value;p=$('ga-p').value/100;$('ga-or').textContent=R;$('ga-op').textContent=N(p*100)+' %';B=Array(R+1).fill(0);vol=[];file=0;choc={};direct(150)}
$('ga-r').oninput=$('ga-p').oninput=regler;$('ga-1').onclick=()=>lacher(1);$('ga-100').onclick=()=>lacher(100);$('ga-1000').onclick=()=>direct(1000);$('ga-0').onclick=()=>{B.fill(0);vol=[];file=0;chiffres();dessin()};
regler();suivre($('ga-c'),()=>{W=$('ga-c').clientWidth;H=$('ga-c').clientHeight;const d=Math.min(2,devicePixelRatio||1);cv.width=W*d;cv.height=H*d;dessin()});document.fonts&&document.fonts.ready.then(dessin);

VIF.plein('galton');
})();

(()=>{'use strict';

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

let P=[],anim=0;const an=[[1,'#fff'],[.84,'#D9E6EF'],[.68,'#fff'],[.52,'#9CC3DE'],[.36,'#2571A5'],[.2,'#123A58']];
function dessin(){let s='<defs><radialGradient id="ci-o" cx=".5" cy=".5" r=".5"><stop offset=".86" stop-color="#123A58" stop-opacity=".22"/><stop offset="1" stop-color="#123A58" stop-opacity="0"/></radialGradient></defs><circle cx="200" cy="208" r="196" fill="url(#ci-o)"/>'+an.map(([r,c])=>`<circle cx="200" cy="200" r="${r*180}" fill="${c}" stroke="#9FB3C3"/>`).join('')+'<path d="M192 200h16M200 192v16" stroke="#fff" stroke-width="2"/>';
 if(P.length>1){const x=moy(P.map(p=>p[0])),y=moy(P.map(p=>p[1])),d=disp();s+=`<circle cx="${200+x*180}" cy="${200+y*180}" r="${Math.max(8,d*180)}" fill="#E27A32" fill-opacity=".16" stroke="#BF4A00" stroke-width="2" stroke-dasharray="6 4"/><path d="M200 200L${200+x*180} ${200+y*180}" stroke="#BF4A00" stroke-width="2.5"/>`}
 P.forEach((p,i)=>s+=`<circle class="${i===P.length-1?'imp':''}" cx="${200+p[0]*180}" cy="${200+p[1]*180}" r="6.5" fill="#E27A32" stroke="#fff" stroke-width="2"/>`);$('ci-c').innerHTML=`<svg viewBox="0 0 400 412" role="img" aria-label="Cible avec ${P.length} impacts">${s}</svg>`}
const bias=()=>Math.hypot(moy(P.map(p=>p[0])),moy(P.map(p=>p[1]))),disp=()=>{const x=moy(P.map(p=>p[0])),y=moy(P.map(p=>p[1]));return Math.sqrt(P.reduce((s,p)=>s+(p[0]-x)**2+(p[1]-y)**2,0)/(P.length-1))};
function tout(){dessin();const n=P.length;$('ci-n').textContent=n;const ok=n>=5,b=n?bias():0,d=n>1?disp():0;$('ci-b').textContent=n>1?N(b*20,1)+' cm':'–';$('ci-d').textContent=n>1?N(d*20,1)+' cm':'–';const j=b<.22,f=d<.26;$('ci-0').disabled=!n;$('ci-l').textContent=!ok?`Encore ${5-n} ${5-n>1?'tirs':'tir'}.`:j&&f?'Juste et fidèle.':f?'Fidèle, mais pas juste.':j?'Juste, mais pas fidèle.':'Ni juste, ni fidèle.';
 $('ci-v').className='verdict'+(j&&f?'':' mal');$('ci-v').innerHTML=!ok?'':`<p>${j&&f?'Les tirs sont groupés autour du centre. C’est le but de tout moyen de mesure.':f?'Les tirs sont groupés, mais décalés. L’étude R&amp;R serait bonne : elle ne voit pas ce décalage. Seul un étalonnage le révèle.':j?'La moyenne tombe près du centre, mais chaque tir est loin des autres. L’étude R&amp;R serait mauvaise.':'Les tirs sont dispersés et décalés. Corrigez d’abord la dispersion, puis le décalage.'}</p>`}
const ajoute=(x,y)=>{if(P.length>=12)P=[];P.push([x,y]);tout()};
$('ci-c').onclick=e=>{anim++;const r=$('ci-c').firstElementChild.getBoundingClientRect(),x=((e.clientX-r.left)/r.width*400-200)/180,y=((e.clientY-r.top)/r.height*412-200)/180;if(Math.hypot(x,y)<=1.05)ajoute(x,y)};
const cas=(b,d,vite)=>{P=[];const a=++anim,t=entre(-.9,-.5);let k=0;const f=()=>{if(a!==anim)return;let x,y;do{x=b*Math.cos(t)+normale()*d*.7;y=b*Math.sin(t)+normale()*d*.7}while(Math.hypot(x,y)>.98);P.push([x,y]);k++;if(k<10){if(vite||calme)f();else{tout();setTimeout(f,150)}}else tout()};f()};
document.querySelectorAll('[data-ci]').forEach(b=>b.onclick=()=>cas(...b.dataset.ci.split(' ').map(Number)));$('ci-0').onclick=()=>{anim++;P=[];tout()};cas(.5,.09,1);

})();

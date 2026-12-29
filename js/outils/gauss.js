(()=>{'use strict';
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

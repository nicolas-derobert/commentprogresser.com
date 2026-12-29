// Simulateur de capabilité : un prélèvement de n pièces mesurées dans chaque lot. Aucune bibliothèque.
(function(){'use strict';
// coefficients des cartes X/R pour des prélèvements de 2 à 10 pièces
const T2=[1.128,1.693,2.059,2.326,2.534,2.704,2.847,2.970,3.078],TA=[1.880,1.023,.729,.577,.483,.419,.373,.337,.308],T3=[0,0,0,0,0,.076,.136,.184,.223],T4=[3.267,2.574,2.282,2.114,2.004,1.924,1.864,1.816,1.777],LMAX=100,NMAX=10,EPS=1e-9,NS='http://www.w3.org/2000/svg',$=i=>document.getElementById(i);if(!$('scene'))return;
const P={cible:1,tol:.05,centre:0,sigma:.02,n:3,lot:50,nb:10};let lots=[],data=[],prod=null,bacs=[],faux=false;
const calme=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const f=(v,n=3)=>isFinite(v)?v.toFixed(n).replace('.',',').replace('-','\u2212'):'–',borne=(v,a,b)=>Math.max(a,Math.min(b,v));
function normale(m,s){let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return m+s*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
function erf(x){const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+.3275911*x);return s*(1-((((1.061405429*t-1.453152027)*t+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x))}
const cdf=(x,m,s)=>.5*(1+erf((x-m)/(s*Math.SQRT2))),heure=id=>{const t=id*15,m=t%60,h=8+Math.floor(t/60);return(h<10?'0':'')+h+'h'+(m<10?'0':'')+m};
const lim=()=>({u:P.cible+P.tol,l:P.cible-P.tol}),ok=v=>{const k=lim();return v>=k.l-EPS&&v<=k.u+EPS};
function lot(id,v){const m=v.reduce((a,b)=>a+b,0)/v.length,r=Math.max(...v)-Math.min(...v);return{id,v,m,r,s:r/T2[v.length-2],reste:[],N:v.length}}
const mil=v=>String(v).replace(/(\d)(?=(\d{3})+$)/g,"$1\u00a0"),caches=l=>l.reste.reduce((a,v)=>a+(ok(v)?0:1),0);
function calcul(vals,ls,u,l){const n=vals.length;if(n<2)return null;const m=vals.reduce((a,b)=>a+b,0)/n,t=vals.slice().sort((a,b)=>a-b),k=n>>1,so=Math.sqrt(vals.reduce((a,b)=>a+(b-m)*(b-m),0)/(n-1)),
 o={n,m,med:n%2?t[k]:(t[k-1]+t[k])/2,et:t[n-1]-t[0],so,pp:(u-l)/(6*so),ppk:Math.min(u-m,m-l)/(3*so),bas:cdf(l,m,so)*100,haut:(1-cdf(u,m,so))*100,cp:NaN,cpk:NaN,sw:NaN,rb:NaN};
 if(ls.length){o.rb=ls.reduce((a,b)=>a+b.r,0)/ls.length;o.xb=ls.reduce((a,b)=>a+b.m,0)/ls.length;o.sw=o.rb/T2[ls[0].v.length-2];o.cp=(u-l)/(6*o.sw);o.cpk=Math.min(u-m,m-l)/(3*o.sw)}return o}
// dessin des graphiques
const pas=(a,b,n)=>{const e=(b-a)/n,p=Math.pow(10,Math.floor(Math.log10(e))),r=e/p;return(r>5?10:r>2?5:r>1?2:1)*p};
const L=(c,x1,y1,x2,y2)=>`<line class="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`,T=(x,y,s,a='start',c='')=>`<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`,R=(c,x,y,w,h)=>`<rect class="${c}" x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}"/>`;
const svg=(el,W,H,s,nom)=>{el.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${nom}">${s}</svg>`};
const dir=(id,t,m)=>{const e=$(id);e.textContent=t;e.className=m?'mal':''};
function carte(el,X,S){const W=el.clientWidth,H=el.clientHeight,G=52,Dr=W<520?40:48,h=12,b=H-28,q=lots.map(l=>X?l.m:l.r);let ucl,lcl,cl;const c=P.n-2,A2=TA[c],D3=T3[c],D4=T4[c];
 if(S&&lots.length){cl=X?S.xb:S.rb;ucl=X?cl+A2*S.rb:D4*S.rb;lcl=X?cl-A2*S.rb:D3*S.rb}
 let a,z;if(X){a=P.cible-P.tol;z=P.cible+P.tol;if(lots.length){a=Math.min(lcl,...lots.map(l=>l.m-3*l.s));z=Math.max(ucl,...lots.map(l=>l.m+3*l.s));const e=(z-a)*.04||P.tol;a-=e;z+=e}}else{a=0;z=lots.length?Math.max(ucl,...q)*1.15||P.tol:P.tol*2}
 const pl=W-G-Dr,MAX=P.nb,x=i=>G+(i-.5)*pl/MAX,y=v=>b-(v-a)/(z-a)*(b-h),st=pas(a,z,4),dec=Math.max(3,Math.ceil(-Math.log10(st)-EPS));let s='';
 if(cl!=null){for(const k of[3,2,1]){const d=(ucl-cl)*k/3,bas=Math.max(cl-d,X?a:0);s+=R('z'+k,G,y(cl+d),pl,y(bas)-y(cl+d))}}
 for(let v=Math.ceil(a/st-EPS)*st;v<=z+EPS;v+=st)s+=L('g-gr',G,y(v),G+pl,y(v))+T(G-8,y(v)+5,f(v,dec),'end');
 const saut=Math.ceil(50/(pl/MAX));for(let i=saut;i<=MAX;i+=saut)s+=T(x(i),H-6,heure(i),'middle');s+=L('g-ax',G,b,G+pl,b);
 let hs=0;if(cl!=null){if(X){s+=`<clipPath id="zx">${R('',G,h,pl,b-h)}</clipPath><g clip-path="url(#zx)">`;const lg=Math.min(40,pl/MAX*.48);lots.forEach(l=>{if(!l.s)return;const g=[],d=[];for(let k=-3;k<=3;k+=.5){const w=Math.exp(-.5*k*k)*lg,Y=y(l.m+k*l.s).toFixed(1);g.push((x(l.id)+w).toFixed(1)+' '+Y);d.unshift((x(l.id)-w).toFixed(1)+' '+Y)}s+=`<path class="g-v" d="M${g.concat(d).join('L')}Z"/>`});s+='</g>'}
  const d=G+pl;s+=L('g-lim',G,y(ucl),d,y(ucl))+T(d+7,y(ucl)+5,'LSC','start','fort')+L('g-moy',G,y(cl),d,y(cl))+T(d+7,y(cl)+5,X?'Moy.':'Moy.','start','fort');if(X||lcl>0)s+=L('g-lim',G,y(lcl),d,y(lcl))+T(d+7,y(lcl)+5,'LIC','start','fort');
  s+=`<path class="g-l" d="M${lots.map((l,i)=>x(l.id).toFixed(1)+' '+y(q[i]).toFixed(1)).join('L')}"/>`;const hors=i=>q[i]>ucl+EPS||q[i]<lcl-EPS;
  lots.forEach((l,i)=>{const o=hors(i),C=`cx="${x(l.id)}" cy="${y(q[i])}"`;if(o){hs++;s+=`<circle class="g-a" ${C} r="10"/>`}if(i===lots.length-1)s+=`<circle class="g-d" ${C} r="13"/>`;s+=`<circle class="g-p${o?' hors':''}" ${C} r="5.5"/>`});
  lots.forEach((l,i)=>{s+=`<rect fill="transparent" x="${x(l.id)-pl/MAX/2}" y="${h}" width="${pl/MAX}" height="${b-h}" data-t="Lot ${l.id}, ${heure(l.id)}\n${X?'Moyenne ':'Étendue '}${f(q[i])} mm${hors(i)?'\nHors limites de contrôle':''}"/>`})}
 else s+=T(G+pl/2,(h+b)/2+5,'Produisez un premier lot','middle');
 svg(el,W,H,s,X?'Carte de contrôle des moyennes':'Carte de contrôle des étendues');dir(X?'gx-l':'gr-l',!lots.length?'':hs?hs+(hs>1?' points hors limites':' point hors limites'):'Aucun point hors limites',hs)}
function classes(vals,u,l){const it=u-l,a=Math.min(l-it*.2,...vals),z=Math.max(u+it*.2,...vals);let w=it/10;[10,5,2,1].some(k=>{w=it/k;return(z-a)/w<=40});if((z-a)/w>40)w=it*Math.ceil((z-a)/it/40);
 const i0=Math.floor((a-l)/w+EPS),i1=Math.ceil((z-l)/w-EPS),c=[];for(let i=i0;i<i1;i++)c.push({a:l+i*w,b:l+(i+1)*w,n:0});
 vals.forEach(v=>{let i=Math.floor((v-l)/w+1e-7);if(Math.abs(v-u)<1e-7)i=Math.ceil((u-l)/w-1e-7)-1;c[borne(i,i0,i1-1)-i0].n++});return{c,w}}
function histo(el,S){const W=el.clientWidth,H=el.clientHeight,G=36,Dr=10,h=32,b=H-30,{u,l}=lim(),{c,w}=classes(data,u,l),a=c[0].a,z=c[c.length-1].b,
 g=v=>S&&S.so?Math.exp(-.5*((v-S.m)/S.so)**2)/(S.so*Math.sqrt(2*Math.PI))*S.n*w:0,top=Math.max(4,...c.map(q=>q.n),S?g(S.m):0)*1.08,x=v=>G+(v-a)/(z-a)*(W-G-Dr),y=n=>b-n/top*(b-h),st=Math.max(1,pas(0,top,4));
 let s=`<defs><linearGradient id="hb" x2="0" y2="1"><stop stop-color="#5BA0CE"/><stop offset="1" stop-color="#1D5F8E"/></linearGradient><linearGradient id="ho" x2="0" y2="1"><stop stop-color="#E0605A"/><stop offset="1" stop-color="#B71C1C"/></linearGradient></defs>`+R('z2',x(l),h-6,x(u)-x(l),b-h+6);
 for(let n=0;n<=top;n+=st)s+=L(n?'g-gr':'g-ax',G,y(n),W-Dr,y(n))+T(G-8,y(n)+5,Math.round(n),'end');
 const sx=pas(a,z,W<520?3:7),dx=Math.max(2,Math.ceil(-Math.log10(sx)-EPS));for(let v=Math.ceil(a/sx-EPS)*sx;v<=z+EPS;v+=sx)if(x(v)>G+14&&x(v)<W-20)s+=T(x(v),H-4,f(v,dx),'middle');
 c.forEach(q=>{if(!q.n)return;const X=x(q.a)+1,B=Math.max(1,x(q.b)-x(q.a)-2),Y=y(q.n),r=Math.min(4,B/2,b-Y),hors=q.b<=l+EPS||q.a>=u-EPS;s+=`<path fill="url(#${hors?'ho':'hb'})" d="M${X} ${b}V${Y+r}q0 ${-r} ${r} ${-r}h${B-2*r}q${r} 0 ${r} ${r}V${b}Z"/>`});
 if(S&&S.so){const tr=(p,q)=>{const d=[];for(let i=0;i<=80;i++){const t=p+(q-p)*i/80;d.push(x(t).toFixed(1)+' '+y(g(t)).toFixed(1))}return d.join('L')};
  if(a<l)s+=`<path class="g-q" d="M${x(a)} ${b}L${tr(a,l)}L${x(l)} ${b}Z"/>`;if(z>u)s+=`<path class="g-q" d="M${x(u)} ${b}L${tr(u,z)}L${x(z)} ${b}Z"/>`;s+=`<path class="g-c" d="M${tr(a,z)}"/>`}
 for(const[v,n]of[[l,'LSL'],[u,'USL']])s+=L('g-lim',x(v),h-8,x(v),b)+T(x(v),16,n,'middle','fort');s+=L('g-moy',x(P.cible),h-8,x(P.cible),b)+T(x(P.cible),16,'Cible','middle','fort');
 if(data.length){const X=x(borne(data[data.length-1],a,z));s+=`<path class="g-n" d="M${X} ${b+1}l-6 9h12z"/>`}
 c.forEach(q=>{s+=`<rect fill="transparent" x="${x(q.a)}" y="${h}" width="${x(q.b)-x(q.a)}" height="${b-h}" data-t="De ${f(q.a)} à ${f(q.b)} mm\n${q.n}${q.n>1?' pièces':' pièce'}"/>`});
 svg(el,W,H,s,'Histogramme des pièces mesurées et courbe de Gauss')}
// aperçu du réglage, avant toute production
function apercu(){const el=$('ga'),W=el.clientWidth,H=el.clientHeight,b=H-6,h=24,m=P.cible+P.centre,D=Math.max(P.tol*1.5,Math.abs(P.centre)+3.2*P.sigma),a=P.cible-D,z=P.cible+D,{u,l}=lim(),x=v=>(v-a)/(z-a)*W,y=v=>b-Math.exp(-.5*((v-m)/P.sigma)**2)*(b-h-6),
 tr=(p,q)=>{const d=[];for(let i=0;i<=90;i++){const t=p+(q-p)*i/90;d.push(x(t).toFixed(1)+' '+y(t).toFixed(1))}return`M${x(p)} ${b}L${d.join('L')}L${x(q)} ${b}Z`};
 let s=R('z2',x(l),h-4,x(u)-x(l),b-h+4)+`<path fill="#2571A5" d="${tr(l,u)}"/><path fill="#C62828" d="${tr(a,l)}"/><path fill="#C62828" d="${tr(u,z)}"/>`+L('g-ax',0,b,W,b)+L('g-lim',x(l),h-6,x(l),b)+L('g-lim',x(u),h-6,x(u),b)+L('g-moy',x(P.cible),h-6,x(P.cible),b)+T(x(l),14,'LSL','middle','fort')+T(x(u),14,'USL','middle','fort')+T(x(P.cible),14,'Cible','middle','fort');
 svg(el,W,H,s,'Dispersion attendue avec ces réglages');const cp=P.tol/(3*P.sigma),ck=(P.tol-Math.abs(P.centre))/(3*P.sigma);$('prev').textContent=`Réglage : Cp ${f(cp,2)}, Cpk ${f(ck,2)}`}
// cadrans
const pt=(v,r)=>{const t=Math.PI*(1-borne(v,0,2)/2);return(80+r*Math.cos(t)).toFixed(1)+' '+(78-r*Math.sin(t)).toFixed(1)},arc=(a,b,c)=>`<path d="M${pt(a,62)}A62 62 0 0 1 ${pt(b,62)}" fill="none" stroke="${c}" stroke-width="15"/>`;
document.querySelectorAll('[data-cad]').forEach(e=>{e.innerHTML=`<svg viewBox="0 0 160 90" aria-hidden="true">${arc(0,.985,'#E9A273')}${arc(1.015,1.315,'#F2D6A2')}${arc(1.345,2,'#5B9DCA')}<g class="aig"><path d="M80 73L24 78l56 5z" fill="#1B2733"/><circle cx="80" cy="78" r="8" fill="#1B2733"/><circle cx="80" cy="78" r="3" fill="#fff"/></g></svg>`});
$('nok-g').innerHTML=`<svg viewBox="0 0 160 90" aria-hidden="true">${Array.from({length:100},(_,i)=>`<rect x="${6+Math.floor(i/5)*7.5}" y="${22+i%5*11.5}" width="6" height="9.5" rx="1"/>`).join('')}</svg>`;const cases=[...$('nok-g').querySelectorAll('rect')];
const niveau=v=>!isFinite(v)?'En attente':v>=1.33?'Capable':v>=1?'Limite':'Non capable';
function lecture(S){if(!S||!lots.length)return'Réglez le procédé, puis produisez un premier lot.';const n=lots.length,peu=` Cette estimation repose sur ${n} lot${n>1?'s':''} seulement.`;let t;
 if(S.cpk>=1.33)t='Le procédé est capable.';else if(S.cp>=1.33)t=`La dispersion convient, mais le procédé est décentré de ${f(Math.abs(S.m-P.cible))} mm. Recentrez-le.`;else if(S.cp>=1)t=S.cp-S.cpk>.15?'La dispersion est à la limite et le procédé est décentré. Recentrez-le d’abord.':'Le procédé est à la limite. Réduisez la dispersion.';else t='La dispersion est trop grande pour cette tolérance. Un recentrage ne suffira pas.';return t+peu}
// bloc « Ce qui se passe »
const ligne=(i,t,m)=>{const e=$(i);if(e.innerHTML!==t)e.innerHTML=t;e.className=m?'mal':''},etapes=a=>{[...$('ex').children].forEach((e,i)=>e.classList.toggle('actif',a.includes(i+1)))};
function explique(S){const k=lim(),v=data[data.length-1],l=lots[lots.length-1],o=v==null||ok(v),nr=data.filter(x=>!ok(x)).length,n=data.length;
 ligne('x1',`Un axe après l’autre. Moyenne visée ${f(P.cible+P.centre)} mm, sigma ${f(P.sigma)} mm.`);
 ligne('x2',P.n+` axes prélevés sur ${P.lot}.`+(v==null?'':`<br>Dernier axe : ${f(v)} mm.`));
 ligne('x3',v==null?`De ${f(k.l)} à ${f(k.u)} mm : bac du lot. Sinon : bac rouge.`:o?`Entre ${f(k.l)} et ${f(k.u)} mm : bac du lot.`:`${v>k.u?'Au-dessus de '+f(k.u):'En dessous de '+f(k.l)} mm : bac rouge.`,!o);
 ligne('x4',l?`Moyenne <span class="moy">X</span> : ${f(l.m)} mm.<br>Étendue R : ${f(l.r)} mm.`:`${P.n} axes donnent une moyenne <span class="moy">X</span> et une étendue R.`);
 const R=P.lot-P.n,plein=l&&l.v.length+l.reste.length>=l.N,h=plein?caches(l):0,H=lots.reduce((a,b)=>a+caches(b),0),A=lots.reduce((a,b)=>a+b.reste.length,0);
 ligne('x5',!R?'Aucun reste : tout le lot est mesuré.':!plein?`${R>1?R+' axes passent':'1 axe passe'} sans mesure, vers le bac du lot.`:`${R>1?R+' axes non mesurés':'1 axe non mesuré'}, ${h?`dont ${h} hors tolérance.`:'aucun hors tolérance.'}`,h);
 const vu=H?` ${H>1?mil(H)+' autres pièces hors tolérance passent':'1 autre pièce hors tolérance passe'} sans être vue${H>1?'s':''}, parmi ${mil(A)} non mesurées.`:'';
 let t;if(!n)t='Produisez un lot pour commencer.';else if(!nr)t=`<b>Aucun rebut sur ${n} pièces mesurées.</b>${H?` Pourtant, ${H>1?mil(H)+' pièces hors tolérance passent':'1 pièce hors tolérance passe'} sans être vue${H>1?'s':''}, parmi ${mil(A)} non mesurées.`:S&&S.cpk>=1.33?' La marge est confortable des deux côtés.':' La marge reste faible : un rebut peut arriver.'}`;
 else{const dec=S&&S.cp-S.cpk>.15;t=`<b>${nr} rebut${nr>1?'s':''} sur ${n} pièces mesurées.</b> ${S&&S.cp>=1.33?(dec?'Le procédé est décalé par rapport à la cible.':'Des pièces produites avec un ancien réglage comptent encore.'):dec?'Les pièces varient trop et le procédé est décalé.':'Les pièces varient trop pour cette tolérance.'}${vu}`}
 ligne('ex-b',t,nr)}
function rendu(){const k=lim(),S=calcul(data,lots,k.u,k.l),fini=lots.length>=P.nb,on=!!prod;
 $('usl').textContent=f(k.u);$('lsl').textContent=f(k.l);$('cib').textContent=f(P.cible);const lc=lecture(S);if($('lect').textContent!==lc)$('lect').textContent=lc;
 for(const i of['cp','cpk','pp','ppk']){const v=S?S[i]:NaN,e=$(i+'t');$(i).textContent=f(v,2);e.textContent=niveau(v);e.className=!isFinite(v)?'':v>=1.33?'bon':v<1?'mal':'';document.querySelector(`[data-cad=${i}] .aig`).style.transform=`rotate(${isFinite(v)?borne(v,0,2)*90:0}deg)`}
 const nk=S?S.bas+S.haut:NaN;$('nok').textContent=S?f(nk,2)+' %':'–';$('nokt').textContent=S?`${Math.round(nk*100).toLocaleString('fr-FR')} sur 10 000`:'En attente';const nb=S?Math.round(nk):0;cases.forEach((c,i)=>c.setAttribute('fill',!S?'#DCE6ED':i<nb?'#C62828':'#8FBCDA'));
 const nr=data.filter(v=>!ok(v)).length,reste=lots.reduce((a,l)=>a+l.reste.length,0),V=[["v-p",mil(data.length+reste)],['v-c',lots.reduce((a,l)=>a+caches(l),0)],['v-n',data.length],['v-r',nr],['v-m',S&&f(S.m)],['v-med',S&&f(S.med)],['v-et',S&&f(S.et)],['v-rb',S&&f(S.rb)],['v-sw',S&&f(S.sw,4)],['v-so',S&&f(S.so,4)],['v-b',S&&f(S.bas,2)+' %'],['v-h',S&&f(S.haut,2)+' %']];V.forEach(q=>{$(q[0]).textContent=q[1]==null||q[1]===false?'–':q[1]});
 $('un').disabled=$('tous').disabled=on||fini||faux;$('r-p').textContent=`${P.n} pièces sur ${P.lot}, toutes les 15 min`;$('un').textContent=fini?P.nb>1?P.nb+' lots produits':'Lot produit':'Produire 1 lot';$('tous').textContent=(data.length?'Terminer les ':'Produire les ')+P.nb+' lots';$('tous').hidden=P.nb<2;$('pause').disabled=!on;$('pause').textContent=on&&prod.pause?'Reprendre':'Pause';$('zero').disabled=!data.length&&!on;
 explique(S);carte($('gx'),true,S);carte($('gr'),false,S);histo($('gh'),S);dir('gh-l',data.length?`${nr} pièce${nr>1?'s':''} hors tolérance sur ${data.length}`:'',nr);
 $('tetes').innerHTML=['Lot',...Array.from({length:P.n},(_,i)=>'Pièce '+(i+1)),'Moyenne','Étendue'].map(t=>`<th scope="col">${t}</th>`).join('');
 $('lignes').innerHTML=lots.map(l=>`<tr><td>${l.id}, ${heure(l.id)}</td>${l.v.map(v=>`<td${ok(v)?'':' class="mal"'}>${f(v)}${ok(v)?'':' (hors tolérance)'}</td>`).join('')}<td>${f(l.m)}</td><td>${f(l.r)}</td></tr>`).join('')||`<tr><td colspan="${P.n+3}">Aucun prélèvement pour l’instant.</td></tr>`}
// atelier animé
$('scene').innerHTML=`<svg id="sc" viewBox="0 -14 1180 354" aria-hidden="true"><defs>
<linearGradient id="mur" x2="0" y2="1"><stop stop-color="#F4F8FB"/><stop offset="1" stop-color="#D5E1EA"/></linearGradient>
<linearGradient id="sol" x2="0" y2="1"><stop stop-color="#A9BAC7"/><stop offset="1" stop-color="#C6D3DC"/></linearGradient>
<linearGradient id="tole" x2="0" y2="1"><stop stop-color="#FFFFFF"/><stop offset=".55" stop-color="#EDF2F6"/><stop offset="1" stop-color="#CBD7E0"/></linearGradient>
<linearGradient id="bleu" x2="0" y2="1"><stop stop-color="#3B86BA"/><stop offset="1" stop-color="#174F78"/></linearGradient>
<linearGradient id="rouge" x2="0" y2="1"><stop stop-color="#DB3A34"/><stop offset="1" stop-color="#A31515"/></linearGradient>
<linearGradient id="orange" x2="0" y2="1"><stop stop-color="#E27A32"/><stop offset="1" stop-color="#B84700"/></linearGradient>
<linearGradient id="acier" x2="0" y2="1"><stop stop-color="#5C6B78"/><stop offset=".22" stop-color="#D9E2E9"/><stop offset=".36" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#8797A4"/><stop offset="1" stop-color="#3C4954"/></linearGradient>
<linearGradient id="brut" x2="0" y2="1"><stop stop-color="#5B4220"/><stop offset=".3" stop-color="#C39A58"/><stop offset=".7" stop-color="#8E6A33"/><stop offset="1" stop-color="#4A3415"/></linearGradient>
<linearGradient id="fini" x2="0" y2="1"><stop stop-color="#8A5A17"/><stop offset=".24" stop-color="#F6D48A"/><stop offset=".36" stop-color="#FFF6DC"/><stop offset=".66" stop-color="#DDA144"/><stop offset="1" stop-color="#7A4C10"/></linearGradient>
<linearGradient id="nuit" x2="0" y2="1"><stop stop-color="#2F4C62"/><stop offset="1" stop-color="#0D1C29"/></linearGradient>
<linearGradient id="lum" x2="0" y2="1"><stop stop-color="#DDF0FF" stop-opacity=".5"/><stop offset="1" stop-color="#DDF0FF" stop-opacity="0"/></linearGradient>
<linearGradient id="tapis" x2="0" y2="1"><stop stop-color="#4A5C6A"/><stop offset="1" stop-color="#22303B"/></linearGradient>
<clipPath id="cv"><rect x="66" y="74" width="274" height="162" rx="4"/></clipPath>
<clipPath id="cf"><rect id="cfr" x="330" y="100" width="200" height="120"/></clipPath><clipPath id="cb"><rect id="cbr" x="100" y="100" width="230" height="120"/></clipPath>
<radialGradient id="bout" cx=".38" cy=".34" r=".75"><stop stop-color="#FFF3CF"/><stop offset=".5" stop-color="#E9B659"/><stop offset="1" stop-color="#8A5A17"/></radialGradient>
<g id="tete"><circle r="10" fill="url(#bout)"/><circle r="6.2" fill="url(#bout)" stroke="#8A5A17" stroke-width=".9"/></g><g id="tete-m"><circle r="10" fill="#1F639A"/><circle r="5.6" fill="url(#bout)" stroke="#fff" stroke-width="1.2"/></g><g id="manque"><circle r="9.4" fill="#FBE3E1" stroke="#C62828" stroke-width="2.2"/><path d="M-3.8-3.8l7.6 7.6M3.8-3.8l-7.6 7.6" stroke="#C62828" stroke-width="2.6" stroke-linecap="round"/></g>
<g id="bac"><rect x="4" y="12" width="192" height="136" rx="11" fill="#5F7687" opacity=".35"/><path d="M0 56h12v36H0zM188 56h12v36h-12z" fill="#174F78"/><rect x="4" y="4" width="192" height="140" rx="10" fill="url(#bleu)"/><rect x="4.8" y="4.8" width="190.4" height="138.4" rx="9.4" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.6"/><rect x="11" y="11" width="178" height="126" rx="6" fill="#12354F"/><rect x="13" y="14" width="174" height="122" rx="4.5" fill="url(#tole)"/></g>
<g id="axe"><rect x="-32" y="-12" width="17" height="24" rx="1.5" fill="url(#fini)"/><rect x="-15" y="-10" width="22" height="20" fill="url(#fini)"/><rect x="7" y="-7" width="15" height="14" fill="url(#fini)"/><rect x="22" y="-5" width="10" height="10" rx="1.5" fill="url(#fini)"/></g></defs>
<rect y="-14" width="1180" height="320" fill="url(#mur)"/><path d="M0 262H1180" stroke="#C3D1DC" stroke-width="2"/><g stroke="#E2EAF0" stroke-width="2"><path d="M196-14V262M590-14V262M984-14V262"/></g><rect y="306" width="1180" height="34" fill="url(#sol)"/>
<g fill="#7F93A2" opacity=".4"><ellipse cx="248" cy="314" rx="236" ry="8"/><ellipse cx="660" cy="314" rx="210" ry="6"/><ellipse cx="1020" cy="318" rx="146" ry="7"/></g>
<g fill="url(#acier)"><rect x="512" y="244" width="12" height="66"/><rect x="652" y="244" width="12" height="66"/><rect x="848" y="244" width="12" height="66"/></g>
<rect x="640" y="40" width="22" height="180" fill="url(#bleu)"/><rect x="780" y="120" width="20" height="100" fill="url(#bleu)"/><rect x="764" y="112" width="52" height="40" rx="5" fill="url(#bleu)"/>
<rect x="440" y="218" width="428" height="34" rx="17" fill="url(#tapis)"/><path id="bande" d="M456 219.5H852" stroke="#9FB3C3" stroke-width="3" stroke-dasharray="3 17"/><rect x="462" y="228" width="384" height="15" rx="2" fill="url(#bleu)"/><g fill="#7F93A2" stroke="#22303B" stroke-width="3"><circle cx="851" cy="235" r="9"/></g>
<g id="verin"><rect x="784" y="150" width="12" height="30" fill="url(#acier)"/><rect x="768" y="178" width="44" height="10" rx="2" fill="#2B3B48"/></g>
<rect x="924" y="238" width="10" height="74" fill="#8797A4"/><path d="M860 226Q916 226 1036 380" fill="none" stroke="#174F78" stroke-width="15"/><path d="M860 220Q918 220 1041 376" fill="none" stroke="#6BA6CE" stroke-width="3"/>
<g id="vol"></g>
<g id="palp"><rect x="645" y="150" width="12" height="26" fill="url(#acier)"/><circle cx="651" cy="178" r="4.5" fill="#D35400"/></g><rect x="610" y="126" width="82" height="34" rx="5" fill="url(#bleu)"/><path d="M618 133h66" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
<rect x="554" y="16" width="194" height="100" rx="8" fill="#22384A"/><rect x="561" y="23" width="180" height="86" rx="4" fill="#0D1C29"/><text id="lu" x="700" y="62" text-anchor="end" font-size="35" fill="#fff">–</text><text x="706" y="62" font-size="15" fill="#B9CAD7">mm</text><path d="M575 91H727" stroke="#55707F" stroke-width="3" stroke-linecap="round"/><path d="M613 91H689" stroke="#6BA6CE" stroke-width="7"/><path d="M613 82v18M689 82v18M651 85v12" stroke="#fff" stroke-width="2"/><path id="cur" d="M0 88l-7-11h14z" fill="#fff" transform="translate(651)"/>
<rect x="1080" y="196" width="10" height="116" fill="#8797A4"/><rect x="1014" y="122" width="142" height="84" rx="8" fill="#22384A"/><rect x="1021" y="129" width="128" height="70" rx="4" fill="#0D1C29"/><text x="1085" y="161" text-anchor="middle" fill="#fff" font-size="26" id="nc">Lot 1</text><text x="1085" y="187" text-anchor="middle" fill="#B9CAD7" font-size="18" id="nd">0 sur 50</text>
<path d="M716 262H864V296H716z" fill="#4A0D0D"/><g id="tas2"></g><g id="vol2"></g><path d="M716 290H864L860 326H720z" fill="url(#rouge)"/><path d="M711 260h10v34h-10zM859 260h10v34h-10z" fill="url(#rouge)"/><text x="790" y="315" text-anchor="middle" fill="#fff" font-size="22" id="nr">Rebuts 0</text>
<g><rect x="414" y="10" width="14" height="28" rx="3" fill="#8797A4"/><rect id="f1" x="411" y="0" width="20" height="13" rx="3" fill="#8A5A3C"/><rect id="f2" x="411" y="13" width="20" height="13" fill="#4E6E60"/></g>
<rect x="28" y="34" width="440" height="274" rx="10" fill="url(#tole)" stroke="#9FB3C3"/><path d="M28 258H468V298a10 10 0 0 1-10 10H38a10 10 0 0 1-10-10z" fill="url(#bleu)"/><path d="M40 268H456" stroke="#fff" stroke-opacity=".25" stroke-width="2"/><path d="M354 46V250" stroke="#B4C4D0" stroke-width="2"/><path d="M456 196h12v36h-12z" fill="#2B3B48"/>
<rect x="56" y="64" width="294" height="182" rx="9" fill="#8FA3B3"/><rect x="66" y="74" width="274" height="162" rx="4" fill="url(#nuit)"/>
<g clip-path="url(#cv)"><path d="M120 74H290L330 236H80z" fill="url(#lum)"/><rect x="120" y="75" width="170" height="5" rx="2" fill="#F1FAFF"/><path d="M66 222H340V236H66z" fill="#4B5F6E"/>
<rect x="60" y="112" width="50" height="86" fill="url(#acier)"/><rect x="106" y="103" width="46" height="104" rx="4" fill="url(#acier)"/><g id="rain" fill="#2B3B48"></g><g id="mors" fill="url(#acier)" stroke="#3C4954"></g>
<g clip-path="url(#cb)"><rect x="152" y="131" width="156" height="48" fill="url(#brut)"/></g><g clip-path="url(#cf)"><rect x="196" y="134" width="40" height="42" fill="url(#fini)"/><rect x="236" y="140" width="40" height="30" fill="url(#fini)"/><rect x="276" y="145" width="32" height="20" fill="url(#fini)"/></g><path id="refl" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
<g id="eau" fill="none" stroke="#BFE3FA" stroke-width="3" stroke-linecap="round" stroke-dasharray="9 5" opacity="0"><path d="M26-52Q14-24 1-3"/><path d="M32-50Q22-18 5 5"/></g><g id="copeaux" fill="none" stroke="#F6C768" stroke-width="2.4" stroke-linecap="round"></g>
<g id="outil"><rect x="-12" y="-150" width="74" height="98" rx="4" fill="url(#acier)"/><path d="M2-56h20v38L8-8 2-14z" fill="#33434F"/><path d="M0 0L13-5 9-19-3-15z" fill="#E9B44C" stroke="#7A4C10"/></g>
<path d="M66 74H150L96 236H66zM176 74H196L142 236H122z" fill="#fff" opacity=".07"/></g>
<rect x="334" y="136" width="8" height="42" rx="3" fill="#E4EBF0" stroke="#7F93A2"/>
<rect x="366" y="64" width="90" height="116" rx="6" fill="#D7E1E8" stroke="#A9BAC7"/><rect x="374" y="72" width="74" height="54" rx="3" fill="#0D1C29"/><text id="hr" x="411" y="99" text-anchor="middle" font-size="20" fill="#fff">08h00</text><rect x="382" y="110" width="58" height="6" rx="3" fill="#2F4C62"/><rect id="av" x="382" y="110" width="0" height="6" rx="3" fill="#E27A32"/><g fill="#fff" stroke="#A9BAC7"><rect x="375" y="136" width="13" height="13" rx="2"/><rect x="393" y="136" width="13" height="13" rx="2"/><rect x="375" y="155" width="13" height="13" rx="2"/><rect x="393" y="155" width="13" height="13" rx="2"/></g><circle cx="431" cy="152" r="14" fill="#F2C76B"/><circle cx="431" cy="152" r="9.5" fill="url(#orange)"/></svg>`;
const sc=$('sc'),pos=(e,x,y,s=1,r=0)=>e.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s})`),neuf=(p,n,h)=>{for(let i=0;i<n;i++){const g=document.createElementNS(NS,h[0]);for(const k in h[1])g.setAttribute(k,h[1][k]);p.appendChild(g)}return[...p.children]};
const vol=neuf($('vol'),26,['use',{href:'#axe',visibility:'hidden'}]),vol2=neuf($('vol2'),12,['use',{href:'#axe',visibility:'hidden'}]),mors=neuf($('mors'),3,['rect',{x:150,width:26,rx:2}]),rain=neuf($('rain'),3,['rect',{x:112,width:34,rx:1}]),cop=neuf($('copeaux'),12,['path',{d:'M-5 0q5-8 9 0t-4 5'}]);
let th=0,cam=0,vue=0,dernier=0,raf=0;
function tasser(){const nr=bacs.flat().filter(q=>q.m&&!ok(q.v)).length,p=(g,n,x0,pasx,parL,y0,py,e)=>{let s='';for(let i=0;i<n;i++)s+=`<use href="#axe" transform="translate(${x0+(i%parL)*pasx+(Math.floor(i/parL)%2)*8} ${y0-Math.floor(i/parL)*py}) scale(${e})"/>`;$(g).innerHTML=s};p('tas2',Math.min(nr,4),762,46,2,283,12,.62);$('nr').textContent='Rebuts '+nr;plateaux()}
// un bac par lot : le plateau a une place par pièce, remplie dans l'ordre de production (q.m : pièce mesurée)
let gab='',cel=[];
function plateaux(){const N=P.lot,g=P.nb+' '+N,ul=$('bacs');if(g!==gab){gab=g;let C=1,t=0;for(let c=1;c<=N;c++){const k=Math.min(168/c,114/Math.ceil(N/c),30);if(k>t+EPS){t=k;C=c}}const Li=Math.ceil(N/C),r=t*.42,xy=j=>[100+(j%C-(C-1)/2)*t,75+(Math.floor(j/C)-(Li-1)/2)*t];
  let trous='',pl='';for(let j=0;j<N;j++){const[x,y]=xy(j);trous+=`M${(x-r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2*r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2*r).toFixed(2)} 0`;pl+=`<use transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r/10).toFixed(3)})"/>`}
  ul.innerHTML=Array.from({length:P.nb},(_,i)=>`<li><svg viewBox="0 0 200 150" aria-hidden="true"><use href="#bac"/><path class="trous" d="${trous}"/>${pl}</svg><b>Lot ${i+1}</b><span class="h">${heure(i+1)}</span><span class="q"></span></li>`).join('');cel=[...ul.children].map(e=>({e,q:e.querySelector('.q'),p:[...e.querySelectorAll('svg>use')].slice(1),s:[]}))}
 const cours=prod?Math.max(0,cel.findIndex((c,i)=>(bacs[i]||[]).length<N)):-1;
 cel.forEach((c,i)=>{const b=bacs[i]||[],nr=b.filter(q=>q.m&&!ok(q.v)).length,nv=b.length-c.s.filter(Boolean).length;let d=0;
  c.p.forEach((e,j)=>{const q=b[j],s=!q?'':!q.m?'tete':ok(q.v)?'tete-m':'manque';if(s===(c.s[j]||''))return;e.style.transitionDelay=s&&!c.s[j]&&prod?Math.round(d++*Math.min(26,300/nv))+'ms':'';c.s[j]=s;if(s)e.setAttribute('href','#'+s);e.classList.toggle('la',!!s)});
  const t=!b.length?'Vide':b.length<N?b.length+' sur '+N:nr?`<em>${nr} rebut${nr>1?'s retirés':' retiré'}</em>`:N+' pièces';if(c.t!==t)c.q.innerHTML=c.t=t;c.e.classList.toggle('encours',i===cours)});
 const k=cours>=0?cours:Math.max(0,bacs.length-1),b=bacs[k]||[],bon=N-b.filter(q=>q.m&&!ok(q.v)).length;$('nc').textContent='Lot '+(k+1);$('nd').textContent=b.length<N?b.length+' sur '+N:bon+(bon>1?' pièces':' pièce');
 if(k!==plateaux.k&&ul.scrollWidth>ul.clientWidth+2&&cel[k]){plateaux.k=k;ul.scrollTo({left:cel[k].e.offsetLeft-ul.clientWidth/2+cel[k].e.offsetWidth/2,behavior:calme?'auto':'smooth'})}}
function afficher(v,on){$('lu').textContent=v==null?'–':f(v);const o=v==null||ok(v);$('lu').setAttribute('fill',o?'#fff':'#FF7B73');$('cur').setAttribute('transform',`translate(${v==null?651:651+borne((v-P.cible)/P.tol,-2,2)*38})`);$('cur').setAttribute('fill',o?'#fff':'#FF7B73')}
function tourner(u,on){// u : avancement de l'usinage, 0 à 1
 for(let k=0;k<3;k++){const t=th+k*2.094,s=Math.sin(t),c=Math.cos(t),h=6+14*Math.abs(c);mors[k].setAttribute('y',(155+36*s-h/2).toFixed(1));mors[k].setAttribute('height',h.toFixed(1));mors[k].setAttribute('opacity',c>-.25?1:0);const hr=1+9*Math.max(0,c);rain[k].setAttribute('y',(155+48*s-hr/2).toFixed(1));rain[k].setAttribute('height',hr.toFixed(1));rain[k].setAttribute('opacity',c>0?1:0)}
 const coupe=u>.12&&u<.86,x=u<.12?330-22*(u/.12):u<.86?308-112*(u-.12)/.74:196+134*(u-.86)/.14,ra=v=>v>276?10:v>236?15:21,y=u<.12?155-60+50*(u/.12):u<.86?155-ra(x):134-39*Math.min(1,(u-.86)/.05);
 pos($('outil'),x,y);const fx=u<.12?330:u<.86?x:196;$('cfr').setAttribute('x',fx);$('cbr').setAttribute('width',Math.max(0,fx-100));const ry=155+19*Math.sin(th*1.3);$('refl').setAttribute('d',on&&Math.cos(th*1.3)>0?`M178 ${ry.toFixed(1)}H${Math.max(178,Math.min(fx,308)-2).toFixed(1)}`:'');
 $('eau').setAttribute('opacity',on&&coupe?.75:0);$('eau').setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`);$('eau').setAttribute('stroke-dashoffset',(-th*9).toFixed(1));
 cop.forEach((e,i)=>{if(!on||!coupe){e.setAttribute('opacity',0);return}const p=(th*.11+i/12)%1,w=i%3-1;pos(e,x-6-(26+18*w)*p,y-(24+10*w)*p+128*p*p,1-.3*p,p*620+i*40);e.setAttribute('opacity',p>.92?0:1)})}
function chemin(t,bon,file){// t : trajet de la pièce après la machine, 0 à 1 ; file : sans arrêt sous le capteur
 if(file&&t<.74)return[430+360*t/.74,206,.95,0];if(t<.4)return[430+221*t/.4,206,.95,0];if(t<.54)return[651,206,.95,0];if(t<.74)return[651+139*(t-.54)/.2,206,.95,0];
 if(!bon){const p=borne((t-.76)/.2,0,1);return[790,206+76*p*p,.95-.2*p,0]}if(t<.84)return[790+74*(t-.74)/.1,206,.95,0];const p=(t-.84)/.16,q=1-p;return[864*q*q+2*924*p*q+1052*p*p,206*q*q+2*206*p*q+372*p*p,.95,Math.atan2(166*p,60*q+128*p)*180/Math.PI]}
function image(ts){raf=0;const dt=Math.min(60,ts-(dernier||ts));dernier=ts;let suivi=null,palp=0,ver=0,u=0,usine=false;let iv=0,ir=0;const act=[];
 if(prod&&!prod.pause){prod.t+=dt;th+=dt*.021}
 if(prod){const{vite,D,t,l}=prod;let k=l.length;if(lots.length&&prod.lu&&t-prod.lu<1500)act.push(4);
  for(let i=prod.i0;i<l.length;i++){const o=l[i],a=(t-o.s-o.c)/D;if(a<0){k=i;u=vite||o.w?(t%700)/700:(t-o.s)/o.c;if(!suivi)suivi=[200];break}
   if(a>=.47&&!o.lu){o.lu=1;if(!o.w){mesurer(o);if(o.j===P.n)prod.lu=t}else if(!vite&&!o.k){afficher(null);$('e1').textContent=`Lot ${o.id}, reste du lot`;$('e2').textContent=o.R+(o.R>1?' pièces sans mesure':' pièce sans mesure')}}
   if(a>=1){if(!o.fini){o.fini=1;ranger(o);tasser();if(o.w&&!vite)rendu()}if(i===prod.i0)prod.i0++;continue}
   act.push(o.w?5:a<.54?2:3);const bon=o.w||ok(o.v),c=chemin(a,bon,vite||o.w),e=!bon&&a>.76?vol2[ir++]:vol[iv++];if(!suivi)suivi=o.w?[651]:c;if(e){e.setAttribute('visibility','visible');pos(e,...c)}
   if(!o.w&&a>.4&&a<.54)palp=Math.max(palp,Math.sin((a-.4)/.14*Math.PI));if(!bon&&a>.74&&a<.9)ver=Math.max(ver,Math.sin((a-.74)/.16*Math.PI))}
  usine=k<l.length;if(usine)act.push(1);  $('bande').setAttribute('stroke-dashoffset',(-t*(vite?.3:.11)%20).toFixed(1));$('hr').textContent=heure(l[Math.min(k,l.length-1)].id);$('av').setAttribute('width',(58*Math.min(1,t/prod.fin)).toFixed(1))}
 for(;iv<vol.length;iv++)vol[iv].setAttribute('visibility','hidden');for(;ir<vol2.length;ir++)vol2[ir].setAttribute('visibility','hidden');
 etapes(prod&&!prod.pause?act:[]);$('palp').setAttribute('transform',`translate(0 ${(12*palp).toFixed(1)})`);$('verin').setAttribute('transform',`translate(0 ${(24*ver).toFixed(1)})`);tourner(u,usine&&!prod.pause);
 $('f2').setAttribute('fill',prod&&!prod.pause?'#3FBF82':'#4E6E60');$('f1').setAttribute('fill',prod&&prod.pause?'#FF8A3D':'#8A5A3C');
 const cible=!suivi?cam:prod.vite?651-vue/2:suivi[0]-vue/2;cam+=(borne(cible,0,1180-vue)-cam)*(dt?.09:0);cam=borne(cam,0,1180-vue);sc.setAttribute('viewBox',`${cam.toFixed(1)} -14 ${vue.toFixed(0)} 354`);
 if(prod&&prod.i0>=prod.l.length)finir();if(prod&&!prod.pause)raf=requestAnimationFrame(image)}
const lancer=()=>{if(!raf){dernier=0;raf=requestAnimationFrame(image)}};
function mesurer(o,muet){data.push(o.v);if(o.j===P.n){const l=lot(o.id,data.slice(-P.n));l.N=P.n+o.R;lots.push(l)}if(muet)return;afficher(o.v);$('e1').textContent=`Lot ${o.id}, pièce ${o.j} sur ${P.n}`;$('e2').textContent=`${f(o.v)} mm, ${ok(o.v)?'conforme':'non conforme'}`;rendu()}
// un lot : n pièces mesurées, puis le reste, réparti sur q axes à l'écran (w : cotes jamais mesurées)
function fournee(id,q){const o=[],v=()=>+normale(P.cible+P.centre,P.sigma).toFixed(3),R=P.lot-P.n;for(let j=1;j<=P.n;j++)o.push({id,j,v:v(),R});q=Math.min(q,R);for(let k=0;k<q;k++)o.push({id,k,R,w:Array.from({length:Math.floor(R*(k+1)/q)-Math.floor(R*k/q)},v)});return o}
function ranger(o){const b=bacs[o.id-1]||(bacs[o.id-1]=[]);if(o.w){lots[o.id-1].reste.push(...o.w);b.push(...o.w.map(v=>({v})))}else b.push({v:o.v,m:1})}
function remplir(k){for(let i=0;i<k;i++)fournee(lots.length+1,1).forEach(o=>{if(!o.w)mesurer(o,true);ranger(o)});tasser();if(lots.length){afficher(data[data.length-1]);$('hr').textContent=heure(lots.length)}}
function finir(){prod=null;afficher(data[data.length-1]);$('e1').textContent=`Lot ${lots.length} terminé`;$('e2').textContent='';tasser();rendu();$('dit').textContent=`${lots.length} lot${lots.length>1?'s':''}. Cp ${$('cp').textContent}, Cpk ${$('cpk').textContent}.`}
function produire(n){if(prod||lots.length>=P.nb)return;n=Math.min(n,P.nb-lots.length);if(calme){remplir(n);finir();return}
 const l=[],id=lots.length,vite=n>1,cm=vite?borne(900/P.n,110,180):borne(4500/P.n,700,1500);let s=0;for(let i=1;i<=n;i++)l.push(...fournee(id+i,vite?3:8));l.forEach(o=>{o.s=s;o.c=!o.w?cm:vite?180:o.k?360:950;s+=o.c});
 prod={l,t:0,i0:0,fin:s,vite,D:vite?1200:2700,pause:false};tasser();rendu();lancer()}
function zero(){prod=null;lots=[];data=[];bacs=[];cam=0;tasser();afficher(null);$('hr').textContent='08h00';$('av').setAttribute('width',0);$('e1').textContent='Machine à l’arrêt';$('e2').textContent='';$('dit').textContent='';rendu();lancer()}
// nombre de lots : les lots déjà produits restent. Tailles : ils sont refaits avec les nouvelles tailles
function tailles(){const N=Number($('p-l').value),n=Number($('p-n').value),B=Number($('p-b').value),bB=Number.isInteger(B)&&B>=1&&B<=NMAX,bn=Number.isInteger(n)&&n>=2&&n<=10,bN=Number.isInteger(N)&&N>=2&&N<=LMAX,bg=!bn||!bN||N>=n;$('p-n').setAttribute('aria-invalid',!bn||!bg);$('p-l').setAttribute('aria-invalid',!bN||!bg);$('p-b').setAttribute('aria-invalid',!bB);faux=!(bB&&bn&&bN&&bg);
 $('err-l').textContent=!bB?`Produisez de 1 à ${NMAX} lots.`:!bn?'Prélevez de 2 à 10 pièces.':!bN?`Indiquez un lot de 2 à ${LMAX} pièces.`:!bg?'Le prélèvement ne peut pas dépasser la taille du lot.':'';if(faux){rendu();return}
 if(B!==P.nb){P.nb=B;if(prod||lots.length>B){prod=null;lots=lots.filter(l=>l.v.length+l.reste.length>=l.N).slice(0,B);bacs=bacs.slice(0,lots.length);data=lots.flatMap(l=>l.v);afficher(data[data.length-1]);$('e1').textContent=`Machine à l’arrêt, ${lots.length} lot${lots.length>1?'s produits':' produit'}`;$('e2').textContent='';$('hr').textContent=heure(lots.length);lancer()}tasser()}
 if(n===P.n&&N===P.lot){rendu();return}
 const k=lots.length;P.n=n;P.lot=N;zero();if(k){remplir(k);$('e1').textContent=`${k} lot${k>1?'s refaits':' refait'} avec ces tailles`;rendu()}}
function lire(){const c=parseFloat($('p-c').value),t=parseFloat($('p-t').value),bc=isFinite(c),bt=isFinite(t)&&t>0;$('p-c').setAttribute('aria-invalid',!bc);$('p-t').setAttribute('aria-invalid',!bt);$('err').textContent=bc?bt?'':'Indiquez une tolérance plus grande que 0.':'Indiquez une cible en mm.';if(bc)P.cible=c;if(bt)P.tol=t;P.centre=+$('p-o').value;P.sigma=+$('p-s').value;$('o-o').textContent=(P.centre>0?'+':'')+f(P.centre)+' mm';$('o-s').textContent=f(P.sigma)+' mm';
 document.querySelectorAll('[data-cas]').forEach(b=>{const[s,o]=cas(b);b.setAttribute('aria-pressed',Math.abs(s-P.sigma)<1e-6&&Math.abs(o-P.centre)<1e-6)});tasser();if(data.length)afficher(data[data.length-1]);apercu();rendu()}
const cas=b=>{const[s,o]=b.dataset.cas.split(' ').map(Number);return[borne(Math.round(P.tol*s*1000)/1000,.001,.05),borne(Math.round(P.tol*o*200)/200,-.1,.1)]};
document.querySelectorAll('[data-cas]').forEach(b=>b.onclick=()=>{const[s,o]=cas(b);$('p-s').value=s;$('p-o').value=o;lire()});
for(const i of['p-c','p-t','p-o','p-s'])$(i).addEventListener('input',lire);for(const i of['p-l','p-n','p-b'])$(i).addEventListener('input',tailles);$('un').onclick=()=>produire(1);$('tous').onclick=()=>produire(NMAX);$('zero').onclick=zero;$('pause').onclick=()=>{if(!prod)return;prod.pause=!prod.pause;rendu();lancer()};
for(const i of['gx','gr','gh']){const g=$(i),b=document.createElement('div');b.className='bulle';b.hidden=true;g.parentNode.appendChild(b);g.addEventListener('pointermove',e=>{const t=e.target.getAttribute&&e.target.getAttribute('data-t');if(!t){b.hidden=true;return}b.textContent=t;b.hidden=false;const r=g.parentNode.getBoundingClientRect();let x=e.clientX-r.left+14;if(x+b.offsetWidth>r.width)x=Math.max(0,x-b.offsetWidth-28);b.style.left=x+'px';b.style.top=e.clientY-r.top-b.offsetHeight-10+'px'});g.addEventListener('pointerleave',()=>{b.hidden=true})}
const taille=()=>{const w=$('scene').clientWidth;if(!w)return;vue=w>=620?1180:Math.max(400,w*1.25);lire();lancer()};let w0=0;new ResizeObserver(()=>{const w=$('scene').clientWidth;if(w!==w0){w0=w;taille()}}).observe($('scene'));
// à l'ouverture, six lots sont déjà produits
remplir(6);$('e1').textContent='Machine à l’arrêt, 6 lots produits';
window.capa={calcul,lot,classes,cdf,produire,avance:ms=>{for(let i=0;i<ms;i+=16){if(raf)cancelAnimationFrame(raf);dernier=dernier||1;image(dernier+16)}},etat:()=>({lots,data,bacs,prod,P})};
})();

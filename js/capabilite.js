// Simulateur de capabilité, carte X̄ / R, prélèvements de 3 pièces. Aucune bibliothèque.
(function(){'use strict';
var D2=1.693,D4=2.574,A2=1.023,MAX=30,EPS=1e-9;
var $=function(i){return document.getElementById(i)};
var P={cible:1,tol:.05,centre:0,sigma:.02},lots=[],data=[],file=[],actif=false,horloge=0,compte=0;
var calme=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function f(v,n){return isFinite(v)?v.toFixed(n==null?3:n).replace('.',',').replace('-','\u2212'):'–'}
function normale(m,s){var u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return m+s*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
function erf(x){var s=x<0?-1:1;x=Math.abs(x);var t=1/(1+.3275911*x);return s*(1-((((1.061405429*t-1.453152027)*t+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x))}
function cdf(x,m,s){return .5*(1+erf((x-m)/(s*Math.SQRT2)))}
function heure(id){var t=id*15,m=t%60;return 8+Math.floor(t/60)+'h'+(m<10?'0':'')+m}
function lim(){return{u:P.cible+P.tol,l:P.cible-P.tol}}
function ok(v){var k=lim();return v>=k.l-EPS&&v<=k.u+EPS}
function lot(id,v){var m=(v[0]+v[1]+v[2])/3,r=Math.max.apply(0,v)-Math.min.apply(0,v);return{id:id,v:v,m:m,r:r,s:r/D2}}
function calcul(vals,ls,u,l){var n=vals.length;if(n<2)return null;var m=vals.reduce(function(a,b){return a+b},0)/n,t=vals.slice().sort(function(a,b){return a-b}),k=n>>1;
 var so=Math.sqrt(vals.reduce(function(a,b){return a+(b-m)*(b-m)},0)/(n-1)),o={n:n,m:m,med:n%2?t[k]:(t[k-1]+t[k])/2,et:t[n-1]-t[0],so:so,pp:(u-l)/(6*so),ppk:Math.min(u-m,m-l)/(3*so),bas:cdf(l,m,so)*100,haut:(1-cdf(u,m,so))*100,cp:NaN,cpk:NaN,sw:NaN,rb:NaN};
 if(ls.length){o.rb=ls.reduce(function(a,b){return a+b.r},0)/ls.length;o.xb=ls.reduce(function(a,b){return a+b.m},0)/ls.length;o.sw=o.rb/D2;o.cp=(u-l)/(6*o.sw);o.cpk=Math.min(u-m,m-l)/(3*o.sw)}return o}
// graphiques
function pas(a,b,n){var e=(b-a)/n,p=Math.pow(10,Math.floor(Math.log(e)/Math.LN10)),r=e/p;return(r>5?10:r>2?5:r>1?2:1)*p}
function L(c,x1,y1,x2,y2){return'<line class="'+c+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/>'}
function T(x,y,s,a,c){return'<text x="'+x+'" y="'+y+'"'+(a?' text-anchor="'+a+'"':'')+(c?' class="'+c+'"':'')+'>'+s+'</text>'}
function svg(el,W,H,s,nom){el.innerHTML='<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+nom+'">'+s+'</svg>'}
function carte(el,type,S){var W=el.clientWidth,H=el.clientHeight,G=52,Dr=W<520?46:58,h=12,b=H-28,X=type==='x';
 var ucl,lcl,cl,q=lots.map(function(l){return X?l.m:l.r});
 if(S&&lots.length){cl=X?S.xb:S.rb;ucl=X?S.xb+A2*S.rb:D4*S.rb;lcl=X?S.xb-A2*S.rb:0}
 var a,z;if(X){a=P.cible-P.tol;z=P.cible+P.tol;if(lots.length){a=Math.min.apply(0,lots.map(function(l){return l.m-3*l.s}).concat(lcl));z=Math.max.apply(0,lots.map(function(l){return l.m+3*l.s}).concat(ucl));var e=(z-a)*.04||P.tol;a-=e;z+=e}}else{a=0;z=lots.length?Math.max.apply(0,q.concat(ucl))*1.15||P.tol:P.tol*2}
 var x=function(i){return G+(i-.5)*(W-G-Dr)/MAX},y=function(v){return b-(v-a)/(z-a)*(b-h)},s='',st=pas(a,z,4),dec=Math.max(3,Math.ceil(-Math.log(st)/Math.LN10-EPS));
 for(var v=Math.ceil(a/st-EPS)*st;v<=z+EPS;v+=st)s+=L('g-gr',G,y(v),W-Dr,y(v))+T(G-8,y(v)+5,f(v,dec),'end');
 var saut=W<520?8:4;for(var i=saut;i<=MAX;i+=saut)s+=T(x(i),H-6,heure(i),'middle');s+=L('g-ax',G,b,W-Dr,b);
 if(X&&lots.length){s+='<clipPath id="zx"><rect x="'+G+'" y="'+h+'" width="'+(W-G-Dr)+'" height="'+(b-h)+'"/></clipPath><g clip-path="url(#zx)">';var lg=(W-G-Dr)/MAX*.48;lots.forEach(function(l){if(!l.s)return;var g=[],d=[];for(var k=-3;k<=3;k+=.5){var w=Math.exp(-.5*k*k)*lg,Y=y(l.m+k*l.s);g.push((x(l.id)+w).toFixed(1)+' '+Y.toFixed(1));d.unshift((x(l.id)-w).toFixed(1)+' '+Y.toFixed(1))}s+='<path class="g-v" d="M'+g.concat(d).join('L')+'Z"/>'});s+='</g>'}
 if(cl!=null){s+=L('g-lim',G,y(ucl),W-Dr,y(ucl))+T(W-Dr+6,y(ucl)+5,'LSC','','fort')+L('g-moy',G,y(cl),W-Dr,y(cl))+T(W-Dr+6,y(cl)+5,X?'X\u033F':'R\u0304','','fort');if(X)s+=L('g-lim',G,y(lcl),W-Dr,y(lcl))+T(W-Dr+6,y(lcl)+5,'LIC','','fort')
  s+='<path class="g-l" d="M'+lots.map(function(l,i){return x(l.id).toFixed(1)+' '+y(q[i]).toFixed(1)}).join('L')+'"/>';
  lots.forEach(function(l,i){var o=q[i]>ucl+EPS||(X&&q[i]<lcl-EPS);s+='<circle class="g-p'+(o?' hors':'')+'" cx="'+x(l.id)+'" cy="'+y(q[i])+'" r="5"/>'});
  lots.forEach(function(l,i){var o=q[i]>ucl+EPS||(X&&q[i]<lcl-EPS);s+='<rect fill="transparent" x="'+(x(l.id)-(W-G-Dr)/MAX/2)+'" y="'+h+'" width="'+(W-G-Dr)/MAX+'" height="'+(b-h)+'" data-t="Prélèvement '+heure(l.id)+'\n'+(X?'Moyenne ':'Étendue ')+f(q[i])+' mm'+(o?'\nHors limites de contrôle':'')+'"/>'})}
 svg(el,W,H,s,X?'Carte de contrôle des moyennes':'Carte de contrôle des étendues')}
function classes(vals,u,l){var it=u-l,a=Math.min.apply(0,vals.concat(l-it*.2)),z=Math.max.apply(0,vals.concat(u+it*.2)),w=it/10;[10,5,2,1].some(function(k){w=it/k;return(z-a)/w<=40});if((z-a)/w>40)w=it*Math.ceil((z-a)/it/40);
 var i0=Math.floor((a-l)/w+EPS),i1=Math.ceil((z-l)/w-EPS),c=[];for(var i=i0;i<i1;i++)c.push({a:l+i*w,b:l+(i+1)*w,n:0});
 vals.forEach(function(v){var i=Math.floor((v-l)/w+1e-7);if(Math.abs(v-u)<1e-7)i=Math.ceil((u-l)/w-1e-7)-1;i=Math.max(i0,Math.min(i1-1,i));c[i-i0].n++});return{c:c,w:w}}
function histo(el,S){var W=el.clientWidth,H=el.clientHeight,G=36,Dr=10,h=30,b=H-28,k=lim(),u=k.u,l=k.l,o=classes(data,u,l),c=o.c,w=o.w,a=c[0].a,z=c[c.length-1].b;
 var g=function(v){return S&&S.so?Math.exp(-.5*Math.pow((v-S.m)/S.so,2))/(S.so*Math.sqrt(2*Math.PI))*S.n*w:0},top=Math.max(4,Math.max.apply(0,c.map(function(q){return q.n})),S?g(S.m):0)*1.08;
 var x=function(v){return G+(v-a)/(z-a)*(W-G-Dr)},y=function(n){return b-n/top*(b-h)},s='',st=Math.max(1,pas(0,top,4));
 for(var n=0;n<=top;n+=st)s+=L(n?'g-gr':'g-ax',G,y(n),W-Dr,y(n))+T(G-8,y(n)+5,Math.round(n),'end');
 var sx=pas(a,z,W<520?3:7),dx=Math.max(2,Math.ceil(-Math.log(sx)/Math.LN10-EPS));for(var v=Math.ceil(a/sx-EPS)*sx;v<=z+EPS;v+=sx)if(x(v)>G+14&&x(v)<W-20)s+=T(x(v),H-6,f(v,dx),'middle');
 c.forEach(function(q){if(!q.n)return;var X=x(q.a)+1,B=Math.max(1,x(q.b)-x(q.a)-2),Y=y(q.n),r=Math.min(4,B/2,b-Y),hors=q.b<=l+EPS||q.a>=u-EPS;s+='<path class="g-b'+(hors?' hors':'')+'" d="M'+X+' '+b+'V'+(Y+r)+'q0 '+-r+' '+r+' '+-r+'h'+(B-2*r)+'q'+r+' 0 '+r+' '+r+'V'+b+'Z"/>'});
 if(S&&S.so){var tr=function(p,q){var d=[];for(var i=0;i<=60;i++){var t=p+(q-p)*i/60;d.push(x(t).toFixed(1)+' '+y(g(t)).toFixed(1))}return d.join('L')};
  if(a<l)s+='<path class="g-q" d="M'+x(a)+' '+b+'L'+tr(a,l)+'L'+x(l)+' '+b+'Z"/>';if(z>u)s+='<path class="g-q" d="M'+x(u)+' '+b+'L'+tr(u,z)+'L'+x(z)+' '+b+'Z"/>';s+='<path class="g-c" d="M'+tr(a,z)+'"/>'}
 [[l,'LSL'],[u,'USL']].forEach(function(q){s+=L('g-lim',x(q[0]),h-8,x(q[0]),b)+T(x(q[0]),14,q[1],'middle','fort')});s+=L('g-moy',x(P.cible),h-8,x(P.cible),b)+T(x(P.cible),14,'Cible','middle','fort');
 c.forEach(function(q){s+='<rect fill="transparent" x="'+x(q.a)+'" y="'+h+'" width="'+(x(q.b)-x(q.a))+'" height="'+(b-h)+'" data-t="De '+f(q.a)+' à '+f(q.b)+' mm\n'+q.n+(q.n>1?' pièces':' pièce')+'"/>'});
 svg(el,W,H,s,'Histogramme des pièces mesurées et courbe de Gauss')}
function niveau(v){return!isFinite(v)?'En attente':v>=1.33?'Capable':v>=1?'Limite':'Non capable'}
function rendu(){var k=lim(),S=calcul(data,lots,k.u,k.l),fini=lots.length>=MAX;
 $('usl').textContent=f(k.u);$('lsl').textContent=f(k.l);$('cib').textContent=f(P.cible);
 ['cp','cpk','pp','ppk'].forEach(function(i){var v=S?S[i]:NaN;$(i).textContent=f(v,2);$(i+'t').textContent=niveau(v)});
 $('nok').textContent=S?f(S.bas+S.haut,2)+' %':'–';
 var R=data.filter(function(v){return!ok(v)}).length;
 [['v-n',data.length],['v-r',R],['v-m',S&&f(S.m)],['v-med',S&&f(S.med)],['v-et',S&&f(S.et)],['v-rb',S&&f(S.rb)],['v-sw',S&&f(S.sw,4)],['v-so',S&&f(S.so,4)],['v-b',S&&f(S.bas,2)+' %'],['v-h',S&&f(S.haut,2)+' %']].forEach(function(q){$(q[0]).textContent=q[1]==null||q[1]===false?'–':q[1]});
 $('un').disabled=actif||fini;$('tous').disabled=actif||fini;$('un').textContent=fini?'Terminé (30/30)':'1 Lot (3 pcs)';$('zero').disabled=!data.length&&!actif;
 carte($('gx'),'x',S);carte($('gr'),'r',S);histo($('gh'),S);
 $('lignes').innerHTML=lots.map(function(l){return'<tr><td>'+heure(l.id)+'</td>'+l.v.map(function(v){return'<td>'+f(v)+(ok(v)?'':' (hors tolérance)')+'</td>'}).join('')+'<td>'+f(l.m)+'</td><td>'+f(l.r)+'</td></tr>'}).join('')||'<tr><td colspan="6">Aucun prélèvement pour l’instant.</td></tr>'}
// production
function piece(o){data.push(o.v);if(o.j===3)lots.push(lot(o.id,data.slice(-3)));$('e1').textContent='Prélèvement '+heure(o.id)+', pièce '+o.j+' sur 3';$('e2').textContent=f(o.v)+' mm, '+(ok(o.v)?'conforme':'non conforme')}
function suite(d){var o=file.shift();if(!o){actif=false;$('tour').classList.remove('on');rendu();$('dit').textContent=lots.length+(lots.length>1?' prélèvements terminés. ':' prélèvement terminé. ')+'Cp '+$('cp').textContent+', Cpk '+$('cpk').textContent+'.';return}
 $('tour').classList.add('on');horloge=setTimeout(function(){piece(o);$('tour').classList.remove('on');rendu();horloge=setTimeout(function(){suite(d)},d*.3)},d*.7)}
function produire(n){if(actif||lots.length>=MAX)return;n=Math.min(n,MAX-lots.length);var id=lots.length;for(var i=1;i<=n;i++)for(var j=1;j<=3;j++)file.push({id:id+i,j:j,v:+normale(P.cible+P.centre,P.sigma).toFixed(3)});
 if(calme){file.forEach(piece);file=[];suite(0);return}actif=true;rendu();suite(n>1?70:600)}
function zero(){clearTimeout(horloge);file=[];lots=[];data=[];actif=false;$('tour').classList.remove('on');$('e1').textContent='Machine à l’arrêt';$('e2').textContent='';$('dit').textContent='';rendu()}
function lire(){var c=parseFloat($('p-c').value),t=parseFloat($('p-t').value),bc=isFinite(c),bt=isFinite(t)&&t>0;$('p-c').setAttribute('aria-invalid',!bc);$('p-t').setAttribute('aria-invalid',!bt);$('err').textContent=bc?bt?'':'Indiquez une tolérance plus grande que 0.':'Indiquez une cible en mm.';if(bc)P.cible=c;if(bt)P.tol=t;P.centre=+$('p-o').value;P.sigma=+$('p-s').value;$('o-o').textContent=(P.centre>0?'+':'')+f(P.centre);$('o-s').textContent='σ = '+f(P.sigma);rendu()}
['p-c','p-t','p-o','p-s'].forEach(function(i){$(i).addEventListener('input',lire)});$('un').onclick=function(){produire(1)};$('tous').onclick=function(){produire(MAX)};$('zero').onclick=zero;
['gx','gr','gh'].forEach(function(i){var g=$(i),b=document.createElement('div');b.className='bulle';b.hidden=true;g.parentNode.appendChild(b);
 g.addEventListener('pointermove',function(e){var t=e.target.getAttribute&&e.target.getAttribute('data-t');if(!t){b.hidden=true;return}b.textContent=t;b.hidden=false;var r=g.parentNode.getBoundingClientRect(),x=e.clientX-r.left+14;if(x+b.offsetWidth>r.width)x=Math.max(0,x-b.offsetWidth-28);b.style.left=x+'px';b.style.top=e.clientY-r.top-b.offsetHeight-10+'px'});g.addEventListener('pointerleave',function(){b.hidden=true})});
var w0=0;addEventListener('resize',function(){var w=$('gx').clientWidth;if(w!==w0){w0=w;rendu()}});
window.capa={calcul:calcul,lot:lot,classes:classes,cdf:cdf};lire();
})();

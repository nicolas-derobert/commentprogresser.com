// Menu, recherche de fiche et courbe de Gauss : aucune bibliothèque
(function(){
var d=document,menu=d.getElementById('menu'),burger=d.querySelector('.burger'),bs=menu?[].slice.call(menu.querySelectorAll('button')):[];
d.documentElement.classList.add('js');
function ferme(sauf){bs.forEach(function(b){if(b!==sauf)b.setAttribute('aria-expanded','false')})}
bs.forEach(function(b){b.addEventListener('click',function(){var o=b.getAttribute('aria-expanded')==='true';ferme(b);b.setAttribute('aria-expanded',String(!o))})});
if(burger)burger.addEventListener('click',function(){var o=menu.classList.toggle('ouvert');burger.setAttribute('aria-expanded',String(o));if(!o)ferme()});
d.addEventListener('click',function(e){if(!e.target.closest('.tete'))ferme()});
d.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var b=bs.filter(function(x){return x.getAttribute('aria-expanded')==='true'})[0];if(b){ferme();b.focus()}else if(menu&&menu.classList.contains('ouvert')){burger.click();burger.focus()}});

// page « Toutes les fiches »
var q=d.getElementById('q');
if(q){var net=function(t){return t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()};
q.addEventListener('input',function(){var m=net(q.value.trim()).split(/\s+/),n=0;
d.querySelectorAll('.index [data-r]').forEach(function(r){var vr=0;r.querySelectorAll('.grp>div').forEach(function(g){var vg=0,tg=net(g.querySelector('h3').textContent);g.querySelectorAll('li').forEach(function(l){var t=net(l.textContent+' '+(l.dataset.m||''))+' '+tg,ok=m.every(function(x){return t.indexOf(x)>-1});l.hidden=!ok;if(ok){vg++;n++}});g.hidden=!vg;vr+=vg});r.hidden=!vr});
d.querySelector('.rien').hidden=n>0})}

// courbe de Gauss réglable
var c=d.querySelector('.courbe'),mo=d.getElementById('g-moyenne'),ec=d.getElementById('g-ecart');
if(c&&mo&&ec){var X=function(z){return 400+(z-50)*80},f=function(x,n){return x.toFixed(n).replace('.',',')},s='\u00a0';
var trace=function(){var m=+mo.value,e=+ec.value,H=187.5/e,Y=function(z){return 300-H*Math.exp(-Math.pow((z-m)/e,2)/2)};
var t=function(a,b,n){var p='';for(var i=0;i<=n;i++){var z=a+(b-a)*i/n;p+=(i?'L':'M')+X(z).toFixed(1)+' '+Y(z).toFixed(1)}return p},z=function(k){return t(m-k*e,m+k*e,50)+'L'+X(m+k*e).toFixed(1)+' 300L'+X(m-k*e).toFixed(1)+' 300Z'};
c.querySelector('.ligne').setAttribute('d',t(45.4,54.6,92));c.querySelector('.z1').setAttribute('d',z(1));c.querySelector('.z2').setAttribute('d',z(2));c.querySelector('.moyenne').setAttribute('d','M'+X(m).toFixed(1)+' 300V'+(300-H).toFixed(1));
d.getElementById('o-moyenne').textContent=f(m,1)+s+'mm';d.getElementById('o-ecart').textContent=f(e,2)+s+'mm';
d.getElementById('g-phrase').textContent='68'+s+'% des pièces mesurent entre '+f(m-e,2)+' et '+f(m+e,2)+s+'mm.'};
mo.addEventListener('input',trace);ec.addEventListener('input',trace);trace()}
})();

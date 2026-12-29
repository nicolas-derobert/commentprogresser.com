// Menu, recherche de fiche et courbe de Gauss : aucune bibliothèque
(function(){
var d=document,menu=d.getElementById('menu'),burger=d.querySelector('.burger'),bs=menu?[].slice.call(menu.querySelectorAll('button')):[];
d.documentElement.classList.add('js');
function ferme(sauf){bs.forEach(function(b){if(b!==sauf)b.setAttribute('aria-expanded','false')})}
bs.forEach(function(b){b.addEventListener('click',function(){var o=b.getAttribute('aria-expanded')==='true';ferme(b);b.setAttribute('aria-expanded',String(!o))})});
if(burger)burger.addEventListener('click',function(){var o=menu.classList.toggle('ouvert');burger.setAttribute('aria-expanded',String(o));if(!o)ferme()});
d.addEventListener('click',function(e){if(!e.target.closest('.tete'))ferme()});
d.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var b=bs.filter(function(x){return x.getAttribute('aria-expanded')==='true'})[0];if(b){ferme();b.focus()}else if(menu&&menu.classList.contains('ouvert')){burger.click();burger.focus()}});

// onglets d'une fiche : #onglet, ou #titre situé dans un onglet
var no=d.querySelector('.onglets');
if(no){var lo=[].slice.call(no.querySelectorAll('a')),pans=[].slice.call(d.querySelectorAll('.pan')),duo=d.querySelector('.duo');
var ouvre=function(id){var p=d.getElementById(id);if(!p||pans.indexOf(p)<0)p=pans[0];pans.forEach(function(x){x.hidden=x!==p});duo.hidden=p.hasAttribute('data-large');lo.forEach(function(a){if(a.getAttribute('href')==='#'+p.id){a.setAttribute('aria-current','true');no.scrollLeft=a.offsetLeft-no.clientWidth/2+a.offsetWidth/2}else a.removeAttribute('aria-current')});return p};
var route=function(debut){var h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}var e=h&&d.getElementById(h),p=e&&e.closest('.pan');ouvre(p?p.id:'');if(e&&p!==e&&p)e.scrollIntoView();else if(!debut||(p&&h)){var y=no.parentNode.getBoundingClientRect().top+scrollY;if(scrollY>y||(p&&debut))scrollTo({top:y-1,behavior:'instant'})}};
lo.forEach(function(a){if(a.getAttribute('href').charAt(0)==='#')a.addEventListener('click',function(e){e.preventDefault();if(location.hash!==a.hash)history.pushState(null,'',a.hash);route()})});
d.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash&&a.hash)setTimeout(route,0)});
addEventListener('hashchange',function(){route()});addEventListener('popstate',function(){route()});route(true)
// invite : les onglets bougent une fois, puis une bulle montre l'outil (ou la suite du cours) tant que le visiteur n'a pas utilisé d'onglet
var bar=no.parentNode,vise=no.querySelector('.o-outil')||lo[1],bul=null,vu=function(){try{return localStorage.getItem('cp-onglets')}catch(e){return null}},su=function(){try{localStorage.setItem('cp-onglets','1')}catch(e){}};
var cache=function(){if(bul){removeEventListener('resize',place);bul.remove();bul=null}};
var place=function(){if(!bul)return;var b=bar.getBoundingClientRect(),v=vise.getBoundingClientRect(),c=v.left+v.width/2-b.left,g=Math.max(16,Math.min(c-bul.offsetWidth/2,b.width-bul.offsetWidth-16));bul.style.left=g+'px';bul.style.setProperty('--x',Math.max(20,Math.min(c-g,bul.offsetWidth-20))+'px')};
var montre=function(){if(bul||vu()||!vise||vise.hasAttribute('aria-current'))return;bul=d.createElement('div');bul.className='invite';bul.setAttribute('role','note');bul.innerHTML='<button type="button">'+(vise.classList.contains('o-outil')?'Essayez l’outil en ligne ici':'Lisez la suite dans cet onglet')+'</button><button type="button" aria-label="Fermer ce message">×</button>';
bul.firstChild.addEventListener('click',function(){vise.click()});bul.lastChild.addEventListener('click',function(){su();cache()});bar.appendChild(bul);place();addEventListener('resize',place);setTimeout(cache,12000)};
lo.forEach(function(a,i){a.style.setProperty('--n',i);a.addEventListener('click',function(){su();cache()})});if(vise){vise.classList.add('vise');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(x){if(!x[0].isIntersecting)return;io.disconnect();setTimeout(function(){no.classList.add('vague');setTimeout(montre,1100)},500)},{threshold:.6});io.observe(bar)}}}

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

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


/*CALCUL*/
const QQ=[
['quoi','Quoi ?','Nature et conséquence du problème',['De quoi s’agit-il ?','Quel produit, quelle activité ou quel processus est concerné ?'],1],
['qui','Qui ?','Personnes concernées',['Qui a constaté le problème ?','Qui en subit les effets ?'],1],
['ou','Où ?','Lieu et périmètre du problème',['Où cela se produit-il ? À quelle étape ?','Quels secteurs sont concernés ?'],1],
['quand','Quand ?','Moment et fréquence',['Depuis quand ? À la suite de quel événement ?','À quelle fréquence le problème apparaît-il ?'],1],
['comment','Comment ?','Façon dont le problème se produit',['Comment le problème se révèle-t-il ?','Dans quelles conditions apparaît-il ?'],1],
['combien','Combien ?','Quantification globale',['Combien de défauts, sur combien de pièces ?','Combien d’argent ? Combien de temps ?'],0],
['pourquoi','Pourquoi ?','Raison de traiter ce sujet',['Dans quel but agir ? Quel est l’enjeu ?','Que se passe-t-il si rien ne change ?'],0]];
const VAGUES=['beaucoup','souvent','parfois','quelques','trop','rarement','régulièrement','récemment','de temps en temps','un certain nombre'];
function remarque(k,t){
  const s=' '+t.toLowerCase().replace(/[’']/g,' ').replace(/[^a-zà-ÿœ]+/g,' ')+' ';
  if(k==='quoi'&&[' à cause d',' parce qu',' en raison d',' dû à ',' due à ',' car '].some(x=>s.includes(x)))return 'Vous donnez déjà une cause. Décrivez d’abord le fait constaté.';
  const v=VAGUES.find(x=>s.includes(' '+x+' '));
  return v?`« ${v} » reste vague. Donnez un nombre, une date ou une mesure.`:'';
}
/*FIN*/
{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const EX={
atelier:{titre:'Axes hors tolérance, novembre',r:{
quoi:['Le diamètre des axes dépasse la tolérance : 12,08 mm mesurés pour 12,00 ± 0,05 mm.','72 pièces rebutées'],
qui:['L’équipe du matin a constaté le défaut. L’atelier de montage attend les pièces.','2 équipes'],
ou:['Tour n° 3, opération de finition.','1 tour sur 4'],
quand:['Depuis le 9 novembre, surtout pendant la première heure de production.','58 pièces sur 72 avant 7 h'],
comment:['Le défaut est mesuré au micromètre, au contrôle final. L’axe n’entre pas dans son logement.','1 contrôle par série'],
combien:['72 pièces sur 1 800 produites, soit 4 %. Coût des rebuts : 1 080 CHF.',''],
pourquoi:['Le client attend sa livraison le 15 décembre. Chaque rebut la retarde.','']},
enonce:'Depuis le 9 novembre, le tour n° 3 a produit 72 axes hors tolérance sur 1 800, surtout pendant la première heure.'},
pate:{titre:'Pâte brisée ratée',r:{quoi:['La pâte brisée est ratée.','1 pâte brisée sur 3'],qui:['Joséphine et Luc','2 personnes'],ou:['Cuisine du domicile','1 pièce'],quand:['Le matin','de 11 h à 12 h'],comment:['Avec un des deux moules','1 moule sur 2']},enonce:''}};
const CLE='cp-qqoqcp-1',vierge=()=>({titre:'',r:Object.fromEntries(QQ.map(q=>[q[0],['','']])),enonce:''});
function propre(s){const n=vierge();if(!s||typeof s!=='object')return null;n.titre=String(s.titre||'');n.enonce=String(s.enonce||'');for(const[k]of QQ){const x=s.r?.[k];if(Array.isArray(x))n.r[k]=[String(x[0]||''),String(x[1]||'')]}return n}
let e=propre(EX.atelier),n=0,pile=[];
const rempli=k=>!!e.r[k][0].trim(),dire=t=>{$('z-message').textContent=t};
const retenir=()=>{pile.push(JSON.stringify(e));if(pile.length>30)pile.shift();$('z-annule').disabled=false};
function fiche(){
  $('z-corps').innerHTML=QQ.map(([k,l,,,c],i)=>`<tr${i===n?' class="ici"':''}><td><button data-z="${i}">${l}</button></td><td>${esc(e.r[k][0])||'<span class="vide">À compléter</span>'}</td><td>${c?esc(e.r[k][1]):''}</td></tr>`).join('');
  const m=QQ.filter(q=>!rempli(q[0]));
  $('z-lecture').textContent=!m.length?'Les sept questions ont une réponse.':m.length===7?'Répondez à la première question : la fiche se remplit ici.':`Il manque : ${m.map(q=>q[1].replace(' ?','').toLowerCase()).join(', ')}.`;
  $('z-pas').innerHTML=QQ.map(([k,l],i)=>`<button data-z="${i}" class="${rempli(k)?'fait':''}" ${i===n?'aria-current="step"':''}>${l}</button>`).join('');
  for(const b of['z-image','z-csv','z-copie'])$(b).disabled=m.length===7;
  try{localStorage.setItem(CLE,JSON.stringify(e))}catch{}
}
function question(){
  const[k,l,sens,aide,c]=QQ[n];
  $('z-question').innerHTML=`<h2><svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg><span>${l}<small>${sens}</small></span></h2><ul>${aide.map(a=>`<li>${a}</li>`).join('')}</ul>
<label for="z-r">Votre réponse</label><textarea id="z-r" maxlength="500">${esc(e.r[k][0])}</textarea><p id="z-avis" role="status">${remarque(k,e.r[k][0])}</p>${c?`<label for="z-c">Combien ? (facultatif)</label><input id="z-c" maxlength="60" autocomplete="off" value="${esc(e.r[k][1])}" placeholder="Exemple : 1 pièce sur 3">`:''}`;
  $('z-avant').disabled=n===0;$('z-apres').textContent=n===6?'Écrire le problème':'Question suivante';
}
function tout(){$('z-titre').value=e.titre;$('z-enonce').value=e.enonce;$('z-annule').disabled=!pile.length;question();fiche()}
function aller(i,foyer){n=i;question();fiche();if(foyer){$('z-r').focus({preventScroll:true});const t=$('z-pas').getBoundingClientRect().top;if(t<60||t>innerHeight*.6)window.scrollTo({top:scrollY+t-70})}}
$('z-question').addEventListener('input',ev=>{const k=QQ[n][0];if(ev.target.id==='z-r'){e.r[k][0]=ev.target.value;$('z-avis').textContent=remarque(k,ev.target.value)}else e.r[k][1]=ev.target.value;fiche()});
$('z-question').addEventListener('focusin',()=>{avant=JSON.stringify(e)});let avant='';
$('z-question').addEventListener('change',()=>{if(avant&&avant!==JSON.stringify(e)){pile.push(avant);avant=JSON.stringify(e);$('z-annule').disabled=false}});
for(const i of['z-pas','z-corps'])$(i).addEventListener('click',ev=>{const b=ev.target.closest('[data-z]');if(b)aller(+b.dataset.z,true)});
$('z-avant').onclick=()=>aller(n-1,true);
$('z-apres').onclick=()=>n<6?aller(n+1,true):$('z-enonce').focus();
$('z-titre').oninput=()=>{e.titre=$('z-titre').value;fiche()};
$('z-enonce').oninput=()=>{e.enonce=$('z-enonce').value;fiche()};
const poser=(s,q)=>{retenir();e=propre(s);n=q||0;tout()};
const neuve=()=>{poser(vierge());dire('Nouvelle fiche. « Annuler » rétablit la précédente.');$('z-titre').focus()};
$('z-vide').onclick=$('z-neuve').onclick=neuve;
$('z-annule').onclick=()=>{if(pile.length){e=JSON.parse(pile.pop());tout();dire('')}};
document.querySelectorAll('[data-zex]').forEach(b=>b.onclick=()=>poser(EX[b.dataset.zex]));
document.addEventListener('outil:exemple',ev=>{if(EX[ev.detail])poser(EX[ev.detail],ev.detail==='pate'?5:0)});

const rangs=()=>[['Sujet',e.titre,''],['Question','Réponse','Combien'],...QQ.map(q=>[q[1],e.r[q[0]][0],q[4]?e.r[q[0]][1]:'']),['Problème à traiter',e.enonce,'']];
const texte=s=>rangs().map(l=>l.map(c=>{c=/^[=+\-@]/.test(c)?"'"+c:c;return s===';'?'"'+c.replace(/"/g,'""')+'"':c.replace(/[\t\r\n]+/g,' ')}).join(s)).join('\r\n');
function image(){
  const W=1200,M=56,C=[M,250,880],L=[180,600,264],F='"Encode Sans",Inter,"Segoe UI",system-ui,Arial,sans-serif',c=document.createElement('canvas'),x=c.getContext('2d');
  const coupe=(t,w)=>{const o=[];for(const p of String(t).split('\n')){let l='';for(let m of p.split(' ')){while(x.measureText(m).width>w){let j=m.length;while(j>1&&x.measureText(m.slice(0,j)).width>w)j--;if(l)o.push(l);l='';o.push(m.slice(0,j));m=m.slice(j)}const t2=l?l+' '+m:m;if(x.measureText(t2).width<=w)l=t2;else{o.push(l);l=m}}o.push(l)}return o};
  const passe=trace=>{
    let y=M+30;const T=(t,X,w,f,coul)=>{x.font=f+' '+F;x.fillStyle=coul;const l=coupe(t,w);if(trace)l.forEach((s,i)=>x.fillText(s,X,y+i*30));return l.length*30};
    y+=T(e.titre||'QQOQCP',M,W-2*M,'600 30px','#1b2733')+14;
    for(const q of QQ){const r=e.r[q[0]];if(trace){x.fillStyle='#cbd8e3';x.fillRect(M,y-30,W-2*M,1)}y+=6;
      y+=Math.max(T(q[1],C[0],L[0],'600 21px','#2571a5'),T(r[0]||'–',C[1],L[1],'21px','#1b2733'),q[4]?T(r[1],C[2],L[2],'21px','#b84700'):0)+18}
    if(e.enonce.trim()){if(trace){x.fillStyle='#cbd8e3';x.fillRect(M,y-30,W-2*M,1)}y+=8;y+=T('Le problème à traiter',M,W-2*M,'20px','#566472')+4;y+=T(e.enonce,M,W-2*M,'600 23px','#1b2733')}
    return y+M-20};
  const H=Math.ceil(passe(false));c.width=W*2;c.height=H*2;x.scale(2,2);x.fillStyle='#fff';x.fillRect(0,0,W,H);passe(true);return c;
}
let sortie=null;
const local=(nom,blob)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nom;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
if(window.claude?.use)window.claude.use('downloads').then(d=>{if(d)sortie=(f,b)=>d.save({filename:f,data:b});else $('z-image').hidden=$('z-csv').hidden=true}).catch(()=>{});
else{sortie=async(f,b)=>local(f,b);$('z-print').hidden=false;$('z-print').onclick=()=>print()}
async function garder(nom,blob){
  if(!sortie){dire('L’enregistrement n’est pas encore prêt. Réessayez dans un instant.');return}
  try{await sortie(nom,blob);dire(`Fichier « ${nom} » enregistré.`)}catch(x){dire(x?.code==='declined'?'Enregistrement annulé.':'Le fichier n’a pas pu être enregistré ici. Utilisez « Copier la fiche ».')}
}
$('z-image').onclick=()=>image().toBlob(b=>garder('qqoqcp.png',b));
$('z-csv').onclick=()=>garder('qqoqcp.csv',new Blob(['\ufeff'+texte(';')],{type:'text/csv'}));
$('z-copie').onclick=async()=>{try{await navigator.clipboard.writeText(texte('\t'));dire('Fiche copiée. Collez-la dans Excel ou dans un document.')}catch{dire('La copie a été refusée par le navigateur.')}};
VIF.refaire('z-annule',()=>JSON.stringify(e),j=>{retenir();e=JSON.parse(j);tout()});
const hot=window.claude?.hot,depart=d=>{let s=propre(d?.e);if(!s)try{s=propre(JSON.parse(localStorage.getItem(CLE)))}catch{}if(s)e=s;tout()};
hot?.snapshot?.(()=>({e}));
hot?.ready?hot.ready(depart):depart(hot?.data);
}

VIF.plein('qqoqcp');
VIF.suite('qqoqcp','cp-qqoqcp-1',"QQOQCP",[['cp-ishikawa-1','outil-ishikawa.html#outil','Ishikawa',e=>e.enonce||e.titre?{effet:e.enonce||e.titre,c:[]}:null],
['cp-5pourquoi-1','outil-5-pourquoi.html#outil','5 pourquoi',e=>e.enonce||e.titre?{mode:'c',pb:e.enonce||e.titre,c:[],e:[]}:null]]);
})();
(()=>{const Q=[
['Quelle réponse à « Combien ? » est la plus utile ?',['Beaucoup trop','Plus que d’habitude','12 pièces sur 200 contrôlées'],2,'Un nombre et un total permettent de comparer avant et après l’action.'],
['Quelle réponse à « Quoi ? » décrit un fait ?',['Le réglage a été mal fait','Le diamètre mesure 12,08 mm pour 12,00 ± 0,05 mm','L’équipe manque de formation'],1,'Les deux autres réponses sont des causes supposées. Elles viendront plus tard.'],
['À quelle question répond « au poste 4, pendant la finition » ?',['Où ?','Quand ?','Comment ?'],0,'Le poste et l’étape situent le problème.'],
['Votre QQOQCP est complet. Comment trouver la cause racine ?',['Je relis la réponse à « Pourquoi ? »','Je poursuis avec les 5 pourquoi','Je choisis la cause la plus probable'],1,'Le « Pourquoi ? » du QQOQCP donne l’enjeu. La cause racine demande une analyse.'],
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

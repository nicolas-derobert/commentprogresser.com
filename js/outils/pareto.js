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
function nombre(t){
  let s=String(t).replace(/[\s\u00a0\u202f'’]/g,'');
  if(s==='')return null;
  if(s.includes(',')&&s.includes('.'))s=s.lastIndexOf(',')>s.lastIndexOf('.')?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');
  else s=s.replace(',','.');
  return /^-?\d*\.?\d+$|^-?\d+\.$/.test(s)?Number(s):NaN;
}
const estAutres=n=>/^(autres?|divers)(\s|$)/i.test(n);
function pareto(lignes,seuil){
  const m=new Map();
  for(const l of lignes){
    const v=nombre(l.v);if(v===null||!(v>0))continue;
    const n=l.n.trim()||'Sans nom',c=n.toLocaleLowerCase('fr');
    m.has(c)?m.get(c).v+=v:m.set(c,{n,v});
  }
  const t=[...m.values()].sort((a,b)=>estAutres(a.n)-estAutres(b.n)||b.v-a.v);
  const total=t.reduce((s,x)=>s+x.v,0);
  let cumul=0,k=0;
  for(const x of t){x.prio=total>0&&cumul/total<seuil/100-1e-9;cumul+=x.v;x.part=x.v/total;x.cum=cumul/total;if(x.prio)k++}
  return{t,total,k};
}
function lireColle(txt){
  return txt.split(/\r?\n/).filter(l=>l.trim()).map(l=>{
    const p=l.includes('\t')?l.split('\t'):l.includes(';')?l.split(';'):(l.match(/^(.*\S)\s+(-?[\d.,'’]+)$/)||[l,l,'']).slice(1);
    return{n:p[0].trim(),v:(p[1]||'').trim()};
  }).filter((l,i)=>!(i===0&&Number.isNaN(nombre(l.v))));
}
/*FIN*/
{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const f=new Intl.NumberFormat('fr-CH',{maximumFractionDigits:2,useGrouping:false}),nb=x=>{const [a,d]=f.format(x).replace(',','.').split('.');return a.replace(/\B(?=(\d{3})+$)/g,'\u202f')+(d?','+d:'')};
const pc=x=>{const p=Math.round(x*100);return(x>0&&p===0?'< 1':p)+'\u00a0%'};
const EX={
 atelier:{titre:'Rebuts d’usinage, novembre',mesure:'pièces rebutées',l:[['Rayures',43],['Cote hors tolérance',72],['Bavures',26],['Choc de manutention',10],['Taraudage incomplet',8],['Erreur de marquage',6],['Tache d’huile',4],['Autres',5]]},
 resto:{titre:'Enquête de satisfaction d’un restaurant',mesure:'avis négatifs',l:[['Disposition des tables',98],['Qualité du service',95],['Qualité du repas',45],['Prix',36],['Qualité des produits',25],['Durée du service',15],['Qualité des couverts',12],['Diversité des plats',2]]}};
const exemple=k=>({titre:EX[k].titre,mesure:EX[k].mesure,seuil:80,l:EX[k].l.map(([n,v])=>({n,v:String(v)}))});
const COUL={bleu:'var(--bleu)',pale:'var(--pale)',ink:'var(--ink)',doux:'var(--doux)',trait:'var(--trait)',courbe:'var(--courbe)',bg:'var(--bg)'};
const PAPIER={bleu:'#2571a5',pale:'#b9c6d1',ink:'#1b2733',doux:'#566472',trait:'#cbd8e3',courbe:'#d35400',bg:'#ffffff'};
let e=exemple('atelier'),pile=[],r;
const copie=()=>JSON.parse(JSON.stringify(e));
const retenir=()=>{pile.push(copie());if(pile.length>50)pile.shift();$('b-annule').disabled=false};
const valide=d=>d&&Array.isArray(d.l)&&d.l.every(x=>x&&typeof x.n==='string'&&typeof x.v==='string');

function couper(t,max){
  const o=[];let l='';
  for(const m of t.split(/\s+/)){if((l+' '+m).trim().length<=max)l=(l+' '+m).trim();else{if(l)o.push(l);l=m}}
  if(l)o.push(l);
  if(o.length>3){o.length=3;o[2]+='…'}
  return o.map(x=>x.length>max+2?x.slice(0,max)+'…':x);
}
function dessin(w,c,titre){
  const {t,total}=r,n=t.length,g=44,d=44,haut=titre?64:26,pas=(w-g-d)/Math.max(n,1),droit=pas>=82,bas=droit?66:134;
  const H=Math.max(200,Math.min(380,w*.5)),h=haut+H+bas,y=p=>haut+H*(1-p);
  const T=(x,yy,s,a,o='')=>`<text x="${x}" y="${yy}" text-anchor="${a}" fill="${c.doux}" font-size="13" ${o}>${esc(s)}</text>`;
  let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Inter,'Segoe UI',system-ui,Arial,sans-serif" role="img" aria-label="Diagramme de Pareto : ${esc(e.titre)}">`;
  if(titre)s+=`<rect width="${w}" height="${h}" fill="${c.bg}"/><text x="${g}" y="28" font-size="19" font-weight="600" fill="${c.ink}">${esc(e.titre)}</text>`;
  for(let i=0;i<=5;i++){const p=i/5;s+=`<line x1="${g}" x2="${w-d}" y1="${y(p)}" y2="${y(p)}" stroke="${c.trait}"/>`+T(w-d+6,y(p)+4,i*20+' %','start')}
  if(total>0){
    const b=total/4,q=10**Math.floor(Math.log10(b)),u=[1,2,5,10].find(k=>k*q>=b)*q;
    for(let v=0;v<=total*1.0001;v+=u)s+=T(g-7,y(v/total)+4,nb(+v.toPrecision(6)),'end');
    s+=T(g,haut-12,e.mesure||'Valeur','start')+T(w-6,haut-12,'cumul','end');
  }
  const larg=pas*.82;
  t.forEach((x,i)=>{
    const X=g+i*pas+(pas-larg)/2,cx=X+larg/2,Y=y(x.part);
    s+=`<rect x="${X}" y="${Y}" width="${larg}" height="${haut+H-Y}" fill="${x.prio?c.bleu:c.pale}"><title>${esc(x.n)} : ${nb(x.v)} (${pc(x.part)})</title></rect>`;
    if(droit)couper(x.n,Math.floor(pas/7.3)).forEach((m,j)=>s+=`<text x="${cx}" y="${haut+H+19+j*16}" text-anchor="middle" font-size="13" fill="${c.ink}" ${x.prio?'font-weight="600"':''}>${esc(m)}</text>`);
    else if(pas>=13||i%2===0){const m=x.n.length>19?x.n.slice(0,18)+'…':x.n;s+=`<text transform="translate(${cx+4},${haut+H+14}) rotate(-65)" text-anchor="end" font-size="13" fill="${c.ink}" ${x.prio?'font-weight="600"':''}>${esc(m)}</text>`}
  });
  if(n){
    const S=e.seuil/100,pt=t.map((x,i)=>[g+(i+1)*pas-(pas-larg)/2,y(x.cum)]);
    s+=`<line x1="${g}" x2="${w-d}" y1="${y(S)}" y2="${y(S)}" stroke="${c.courbe}" stroke-width="1.5" stroke-dasharray="6 5"/>`;
    s+=`<polyline points="${pt.map(p=>p.join()).join(' ')}" fill="none" stroke="${c.courbe}" stroke-width="2.5" stroke-linejoin="round"/>`+pt.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${c.courbe}"/>`).join('');
    t.forEach((x,i)=>{const ts=nb(x.v);if(pas>=ts.length*7+4)s+=`<text x="${g+i*pas+pas/2}" y="${y(x.part)-7}" text-anchor="middle" font-size="13" font-weight="600" fill="${c.ink}" stroke="${c.bg}" stroke-width="4" paint-order="stroke">${ts}</text>`});
  }
  return s+'</svg>';
}
function resultat(){
  r=pareto(e.l,e.seuil);
  const {t,total,k}=r,n=t.length,p=t.slice(0,k),plat=n>=4&&k/n>.5;
  const mauvaises=e.l.filter(l=>{const v=nombre(l.v);return v!==null&&!(v>=0)});
  $('erreur').textContent=mauvaises.length?`Valeur non comprise, laissée de côté : ${mauvaises.map(l=>l.v).join(', ')}. Écrivez un nombre positif.`:'';
  document.querySelectorAll('#lignes .ligne').forEach((d,i)=>{const v=nombre(e.l[i].v);d.children[1].setAttribute('aria-invalid',v!==null&&!(v>=0))});
  $('lecture').textContent=n<2?'Saisissez au moins deux causes avec leur valeur.':k===1?`Une cause sur ${n} pèse ${pc(p[0].cum)} du total : ${p[0].n}.`:plat?`Il faut ${k} causes sur ${n} pour atteindre ${pc(p[k-1].cum)} du total.`:`${k} causes sur ${n} pèsent ${pc(p[k-1].cum)} du total. Commencez par : ${t[0].n}.`;
  const a=t.find(x=>estAutres(x.n));
  $('avis').textContent=n<2?'':a&&a.part>=.2?`« ${a.n} » pèse ${pc(a.part)} du total. Détaillez cette ligne avant de décider.`:plat?'Aucune cause ne se détache vraiment. Regroupez-les autrement ou comptez les coûts.':'';
  $('seuil-o').textContent=e.seuil+'\u00a0%';
  $('t-mesure').textContent=e.mesure||'Valeur';
  $('corps').innerHTML=t.map(x=>`<tr${x.prio?' class="prio"':''}><td>${esc(x.n)}</td><td>${nb(x.v)}</td><td>${pc(x.part)}</td><td>${pc(x.cum)}</td></tr>`).join('');
  $('pied').innerHTML=n?`<tr><td>Total</td><td>${nb(total)}</td><td>100\u00a0%</td><td></td></tr>`:'';
  for(const b of['b-image','b-csv','b-copie'])$(b).disabled=n<2;
  tracer();
  try{localStorage.setItem('cp-pareto-1',JSON.stringify(e))}catch{}
}
function tracer(){const w=Math.round($('graphe').clientWidth);if(w>0&&r)$('graphe').innerHTML=dessin(w,COUL)}
function lignes(){
  $('lignes').innerHTML=e.l.map((l,i)=>`<div class="ligne"><input id="n${i}" aria-label="Cause ${i+1}" maxlength="60" autocomplete="off" value="${esc(l.n)}"><input id="v${i}" aria-label="Valeur ${i+1}" inputmode="decimal" autocomplete="off" value="${esc(l.v)}"><button id="x${i}" aria-label="Supprimer la cause ${i+1}">×</button></div>`).join('');
}
function tout(){$('titre').value=e.titre;$('conclusion').value=e.conclusion||'';$('action').value=e.action||'';$('mesure').value=e.mesure;$('seuil').value=e.seuil;$('b-annule').disabled=!pile.length;lignes();resultat()}
const dire=t=>{$('message').textContent=t};
function ajouter(){retenir();e.l.push({n:'',v:''});lignes();resultat();$('n'+(e.l.length-1)).focus()}

$('lignes').addEventListener('input',ev=>{const i=+ev.target.id.slice(1);e.l[i][ev.target.id[0]]=ev.target.value;resultat()});
$('lignes').addEventListener('focusin',ev=>{if(ev.target.tagName==='INPUT')ev.target.dataset.avant=JSON.stringify(e)});
$('lignes').addEventListener('change',ev=>{const a=ev.target.dataset.avant;if(a){pile.push(JSON.parse(a));$('b-annule').disabled=false;ev.target.dataset.avant=JSON.stringify(e)}});
$('lignes').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const i=+b.id.slice(1);retenir();e.l.splice(i,1);if(!e.l.length)e.l.push({n:'',v:''});lignes();resultat();$('n'+Math.min(i,e.l.length-1)).focus()});
$('lignes').addEventListener('keydown',ev=>{if(ev.key!=='Enter'||ev.target.tagName!=='INPUT')return;ev.preventDefault();const i=+ev.target.id.slice(1);if(ev.target.id[0]==='n')$('v'+i).focus();else if(i+1<e.l.length)$('n'+(i+1)).focus();else ajouter()});
$('lignes').addEventListener('paste',ev=>{const t=ev.clipboardData.getData('text');if(!/[\t\n]/.test(t.trim()))return;ev.preventDefault();remplacer(t)});
function remplacer(t){const l=lireColle(t);if(!l.length){dire('Aucune donnée lisible dans ce texte.');return}retenir();e.l=l;tout();dire(`${l.length} lignes reprises. « Annuler » rétablit vos données précédentes.`)}
$('b-colle').onclick=()=>{remplacer($('colle').value);$('colle').value=''};
$('b-ajout').onclick=ajouter;
$('b-annule').onclick=()=>{if(pile.length){e=pile.pop();tout();dire('')}};
$('b-vide').onclick=()=>{retenir();e={titre:'',mesure:'',seuil:e.seuil,l:[{n:'',v:''},{n:'',v:''},{n:'',v:''}]};tout();$('titre').focus()};
document.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{retenir();e=exemple(b.dataset.ex);tout()});
$('titre').oninput=()=>{e.titre=$('titre').value;resultat()};
$('mesure').oninput=()=>{e.mesure=$('mesure').value;resultat()};
for(const i of['conclusion','action'])$(i).oninput=()=>{e[i]=$(i).value;resultat()};
document.addEventListener('outil:exemple',ev=>{if(EX[ev.detail]){retenir();e=exemple(ev.detail);tout()}});
$('seuil').oninput=()=>{e.seuil=+$('seuil').value;resultat()};

const table=(s)=>[['Cause',e.mesure||'Valeur','Part','Cumul'],...r.t.map(x=>[x.n,String(x.v).replace('.',','),(x.part*100).toFixed(1).replace('.',',')+' %',(x.cum*100).toFixed(1).replace('.',',')+' %'])].map(l=>l.map(c=>{c=/^[=+\-@]/.test(c)?"'"+c:c;return s===';'&&/[;"\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(s)).join('\r\n');
let sortie=null;
const local=(nom,blob)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nom;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
if(window.claude?.use)window.claude.use('downloads').then(d=>{if(d)sortie=(n,b)=>d.save({filename:n,data:b});else{$('b-image').hidden=$('b-csv').hidden=true}}).catch(()=>{});
else{sortie=async(n,b)=>local(n,b);$('b-print').hidden=false;$('b-print').onclick=()=>print()}
async function garder(nom,blob){
  if(!sortie){dire('L’enregistrement n’est pas encore prêt. Réessayez dans un instant.');return}
  try{await sortie(nom,blob);dire(`Fichier « ${nom} » enregistré.`)}catch(x){dire(x?.code==='declined'?'Enregistrement annulé.':'Le fichier n’a pas pu être enregistré ici. Utilisez « Copier le tableau ».')}
}
$('b-csv').onclick=()=>garder('pareto.csv',new Blob(['\ufeff'+table(';')+['conclusion','action'].map(i=>e[i]?'\r\n\r\n'+(i==='action'?'Action à engager':'Conclusion')+';"'+e[i].replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"':'').join('')],{type:'text/csv'}));
$('b-copie').onclick=async()=>{try{await navigator.clipboard.writeText(table('\t'));dire('Tableau copié. Collez-le dans Excel.')}catch{dire('La copie a été refusée par le navigateur.')}};
$('b-image').onclick=()=>{
  const w=Math.max(900,Math.min(1600,r.t.length*95+90)),svg=dessin(w,PAPIER,true),im=new Image();
  im.onload=()=>{const c=document.createElement('canvas');c.width=w*2;c.height=im.height/im.width*w*2;const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);c.toBlob(b=>garder('pareto.png',b))};
  im.onerror=()=>dire('L’image n’a pas pu être créée.');
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
};
const oeil=new ResizeObserver(tracer);oeil.observe($('graphe'));
VIF.refaire('b-annule',()=>JSON.stringify(e),j=>{retenir();e=JSON.parse(j);tout()});
const hot=window.claude?.hot;
const depart=d=>{let s=d?.e;if(!valide(s))try{s=JSON.parse(localStorage.getItem('cp-pareto-1'))}catch{}if(valide(s))e={titre:String(s.titre||''),mesure:String(s.mesure||''),conclusion:String(s.conclusion||''),action:String(s.action||''),seuil:Math.min(95,Math.max(50,+s.seuil||80)),l:s.l};const a=VIF.arrivee('cp-pareto-1');if(valide(a)){pile.push(copie());e={titre:String(a.titre||''),mesure:String(a.mesure||''),conclusion:'',action:'',seuil:80,l:a.l}}tout()};
hot?.snapshot?.(()=>({e}));
hot?.ready?hot.ready(depart):depart(hot?.data);
}

VIF.plein('pareto');
VIF.suite('pareto','cp-pareto-1',"Pareto",[['cp-ishikawa-1','outil-ishikawa.html#outil','Ishikawa',e=>{const c=[...e.l].filter(x=>x.n).sort((a,b)=>parseFloat(String(b.v).replace(',','.'))-parseFloat(String(a.v).replace(',','.')))[0];return c?{effet:c.n,c:[]}:null}],
['cp-5pourquoi-1','outil-5-pourquoi.html#outil','5 pourquoi',e=>{const c=[...e.l].filter(x=>x.n).sort((a,b)=>parseFloat(String(b.v).replace(',','.'))-parseFloat(String(a.v).replace(',','.')))[0];return c?{mode:'c',pb:c.n,c:[],e:[]}:null}]]);
})();
(()=>{const Q=[
['Dans quel ordre place-t-on les barres ?',['Par ordre alphabétique','De la plus grande à la plus petite','Dans l’ordre du relevé'],1,'La cause la plus lourde est toujours à gauche. Seule la barre « Autres » se place en dernier.'],
['Sur 328 avis négatifs, 98 concernent les tables et 95 le service. Quelle part représentent-ils ensemble ?',['30 %','80 %','59 %'],2,'98 + 95 = 193, et 193 / 328 = 59 %.'],
['« Autres » pèse 35 % du total. Que faites-vous ?',['Je détaille cette ligne','Je la supprime','Je la place en premier'],0,'Une ligne aussi lourde cache peut-être une cause importante. Il faut la détailler avant de décider.'],
['40 pièces rayées coûtent 2 CHF chacune. 10 pièces hors cote coûtent 30 CHF chacune. Par quoi commencer pour réduire les coûts ?',['Les rayures','Les pièces hors cote'],1,'Les rayures coûtent 80 CHF, les pièces hors cote 300 CHF. Un Pareto des coûts change l’ordre des priorités.']
];
const $=i=>document.getElementById(i);let rep=[];
function quiz(){$('quiz').innerHTML=Q.map((q,i)=>`<div class="q"><p>${q[0]}</p><div class="rb">${q[1].map((r,j)=>`<button type="button" data-q="${i}" data-r="${j}" ${rep[i]!=null?'disabled':''} class="${rep[i]==null?'':j===q[2]?'juste':j===rep[i]?'faux':''}">${r}</button>`).join('')}</div>${rep[i]==null?'':`<p class="retour" role="status">${rep[i]===q[2]?'Juste.':'Pas tout à fait.'} ${q[3]}</p>`}</div>`).join('');const n=rep.filter(x=>x!=null).length;$('score').textContent=n?`${rep.filter((x,i)=>x===Q[i][2]).length} ${rep.filter((x,i)=>x===Q[i][2]).length>1?'justes':'juste'} sur ${n}`:''}
if($('quiz')){$('quiz').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){rep[+b.dataset.q]=+b.dataset.r;quiz()}};$('q-reset').onclick=()=>{rep=[];quiz()};quiz()}
})();

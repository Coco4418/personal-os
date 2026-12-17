import{h,today,fmtDate,toast,ask,uid}from '../core/util.js';
import{setGuard}from '../core/router.js';
import*as C from '../domain/cycling.js';
import{sessionStats}from '../stats/cycling-stats.js';
const fm=n=>String(n).replace('.',','),NOTE='Puissance maximale par segment : la puissance moyenne la plus élevée parmi les segments. Ce n\'est pas un pic instantané.';
const STAT=t=>h('div',{class:'stats'},[['Durée totale',fm(t.totalMin)+' min'],['Puissance moyenne pondérée',t.avgWatts+' W'],['Puissance maximale par segment',t.maxSegWatts+' W'],['Intervalles',t.intervals]].map(([l,v])=>h('div',{class:'stat'},h('b',{},v),h('small',{},l))));
const s2=x=>({min:x.min==null?'':fm(x.min),watts:x.watts==null?'':String(x.watts),hr:x.hr==null?'':String(x.hr)});
const blank=()=>({date:today(),warmup:{min:'0',watts:'',hr:''},intervals:[{min:'',watts:'',hr:''}],cooldown:{min:'0',watts:'',hr:''},rpe:'',comment:''});
const toForm=s=>({date:s.date,warmup:s2(s.warmup),intervals:s.intervals.map(s2),cooldown:s2(s.cooldown),rpe:String(s.rpe),comment:s.comment||''});
const pn=v=>{const t=String(v??'').trim();return t===''?null:C.parseNum(t)};
const cs=x=>({min:pn(x.min),watts:pn(x.watts),hr:pn(x.hr)});
const collect=st=>({date:st.date,warmup:cs(st.warmup),intervals:st.intervals.map(cs),cooldown:cs(st.cooldown),rpe:pn(st.rpe),comment:st.comment.trim()});

function form(root,orig){
 const st=orig?toForm(orig):blank(),init=JSON.stringify(st);let tried=false,saved=false;
 setGuard(()=>!saved&&JSON.stringify(st)!==init);
 const sbox=h('div'),paint=()=>sbox.replaceChildren(STAT(sessionStats(collect(st))));
 const errs=()=>{const e=C.sessionErrors(collect(st),today());root.querySelectorAll('.err').forEach(n=>{n.textContent=e[n.id.slice(2)]||''});return e};
 const upd=()=>{paint();if(tried)errs()};
 const num=(lab,p,o,k,mode)=>h('label',{class:'f'},lab,h('input',{value:o[k],inputmode:mode,autocomplete:'off',oninput:e=>{o[k]=e.target.value;upd()}}),h('small',{class:'err',id:'e-'+p}));
 const seg=(o,p)=>h('div',{class:'grid3'},num('Durée (min)',p+'.min',o,'min','decimal'),num('Puissance (W)',p+'.watts',o,'watts','numeric'),num('FC (BPM)',p+'.hr',o,'hr','numeric'));
 const redraw=()=>{const y=scrollY;root.replaceChildren();build();scrollTo(0,y)};
 const mut=f=>()=>{st.intervals=f(st.intervals);redraw()};
 const bt=(t,label,dis,fn)=>h('button',{type:'button',class:'btn alt','aria-label':label,disabled:dis,onclick:fn},t);
 const iv=(o,i)=>{const n=st.intervals.length;return h('div',{class:'card'},h('h3',{},'Intervalle '+(i+1)),seg(o,'intervals.'+i),
  h('div',{class:'row'},bt('▲','Monter l\'intervalle',i===0,mut(a=>C.move(a,i,-1))),bt('▼','Descendre l\'intervalle',i===n-1,mut(a=>C.move(a,i,1))),
   bt('Dupliquer','Dupliquer l\'intervalle',n>=C.LIM.maxIntervals,mut(a=>C.dup(a,i))),bt('Supprimer','Supprimer l\'intervalle',n<=1,mut(a=>C.del(a,i)))))};
 const saveBtn=h('button',{type:'button',class:'btn',onclick:async()=>{tried=true;const e=errs(),k=Object.keys(e)[0];
  if(k){toast('Corrige les champs signalés.');document.getElementById('e-'+k)?.scrollIntoView({block:'center'});return}
  saveBtn.disabled=true;
  try{const s=collect(st);s.id=orig?orig.id:uid();if(orig)s.createdAt=orig.createdAt;
   const r=await C.save(s);saved=true;toast('Séance enregistrée.');location.hash='#/cycling/voir/'+r.id}
  catch(x){saveBtn.disabled=false;toast('Échec : '+(x.errors?'saisie invalide.':x.message))}}},'Enregistrer');
 const build=()=>{root.append(
  h('section',{class:'card'},h('label',{class:'f'},'Date',h('input',{type:'date',value:st.date,max:today(),oninput:e=>{st.date=e.target.value;upd()}}),h('small',{class:'err',id:'e-date'}))),
  h('section',{class:'card'},h('h3',{},'Échauffement (0 min si aucun)'),seg(st.warmup,'warmup')),
  h('section',{},st.intervals.map(iv),h('small',{class:'err',id:'e-intervals'}),bt('＋ Ajouter un intervalle','Ajouter un intervalle',st.intervals.length>=C.LIM.maxIntervals,mut(a=>[...a,{min:'',watts:'',hr:''}]))),
  h('section',{class:'card'},h('h3',{},'Récupération (0 min si aucune)'),seg(st.cooldown,'cooldown')),
  h('section',{class:'card'},num('Ressenti global (1 à 10)','rpe',st,'rpe','numeric'),
   h('label',{class:'f'},'Commentaire (facultatif)',h('textarea',{rows:3,maxlength:C.LIM.maxComment,oninput:e=>{st.comment=e.target.value;upd()}},st.comment),h('small',{class:'err',id:'e-comment'}))),
  h('section',{class:'card'},h('h3',{},'Statistiques en direct'),sbox,h('p',{class:'mut'},NOTE)),
  h('div',{class:'row'},saveBtn,h('a',{class:'btn alt',href:orig?'#/cycling/voir/'+orig.id:'#/cycling'},'Annuler')));
  paint();if(tried)errs()};
 build()}

async function detail(root,id){const s=await C.getOne(id);
 if(!s)return root.append(h('section',{class:'card'},h('p',{},'Séance introuvable.'),h('a',{class:'btn alt',href:'#/cycling'},'Retour')));
 const rows=[['Échauffement',s.warmup],...s.intervals.map((x,i)=>['Intervalle '+(i+1),x]),['Récupération',s.cooldown]];
 root.append(
  h('section',{class:'card'},h('h2',{},fmtDate(s.date)),h('p',{class:'mut'},'Ressenti '+s.rpe+'/10')),
  h('section',{class:'card'},STAT(sessionStats(s)),h('p',{class:'mut'},NOTE)),
  h('section',{class:'card'},h('table',{class:'t'},h('tr',{},['Segment','Min','W','BPM'].map(x=>h('th',{},x))),
   rows.map(([n,x])=>x.min>0?h('tr',{},h('td',{},n),h('td',{},fm(x.min)),h('td',{},x.watts),h('td',{},x.hr)):h('tr',{},h('td',{},n),h('td',{colspan:3},'Aucun'))))),
  s.comment?h('section',{class:'card'},h('h3',{},'Commentaire'),h('p',{},s.comment)):'',
  h('div',{class:'row'},h('a',{class:'btn',href:'#/cycling/modifier/'+s.id},'Modifier'),
   h('button',{class:'btn danger',onclick:async()=>{if(await ask('Supprimer cette séance ?')){await C.remove(s.id);toast('Séance supprimée.');location.hash='#/cycling'}}},'Supprimer'),
   h('a',{class:'btn alt',href:'#/cycling'},'Retour')))}

async function list(root){const rows=await C.list();
 root.append(h('div',{class:'row'},h('a',{class:'btn',href:'#/cycling/nouvelle'},'＋ Nouvelle séance')),
  rows.length?h('section',{class:'card'},h('ul',{class:'list'},rows.map(s=>{const t=sessionStats(s);
   return h('li',{},h('a',{href:'#/cycling/voir/'+s.id},`${fmtDate(s.date)} · ${fm(t.totalMin)} min · ${t.avgWatts} W · ressenti ${s.rpe}/10`))}))):h('p',{class:'mut'},'Aucune séance enregistrée.'))}

export default{id:'cycling',label:'Cycling',icon:'🚴',async render(root,[a,id]=[]){
 if(a==='nouvelle')return form(root,null);
 if(a==='voir'&&id)return detail(root,id);
 if(a==='modifier'&&id){const s=await C.getOne(id);return s?form(root,s):detail(root,id)}
 return list(root)}};

import{h,today,fmtDate,toast,uid,ask}from '../core/util.js';
import*as db from '../core/db.js';
import{QUOTES}from '../data/quotes.js';
import{backupStatus}from '../core/backup.js';
const cap=s=>s[0].toUpperCase()+s.slice(1);
async function view(root){
 const t=today(),n=new Date(),again=()=>{root.replaceChildren();return view(root)};
 const open=(await db.all('tasks')).filter(x=>!x.done).sort((a,b)=>a.date<b.date?-1:1);
 const pri=open.filter(x=>x.date===t).sort((a,b)=>(a.priority??2)-(b.priority??2)||(a.createdAt<b.createdAt?-1:1)),late=open.filter(x=>x.date<t);
 const q=QUOTES[Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5)%QUOTES.length];
 const qs=(await db.get('quoteState',q.id))||{id:q.id,favorite:false,shownOn:[]};
 if(!qs.shownOn.includes(t)){qs.shownOn.push(t);await db.put('quoteState',qs)}
 const bs=await backupStatus();
 const inp=h('input',{placeholder:'Nouvelle tâche pour aujourd\'hui',maxlength:120,'aria-label':'Nouvelle tâche'});
 const row=(x,showDate)=>h('li',{},
  h('button',{class:'chk','aria-label':'Terminer la tâche',onclick:async()=>{x.done=true;await db.put('tasks',x);toast('Tâche terminée.');again()}},'○'),
  h('span',{},x.title,showDate?h('small',{},' · '+fmtDate(x.date)):''),
  h('button',{class:'x','aria-label':'Supprimer la tâche',onclick:async()=>{if(await ask('Supprimer cette tâche ?')){await db.remove('tasks',x.id);again()}}},'✕'));
 const alerts=[...late.map(x=>row(x,true))];
 if(bs.warn)alerts.push(h('li',{},h('a',{href:'#/settings'},'⚠️ '+bs.t+' — sauvegarder maintenant')));
 root.append(
  h('section',{class:'card'},h('h2',{},(n.getHours()<5||n.getHours()>=18?'Bonsoir':'Bonjour')+' 👋'),h('p',{class:'mut'},cap(n.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})))),
  h('section',{class:'card'},h('h3',{},'Priorités du jour'),
   pri.length?h('ul',{class:'list'},pri.slice(0,3).map(x=>row(x))):h('p',{class:'mut'},'Aucune priorité définie.'),
   pri.length>3?h('p',{class:'mut'},`+ ${pri.length-3} autre(s) tâche(s) aujourd'hui`):'',
   h('form',{class:'add',onsubmit:async e=>{e.preventDefault();const v=inp.value.trim();
    if(!v)return toast('Saisis un titre.');
    if(pri.some(x=>x.title.toLowerCase()===v.toLowerCase()))return toast('Cette tâche existe déjà.');
    await db.put('tasks',{id:uid(),title:v,date:t,done:false,priority:2});toast('Tâche ajoutée.');again()}},inp,h('button',{class:'btn'},'Ajouter'))),
  h('section',{class:'card'},h('h3',{},'À ne pas oublier'),alerts.length?h('ul',{class:'list'},alerts):h('p',{class:'mut'},'Rien d\'urgent.')),
  h('section',{class:'card'},h('h3',{},'Citation du jour'),h('p',{class:'q'},'« '+q.t+' »'),
   h('p',{class:'mut'},`${q.a} — ${q.s} · ${q.st}`),h('p',{},q.r),
   h('button',{class:'btn alt',onclick:async()=>{qs.favorite=!qs.favorite;await db.put('quoteState',qs);again()}},qs.favorite?'★ Favorite':'☆ Ajouter aux favoris')),
  h('div',{class:'row'},
   h('button',{class:'btn alt',onclick:()=>{inp.scrollIntoView({block:'center'});inp.focus()}},'＋ Tâche'),
   h('a',{class:'btn alt',href:'#/cycling'},'🚴 Séance'),h('a',{class:'btn alt',href:'#/journal'},'📓 Journal'),h('a',{class:'btn alt',href:'#/goals'},'🎯 Objectifs')));
}
export default{id:'dashboard',label:'Accueil',icon:'🏠',render:view};

import{h,uid}from './core/util.js';
import*as db from './core/db.js';
import{backupStatus}from './core/backup.js';
import{start}from './core/router.js';
import dashboard from './modules/dashboard.js';
import settings from './modules/settings.js';
import stub from './modules/stub.js';
import cycling from './modules/cycling.js';
import more from './modules/more.js';
const mods=[dashboard,stub('goals','Objectifs','🎯','phase 2'),cycling,stub('career','Projets','💼','phase 3'),
 stub('finance','Finances','💶','phase 3'),stub('learning','Apprentissage','📚','phase 3'),stub('journal','Journal','📓','phase 2'),settings];
const all=[...mods,more(mods)],bar=['dashboard','goals','cycling','journal','more'];
const link=m=>h('a',{href:'#/'+m.id,'data-id':m.id},h('span',{class:'ic'},m.icon),h('span',{},m.label));
const chip=document.getElementById('chip');
const upd=async()=>{const s=await backupStatus();chip.textContent=s.t;chip.className='chip'+(s.warn?' warn':'')};
(async()=>{
 try{await db.open();if(!await db.getMeta('deviceId'))await db.setMeta('deviceId',uid());navigator.storage?.persist?.()}
 catch(e){document.getElementById('view').textContent='Stockage local indisponible : '+e.message;return}
 document.getElementById('side').append(...mods.map(link));
 document.getElementById('bar').append(...bar.map(id=>link(all.find(m=>m.id===id))));
 addEventListener('backup',upd);
 start(all,document.getElementById('view'),m=>{
  document.getElementById('title').textContent=m.label==='Accueil'?'PERSONAL OS':m.label;
  document.querySelectorAll('nav a').forEach(a=>{const id=a.dataset.id;a.classList.toggle('on',id===m.id||(id==='more'&&!bar.includes(m.id)))});
  upd()});
})();

import{h}from '../core/util.js';
export default(id,label,icon,phase)=>({id,label,icon,render:r=>r.append(h('section',{class:'card'},h('p',{},'Ce module sera développé en '+phase+'.'),h('p',{class:'mut'},'Aucune donnée n\'y est encore enregistrée.')))});

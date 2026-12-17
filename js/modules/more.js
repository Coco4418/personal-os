import{h}from '../core/util.js';
export default mods=>({id:'more',label:'Plus',icon:'☰',hidden:true,render:r=>r.append(h('section',{class:'card'},h('ul',{class:'list'},mods.filter(m=>!m.hidden).map(m=>h('li',{},h('a',{href:'#/'+m.id},m.icon+'  '+m.label))))))});

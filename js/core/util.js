export function h(tag,attrs={},...kids){const e=document.createElement(tag);
 for(const[k,v]of Object.entries(attrs)){if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='class')e.className=v;else if(v!==false&&v!=null)e.setAttribute(k,v===true?'':v)}
 for(const c of kids.flat())e.append(c?.nodeType?c:document.createTextNode(c??''));return e}
const p=n=>String(n).padStart(2,'0');
export const today=(d=new Date())=>`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`; // YYYY-MM-DD local
export const fmtDate=iso=>iso?iso.slice(0,10).split('-').reverse().join('/'):'';
export const uid=()=>crypto.randomUUID();
export const ask=m=>Promise.resolve(window.confirm(m));
export function toast(m){const t=h('div',{class:'toast',role:'status'},m);document.body.append(t);setTimeout(()=>t.remove(),2600)}

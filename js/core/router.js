// #/module/param1/param2 -> module.render(view,[param1,param2]). Garde : confirmation avant de quitter un formulaire modifié.
let guard=null,cur=location.hash,skip=false;
export const setGuard=f=>{guard=f};
addEventListener('beforeunload',e=>{if(guard?.()){e.preventDefault();e.returnValue=''}});
export function start(mods,view,onChange){
 const go=()=>{
  if(skip){skip=false;return}
  if(guard?.()&&!confirm('Quitter sans enregistrer les modifications ?')){skip=true;location.hash=cur;return}
  guard=null;cur=location.hash;
  const[id,...ps]=location.hash.slice(2).split('/'),m=mods.find(x=>x.id===(id||'dashboard'))||mods[0];
  view.replaceChildren();m.render(view,ps.map(p=>{try{return decodeURIComponent(p)}catch{return p}}));onChange(m)};
 addEventListener('hashchange',go);go()}

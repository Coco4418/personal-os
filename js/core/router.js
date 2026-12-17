export function start(mods,view,onChange){
 const go=()=>{const id=location.hash.slice(2)||'dashboard',m=mods.find(x=>x.id===id)||mods[0];
  view.replaceChildren();m.render(view);onChange(m)};
 addEventListener('hashchange',go);go()}

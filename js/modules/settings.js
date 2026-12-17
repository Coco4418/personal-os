import{h,toast,ask}from '../core/util.js';
import{backupStatus,exportData,importData,wipe}from '../core/backup.js';
async function view(root){
 const st=await backupStatus(),pers=await navigator.storage?.persisted?.();
 let mode='merge';
 const file=h('input',{type:'file',accept:'application/json,.json',hidden:true,onchange:async()=>{
  const f=file.files[0];file.value='';if(!f)return;
  try{if(mode==='replace'&&!await ask('Remplacer toutes les données actuelles par ce fichier ? Une sauvegarde de sécurité sera créée d\'abord.'))return;
   await importData(f,mode);toast('Import terminé.');setTimeout(()=>location.reload(),900)}catch(e){toast('Échec : '+e.message)}}});
 const pick=m=>()=>{mode=m;file.click()};
 root.append(
  h('section',{class:'card'},h('h3',{},'Sauvegarde'),h('p',{class:st.warn?'warn-t':'mut'},st.t),
   h('p',{class:'mut'},'Fais un export régulièrement : le navigateur peut effacer les données locales, même si l\'app est installée sur l\'écran d\'accueil.'),
   h('div',{class:'row'},h('button',{class:'btn',onclick:async()=>{try{const r=await exportData();if(r){toast(r==='partagé'?'Sauvegarde partagée.':'Fichier JSON généré : vérifie ton dossier Téléchargements.');root.replaceChildren();view(root)}}catch(e){toast('Échec : '+e.message)}}},'Exporter (JSON)'))),
  h('section',{class:'card'},h('h3',{},'Restauration'),
   h('p',{class:'mut'},'Fusionner garde, pour chaque élément, la version la plus récente. Remplacer efface les données actuelles.'),
   h('div',{class:'row'},h('button',{class:'btn alt',onclick:pick('merge')},'Importer (fusionner)'),h('button',{class:'btn alt',onclick:pick('replace')},'Importer (remplacer)')),file),
  h('section',{class:'card'},h('h3',{},'Réinitialisation'),
   h('button',{class:'btn danger',onclick:async()=>{
    if(!await ask('Supprimer TOUTES les données ? Pense à exporter avant.'))return;
    if(!await ask('Dernière confirmation : action irréversible.'))return;
    await wipe();toast('Données supprimées.');setTimeout(()=>location.reload(),900)}},'Tout réinitialiser')),
  h('section',{class:'card'},h('h3',{},'À propos'),h('p',{class:'mut'},'PERSONAL OS · Phase 1 (socle) · v0.1.0'),
   h('p',{class:'mut'},'Stockage persistant : '+(pers===undefined?'non supporté':pers?'accordé':'non accordé (non garanti)'))));
}
export default{id:'settings',label:'Paramètres',icon:'⚙️',render:view};

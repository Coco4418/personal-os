import*as db from './db.js';import{today}from './util.js';import{validateBackup}from './validate.js';
export async function backupStatus(){const l=await db.getMeta('lastBackupAt');
 if(!l)return{t:'Jamais sauvegardé',warn:true};
 const j=Math.floor((Date.now()-new Date(l))/864e5);
 return{t:j?`Sauvegarde il y a ${j} j`:'Sauvegardé aujourd\'hui',warn:j>=7}}
// Environnement réel du navigateur (injectable pour les tests).
const realEnv=()=>({
 coarse:typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches, // écran tactile = téléphone/tablette
 canShare:f=>!!navigator.canShare?.({files:[f]}),
 share:f=>navigator.share({files:[f],title:f.name}),
 download:f=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.rel='noopener';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}});
// Livre le fichier. Retourne 'partagé', 'téléchargé' ou false (partage annulé volontairement).
// Partage natif uniquement sur appareil tactile ; tout échec du partage (sauf annulation) bascule sur le téléchargement.
export async function deliver(file,env=realEnv()){
 try{if(env.coarse&&env.canShare(file)){await env.share(file);return 'partagé'}}
 catch(e){if(e?.name==='AbortError')return false}
 env.download(file);return 'téléchargé'}
export async function exportData(){
 const d=await db.open(),data={};for(const n of d.objectStoreNames)data[n]=await db.allRaw(n);
 const payload={app:'personal-os',schemaVersion:db.VER,exportedAt:new Date().toISOString(),deviceId:await db.getMeta('deviceId'),data};
 const name=`personal-os-${today()}.json`,file=new File([JSON.stringify(payload,null,1)],name,{type:'application/json'});
 const r=await deliver(file);if(!r)return false;
 await db.setMeta('lastBackupAt',new Date().toISOString());dispatchEvent(new Event('backup'));return r}
// Ordre imposé : 1) lecture + validation complète (aucune écriture) 2) sauvegarde de sécurité si « remplacer » 3) écriture atomique.
export async function importData(file,mode){
 if(mode!=='merge'&&mode!=='replace')throw new Error('Mode d\'import inconnu.');
 let j;try{j=JSON.parse(await file.text())}catch{throw new Error('Le fichier n\'est pas un JSON valide.')}
 const rapport=validateBackup(j,db.STORES,db.VER);
 if(mode==='replace'&&!await exportData())throw new Error('Sauvegarde de sécurité annulée : rien n\'a été modifié.');
 const keep={};for(const k of['deviceId','lastBackupAt'])keep[k]=await db.getMeta(k);
 await db.restore(j.data,mode);
 for(const k in keep)if(keep[k]!==undefined)await db.setMeta(k,keep[k]);
 return rapport}
export const wipe=()=>db.restore({},'replace');

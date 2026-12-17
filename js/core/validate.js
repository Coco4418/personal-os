import{isDay as day}from './dates.js';import{sessionErrors}from '../domain/cycling.js';
// Valide un fichier de sauvegarde SANS rien écrire. Lance une Error (en français) au premier défaut.
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const str=v=>typeof v==='string'&&v.trim()!=='';
const iso=v=>typeof v==='string'&&!isNaN(Date.parse(v));
const bool=v=>typeof v==='boolean';
const opt=f=>v=>v===undefined||f(v);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
// Champs propres à chaque store (en plus de la clé, createdAt, updatedAt et deletedAt communs).
// priority : 1 haute, 2 normale, 3 basse ; facultatif pour les anciennes tâches.
const RULES={
 meta:{value:v=>v!==undefined},
 tasks:{title:str,date:day,done:bool,priority:opt(v=>[1,2,3].includes(v))},
 quoteState:{favorite:bool,shownOn:v=>Array.isArray(v)&&v.every(day)}
};
const EXTRA={cyclingSessions:r=>sessionErrors(r)}; // règles complètes d'une séance (mêmes que le formulaire, sans contrôle de date future)
export function validateBackup(j,stores,ver){
 const bad=m=>{throw new Error(m)};
 if(!obj(j)||j.app!=='personal-os')bad('Fichier non reconnu : ce n\'est pas une sauvegarde PERSONAL OS.');
 if(!Number.isInteger(j.schemaVersion)||j.schemaVersion<1)bad('Version de sauvegarde invalide.');
 if(j.schemaVersion>ver)bad('Sauvegarde issue d\'une version plus récente de l\'application.');
 if(!iso(j.exportedAt))bad('Date d\'export invalide.');
 if(!obj(j.data))bad('Section « data » manquante.');
 for(const n of Object.keys(j.data))if(!has(stores,n))bad(`Store inconnu : « ${n} ».`);
 let records=0;
 for(const[n,def]of Object.entries(stores)){
  const rows=has(j.data,n)?j.data[n]:undefined;
  if(rows===undefined){if(def.since<=j.schemaVersion)bad(`Store manquant : « ${n} ».`);continue}
  if(!Array.isArray(rows))bad(`« ${n} » doit être une liste.`);
  const kp=def.key||'id',seen=new Set();
  rows.forEach((r,i)=>{const w=`${n}[${i}]`;
   if(!obj(r))bad(`${w} : élément invalide.`);
   if(!str(r[kp]))bad(`${w} : champ « ${kp} » manquant.`);
   if(seen.has(r[kp]))bad(`${w} : doublon de « ${kp} ».`);
   seen.add(r[kp]);
   if(!iso(r.createdAt)||!iso(r.updatedAt))bad(`${w} : createdAt/updatedAt invalides.`);
   if(r.deletedAt!==undefined&&!iso(r.deletedAt))bad(`${w} : deletedAt invalide.`);
   for(const[f,ok]of Object.entries(RULES[n]||{}))if(!ok(r[f]))bad(`${w} : champ « ${f} » invalide.`);
   const x=EXTRA[n]?.(r);if(x){const k=Object.keys(x)[0];if(k)bad(`${w} : ${x[k]}`)}});
  records+=rows.length}
 return{stores:Object.keys(j.data).length,records}}

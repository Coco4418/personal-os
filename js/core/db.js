// Seul point d'accès à IndexedDB. Suppression logique (deletedAt) pour préparer la synchro.
export const VER=2,NAME='personal-os';
// since = version du schéma où le store est apparu (sert à valider d'anciennes sauvegardes).
export const STORES={meta:{key:'key',since:1},tasks:{idx:['date','done'],since:1},quoteState:{since:1},cyclingSessions:{idx:['date'],since:2}};
let _db;
export const open=()=>_db??=new Promise((ok,ko)=>{const r=indexedDB.open(NAME,VER);
 r.onupgradeneeded=()=>{const d=r.result;for(const[n,c]of Object.entries(STORES))if(!d.objectStoreNames.contains(n)){const s=d.createObjectStore(n,{keyPath:c.key||'id'});(c.idx||[]).forEach(i=>s.createIndex(i,i))}};
 r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();_db=undefined};ok(r.result)};r.onerror=()=>ko(r.error)});
const tx=async(s,m,f)=>{const d=await open();return new Promise((ok,ko)=>{const t=d.transaction(s,m);const q=f(t.objectStore(s));t.oncomplete=()=>ok(q?.result);t.onerror=()=>ko(t.error)})};
export const allRaw=s=>tx(s,'readonly',o=>o.getAll());
export const all=async s=>(await allRaw(s)).filter(x=>!x.deletedAt);
export const get=(s,k)=>tx(s,'readonly',o=>o.get(k));
export const put=async(s,v)=>{v.updatedAt=new Date().toISOString();v.createdAt??=v.updatedAt;await tx(s,'readwrite',o=>o.put(v));return v};
export const remove=async(s,k)=>{const v=await get(s,k);if(v){v.deletedAt=new Date().toISOString();await put(s,v)}};
export const getMeta=async k=>(await get('meta',k))?.value;
export const setMeta=(k,value)=>put('meta',{key:k,value});
const SKIP=['deviceId','lastBackupAt']; // propres à l'appareil : jamais importés
// Une seule transaction : en cas d'erreur, tout est annulé (y compris le clear). mode : 'replace' | 'merge'.
// À appeler uniquement avec des données déjà validées (validate.js).
export async function restore(data,mode){const d=await open(),names=[...d.objectStoreNames];
 return new Promise((ok,ko)=>{const t=d.transaction(names,'readwrite');
  t.oncomplete=ok;t.onerror=()=>ko(t.error);t.onabort=()=>ko(t.error||new Error('Écriture annulée, données inchangées.'));
  try{for(const n of names){const o=t.objectStore(n);if(mode==='replace')o.clear();
   for(const v of data[n]||[]){if(n==='meta'&&SKIP.includes(v.key))continue;
    if(mode==='replace')o.put(v);else o.get(v[o.keyPath]).onsuccess=e=>{const x=e.target.result;if(!x||(x.updatedAt||'')<(v.updatedAt||''))o.put(v)}}}}
  catch(e){try{t.abort()}catch{}ko(e)}})}

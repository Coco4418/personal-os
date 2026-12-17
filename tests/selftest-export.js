// Tests de deliver() (export) avec un environnement simulé : ils ne prouvent PAS le comportement des vrais navigateurs.
import{deliver}from '../js/core/backup.js';
const err=(name,m)=>Object.assign(new Error(m),{name});
const mk=o=>{const c={share:0,dl:0};const e={coarse:true,canShare:()=>true,share:async()=>{},download:()=>{},...o};
 return{c,e:{...e,share:async f=>{c.share++;return e.share(f)},download:f=>{c.dl++;return e.download(f)}}}};
// [nom, surcharges, résultat attendu, appels share, appels download]
const cas=[
['bureau : téléchargement direct, partage non utilisé',{coarse:false},'téléchargé',0,1],
['bureau : même si le partage lèverait « Permission denied »',{coarse:false,share:async()=>{throw err('NotAllowedError','Permission denied')}},'téléchargé',0,1],
['mobile : partage réussi',{},'partagé',1,0],
['mobile : « Permission denied » -> repli téléchargement',{share:async()=>{throw err('NotAllowedError','Permission denied')}},'téléchargé',1,1],
['mobile : annulation (AbortError) -> ni erreur ni téléchargement',{share:async()=>{throw err('AbortError','annulé')}},false,1,0],
['partage indisponible (canShare faux) -> téléchargement',{canShare:()=>false},'téléchargé',0,1],
['canShare qui lève une erreur -> téléchargement',{canShare:()=>{throw new TypeError('x')}},'téléchargé',0,1],
['échec du téléchargement -> erreur remontée (pas de faux succès)',{coarse:false,download:()=>{throw new Error('KO')}},'erreur',0,1]];
export async function run(){const out=[];
 for(const[nom,o,att,s,d]of cas){const{c,e}=mk(o);let r;try{r=await deliver({name:'x.json'},e)}catch{r='erreur'}
  out.push({nom:'export : '+nom,ok:r===att&&c.share===s&&c.dl===d})}return out}

import*as db from '../core/db.js';import{isDay}from '../core/dates.js';import{uid,today}from '../core/util.js';
export const LIM={maxMin:300,minInterval:0.1,maxW:2000,minHr:30,maxHr:250,maxIntervals:50,maxComment:1000};
// Saisie texte -> nombre (virgule acceptée). Invalide -> NaN.
export const parseNum=v=>{if(typeof v==='number')return v;const t=String(v??'').trim().replace(',','.');return /^\d+(\.\d+)?$/.test(t)?Number(t):NaN};
const isN=v=>typeof v==='number'&&Number.isFinite(v);
function seg(sg,p,e,opt){ // opt : échauffement/récupération (durée 0 autorisée, watts/BPM alors facultatifs)
 const m=sg?.min,lo=opt?0:LIM.minInterval,ok=opt&&m===0;
 if(m==null)e[p+'.min']='Durée requise.';
 else if(!isN(m))e[p+'.min']='Durée invalide.';
 else if(m<lo||m>LIM.maxMin)e[p+'.min']=`Entre ${String(lo).replace('.',',')} et ${LIM.maxMin} min.`;
 else if(Math.round(m*10)/10!==m)e[p+'.min']='Une décimale maximum.';
 for(const[f,a,b]of[['watts',0,LIM.maxW],['hr',LIM.minHr,LIM.maxHr]]){const v=sg?.[f];
  if(v==null){if(!ok)e[p+'.'+f]='Valeur requise.'}
  else if(!isN(v)||!Number.isInteger(v)||v<a||v>b)e[p+'.'+f]=`Entier de ${a} à ${b}.`}}
// Valide une séance (nombres déjà convertis). maxDay : date maximale (formulaire) ; omise à l'import.
export function sessionErrors(s,maxDay){const e={};
 if(s===null||typeof s!=='object'||Array.isArray(s))return{session:'Séance invalide.'};
 if(!isDay(s.date))e.date='Date invalide.';else if(maxDay&&s.date>maxDay)e.date='La date ne peut pas être dans le futur.';
 seg(s.warmup,'warmup',e,true);seg(s.cooldown,'cooldown',e,true);
 if(!Array.isArray(s.intervals)||s.intervals.length<1)e.intervals='Au moins un intervalle.';
 else if(s.intervals.length>LIM.maxIntervals)e.intervals=`${LIM.maxIntervals} intervalles maximum.`;
 else s.intervals.forEach((x,i)=>seg(x,'intervals.'+i,e,false));
 if(!Number.isInteger(s.rpe)||s.rpe<1||s.rpe>10)e.rpe='Ressenti : entier de 1 à 10.';
 if(s.comment!=null&&(typeof s.comment!=='string'||s.comment.length>LIM.maxComment))e.comment=`${LIM.maxComment} caractères maximum.`;
 return e}
// Manipulation des blocs (fonctions pures)
export const move=(a,i,d)=>{const j=i+d;if(j<0||j>=a.length)return a;const b=[...a];[b[i],b[j]]=[b[j],b[i]];return b};
export const dup=(a,i)=>a.length>=LIM.maxIntervals?a:[...a.slice(0,i+1),{...a[i]},...a.slice(i+1)];
export const del=(a,i)=>a.length<=1?a:a.filter((_,k)=>k!==i);
// Accès données (via core/db uniquement)
export const list=async()=>(await db.all('cyclingSessions')).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:a.createdAt<b.createdAt?1:-1);
export const getOne=async id=>{const x=await db.get('cyclingSessions',id);return x&&!x.deletedAt?x:null};
export async function save(s){const e=sessionErrors(s,today());
 if(Object.keys(e).length)throw Object.assign(new Error('Saisie invalide.'),{errors:e});
 s.id??=uid();return db.put('cyclingSessions',s)}
export const remove=id=>db.remove('cyclingSessions',id);

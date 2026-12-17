// Calculs purs. Durée : tous les segments de durée > 0. Puissance : uniquement les segments dont les watts sont connus
// (utile pour l'aperçu en direct d'une saisie incomplète ; identique pour une séance valide).
const r1=n=>Math.round(n*10)/10;
export function sessionStats(s){
 const d=[s.warmup,...s.intervals,s.cooldown].filter(x=>x&&x.min>0),p=d.filter(x=>Number.isFinite(x.watts));
 const total=d.reduce((a,x)=>a+x.min,0),pm=p.reduce((a,x)=>a+x.min,0);
 const avg=pm>0?p.reduce((a,x)=>a+x.watts*x.min,0)/pm:0; // moyenne pondérée par la durée
 return{totalMin:r1(total),avgWatts:Math.round(avg),
  maxSegWatts:p.length?Math.max(...p.map(x=>x.watts)):0, // plus haute moyenne de segment, PAS un pic instantané
  intervals:s.intervals.length}}

// Jour calendaire réel : on reconstruit la date et on refuse toute normalisation (ex. 2026-02-31 -> 03-03).
export const isDay=v=>{const m=typeof v==='string'&&/^(\d{4})-(\d{2})-(\d{2})$/.exec(v);if(!m)return false;
 const y=+m[1],mo=+m[2],d=+m[3],t=new Date(0);t.setUTCFullYear(y,mo-1,d);
 return t.getUTCFullYear()===y&&t.getUTCMonth()===mo-1&&t.getUTCDate()===d};

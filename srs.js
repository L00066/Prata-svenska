// Spaced Repetition: Leicht beim ersten Mal in 2 Tagen, danach verdoppelt sich der Abstand jedes Mal. Mittel morgen, Schwer noch in derselben Lerneinheit.
// Nach Mittel und Schwer beginnt Leicht wieder bei 2 Tagen.
export const MIN=6e4,DAY=864e5,ROLL=4*36e5; // Der Lerntag wechselt um 4 Uhr morgens.
export const dayKey=(t=Date.now())=>{const d=new Date(t-ROLL);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export const dayStart=(t=Date.now())=>{const d=new Date(t-ROLL);d.setHours(0,0,0,0);return d.getTime()+ROLL};
const plusDays=(t,n)=>{const d=new Date(dayStart(t));d.setDate(d.getDate()+n);return d.getTime()};
const MAX=365;
const tage=(c,q)=>q===1?1:c.st==='rev'?Math.min(MAX,Math.max(2,Math.round(c.iv*2))):2;
export const fresh=()=>({st:'learn',step:0,iv:0,ef:2.5,due:0,reps:0,lapses:0});
// q: 0 Schwer, 1 Mittel, 2 Leicht. rv zählt die gewussten Abfragen und bestimmt, in welche Richtung als Nächstes gefragt wird.
export function rate(c,q,now=Date.now()){
  const rv=c.rv??(c.st==='rev'?c.reps:-1);c={...c,reps:c.reps+1,last:now};
  if(!q){if(c.st==='rev')c.lapses++;if(rv>=0)c.rv=rv;return{...c,st:'learn',iv:0,due:now+MIN}} // vorher kommen, wenn möglich, noch ein paar andere Karten
  const iv=tage(c,q);return{...c,st:'rev',iv,due:plusDays(now,iv),rv:rv+1};
}
export const preview=(c,q)=>!q?'gleich noch mal':q===1?'morgen':`in ${tage(c,q)} Tagen`;

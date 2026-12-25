// Spaced Repetition nach dem SM-2-Prinzip mit kurzen Lernschritten.
export const MIN=6e4,DAY=864e5,ROLL=4*36e5; // Der Lerntag wechselt um 4 Uhr morgens.
export const dayKey=(t=Date.now())=>{const d=new Date(t-ROLL);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export const dayStart=(t=Date.now())=>{const d=new Date(t-ROLL);d.setHours(0,0,0,0);return d.getTime()+ROLL};
const plusDays=(t,n)=>{const d=new Date(dayStart(t));d.setDate(d.getDate()+n);return d.getTime()};
const STEPS=[1,10]; // Minuten
export const fresh=()=>({st:'learn',step:0,iv:0,ef:2.5,due:0,reps:0,lapses:0});
// q: 0 Nochmal, 1 Schwer, 2 Gut, 3 Leicht
export function rate(c,q,now=Date.now()){
  c={...c,reps:c.reps+1,last:now};
  if(c.st==='learn'){
    if(q===0){c.step=0;c.due=now+STEPS[0]*MIN}
    else if(q===1){c.due=now+6*MIN}
    else if(c.step<STEPS.length-1){c.step++;c.due=now+(q===3?2:STEPS[c.step])*MIN} // auch „Leicht“ überspringt die zweite Richtung nicht
    else{c.st='rev';c.iv=q===3?Math.max(4,c.iv):Math.max(1,c.iv);c.due=plusDays(now,c.iv)}
    return c;
  }
  if(q===0){c.lapses++;c.ef=Math.max(1.3,c.ef-.2);c.st='learn';c.step=0;c.iv=Math.max(1,Math.round(c.iv*.3));c.due=now+STEPS[0]*MIN;return c}
  const iv=c.iv;
  if(q===1){c.ef=Math.max(1.3,c.ef-.15);c.iv=Math.max(iv+1,Math.round(iv*1.2))}
  if(q===2)c.iv=iv<2?3:Math.max(iv+1,Math.round(iv*c.ef));
  if(q===3){c.ef+=.1;c.iv=iv<2?5:Math.max(iv+2,Math.round(iv*c.ef*1.3))}
  c.iv=Math.min(c.iv,730);c.due=plusDays(now,c.iv);
  return c;
}
export const preview=(c,q,now=Date.now())=>{const d=rate(c,q,now);if(d.st==='learn')return Math.round((d.due-now)/MIN)+' Min.';return d.iv<31?d.iv+(d.iv===1?' Tag':' Tage'):d.iv<365?Math.round(d.iv/30)+(Math.round(d.iv/30)===1?' Monat':' Monate'):(d.iv/365).toFixed(1).replace('.',',')+' Jahre'};

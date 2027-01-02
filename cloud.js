// Freiwillige Sicherung in ein eigenes privates GitHub-Repository. Ohne Einrichtung passiert hier nichts.
// Zugangsdaten liegen getrennt vom Lernstand nur auf diesem Gerät und kommen in keine Sicherungsdatei.
const KEY='svenska-cloud',FILE='schwedisch-fortschritt.json',API='https://api.github.com/repos/';
export let C=(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}})();
export function setCloud(o){C={...C,...o};localStorage.setItem(KEY,JSON.stringify(C))}
export function forget(){C={};localStorage.removeItem(KEY)}
export const cloudOn=()=>!!(C.on&&C.repo&&C.token);
class Fail extends Error{}
async function gh(path,o={}){
  let r;try{r=await fetch(API+C.repo+path,{cache:'no-store',...o,headers:{authorization:'Bearer '+C.token,accept:'application/vnd.github+json','x-github-api-version':'2022-11-28',...o.headers}})}catch{throw new Fail('Keine Verbindung zu GitHub.')}
  if(r.status===401)throw new Fail('GitHub nimmt den Zugriffsschlüssel nicht an. Vielleicht ist er abgelaufen.');
  if(r.status===403)throw new Fail('Der Zugriffsschlüssel darf in diesem Repository nicht lesen und schreiben.');
  return r;
}
const max=(a,b)=>{const o={...a};for(const k in b)o[k]=typeof b[k]==='number'?Math.max(o[k]||0,b[k]):o[k]??b[k];return o};
// Führt zwei Lernstände zusammen: je Karte zählt der neuere Stand.
export function mergeState(a,b){
  const newer=(x={},y={},t)=>{const o={...x};for(const k in y)if(!o[k]||(y[k][t]||0)>(o[k][t]||0))o[k]=y[k];return o};
  const o={...a,cards:newer(a.cards,b.cards,'last'),own:newer(a.own,b.own,'ts'),hoer:newer(a.hoer,b.hoer,'last'),les:newer(a.les,b.les,'last'),kn:newer(a.kn,b.kn,'last'),gram:newer(a.gram,b.gram,'last'),gr:newer(a.gr,b.gr,'last'),fh:newer(a.fh,b.fh,'last'),tk:newer(a.tk,b.tk,'last'),ue:newer(a.ue,b.ue,'last'),rw:newer(a.rw,b.rw,'last'),seen:max(a.seen,b.seen),test:max(a.test,b.test),del:max(a.del,b.del),days:{...a.days}};
  for(const k in b.days||{})o.days[k]=max(o.days[k]||{},b.days[k]);
  for(const k in o.del)if(!o.own[k]||o.own[k].ts<=o.del[k]){delete o.own[k];delete o.cards[k];delete o.kn[k]}
  return o;
}
const b64=s=>{const u=new TextEncoder().encode(s);let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(t)};
const strip=s=>{const{set,aiUse,...o}=s;return o};
// get liefert den Stand, put übernimmt den zusammengeführten.
export async function sync(get,put){
  for(let i=0;i<3;i++){
    const info=await gh('');if(info.status===404)throw new Fail('Dieses Repository gibt es nicht, oder der Zugriffsschlüssel gilt nicht dafür.');
    if(!info.ok)throw new Fail(`GitHub meldet einen Fehler (${info.status}).`);
    if(!(await info.json()).private)throw new Fail('Dieses Repository ist öffentlich. Nimm für den Lernstand ein privates.');
    const l=await gh('/contents/');let sha=null,remote=null; // 404: Repository ist noch leer
    if(l.ok)sha=(await l.json()).find(f=>f.name===FILE)?.sha||null;
    if(sha){const r=await gh('/contents/'+FILE,{headers:{accept:'application/vnd.github.raw+json'}});if(!r.ok)throw new Fail(`Die Sicherung ließ sich nicht lesen (${r.status}).`);try{remote=await r.json()}catch{throw new Fail('Die Sicherung im Repository ist beschädigt.')}
      if(remote?.v!==1||typeof remote.cards!=='object')throw new Fail('Die Datei im Repository ist keine Sicherung dieser App.')}
    if(remote)put(mergeState(get(),remote));
    const now=JSON.stringify(strip(get()));if(remote&&JSON.stringify(remote)===now){setCloud({last:Date.now()});return}
    const w=await gh('/contents/'+FILE,{method:'PUT',body:JSON.stringify({message:'Lernstand gesichert',content:b64(now),...(sha?{sha}:{})})});
    if(w.ok){setCloud({last:Date.now()});return}
    if(w.status!==409&&w.status!==422)throw new Fail(w.status===404?'Der Zugriffsschlüssel darf nur lesen. Gib ihm bei „Contents“ das Recht „Read and write“.':`Speichern ging nicht (${w.status}).`);
  }
  throw new Fail('Ein anderes Gerät speichert gerade. Versuch es gleich noch einmal.');
}

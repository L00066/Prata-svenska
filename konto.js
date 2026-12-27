// Freiwilliges Konto: Anmeldung mit E-Mail und Passwort, der Lernstand liegt bei Google Firebase.
// Die Kennungen unten sind öffentlich und kein Geheimnis. Den Schutz übernehmen die Zugriffsregeln: Jeder kommt nur an seinen eigenen Stand.
// Passwörter speichert die App nie. Zugangsdaten und API-Schlüssel gehören nicht zum gesicherten Lernstand.
import {mergeState} from './cloud.js?v=46b8cd76';
const FB={key:'AIzaSyAHclpW07FCQ3vSMNy65UmDbRIw3PXndjo',projekt:'prata-svenska-79f28'};
const AUTH='https://identitytoolkit.googleapis.com/v1/accounts:',TOKEN='https://securetoken.googleapis.com/v1/token',NAME=`projects/${FB.projekt}/databases/(default)/documents`,DB='https://firestore.googleapis.com/v1/'+NAME;
const KEY='svenska-konto',VON='svenska-konto-von',STUECK=240000;
const lies=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return{}}};
export let K=lies(KEY);
const setK=o=>{K={...K,...o};localStorage.setItem(KEY,JSON.stringify(K))};
const leer=()=>{K={};ID={};localStorage.removeItem(KEY)};
export const kontoOn=()=>!!K.rt;
// Zu welchem Konto der Lernstand auf diesem Gerät gehört, auch nach dem Abmelden.
export const von=()=>lies(VON).email||'';
class Fail extends Error{constructor(m,c){super(m);this.code=c}}
const OFFLINE='Keine Verbindung. Dein Lernstand bleibt auf dem Gerät und wird später gesichert.';
async function hol(u,o){let r;try{r=await fetch(u,{cache:'no-store',...o})}catch{throw new Fail(OFFLINE,'netz')}let j=null;try{j=await r.json()}catch{}return{r,j}}
const TEXT={EMAIL_EXISTS:'Zu dieser E-Mail-Adresse gibt es schon ein Konto. Melde dich damit an.',INVALID_EMAIL:'Diese E-Mail-Adresse ist nicht gültig.',MISSING_EMAIL:'Trag deine E-Mail-Adresse ein.',MISSING_PASSWORD:'Trag dein Passwort ein.',
  INVALID_LOGIN_CREDENTIALS:'E-Mail-Adresse oder Passwort stimmt nicht.',INVALID_PASSWORD:'E-Mail-Adresse oder Passwort stimmt nicht.',EMAIL_NOT_FOUND:'E-Mail-Adresse oder Passwort stimmt nicht.',USER_DISABLED:'Dieses Konto ist gesperrt.',
  WEAK_PASSWORD:'Das Passwort ist zu kurz.',PASSWORD_DOES_NOT_MEET_REQUIREMENTS:'Das Passwort erfüllt die Vorgaben nicht. Nimm ein längeres mit Zahlen und Großbuchstaben.',TOO_MANY_ATTEMPTS_TRY_LATER:'Zu viele Versuche. Warte ein paar Minuten.',
  OPERATION_NOT_ALLOWED:'Die Anmeldung mit E-Mail und Passwort ist in Firebase noch nicht eingeschaltet.',CONFIGURATION_NOT_FOUND:'Die Anmeldung ist in Firebase noch nicht eingerichtet.',PASSWORD_LOGIN_DISABLED:'Die Anmeldung mit E-Mail und Passwort ist in Firebase noch nicht eingeschaltet.',ADMIN_ONLY_OPERATION:'Neue Konten sind zurzeit nicht möglich.'};
async function auth(was,body){
  const{r,j}=await hol(AUTH+was+'?key='+FB.key,{method:'POST',headers:{'content-type':'application/json','x-firebase-locale':'de'},body:JSON.stringify(body)});if(r.ok)return j;
  const c=String(j?.error?.message||'').split(/[ :]/)[0];throw new Fail(TEXT[c]||`Das hat nicht geklappt (${c||r.status}).`,c)}
/* Die Anmeldung gilt eine Stunde und wird mit rt still erneuert. ID liegt nur im Arbeitsspeicher. */
let ID={};
const merkId=(t,s)=>ID={t,bis:Date.now()+(+s-120)*1000};
async function idToken(){
  if(ID.t&&ID.bis>Date.now())return ID.t;if(!K.rt)throw new Fail('Melde dich neu an.','neu');
  const{r,j}=await hol(TOKEN+'?key='+FB.key,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:K.rt})});
  if(!r.ok){const c=String(j?.error?.message||'').split(/[ :]/)[0];if(['TOKEN_EXPIRED','USER_DISABLED','USER_NOT_FOUND','INVALID_REFRESH_TOKEN','INVALID_GRANT_TYPE','MISSING_REFRESH_TOKEN'].includes(c)){setK({rt:''});throw new Fail('Deine Anmeldung ist abgelaufen. Melde dich neu an.','neu')}throw new Fail(`Die Anmeldung ließ sich nicht erneuern (${c||r.status}).`)}
  setK({rt:j.refresh_token});return merkId(j.id_token,j.expires_in).t}
async function db(pfad,o={}){
  const t=await idToken(),{r,j}=await hol(pfad,{...o,headers:{authorization:'Bearer '+t,'content-type':'application/json'}}),e=(Array.isArray(j)?j[0]:j)?.error;
  if(r.ok)return j;const m=e?.message||'';
  if(r.status===401){ID={};throw new Fail('Die Anmeldung wurde nicht angenommen. Versuch es gleich noch einmal.')}
  if(r.status===403)throw new Fail(/API/.test(m)?'Der Speicher (Firestore) ist in Firebase noch nicht eingerichtet.':'Firebase lässt den Zugriff nicht zu. Prüf dort in Firestore die Zugriffsregeln (Rules).','regeln');
  if(r.status===404&&/database/i.test(m)&&!/^Document/.test(m))throw new Fail('In Firebase fehlt noch die Firestore-Datenbank.','db');
  if(r.status===429)throw new Fail('Heute ist das kostenlose Kontingent aufgebraucht. Dein Lernstand bleibt auf dem Gerät und wird später gesichert.','voll');
  throw new Fail(`Der Speicher meldet einen Fehler (${r.status}).`,e?.status||String(r.status))}

// Gleicher Stand ergibt auf jedem Gerät denselben Text, sonst würden zwei Geräte sich gegenseitig endlos überschreiben.
const ordne=x=>Array.isArray(x)?x.map(ordne):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,ordne(x[k])])):x;
const text=s=>{const{set,aiUse,...o}=s;return JSON.stringify(ordne(o))};
const summe=s=>{let a=5381,b=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=a*33^c;b=b*31^c}return(a>>>0).toString(36)+(b>>>0).toString(36)+s.length.toString(36)};
// Ein Dokument fasst höchstens 1 MB, darum liegt der Stand in Stücken. Zusammengesetzte Zeichen dürfen dabei nicht zerreißen.
const teile=s=>{const o=[];for(let i=0;i<s.length;){let e=Math.min(s.length,i+STUECK);const c=s.charCodeAt(e-1);if(e<s.length&&c>=0xd800&&c<0xdc00)e--;o.push(s.slice(i,e));i=e}return o};
const kopf=async()=>{try{const d=await db(`${DB}/staende/${K.uid}`);return{rev:d.fields.rev.stringValue,n:+d.fields.n.integerValue,zeit:d.updateTime}}catch(e){if(e.code==='NOT_FOUND')return null;throw e}};
const ref=i=>`${NAME}/staende/${K.uid}`+(i===undefined?'':`/teile/${i}`);
async function laden(h){
  const l=await db(DB+':batchGet',{method:'POST',body:JSON.stringify({documents:Array.from({length:h.n},(_,i)=>ref(i))})}),o=[];
  for(const x of l)if(x.found){if(x.found.fields.rev.stringValue!==h.rev)return null;o[+x.found.name.split('/').pop()]=x.found.fields.t.stringValue}
  for(let i=0;i<h.n;i++)if(o[i]===undefined)return null; // ein anderes Gerät schreibt gerade
  let r;try{r=JSON.parse(o.join(''))}catch{}if(r?.v!==1||typeof r.cards!=='object')throw new Fail('Der gespeicherte Lernstand ist beschädigt.');return r}
let laeuft=null;
// get liefert den Stand dieses Geräts, put übernimmt den zusammengeführten. Es geht nie etwas verloren: Je Wort gilt der neuere Stand.
export const abgleich=(get,put)=>laeuft??=(async()=>{
  const uid=K.uid;
  try{for(let i=0;i<4;i++){
    const h=await kopf();if(!h&&K.rev){ID={};await idToken()} // Stand weg: Gibt es das Konto noch?
    if(h&&h.rev!==K.rev){const r=await laden(h);if(K.uid!==uid)return'';if(!r){await new Promise(x=>setTimeout(x,700));continue}put(mergeState(get(),r));setK({rev:h.rev,h:summe(text(r))})}
    const now=text(get()),s=summe(now);if(h&&s===K.h){setK({last:Date.now(),err:''});return''}
    const p=teile(now),rev=Date.now().toString(36)+Math.random().toString(36).slice(2,8),F=o=>({fields:Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==='number'?{integerValue:String(v)}:{stringValue:v}]))});
    if(now.length>9e6)throw new Fail('Dein Lernstand ist zu groß für die Sicherung. Lösche ein paar Bilder bei deinen eigenen Wörtern.');
    const writes=[{update:{name:ref(),...F({rev,n:p.length})},currentDocument:h?{updateTime:h.zeit}:{exists:false}},...p.map((t,i)=>({update:{name:ref(i),...F({rev,t})}}))];
    for(let j=p.length;j<(h?.n||0);j++)writes.push({delete:ref(j)});
    try{await db(DB+':commit',{method:'POST',body:JSON.stringify({writes})})}catch(e){if(['FAILED_PRECONDITION','ABORTED','ALREADY_EXISTS'].includes(e.code)){await new Promise(x=>setTimeout(x,300+Math.random()*600));continue}throw e}
    if(K.uid!==uid)return'';setK({rev,h:s,last:Date.now(),err:''});return''}
    throw new Fail('Ein anderes Gerät speichert gerade. Versuch es gleich noch einmal.')}
  catch(e){const m=e instanceof Fail?e.message:'Die Sicherung ging nicht.';if(K.uid===uid)setK({err:m});return m}
})().finally(()=>laeuft=null);
// Gibt es Änderungen, die noch nicht im Konto sind?
export const offen=s=>kontoOn()&&summe(text(s))!==K.h;
// Nach dem Laden einer Sicherungsdatei muss der Stand im Konto neu eingelesen werden.
export const vergiss=()=>{if(K.uid)setK({rev:'',h:''})};

const rein=(r,email)=>{merkId(r.idToken,r.expiresIn);setK({uid:r.localId,email:r.email||email,rt:r.refreshToken,rev:'',h:'',last:0,err:''});localStorage.setItem(VON,JSON.stringify({uid:r.localId,email:r.email||email}))};
export async function anmelden(email,password,neu){await laeuft;rein(await auth(neu?'signUp':'signInWithPassword',{email,password,returnSecureToken:true}),email)}
export const passwortMail=email=>auth('sendOobCode',{requestType:'PASSWORD_RESET',email}).catch(e=>{if(e.code!=='EMAIL_NOT_FOUND')throw e});
export async function abmelden(){await laeuft;leer()}
// Löscht erst den Lernstand im Konto, dann das Konto selbst. Auf dem Gerät bleibt alles.
export async function loeschen(password){
  await laeuft;const r=await auth('signInWithPassword',{email:K.email,password,returnSecureToken:true});merkId(r.idToken,r.expiresIn);
  const h=await kopf();if(h)await db(DB+':commit',{method:'POST',body:JSON.stringify({writes:[...Array.from({length:h.n},(_,i)=>({delete:ref(i)})),{delete:ref()}]})});
  await auth('delete',{idToken:r.idToken});leer();localStorage.removeItem(VON)}

/* ---------- Abschnitt „Konto“ unter „Mehr“ ---------- */
let neu=false,mail='';
const wann=t=>new Date(t).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'});
export const kurzText=()=>kontoOn()?K.err?'Noch nicht gesichert':'Angemeldet':'Nicht angemeldet';
const stand=()=>!K.err?K.last?'Zuletzt gesichert: '+wann(K.last):'Noch nicht gesichert.':K.err+(K.last?' Zuletzt gesichert: '+wann(K.last)+'.':'');
export const kontoHtml=esc=>kontoOn()?`<p>Angemeldet als <b class="kmail">${esc(K.email)}</b></p><p class="mut" id="k-s" role="status">${esc(stand())}</p>
  <p class="mut">Dein Lernstand wird von selbst gesichert, sobald du Internet hast. Melde dich auf einem anderen Gerät mit derselben Adresse an, dann lernst du dort weiter. API-Schlüssel und Einstellungen bleiben auf diesem Gerät.</p>
  <div class="row"><button class="btn" id="k-go">Jetzt sichern</button><button class="btn line" id="k-ab">Abmelden</button></div>
  <details class="cl" id="k-d"><summary>Konto löschen</summary><p class="mut">Löscht das Konto und den dort gespeicherten Lernstand endgültig. Auf diesem Gerät bleibt dein Lernstand erhalten.</p>
  <form id="k-lf" class="kf"><input type="email" autocomplete="username" value="${esc(K.email)}" hidden readonly><label>Passwort zur Bestätigung<input id="k-lp" type="password" autocomplete="current-password" required></label><button class="btn line">Konto endgültig löschen</button></form></details>`
 :`<p class="mut">Freiwillig und kostenlos. Mit einem Konto geht dein Lernstand nicht verloren und du kannst auf mehreren Geräten lernen. Ohne Konto funktioniert alles wie bisher.</p>
  ${K.err?`<p class="note">${esc(K.err)}</p>`:''}<div class="row" role="group" aria-label="Konto"><button class="btn line sm" data-kn="" aria-pressed="${!neu}">Anmelden</button><button class="btn line sm" data-kn="1" aria-pressed="${neu}">Neues Konto</button></div>
  <form id="k-f" class="kf"><label>E-Mail-Adresse<input id="k-m" type="email" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" required value="${esc(mail||K.email||von())}"></label>
  <label>Passwort${neu?'<small>Mindestens 8 Zeichen</small>':''}<input id="k-p" type="password" autocomplete="${neu?'new-password':'current-password'}" required ${neu?'minlength="8"':''}></label>
  <div id="k-w" class="note" hidden><p>Auf diesem Gerät liegt der Lernstand von <b class="kmail">${esc(von())}</b>. Was soll damit passieren?</p><div class="row"><button type="button" class="btn line" data-kw="mit">In dieses Konto übernehmen</button><button type="button" class="btn line" data-kw="weg">Von diesem Gerät entfernen</button></div></div>
  <p id="k-s" role="status"></p><div class="row"><button class="btn" id="k-go">${neu?'Konto erstellen':'Anmelden'}</button>${neu?'':'<button type="button" class="btn line" id="k-v">Passwort vergessen</button>'}</div></form>
  <p class="mut">${neu?'Mit dem Konto speichert Google Firebase deine E-Mail-Adresse, dein Passwort (verschlüsselt) und deinen Lernstand, auch deine eigenen Wörter mit Bildern. Du kannst das Konto hier jederzeit löschen.':'Der Lernstand auf diesem Gerät bleibt beim Anmelden erhalten und wird mit dem im Konto zusammengeführt.'}</p>`;
// sync: abgleichen und Fehlertext liefern. leeren: Lernstand auf diesem Gerät entfernen. hat: Gibt es hier schon einen? neuZeichnen: Seite „Mehr“.
export function bindKonto({$,$$,toast,sync,leeren,hat,zeichne}){
  const sag=m=>{const o=$('#k-s');if(o)o.textContent=m},halt=an=>$$('#k-f button,#k-lf button,#k-go,#k-ab').forEach(b=>b.disabled=an),zeig=m=>{zeichne();if(m)toast(m)};
  $$('[data-kn]').forEach(b=>b.onclick=()=>{mail=$('#k-m').value;neu=!!b.dataset.kn;zeichne()});
  if(!kontoOn()){
    const los=async wahl=>{const e=$('#k-m').value.trim(),p=$('#k-p').value;
      if(neu&&p.length<8)return sag('Das Passwort braucht mindestens 8 Zeichen.');
      if(!wahl&&von()&&von().toLowerCase()!==e.toLowerCase()&&hat()){$('#k-w').hidden=false;return}
      halt(true);sag(neu?'Das Konto wird erstellt …':'Du wirst angemeldet …');
      try{await anmelden(e,p,neu)}catch(x){halt(false);if(x.code==='EMAIL_EXISTS'){mail=e;neu=false;zeichne()}return sag(x.message)}
      if(wahl==='weg')leeren();const w=neu;neu=false;mail='';sag('Dein Lernstand wird abgeglichen …');const m=await sync();zeig(m||(w?'Dein Konto ist angelegt und dein Lernstand gesichert.':'Du bist angemeldet, dein Lernstand ist da.'))};
    $('#k-f').onsubmit=e=>{e.preventDefault();los()};$$('[data-kw]').forEach(b=>b.onclick=()=>los(b.dataset.kw));$('#k-m').oninput=()=>$('#k-w').hidden=true;
    $('#k-v')?.addEventListener('click',async()=>{const e=$('#k-m').value.trim();if(!e)return sag('Trag oben zuerst deine E-Mail-Adresse ein.');halt(true);try{await passwortMail(e);sag('Falls es zu dieser Adresse ein Konto gibt, kommt gleich eine E-Mail mit einem Link für ein neues Passwort. Schau auch im Spam-Ordner nach.')}catch(x){sag(x.message)}halt(false)});return}
  $('#k-go').onclick=async()=>{halt(true);sag('Wird gesichert …');const m=await sync();zeig(m||'Der Lernstand ist gesichert.')};
  $('#k-ab').onclick=async e=>{const b=e.currentTarget;if(!b.dataset.sure){halt(true);sag('Wird noch gesichert …');const m=await sync();halt(false);if(m&&kontoOn()){b.dataset.sure=1;b.textContent='Trotzdem abmelden';return sag(m+' Die letzten Änderungen sind noch nicht im Konto.')}}await abmelden();zeig('Du bist abgemeldet. Der Lernstand bleibt auf diesem Gerät.')};
  $('#k-lf').onsubmit=async e=>{e.preventDefault();halt(true);sag('Das Konto wird gelöscht …');try{await loeschen($('#k-lp').value);zeig('Das Konto ist gelöscht. Dein Lernstand liegt jetzt nur noch auf diesem Gerät.')}catch(x){halt(false);sag(x.message);toast(x.message)}};
}

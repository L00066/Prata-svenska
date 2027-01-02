import {uebungen} from './uebungen.js?v=75f0a14f';
import {spiel} from './spiel.js?v=75f0a14f';
import {rede} from './rede.js?v=75f0a14f';
import {netz} from './netz.js?v=75f0a14f';
import {initLang,check,uses,hasVerb,match,norm,formsOf,dist} from './lang.js?v=75f0a14f';
import {rate,preview,fresh,dayKey,dayStart,DAY} from './srs.js?v=75f0a14f';
import {setImages,pic} from './bild.js?v=75f0a14f';
import {penHtml,bindPen} from './pen.js?v=75f0a14f';
import {texte} from './texte.js?v=75f0a14f';
import {FELDER} from './felder.js?v=75f0a14f';
import {einstufung} from './einstufung.js?v=75f0a14f';
import {grammatik} from './grammatik.js?v=75f0a14f';
import {fehler} from './fehler.js?v=75f0a14f';
import {jubel,nej,da} from './wichtel.js?v=75f0a14f';
import {kontoOn,abgleich,offen,vergiss,kurzText,kontoHtml,bindKonto,torHtml,bindTor,K as KO} from './konto.js?v=75f0a14f';
import {C as CL,setCloud,forget,cloudOn,sync} from './cloud.js?v=75f0a14f';

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const main=$('#main'),nav=$('#nav');
const KEY='svenska-v1',VERSION='3.20',BUILD=new URL(import.meta.url).searchParams.get('v');
const DEF={v:1,cards:{},days:{},seen:{},set:{perDay:8,level:'auto',autoplay:true,ai:false,key:'',model:'claude-opus-5-6',limit:20,bau:false,voice:false,dikt:false,azKey:'',azRegion:'westeurope',tomte:'ton',kurz:false},aiUse:{},own:{},del:{},kn:{},hoer:{},les:{},gram:{},gr:{},fh:{},tk:{},ue:{},rw:{},test:{}};
let FH,HT={},S=load(),W=[],BY={},D,A,LINE={},T,GR,E,UE,U,RW;

function merge(o){return{...structuredClone(DEF),...o,set:{...DEF.set,...(o.set||{})}}}
function load(){try{return merge(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{return structuredClone(DEF)}}
function save(){cloudSoon();kontoSoon();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{toast('Der Speicher ist voll. Der Fortschritt konnte nicht gespeichert werden.')}}
const today=()=>S.days[dayKey()]??={n:0,r:0,sent:0,talk:0};
// Der Wichtel feiert richtige Antworten und schüttelt bei Fehlern den Kopf. In beiden Fällen wird die richtige Lösung k laut wiederholt.
// Liefert true, wenn er das Vorlesen übernimmt. quiet: ohne Jubelklang, damit beim Sprechen das Mikrofon ihn nicht hört.
function sagen(k,ms){hush();const no=playNo;setTimeout(()=>{if(no===playNo&&da())play(k,true)},ms)}
function yay(k,satz,quiet){if(S.set.tomte==='aus')return false;const ton=S.set.tomte==='ton'&&!quiet;jubel({ton,satz});if(k)sagen(k,ton?520:60);return!!k}
function nix(k,satz){if(S.set.tomte==='aus')return false;nej(satz);if(k)sagen(k,60);return!!k}
// Das iPad spielt erst nach dem ersten Antippen Ton ab. Darum wird beides einmal lautlos gestartet, dann klappt es später auch mit Verzögerung.
const LEER='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
document.addEventListener('click',function los(e){if(!player.src){player.src=LEER;player.play().catch(()=>{})}
  if(e.target.closest?.('[data-play],[data-say],.play,#t-1,#t-2'))return;document.removeEventListener('click',los,true);prime()},true);
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3200)}

/* ---------- Ton ---------- */
const player=new Audio(),packs={};let url,VER={};
const pack=n=>packs[n]??=fetch(`audio-${n}.bin?v=${VER[n]}`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(e=>{delete packs[n];throw e});
let playNo=0;
// Kennungen: w: Wort, s: Beispielsatz, d: Pelles Zeilen, g: Wort aus Texten, m: Satz aus der Grammatik, h: Hörstück, r: Lesetext. „#3“ dahinter meint den vierten Satz darin.
function find(k){if(A[k]?.[1]!==undefined)return A[k];const w=BY[k.slice(2)];if(w?.own){const a=k[0]==='w'?w.au:w.as;return a?find(a):null}
  const m=k.match(/^([hr]:.+)#(\d+)$/),p=m&&A[m[1]];return p?[p[0],p[1]+p[3][m[2]*2],p[3][m[2]*2+1]]:null}
const spoken=k=>{if(k[0]==='m')return k.slice(2);const w=BY[k.slice(2)];return w?k[0]==='w'?full(w):k[0]==='s'?w.ex:'':''}; // eigene Wörter spricht das iPad selbst
const clip=async k=>{const a=find(k),b=await pack(a[0]);return new Blob([b.slice(a[1],a[1]+a[2])],{type:'audio/mpeg'})};
// Abbrechen nur, wenn wirklich etwas läuft: Sonst verschluckt das iPad den nächsten Satz.
function stop(){++playNo;player.pause();const s=window.speechSynthesis;if(s&&(s.speaking||s.pending))s.cancel()}
// Die Aufnahmen der Sätze sind etwas langsam gesprochen. Ganze Sätze laufen darum schneller, Tonhöhe bleibt. Einzelne Wörter bleiben deutlich.
const tempo=k=>k[0]==='s'||/^[md]:.*[.!?]$/.test(k)?1.15:1;player.preservesPitch=player.webkitPreservesPitch=true;
async function play(k,quiet){
  if(!k)return;if(k.startsWith('de:'))return void speak(k.slice(3),'de');const a=find(k);if(!a){const t=spoken(k),l=t&&aufn(t);if(l)return reihe(l,quiet);if(t&&!await speak(t)){const e=ERSATZ[k];if(e&&find(e))return play(e,quiet);stumm(quiet)}return}
  stop();sitzung();const no=playNo;
  try{const b=await clip(k);if(no!==playNo)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);player.src=url;player.defaultPlaybackRate=player.playbackRate=tempo(k);await player.play();
  }catch(e){if(!quiet&&e?.name!=='AbortError')toast('Die Aufnahme konnte nicht abgespielt werden.')}
}
/* Stimme des Geräts: nur für freie KI-Antworten, freie Sätze, deutsche Erklärungen und eigene Wörter. Alles andere sind Aufnahmen. */
const NOVOICE='Auf diesem Gerät ist keine schwedische Stimme installiert.',TON={ohne:false,last:'',told:false};
const IOS=/iPad|iPhone/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
// Name des Geräts für Hinweise: iPads melden sich als Mac mit Berührungsbildschirm.
const GER=/iPhone/.test(navigator.userAgent)?'iPhone':IOS?'iPad':'Gerät',STIFT=GER==='iPad'?'mit dem Apple Pencil':'mit der Hand',HOME=IOS?'In Safari auf Teilen tippen und „Zum Home-Bildschirm“ wählen.':'Im Menü des Browsers „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.';
let svVoice=null;const svVoices=()=>{const q=v=>/premium/i.test(v.name+v.voiceURI)?3:/enhanced|erweitert|förbättrad/i.test(v.name+v.voiceURI)?2:/alva|klara/i.test(v.name)?1:0;return(window.speechSynthesis?.getVoices()||[]).filter(v=>/^sv/i.test(v.lang)).sort((a,b)=>q(b)-q(a))};
const findVoice=()=>{svVoice=svVoices()[0]||null};
findVoice();window.speechSynthesis?.addEventListener?.('voiceschanged',findVoice);setTimeout(findVoice,500);setTimeout(findVoice,2500);
// Safari zeigt Web-Apps nachgeladene Stimmen oft nicht an. Auf iPad und iPhone wird darum trotzdem gesprochen, dann wählt das System die Stimme zur Sprache.
const laut=()=>!!window.speechSynthesis&&(!!svVoice||IOS||!speechSynthesis.getVoices().length);
// Ohne diese Angabe bleibt die Gerätestimme im Stummmodus des iPads still. Mit Mikrofon braucht es die zweite Art.
const sitzung=mic=>{try{const a=navigator.audioSession,t=mic||talk?.voice&&location.hash.startsWith('#prata')?'play-and-record':'playback';if(a&&a.type!==t)a.type=t}catch{}};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
// Meldet einmal je Start, wenn die Gerätestimme nicht spricht, beim Antippen eines Lautsprechers immer.
const stumm=quiet=>{if(quiet&&TON.told)return;TON.told=true;toast(laut()?'Die Stimme des Geräts antwortet nicht. Unter „Mehr“ hilft dir „Ton prüfen“.':NOVOICE)};
let utt;const satz=(t,l,vo,rate,frist)=>new Promise(r=>{
  const ss=speechSynthesis,u=utt=new SpeechSynthesisUtterance(t),t0=Date.now();let an=false,z;u.lang=vo?.lang||l;if(vo)u.voice=vo;u.rate=rate;
  const end=x=>{clearTimeout(z);u.onstart=u.onend=u.onerror=null;r(x)};z=setTimeout(()=>end('stumm'),frist);
  u.onstart=()=>{an=true;clearTimeout(z);z=setTimeout(()=>end('ok'),3000+t.length*140)};
  u.onend=()=>end(an||Date.now()-t0>60?'ok':'stumm');u.onerror=e=>end(/interrupted|canceled/.test(e.error)?'ok':'stumm');
  ss.resume();ss.speak(u)});
// Liefert erst nach dem letzten Wort true, oder false, wenn das Gerät nicht gesprochen hat.
// Bleibt die Stimme hängen, wird sie zurückgesetzt und der Satz noch einmal versucht, diesmal ohne bestimmte Stimme.
async function speak(t,lang='sv'){
  const ss=window.speechSynthesis;if(!ss||!t)return false;findVoice();
  const sv=lang==='sv',l=sv?'sv-SE':'de-DE',rate=1,vs=ss.getVoices(),da=sv?svVoice:vs.find(v=>/^de/i.test(v.lang)),vo=TON.ohne?null:da;
  if(!da&&!IOS&&vs.length)return false; // Stimmen geladen, aber keine passende
  const no=++playNo,frist=TON.last==='stumm'?1300:2500;player.pause();sitzung();
  // Abbrechen nur, wenn etwas läuft, und danach kurz warten, sonst verschluckt das iPad den nächsten Satz
  if(ss.speaking||ss.pending){ss.cancel();await pause(80);if(no!==playNo)return true}
  let x=await satz(t,l,vo,rate,frist);if(no!==playNo)return true;
  if(x!=='ok'){ss.cancel();await pause(250);if(no!==playNo)return true;x=await satz(t,l,null,rate,frist);if(no!==playNo)return true;if(x==='ok'&&vo)TON.ohne=true;else if(x!=='ok')ss.cancel()}
  TON.last=x;return x==='ok'}
// Gibt es zu einem Text schon Aufnahmen, auch Satz für Satz? Liefert die Kennungen oder null.
// Großschreibung und Satzzeichen zählen nicht, genaue Treffer gehen vor.
let EX;const ERSATZ={},aufn=t=>{
  if(!EX){EX=new Map();const p=(x,k)=>{for(const n of [x,norm(x)])if(n&&!EX.has(n))EX.set(n,k)};for(const k in A)if(/^[dm]:/.test(k))p(k.slice(2),k);for(const w of W)if(A['s:'+w.id])p(w.ex,'s:'+w.id)}
  const f=x=>EX.get(x)||EX.get(norm(x)),g=f(t);if(g)return[g];const l=t.split(/(?<=[.!?])\s+/).map(f);return l.every(Boolean)?l:null};
async function reihe(l,quiet){for(const k of l){await play(k,quiet);const no=playNo;if(k!==l.at(-1)){await ausgespielt();if(no!==playNo)return}}}
const ausgespielt=()=>player.paused?null:new Promise(r=>{const e=['ended','pause'],d=()=>{for(const x of e)player.removeEventListener(x,d);clearTimeout(z);r()},z=setTimeout(d,9000);for(const x of e)player.addEventListener(x,d)});
// Das iPad erlaubt die Sprachausgabe erst, nachdem sie einmal direkt durch ein Tippen gestartet wurde.
let primed=false;const prime=()=>{const ss=window.speechSynthesis;if(primed||!ss)return;primed=true;findVoice();if(ss.speaking||ss.pending)return;sitzung();const u=new SpeechSynthesisUtterance(' ');u.lang='sv-SE';u.volume=0;ss.speak(u)};
// Nach dem Wechsel zu einer anderen App bleibt die Stimme sonst manchmal hängen.
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();else{findVoice();window.speechSynthesis?.resume()}});addEventListener('pageshow',findVoice);

/* ---------- Bilder ---------- */
const I={
 home:'<path d="M4 11.5 12 5l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',book:'<path d="M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.500V5c-3-.4-6 0-8 1.500zM12 6.500V19"/>',
 ueben:'<path d="M3 12h2M19 12h2M8 12h8"/><rect x="5" y="7" width="3" height="10" rx="1"/><rect x="16" y="7" width="3" height="10" rx="1"/>',
 heft:'<path d="M6 4h11a1 1 0 0 1 1 1v15H7.5A1.5 1.5 0 0 1 6 18.500z"/><path d="M10 9.500l4 4M14 9.500l-4 4"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6"/>',
 talk:'<path d="M4 5h16v11H11l-4 4v-4H4z"/><path d="M8.5 9h7M8.5 12h4"/>',more:'<path d="M5 19V11M12 19V5M19 19v-6"/>',
 ear:'<path d="M7 10a5.5 5.5 0 0 1 11 0c0 4-4 4.5-4 7.500a3 3 0 0 1-5.5 1.5"/><path d="M10 10.500a2.5 2.5 0 0 1 5 0c0 1.5-1.5 2-1.5 3"/>',read:'<path d="M6 4h9l4 4v12H6z"/><path d="M9 11h7M9 15h7"/>',pause:'<path d="M9 6v12M15 6v12"/>',plus:'<path d="M12 5v14M5 12h14"/>',
 menu:'<path d="M5 7h14M5 12h14M5 17h14"/>',gram:'<path d="M4 6h7M4 12h16M4 18h10"/><path d="m14.500 6 2 2L20 4.500"/>',play:'<path d="M5 9.500v5h3.500L13 18.500v-13L8.5 9.500z"/><path d="M16 9a4.2 4.2 0 0 1 0 6M18.5 6.500a8 8 0 0 1 0 11"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',ok:'<path d="m5 12.5 4.5 4.500L19 7.5"/>',pen:'<path d="M5 19l1-4L16 5l3 3L9 18z"/>',card:'<rect x="4" y="7" width="12" height="13" rx="2"/><path d="M8 4h10a2 2 0 0 1 2 2v11"/>',back:'<path d="M15 5l-7 7 7 7"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const playBtn=(k,c='')=>A[k]||find(k)||spoken(k)&&(laut()||aufn(spoken(k)))?`<button class="ic play ${c}" data-play="${esc(k)}" aria-label="Anhören">${ic('play')}</button>`:'';
const pelle=(wave)=>`<g><path d="M60 14v-9" stroke="#33434d" stroke-width="4"/><circle cx="60" cy="5" r="5" fill="#f7bd3f"/>
<rect x="22" y="14" width="76" height="54" rx="15" fill="#c9d8df"/><path d="M84 14h-1a15 15 0 0 1 0 54h1a14 14 0 0 0 14-15V29a15 15 0 0 0-14-15z" fill="#9fb5bf"/>
<rect x="31" y="24" width="56" height="33" rx="10" fill="#17313f"/><circle cx="47" cy="38" r="6" fill="#ffe3a1"/><circle cx="71" cy="38" r="6" fill="#ffe3a1"/><path d="M50 48q9 7 18 0" stroke="#ffe3a1" stroke-width="3" fill="none" stroke-linecap="round"/>
<rect x="15" y="32" width="8" height="17" rx="4" fill="#7f97a2"/><rect x="97" y="32" width="8" height="17" rx="4" fill="#7f97a2"/>${wave===undefined?'':`
<rect x="51" y="67" width="18" height="8" fill="#7f97a2"/><rect x="27" y="74" width="66" height="54" rx="13" fill="#c9d8df"/><path d="M80 74a13 13 0 0 1 13 13v28a13 13 0 0 1-13 13z" fill="#9fb5bf"/>
<rect x="40" y="86" width="33" height="21" rx="3" fill="#1c5a86"/><path d="M50 86h5v21h-5zM40 94h33v5H40z" fill="#f7bd3f"/>
<path d="M27 84C14 90 12 102 15 114" stroke="#7f97a2" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M93 86c12-3 17-14 17-29" stroke="#7f97a2" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="110" cy="54" r="8" fill="#c9d8df"/><circle cx="15" cy="116" r="8" fill="#c9d8df"/>
<rect x="39" y="127" width="13" height="19" fill="#7f97a2"/><rect x="68" y="127" width="13" height="19" fill="#7f97a2"/><path d="M33 152a8 8 0 0 1 8-8h11v8zM68 152v-8h11a8 8 0 0 1 8 8z" fill="#33434d"/>`}</g>`;
const face=`<svg class="av" viewBox="8 -2 104 74" aria-hidden="true">${pelle()}</svg>`;
const scene=`<svg viewBox="0 0 520 340" role="img" aria-label="Pelle, der Roboter, winkt vor einem roten Holzhaus am See">
<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf74"/><stop offset="1" stop-color="#ffe9c4"/></linearGradient><linearGradient id="wa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fbdd3"/><stop offset="1" stop-color="#1c5a86"/></linearGradient><clipPath id="cl"><path d="M0 340V120Q0 20 100 20H420q100 0 100 100v220z"/></clipPath></defs>
<g clip-path="url(#cl)"><path fill="url(#sk)" d="M0 0h520v340H0z"/><circle cx="118" cy="120" r="34" fill="#fff6df"/>
<path d="M0 172c50-34 90-30 140-8s90-32 150-14 130-18 230 14v40H0z" fill="#8aa79b"/><path d="M0 192c70-20 130-10 200-4s200-22 320 0v30H0z" fill="#4c7466"/>
<path fill="url(#wa)" d="M0 205h520v135H0z"/><path d="M96 214h46M84 224h70M100 234h40" stroke="#fff6df" stroke-width="4" stroke-linecap="round" opacity=".75"/>
<path d="M190 340c10-60 60-92 130-96s150-6 200-22v118z" fill="#3f7a4f"/><path d="M0 340v-34c60-14 150-8 230 34z" fill="#2f6040"/>
<path d="M478 236V92" stroke="#efe9df" stroke-width="11"/><path d="M473 130h7M476 165h7M473 200h7" stroke="#33302d" stroke-width="3"/><path d="M478 52c34 0 50 30 42 58s-26 40-44 40-44-16-46-44 18-54 48-54z" fill="#5f9c58"/><path d="M500 60c22 12 26 34 20 52s-22 34-44 38c30-22 36-58 24-90z" fill="#447f49"/>
<path d="M286 160h136v90H286z" fill="#a92a1f"/><path d="M394 160h28v90h-28z" fill="#85201a"/><path d="M308 160v90M330 160v90M352 160v90M374 160v90" stroke="#8f241b" stroke-width="2"/><path d="M272 164l82-62 82 62z" fill="#3a3331"/><path d="M286 160l68-51 68 51z" fill="#a92a1f"/><path d="M272 164l82-62 82 62" fill="none" stroke="#fff" stroke-width="6"/><path d="M286 160v90M422 160v90" stroke="#fff" stroke-width="6"/>
<rect x="386" y="86" width="16" height="36" fill="#6d4038"/><rect x="302" y="182" width="32" height="34" fill="#ffe3a1" stroke="#fff" stroke-width="5"/><path d="M318 182v34M302 199h32" stroke="#fff" stroke-width="3"/><rect x="362" y="192" width="34" height="58" fill="#1c5a86" stroke="#fff" stroke-width="5"/><circle cx="388" cy="222" r="3" fill="#f7bd3f"/>
<ellipse cx="232" cy="322" rx="66" ry="9" fill="#1d4029"/><g transform="translate(152 128) scale(1.28)">${pelle(1)}</g></g></svg>`;

/* ---------- Lernstand ---------- */
const LV=['A1','A2','B1'];
const rank=l=>Math.max(0,LV.indexOf(l)); // „auto“ zählt wie A1
const cardOf=w=>S.cards[w.id];
// Abgehakt heißt: kenne ich schon. Der Lernstand der Karte bleibt daneben erhalten und gilt wieder, wenn der Haken weg ist.
const ticked=w=>!!S.kn[w.id]?.on;
function tick(id,on){S.kn[id]={on,last:Date.now()};save()}
const isNew=w=>!cardOf(w)&&!ticked(w);
const learned=()=>W.filter(w=>!isNew(w));
const known=()=>W.filter(w=>ticked(w)||cardOf(w)?.st==='rev');
const due=(t=Date.now())=>W.filter(w=>{const c=cardOf(w);return c&&!ticked(w)&&c.due<=(c.st==='rev'?dayStart(t)+DAY-1:t)});
const waiting=()=>W.filter(w=>!ticked(w)&&cardOf(w)?.st==='learn');
function nextNew(n){
  if(n<=0)return[];const f=ORDER.filter(isNew);
  // Wer höher einsteigt, bekommt erst dieses Niveau, dann die höheren und zuletzt die darunter.
  const s=rank(S.set.level),o=w=>{if(w.own)return -1;const r=LV.indexOf(w.lv)-s;return r<0?LV.length-r:r};if(s)f.sort((a,b)=>o(a)-o(b));
  return f.slice(0,n);
}
// Kurzer Tag: wenige neue Wörter, die dringendsten Wiederholungen, drei Sätze und drei Antworten für Pelle. Er zählt wie ein ganzer Tag.
const KN=3,KR=12,KMAX=18,kurz=()=>!!(today().kurz??S.set.kurz);
const leftNew=()=>Math.max(0,Math.min((kurz()?Math.min(KN,S.set.perDay):S.set.perDay)-today().n,W.filter(isNew).length));
// Fehlen auf einem Niveau nur noch einzelne Wörter, gilt schon das nächste.
const cur=()=>{const n=ORDER.length&&nextNew(W.length).find(w=>!w.own);if(!n)return LV.at(-1);let i=LV.indexOf(n.lv);
  while(i<LV.length-1){const l=W.filter(w=>w.lv===LV[i]);if(l.filter(w=>!isNew(w)).length<l.length*.8)break;i++}return LV[i]};
const FN=Object.fromEntries(FELDER.map(f=>[f[0],f[1]])),feld=w=>FN[w.tf]||'Eigene Wörter';
const okLv=()=>{const m=Math.max(rank(cur()),rank(S.set.level));return t=>LV.indexOf(t.lv)<=m};
const cardsDone=()=>!leftNew()&&(!due().length&&!waiting().length||kurz()&&(today().r>=KMAX||today().r>=KR&&!waiting().length));
const sentN=()=>today().sent+(kurz()?today().f||0:0); // am kurzen Tag zählen auch Übungen aus dem Fehlerheft
const sentGoal=()=>Math.min(3,learned().length);
const status=()=>{const t=today();return{cards:cardsDone(),sent:sentN()>=sentGoal()&&sentGoal()>0,talk:t.talk>0}};
function markDay(){const s=status(),t=today();if(s.cards&&s.sent&&s.talk)t.full=1;save()}
function streak(){let n=0,t=Date.now();if(!S.days[dayKey(t)]?.full)t-=DAY;while(S.days[dayKey(t)]?.full){n++;t-=DAY}return n}

// Neue Wörter kommen gemischt aus allen Themen, Begrüßungen und Grundwörter früher. Das Niveau geht immer vor.
let ORDER=[];const EARLY={'Begrüßen und Höflichkeit':.3,'Personen und Familie':.6,'Wichtigste Verben':.6,'Pronomen':.6,'Fragewörter':.6,'Verhältniswörter':.7,'Fragen und kleine Wörter':.7,'Sätze verbinden':.75,'Im Gespräch':.75,'Nützliche Verben':.8};
function makeOrder(){const g={};for(const w of W)(g[w.lv+w.th]??=[]).push(w);const k=new Map;for(const l of Object.values(g))l.forEach((w,i)=>k.set(w,(w.own?-1:LV.indexOf(w.lv))*10+(i+.5)/l.length*(EARLY[w.th]||1)));ORDER=[...W].sort((a,b)=>k.get(a)-k.get(b))}

/* ---------- Heute ---------- */
const TABS=[['heute','Heute','home'],['lexikon','Wörter','book'],['grammatik','Grammatik','gram'],['prata','Gespräch','talk'],['hoeren','Hören','ear'],['lesen','Lesen','read'],['ueben','Üben','ueben'],['mehr','Mehr','more']];
const ZWEITE=['ueben','hoeren','lesen','mehr'];
function drawNav(a){
  const z=ZWEITE.includes(a);nav.innerHTML=TABS.map(([h,t,i])=>`<a href="#${h}" class="${ZWEITE.includes(h)?'zw':''}" ${h===a?'aria-current="page"':''}>${ic(i)}${t}</a>`).join('')+`<button class="nm ${z?'an':''}" id="nav-m" aria-expanded="false" aria-controls="nav-l">${ic('menu')}Menü</button><div class="nl" id="nav-l" hidden>${ZWEITE.map(h=>TABS.find(t=>t[0]===h)).map(([h,t,i])=>`<a href="#${h}" ${h===a?'aria-current="page"':''}>${ic(i)}<span>${h==='mehr'?'Mehr<small>Konto, Einstellungen, Fortschritt</small>':t}</span></a>`).join('')}</div>`;
  $('#nav-m').onclick=()=>menue($('#nav-l').hidden)}
function menue(auf){const l=$('#nav-l');if(!l)return;l.hidden=!auf;$('#nav-m').setAttribute('aria-expanded',auf)}
document.addEventListener('click',e=>{if(!e.target.closest?.('#nav-m'))menue(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape')menue(false)});
// Schlanke Fortschrittsbalken: kräftig ist gelernt, gelb ist begonnen. Schon ein Anfang bleibt sichtbar.
function fort(...k){
  const z={w(){const r=W.filter(w=>ticked(w)||cardOf(w)?.st==='rev').length;return['Vokabeln','#lexikon',r,W.filter(w=>!ticked(w)&&cardOf(w)?.st==='learn').length,W.length]},
    g(){const r=G.filter(g=>GR.good(S.gram[g.id])).length;return['Grammatik','#grammatik',r,G.filter(g=>S.gram[g.id]).length-r,G.length]}},br=(n,a)=>n?`max(4px,${n/a*100}%)`:'0';
  return`<div class="fos">${k.map(i=>{const[t,h,r,b,a]=z[i]();return`<a class="fo" href="${h}"><b>${t}</b><span class="bar" role="img" aria-label="${r} von ${a} geschafft, ${b} begonnen"><i style="width:${br(r,a)}"></i><i style="width:${br(b,a)}"></i></span><span class="mut">${r.toLocaleString('de-DE')} von ${a.toLocaleString('de-DE')}</span></a>`}).join('')}</div>`}
function home(){
  drawNav('heute');const t=today(),kz=kurz(),s=status(),d0=due().length+waiting().filter(w=>cardOf(w).due>Date.now()).length,d=kz?Math.min(d0,Math.max(waiting().length,KR-t.r)):d0,fd=kz&&FH.due().length&&!s.sent,n=leftNew(),st=streak(),all=s.cards&&s.sent&&s.talk;
  const first=!learned().length;
  const line=all?'Alles geschafft. Bis morgen!':first?'Fang mit den ersten Wörtern an. Danach schreibst du Sätze und sprichst mit Pelle.':s.cards&&s.sent?'Pelle wartet auf dich. Ohne Gespräch zählt der Tag noch nicht.':kz?'Heute reichen etwa zehn Minuten.':'Drei Schritte, dann ist der Tag geschafft.';
  const go=!s.cards?['#lernen',first?'Los geht’s':'Weiterlernen']:!s.sent?[fd?'#fehler':'#skriv','Sätze schreiben']:!s.talk?['#prata','Mit Pelle reden']:kz?['#lexikon','Wörter ansehen']:!t.g?['#grammatik','Zur Grammatik']:!t.h?['#hoeren','Audio des Tages hören']:['#lexikon','Wörter ansehen'];
  const step=(done,i,h,p,a,b)=>`<li class="${done?'done':''}"><span class="dot">${ic(done?'ok':i)}</span><div><h3>${h}</h3><p>${p}</p></div><a class="btn line" href="${a}">${b}</a></li>`;
  main.innerHTML=`<div class="hero"><div class="in"><div class="txt"><h1>${all?'Bra jobbat!':new Date().getHours()<11?'God morgon!':new Date().getHours()<18?'Hej!':'God kväll!'}</h1><p>${line}</p>${st?`<span class="streak">${st} ${st===1?'Tag':'Tage'} in Folge</span>`:''}<a class="btn sun" href="${go[0]}">${go[1]}</a></div>${scene}</div></div>
  <div class="wrap">${fort("w","g")}${RW.karte()}${E.offer()}${first?'':`<div class="row umf" role="group" aria-label="Umfang für heute"><button class="btn line sm" data-kz="0" aria-pressed="${!kz}">Ganzer Tag</button><button class="btn line sm" data-kz="1" aria-pressed="${kz}">Kurzer Tag, 10 Minuten</button></div>`}<ul class="steps">
  ${step(s.cards,'card','Wörter lernen und wiederholen',s.cards?`Heute ${t.n} neu, ${t.r} Antworten`:[d?`${d} zu wiederholen`:'',n?`${n} neue Wörter`:''].filter(Boolean).join(', '),'#lernen',s.cards?'Mehr üben':'Lernen')}
  ${step(s.sent,'pen','Ganze Sätze schreiben',first?'Kommt nach den ersten Wörtern':`${Math.min(sentN(),sentGoal())} von ${sentGoal()} Sätzen${fd?', aus deinem Fehlerheft':''}`,fd?'#fehler':'#skriv','Schreiben')}
  ${step(s.talk,'talk','Gespräch mit Pelle',t.talk?`${t.talk} heute geführt`:kz?'Drei Antworten genügen':'Jeden Tag ein Gespräch','#prata','Reden')}
  </ul>${kz?`<p class="mut">Das Dringendste kommt zuerst, der Rest wartet bis morgen. Der Tag zählt voll für deine Serie.</p>`:''}<ul class="steps">${step(FH.open().length&&!FH.due().length,'heft','Fehlerheft',FH.due().length?`${FH.due().length} ${FH.due().length===1?'Eintrag wartet':'Einträge warten'} auf dich`:FH.open().length?'Heute ist nichts fällig':'Hier sammelt die App deine Fehler, damit du sie gezielt übst','#fehler',FH.due().length?'Üben':'Ansehen')}</ul><section class="sec">${kz?'<details class="cl"><summary>Falls du doch noch Zeit hast</summary>':'<h2>Außerdem jeden Tag</h2>'}<ul class="steps">
  ${step(t.g,'gram','Kleine Grammatiklektion',`${GR.nr(GR.daily().id)}. ${esc(GR.daily().t)}, ${GR.daily().lv}`,'#grammatik',t.g?'Mehr üben':'Beginnen')}
  ${step(t.h,'ear','Audio des Tages',`<span lang="sv">${esc(T.dayAudio().t)}</span>, ${esc(T.dayAudio().kind)}`,'#hoeren',t.h?'Mehr hören':'Anhören')}
  ${step(t.l,'read','Ein Text zum Lesen',`<span lang="sv">${esc(T.dayText().t)}</span>, ${T.dayText().lv}`,'#lesen',t.l?'Mehr lesen':'Lesen')}
  ${step(false,'ueben','Freiwillig üben','Vergangenheit, Gegenteile, Texte übersetzen und mehr','#ueben','Aussuchen')}
  </ul>${kz?'</details>':''}</section><section class="sec"><h2>Dein Wortschatz</h2>${[...LV,...W.some(w=>w.own)?['Eigene']:[]].map(l=>{const a=W.filter(w=>w.lv===l),r=a.filter(w=>ticked(w)||cardOf(w)?.st==='rev').length,le=a.filter(w=>!ticked(w)&&cardOf(w)?.st==='learn').length;
   return`<div class="lv"><div class="row" style="justify-content:space-between"><b>${l}</b><span class="mut">${r+le} von ${a.length} Wörtern gelernt oder begonnen, ${proz(r,a.length)} gelernt</span></div><div class="bar"><i style="width:${r/a.length*100}%"></i><i style="width:${le/a.length*100}%"></i></div></div>`}).join('')}
   <p class="mut">Zuerst kommen deine eigenen Wörter und alle aus ${LV[rank(S.set.level)]}, danach die nächsten Niveaus.</p></section></div>`;
  RW.bindKarte();RW.zeig();
  $$('[data-kz]').forEach(b=>b.onclick=()=>{today().kurz=+b.dataset.kz;ses=null;markDay();const y=scrollY;home();scrollTo(0,y)});
  $('#e-x')?.addEventListener('click',()=>{S.test.x=Date.now();save();home();toast('Den Test findest du weiter unter „Mehr“.')});
}

/* ---------- Wortnetz ---------- */
const full=w=>w.pos==='n'&&/^(en|ett) /.test(w.f)?w.f.split(',')[0]:w.pos==='v'&&!/^(måste|ska|skulle vilja)$/.test(w.sv)?'att '+w.sv:w.sv;
const POS={n:'Substantiv',v:'Verb',a:'Adjektiv',adv:'Adverb',p:'Pronomen',prep:'Präposition',k:'Bindewort',i:'Ausdruck',num:'Zahl',q:'Fragewort'};
const shortDe=s=>s.split(/[,;](?![^(]*\))/)[0];
const node=([a,g],c)=>BY[a]?`<button class="node ${c}" data-word="${esc(a)}">${esc(BY[a].sv)}<small>${esc(shortDe(BY[a].de))}</small></button>`:`<span class="node ${c}">${esc(a)}<small>${esc(g)}</small></span>`;
function markWord(w,s){const f=formsOf(w).sort((a,b)=>b.length-a.length);for(const x of f){const m=s.match(new RegExp('(?<![\\p{L}])'+x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}])','iu'));if(m)return esc(s.slice(0,m.index))+'<mark>'+esc(m[0])+'</mark>'+esc(s.slice(m.index+m[0].length))}return esc(s)}
const web=w=>`<div class="web"><svg aria-hidden="true"></svg>
<div class="syn"><span class="cap">Synonyme</span>${w.syn.map(x=>node(x,'syn')).join('')||'<span class="none">kein gebräuchliches</span>'}</div>
<div class="mid">${pic(w.im,'hero')}<span class="big">${esc(full(w))}</span>${w.ipa?`<span class="ipa">[${esc(w.ipa)}]</span>`:''}<b>${esc(w.de)}</b>${playBtn('w:'+w.id)}</div>
<div class="ant"><span class="cap">Antonyme</span>${w.ant.map(x=>node(x,'ant')).join('')||'<span class="none">kein direktes</span>'}</div>
${w.rel.length?`<div class="rel"><span class="cap">Gehört dazu</span>${w.rel.slice(0,7).map(x=>node(x,'rel')).join('')}</div>`:''}</div>
${w.ex?`<div class="ex">${playBtn('s:'+w.id)}<div><p lang="sv">${markWord(w,w.ex)}</p><p class="mut">${esc(w.exde)}</p></div></div>`:''}
<p class="mut">${POS[w.pos]}, ${w.own?'von dir hinzugefügt':'Niveau '+w.lv}${w.f?`. Formen: <span lang="sv">${esc(w.f)}</span>`:''}</p>`;
function lines(){for(const e of $$('.web')){const s=$('svg',e),b=e.getBoundingClientRect(),m=$('.mid',e).getBoundingClientRect(),cx=m.left+m.width/2-b.left,cy=m.top+m.height/2-b.top;
  s.innerHTML=$$('.node',e).map(n=>{const r=n.getBoundingClientRect(),x=r.left+r.width/2-b.left,y=r.top+r.height/2-b.top;return`<path d="M${cx} ${cy}Q${(cx+x)/2} ${y} ${x} ${y}" fill="none" stroke-width="3" style="stroke:var(--c)" class="${n.classList[1]}"/>`}).join('')}}
addEventListener('resize',lines);

/* ---------- Lernen ---------- */
let ses=null;
function learn(){
  drawNav('heute');
  if(!ses||ses.day!==dayKey())ses={day:dayKey(),news:nextNew(leftNew()).map(w=>w.id),done:0,extra:false};
  step();
}
function pick(){
  const now=Date.now(),d=due(now).sort((a,b)=>cardOf(a).due-cardOf(b).due),l=d.filter(w=>cardOf(w).st==='learn'),kz=kurz(),urg=w=>{const c=cardOf(w);return(now-c.due)/DAY/(c.iv||1)+(c.lapses||0)*.1},r=kz?today().r>=KR?[]:d.filter(w=>cardOf(w).st==='rev').sort((a,b)=>urg(b)-urg(a)):d.filter(w=>cardOf(w).st==='rev');
  if(kz&&today().r>=KMAX&&!ses.news.length)return null;
  if(l.length)return[l[0],'rep'];
  while(ses.news.length&&(!BY[ses.news[0]]||!isNew(BY[ses.news[0]])))ses.news.shift();
  if(r.length&&(!ses.news.length||ses.done%3!==2))return[r[0],'rep'];
  if(ses.news.length&&waiting().length<6)return[BY[ses.news[0]],'new'];
  const w=waiting().sort((a,b)=>cardOf(a).due-cardOf(b).due);if(w.length)return[w[0],'rep'];
  if(ses.news.length)return[BY[ses.news[0]],'new'];
  return null;
}
function head(){const all=due().length+waiting().filter(w=>cardOf(w).due>Date.now()).length,left=ses.news.length+(kurz()?Math.min(all,Math.max(0,KMAX-today().r),Math.max(waiting().length,KR-today().r)):all);return`<div class="top"><a class="ic" href="#heute" aria-label="Beenden">${ic('x')}</a><div class="bar"><i style="width:${ses.done/(ses.done+left||1)*100}%"></i></div><span class="mut">${left} übrig</span></div>`}
function step(){
  const p=pick();markDay();
  if(!p){main.innerHTML=`<div class="wrap">${head()}<div class="card"><div class="q"><h1>Klart!</h1><p>${kurz()&&due().length?'Für den kurzen Tag reicht das. Der Rest wartet bis morgen.':'Für heute sind alle Wörter dran gewesen.'}</p></div><div class="row" style="justify-content:center"><a class="btn" href="${status().sent?'#prata':kurz()&&FH.due().length?'#fehler':'#skriv'}">${status().sent?'Mit Pelle reden':'Sätze schreiben'}</a>${W.some(isNew)?'<button class="btn line" id="more">5 weitere Wörter</button>':''}</div></div></div>`;
    $('#more')?.addEventListener('click',()=>{ses.news=nextNew(5).map(w=>w.id);step()});return}
  const [w,m]=p;m==='new'?showNew(w):showRep(w);main.scrollIntoView();scrollTo(0,0);
}
const penFor=w=>penHtml(esc(w.ex||full(w)),esc(w.ex?w.exde:w.de),`${w.ex?'Satz':'Wort'} ${STIFT} schreiben`);
function showNew(w){
  main.innerHTML=`<div class="wrap">${head()}<div class="card" style="max-width:860px"><p class="tag" style="text-align:center">Neues Wort aus „${esc(feld(w))}“</p>${web(w)}${penFor(w)}<div class="row" style="justify-content:center"><button class="btn" id="ok">Merken</button><button class="btn line" id="kn">Kenne ich schon</button></div></div></div>`;
  lines();bindPen(main);if(S.set.autoplay)play('w:'+w.id,true);
  const add=c=>{S.cards[w.id]=c;today().n++;ses.news=ses.news.filter(x=>x!==w.id);ses.done++;save();step()};
  $('#ok').onclick=()=>add({...fresh(),due:Date.now()+6e4});
  // Kennt man ein Wort schon, rückt dafür ein neues nach.
  $('#kn').onclick=()=>{tick(w.id,true);const more=nextNew(ses.news.length+1).find(x=>!ses.news.includes(x.id));ses.news=ses.news.filter(x=>x!==w.id);if(more)ses.news.push(more.id);toast('Abgehakt. Unter „Wörter“ kannst du den Haken aufklappen und wieder entfernen.');step()};
}
const clozeOf=w=>{const f=formsOf(w).sort((a,b)=>b.length-a.length);for(const x of f){const m=w.ex?.match(new RegExp('(?<![\\p{L}])'+x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}])','iu'));if(m)return{a:m[0],pre:w.ex.slice(0,m.index),post:w.ex.slice(m.index+m[0].length)}}return null};
const small=w=>['prep','k','p','adv'].includes(w.pos); // kleine Wörter versteht man nur im Satz
const senses=w=>w.de.toLowerCase().replace(/\([^)]*\)/g,'').split(/[,;]/).map(x=>x.trim()).filter(Boolean);
function showRep(w){
  const c=cardOf(w),cl=clozeOf(w),rv=c.rv??(c.st==='rev'?c.reps:-1);
  // Neue Wörter zuerst Schwedisch nach Deutsch, danach wechselt die Richtung nach jeder gewussten Abfrage. Nach „Schwer“ kommt dieselbe Richtung noch einmal.
  let mode=rv<0?'see':['type','see','cloze','hear'][rv%4];if(mode==='type'&&small(w))mode='cloze';
  if(mode==='cloze'&&!cl)mode='type';if(mode==='hear'&&!find('w:'+w.id))mode='see';
  const typed=mode==='type'||mode==='cloze',want=mode==='cloze'?cl.a:w.sv;
  const Q={see:()=>`<span class="tag">Schwedisch → Deutsch: Was heißt das?</span><span class="big" lang="sv">${esc(full(w))}</span>${w.ipa?`<span class="ipa">[${esc(w.ipa)}]</span>`:''}${playBtn('w:'+w.id)}`,
    hear:()=>`<span class="tag">Hör zu. Was bedeutet das Wort?</span>${playBtn('w:'+w.id)}`,
    type:()=>`${pic(w.im,'xl')}<span class="tag">Deutsch → Schwedisch: Schreib das Wort${w.pos==='n'?', ohne en oder ett':w.pos==='v'?', in der Grundform':''}</span><span class="big">${esc(w.de)}</span>`,
    cloze:()=>`${pic(w.im,'xl')}<span class="tag">Deutsch → Schwedisch: Welches Wort fehlt?</span><span class="big" style="font-size:clamp(28px,5vw,40px)">${esc(w.de)}</span><span style="font-size:24px;font-weight:600" lang="sv">${esc(cl.pre)}<span aria-label="Lücke">_____</span>${esc(cl.post)}</span><span class="mut">${esc(w.exde)}</span>`}[mode]();
  main.innerHTML=`<div class="wrap">${head()}<div class="card"><div class="q">${Q}</div>${typed?`<form id="f" class="card" style="margin:0;gap:12px">${field('a','Deine Antwort')}<button class="btn">Prüfen</button></form>`:'<button class="btn" id="show">Antwort zeigen</button>'}</div></div>`;
  if(!typed&&S.set.autoplay)play('w:'+w.id,true);
  const reveal=(ans)=>{
    let hint=2,box='';
    if(typed){
      const g=norm(ans).replace(/^(en|ett|att) /,''),t=norm(want),alt=mode==='type'?[...w.syn.map(x=>norm(BY[x[0]]?.sv||x[0])),...W.filter(x=>x!==w&&x.pos===w.pos&&senses(x).some(d=>senses(w).includes(d))).map(x=>norm(x.sv))]:[],d=dist(g,t),ok=g===t;
      const syn=!ok&&alt.includes(g);hint=ok||syn?2:d===1&&t.length>3?1:0;
      box=`<div class="ans ${ok||syn?'':'bad'}" role="status">${ok?'<b>Richtig!</b>':syn?`<b>Auch richtig.</b> Gesucht war „${esc(want)}“.`:`${d===1&&t.length>3?'Fast! ':''}Richtig ist <b>${diff(t,g,want)}</b>.${g?` Du hast „${esc(ans.trim())}“ geschrieben.`:''}`}</div>`}
    main.innerHTML=`<div class="wrap">${head()}<div class="card" style="max-width:860px">${box}${web(w)}<div><p class="tag" style="text-align:center;margin-bottom:8px">Wie gut wusstest du es?</p><div class="rates">${[[2,'Leicht'],[1,'Mittel'],[0,'Schwer']].map(([q,x])=>`<button data-q="${q}" class="${typed&&q===hint?'hint':''}">${x}<small>${preview(c,q)}</small></button>`).join('')}</div></div></div></div>`;
    lines();const kk=(typed&&mode==='cloze'?'s:':'w:')+w.id,lt=mode==='cloze'?w.ex:full(w);if(!(box&&(/^<div class="ans "/.test(box)?yay:nix)(kk,lt)))play(kk,true);
    $$('[data-q]').forEach(b=>b.onclick=()=>{S.cards[w.id]=rate(c,+b.dataset.q);today().r++;ses.done++;save();step()});
  };
  if(typed){$('#f').onsubmit=e=>{e.preventDefault();reveal($('#a').value)};bindKeys();$('#a').focus({preventScroll:true})}else $('#show').onclick=()=>reveal();
}
function diff(t,g,show){let i=0;while(i<t.length&&t[i]===g[i])i++;let j=0;while(j<t.length-i&&j<g.length-i&&t[t.length-1-j]===g[g.length-1-j])j++;
  if(!g||show.length!==t.length||i===t.length)return esc(show);return esc(show.slice(0,i))+`<b class="x">${esc(show.slice(i,show.length-j)||'')}</b>`+esc(show.slice(show.length-j))}
const field=(id,label)=>`<input class="inp" id="${id}" lang="sv" aria-label="${label}" placeholder="${label}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><div class="keys">${['å','ä','ö'].map(k=>`<button type="button" data-k="${k}" data-for="${id}">${k}</button>`).join('')}</div>`;
function bindKeys(){$$('[data-k]').forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>{const i=$('#'+b.dataset.for),s=i.selectionStart??i.value.length;i.setRangeText(b.dataset.k,s,i.selectionEnd??s,'end');i.focus()}})}
const notes=(n)=>n.map(x=>`<div><b>${esc(x.bad)}</b>${x.good?` wird zu <b>${esc(x.good)}</b>`:''}. ${esc(x.why)}</div>`).join('');

/* ---------- Sätze schreiben ---------- */
let wr=null;
const same=x=>norm(x).replace(/\bidag\b/g,'i dag').replace(/\bimorgon\b/g,'i morgon').replace(/\bigår\b/g,'i går').replace(/\bikväll\b/g,'i kväll');
// Zusätzliche Sätze zum Übersetzen. neu: Wörter, die noch nicht gelernt sind; sie stehen bei der Aufgabe dabei. S.seen zählt, wie oft ein Satz schon dran war.
let XS;function vorrat(){
  XS??=U.s.map(([de,p,lv])=>{const L=GR.variants(p);return{de,p,lv,L,key:'x:'+L[0],au:'m:'+L[0],h:HT[p]||[]}});
  const k=new Set(learned().map(w=>w.id)),max=LV.indexOf(cur());return XS.map(x=>({...x,neu:x.h.filter(i=>!k.has(i)).length,passt:LV.indexOf(x.lv)<=max}))}
const gezeigt=k=>{S.seen[k]=(S.seen[k]||0)+1};
function write(){
  drawNav('heute');const l=learned();
  if(!l.some(w=>w.ex&&w.exde)){main.innerHTML=`<div class="wrap"><div class="card"><div class="q"><h1>Erst ein paar Wörter</h1><p>Die Sätze bestehen aus Wörtern, die du schon gelernt hast.</p><a class="btn" href="#lernen">Wörter lernen</a></div></div></div>`;return}
  // Am seltensten Gezeigtes zuerst. Der Satz zählt schon beim Anzeigen, damit er nach einer Unterbrechung nicht gleich wiederkommt.
  const alle=[...l.filter(w=>w.ex?.split(' ').length>2&&w.exde).map(w=>({key:w.id,de:w.exde,L:[w.ex],au:'s:'+w.id,w})),...vorrat().filter(x=>x.passt&&x.neu<=2)];
  if(!alle.length)alle.push(...l.filter(w=>w.ex&&w.exde).map(w=>({key:w.id,de:w.exde,L:[w.ex],au:'s:'+w.id,w})));
  const q=T.mix(alle.filter(x=>x.key!==wr)).sort((a,b)=>(S.seen[a.key]||0)-(S.seen[b.key]||0))[0]||alle[0],w=q.w,t=today(),g=sentGoal();
  wr=q.key;gezeigt(wr);save();
  main.innerHTML=`<div class="wrap"><div class="top"><a class="ic" href="#heute" aria-label="Beenden">${ic('x')}</a><div class="bar"><i style="width:${Math.min(1,sentN()/g)*100}%"></i></div><span class="mut">${sentN()} von ${g}</span></div>
  <div class="card"><div class="q"><span class="tag">Schreib den Satz auf Schwedisch</span><span style="font-size:28px;font-weight:700;line-height:1.25">${esc(q.de)}</span>${w?`<span class="mut">Benutze <b lang="sv">${esc(w.sv)}</b> (${esc(shortDe(w.de))})</span>`:GR.hints(q)}</div><form id="f" class="card" style="margin:0;gap:12px">${field('a','Dein Satz')}<button class="btn">Prüfen</button></form><div id="res" class="card" style="margin:0"></div></div></div>`;
  bindKeys();$('#a').focus({preventScroll:true});
  $('#f').onsubmit=e=>{e.preventDefault();const v=$('#a').value.trim();if(!v)return;
    const ok=q.L.some(m=>GR.flat(m)===GR.flat(v)),ex=q.L.map(m=>[GR.missing(v,m).n,m]).sort((a,b)=>a[0]-b[0])[0][1];
    const R=GR.flat(ex).split(' '),G=GR.flat(v).split(' '),n=ok?[]:check(v),miss=R.filter(x=>!G.includes(x)).length;
    const near=!!w&&!ok&&!n.length&&uses(w,v)&&miss<=1,au=A[q.au]&&ex===q.L[0]?q.au:'m:'+ex;
    $('#res').innerHTML=`<div class="ans ${ok?'':'bad'}" role="status">${ok?'<b>Precis! Genau so.</b>':near?'<b>Das klingt gut.</b> Der Mustersatz lautet etwas anders.':'<b>Vergleiche mit dem Mustersatz.</b>'}${n.length?`<div style="margin-top:8px;display:grid;gap:4px">${notes(n)}</div>`:''}</div>
    <div class="ex">${playBtn(au)}<div><p lang="sv">${ok?esc(ex):GR.missing(v,ex).html}</p><p class="mut">${ok?'':GR.missing(v,ex).html.includes('<mark>')?'Rot: fehlt bei dir oder ist anders geschrieben.':'In deinem Satz steht etwas zu viel.'}</p></div></div>
    <div class="row">${ok||near?'':'<button class="btn line" id="re">Noch einmal</button><button class="btn line" id="fx">Ins Fehlerheft</button>'}<button class="btn" id="nx">Weiter</button></div>`;
    if(!(ok?yay:near?()=>false:nix)(au,ex))play(au,true);$('#f .btn').disabled=true;$('#a').blur();
    if($('#fx'))$('#fx').onclick=e=>{FH.add({sv:ex,p:q.p||'',de:q.de,me:v,note:n.map(x=>x.why),src:'Sätze schreiben'});e.target.disabled=true;e.target.textContent='Im Fehlerheft'};
    if($('#re'))$('#re').onclick=()=>{$('#res').innerHTML='';$('#f .btn').disabled=false;$('#a').value='';$('#a').focus()};
    $('#nx').onclick=()=>{today().sent++;markDay();if(sentN()===sentGoal()){toast('Sätze geschafft!');location.hash=status().talk?'#heute':'#prata'}else write()};
    $('#nx').focus({preventScroll:true});$('#res').scrollIntoView({block:'nearest'})};
}

/* ---------- Satzbausteine ---------- */
const SMALL=['en','ett','inte','också','mycket','lite','väldigt','ganska','för#adv','så#adv','mer','till#adv','bara','kanske','gärna','hellre','nog','redan','igen','alltid','ofta','ibland','aldrig','här','där','hemma','hem#adv','tillsammans','därför'];
const HELP=['vara','ha','kunna','vilja','måste','ska','skulle vilja','få','bruka','böra','finnas','bli','göra'],WHEN=['nu','i dag','i kväll','i morgon','i går','sedan','först','då','snart','nyss','länge','varje'];
const BAU=[['Verhältniswörter',()=>W.filter(w=>w.pos==='prep')],['Verbinden',()=>W.filter(w=>w.pos==='k')],['Kleine Wörter',()=>SMALL.map(i=>BY[i])],['Personen',()=>W.filter(w=>w.pos==='p'&&!WHEN.includes(w.id))],['Fragen',()=>W.filter(w=>w.pos==='q')],['Hilfsverben',()=>HELP.map(i=>BY[i])],['Wann',()=>WHEN.map(i=>BY[i])]];
let bauG=0;
const bauForm=w=>w.pos==='v'&&w.f?w.f.split(',')[0].trim():w.sv;
const bauHtml=()=>`<div class="bau"><div class="bt">${BAU.map(([n],i)=>`<button type="button" data-bg="${i}" aria-pressed="${i===bauG}">${n}</button>`).join('')}</div><div class="bw">${BAU[bauG][1]().filter(w=>w&&!w.own).map(w=>`<button type="button" data-ins="${esc(bauForm(w))}"><b lang="sv">${esc(bauForm(w))}</b><small>${esc(w.de)}</small></button>`).join('')}</div></div>`;
function bindBau(){
  $$('.bau button').forEach(b=>b.onpointerdown=e=>{if(document.activeElement===$('#a'))e.preventDefault()}); // Tastatur bleibt, wie sie ist
  $$('[data-bg]').forEach(b=>b.onclick=()=>{bauG=+b.dataset.bg;$('.bau').outerHTML=bauHtml();bindBau()});
  $$('[data-ins]').forEach(b=>b.onclick=()=>{const i=$('#a'),s=i.selectionStart??i.value.length,e=i.selectionEnd??s,v=i.value,l=v.slice(0,s),r=v.slice(e);
    let t=b.dataset.ins;if(!l.trim())t=t[0].toUpperCase()+t.slice(1);t=(l&&!/\s$/.test(l)?' ':'')+t+(/^\s/.test(r)?'':' ');i.setRangeText(t,s,e,'end')});
}

/* ---------- Gespräch ---------- */
let talk=null;
const VOICEHELP='Für freie Antworten braucht das Gerät eine schwedische Stimme. So lädst du sie: '+(IOS?`${GER}-Einstellungen, Bedienungshilfen, dort bei den gesprochenen Inhalten unter Stimmen „Schwedisch“ auswählen und die App neu öffnen.`:'In den Einstellungen des Geräts nach „Sprachausgabe“ suchen, dort Schwedisch herunterladen und die App neu öffnen.');
const aiOn=()=>S.set.ai&&S.set.key;
const aiLeft=()=>Math.max(0,S.set.limit-(S.aiUse[dayKey()]||0));
// Wie gut passt ein Gespräch? Es zählen die Wörter in Pelles Sätzen und in den Beispielantworten, die im Wortschatz stehen.
let TW=null;
function topicWords(){if(TW)return TW;const F=new Map;for(const w of W)if(!w.own)for(const f of formsOf(w)){const k=norm(f);F.has(k)||F.set(k,[]);F.get(k).push(w)}
  TW={};for(const d of D.list){const o=new Map;for(const t of d.turns)for(const l of[t.r[0],t.m,t.def[0]]){const k=norm(l).split(' ');for(let i=0;i<k.length;i++){let n=3,h;for(;n>0&&!(h=F.get(k.slice(i,i+n).join(' ')));n--);if(h){o.set(h[0].id,h);i+=n-1}}}TW[d.id]=[...o.values()]}return TW}
function fit(d){const l=topicWords()[d.id],v=w=>ticked(w)||cardOf(w)?.st==='rev'?1:cardOf(w)?.5:0,s=l.map(h=>Math.max(...h.map(v))),p=Math.round(s.reduce((a,b)=>a+b,0)/l.length*100);
  return{p,n:s.filter(Boolean).length,of:l.length,c:p>=85?'hi':p>=60?'mid':'lo',t:p>=85?'Passt gut zu dir':p>=60?'Mit etwas Hilfe':'Noch viele neue Wörter',miss:l.filter((h,i)=>!s[i]).map(h=>h[0]).sort((a,b)=>LV.indexOf(a.lv)-LV.indexOf(b.lv))}}
const fitHtml=(d,f=fit(d))=>`<span class="fit ${f.c}"><span class="fb"><i style="width:${f.p}%"></i></span><span><b>${f.t}</b>: ${f.n} von ${f.of} Wörtern kennst du</span></span>`;
// Thema des Tages: erst noch nicht geführte Gespräche, die am besten passen, danach das, was am längsten her ist.
const start=d=>{const r=LV.indexOf(d.lv)-rank(S.set.level);return r<0?LV.length-r:r};
function dayTopic(){const t=today(),k=D.list.find(d=>d.id===t.tid);if(k)return k;const l=D.list.filter(okLv()),n=l.filter(d=>!S.tk[d.id]).map(d=>[fit(d).p,d]).sort((a,b)=>start(a[1])-start(b[1])||b[0]-a[0])[0]?.[1]||[...l].sort((a,b)=>S.tk[a.id].last-S.tk[b.id].last)[0];t.tid=n.id;save();return n}
function talkHome(sub){
  drawNav('prata');if(talk&&!talk.over)return drawTalk();const p=sub&&D.list.find(d=>d.id===decodeURIComponent(sub));if(p)return prep(p);const t=dayTopic(),in1=new Set(D.orte.flatMap(o=>o[1]));
  const karte=d=>{const f=fit(d),k=S.tk[d.id];return`<button data-topic="${esc(d.id)}"><b>${esc(d.t)}</b><span class="mut">${esc(d.d)}</span><span class="tm"><span class="chip">${d.lv}</span>${k?`<span class="chip hi">${d.z&&k.z!=null?`${k.z} von ${d.z.length} Zielen`:'Geführt'}</span>`:''}</span>${fitHtml(d,f)}</button>`};
  main.innerHTML=`<div class="hero"><div class="in"><div class="txt"><h1>Prata med Pelle</h1><p>${today().talk?'Das heutige Gespräch ist geschafft. Du kannst gern weiterreden.':`Heute: ${esc(t.t)}. ${esc(t.d)}${kurz()?' Drei Antworten genügen heute.':''}`}</p>${fitHtml(t)}<button class="btn sun" data-topic="${esc(t.id)}">${t.p?'Situation ansehen':'Gespräch beginnen'}</button></div><svg viewBox="-60 -8 240 164" aria-hidden="true">${pelle(1)}</svg></div></div>
  <div class="wrap"><div class="row" role="group" aria-label="Art des Gesprächs" style="margin-bottom:14px"><button class="btn line" data-mode="" aria-pressed="${!S.set.voice}">${ic('pen')}Schreiben</button><button class="btn line" data-mode="1" aria-pressed="${S.set.voice}">${ic('mic')}Sprechen</button></div>${S.set.voice?`<p class="note" style="margin-bottom:14px">Du sprichst Schwedisch, Pelle antwortet laut. Seine Verbesserungen stehen zum Lesen da. ${aiOn()?'':'Am besten geht das mit eingeschalteter KI (unter Mehr). Ohne sie findet Pelle nur typische Anfängerfehler. '}${S.set.azKey?'Deine Aufnahme geht zum Erkennen und Bewerten an Microsoft Azure.':`Die Spracherkennung kommt vom ${GER} und braucht meist Internet, ${IOS?'Apple':'der Anbieter des Browsers'} kann die Aufnahme dafür an eigene Server schicken. Deine Aussprache prüft Pelle, wenn du das unter Mehr einrichtest.`}</p>`:''}${aiOn()?`<p class="note" style="margin-bottom:22px">${aiLeft()?`Pelle antwortet mit KI. Heute noch ${aiLeft()} von ${S.set.limit} Nachrichten, danach geht es mit den vorbereiteten Gesprächen weiter. ${laut()?`Seine Antworten liest dir das ${GER} mit seiner eigenen Stimme vor. Bleibt es still, hilft „Ton prüfen“ unter Mehr.`:VOICEHELP}`:'Das KI-Limit für heute ist erreicht. Die vorbereiteten Gespräche gehen weiter.'}</p>`:''}<h2 style="margin-top:26px">Alltagssituationen</h2><p class="mut" style="margin:6px 0 4px">Du bekommst Ziele und passende Sätze, danach spielst du die Situation mit Pelle durch.</p>${D.orte.map(([o,l])=>`<h2 class="gh" style="margin:22px 0 12px">${esc(o)}</h2><div class="topics">${l.map(i=>karte(D.list.find(d=>d.id===i))).join('')}</div>`).join('')}<h2 style="margin-top:40px">Erzählen und Meinung sagen</h2><p class="mut" style="margin:6px 0 14px">Freiere Gespräche über dich und die Welt.</p><div class="topics">${D.list.filter(d=>!in1.has(d.id)).map(karte).join('')}</div><p class="mut" style="margin-top:22px">Der Balken zeigt, wie viele Wörter eines Gesprächs du schon gelernt oder abgehakt hast.</p></div>`;
  $$('[data-topic]').forEach(b=>b.onclick=()=>{const d=D.list.find(x=>x.id===b.dataset.topic);if(d.p)location.hash='#prata/'+encodeURIComponent(d.id);else startTalk(d.id)});
  $$('[data-mode]').forEach(b=>b.onclick=()=>{S.set.voice=!!b.dataset.mode;save();talkHome()});
}
// Vor einer Alltagssituation: Ziele, nützliche Sätze zum Anhören und Üben, neue Wörter
function prep(d){
  const f=fit(d),go=`<button class="btn" data-go>${ic(S.set.voice?'mic':'talk')}Gespräch beginnen</button>`;
  main.innerHTML=`<div class="wrap" style="max-width:820px"><div class="top"><a class="ic" href="#prata" aria-label="Zurück">${ic('back')}</a><span class="mut">Alltagssituation, ${d.lv}</span></div><h1 style="margin-top:12px">${esc(d.t)}</h1><p style="font-size:19px;margin-top:6px">${esc(d.d)}</p>
  <section class="sec"><h2>Deine Ziele</h2>${zielHtml(d.z)}<div class="row">${go}<button class="btn line" id="sue">Sätze üben</button></div></section>
  <section class="sec"><h2>Nützliche Sätze</h2><p class="mut">Hör sie dir an und sprich sie nach. Im Gespräch kannst du sie jederzeit einblenden.</p><div class="lns showde">${d.p.map(([sv,de])=>`<div class="ln">${playBtn('m:'+sv,'sm')}<div><p>${T.tap(sv,de,'m:'+sv)}</p><p class="mut de">${esc(de)}</p></div></div>`).join('')}</div></section>
  ${f.miss.length?`<section class="sec"><h2>Neu für dich</h2><div class="chips">${f.miss.slice(0,12).map(w=>`<a class="chip" href="#ord" data-w="${esc(w.id)}"><span lang="sv">${esc(w.sv)}</span> <small>${esc(w.de.split(/[,;(]/)[0].trim())}</small></a>`).join('')}</div></section>`:''}</div>`;
  scrollTo(0,0);$$('[data-go]').forEach(b=>b.onclick=()=>startTalk(d.id));$('#sue').onclick=()=>saetze(d);$$('[data-w]').forEach(b=>b.onclick=()=>{pend=b.dataset.w});
}
const zielHtml=(z,da)=>`<ul class="zl">${z.map((t,i)=>`<li class="${da?.has(i)?'on':''}"><span class="zp">${da?.has(i)?ic('ok'):i+1}</span>${esc(t)}</li>`).join('')}</ul>`;
// Die nützlichen Sätze selbst schreiben. Fehler wandern ins Fehlerheft, falsche Sätze kommen am Ende noch einmal.
function saetze(d){
  main.innerHTML=`<div class="wrap" style="max-width:820px"><div class="top"><button class="ic" id="bk" aria-label="Zurück">${ic('back')}</button><span class="mut">${esc(d.t)}</span></div><section class="sec" id="gz" style="margin-top:14px"></section></div>`;
  $('#bk').onclick=()=>{vStop();hush();prep(d)};const seen=new Set;
  GR.session({T:T.mix(d.p).map(([sv,de])=>({k:'s',q:'Schreib auf Schwedisch',de,p:sv})),
    each(q,r,l){if(r===null||seen.has(q.p))return;seen.add(q.p);if(!r){FH.add({sv:q.p,de:q.de,me:q.me,note:[],src:d.t});l.push({...q,st:'Noch einmal'})}},
    done(ok,of,box){box.innerHTML=`<div class="ans" role="status"><b>${ok} von ${of} richtig.</b> Jetzt kannst du die Sätze im Gespräch benutzen.</div><div class="row"><button class="btn" id="los">Gespräch beginnen</button><button class="btn line" id="nm">Zurück</button></div>`;$('#los').onclick=()=>startTalk(d.id);$('#nm').onclick=()=>prep(d)}});scrollTo(0,0)}
function targets(){const l=learned();const s=[...l].sort((a,b)=>(cardOf(b)?.last||0)-(cardOf(a)?.last||0)).filter(w=>!['i','k','prep','adv'].includes(w.pos)&&w.ex&&(w.own||!small(w)||w.pos==='p')).slice(0,14);return s.sort(()=>Math.random()-.5).slice(0,3)}
function startTalk(id){
  const d=D.list.find(x=>x.id===id),tg=targets();
  talk={d,i:0,tries:0,log:[],words:tg.map(w=>w.id),used:[],extra:tg.filter(w=>w.pos!=='p').slice(0,2).map(w=>w.id),phase:'topic',ai:!!(aiOn()&&aiLeft()),n:0,hist:[],over:false,short:kurz(),ziel:kurz()?(d.z||[]).slice(0,3):d.z||[],z:new Set,hilf:false,voice:S.set.voice};vStop();Object.assign(V,{dict:!SR&&!azOn()||S.set.dikt,miss:0,msg:'',text:'',bad:false,clips:[],pr:null});
  bot(d.turns[0].r);if(talk.ai)talk.hist.push({role:'user',text:'Hej!'},{role:'assistant',text:d.turns[0].r[0]});
  drawTalk();
}
function bot([sv,de],o={}){talk.log.push({w:'bot',sv,de,...o})}
async function sayLine(m,ask){if(m.word)return play('w:'+m.word,true);if(LINE[m.sv]!==undefined)return play('d:'+m.sv,true);if(m.w!=='bot')return;const l=aufn(m.sv);if(!l){if(!await speak(m.sv))stumm(!ask);return}
  return reihe(l,true)}
// Nächstes offenes Ziel und die nützlichen Sätze zum Einblenden
function zielZeile(T){
  if(!T.ziel.length)return'';const n=T.ziel.findIndex((_,i)=>!T.z.has(i));
  return`<div class="zz"><span class="chip hi">${T.z.size} von ${T.ziel.length}</span><b>${n<0?'Alle Ziele geschafft':esc(T.ziel[n])}</b><button class="tr" type="button" id="hs" aria-expanded="${T.hilf}" style="color:var(--lake);font-weight:600;min-height:44px">${T.hilf?'Sätze ausblenden':'Nützliche Sätze'}</button></div>${T.hilf?`<div class="hs">${T.d.p.map(([sv,de])=>`<button type="button" class="chip" data-hs="${esc(sv)}"><span lang="sv">${esc(sv)}</span> <small>${esc(de)}</small></button>`).join('')}</div>`:''}`}
function modelNow(){if(talk.phase==='topic')return talk.d.turns[talk.i]?.m;const w=BY[talk.extra[talk.i]];return w?.ex}
function drawTalk(auto=true){
  const T=talk;
  main.innerHTML=`<div class="wrap" style="padding-bottom:0;max-width:820px"><div class="top"><button class="ic" id="quit" aria-label="Gespräch beenden">${ic('x')}</button><h2>${esc(T.d.t)}</h2>${T.ai?'<span class="chip">KI</span>':''}${T.over?'':`<button class="btn line sm" id="vm" style="margin-left:auto">${T.voice?ic('pen')+'Schreiben':ic('mic')+'Sprechen'}</button>`}</div>
  <div class="chat" aria-live="polite">${T.log.map((m,i)=>m.w==='me'?`<div class="msg me"><div class="bub" lang="sv">${esc(m.sv)}</div></div>${m.pr?prHtml(m,i,T):''}`:m.w==='fix'?`<div class="fix ${m.good?'good':''}">${m.html}${T.voice&&m.say?`<button class="tr" data-say="${i}" style="color:var(--lake);font-weight:600;min-height:44px;justify-self:start">Anhören</button>`:''}${m.fh?`<button class="tr" data-fh="${i}" style="color:var(--lake);font-weight:600;min-height:44px;justify-self:start">Im Fehlerheft gemerkt. Nicht merken</button>`:''}</div>`:`<div class="msg">${face}<div class="bub"><span lang="sv">${esc(m.sv)}</span>${m.show?`<span class="de">${esc(m.de)}</span>`:`<br><button class="tr" data-tr="${i}">Übersetzen</button>`}</div>${m.word||m.w==='bot'?`<button class="ic sm" data-say="${i}" aria-label="Anhören">${ic('play')}</button>`:''}</div>`).join('')}</div>
  ${T.over?`${T.ziel.length?`<section class="card" style="margin-top:22px;gap:12px"><h3>${T.z.size===T.ziel.length?'Alle Ziele geschafft!':`${T.z.size} von ${T.ziel.length} Zielen geschafft`}</h3>${zielHtml(T.ziel,T.z)}</section>`:''}<div class="row" style="padding:22px 0 40px;justify-content:center"><a class="btn" href="#heute" id="fin">Fertig</a><button class="btn line" id="again">Noch ein Gespräch</button>${T.log.some(m=>m.fh)?'<a class="btn line" href="#fehler">Fehlerheft ansehen</a>':''}</div>`:
  `<div class="say">${zielZeile(T)}${T.words.length&&!T.ziel.length?`<div class="chips"><span class="mut">Bau diese Wörter ein:</span>${T.words.map(w=>`<span class="chip ${T.used.includes(w)?'on':''}" lang="sv">${esc(BY[w].sv)}</span>`).join('')}</div>`:''}
  ${T.voice?'<div id="vp" class="vp"></div>':`${S.set.bau?bauHtml():''}<form id="f"><input class="inp" id="a" lang="sv" aria-label="Deine Antwort auf Schwedisch" placeholder="Antworte auf Schwedisch" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="btn" ${T.busy?'disabled':''}>${T.busy?'Pelle denkt …':'Senden'}</button></form>
  `}<div class="row" style="justify-content:space-between"><div class="keys">${T.voice?'':`${['å','ä','ö'].map(k=>`<button type="button" data-k="${k}" data-for="a">${k}</button>`).join('')}<button type="button" id="bau" class="wide" aria-expanded="${S.set.bau}">Satzbausteine</button>`}</div>${modelNow()&&!T.ai?'<button class="tr" id="help" style="color:var(--lake);font-weight:600;min-height:44px">Beispielantwort zeigen</button>':T.ai&&T.n>=(T.short?2:4)?'<button class="btn line" id="end">Gespräch abschließen</button>':''}</div></div>`}</div>`;
  $$('[data-tr]').forEach(b=>b.onclick=()=>{T.log[b.dataset.tr].show=true;keep(()=>drawTalk(false))});
  $$('[data-say]').forEach(b=>b.onclick=async()=>{const m=T.log[b.dataset.say];if(!T.voice)return sayLine(m,true);vStop();vDraw();const no=V.no;for(const q of m.say||[[m.sv,'sv']]){if(no!==V.no)return;await vSay(...q)}});
  $$('[data-fh]').forEach(b=>b.onclick=()=>{const m=T.log[b.dataset.fh];FH.drop(m.fh);m.fh=null;keep(()=>drawTalk(false))});
  $$('[data-pw]').forEach(b=>b.onclick=()=>{vStop();vDraw();vSay(b.dataset.pw,'sv')});$$('[data-pp]').forEach(b=>b.onclick=()=>practice(T.log[b.dataset.pp]));
  $('#vm')?.addEventListener('click',()=>{vStop();T.voice=S.set.voice=!T.voice;save();drawTalk(false);if(!T.voice)$('#a')?.focus()});
  $('#quit').onclick=()=>{vStop();talk=null;location.hash='#heute';if(location.hash==='#heute')route()};
  $('#help')?.addEventListener('click',()=>{const m=modelNow();T.log.push({w:'fix',good:1,say:[[m,'sv']],html:`Zum Beispiel: <b lang="sv">${esc(m)}</b>`});keep(()=>drawTalk(false))});
  $('#end')?.addEventListener('click',()=>{finish();drawTalk()});$('#again')?.addEventListener('click',()=>{talk=null;if(location.hash==='#prata')talkHome();else location.hash='#prata'});$('#fin')?.addEventListener('click',()=>{talk=null});
  $('#hs')?.addEventListener('click',()=>{T.hilf=!T.hilf;keep(()=>drawTalk(false))});$$('[data-hs]').forEach(b=>b.onclick=()=>{if(T.voice){vStop();vDraw()}play('m:'+b.dataset.hs)});
  $('#bau')?.addEventListener('click',()=>{S.set.bau=!S.set.bau;save();keep(()=>drawTalk(false))});bindBau();
  if(T.voice)vDraw();
  const f=T.voice?null:$('#f');if(f){bindKeys();f.onsubmit=e=>{e.preventDefault();const v=$('#a').value.trim();if(T.ai)prime();if(v&&!T.busy)answer(v)};if(auto)$('#a').focus({preventScroll:true})}
  scrollTo(0,document.body.scrollHeight);
  if(T.voice){if(auto&&!T.busy)vTurn();return}
  if(auto&&!T.busy){const l=T.log.findLastIndex(m=>m.w==='bot');let s=l;while(s>0&&T.log[s-1].w==='bot')s--;if(S.set.autoplay&&l>=0)sayAll(T.log.slice(s,l+1))}
}
const keep=fn=>{const v=$('#a')?.value||'';fn();if($('#a'))$('#a').value=v};
let sayNo=0;async function sayAll(ms,warten){const n=++sayNo;if(warten)await new Promise(r=>setTimeout(r,warten));for(const m of ms){if(n!==sayNo)return;const rec=m.word?find('w:'+m.word):LINE[m.sv]!==undefined||aufn(m.sv);await sayLine(m);if(m===ms.at(-1))break;if(rec)await new Promise(r=>{const d=()=>{player.removeEventListener('ended',d);clearTimeout(t);r()},t=setTimeout(d,7000);player.addEventListener('ended',d)})}}
function finish(){bot(D.sys[talk.n%2?'end2':'end1']);talk.over=true;today().talk++;S.tk[talk.d.id]={n:(S.tk[talk.d.id]?.n||0)+1,last:Date.now(),...(talk.ziel.length?{z:Math.max(S.tk[talk.d.id]?.z||0,talk.z.size)}:{})};markDay()}
function nextTurn(){
  const T=talk;T.i++;T.tries=0;
  if(T.phase==='topic'){if(T.i<(T.short?Math.min(3,T.d.turns.length):T.d.turns.length))return bot(T.d.turns[T.i].r);if(T.short)return finish();T.phase='words';T.i=0}
  const w=BY[T.extra[T.i]];
  if(w){bot(D.sys[T.i?'word2':'word1']);bot([w.sv,w.de],{word:w.id})}else finish();
}
// Setzt die Hinweise der Prüfung ohne KI in den Satz ein. Nur sichere Fälle, sonst bleibt das Ergebnis leer.
function mend(v,n){let t=v;for(const x of n){if(!x.good||/[…/]/.test(x.bad+x.good)||x.why==='Schreibweise prüfen.')return'';const i=t.toLowerCase().indexOf(x.bad.toLowerCase());if(i<0)return'';t=t.slice(0,i)+(/^\p{Lu}/u.test(t[i])?x.good[0].toUpperCase()+x.good.slice(1):x.good)+t.slice(i+x.bad.length)}return check(t).length?'':t}
function answer(v){
  const T=talk;T.n++;T.log.push({w:'me',sv:v});for(const id of T.words)if(!T.used.includes(id)&&uses(BY[id],v))T.used.push(id);
  if(T.ai)return aiAnswer(v);
  const n=check(v);T.log.push(n.length?{w:'fix',html:notes(n),say:n.flatMap(x=>[...(x.good&&!/[…/]/.test(x.good)?[['Besser:','de'],[x.good,'sv']]:[]),...parts(x.why)])}:null);if(!n.length)T.log.pop();else{const sol=mend(v,n);nix('',sol);T.log.at(-1).fh=FH.add({sv:sol,me:v,note:n.map(x=>x.why),src:'Gespräch'})}
  if(T.phase==='topic'){
    const t=T.d.turns[T.i];
    if(!match(t.ok,v)&&T.tries<1){T.tries++;bot(D.sys.again);T.log.push({w:'fix',good:1,say:[['Zum Beispiel:','de'],[t.m,'sv']],html:`Zum Beispiel: <b lang="sv">${esc(t.m)}</b>`})}
    else if(!match(t.ok,v)){bot(D.sys.go);nextTurn()}
    else{if(T.ziel[T.i])T.z.add(T.i);if(!n.length)yay('',v,T.voice);const r=t.re.find(r=>match(r[0],v));bot(r?[r[1],r[2]]:t.def);nextTurn()}
  }else{
    const w=BY[T.extra[T.i]],has=uses(w,v),sent=norm(v).split(' ').length>=3&&hasVerb(v);
    if((!has||!sent)&&T.tries<1){T.tries++;bot(D.sys[has?'short':'wordno']);T.log.push({w:'fix',good:1,say:[['Zum Beispiel:','de'],[w.ex,'sv']],html:`Zum Beispiel: <b lang="sv">${esc(w.ex)}</b>`})}
    else{if(has&&sent&&!n.length)T.log.push({w:'fix',good:1,html:'Diesen Satz verstehe ich gut.'}),yay('',v,T.voice);nextTurn()}
  }
  drawTalk();
}
async function aiAnswer(v){
  const T=talk;T.busy=true;T.hist.push({role:'user',text:v});drawTalk();
  let r;try{const m=await import('./ai.js?v=75f0a14f');r=await m.ask({key:S.set.key,model:S.set.model,history:T.hist,ctx:{level:cur(),topic:T.d.t+'. '+T.d.d.replace(/[.!?]$/,''),words:T.words.map(i=>BY[i].sv),spoken:T.voice,goals:T.ziel}})}catch{r={error:'Die KI-Funktion konnte nicht geladen werden.'}}
  if(!r.error||r.usage){S.aiUse={[dayKey()]:(S.aiUse[dayKey()]||0)+1};save()}
  if(talk!==T)return;T.busy=false;if(!r.error&&r.corrected)T.log.findLast(m=>m.w==='me').corr=r.corrected;
  if(r.error){T.hist.pop();T.log.pop();T.n--;T.log.push({w:'fix',html:esc(r.error)+' <button class="tr" id="plain" style="color:var(--lake);font-weight:600;min-height:44px">Ohne KI weiterreden</button>'});if(T.voice)Object.assign(V,{pr:null,text:v,st:V.dict?'idle':'check',msg:''});drawTalk(false);if($('#a'))$('#a').value=v;$$('#plain').forEach(b=>b.onclick=()=>plain());return}
  if(r.corrected&&norm(r.corrected)!==norm(v)||r.notes.length)T.log.push({w:'fix',say:[...(r.corrected&&norm(r.corrected)!==norm(v)?[['Besser:','de'],[r.corrected,'sv']]:[]),...r.notes.flatMap(parts)],html:(r.corrected&&norm(r.corrected)!==norm(v)?`<div>Besser: <b lang="sv">${esc(r.corrected)}</b></div>`:'')+r.notes.map(n=>`<div>${esc(n)}</div>`).join('')});
  if(T.log.at(-1).w==='fix'&&r.practice?.sv)T.log.at(-1).fh=FH.add({sv:r.practice.sv,de:r.practice.de,me:v,note:r.notes,src:'Gespräch'});
  if(T.log.at(-1).w==='fix')nix('',r.corrected&&norm(r.corrected)!==norm(v)?r.corrected:'');else T.log.push({w:'fix',good:1,say:[['Bra!','sv'],[v,'sv']],html:'Richtig, daran gibt es nichts zu verbessern.'}),yay('',v,T.voice);
  for(const g of r.goals||[])if(T.ziel[g-1])T.z.add(g-1);
  T.hist.push({role:'assistant',text:r.sv});bot([r.sv,r.de]);
  if(T.n>=(T.short?3:10)||T.ziel.length&&T.z.size===T.ziel.length){finish()}else if(!aiLeft()){if(T.n>=(T.short?2:4))finish();else return plain()}
  drawTalk();
}
// Prüft einen geschriebenen Satz mit KI. Ohne KI oder ohne Kontingent kommt null zurück.
async function judge({model:target,...o}){
  if(!aiOn()||!aiLeft()||!navigator.onLine)return null;
  let r;try{const m=await import('./ai.js?v=75f0a14f');r=await m.grade({key:S.set.key,model:S.set.model,target,...o})}catch{return{error:'Die KI-Prüfung war gerade nicht erreichbar.'}}
  if(!r.error||r.usage){S.aiUse={[dayKey()]:(S.aiUse[dayKey()]||0)+1};save()}return r}
function plain(){const T=talk;T.ai=false;T.phase='topic';T.i=0;T.tries=0;bot(T.d.turns[0].r);drawTalk()}

/* ---------- Sprechen mit Pelle ---------- */
// Die Spracherkennung des iPads fällt manchmal still aus (WebKit-Fehler 321436). Deshalb gibt es eine Zeitgrenze und als Ersatz das Diktat über die Tastatur.
// Zuverlässiger ist sie, wenn sie direkt nach einem gesprochenen Satz startet, darum spricht hier immer die Gerätestimme statt der Aufnahmen.
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const V={st:'idle',text:'',msg:'',dict:false,ok:false,miss:0,no:0,rec:null,t:null,bad:false,clips:[],pr:null}; // st: idle, say, wait, hear, check, think
// Schwedische Wörter stehen in deutschen Erklärungen in „…“ und werden schwedisch vorgelesen.
const parts=t=>t.split(/„([^“”"]+)[“”"]/).map((x,i)=>[x.trim(),i%2?'sv':'de']).filter(x=>/[\p{L}\d]/u.test(x[0]));
const hush=()=>{const s=window.speechSynthesis;if(s&&(s.speaking||s.pending))s.cancel();++playNo;player.pause()};
function vStop(){++V.no;clearTimeout(V.t);if(V.st==='idle'||V.st==='check')V.pt='';const r=V.rec;V.rec=null;if(r){r.onstart=r.onresult=r.onerror=r.onend=null;try{r.abort()}catch{}}if(V.st==='say'||V.st==='hear')hush();V.st='idle'}
async function vSay(t,l){
  if(await speak(t,l)||l!=='sv')return;
  const ks=aufn(t),no=V.no;if(!ks)return stumm(true);
  for(const k of ks){await play(k,true);await ausgespielt();if(no!==V.no)return}}
// Liest alles vor, was seit der letzten eigenen Nachricht dazukam, und hört danach zu.
async function vTurn(){
  const T=talk;vStop();const no=V.no;V.st='say';V.text='';V.msg='';vDraw();
  const me=T.log.findLastIndex(m=>m.w==='me');
  if(V.pr){V.st='think';vDraw();await V.pr;if(no!==V.no)return;V.pr=null;V.st='say';const mm=T.log[me];for(const w of weak(mm?.pr)){const c=(mm.corr||mm.sv).split(/(?<=[.!?])\s+/).find(t=>norm(t).split(' ').includes(norm(w.w)));FH.add({k:'a',w:w.w,score:w.s,sv:c||w.w,src:'Aussprache'})}drawTalk(false)}
  const q=T.log.slice(me+1).filter(m=>m.w==='bot').map(m=>[m.sv,'sv']); // Verbesserungen stehen nur zum Lesen da
  for(const x of q){await vSay(...x);if(no!==V.no)return}
  V.st='idle';vDraw();if(!T.over&&V.ok&&!V.dict)listen(); // Beim ersten Mal muss man tippen, damit das iPad nach dem Mikrofon fragen darf
}
async function listen(more){
  if(azOn())return listenAz(more);
  if(!SR||!talk||talk.busy)return;const again=V.miss>0&&V.ok,old=more?V.text+' ':'';
  vStop();hush();sitzung(true);const no=V.no;V.st='hear';V.text=old.trim();V.msg='';vDraw();
  if(again){await vSay('Ja?','sv');if(no!==V.no)return}
  let all='',err='';const r=V.rec=new SR();r.lang='sv-SE';r.interimResults=true;r.continuous=false;
  const done=()=>{if(no!==V.no)return;clearTimeout(V.t);vStop();all=all.trim();if(!all)return deaf(err);V.miss=0;V.clips=[];V.text=old+all;V.st='check';vDraw();V.t=setTimeout(vSend,3000)};
  const wait=ms=>{clearTimeout(V.t);V.t=setTimeout(done,ms)};
  r.onstart=()=>{V.ok=true};r.onerror=e=>{err=e.error;wait(500)};r.onend=done;
  r.onresult=e=>{all=[...e.results].map(x=>x[0].transcript.trim()).join(' ');V.text=old+all;const o=$('#vt2');if(o)o.textContent=V.text;wait(5000)};
  wait(12000);try{r.start()}catch{err='start';done()}
}
function deaf(err){
  if(err==='not-allowed'||err==='service-not-allowed'||err==='language-not-supported'){V.dict=true;V.msg=`Das ${GER} lässt die Spracherkennung in der App hier nicht zu. Diktiere stattdessen über die Tastatur.`}
  else if(err==='network')V.msg='Die Spracherkennung hat keine Verbindung. Bist du online?';
  else if(++V.miss>1){V.dict=true;V.miss=0;V.msg='Die Spracherkennung des Geräts reagiert gerade nicht. Diktiere so lange über die Tastatur. Oft hilft es auch, die App ganz zu schließen und neu zu öffnen.'}
  else V.msg='Ich habe nichts gehört. Tippe noch einmal auf das Mikrofon.';
  vDraw();scrollTo(0,document.body.scrollHeight);
}
function vSend(){const v=V.text.trim();if(!v||!talk||talk.busy)return;vStop();if(!V.dict&&azOn()&&V.clips.length)V.pr=rateClips(talk,V.clips);V.clips=[];V.text='';V.msg='';V.st='think';answer(v)}
function vDraw(){
  const b=$('#vp');if(!b||!talk)return;const st=talk.busy?'think':V.st;
  const line=st==='think'?'Pelle denkt …':st==='say'?'Pelle spricht …':V.dict?'Tippe ins Feld und dann auf das Mikrofon der Tastatur. Nach einer Pause wird von selbst gesendet.':st==='wait'?'Einen Moment, das Mikrofon startet …':st==='hear'?V.pt?'Sprich nach.':'Ich höre zu. Sprich Schwedisch.':st==='check'?'Habe ich das richtig verstanden?':'Tippe auf das Mikrofon und antworte.';
  if(V.dict&&$('#a',b)){$('#vs2').textContent=line;$('#vg').textContent=V.msg;$('#f .btn').disabled=st==='think';return}
  b.innerHTML=(V.dict?`<p class="mut" id="vg">${esc(V.msg)}</p><form id="f"><input class="inp" id="a" lang="sv" aria-label="Deine Antwort auf Schwedisch" placeholder="Hier diktieren" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="btn" ${st==='think'?'disabled':''}>Senden</button></form><p class="mut" id="vs2" role="status">${line}</p>
    <details class="cl"><summary>Diktieren auf Schwedisch einrichten</summary><p class="mut">${IOS?`${GER}-Einstellungen, Allgemein, Tastatur: „Diktierfunktion“ einschalten und unter „Tastaturen“ Schwedisch hinzufügen. Beim Diktieren über die Weltkugel`:'In den Einstellungen der Tastatur Schwedisch als Sprache hinzufügen. Beim Diktieren'} auf die schwedische Tastatur wechseln, sonst versteht das ${GER} Deutsch.</p></details>`
   :`<p class="vt" id="vt2" lang="sv">${esc(V.text)}</p><button class="mic ${st}" id="mc" ${st==='think'||st==='wait'?'disabled':''} aria-label="${st==='hear'?'Fertig gesprochen':'Sprechen'}">${ic(st==='hear'?'ok':'mic')}</button><p role="status"><b>${line}</b></p>${V.msg?`<p class="mut">${esc(V.msg)}</p>`:''}
    ${st==='check'?'<div class="row" style="justify-content:center"><button class="btn" id="v1">Senden</button><button class="btn line" id="v2">Weitersprechen</button><button class="btn line" id="v3">Noch einmal</button></div>':''}`)
   +(SR||azOn()?`<button class="tr" id="vd" style="color:var(--lake);font-weight:600;min-height:44px">${V.dict?'Wieder direkt sprechen':'Lieber über die Tastatur diktieren'}</button>`:'');
  $('#mc')?.addEventListener('click',()=>{if(V.st==='hear'&&V.rec){try{V.rec.stop()}catch{}return}listen()});
  $('#v1')?.addEventListener('click',vSend);$('#v2')?.addEventListener('click',()=>listen(true));$('#v3')?.addEventListener('click',()=>listen());
  $('#vd')?.addEventListener('click',()=>{vStop();Object.assign(V,{dict:!V.dict,msg:'',miss:0,text:''});S.set.dikt=V.dict;save();vDraw()});
  if(V.dict){const i=$('#a',b);i.value=V.text;i.oninput=()=>{if(V.st==='say')vStop();clearTimeout(V.t);V.text=i.value;$('#vs2').textContent=i.value.trim()?'Wird nach einer kurzen Pause gesendet.':line;if(i.value.trim())V.t=setTimeout(vSend,3000)};$('#f',b).onsubmit=e=>{e.preventDefault();V.text=i.value;vSend()}}
}

/* Aussprache mit Azure Speech, freiwillig */
const azOn=()=>!!S.set.azKey&&!V.bad,azLib=()=>import('./aussprache.js?v=75f0a14f'),azKey=()=>({key:S.set.azKey,region:S.set.azRegion});
let actx=null;const audio=()=>{if(!actx||actx.state==='closed'){const C=window.AudioContext||window.webkitAudioContext;try{actx=new C({sampleRate:16000})}catch{actx=new C()}}if(actx.state!=='running')actx.resume().catch(()=>{});return actx};
const weak=p=>p?p.words.filter(w=>w.s<70).sort((a,b)=>a.s-b.s).slice(0,2):[];
const prHtml=(m,i,T)=>`<div class="pr"><b>Aussprache: ${m.pr.score} von 100</b><div class="chips">${m.pr.words.map(w=>`<button lang="sv" class="chip ${w.s>=80?'hi':w.s>=60?'':'lo'}" data-pw="${esc(w.w)}" aria-label="${esc(w.w)}, ${w.s} von 100, anhören">${esc(w.w)} <small>${w.s}</small></button>`).join('')}</div>${T.over||!T.voice||!azOn()?'':`<button class="tr" data-pp="${i}">${m.corr&&norm(m.corr)!==norm(m.sv)?'Verbesserten Satz':'Satz'} nachsprechen</button>`}</div>`;
async function rateClips(T,clips){
  let words=[];const work=(async()=>{const L=await azLib();for(const c of clips){const r=await L.assess({...azKey(),pcm:c.pcm,text:c.text});if(r.words)words.push(...r.words)}})();
  await Promise.race([work.catch(()=>{}),new Promise(r=>setTimeout(r,12000))]);
  const m=T.log.findLast(m=>m.w==='me');if(words.length&&m)m.pr={score:Math.round(words.reduce((a,w)=>a+w.s,0)/words.length),words};else if(talk===T)toast('Die Aussprache konnte diesmal nicht geprüft werden.')}
// Nimmt auf und liefert {text,pcm} oder null, wenn abgebrochen wurde oder etwas schiefging.
async function capture(){
  sitzung(true);const no=V.no,ctx=audio();V.st='wait';vDraw();let L;try{L=await azLib()}catch{L=null}if(no!==V.no)return null;
  const h=L&&(V.rec=L.hear({...azKey(),ctx,onReady:()=>{if(no===V.no){V.st='hear';V.ok=true;vDraw()}},onText:t=>{if(no!==V.no)return;const o=$('#vt2');if(o&&!V.pt)o.textContent=V.old+t}}));
  const r=h?await h.result:{err:'net'};if(no!==V.no)return null;vStop();
  if(r.text)return r;V.pt='';
  if(r.err==='tap'){V.msg='Tippe noch einmal auf das Mikrofon.';vDraw()}
  else if(r.err==='mic'||r.err==='nomic'){V.dict=true;V.msg=r.err==='mic'?'Die App darf das Mikrofon nicht benutzen. Erlaube es beim nächsten Öffnen oder diktiere über die Tastatur.':'Das Mikrofon ließ sich nicht starten. Diktiere so lange über die Tastatur.';vDraw()}
  else if(r.err==='viel'){V.msg='Azure nimmt gerade keine Aufnahmen an. Vielleicht ist das Kontingent für diesen Monat aufgebraucht.';V.bad=true;if(!SR)V.dict=true;vDraw()}
  else if(r.err){V.bad=true;if(!SR)V.dict=true;V.msg='Azure antwortet nicht. Prüf Internet, Schlüssel und Region unter Mehr. Dieses Gespräch geht ohne Prüfung der Aussprache weiter.';vDraw()}
  else deaf('');
  return null}
async function listenAz(more){
  if(!talk||talk.busy)return;V.old=more?V.text+' ':'';if(!more)V.clips=[];vStop();hush();V.pt='';V.text=V.old.trim();V.msg='';
  const r=await capture();if(!r)return;V.miss=0;V.clips.push(r);V.text=V.old+r.text;V.st='check';vDraw();V.t=setTimeout(vSend,3000)}
// Fehlerheft: einen Satz sprechen, bewertet wird das eine Wort, das geübt werden soll.
function pronTask(q,end){
  const b=$('#pm'),o=$('#ps');let h=null;$('#pk').onclick=()=>{vStop();end(null,q.sv,'',{head:'<b>Übersprungen.</b> Der Eintrag bleibt offen.'})};
  const say=(t,off)=>{o.textContent=t;b.disabled=!!off;b.classList.remove('hear')};
  b.onclick=async()=>{
    if(h){h.stop();return}vStop();hush();sitzung(true);const no=V.no,ctx=audio(),live=()=>no===V.no&&b.isConnected;say('Einen Moment, das Mikrofon startet …',true);
    let L;try{L=await azLib()}catch{}if(!live())return;
    h=L&&(V.rec=L.hear({...azKey(),ctx,onReady:()=>{if(live()){say('Ich höre zu. Tippe noch einmal, wenn du fertig bist.');b.classList.add('hear')}},onText(){}}));
    const r=h?await h.result:{err:'net'};h=null;if(!live())return;V.rec=null;
    if(!r.text)return say(r.err==='mic'?'Die App darf das Mikrofon nicht benutzen.':r.err?'Das hat nicht geklappt. Prüf die Verbindung und versuch es noch einmal.':'Ich habe nichts gehört. Versuch es noch einmal.');
    say('Wird bewertet …',true);let a;try{a=await L.assess({...azKey(),pcm:r.pcm,text:q.sv,strict:true})}catch{a={}}if(!live())return;
    if(!a.words)return say('Das konnte ich nicht bewerten. Versuch es noch einmal.');
    const s=Math.max(0,...a.words.filter(w=>norm(w.w)===norm(q.w)).map(w=>w.s)),good=s>=75;say('',true);$('#pk').hidden=true;
    end(good,q.sv,good?'':'<div style="margin-top:6px">Ab 75 Punkten gilt es als geschafft.</div>',{head:`<b>„${esc(q.w)}“: ${s} von 100.</b> ${good?'Gut verständlich!':'Noch etwas undeutlich.'}`})}}
// Pelle spricht den richtigen Satz vor, danach wird das Nachsprechen genau damit verglichen.
async function practice(m){
  const T=talk;if(T.busy||V.dict)return toast('Schalte zuerst auf direktes Sprechen um.');
  const t=m.corr||m.sv;audio();vStop();hush();const no=V.no;V.clips=[];V.msg='';V.text=V.pt=t;V.old='';V.st='say';vDraw();
  await vSay(t,'sv');if(no!==V.no){V.pt='';return}
  const r=await capture();if(!r)return;V.st='think';vDraw();const n2=V.no;let a;try{a=await(await azLib()).assess({...azKey(),pcm:r.pcm,text:t,strict:true})}catch{a={}}
  if(n2!==V.no||talk!==T)return;V.pt='';V.text='';V.st='idle';
  if(a.words){m.pr=a;m.pr.score=Math.round(a.words.reduce((x,w)=>x+w.s,0)/a.words.length);const l=weak(a);V.msg=`Aussprache: ${m.pr.score} von 100. `+(l.length?`Übe noch: ${l.map(w=>w.w).join(', ')}.`:'Gut verständlich!')+' Tippe auf das Mikrofon, um weiterzureden.'}else V.msg='Das konnte ich nicht bewerten. Versuch es noch einmal.';
  drawTalk(false)}

/* ---------- Wörter ---------- */
const stOf=w=>{const c=cardOf(w);return ticked(w)?'k':!c?'n':c.st==='rev'?'r':'l'};
let fl={q:'',lv:'',st:''},ff={lv:'',st:''},unfold=null;
const NIV=[...LV,'Eigene'],lvSel=(v,own)=>`<select id="fv" aria-label="Niveau"><option value="">Alle Niveaus</option>${(own?NIV:LV).map(l=>`<option ${l===v?'selected':''}>${l}</option>`).join('')}</select>`;
const stSel=v=>`<select id="fs" aria-label="Lernstand">${[['','Jeder Stand'],['r','Gelernt'],['k','Abgehakt'],['l','In Arbeit'],['n','Noch neu']].map(([k,t])=>`<option value="${k}" ${k===v?'selected':''}>${t}</option>`).join('')}</select>`;
const fits=(w,f)=>(!f.lv||w.lv===f.lv)&&(!f.st||stOf(w)===f.st||f.st==='r'&&ticked(w));
// Ist ein Wort abgehakt, klappt das Kästchen zu einem Zeichen zusammen. Entfernen lässt sich der Haken erst nach dem Aufklappen.
const li=w=>{const on=ticked(w),id=esc(w.id),o=on&&unfold===w.id;return`<div class="li" data-li="${id}">${on?`<button class="tk fold" data-fold="${id}" aria-expanded="${o}" aria-label="${esc(w.sv)}: abgehakt, Haken aufklappen"><i>${ic('ok')}</i></button>`:`<label class="tk"><input type="checkbox" data-tick="${id}" aria-label="${esc(w.sv)} kenne ich schon"></label>`}<a href="#ord" data-word="${id}">${pic(w.im)}<span><b lang="sv">${esc(full(w))}</b><span>${esc(w.de)}</span></span><i class="st ${on?'r':stOf(w)}"></i></a>${o?`<div class="unf"><button class="btn line sm" data-untick="${id}">Haken entfernen</button><button class="btn line sm" data-fold="${id}">Behalten</button></div>`:''}</div>`};
const KEYS='<div class="key"><span><i class="st r"></i>gelernt</span><span><i class="st l"></i>in Arbeit</span><span><i class="st"></i>noch neu</span></div>';
function bindTicks(after){const L=$('#li'),re=id=>{const e=id&&$(`[data-li="${CSS.escape(id)}"]`,L);if(e)e.outerHTML=li(BY[id])};
  L.addEventListener('change',e=>{const id=e.target.dataset?.tick;if(!id)return;tick(id,true);const b=unfold;unfold=null;re(b);re(id);after()});
  L.addEventListener('click',e=>{const f=e.target.closest('[data-fold]'),u=e.target.closest('[data-untick]');if(u){unfold=null;tick(u.dataset.untick,false);re(u.dataset.untick);after()}
    else if(f){const id=f.dataset.fold,b=unfold;unfold=b===id?null:id;if(b!==id)re(b);re(id)}})}
const group=(l,keys,of,name)=>keys.map(k=>{const g=l.filter(w=>of(w)===k);return g.length?`<h2 class="gh">${esc(name(k))} <small class="mut">${g.length} ${g.length===1?'Wort':'Wörter'}</small></h2><div class="list">${g.map(li).join('')}</div>`:''}).join('');
const ofield=w=>w.own?'eigen':w.tf;
// Anteil gelernter Wörter in Prozent. Ein Anfang zählt als 1 %, 100 % erst, wenn wirklich alles sitzt.
const proz=(r,a)=>`${r&&a?Math.max(1,Math.floor(r/a*100)):0} %`;
function lex(key){
  drawNav('lexikon');unfold=null;const F=[...W.some(w=>w.own)?[['eigen','Eigene Wörter','⭐']]:[],...FELDER];const f=key&&F.find(f=>f[0]===key);if(f)return field1(f);
  main.innerHTML=`<div class="wrap"><div class="row" style="justify-content:space-between"><h1>Wörter</h1><div class="row"><a class="btn line" href="#rede">Redewendungen</a><a class="btn line" href="#test">Einstufungstest</a><button class="btn" id="neu">${ic('plus')}Eigenes Wort</button></div></div>${fort("w")}<div class="filters"><input class="inp" id="q" type="search" placeholder="Schwedisch oder Deutsch suchen" aria-label="Suchen" value="${esc(fl.q)}">${lvSel(fl.lv,true)}${stSel(fl.st)}</div><div id="li"></div></div>`;
  const go=()=>{fl={q:$('#q').value,lv:$('#fv').value,st:$('#fs').value};const q=fl.q.trim().toLowerCase();
    if(!q&&!fl.st){$('#li').innerHTML=`<div class="felder">${F.map(([k,n,im])=>{const l=W.filter(w=>ofield(w)===k&&(!fl.lv||w.lv===fl.lv));if(!l.length)return'';const r=l.filter(w=>'kr'.includes(stOf(w))).length,b=l.filter(w=>stOf(w)==='l').length;return`<a class="feld" href="#lexikon/${k}">${pic(im)}<span><span class="fk"><b>${esc(n)}</b><b class="pz">${proz(r,l.length)}</b></span><span class="mut">${r?`${r} von ${l.length} gelernt`:`${l.length} ${l.length===1?'Wort':'Wörter'}`}</span><span class="bar"><i style="width:${r/l.length*100}%"></i><i style="width:${b/l.length*100}%"></i></span></span></a>`}).join('')}</div>`;return}
    const l=W.filter(w=>fits(w,fl)&&(!q||w.sv.toLowerCase().includes(q)||w.de.toLowerCase().includes(q)||formsOf(w).some(f=>f===q)));
    $('#li').innerHTML=l.length?group(l,F.map(f=>f[0]),ofield,k=>F.find(f=>f[0]===k)[1]):'<p class="mut" style="padding:20px 0">Dazu gibt es noch kein Wort. Mit „Eigenes Wort“ kannst du es selbst anlegen.</p>'};
  $('#neu').onclick=()=>ownForm({sv:!$('#li a')&&fl.q||''});bindTicks(()=>{});
  $$('.filters>*').forEach(e=>e.addEventListener('input',go));go();
}
function field1([k,n,im]){
  const all=W.filter(w=>ofield(w)===k);
  main.innerHTML=`<div class="wrap"><div class="top"><a class="ic" href="#lexikon" aria-label="Alle Themenfelder">${ic('back')}</a><span class="mut">Alle Themenfelder</span></div><div class="ph">${pic(im,'xl')}<div><h1>${esc(n)}</h1><p class="mut" id="kc"></p></div></div><div class="fos"><span class="fo up"><span class="bar" id="kb"></span><b class="pz" id="kp"></b></span></div>
  <div class="filters">${k==='eigen'?'':lvSel(ff.lv)}${stSel(ff.st)}</div>${KEYS}<p class="mut" style="margin-top:12px">Hake ab, was du schon kennst. Diese Wörter werden nicht mehr abgefragt. Zum Entfernen tippst du auf den Haken und bestätigst.</p><div id="li"></div></div>`;
  const cnt=()=>{const r=all.filter(w=>'kr'.includes(stOf(w))).length,t=all.filter(ticked).length;const b=all.filter(w=>stOf(w)==='l').length;$('#kp').textContent=proz(r,all.length);$('#kb').innerHTML=`<i style="width:${r/all.length*100}%"></i><i style="width:${b/all.length*100}%"></i>`;$('#kc').textContent=`${r} von ${all.length} gelernt${t?`, davon ${t} abgehakt`:''}`};
  const go=()=>{ff={lv:$('#fv')?$('#fv').value:ff.lv,st:$('#fs').value};const l=all.filter(w=>fits(w,k==='eigen'?{lv:'',st:ff.st}:ff));$('#li').innerHTML=group(l,NIV,w=>w.lv,x=>x==='Eigene'?'Eigene Wörter':x)||'<p class="mut" style="padding:20px 0">Hier passt gerade kein Wort zu deiner Auswahl.</p>'};
  bindTicks(cnt);$$('.filters>*').forEach(e=>e.addEventListener('input',go));go();cnt();
}
let trail=[];
function word(id){const w=BY[id];if(!w)return;drawNav('lexikon');
  main.innerHTML=`<div class="wrap" style="max-width:900px"><div class="top"><button class="ic" id="bk" aria-label="Zurück">${ic('back')}</button><span class="mut">${esc(feld(w))}</span></div><div class="card" style="max-width:none">${web(w)}${ticked(w)?`<details class="cl tkd"><summary><i>${ic('ok')}</i>Abgehakt</summary><p class="mut">Du kennst dieses Wort schon, deshalb wird es nicht abgefragt.</p><button class="btn line sm" id="utk">Haken entfernen</button></details>`:cardOf(w)?`<p class="mut">${cardOf(w).st==='rev'?`Nächste Wiederholung: ${new Date(cardOf(w).due).toLocaleDateString('de-DE',{day:'numeric',month:'long'})}`:'Gerade in Arbeit'}</p>`:'<button class="btn line" id="learnit" style="justify-self:start">Jetzt lernen</button>'}${ticked(w)?'':'<label class="tk big1"><input type="checkbox" id="tk">Kenne ich schon</label>'}${penFor(w)}${w.own?`<div class="row"><button class="btn line" id="ed">Bearbeiten</button><button class="btn line" id="rm">Löschen</button></div>`:''}</div></div>`;
  scrollTo(0,0);lines();bindPen(main);play('w:'+w.id,true);
  $('#tk')?.addEventListener('change',()=>{tick(w.id,true);word(w.id)});$('#utk')?.addEventListener('click',()=>{tick(w.id,false);word(w.id)});
  $('#ed')?.addEventListener('click',()=>ownForm(w));
  $('#rm')?.addEventListener('click',e=>{if(!e.target.dataset.sure){e.target.dataset.sure=1;e.target.textContent='Wirklich löschen?';return}delete S.own[w.id];delete S.cards[w.id];delete S.kn[w.id];S.del[w.id]=Date.now();ownIn();save();toast('Das Wort ist gelöscht.');trail=[];location.hash='#lexikon'});
  $('#bk').onclick=()=>{trail.pop();const p=trail.pop();p?open(p):back()};
  $('#learnit')?.addEventListener('click',()=>{learnNow(w.id);open(w.id,true)});
}
const learnNow=id=>{if(S.kn[id]?.on)tick(id,false);S.cards[id]={...fresh(),due:Date.now()};today().n++;save();toast('Kommt gleich beim Lernen dran.')};

/* ---------- Eigene Wörter ---------- */
// Aus Texten übernommene Wörter, die inzwischen fest zum Wortschatz gehören, gehen samt Lernstand dorthin über.
function adopt(){let n=0;for(const [id,o] of Object.entries(S.own)){if(!o.au?.startsWith('g:'))continue;const w=W.find(w=>!w.own&&w.sv===o.sv&&w.pos===o.pos);if(!w)continue;
  if(S.cards[id]&&(!S.cards[w.id]||S.cards[w.id].last<S.cards[id].last))S.cards[w.id]=S.cards[id];if(S.kn[id]&&!S.kn[w.id])S.kn[w.id]=S.kn[id];delete S.own[id];delete S.cards[id];delete S.kn[id];S.del[id]=Date.now();n++}if(n)save()}
function ownIn(){adopt();W=W.filter(w=>!w.own);for(const k in BY)if(BY[k].own)delete BY[k];const l=Object.entries(S.own).map(([id,o])=>({f:'',ipa:'',im:'',ex:'',exde:'',syn:[],ant:[],rel:[],pos:'i',th:'Eigene Wörter',...o,id,lv:'Eigene',own:true}));for(const w of l)BY[w.id]=w;W.push(...l);makeOrder();initLang(l,l.map(w=>w.ex));T?.forms()}
function addOwn(o,id){if(!id){const b='eigen:'+norm(o.sv);id=b;for(let i=2;S.own[id]||S.del[id];i++)id=b+'-'+i}S.own[id]={...o,ts:Date.now()};ownIn();save();ses=null;return id}
async function shrink(file){const u=URL.createObjectURL(file);try{const i=new Image;i.src=u;await i.decode();const m=Math.min(1,320/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*m);c.height=Math.round(i.naturalHeight*m);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.78)}finally{URL.revokeObjectURL(u)}}
let draft=null;
function ownForm(o={}){draft=o;T.quiet();if(location.hash==='#eigen')own();else location.hash='#eigen'}
function own(){
  drawNav('lexikon');const o=draft||{},ed=o.own?o.id:null;let im=o.im||'';const art=o.f?.match(/^(en|ett) /)?.[1]||'en';
  const f=(id,l,v,h='',sv=true)=>`<label class="fl"><span>${l}</span><input class="inp" id="${id}" ${sv?'lang="sv" autocapitalize="off" autocorrect="off" spellcheck="false"':''} autocomplete="off" value="${esc(v||'')}">${h?`<small class="mut">${h}</small>`:''}</label>`;
  main.innerHTML=`<div class="wrap" style="max-width:760px"><div class="top"><button class="ic" id="bk" aria-label="Zurück">${ic('back')}</button><h2>${ed?'Wort bearbeiten':'Eigenes Wort'}</h2></div><form id="of" class="card">
  ${f('o-sv','Schwedisch',o.sv,'Ohne en, ett oder att')}<div class="keys">${['å','ä','ö','é'].map(k=>`<button type="button" data-k="${k}" data-for="o-sv">${k}</button>`).join('')}</div>${f('o-de','Deutsch',o.de,'',false)}
  <label class="fl"><span>Wortart</span><select class="inp" id="o-pos">${[['n:en','Substantiv mit en'],['n:ett','Substantiv mit ett'],['v','Verb'],['a','Adjektiv'],['adv','Adverb'],['prep','Präposition'],['i','Ausdruck oder etwas anderes']].map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>
  ${f('o-ex','Beispielsatz auf Schwedisch',o.ex,'Freiwillig, aber hilfreich: Damit kannst du auch Lückensätze und ganze Sätze üben.')}<div class="keys">${['å','ä','ö','é'].map(k=>`<button type="button" data-k="${k}" data-for="o-ex">${k}</button>`).join('')}</div>${f('o-exde','Beispielsatz auf Deutsch',o.exde,'',false)}
  <div class="fl"><span>Bild</span><div class="row"><span id="o-pv"></span><input class="inp" id="o-em" aria-label="Emoji" placeholder="Emoji" style="width:130px" autocomplete="off" value="${im.startsWith('data:')||/[#@]/.test(im)?'':esc(im)}"><label class="btn line">Foto wählen<input type="file" id="o-ph" accept="image/*" hidden></label></div><small class="mut">Ein Emoji von der Tastatur oder ein eigenes Foto. Fotos bleiben auf diesem Gerät und in deinen Sicherungen.</small></div>
  <details ${o.syn?.length||o.ant?.length||(o.f&&ed)?'open':''}><summary>Formen, Synonyme und Gegenteile</summary><div class="card" style="margin-top:14px">${f('o-f','Weitere Formen',(o.f||'').replace(/^(en|ett) [^,]*,? ?/,''),'Mit Komma getrennt, zum Beispiel: boken, böcker')}${f('o-syn','Synonyme',(o.syn||[]).map(x=>BY[x[0]]?.sv||x[0]).join(', '),'Mit Komma getrennt')}${f('o-ant','Gegenteile',(o.ant||[]).map(x=>BY[x[0]]?.sv||x[0]).join(', '),'Mit Komma getrennt')}</div></details>
  <div id="o-msg" role="status"></div><button class="btn">${ed?'Speichern':'Zur Sammlung hinzufügen'}</button></form></div>`;
  $('#o-pos').value=o.pos==='n'?'n:'+art:['v','a','adv','prep'].includes(o.pos)?o.pos:o.pos?'i':'n:en';bindKeys();
  const pv=()=>$('#o-pv').innerHTML=pic(im,'xl');pv();$('#o-em').oninput=e=>{im=e.target.value.trim();pv()};
  $('#o-ph').onchange=async e=>{const x=e.target.files[0];if(!x)return;try{im=await shrink(x);$('#o-em').value='';pv()}catch{toast('Dieses Bild konnte nicht gelesen werden.')}};
  $('#bk').onclick=()=>history.length>1?history.back():location.hash='#lexikon';
  let sure='';$('#of').onsubmit=e=>{e.preventDefault();const v=id=>$('#'+id).value.trim(),sv=v('o-sv').replace(/^(en|ett|att) (?=\S)/i,''),de=v('o-de'),msg=t=>{$('#o-msg').innerHTML=`<div class="ans bad">${t}</div>`;$('#o-msg').scrollIntoView({block:'nearest'})};
    if(!sv||!de)return msg('Bitte trag das schwedische Wort und die deutsche Bedeutung ein.');
    const dup=W.find(w=>w.id!==ed&&formsOf(w).some(f=>norm(f)===norm(sv)));if(dup&&sure!==sv){sure=sv;return msg(`„${esc(dup.sv)}“ (${esc(dup.de)}) ist <button type="button" class="lk" data-word="${esc(dup.id)}">schon in deiner Sammlung</button>. Meinst du ein anderes Wort, tippe noch einmal auf den Knopf.`)}
    const [pos,g]=v('o-pos').split(':'),rest=v('o-f').split(',').map(x=>x.trim()).filter(Boolean),ref=t=>t.split(',').map(x=>x.trim()).filter(Boolean).map(x=>[W.find(w=>w.sv===x&&w.id!==ed)?.id||x,'']);
    const keepA=ed&&o.sv===sv?{au:o.au,ipa:o.ipa}:{},keepS=ed&&o.ex===v('o-ex')?{as:o.as}:{};
    const id=addOwn({sv,de,pos,f:pos==='n'?[`${g} ${sv}`,...rest,...rest.length?[]:['']].join(', '):rest.join(', '),ex:v('o-ex'),exde:v('o-exde'),im,syn:ref(v('o-syn')),ant:ref(v('o-ant')),th:o.own?o.th:'Eigene Wörter',...keepA,...keepS},ed);
    draft=null;toast(ed?'Gespeichert.':`„${sv}“ ist in deiner Sammlung und kommt beim Lernen bald dran.`);trail=[];from='#lexikon';open(id)};
}

let from='#lexikon';
let fromY=0,toY=0; // zurück zur selben Stelle in der Liste
function back(){trail=[];toY=fromY;if(location.hash===from)route();else location.hash=from}
function open(id,same){if(!trail.length&&!same){fromY=location.hash==='#ord'?0:scrollY;from=location.hash==='#ord'?'#lexikon':location.hash||'#heute'}if(!same)trail.push(id);if(location.hash!=='#ord'){pend=id;location.hash='#ord'}else word(id)}
let pend=null;
document.addEventListener('click',e=>{const p=e.target.closest('[data-play]');if(p){play(p.dataset.play);return}const w=e.target.closest('[data-word]');if(w){e.preventDefault();open(w.dataset.word)}});

/* ---------- Mehr ---------- */
const MODELS=[['claude-opus-5-6','Claude Opus 5.6, gründlichste Korrektur','etwa 1 bis 2 Cent'],['claude-sonnet-5-6','Claude Sonnet 5.6, Mittelweg','etwa 0,5 bis 1 Cent'],['claude-haiku-5-5','Claude Haiku 5.5, sehr günstig','weit unter 0,1 Cent']];
const LAY=[['hell','Hell'],['dunkel','Dunkel'],['auto','Wie das Gerät']]; // LAYOUT steht in index.html
function more(){
  drawNav('mehr');const s=S.set,auf=s.auf||{},wk=[...Array(7)].map((_,i)=>{const t=Date.now()-(6-i)*DAY,d=S.days[dayKey(t)];return`<div><i class="${d?.full?'full':d&&(d.n||d.r||d.sent||d.talk)?'part':''}">${d?.full?'✓':''}</i>${new Date(t-4*36e5).toLocaleDateString('de-DE',{weekday:'short'})}</div>`}).join('');
  const home=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
  main.innerHTML=`<div class="wrap"><h1>Fortschritt und Einstellungen</h1>
  <section class="sec"><div class="week">${wk}</div><div class="nums"><div><b>${streak()}</b>Tage in Folge</div><div><b>${known().length}</b>Wörter gelernt</div><div><b>${waiting().length}</b>in Arbeit</div><div><b>${Object.values(S.days).reduce((a,d)=>a+(d.talk||0),0)}</b>Gespräche</div></div></section>
  ${home?'':`<section class="sec"><p class="note"><b>Auf den Home-Bildschirm legen:</b> ${HOME} Dann läuft die App im Vollbild und ohne Internet${IOS?`, und das ${GER} löscht deinen Fortschritt nicht nach einigen Tagen Pause. Beginne am besten erst dort mit dem Lernen, denn Safari und die App auf dem Home-Bildschirm speichern getrennt`:''}.</p></section>`}
  <details class="cl ab" data-ab="konto" ${auf.konto?'open':''}><summary><span>Konto</span><small>${kurzText()}</small></summary><div class="abi">${kontoHtml(esc)}</div></details>
  <details class="cl ab" data-ab="layout" ${auf.layout?'open':''}><summary><span>Darstellung</span><small id="lay-n">${LAY.find(l=>l[0]===LAYOUT.get())?.[1]||'Hell'}</small></summary><div class="abi"><div class="lay" role="group" aria-label="Darstellung">${LAY.map(([k,n])=>`<button data-lay="${k}" aria-pressed="${k===LAYOUT.get()}"><i aria-hidden="true"></i>${n}</button>`).join('')}</div><p class="mut">Gilt nur für dieses Gerät. „Wie das Gerät“ wechselt mit, wenn dein Handy oder iPad auf dunkel umschaltet.</p></div></details>
  <details class="cl ab" data-ab="lernen" ${auf.lernen?'open':''}><summary><span>Lernen</span><small>${s.perDay} neue Wörter am Tag</small></summary><div class="abi"><div class="set"><label><span class="t">Umfang pro Tag<small>Auf der Seite Heute kannst du jeden Tag wechseln</small></span><select id="s-kz"><option value="">Ganzer Tag</option><option value="1" ${s.kurz?'selected':''}>Kurzer Tag, etwa 10 Minuten</option></select></label><label><span class="t">Neue Wörter pro Tag</span><select id="s-n">${[4,6,8,10,15,20].map(n=>`<option ${n===s.perDay?'selected':''}>${n}</option>`).join('')}</select></label>
  <label><span class="t">Reihenfolge<small>Normalerweise erst A1, dann A2, dann B1</small></span><select id="s-l"><option value="auto">Von A1 aufwärts</option><option value="A2">Gleich mit A2 beginnen</option><option value="B1">Gleich mit B1 beginnen</option></select></label>
  <label><span class="t">Aussprache automatisch abspielen</span><input type="checkbox" id="s-a" ${s.autoplay?'checked':''}></label>
  <label><span class="t">Wichtel<small>Er feiert oder schüttelt den Kopf und liest in den Übungen die richtige Lösung vor</small></span><select id="s-t">${[['ton','Mit Jubelklang'],['leise','Ohne Jubelklang'],['aus','Aus']].map(([v,t])=>`<option value="${v}" ${s.tomte===v?'selected':''}>${t}</option>`).join('')}</select></label></div></div></details>
  <details class="cl ab" data-ab="test" ${auf.test?'open':''}><summary><span>Einstufungstest</span><small>${S.test.w&&S.test.g?'Erledigt':'Finde heraus, was du schon kannst'}</small></summary><div class="abi"><p class="mut">Finde schnell heraus, was du schon kannst, damit du es nicht noch einmal lernen musst.</p><div class="row"><a class="btn line" href="#test">Wörter testen</a>${S.test.g?`<span class="mut">Grammatik: erledigt am ${new Date(S.test.g).toLocaleDateString('de-DE',{day:'numeric',month:'long'})}</span>`:'<a class="btn line" href="#gtest">Grammatik testen</a>'}</div></div></details>
  <details class="cl ab" data-ab="ki" ${auf.ki?'open':''}><summary><span>Freies Gespräch mit KI</span><small>${s.ai&&s.key?'Eingeschaltet':'Aus'}</small></summary><div class="abi"><p class="mut">Freiwillig. Ohne KI funktioniert alles andere genauso. Mit einem eigenen API-Schlüssel aus der <a href="https://platform.claude.com/" target="_blank" rel="noopener" style="color:var(--lake)">Claude Console</a> antwortet Pelle frei und korrigiert jeden Satz. Abgerechnet wird über das Guthaben dort.</p>
  <div class="set"><label><span class="t">KI einschalten</span><input type="checkbox" id="s-ai" ${s.ai?'checked':''}></label><div class="f"><span class="t"><label for="s-key">API-Schlüssel</label><small>Bleibt nur auf diesem Gerät und geht nur an Anthropic. Er ist in keiner Sicherung enthalten.</small></span><input id="s-key" type="password" autocomplete="off" placeholder="sk-ant-…" value="${esc(s.key)}"></div>
  <label><span class="t">Modell<small id="cost"></small></span><select id="s-m">${MODELS.map(m=>`<option value="${m[0]}">${m[1]}</option>`).join('')}</select></label>
  <label><span class="t">Höchstens so viele KI-Nachrichten am Tag<small>Gilt für Gespräche und geschriebene Sätze zusammen. Heute benutzt: ${S.aiUse[dayKey()]||0}</small></span><select id="s-x">${[5,10,20,30,50].map(n=>`<option ${n===s.limit?'selected':''}>${n}</option>`).join('')}</select></label></div></div></details>
  <details class="cl ab" data-ab="azure" ${auf.azure?'open':''}><summary><span>Aussprache prüfen</span><small>${s.azKey?'Eingerichtet':'Nicht eingerichtet'}</small></summary><div class="abi"><p class="mut">Freiwillig. Mit einem Schlüssel von Microsoft Azure bewertet Pelle beim Sprechen jedes Wort mit 0 bis 100 Punkten. Die Satzmelodie und die schwedischen Worttöne prüft Azure nicht.</p>
  <div class="set"><div class="f"><span class="t"><label for="s-az">Azure-Speech-Schlüssel</label><small>Bleibt nur auf diesem Gerät und ist in keiner Sicherung enthalten. Deine Aufnahmen beim Sprechen gehen dann an Microsoft.</small></span><input id="s-az" type="password" autocomplete="off" value="${esc(s.azKey)}"></div>
  <label><span class="t">Region<small>Dieselbe wie bei deiner Speech-Ressource</small></span><select id="s-rg">${['westeurope','germanywestcentral','swedencentral','northeurope','francecentral','italynorth','norwayeast','switzerlandnorth','switzerlandwest','uksouth'].map(r=>`<option ${r===s.azRegion?'selected':''}>${r}</option>`).join('')}</select></label></div><div class="row" style="margin-top:12px"><button class="btn line" id="s-pb">Verbindung testen</button></div></div></details>
  <details class="cl ab" data-ab="ton" ${auf.ton?'open':''}><summary><span>Ton prüfen</span><small>Falls du nichts hörst</small></summary><div class="abi"><p class="mut">Wörter, Sätze, Grammatik und vorbereitete Gespräche sind Aufnahmen und brauchen keine Stimme auf dem Gerät. Nur freie Antworten der KI, ihre Verbesserungen, deutsche Erklärungen und deine eigenen Wörter spricht das Gerät selbst.</p><div class="row"><button class="btn line" id="t-1">Aufnahme anhören</button><button class="btn line" id="t-2">Gerätestimme anhören</button></div><p id="t-s" role="status" style="margin-top:12px"></p></div></details>
  <details class="cl ab" data-ab="sicher" ${auf.sicher?'open':''}><summary><span>Sicherung</span><small>${kontoOn()?'Im Konto':cloudOn()?'Automatisch':'Nur auf diesem Gerät'}</small></summary><div class="abi"><p class="mut">${kontoOn()?'Dein Fortschritt wird in deinem Konto gesichert. Eine zusätzliche Sicherung in „Dateien“ ist möglich, aber nicht nötig.':'Dein Fortschritt liegt nur auf diesem Gerät. Speichere ab und zu eine Sicherung in „Dateien“.'}</p><div class="row"><button class="btn" id="exp">Sicherung speichern</button><label class="btn line">Sicherung laden<input type="file" id="imp" accept=".json,application/json" hidden></label></div>
  <details class="cl" id="c-d" ${CL.on?'open':''}><summary>Automatisch in ein privates GitHub-Repository sichern (freiwillig)</summary><p class="mut">Dafür brauchst du ein eigenes <b>privates</b> Repository, nicht das der App, und einen Zugriffsschlüssel (Fine-grained token), der nur für dieses eine Repository gilt und bei „Contents“ lesen und schreiben darf. Der Schlüssel bleibt nur auf diesem Gerät.</p>
  <div class="set"><div class="f"><span class="t"><label for="c-r">Repository</label><small>Zum Beispiel name/mein-lernstand</small></span><input id="c-r" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(CL.repo||'')}"></div><div class="f"><span class="t"><label for="c-t">Zugriffsschlüssel</label></span><input id="c-t" type="password" autocomplete="off" placeholder="github_pat_…" value="${esc(CL.token||'')}"></div></div>
  <p class="mut" id="c-s" role="status">${cloudOn()?CL.last?'Zuletzt gesichert: '+new Date(CL.last).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'}):'Eingerichtet, aber noch nicht gesichert.':''}${CL.err?' '+esc(CL.err):''}</p><div class="row"><button class="btn line" id="c-go">${cloudOn()?'Jetzt sichern':'Einschalten'}</button>${CL.repo?'<button class="btn line" id="c-off">Ausschalten und Schlüssel löschen</button>':''}</div></details></div></details>
  <details class="cl ab" data-ab="app" ${auf.app?'open':''}><summary><span>Über die App</span><small>Version ${VERSION}</small></summary><div class="abi"><p><b>Version ${VERSION}</b></p><div class="row"><button class="btn line" id="vs">Nach neuer Version suchen</button></div><p class="mut">${W.length} Wörter, ${G.length} Grammatiklektionen, ${D.list.length} Gesprächsthemen, ${C.hoer.length} Hörstücke und ${C.les.length} Lesetexte. Die Niveaus A1 bis B1 richten sich nach dem Raster zur Selbstbeurteilung des Gemeinsamen Europäischen Referenzrahmens. Eine amtliche Wortliste gibt es dafür nicht. Die schwedischen Aufnahmen stammen von einer Computerstimme (Supertonic 3). In der Lautschrift steht ² für den zweiten Wortton (Akzent 2), ˈ für die betonte Silbe mit Akzent 1 und ː für einen langen Laut. Pelles Prüfung ohne KI findet typische Anfängerfehler, aber nicht jeden Fehler. Bilder: Fluent Emoji von Microsoft (MIT-Lizenz) und eigene Zeichnungen.</p></div></details></div>`;
  $$('[data-ab]').forEach(d=>d.addEventListener('toggle',()=>{(s.auf??={})[d.dataset.ab]=d.open;save()}));
  bindKonto({$,$$,toast,sync:kontoNow,raus:()=>location.reload(),zeichne:()=>{if(location.hash!=='#mehr')return;const y=scrollY;more();scrollTo(0,y)}});
  $$('[data-lay]').forEach(b=>b.onclick=()=>{LAYOUT.set(b.dataset.lay);$$('[data-lay]').forEach(c=>c.setAttribute('aria-pressed',c===b));$('#lay-n').textContent=b.textContent});
  $('#s-l').value=s.level;$('#s-m').value=s.model;const cost=()=>{$('#cost').textContent='Pro Nachricht grob geschätzt '+MODELS.find(m=>m[0]===$('#s-m').value)[2]};cost();
  const set=(id,k,f)=>$(id).addEventListener('change',e=>{s[k]=f(e.target);save();ses=null;if(k==='model')cost();if(k==='ai'&&s.ai&&!s.key)toast('Trag noch deinen API-Schlüssel ein.')});
  set('#s-n','perDay',e=>+e.value);set('#s-l','level',e=>e.value);set('#s-a','autoplay',e=>e.checked);set('#s-kz','kurz',e=>!!e.value);set('#s-t','tomte',e=>e.value);$('#s-t').addEventListener('change',()=>yay('m:Hej! Jag heter Tomte.','Hej! Jag heter Tomte.'));set('#s-ai','ai',e=>e.checked);set('#s-key','key',e=>e.value.trim());set('#s-m','model',e=>e.value);set('#s-x','limit',e=>+e.value);set('#s-az','azKey',e=>e.value.trim());set('#s-rg','azRegion',e=>e.value);
  $('#s-pb').onclick=async e=>{const b=e.currentTarget;if(!s.azKey)return toast('Trag zuerst den Schlüssel ein.');b.disabled=true;b.textContent='Wird getestet …';let ok=false;try{ok=await(await azLib()).probe(azKey())}catch{}b.disabled=false;b.textContent='Verbindung testen';toast(ok?'Die Verbindung zu Azure steht.':'Azure antwortet nicht. Prüf Internet, Schlüssel und Region.')};
  $('#vs').onclick=async()=>{const v=await newer();v===null?toast('Keine Verbindung. Versuch es später noch einmal.'):v?location.reload():toast(`Du hast die neueste Version (${VERSION}).`)};
  const ts=t=>{const o=$('#t-s');if(o)o.textContent=t};
  $('#t-1').onclick=async()=>{ts('Einen Moment …');await play('s:hej',true);await pause(400);ts(player.currentTime>0&&!player.error?'Die Aufnahme läuft. Falls du nichts hörst: Stell lauter und schau, ob das Gerät mit Kopfhörern oder einem Lautsprecher verbunden ist.':'Die Aufnahme startet nicht. Schließ die App ganz, öffne sie mit Internet neu und lass sie einige Minuten offen.')};
  $('#t-2').onclick=async()=>{ts('Die Gerätestimme spricht …');const ok=await speak('Hej! Jag heter Pelle och jag pratar svenska.'),l=svVoices(),n=l.length?`Für die App sichtbar: ${l.map(v=>v.name).join(', ')}.`:'Die App sieht keine schwedische Stimme. Safari zeigt nachgeladene Stimmen oft nicht an.';
    ts(ok?`Das Gerät hat gesprochen${svVoice&&!TON.ohne?` (${svVoice.name})`:''}. ${n} Falls du nichts gehört hast: Schalte im Kontrollzentrum den Stummmodus aus (Glocke) und stell lauter, während die Stimme spricht.`:`Das Gerät hat nicht gesprochen. ${n} ${laut()?'Schließ die App ganz und öffne sie neu. Hilft das nicht, starte das Gerät neu.':VOICEHELP}`)};
  $('#c-go').onclick=async()=>{const repo=$('#c-r').value.trim().replace(/^https:\/\/github\.com\//,'').replace(/(\.git)?\/?$/,''),token=$('#c-t').value.trim();if(!/^[\w.-]+\/[\w.-]+$/.test(repo)||!token)return toast('Trag Repository und Zugriffsschlüssel ein.');
    setCloud({repo,token,on:true,err:''});$('#c-go').disabled=true;$('#c-s').textContent='Wird gesichert …';const e=await cloudNow();if(e&&!CL.last)setCloud({on:false});if(location.hash==='#mehr'){more();$('#c-d').open=true}toast(e||'Der Lernstand ist gesichert.')};
  $('#c-off')?.addEventListener('click',()=>{forget();more();toast('Ausgeschaltet. Der Schlüssel ist von diesem Gerät gelöscht.')});
  $('#exp').onclick=async()=>{const o=structuredClone(S);o.set.key=o.set.azKey='';o.set.ai=false;const f=new File([JSON.stringify(o)],`schwedisch-sicherung-${dayKey()}.json`,{type:'application/json'});
    try{if(navigator.canShare?.({files:[f]})&&/iPad|iPhone|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)await navigator.share({files:[f]});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}}catch(e){if(e?.name!=='AbortError')toast('Die Sicherung konnte nicht gespeichert werden.')}};
  $('#imp').onchange=async e=>{try{const o=JSON.parse(await e.target.files[0].text());if(o?.v!==1||typeof o.cards!=='object')throw 0;
      const n=Object.keys(o.cards).length;if(Object.keys(S.cards).length>n&&!$('#imp').dataset.sure){$('#imp').dataset.sure=1;$('#imp').value='';toast('Die Sicherung ist kleiner als dein Stand. Wähle sie noch einmal, um ihn zu ersetzen.');return}
      const{key:k,ai:a,azKey:z,azRegion:g}=S.set;S=merge(o);Object.assign(S.set,{key:k,ai:a,azKey:z,azRegion:g});vergiss();ownIn();save();ses=null;toast(`Geladen: ${n} Wörter`);more()}catch{toast('Das ist keine Sicherung dieser App.')}};
}

/* ---------- Freiwillige Cloud-Sicherung ---------- */
let ct,busyC=null;
function cloudNow(){clearTimeout(ct);ct=0;if(!cloudOn())return Promise.resolve('');return busyC??=sync(()=>S,o=>{const{set,aiUse}=S;S=merge(o);S.set=set;S.aiUse=aiUse;localStorage.setItem(KEY,JSON.stringify(S));ownIn()}).then(()=>{setCloud({err:''});return''},e=>{const m=e?.message||'Die Sicherung ging nicht.';setCloud({err:m});return m}).finally(()=>busyC=null)}
function cloudSoon(){if(!ct&&!busyC&&cloudOn())ct=setTimeout(cloudNow,9e4)}
addEventListener('visibilitychange',()=>{if(document.hidden&&ct)cloudNow()});

/* ---------- Konto ---------- */
// Gesichert wird kurz nach einer Änderung, beim Verlassen und beim Öffnen. Liefert '' oder den Grund, warum es nicht ging.
let kt=0;
async function kontoNow(){
  clearTimeout(kt);kt=0;if(!kontoOn())return'';let anders=false;
  const m=await abgleich(()=>S,o=>{const{set,aiUse}=S,vor=JSON.stringify(S.cards);S=merge(o);S.set=set;S.aiUse=aiUse;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{toast('Der Speicher auf diesem Gerät ist voll.')}ownIn();anders=vor!==JSON.stringify(S.cards);if(anders&&!location.hash.startsWith('#lernen'))ses=null});
  if(anders&&(location.hash==='#heute'||!location.hash)){const y=scrollY;home();scrollTo(0,y)}
  if(!m&&offen(S))kontoSoon();return m}
function kontoSoon(){if(!kt&&kontoOn())kt=setTimeout(kontoNow,3e4)}
document.addEventListener('visibilitychange',()=>{if(document.hidden?kt:kontoOn()&&Date.now()-(KO.last||0)>12e4)kontoNow()});
addEventListener('online',()=>{if(KO.err)kontoNow()});

/* ---------- Neue Version ---------- */
// sw.js trägt die Kennung der veröffentlichten Fassung. null: nicht erreichbar.
async function newer(){try{const r=await fetch('sw.js?t='+Date.now(),{cache:'no-store'}),v=(await r.text()).match(/const VER='(\w+)'/)?.[1];return v?v!==BUILD:null}catch{return null}}
let seenAt=0;async function hint(){if(Date.now()-seenAt<6e5||!navigator.onLine)return;seenAt=Date.now();if(await newer()&&!$('#nv')){const b=document.createElement('button');b.id='nv';b.className='btn sun';b.textContent='Neue Version laden';b.onclick=()=>location.reload();document.body.append(b)}}
// Bleibt die App über Nacht offen, erscheint die neue Redewendung beim Zurückkommen, aber nicht mitten in einer Übung.
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&RW?.neu()&&(location.hash==='#heute'||!location.hash))home()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)hint();else if(talk?.voice&&V.st!=='think'){vStop();vDraw()}});

/* ---------- Anmeldung ---------- */
// Ohne Anmeldung beginnt die App nicht: Weder Wörter noch Aufnahmen werden geladen. Wer angemeldet ist, bleibt es auch ohne Internet.
function tor(){
  document.body.classList.add('tor');
  return new Promise(ok=>{const zeichne=()=>{main.innerHTML=`<div class="hero"><div class="in"><div class="txt"><h1>Schwedisch lernen</h1><p>Melde dich an, dann geht es dort weiter, wo du aufgehört hast.</p></div>${scene}</div></div><div class="wrap">${torHtml(esc)}</div>`;
    bindTor({$,$$,hat:()=>Object.keys(S.cards).length+Object.keys(S.own).length>0,leeren:()=>{S=merge({set:S.set,aiUse:S.aiUse});localStorage.setItem(KEY,JSON.stringify(S))},fertig:()=>{document.body.classList.remove('tor');history.replaceState(null,'','#heute');main.innerHTML='<p class="load">Einen Moment, dein Lernstand wird geholt …</p>';ok()}})};zeichne()})}

/* ---------- Start ---------- */
let C,G;
const R={rede:()=>RW.seite(),ueben:s=>UE.view(s),fehler:()=>FH.view(),grammatik:()=>GR.view(),heute:home,lernen:learn,skriv:write,prata:talkHome,lexikon:lex,mehr:more,test:()=>E.words(),gtest:()=>E.gram(),hoeren:()=>T.hoeren(),lesen:()=>T.lesen(),eigen:own,ord:()=>{const id=pend||trail.at(-1);pend=null;id?word(id):lex()}};
function route(){if(!kontoOn())return location.reload();const [h,sub]=(location.hash.slice(1)||'heute').split('/');if(h!=='ord')trail=[];if(h!=='grammatik')GR.home();++sayNo;stop();vStop();T.quiet();(R[h]||home)(sub);if(h!=='prata')scrollTo(0,h==='ord'?0:toY);if(h!=='ord')toY=0}
(async()=>{
  const frisch=!kontoOn();if(frisch)await tor();
  try{let im;[W,D,A,C,G,im,U]=await Promise.all(['words','dialogs','audio','content','grammatik','images','uebungen'].map(f=>fetch(f+'.json').then(r=>{if(!r.ok)throw 0;return r.json()})));setImages(im);
    // Kommt eine neue Fassung nur halb an, holt ein neuer Versuch den Rest.
    if(!W[0].im||typeof A._!=='object')throw 0}
  catch{main.innerHTML='<div class="wrap"><h1>Das hat nicht geklappt</h1><p>Die Wörter konnten nicht geladen werden. Prüf, ob alle Dateien hochgeladen sind, und lade die Seite neu.</p></div>';return}
  for(const w of W)BY[w.id]=w;VER=A._;delete A._;for(const k in A)if(k.startsWith('d:'))LINE[k.slice(2)]=1;
  initLang(W,[...W.map(w=>w.ex),...Object.keys(LINE),...D.list.flatMap(d=>[...d.turns.map(t=>t.m),...(d.p||[]).map(p=>p[0])]),...[...U.t,{s:U.s}].flatMap(t=>t.s.map(v=>v[1].replace(/[[\]|]+/g,' '))),...G.flatMap(g=>[...g.ex,...g.o].map(e=>e[0]).concat(g.f[2],[...g.w,...g.c].map(e=>e[1].replace(/[[\]|]+/g,' ')),g.u.map(e=>e[2].replace(/[[\]|]+/g,' '))).concat(g.g.map(e=>e[0]+e[1]+e[2])))]);
  T=texte({$,$$,esc,ic,pic,main,norm,formsOf,A,C,clip,play,stop,toast,drawNav,today,save,learnNow,addOwn,ownForm,full,okLv,learned,LV,field,bindKeys,playBtn,yay,nix,W:()=>W,S:()=>S});
  for(const g of [...G,U])Object.assign(HT,g.h);
  GR=grammatik({$,$$,esc,ic,pic,main,norm,formsOf,G,A,BY,play,drawNav,today,save,learned,LV,field,bindKeys,playBtn,check,notes,same,tap:T.tap,mix:T.mix,quiet:T.quiet,judge,fort,yay,nix,err:e=>FH.add(e),pron:pronTask,lvl:cur,hints:p=>(HT[p]||[]).map(h=>h[0]==='='?{id:h,sv:h.slice(1).split('|')[0],de:h.split('|')[1]}:BY[h]).filter(Boolean),can:k=>!!k&&!!(A[k]||laut()||k.startsWith('m:')&&aufn(k.slice(2))),ERSATZ,W:()=>W,S:()=>S});
  FH=fehler({kurz,left:()=>Math.max(1,sentGoal()-sentN()),count:()=>{today().f=(today().f||0)+1;markDay()},$,$$,esc,ic,main,norm,drawNav,save,toast,playBtn,tap:T.tap,GR,dayStart,DAY,azOn,halt:()=>{vStop();stop()},S:()=>S});
  RW=rede({$,$$,esc,ic,main,save,drawNav,toast,playBtn,stop,dayKey,scene,L:U.r,vor:()=>pack(12).catch(()=>{}),S:()=>S});
  const SP=spiel({$,$$,esc,ic,pic,main,norm,save,BY,U,play,playBtn,yay,nix,learned,senses,full,mix:T.mix,halt:()=>stop(),S:()=>S});
  const NZ=netz({$,$$,esc,ic,main,norm,save,LV,BY,U,play,playBtn,yay,nix,learned,senses,full,mix:T.mix,vor:()=>pack(10).catch(()=>{}),W:()=>W,S:()=>S});
  UE=uebungen({saetze:vorrat,gezeigt,judge,check,notes,reihe:l=>setTimeout(()=>reihe(l,true),700),can:k=>!!k&&!!(A[k]||laut()||k.startsWith('m:')&&aufn(k.slice(2))),SP,NZ,$,$$,esc,ic,pic,main,norm,drawNav,save,LV,GR,FH,BY,U,play,playBtn,yay,nix,learned,field,bindKeys,senses,ERSATZ,tap:T.tap,mix:T.mix,ki:()=>aiOn()&&aiLeft()>0,W:()=>W,S:()=>S});
  E=einstufung({$,$$,esc,ic,pic,main,norm,dist,G,GR,play,playBtn,drawNav,today,save,toast,LV,FELDER,isNew,full,senses,W:()=>W,S:()=>S,reset:()=>{ses=null}});
  ownIn();addEventListener('hashchange',route);
  // Nach dem Anmelden erst den Lernstand holen, damit die Startseite gleich stimmt.
  if(frisch){const m=await kontoNow();if(m)toast(m)}else kontoNow().then(()=>{if(!kontoOn())location.reload()});
  route();RW.zeig();if(cloudOn())cloudNow().then(()=>{if(location.hash.slice(1)==='heute'||!location.hash)home()});
  navigator.storage?.persist?.().catch(()=>{});
  // Der Service Worker legt alle Aufnahmen für unterwegs ab. In den Speicher kommen vorab nur Wörter und Beispielsätze.
  for(const n of[1,2,9])await pack(n).catch(()=>{});
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});hint();
})();

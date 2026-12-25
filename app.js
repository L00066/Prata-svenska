import {initLang,check,uses,hasVerb,match,norm,formsOf,dist} from './lang.js';
import {rate,preview,fresh,dayKey,dayStart,DAY} from './srs.js';

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const main=$('#main'),nav=$('#nav');
const KEY='svenska-v1';
const DEF={v:1,cards:{},days:{},seen:{},set:{perDay:8,level:'auto',autoplay:true,ai:false,key:'',model:'claude-opus-5-6',limit:20},aiUse:{}};
let S=load(),W=[],BY={},D,A,LINE={};

function merge(o){return{...structuredClone(DEF),...o,set:{...DEF.set,...(o.set||{})}}}
function load(){try{return merge(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{return structuredClone(DEF)}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{toast('Der Fortschritt konnte nicht gespeichert werden.')}}
const today=()=>S.days[dayKey()]??={n:0,r:0,sent:0,talk:0};
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3200)}

/* ---------- Ton ---------- */
const player=new Audio(),packs={};let url,VER='';
const pack=n=>packs[n]??=fetch(`audio-${n}.bin?v=${VER}`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(e=>{delete packs[n];throw e});
let playNo=0;
async function play(k,quiet){
  const a=A[k];if(!a)return;const no=++playNo;
  try{const b=await pack(a[0]);if(no!==playNo)return;if(url)URL.revokeObjectURL(url);
    url=URL.createObjectURL(new Blob([b.slice(a[1],a[1]+a[2])],{type:'audio/mpeg'}));player.src=url;await player.play();
  }catch(e){if(!quiet&&e?.name!=='AbortError')toast('Die Aufnahme konnte nicht abgespielt werden.')}
}
let svVoice=null;const findVoice=()=>{svVoice=window.speechSynthesis?.getVoices().find(v=>/^sv/i.test(v.lang))||null};
findVoice();window.speechSynthesis?.addEventListener?.('voiceschanged',findVoice);
function speak(t){if(!svVoice)return false;const u=new SpeechSynthesisUtterance(t);u.voice=svVoice;u.lang='sv-SE';u.rate=.9;speechSynthesis.cancel();speechSynthesis.speak(u);return true}

/* ---------- Bilder ---------- */
const I={
 home:'<path d="M4 11.5 12 5l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',book:'<path d="M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.500 2-1.500 5-1.900 8-1.500V5c-3-.4-6 0-8 1.500zM12 6.500V19"/>',
 talk:'<path d="M4 5h16v11H11l-4 4v-4H4z"/><path d="M8.500 9h7M8.500 12h4"/>',more:'<path d="M5 19V11M12 19V5M19 19v-6"/>',
 play:'<path d="M5 9.500v5h3.500L13 18.500v-13L8.500 9.500z"/><path d="M16 9a4.200 4.200 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',ok:'<path d="m5 12.500 4.500 4.500L19 7.500"/>',pen:'<path d="M5 19l1-4L16 5l3 3L9 18z"/>',card:'<rect x="4" y="7" width="12" height="13" rx="2"/><path d="M8 4h10a2 2 0 0 1 2 2v11"/>',back:'<path d="M15 5l-7 7 7 7"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const playBtn=(k,c='')=>A[k]?`<button class="ic play ${c}" data-play="${esc(k)}" aria-label="Anhören">${ic('play')}</button>`:'';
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
const LV=['A1','A2'];
const cardOf=w=>S.cards[w.id];
const learned=()=>W.filter(w=>cardOf(w));
const known=()=>W.filter(w=>cardOf(w)?.st==='rev');
const due=(t=Date.now())=>W.filter(w=>{const c=cardOf(w);return c&&c.due<=(c.st==='rev'?dayStart(t)+DAY-1:t)});
const waiting=()=>W.filter(w=>cardOf(w)?.st==='learn');
function nextNew(n){
  if(n<=0)return[];const f=ORDER.filter(w=>!cardOf(w));
  if(S.set.level==='A2')f.sort((a,b)=>(a.lv==='A2'?0:1)-(b.lv==='A2'?0:1));
  return f.slice(0,n);
}
const leftNew=()=>Math.max(0,Math.min(S.set.perDay-today().n,W.filter(w=>!cardOf(w)).length));
const cur=()=>{const n=nextNew(1)[0];return n?n.lv:LV.at(-1)};
const cardsDone=()=>!due().length&&!waiting().length&&!leftNew();
const sentGoal=()=>Math.min(3,learned().length);
const status=()=>{const t=today();return{cards:cardsDone(),sent:t.sent>=sentGoal()&&sentGoal()>0,talk:t.talk>0}};
function markDay(){const s=status(),t=today();if(s.cards&&s.sent&&s.talk)t.full=1;save()}
function streak(){let n=0,t=Date.now();if(!S.days[dayKey(t)]?.full)t-=DAY;while(S.days[dayKey(t)]?.full){n++;t-=DAY}return n}

// Neue Wörter kommen gemischt aus allen Themen, Begrüßungen und Grundwörter früher. Das Niveau geht immer vor.
let ORDER=[];const EARLY={'Begrüßen und Höflichkeit':.3,'Personen und Familie':.6,'Wichtigste Verben':.6,'Fragen und kleine Wörter':.8};
function makeOrder(){const g={};for(const w of W)(g[w.lv+w.th]??=[]).push(w);const k=new Map;for(const l of Object.values(g))l.forEach((w,i)=>k.set(w,LV.indexOf(w.lv)*10+(i+.5)/l.length*(EARLY[w.th]||1)));ORDER=[...W].sort((a,b)=>k.get(a)-k.get(b))}

/* ---------- Heute ---------- */
const TABS=[['heute','Heute','home'],['lexikon','Wörter','book'],['prata','Gespräch','talk'],['mehr','Mehr','more']];
function drawNav(a){nav.innerHTML=TABS.map(([h,t,i])=>`<a href="#${h}" ${h===a?'aria-current="page"':''}>${ic(i)}${t}</a>`).join('')}
function home(){
  drawNav('heute');const t=today(),s=status(),d=due().length+waiting().filter(w=>cardOf(w).due>Date.now()).length,n=leftNew(),st=streak(),all=s.cards&&s.sent&&s.talk;
  const first=!learned().length;
  const line=all?'Alles geschafft. Bis morgen!':first?'Fang mit den ersten Wörtern an. Danach schreibst du Sätze und sprichst mit Pelle.':s.cards&&s.sent?'Pelle wartet auf dich. Ohne Gespräch zählt der Tag noch nicht.':'Drei Schritte, dann ist der Tag geschafft.';
  const go=!s.cards?['#lernen',first?'Los geht’s':'Weiterlernen']:!s.sent?['#skriv','Sätze schreiben']:!s.talk?['#prata','Mit Pelle reden']:['#lexikon','Wörter ansehen'];
  const step=(done,i,h,p,a,b)=>`<li class="${done?'done':''}"><span class="dot">${ic(done?'ok':i)}</span><div><h3>${h}</h3><p>${p}</p></div><a class="btn line" href="${a}">${b}</a></li>`;
  main.innerHTML=`<div class="hero"><div class="in"><div class="txt"><h1>${all?'Bra jobbat!':new Date().getHours()<11?'God morgon!':new Date().getHours()<18?'Hej!':'God kväll!'}</h1><p>${line}</p>${st?`<span class="streak">${st} ${st===1?'Tag':'Tage'} in Folge</span>`:''}<a class="btn sun" href="${go[0]}">${go[1]}</a></div>${scene}</div></div>
  <div class="wrap"><ul class="steps">
  ${step(s.cards,'card','Wörter lernen und wiederholen',s.cards?`Heute ${t.n} neu, ${t.r} Antworten`:[d?`${d} zu wiederholen`:'',n?`${n} neue Wörter`:''].filter(Boolean).join(', '),'#lernen',s.cards?'Mehr üben':'Lernen')}
  ${step(s.sent,'pen','Ganze Sätze schreiben',first?'Kommt nach den ersten Wörtern':`${Math.min(t.sent,sentGoal())} von ${sentGoal()} Sätzen`,'#skriv','Schreiben')}
  ${step(s.talk,'talk','Gespräch mit Pelle',t.talk?`${t.talk} heute geführt`:'Jeden Tag ein Gespräch','#prata','Reden')}
  </ul><section class="sec"><h2>Dein Wortschatz</h2>${LV.map(l=>{const a=W.filter(w=>w.lv===l),r=a.filter(w=>cardOf(w)?.st==='rev').length,le=a.filter(w=>cardOf(w)?.st==='learn').length;
   return`<div class="lv"><div class="row" style="justify-content:space-between"><b>${l}</b><span class="mut">${r+le} von ${a.length} Wörtern begonnen</span></div><div class="bar"><i style="width:${r/a.length*100}%"></i><i style="width:${le/a.length*100}%"></i></div></div>`}).join('')}
   <p class="mut">Zuerst kommen alle Wörter aus A1, danach A2.</p></section></div>`;
}

/* ---------- Wortnetz ---------- */
const full=w=>w.pos==='n'&&/^(en|ett) /.test(w.f)?w.f.split(',')[0]:w.pos==='v'&&!/^(måste)/.test(w.sv)?'att '+w.sv:w.sv;
const POS={n:'Substantiv',v:'Verb',a:'Adjektiv',adv:'Adverb',p:'Pronomen',prep:'Präposition',k:'Bindewort',i:'Ausdruck',num:'Zahl',q:'Fragewort'};
const shortDe=s=>s.split(/[,;]/)[0];
const node=([a,g],c)=>BY[a]?`<button class="node ${c}" data-word="${esc(a)}">${esc(a)}<small>${esc(shortDe(BY[a].de))}</small></button>`:`<span class="node ${c}">${esc(a)}<small>${esc(g)}</small></span>`;
function markWord(w,s){const f=formsOf(w).sort((a,b)=>b.length-a.length);for(const x of f){const m=s.match(new RegExp('(?<![\\p{L}])'+x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}])','iu'));if(m)return esc(s.slice(0,m.index))+'<mark>'+esc(m[0])+'</mark>'+esc(s.slice(m.index+m[0].length))}return esc(s)}
const web=w=>`<div class="web"><svg aria-hidden="true"></svg>
<div class="syn"><span class="cap">Synonyme</span>${w.syn.map(x=>node(x,'syn')).join('')||'<span class="none">kein gebräuchliches</span>'}</div>
<div class="mid"><span class="big">${esc(full(w))}</span><span class="ipa">[${esc(w.ipa)}]</span><b>${esc(w.de)}</b>${playBtn('w:'+w.id)}</div>
<div class="ant"><span class="cap">Antonyme</span>${w.ant.map(x=>node(x,'ant')).join('')||'<span class="none">kein direktes</span>'}</div>
${w.rel.length?`<div class="rel"><span class="cap">Gehört dazu</span>${w.rel.slice(0,7).map(x=>node(x,'rel')).join('')}</div>`:''}</div>
<div class="ex">${playBtn('s:'+w.id)}<div><p lang="sv">${markWord(w,w.ex)}</p><p class="mut">${esc(w.exde)}</p></div></div>
<p class="mut">${POS[w.pos]}, Niveau ${w.lv}${w.f?`. Formen: <span lang="sv">${esc(w.f)}</span>`:''}</p>`;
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
  const now=Date.now(),d=due(now).sort((a,b)=>cardOf(a).due-cardOf(b).due),l=d.filter(w=>cardOf(w).st==='learn'),r=d.filter(w=>cardOf(w).st==='rev');
  if(l.length)return[l[0],'rep'];
  while(ses.news.length&&S.cards[ses.news[0]])ses.news.shift();
  if(r.length&&(!ses.news.length||ses.done%3!==2))return[r[0],'rep'];
  if(ses.news.length&&waiting().length<6)return[BY[ses.news[0]],'new'];
  const w=waiting().sort((a,b)=>cardOf(a).due-cardOf(b).due);if(w.length)return[w[0],'rep'];
  if(ses.news.length)return[BY[ses.news[0]],'new'];
  return null;
}
function head(){const left=due().length+ses.news.length+waiting().filter(w=>cardOf(w).due>Date.now()).length;return`<div class="top"><a class="ic" href="#heute" aria-label="Beenden">${ic('x')}</a><div class="bar"><i style="width:${ses.done/(ses.done+left||1)*100}%"></i></div><span class="mut">${left} übrig</span></div>`}
function step(){
  const p=pick();markDay();
  if(!p){main.innerHTML=`<div class="wrap">${head()}<div class="card"><div class="q"><h1>Klart!</h1><p>Für heute sind alle Wörter dran gewesen.</p></div><div class="row" style="justify-content:center"><a class="btn" href="${status().sent?'#prata':'#skriv'}">${status().sent?'Mit Pelle reden':'Sätze schreiben'}</a>${W.some(w=>!cardOf(w))?'<button class="btn line" id="more">5 weitere Wörter</button>':''}</div></div></div>`;
    $('#more')?.addEventListener('click',()=>{ses.news=nextNew(5).map(w=>w.id);step()});return}
  const [w,m]=p;m==='new'?showNew(w):showRep(w);main.scrollIntoView();scrollTo(0,0);
}
function showNew(w){
  main.innerHTML=`<div class="wrap">${head()}<div class="card" style="max-width:860px"><p class="tag" style="text-align:center">Neues Wort aus „${esc(w.th)}“</p>${web(w)}<div class="row" style="justify-content:center"><button class="btn" id="ok">Merken</button><button class="btn line" id="kn">Kenne ich schon</button></div></div></div>`;
  lines();if(S.set.autoplay)play('w:'+w.id,true);
  const add=c=>{S.cards[w.id]=c;today().n++;ses.news=ses.news.filter(x=>x!==w.id);ses.done++;save();step()};
  $('#ok').onclick=()=>add({...fresh(),due:Date.now()+6e4});
  $('#kn').onclick=()=>add({...fresh(),st:'rev',iv:14,due:dayStart()+14*DAY,reps:1});
}
const clozeOf=w=>{const f=formsOf(w).sort((a,b)=>b.length-a.length);for(const x of f){const m=w.ex.match(new RegExp('(?<![\\p{L}])'+x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}])','iu'));if(m)return{a:m[0],pre:w.ex.slice(0,m.index),post:w.ex.slice(m.index+m[0].length)}}return null};
function showRep(w){
  const c=cardOf(w),cl=clozeOf(w);let mode=c.reps<2?'see':['type','cloze','see','hear'][c.reps%4];
  if(mode==='cloze'&&!cl)mode='type';if(mode==='hear'&&!A['w:'+w.id])mode='see';
  const typed=mode==='type'||mode==='cloze',want=mode==='cloze'?cl.a:w.sv;
  const Q={see:()=>`<span class="tag">Was heißt das auf Deutsch?</span><span class="big" lang="sv">${esc(full(w))}</span><span class="ipa">[${esc(w.ipa)}]</span>${playBtn('w:'+w.id)}`,
    hear:()=>`<span class="tag">Hör zu. Was bedeutet das Wort?</span>${playBtn('w:'+w.id)}`,
    type:()=>`<span class="tag">Schreib es auf Schwedisch${w.pos==='n'?', ohne en oder ett':w.pos==='v'?', in der Grundform':''}</span><span class="big">${esc(w.de)}</span>`,
    cloze:()=>`<span class="tag">Welches Wort fehlt?</span><span style="font-size:26px;font-weight:600" lang="sv">${esc(cl.pre)}<span aria-label="Lücke">_____</span>${esc(cl.post)}</span><span class="mut">${esc(w.exde)}</span>`}[mode]();
  main.innerHTML=`<div class="wrap">${head()}<div class="card"><div class="q">${Q}</div>${typed?`<form id="f" class="card" style="margin:0;gap:12px">${field('a','Deine Antwort')}<button class="btn">Prüfen</button></form>`:'<button class="btn" id="show">Antwort zeigen</button>'}</div></div>`;
  if(!typed&&S.set.autoplay)play('w:'+w.id,true);
  const reveal=(ans)=>{
    let hint=2,box='';
    if(typed){
      const g=norm(ans).replace(/^(en|ett|att) /,''),t=norm(want),alt=mode==='type'?w.syn.map(x=>norm(x[0])):[],d=dist(g,t),ok=g===t;
      const syn=!ok&&alt.includes(g);hint=ok?2:syn?2:d===1&&t.length>3?1:0;
      box=`<div class="ans ${ok||syn?'':'bad'}" role="status">${ok?'<b>Richtig!</b>':syn?`<b>Auch richtig.</b> Gesucht war „${esc(want)}“.`:`${d===1&&t.length>3?'Fast! ':''}Richtig ist <b>${diff(t,g,want)}</b>.${g?` Du hast „${esc(ans.trim())}“ geschrieben.`:''}`}</div>`}
    main.innerHTML=`<div class="wrap">${head()}<div class="card" style="max-width:860px">${box}${web(w)}<div><p class="tag" style="text-align:center;margin-bottom:8px">Wie gut wusstest du es?</p><div class="rates">${['Nochmal','Schwer','Gut','Leicht'].map((x,q)=>`<button data-q="${q}" class="${typed&&q===hint?'hint':''}">${x}<small>${preview(c,q)}</small></button>`).join('')}</div></div></div></div>`;
    lines();if(typed||mode==='hear')play((typed&&mode==='cloze'?'s:':'w:')+w.id,true);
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
function write(){
  drawNav('heute');const l=learned();
  if(!l.length){main.innerHTML=`<div class="wrap"><div class="card"><div class="q"><h1>Erst ein paar Wörter</h1><p>Die Sätze bestehen aus Wörtern, die du schon gelernt hast.</p><a class="btn" href="#lernen">Wörter lernen</a></div></div></div>`;return}
  if(!wr||wr.day!==dayKey())wr={day:dayKey(),last:[]};
  const pool=l.filter(w=>!wr.last.includes(w.id)&&w.ex.split(' ').length>2),w=(pool.length?pool:l).sort((a,b)=>(S.seen[a.id]||0)-(S.seen[b.id]||0)||Math.random()-.5)[0];
  wr.last=[...wr.last,w.id].slice(-10);const t=today(),g=sentGoal();
  main.innerHTML=`<div class="wrap"><div class="top"><a class="ic" href="#heute" aria-label="Beenden">${ic('x')}</a><div class="bar"><i style="width:${Math.min(1,t.sent/g)*100}%"></i></div><span class="mut">${t.sent} von ${g}</span></div>
  <div class="card"><div class="q"><span class="tag">Schreib den Satz auf Schwedisch</span><span style="font-size:28px;font-weight:700;line-height:1.25">${esc(w.exde)}</span><span class="mut">Benutze <b lang="sv">${esc(w.sv)}</b> (${esc(shortDe(w.de))})</span></div><form id="f" class="card" style="margin:0;gap:12px">${field('a','Dein Satz')}<button class="btn">Prüfen</button></form><div id="res" class="card" style="margin:0"></div></div></div>`;
  bindKeys();$('#a').focus({preventScroll:true});
  $('#f').onsubmit=e=>{e.preventDefault();const v=$('#a').value.trim();if(!v)return;
    const same=x=>norm(x).replace(/\bidag\b/g,'i dag').replace(/\bimorgon\b/g,'i morgon').replace(/\bigår\b/g,'i går').replace(/\bikväll\b/g,'i kväll'),ok=same(v)===same(w.ex);
    const T=same(w.ex).split(' '),G=same(v).split(' '),n=ok?[]:check(v),miss=T.filter(x=>!G.includes(x)).length;
    const near=!ok&&!n.length&&uses(w,v)&&miss<=1;
    $('#res').innerHTML=`<div class="ans ${ok?'':'bad'}" role="status">${ok?'<b>Precis! Genau so.</b>':near?'<b>Das klingt gut.</b> Der Mustersatz lautet etwas anders.':'<b>Vergleiche mit dem Mustersatz.</b>'}${n.length?`<div style="margin-top:8px;display:grid;gap:4px">${notes(n)}</div>`:''}</div>
    <div class="ex">${playBtn('s:'+w.id)}<div><p lang="sv">${w.ex.split(' ').map(x=>G.includes(norm(x))?esc(x):`<mark>${esc(x)}</mark>`).join(' ')}</p><p class="mut">${ok?'':'Rot: fehlt bei dir oder ist anders geschrieben.'}</p></div></div>
    <div class="row">${ok||near?'':'<button class="btn line" id="re">Noch einmal</button>'}<button class="btn" id="nx">Weiter</button></div>`;
    play('s:'+w.id,true);$('#f .btn').disabled=true;$('#a').blur();
    if($('#re'))$('#re').onclick=()=>{$('#res').innerHTML='';$('#f .btn').disabled=false;$('#a').value='';$('#a').focus()};
    $('#nx').onclick=()=>{S.seen[w.id]=(S.seen[w.id]||0)+1;today().sent++;markDay();if(today().sent===sentGoal()){toast('Sätze geschafft!');location.hash=status().talk?'#heute':'#prata'}else write()};
    $('#nx').focus({preventScroll:true});$('#res').scrollIntoView({block:'nearest'})};
}

/* ---------- Gespräch ---------- */
let talk=null;
const aiOn=()=>S.set.ai&&S.set.key;
const aiLeft=()=>Math.max(0,S.set.limit-(S.aiUse[dayKey()]||0));
function dayTopic(){const l=D.list.filter(d=>d.lv==='A1'||cur()==='A2'||S.set.level==='A2');const n=Object.values(S.days).filter(d=>d.talk).length-(today().talk?1:0);return l[n%l.length]}
function talkHome(){
  drawNav('prata');if(talk&&!talk.over)return drawTalk();const t=dayTopic();
  main.innerHTML=`<div class="hero"><div class="in"><div class="txt"><h1>Prata med Pelle</h1><p>${today().talk?'Das heutige Gespräch ist geschafft. Du kannst gern weiterreden.':`Thema heute: ${esc(t.t)}. ${esc(t.d)}`}</p><button class="btn sun" data-topic="${t.id}">Gespräch beginnen</button></div><svg viewBox="-60 -8 240 164" aria-hidden="true">${pelle(1)}</svg></div></div>
  <div class="wrap">${aiOn()?`<p class="note" style="margin-bottom:22px">${aiLeft()?`Pelle antwortet mit KI. Heute noch ${aiLeft()} von ${S.set.limit} Nachrichten, danach geht es mit den vorbereiteten Gesprächen weiter.`:'Das KI-Limit für heute ist erreicht. Die vorbereiteten Gespräche gehen weiter.'}</p>`:''}<h2 style="margin-bottom:14px">Anderes Thema</h2><div class="topics">${D.list.map(d=>`<button data-topic="${d.id}"><b>${esc(d.t)}</b><span class="mut">${esc(d.d)} ${d.lv}</span></button>`).join('')}</div></div>`;
  $$('[data-topic]').forEach(b=>b.onclick=()=>startTalk(b.dataset.topic));
}
function targets(){const l=learned();const s=[...l].sort((a,b)=>(cardOf(b).last||0)-(cardOf(a).last||0)).filter(w=>!['i','k'].includes(w.pos)).slice(0,14);return s.sort(()=>Math.random()-.5).slice(0,3)}
function startTalk(id){
  const d=D.list.find(x=>x.id===id),tg=targets();
  talk={d,i:0,tries:0,log:[],words:tg.map(w=>w.id),used:[],extra:tg.filter(w=>w.pos!=='p').slice(0,2).map(w=>w.id),phase:'topic',ai:!!(aiOn()&&aiLeft()),n:0,hist:[],over:false};
  bot(d.turns[0].r);if(talk.ai)talk.hist.push({role:'user',text:'Hej!'},{role:'assistant',text:d.turns[0].r[0]});
  drawTalk();
}
function bot([sv,de],o={}){talk.log.push({w:'bot',sv,de,...o})}
function sayLine(m){if(m.word)return play('w:'+m.word,true);if(LINE[m.sv]!==undefined)return play('d:'+m.sv,true);if(m.w==='bot')speak(m.sv)}
function modelNow(){if(talk.phase==='topic')return talk.d.turns[talk.i]?.m;const w=BY[talk.extra[talk.i]];return w?.ex}
function drawTalk(auto=true){
  const T=talk;
  main.innerHTML=`<div class="wrap" style="padding-bottom:0;max-width:820px"><div class="top"><button class="ic" id="quit" aria-label="Gespräch beenden">${ic('x')}</button><h2>${esc(T.d.t)}</h2>${T.ai?'<span class="chip">KI</span>':''}</div>
  <div class="chat" aria-live="polite">${T.log.map((m,i)=>m.w==='me'?`<div class="msg me"><div class="bub" lang="sv">${esc(m.sv)}</div></div>`:m.w==='fix'?`<div class="fix ${m.good?'good':''}">${m.html}</div>`:`<div class="msg">${face}<div class="bub"><span lang="sv">${esc(m.sv)}</span>${m.show?`<span class="de">${esc(m.de)}</span>`:`<br><button class="tr" data-tr="${i}">Übersetzen</button>`}</div>${m.word||LINE[m.sv]!==undefined||svVoice?`<button class="ic sm" data-say="${i}" aria-label="Anhören">${ic('play')}</button>`:''}</div>`).join('')}</div>
  ${T.over?`<div class="row" style="padding:22px 0 40px;justify-content:center"><a class="btn" href="#heute" id="fin">Fertig</a><button class="btn line" id="again">Noch ein Gespräch</button></div>`:
  `<div class="say">${T.words.length?`<div class="chips"><span class="mut">Bau diese Wörter ein:</span>${T.words.map(w=>`<span class="chip ${T.used.includes(w)?'on':''}" lang="sv">${esc(w)}</span>`).join('')}</div>`:''}
  <form id="f"><input class="inp" id="a" lang="sv" aria-label="Deine Antwort auf Schwedisch" placeholder="Antworte auf Schwedisch" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="btn" ${T.busy?'disabled':''}>${T.busy?'Pelle denkt …':'Senden'}</button></form>
  <div class="row" style="justify-content:space-between"><div class="keys">${['å','ä','ö'].map(k=>`<button type="button" data-k="${k}" data-for="a">${k}</button>`).join('')}</div>${modelNow()&&!T.ai?'<button class="tr" id="help" style="color:var(--lake);font-weight:600;min-height:44px">Beispielantwort zeigen</button>':T.ai&&T.n>=4?'<button class="btn line" id="end">Gespräch abschließen</button>':''}</div></div>`}</div>`;
  $$('[data-tr]').forEach(b=>b.onclick=()=>{T.log[b.dataset.tr].show=true;keep(()=>drawTalk(false))});
  $$('[data-say]').forEach(b=>b.onclick=()=>sayLine(T.log[b.dataset.say]));
  $('#quit').onclick=()=>{talk=null;location.hash='#heute';if(location.hash==='#heute')route()};
  $('#help')?.addEventListener('click',()=>{const m=modelNow();T.log.push({w:'fix',good:1,html:`Zum Beispiel: <b lang="sv">${esc(m)}</b>`});keep(()=>drawTalk(false))});
  $('#end')?.addEventListener('click',()=>{finish();drawTalk()});$('#again')?.addEventListener('click',()=>{talk=null;talkHome()});$('#fin')?.addEventListener('click',()=>{talk=null});
  const f=$('#f');if(f){bindKeys();f.onsubmit=e=>{e.preventDefault();const v=$('#a').value.trim();if(v&&!T.busy)answer(v)};if(auto)$('#a').focus({preventScroll:true})}
  scrollTo(0,document.body.scrollHeight);
  if(auto&&S.set.autoplay){const l=T.log.findLastIndex(m=>m.w==='bot');let s=l;while(s>0&&T.log[s-1].w==='bot')s--;if(l>=0&&!T.busy)sayAll(T.log.slice(s,l+1))}
}
const keep=fn=>{const v=$('#a')?.value||'';fn();if($('#a'))$('#a').value=v};
let sayNo=0;async function sayAll(ms){const n=++sayNo;for(const m of ms){if(n!==sayNo)return;await sayLine(m);if(m===ms.at(-1))break;await new Promise(r=>{const d=()=>{player.removeEventListener('ended',d);clearTimeout(t);r()},t=setTimeout(d,7000);player.addEventListener('ended',d)})}}
function finish(){bot(D.sys[talk.n%2?'end2':'end1']);talk.over=true;today().talk++;markDay()}
function nextTurn(){
  const T=talk;T.i++;T.tries=0;
  if(T.phase==='topic'){if(T.i<T.d.turns.length)return bot(T.d.turns[T.i].r);T.phase='words';T.i=0}
  const w=BY[T.extra[T.i]];
  if(w){bot(D.sys[T.i?'word2':'word1']);bot([w.sv,w.de],{word:w.id})}else finish();
}
function answer(v){
  const T=talk;T.n++;T.log.push({w:'me',sv:v});for(const id of T.words)if(!T.used.includes(id)&&uses(BY[id],v))T.used.push(id);
  if(T.ai)return aiAnswer(v);
  const n=check(v);T.log.push(n.length?{w:'fix',html:notes(n)}:null);if(!n.length)T.log.pop();
  if(T.phase==='topic'){
    const t=T.d.turns[T.i];
    if(!match(t.ok,v)&&T.tries<1){T.tries++;bot(D.sys.again);T.log.push({w:'fix',good:1,html:`Zum Beispiel: <b lang="sv">${esc(t.m)}</b>`})}
    else if(!match(t.ok,v)){bot(D.sys.go);nextTurn()}
    else{const r=t.re.find(r=>match(r[0],v));bot(r?[r[1],r[2]]:t.def);nextTurn()}
  }else{
    const w=BY[T.extra[T.i]],has=uses(w,v),sent=norm(v).split(' ').length>=3&&hasVerb(v);
    if((!has||!sent)&&T.tries<1){T.tries++;bot(D.sys[has?'short':'wordno']);T.log.push({w:'fix',good:1,html:`Zum Beispiel: <b lang="sv">${esc(w.ex)}</b>`})}
    else{if(has&&sent&&!n.length)T.log.push({w:'fix',good:1,html:'Diesen Satz verstehe ich gut.'});nextTurn()}
  }
  drawTalk();
}
async function aiAnswer(v){
  const T=talk;T.busy=true;T.hist.push({role:'user',text:v});drawTalk();
  let r;try{const m=await import('./ai.js');r=await m.ask({key:S.set.key,model:S.set.model,history:T.hist,ctx:{level:cur(),topic:T.d.t+'. '+T.d.d,words:T.words}})}catch{r={error:'Die KI-Funktion konnte nicht geladen werden.'}}
  if(!r.error||r.usage){S.aiUse={[dayKey()]:(S.aiUse[dayKey()]||0)+1};save()}
  if(talk!==T)return;T.busy=false;
  if(r.error){T.hist.pop();T.log.pop();T.n--;T.log.push({w:'fix',html:esc(r.error)+' <button class="tr" id="plain" style="color:var(--lake);font-weight:600;min-height:44px">Ohne KI weiterreden</button>'});drawTalk(false);$('#a').value=v;$$('#plain').forEach(b=>b.onclick=()=>plain());return}
  if(r.corrected&&norm(r.corrected)!==norm(v)||r.notes.length)T.log.push({w:'fix',html:(r.corrected?`<div>Besser: <b lang="sv">${esc(r.corrected)}</b></div>`:'')+r.notes.map(n=>`<div>${esc(n)}</div>`).join('')});
  T.hist.push({role:'assistant',text:r.sv});bot([r.sv,r.de]);
  if(T.n>=10){finish()}else if(!aiLeft()){if(T.n>=4)finish();else return plain()}
  drawTalk();
}
function plain(){const T=talk;T.ai=false;T.phase='topic';T.i=0;T.tries=0;bot(T.d.turns[0].r);drawTalk()}

/* ---------- Wörter ---------- */
let fl={q:'',lv:'',th:'',st:''};
function lex(){
  drawNav('lexikon');const ths=[...new Set(W.map(w=>w.lv+' · '+w.th))];
  main.innerHTML=`<div class="wrap"><h1>Wörter</h1><div class="filters"><input class="inp" id="q" type="search" placeholder="Schwedisch oder Deutsch suchen" aria-label="Suchen" value="${esc(fl.q)}">
  <select id="fv" aria-label="Niveau"><option value="">Alle Niveaus</option>${LV.map(l=>`<option>${l}</option>`).join('')}</select><select id="ft" aria-label="Thema"><option value="">Alle Themen</option>${ths.map(t=>`<option>${esc(t)}</option>`).join('')}</select><select id="fs" aria-label="Lernstand"><option value="">Jeder Stand</option><option value="r">Gelernt</option><option value="l">In Arbeit</option><option value="n">Noch neu</option></select></div>
  <div class="key"><span><i class="st r"></i>gelernt</span><span><i class="st l"></i>in Arbeit</span><span><i class="st"></i>noch neu</span></div><div class="list" id="li"></div></div>`;
  $('#fv').value=fl.lv;$('#ft').value=fl.th;$('#fs').value=fl.st;
  const stOf=w=>{const c=cardOf(w);return!c?'n':c.st==='rev'?'r':'l'};
  const go=()=>{fl={q:$('#q').value,lv:$('#fv').value,th:$('#ft').value,st:$('#fs').value};const q=fl.q.trim().toLowerCase();
    const l=W.filter(w=>(!q||w.sv.toLowerCase().includes(q)||w.de.toLowerCase().includes(q)||formsOf(w).some(f=>f===q))&&(!fl.lv||w.lv===fl.lv)&&(!fl.th||w.lv+' · '+w.th===fl.th)&&(!fl.st||stOf(w)===fl.st));
    $('#li').innerHTML=l.map(w=>`<a href="#ord" data-word="${esc(w.id)}"><span><b lang="sv">${esc(full(w))}</b><span>${esc(w.de)}</span></span><i class="st ${stOf(w)}"></i></a>`).join('')||'<p class="mut" style="padding:20px 0">Dazu gibt es noch kein Wort.</p>'};
  $$('.filters>*').forEach(e=>e.addEventListener('input',go));go();
}
let trail=[];
function word(id){const w=BY[id];if(!w)return;drawNav('lexikon');
  main.innerHTML=`<div class="wrap" style="max-width:900px"><div class="top"><button class="ic" id="bk" aria-label="Zurück">${ic('back')}</button><span class="mut">${esc(w.th)}</span></div><div class="card" style="max-width:none">${web(w)}${cardOf(w)?`<p class="mut">${cardOf(w).st==='rev'?`Nächste Wiederholung: ${new Date(cardOf(w).due).toLocaleDateString('de-DE',{day:'numeric',month:'long'})}`:'Gerade in Arbeit'}</p>`:'<button class="btn line" id="learnit" style="justify-self:start">Jetzt lernen</button>'}</div></div>`;
  scrollTo(0,0);lines();play('w:'+w.id,true);
  $('#bk').onclick=()=>{trail.pop();const p=trail.pop();p?open(p):back()};
  $('#learnit')?.addEventListener('click',()=>{S.cards[w.id]={...fresh(),due:Date.now()};today().n++;save();toast('Kommt gleich beim Lernen dran.');open(w.id,true)});
}
let from='#lexikon';
function back(){trail=[];if(location.hash===from)route();else location.hash=from}
function open(id,same){if(!trail.length&&!same)from=location.hash==='#ord'?'#lexikon':location.hash||'#heute';if(!same)trail.push(id);if(location.hash!=='#ord'){pend=id;location.hash='#ord'}else word(id)}
let pend=null;
document.addEventListener('click',e=>{const p=e.target.closest('[data-play]');if(p){play(p.dataset.play);return}const w=e.target.closest('[data-word]');if(w){e.preventDefault();open(w.dataset.word)}});

/* ---------- Mehr ---------- */
const MODELS=[['claude-opus-5-6','Claude Opus 5.6, gründlichste Korrektur','etwa 1 bis 2 Cent'],['claude-sonnet-5-6','Claude Sonnet 5.6, Mittelweg','etwa 0,5 bis 1 Cent'],['claude-haiku-5-5','Claude Haiku 5.5, sehr günstig','weit unter 0,1 Cent']];
function more(){
  drawNav('mehr');const s=S.set,wk=[...Array(7)].map((_,i)=>{const t=Date.now()-(6-i)*DAY,d=S.days[dayKey(t)];return`<div><i class="${d?.full?'full':d&&(d.n||d.r||d.sent||d.talk)?'part':''}">${d?.full?'✓':''}</i>${new Date(t-4*36e5).toLocaleDateString('de-DE',{weekday:'short'})}</div>`}).join('');
  const home=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
  main.innerHTML=`<div class="wrap"><h1>Fortschritt und Einstellungen</h1>
  <section class="sec"><div class="week">${wk}</div><div class="nums"><div><b>${streak()}</b>Tage in Folge</div><div><b>${known().length}</b>Wörter gelernt</div><div><b>${waiting().length}</b>in Arbeit</div><div><b>${Object.values(S.days).reduce((a,d)=>a+(d.talk||0),0)}</b>Gespräche</div></div></section>
  ${home?'':`<section class="sec"><p class="note"><b>Auf den Home-Bildschirm legen:</b> In Safari auf Teilen tippen und „Zum Home-Bildschirm“ wählen. Dann läuft die App im Vollbild und ohne Internet, und iPadOS löscht deinen Fortschritt nicht nach einigen Tagen Pause. Beginne am besten erst dort mit dem Lernen, denn Safari und die App auf dem Home-Bildschirm speichern getrennt.</p></section>`}
  <section class="sec"><h2>Lernen</h2><div class="set"><label><span class="t">Neue Wörter pro Tag</span><select id="s-n">${[4,6,8,10,15,20].map(n=>`<option ${n===s.perDay?'selected':''}>${n}</option>`).join('')}</select></label>
  <label><span class="t">Reihenfolge<small>Normalerweise erst A1, dann A2</small></span><select id="s-l"><option value="auto">Von A1 aufwärts</option><option value="A2">Gleich mit A2 beginnen</option></select></label>
  <label><span class="t">Aussprache automatisch abspielen</span><input type="checkbox" id="s-a" ${s.autoplay?'checked':''}></label></div></section>
  <section class="sec"><h2>Freies Gespräch mit KI</h2><p class="mut">Freiwillig. Ohne KI funktioniert alles andere genauso. Mit einem eigenen API-Schlüssel aus der <a href="https://platform.claude.com/" target="_blank" rel="noopener" style="color:var(--lake)">Claude Console</a> antwortet Pelle frei und korrigiert jeden Satz. Abgerechnet wird über das Guthaben dort.</p>
  <div class="set"><label><span class="t">KI einschalten</span><input type="checkbox" id="s-ai" ${s.ai?'checked':''}></label><div class="f"><span class="t"><label for="s-key">API-Schlüssel</label><small>Bleibt nur auf diesem Gerät und geht nur an Anthropic. Er ist in keiner Sicherung enthalten.</small></span><input id="s-key" type="password" autocomplete="off" placeholder="sk-ant-…" value="${esc(s.key)}"></div>
  <label><span class="t">Modell<small id="cost"></small></span><select id="s-m">${MODELS.map(m=>`<option value="${m[0]}">${m[1]}</option>`).join('')}</select></label>
  <label><span class="t">Höchstens so viele KI-Nachrichten am Tag<small>Heute benutzt: ${S.aiUse[dayKey()]||0}</small></span><select id="s-x">${[5,10,20,30,50].map(n=>`<option ${n===s.limit?'selected':''}>${n}</option>`).join('')}</select></label></div></section>
  <section class="sec"><h2>Sicherung</h2><p class="mut">Dein Fortschritt liegt nur auf diesem Gerät. Speichere ab und zu eine Sicherung in „Dateien“.</p><div class="row"><button class="btn" id="exp">Sicherung speichern</button><label class="btn line">Sicherung laden<input type="file" id="imp" accept=".json,application/json" hidden></label></div></section>
  <section class="sec"><h2>Über die App</h2><p class="mut">${W.length} Wörter, ${D.list.length} Gesprächsthemen. Die schwedischen Aufnahmen stammen von einer Computerstimme. In der Lautschrift steht ² für den zweiten Wortton (Akzent 2), ˈ für die betonte Silbe mit Akzent 1 und ː für einen langen Laut. Pelles Prüfung ohne KI findet typische Anfängerfehler, aber nicht jeden Fehler.</p></section></div>`;
  $('#s-l').value=s.level;$('#s-m').value=s.model;const cost=()=>{$('#cost').textContent='Pro Nachricht grob geschätzt '+MODELS.find(m=>m[0]===$('#s-m').value)[2]};cost();
  const set=(id,k,f)=>$(id).addEventListener('change',e=>{s[k]=f(e.target);save();ses=null;if(k==='model')cost();if(k==='ai'&&s.ai&&!s.key)toast('Trag noch deinen API-Schlüssel ein.')});
  set('#s-n','perDay',e=>+e.value);set('#s-l','level',e=>e.value);set('#s-a','autoplay',e=>e.checked);set('#s-ai','ai',e=>e.checked);set('#s-key','key',e=>e.value.trim());set('#s-m','model',e=>e.value);set('#s-x','limit',e=>+e.value);
  $('#exp').onclick=async()=>{const o=structuredClone(S);o.set.key='';o.set.ai=false;const f=new File([JSON.stringify(o)],`schwedisch-sicherung-${dayKey()}.json`,{type:'application/json'});
    try{if(navigator.canShare?.({files:[f]})&&/iPad|iPhone|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)await navigator.share({files:[f]});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}}catch(e){if(e?.name!=='AbortError')toast('Die Sicherung konnte nicht gespeichert werden.')}};
  $('#imp').onchange=async e=>{try{const o=JSON.parse(await e.target.files[0].text());if(o?.v!==1||typeof o.cards!=='object')throw 0;
      const n=Object.keys(o.cards).length;if(Object.keys(S.cards).length>n&&!$('#imp').dataset.sure){$('#imp').dataset.sure=1;$('#imp').value='';toast('Die Sicherung ist kleiner als dein Stand. Wähle sie noch einmal, um ihn zu ersetzen.');return}
      const k=S.set.key,a=S.set.ai;S=merge(o);S.set.key=k;S.set.ai=a;save();ses=null;toast(`Geladen: ${n} Wörter`);more()}catch{toast('Das ist keine Sicherung dieser App.')}};
}

/* ---------- Start ---------- */
const R={heute:home,lernen:learn,skriv:write,prata:talkHome,lexikon:lex,mehr:more,ord:()=>{const id=pend||trail.at(-1);pend=null;id?word(id):lex()}};
function route(){const h=location.hash.slice(1)||'heute';if(h!=='ord')trail=[];++playNo;++sayNo;player.pause();(R[h]||home)();if(h!=='prata')scrollTo(0,0)}
(async()=>{
  try{[W,D,A]=await Promise.all(['words','dialogs','audio'].map(f=>fetch(f+'.json').then(r=>{if(!r.ok)throw 0;return r.json()})))}
  catch{main.innerHTML='<div class="wrap"><h1>Das hat nicht geklappt</h1><p>Die Wörter konnten nicht geladen werden. Prüf, ob alle Dateien hochgeladen sind, und lade die Seite neu.</p></div>';return}
  for(const w of W)BY[w.id]=w;makeOrder();VER=A._;delete A._;for(const k in A)if(k.startsWith('d:'))LINE[k.slice(2)]=1;
  initLang(W,[...W.map(w=>w.ex),...Object.keys(LINE),...D.list.flatMap(d=>d.turns.map(t=>t.m))]);
  addEventListener('hashchange',route);route();
  navigator.storage?.persist?.().catch(()=>{});
  const packsN=[...new Set(Object.values(A).map(a=>a[0]))];for(const n of packsN)await pack(n).catch(()=>{});
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();

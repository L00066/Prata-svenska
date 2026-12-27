// Übungsseite: alles Freiwillige an einem Ort. Texte übersetzen, Vergangenheitsformen, Synonyme und Gegenteile, gemischte Wiederholung.
// Gemerkt wird je Aufgabe in S.ue: s zählt, wie oft hintereinander sie richtig war. Ab zweimal gilt sie als sicher.
export function uebungen(x){
  const{$,$$,esc,ic,pic,main,norm,drawNav,save,LV,GR,FH,BY,U,playBtn,mix}=x,S=()=>x.S(),N=8,SICHER=2;
  const VT=U.v.filter(v=>BY[v[0]]),WP=U.p.filter(p=>BY[p[0]]),kurz=t=>t.split(/[,;(]/)[0].trim(),ue=id=>S().ue[id];
  const merk=(id,ok)=>{const o=ue(id);S().ue[id]={s:ok?(o?.s||0)+1:0,n:(o?.n||0)+1,last:Date.now()};save()};
  const sicher=id=>(ue(id)?.s||0)>=SICHER,pz=(a,b)=>a?Math.max(1,Math.floor(a/b*100)):0;
  const gut=t=>{const r=ue('t:'+t.id);return!!r&&r.ok/r.of>=.7};
  let wahl={v:'',alle:false,st:''};
  /* Auswahl einer Runde: zuerst, was zuletzt falsch war, dann Neues, dann was am längsten her ist. Erst die gelernten Wörter, bei Bedarf ergänzt durch leichte. */
  function runde(list,key){
    const know=new Set(x.learned().map(w=>w.id)),r=i=>{const o=ue(key(i));return!o?1:o.s===0?0:o.s<SICHER?2:3},lv=i=>LV.indexOf(BY[i[0]].lv);
    const sort=l=>mix(l).sort((a,b)=>r(a)-r(b)||(ue(key(a))?.last||0)-(ue(key(b))?.last||0));
    if(wahl.alle)return mix(sort(list).slice(0,N));
    const a=sort(list.filter(i=>know.has(i[0]))).slice(0,N);
    return mix([...a,...sort(list.filter(i=>!know.has(i[0]))).sort((a,b)=>lv(a)-lv(b)).slice(0,N-a.length)])}
  const kopf=(t,zur='#ueben')=>`<div class="top"><a class="ic" href="${zur}" aria-label="Zurück">${ic('back')}</a><span class="mut">${esc(t)}</span></div>`;
  const balken=p=>`<span class="fo up"><span class="bar"><i style="width:${p}%"></i></span><span class="mut">${p} %</span></span>`;
  const chips=(k,l)=>`<div class="row" role="group" aria-label="Auswahl">${l.map(([v,t])=>`<button class="btn line sm" data-w="${k}:${v}" aria-pressed="${String(wahl[k])===v}">${t}</button>`).join('')}</div>`;
  const umfang=()=>chips('alle',[['false','Meine gelernten Wörter'],['true','Alle Wörter']]);
  const bindWahl=neu=>$$('[data-w]').forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.w.split(':');wahl[k]=k==='alle'?v==='true':v;neu()});

  function view(sub){
    drawNav('ueben');if(sub==='bilder')return x.SP.start();if(sub==='mix')return misch();if(sub==='text')return texte();if(sub==='saetze')return saetze();if(sub==='verben')return verben();if(sub==='paare')return x.NZ.start();
    if(sub?.startsWith('text-')){const t=U.t.find(t=>'text-'+t.id===decodeURIComponent(sub));if(t)return text(t)}
    const m=GR.stand(),td=U.t.filter(gut).length,vd=VT.filter(v=>sicher('v:'+v[0])).length,pd=WP.filter(p=>sicher(p[1]+':'+p[0])).length,sd=U.s.filter(v=>sicher('x:'+GR.variants(v[1])[0])).length,f=FH.due().length;
    const karte=(im,t,p,bar,h,b,aus)=>`<div class="feat two ueb">${pic(im)}<div><h3>${t}</h3><p class="mut">${p}</p>${bar==null?'':balken(bar)}</div>${aus?'':`<a class="btn ${b==='Ansehen'||b==='Öffnen'?'line':''}" href="${h}">${b}</a>`}</div>`;
    main.innerHTML=`<div class="wrap"><h1>Üben</h1><p class="mut" style="margin-top:6px">Alles hier ist freiwillig. Such dir aus, worauf du Lust hast.</p>
    ${karte('🎯','Bilderspiel',`Ein Wort, sechs Bilder: Tippe auf das richtige und sammle Punkte.${x.SP.rek('zeit')?` Dein Rekord: ${x.SP.rek('zeit')} Punkte in 60 Sekunden.`:''}`,null,'#ueben/bilder','Spielen')}
    ${karte('🔁','Gemischte Wiederholung',m.n>=2?`Acht ganze Sätze aus allem, was du in der Grammatik schon kannst.${m.w.length?` Noch unsicher: ${m.w.map(esc).join(', ')}.`:''}`:'Acht ganze Sätze aus deinen Grammatiklektionen. Geht los, sobald du zwei Lektionen geschafft hast.',m.n>=2?m.p:null,'#ueben/mix','Üben',m.n<2)}
    ${karte('📝','Kurzen Text übersetzen',`Vier Sätze vom Deutschen ins Schwedische. ${td} von ${U.t.length} Texten geschafft.`,pz(td,U.t.length),'#ueben/text','Text wählen')}
    ${karte('✏️','Sätze übersetzen',`Acht einzelne Sätze aus einem Vorrat von ${U.s.length}, vom Deutschen ins Schwedische. ${sd} sitzen.`,pz(sd,U.s.length),'#ueben/saetze','Üben')}
    ${karte('⏳','Vergangenheit bilden',`Wie wird aus „äta“ åt und ätit? ${vd} von ${VT.length} Verben sitzen.`,pz(vd,VT.length),'#ueben/verben','Üben')}
    ${karte('🕸️','Wortnetz: Synonyme und Gegenteile',`Verbinde ein Wort mit seinen Gegenteilen, Synonymen, Formen und Wortpartnern. ${pd} von ${WP.length} sitzen.`,pz(pd,WP.length),'#ueben/paare','Üben')}
    <h2 style="margin-top:36px">Auch zum Üben</h2>
    ${karte('📕','Fehlerheft',f?`${f} ${f===1?'Eintrag wartet':'Einträge warten'} auf dich.`:'Deine eigenen Fehler, bis sie sitzen.',null,'#fehler',f?'Üben':'Ansehen')}
    ${karte('👂','Satz-Training','Sätze hören und verstehen, unter „Hören“.',null,'#hoeren','Öffnen')}
    ${karte('💬','Alltagssituationen','Nützliche Sätze üben und mit Pelle durchspielen, unter „Gespräch“.',null,'#prata','Öffnen')}</div>`;
  }
  function misch(){main.innerHTML=`<div class="wrap" style="max-width:820px">${kopf('Üben')}<h1 style="margin-top:12px">Gemischte Wiederholung</h1><section class="sec" id="gz"></section></div>`;GR.misch()}

  /* ---------- Kurzen Text übersetzen ---------- */
  function texte(){
    main.innerHTML=`<div class="wrap">${kopf('Üben')}<h1 style="margin-top:12px">Kurzen Text übersetzen</h1><p class="mut" style="margin-top:6px">Du übersetzt erst den ganzen Text. Dann wird rot markiert, was noch nicht stimmt, und du kannst es verbessern. ${x.ki()?'Weicht dein Satz ab, prüft ihn die KI.':'Oft gibt es mehrere richtige Sätze. Stimmt deiner auch, kannst du ihn selbst als richtig werten.'}</p>${LV.map(l=>`<h2 class="gh" style="margin-top:26px">${l}</h2><div class="tiles">${U.t.filter(t=>t.lv===l).map(t=>{const r=ue('t:'+t.id);return`<a class="tile" href="#ueben/text-${encodeURIComponent(t.id)}">${pic(t.im)}<span><b>${esc(t.t)}</b><span class="mut">${t.s.length} Sätze</span></span>${r?`<span class="chip ${gut(t)?'ok':''}">${r.ok} von ${r.of}</span>`:''}</a>`}).join('')}</div>`).join('')}</div>`}
  /* Ablauf: 1. Alle Sätze übersetzen. 2. Falsches wird rot, ohne die Lösung zu verraten, und lässt sich verbessern, so oft man will.
     3. „Prüfen“ erklärt, was dann noch falsch ist, Satz für Satz. */
  const entwurf={};
  // Vergleicht Wort für Wort mit einer Lösung. Rot: falsch, Lücke: hier fehlt etwas, Pfeil: richtiges Wort an der falschen Stelle.
  function rot(v,sol){
    const A=v.trim().split(/\s+/).map((r,i)=>({r,i})).flatMap(o=>GR.flat(o.r).split(' ').filter(Boolean).map(f=>({f,i:o.i}))),B=GR.flat(sol).split(' '),n=A.length,m=B.length,t=Array.from({length:n+1},()=>Array(m+1).fill(0));
    for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)t[i][j]=A[i].f===B[j]?1+t[i+1][j+1]:Math.max(t[i+1][j],t[i][j+1]);
    const teil=[{a:[],b:[]}],ok=new Set;let i=0,j=0;
    while(i<n||j<m)if(i<n&&j<m&&A[i].f===B[j]){ok.add(A[i].i);teil.at(-1).ende=A[i].i;teil.push({a:[],b:[]});i++;j++}else if(j>=m||i<n&&t[i+1][j]>=t[i][j+1])teil.at(-1).a.push(A[i++]);else teil.at(-1).b.push(B[j++]);
    const uebrig=teil.flatMap(s=>s.b),falsch=new Map,luecke=new Set;
    for(const s of teil)for(const w of s.a){const k=uebrig.indexOf(w.f);if(k>=0)uebrig.splice(k,1);falsch.set(w.i,k>=0?'ort':falsch.get(w.i)==='ort'?'ort':'')}
    // Eine Lücke steht dort, wo mehr Wörter fehlen, als falsche dastehen. Verschobene Wörter zählen nicht als fehlend.
    const frei=[...uebrig];teil.forEach((s,x)=>{const b=s.b.filter(w=>{const k=frei.indexOf(w);if(k<0)return false;frei.splice(k,1);return true}).length,a=s.a.filter(w=>falsch.get(w.i)!=='ort').length;if(b>a)luecke.add(s.a.length?s.a.at(-1).i:x?teil[x-1].ende:-1)});
    const L='<span class="rt lk" role="img" aria-label="hier fehlt etwas"></span>',r=v.trim()?v.trim().split(/\s+/):[];
    return{n:falsch.size+luecke.size,ort:[...falsch.values()].includes('ort'),lk:luecke.size>0,html:[...(luecke.has(-1)?[L]:[]),...r.flatMap((w,k)=>[falsch.has(k)?`<span class="rt">${falsch.get(k)==='ort'?'<i aria-label="falsche Stelle">⇄</i>':''}${esc(w)}</span>`:esc(w),...(luecke.has(k)?[L]:[])])].join(' ')}}
  const naechste=(v,L)=>L.map(s=>[rot(v,s).n,GR.missing(v,s).n,s]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])[0][2];
  const ton=s=>x.can('m:'+s)?'m:'+s:'';
  function text(t){
    const E=entwurf[t.id]??={rot:false,z:t.s.map(([de,p])=>({de,p,v:'',alt:null,ok:'',L:GR.variants(p)}))},Z=E.z;
    main.innerHTML=`<div class="wrap" style="max-width:820px">${kopf('Kurzen Text übersetzen, '+t.lv,'#ueben/text')}<h1 style="margin-top:12px">${esc(t.t)}</h1><section class="sec" id="gz" style="margin-top:14px"></section></div>`;
    const box=$('#gz');
    // Bewertet alle geänderten Sätze. Eine Abweichung kann trotzdem richtig sein, das erkennt nur die KI.
    const werte=async()=>{const neu=[];
      await Promise.all(Z.map(async s=>{if(s.ok||s.v===s.alt)return;const v=s.v,hit=s.L.find(l=>GR.flat(l)===GR.flat(v));let ai=null;
        if(!hit&&v&&x.ki())ai=await x.judge({free:false,task:`Übersetze: ${s.de}`,model:s.L[0],answer:v,level:t.lv,topic:'keine bestimmte'});
        s.erst=s.alt===null;s.alt=v;s.ai=ai&&!ai.error?ai:null;s.off=ai?.error||'';
        if(hit||s.ai?.ok){s.ok=s.erst?'gleich':'selbst';s.sol=hit||v;s.tipp=!hit&&s.ai.corrected&&GR.flat(s.ai.corrected)!==GR.flat(v)?s.ai.corrected:'';neu.push(s);return}
        const c=s.ai?.corrected;s.sol=naechste(v,s.L);s.m=c&&rot(v,c).n?rot(v,c):rot(v,s.sol)}));
      return neu};
    const freu=neu=>{const k=neu.map(s=>ton(s.sol)).filter(Boolean);if(k.length===1&&neu.length===1){if(!x.yay(k[0],neu[0].sol))x.play(k[0],true)}else{x.yay('',neu.length===1?neu[0].sol:'');if(k.length)x.reihe(k)}};
    const feld=(s,i)=>`<div class="utf"><textarea class="inp" id="u${i}" rows="1" lang="sv" aria-label="Satz ${i+1} auf Schwedisch" placeholder="Auf Schwedisch" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next">${esc(s.v)}</textarea></div>`;
    const satz=(s,i)=>`<li class="${s.ok?'gut':E.rot?'offen':''}"><p class="utd"><span>${i+1}</span>${esc(s.de)}</p>${s.ok?`<p class="uto" lang="sv"><i aria-label="richtig">${ic('ok')}</i><span>${esc(s.v)}</span>${ton(s.sol)?playBtn(ton(s.sol),'sm'):''}</p>${s.tipp?`<p class="mut">Noch besser: <b lang="sv">${esc(s.tipp)}</b></p>`:''}`:`${E.rot?`<p class="utr" lang="sv">${s.m.html}</p>`:''}${feld(s,i)}${GR.hints(s)}`}</li>`;
    const sag=m=>{$('#us').textContent=m};
    function zeichne(){
      const o=Z.filter(s=>!s.ok),lk=o.some(s=>s.m?.lk),ort=o.some(s=>s.m?.ort),off=o.find(s=>s.off)?.off;
      box.innerHTML=`${E.rot?`<div class="ans ${o.length>2?'bad':''}" role="status"><b>${Z.length-o.length} von ${Z.length} Sätzen stimmen.</b> Verbessere jetzt, was <span class="rt">rot</span> ist.${lk?` An der Stelle <span class="rt lk" role="img" aria-label="rote Lücke"></span> fehlt etwas.`:''}${ort?' <span class="rt"><i>⇄</i></span> heißt: richtiges Wort, falsche Stelle.':''}${o.some(s=>!s.ai)?'<div class="mut" style="margin-top:6px">Rot ist, was von der Lösung abweicht. Manchmal geht es auch anders, das kannst du nach „Prüfen“ angeben.</div>':''}${off?`<div class="mut">${esc(off)}</div>`:''}</div>`:'<p class="mut">Übersetze zuerst den ganzen Text. Danach siehst du, was noch nicht stimmt, und kannst es verbessern.</p>'}
      <form id="uf"><ol class="ut">${Z.map(satz).join('')}</ol><div class="keys" id="uk">${['å','ä','ö'].map(k=>`<button type="button" data-k="${k}" data-for="">${k}</button>`).join('')}</div>
      <p id="us" class="mut" role="status"></p><div class="row"><button class="btn" id="ub">${E.rot?'Noch einmal markieren':'Fehler markieren'}</button>${E.rot?'<button type="button" class="btn line" id="up">Prüfen</button>':''}</div>${E.rot?'<p class="mut" style="margin-top:10px">Du weißt nicht weiter? „Prüfen“ zeigt dir die Lösung und erklärt sie.</p>':''}</form>`;
      const T=$$('.ut textarea'),hoch=e=>{e.style.height='auto';e.style.height=e.scrollHeight+4+'px'},keys=$('#uk');
      T.forEach((e,n)=>{const s=Z[+e.id.slice(1)];hoch(e);
        e.oninput=()=>{if(e.value.includes('\n')){const p=e.selectionStart;e.value=e.value.replace(/\s*\n\s*/g,' ');e.setSelectionRange(p,p)}s.v=e.value.trim();hoch(e);sag('')};
        // Die Buchstaben å, ä und ö wandern zum Feld, in dem man gerade schreibt.
        e.onfocus=()=>{$$('[data-k]',keys).forEach(k=>k.dataset.for=e.id);e.parentNode.append(keys)};
        e.onkeydown=k=>{if(k.key==='Enter'){k.preventDefault();T[n+1]?T[n+1].focus():$('#ub').focus()}}});
      x.bindKeys();if(T[0]){$$('[data-k]',keys).forEach(k=>k.dataset.for=T[0].id);T[0].parentNode.append(keys);if(!matchMedia('(pointer:coarse)').matches)T[0].focus({preventScroll:true})}
      $('#uf').onsubmit=e=>{e.preventDefault();los(false)};$('#up')?.addEventListener('click',()=>los(true))}
    async function los(fertig){
      const leer=Z.findIndex(s=>!s.ok&&!s.v);
      if(!E.rot&&leer>=0){sag(`Übersetze erst alle Sätze. Satz ${leer+1} fehlt noch.`);$('#u'+leer).focus();return}
      if(!fertig&&E.rot&&!Z.some(s=>!s.ok&&s.v!==s.alt)){sag('Du hast noch nichts geändert. Verbessere eine rote Stelle oder tippe auf „Prüfen“.');return}
      const me=box.firstElementChild;$$('#uf button').forEach(b=>b.disabled=true);$$('.ut textarea').forEach(e=>{e.readOnly=true;e.blur()});if(x.ki())sag('Wird geprüft …');
      const neu=await werte();if(!box.isConnected||box.firstElementChild!==me)return;E.rot=true;
      const o=Z.filter(s=>!s.ok);if(!o.length){ende();freu(neu);return}
      if(fertig)return erklaere(o,0);
      zeichne();box.scrollIntoView({block:'start'});neu.length?freu(neu):x.nix('','')}
    /* Erklärung eines Satzes, danach der nächste */
    function erklaere(o,i){
      if(i>=o.length)return ende();
      const s=o[i],L=s.sol,k=ton(L),d=GR.missing(s.v,L),n=s.ai?[]:x.check(s.v),fix=s.ai?.corrected&&GR.flat(s.ai.corrected)!==GR.flat(s.v)?`<div>Besser: <b lang="sv">${esc(s.ai.corrected)}</b></div>`:'',nt=s.ai?fix+s.ai.notes.map(m=>`<div>${esc(m)}</div>`).join(''):x.notes(n);
      s.ok='hilfe';box.innerHTML=`<div class="qz"><span class="tag">Erklärung ${i+1} von ${o.length}</span><p class="gap" style="font-weight:500">${esc(s.de)}</p>${s.v?`<div><span class="mut">Dein Satz</span><p class="utr" lang="sv">${s.m.html}</p></div>`:''}
      <div class="ans bad" role="status">${s.ai?'<b>Noch nicht ganz.</b>':`${d.n<=1?'Fast! So ist es richtig':'Gesucht war'}: <b lang="sv">${d.html}</b>`}${nt?`<div style="margin-top:8px;display:grid;gap:4px">${nt}</div>`:''}</div>
      <div class="ex" style="margin-top:12px">${k?playBtn(k):''}<div><p>${x.tap(L,s.de,k)}</p><p class="mut">${esc(s.de)}</p></div></div><div class="row" style="margin-top:12px"><button class="btn" id="qn">${i<o.length-1?'Weiter':'Fertig'}</button>${s.v?'<button class="btn line" id="qo">Mein Satz stimmt auch</button>':''}</div></div>`;
      if(!x.nix(k,L)&&k)x.play(k,true);box.scrollIntoView({block:'start'});
      $('#qo')?.addEventListener('click',e=>{s.ok='selbst';x.yay(ton(s.v),s.v);e.target.remove();$('.ans',box).classList.remove('bad');$('.ans',box).insertAdjacentHTML('beforeend','<div class="mut" style="margin-top:6px">In Ordnung, er zählt als richtig.</div>')});
      $('#qn').onclick=()=>{if(s.ok==='hilfe')FH.add({sv:L,p:s.p,de:s.de,me:s.v,note:s.ai?s.ai.notes:n.map(m=>m.why),src:'Text übersetzen'});erklaere(o,i+1)}}
    function ende(){
      const z=w=>Z.filter(s=>s.ok===w).length,of=Z.length,ok=of-z('hilfe'),teile=[[z('gleich'),'auf Anhieb'],[z('selbst'),'selbst verbessert'],[z('hilfe'),'mit Erklärung']].filter(v=>v[0]).map(v=>v.join(' ')).join(', ');
      delete entwurf[t.id];S().ue['t:'+t.id]={ok,of,last:Date.now(),n:(ue('t:'+t.id)?.n||0)+1};save();const nx=U.t.find(u=>!gut(u)&&u.id!==t.id&&LV.indexOf(u.lv)>=LV.indexOf(t.lv));
      box.innerHTML=`<div class="ans ${ok/of>=.7?'':'bad'}" role="status"><b>${ok} von ${of} richtig.</b> ${ok===of?'Der ganze Text stimmt!':'Was falsch war, liegt jetzt im Fehlerheft.'}<div class="mut" style="margin-top:4px">${teile}</div></div><h2 style="margin-top:24px">Der Text auf Schwedisch</h2><div class="lns showde">${Z.map(s=>{const v=s.L.includes(s.sol)?s.sol:s.L[0],k=ton(v);return`<div class="ln">${k?playBtn(k,'sm'):''}<div><p>${x.tap(v,s.de,k)}</p><p class="mut de">${esc(s.de)}</p></div></div>`}).join('')}</div><div class="row">${nx?`<a class="btn" href="#ueben/text-${encodeURIComponent(nx.id)}">Nächster Text</a>`:''}<button class="btn line" id="nm">Noch einmal</button><a class="btn line" href="#ueben">Zur Übungsseite</a></div>`;
      $('#nm').onclick=()=>{text(t);scrollTo(0,0)};box.scrollIntoView({block:'start'})}
    zeichne()}

  /* ---------- Einzelne Sätze übersetzen ---------- */
  // Zuerst Sätze, die noch nie dran waren, dann die, die am längsten her sind.
  function saetze(){
    const alle=x.saetze().filter(q=>wahl.st?q.lv===wahl.st:q.passt),w=q=>wahl.st?0:q.neu<=2?0:q.neu,sn=q=>S().seen[q.key]||0;
    const l=mix(alle).sort((a,b)=>w(a)-w(b)||sn(a)-sn(b)||(ue(a.key)?.last||0)-(ue(b.key)?.last||0)).slice(0,N);
    main.innerHTML=`<div class="wrap" style="max-width:820px">${kopf('Üben')}<h1 style="margin-top:12px">Sätze übersetzen</h1><div class="uw">${chips('st',[['','Passend zu dir'],...LV.map(v=>[v,v])])}</div><section class="sec" id="gz" style="margin-top:20px"></section></div>`;bindWahl(saetze);
    GR.session({T:l.map(q=>({k:'s',q:'Schreib auf Schwedisch',de:q.de,p:q.p,key:q.key})),
      each(q,r){x.gezeigt(q.key);if(r!==null)merk(q.key,r);if(r===false)FH.add({sv:GR.variants(q.p)[0],p:q.p,de:q.de,me:q.me,note:[],src:'Sätze übersetzen'})},
      done(ok,of,box){box.innerHTML=`<div class="ans ${ok/of>=.7?'':'bad'}" role="status"><b>${ok} von ${of} richtig.</b> ${ok===of?'Fehlerfrei!':'Was falsch war, liegt jetzt im Fehlerheft.'}</div><div class="row"><button class="btn" id="nm">Acht neue Sätze</button><a class="btn line" href="#ueben">Zur Übungsseite</a></div>`;$('#nm').onclick=()=>{saetze();scrollTo(0,0)}}})}

  /* ---------- Ablauf für die Verben ---------- */
  // auf(q,ende): zeigt eine Aufgabe und ruft ende({ok,laut,html}) auf. Falsches kommt am Schluss noch einmal, zählt dann aber nicht mehr.
  function ablauf(T,auf,wieder){
    const box=$('#gz'),seen=new Set;let i=0,ok=0;const n=T.length;
    const next=()=>{
      if(i>=T.length){box.innerHTML=`<div class="ans ${ok/n>=.7?'':'bad'}" role="status"><b>${ok} von ${n} beim ersten Versuch richtig.</b> ${ok===n?'Fehlerfrei!':'Was falsch war, kommt beim nächsten Mal zuerst dran.'}</div><div class="row"><button class="btn" id="nm">Neue Runde</button><a class="btn line" href="#ueben">Zur Übungsseite</a></div>`;$('#nm').onclick=wieder;return}
      const q=T[i++],nochmal=seen.has(q.id),me=box;
      auf(q,`<span class="tag">${nochmal?'Noch einmal, ':''}Aufgabe ${i} von ${T.length}</span>`,o=>{
        if(!me.isConnected)return;if(!nochmal){seen.add(q.id);merk(q.id,o.ok);if(o.ok)ok++}if(!o.ok&&T.filter(t=>t.id===q.id).length<3)T.push(q);
        $('#qr').innerHTML=`<div class="ans ${o.ok?'':'bad'}" role="status">${o.html}</div>${o.mehr||''}<div class="row" style="margin-top:12px"><button class="btn" id="qn">${i<T.length?'Weiter':'Fertig'}</button></div>`;
        if(!(o.ok?x.yay:x.nix)(o.key,o.laut))x.play(o.key,true);$('#qn').onclick=()=>{next();box.scrollIntoView({block:'start'})};$('#qr').scrollIntoView({block:'nearest'});if(o.ok||!matchMedia('(pointer:coarse)').matches)$('#qn').focus({preventScroll:true})})};
    next()}

  /* ---------- Vergangenheit bilden ---------- */
  const REGEL={'1':['Gruppe 1','Das Verb endet in der Gegenwart auf -ar. Häng an die Grundform -de, nach har ein -t.'],'2a':['Gruppe 2','Nimm das -a weg und häng -de an, nach har ein -t.'],'2b':['Gruppe 2','Nimm das -a weg. Nach k, p, s oder t heißt die Endung -te, nach har -t.'],'3':['Gruppe 3','Kurzes Verb ohne -a am Ende: Häng -dde an, nach har -tt.'],'4':['Unregelmäßig','Diese Formen lernst du am besten als Dreiklang auswendig.']};
  const ZUSATZ={m:' Doppeltes m oder n wird vor der Endung einfach.',d:' Nach nd fällt ein d weg.',t:' Das t vom Wortstamm verschmilzt mit dem -t.',j:' Das j fällt weg.',dd:' Aus d und -t wird tt.'};
  // Zweite, ebenso richtige Formen
  const AUCH={'lägga':{pt:['lade']},'lägga sig':{pt:['la sig']},'säga':{pt:['sade']},'ge':{su:['givit']},'ge upp':{su:['givit upp']},'dammsuga':{pt:['dammsugade'],su:['dammsugat']},'växa':{su:['växt']}};
  const DET=new Set(['finnas','regna','snöa','blåsa','hända','kosta','skina','brinna','betyda','fungera','smaka','gälla','lukta','kännas','bero på','räcka','gå sönder','avgå','ankomma']);
  const verb=id=>{const w=BY[id],[pr,pt,su]=w.f.split(',').map(v=>v.trim());return{w,sv:w.sv,pr,pt,su,p:DET.has(id)?'det':'jag'}};
  const mig=(t,p)=>p==='jag'?t.replace(/ sig\b/,' mig'):t;
  // Bei „lära sig“ oder „tycka om“ genügt das Verb allein.
  const passt=(a,l)=>{const v=norm(a).replace(/^(jag|det|har) /,'').replace(/^har /,'');return l.some(f=>{const n=norm(f);return[n,n.split(' ')[0],n.replace(/ sig\b/,' mig')].includes(v)})};
  function verben(){
    const l=VT.filter(v=>!wahl.v||(wahl.v==='u')===(v[1]==='4'));
    main.innerHTML=`<div class="wrap" style="max-width:820px">${kopf('Üben')}<h1 style="margin-top:12px">Vergangenheit bilden</h1><div class="uw">${chips('v',[['','Alle Verben'],['r','Regelmäßige'],['u','Unregelmäßige']])}${umfang()}</div><section class="sec" id="gz" style="margin-top:20px"></section></div>`;
    bindWahl(verben);
    ablauf(runde(l,v=>'v:'+v[0]).map(v=>({id:'v:'+v[0],v})),(q,tag,ende)=>{
      const v=verb(q.v[0]),rest=v.sv.includes(' ')?` <span class="mut">(das Verb allein genügt)</span>`:'';
      $('#gz').innerHTML=`<div class="qz">${tag}<h3>Wie heißt die Vergangenheit?</h3><p class="gap" lang="sv">${v.w.pos==='v'?'att ':''}${esc(v.sv)}</p><p class="mut">${esc(v.w.de)}${rest}</p>
      <form id="qf" class="card vf" style="margin:0;gap:14px"><p class="vz"><span>Heute</span><b lang="sv">${v.p} ${esc(mig(v.pr,v.p))}</b></p><label class="vz"><span>Gestern</span><b lang="sv">${v.p}</b><input class="inp" id="q1" lang="sv" aria-label="Präteritum" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next"></label><label class="vz"><span>Schon oft</span><b lang="sv">${v.p} har</b><input class="inp" id="q2" lang="sv" aria-label="Perfekt nach har" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send"></label><div class="keys">${['å','ä','ö'].map(k=>`<button type="button" data-k="${k}" data-for="q1">${k}</button>`).join('')}</div><button class="btn">Prüfen</button></form><div id="qr"></div></div>`;
      const a=$('#q1'),b=$('#q2'),f=$('#qf');x.bindKeys();for(const e of[a,b])e.onfocus=()=>$$('#qf [data-k]').forEach(k=>k.dataset.for=e.id);
      a.onkeydown=e=>{if(e.key==='Enter'&&!b.value.trim()){e.preventDefault();b.focus()}};a.focus({preventScroll:true});
      f.onsubmit=e=>{e.preventDefault();if(!a.value.trim()||!b.value.trim()){(a.value.trim()?b:a).focus();return}
        const o1=passt(a.value,[v.pt,...(AUCH[q.v[0]]?.pt||[])]),o2=passt(b.value,[v.su,...(AUCH[q.v[0]]?.su||[])]),ok=o1&&o2,R=REGEL[q.v[1]],drei=[v.sv,v.pt,v.su].join(', ');
        for(const[e,o]of[[a,o1],[b,o2]]){e.readOnly=true;e.classList.add(o?'gut':'schlecht');e.blur()}f.querySelector('.btn').remove();f.querySelector('.keys').remove();
        x.ERSATZ['m:'+drei]='w:'+v.w.id;const au=AUCH[q.v[0]];
        ende({ok,key:'m:'+drei,laut:drei,html:`${ok?'<b>Richtig!</b> ':'So ist es richtig: '}<b lang="sv">${esc(v.p)} ${esc(mig(v.pt,v.p))}, ${esc(v.p)} har ${esc(mig(v.su,v.p))}</b>${au?`<div class="mut" style="margin-top:4px">Auch richtig: <span lang="sv">${[...(au.pt||[]),...(au.su||[])].map(esc).join(', ')}</span></div>`:''}`,
          mehr:`<div class="ex" style="margin-top:12px">${playBtn('m:'+drei)}<div><p lang="sv">${esc(drei)}</p><p class="mut"><b>${R[0]}.</b> ${R[1]}${ZUSATZ[q.v[2]]||''}${/s$/.test(v.sv.split(' ')[0])&&q.v[1]!=='4'?' Das -s bleibt immer ganz am Ende.':''}</p></div></div>`})}},verben)}

  return{view};
}

// Hören und Lesen: Hörstücke mit Aufgaben, Satz-Training und Texte zum Antippen.
export function texte(x){
  const{$,$$,esc,ic,pic,main,norm,formsOf,A,C,clip,play,stop,toast,drawNav,today,save,word,learnNow,addOwn,full,okLv,learned,LV}=x;
  const H=C.hoer,L=C.les;let FM=new Map;
  function forms(){FM=new Map;for(const w of x.W())for(const f of formsOf(w)){const k=norm(f);FM.has(k)?FM.get(k).includes(w)||FM.get(k).push(w):FM.set(k,[w])}}
  const S=()=>x.S();
  // Bearbeitet ist ein Stück, wenn alle Aufgaben gelöst sind oder man es selbst abgehakt hat. Nur angehört steht in hl.
  const isDone=s=>!!(s&&(s.of||s.man));
  // Stück des Tages: jeden Tag ein anderes. Zuerst Offenes, das noch nie vorgeschlagen wurde, dann Offenes, dessen Vorschlag am längsten her ist, zuletzt Bearbeitetes.
  function daily(list,store,key){
    const t=today();if(t[key]&&list.some(i=>i.id===t[key]))return list.find(i=>i.id===t[key]);
    const s=S()[store],was={};let last='',prev=null;for(const[d,v]of Object.entries(S().days))if(v[key]){if(!was[v[key]]||d>was[v[key]])was[v[key]]=d;if(d>last){last=d;prev=v[key]}}
    const l=list.filter(okLv()),lv=S().set.level,pre=i=>lv!=='auto'&&i.lv!==lv?1:0,at=i=>was[i.id]||'';
    const open=l.filter(i=>!isDone(s[i.id])).sort((a,b)=>pre(a)-pre(b)||(at(a)<at(b)?-1:at(a)>at(b)?1:0)),old=l.filter(i=>isDone(s[i.id])).sort((a,b)=>s[a.id].last-s[b.id].last),all=[...open,...old];
    const n=all.find(i=>i.id!==prev)||all[0];t[key]=n.id;save();return n}
  const dayAudio=()=>daily(H,'hoer','hid'),dayText=()=>daily(L,'les','lid');
  const tile=(t,store,extra)=>{const s=S()[store][t.id];return`<button class="tile" data-open="${t.id}">${pic(t.im)}<span><b lang="sv">${esc(t.t)}</b><span class="mut">${esc(extra(t))}</span></span>${isDone(s)?`<span class="chip ok">${s.of?`${s.ok} von ${s.of}`:'Erledigt'}</span>`:s?.hl?'<span class="chip">Angehört</span>':''}</button>`};
  let show='';
  const group=(list,store,extra)=>LV.map(l=>[l,list.filter(t=>t.lv===l&&(!show||(show==='done')===isDone(S()[store][t.id])))]).filter(g=>g[1].length).map(([l,g])=>`<h2 class="gh">${l}</h2><div class="tiles">${g.map(t=>tile(t,store,extra)).join('')}</div>`).join('')||`<p class="mut">${show==='done'?'Du hast noch nichts bearbeitet.':'Du hast alles bearbeitet.'}</p>`;
  const picks=(list,store)=>{const n=list.filter(t=>isDone(S()[store][t.id])).length;return`<div class="row" role="group" aria-label="Auswahl">${[['',`Alle (${list.length})`],['open',`Offen (${list.length-n})`],['done',`Bearbeitet (${n})`]].map(([v,t])=>`<button class="btn line sm" data-show="${v}" aria-pressed="${show===v}">${t}</button>`).join('')}</div>`};
  const bindPicks=draw=>$$('[data-show]').forEach(b=>b.onclick=()=>{show=b.dataset.show;const y=scrollY;draw();scrollTo(0,y)});
  const finish=(store,key,id,o)=>{const s=S()[store][id];S()[store][id]={...s,n:(s?.n||0)+1,...o,last:Date.now()};today()[key]=(today()[key]||0)+1;save()};
  // Knopf, um ein Stück ohne Aufgaben abzuhaken oder den Haken wieder wegzunehmen
  function tickBtn(store,key,id){const b=$('#dn');if(!b)return;const s=S()[store][id];b.textContent=isDone(s)?'Wieder als offen markieren':'Als bearbeitet markieren';
    b.onclick=()=>{if(isDone(S()[store][id])){const{man,of,ok,...r}=S()[store][id];S()[store][id]={...r,last:Date.now()};save();toast('Steht wieder unter „Offen“.')}else{finish(store,key,id,{man:1});toast('Gespeichert als bearbeitet.')}tickBtn(store,key,id)}}

  /* Fragen */
  const mix=a=>a.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
  function quiz(el,qs,done,keep){
    let i=0,ok=0;
    const next=()=>{
      if(i>=qs.length)return done(ok);const q=qs[i++];
      el.innerHTML=`<div class="qz"><span class="tag">Aufgabe ${i} von ${qs.length}</span>${q.k==='l'?`<h3>Welches Wort fehlt?</h3><p class="gap" lang="sv">${esc(q.pre)}<span aria-label="Lücke">_____</span>${esc(q.post)}</p><p class="mut">${esc(q.de)}</p><form id="qf" class="card" style="margin:0;gap:12px">${x.field('qa','Fehlendes Wort')}<button class="btn">Prüfen</button></form>`
        :`<h3>${esc(q.q)}</h3><div class="opts">${(q.k==='r'?['Stimmt','Stimmt nicht']:mix(q.a)).map(a=>`<button data-a="${esc(a)}">${esc(a)}</button>`).join('')}</div>`}<div id="qr"></div></div>`;
      const end=(good,sol)=>{if(good)ok++;{const l=q.k==='l',v=l?q.pre+q.a+q.post:sol;(good?x.yay:x.nix)((l?'m:':'de:')+v,v)}if(i===qs.length)keep(ok);$('#qr').innerHTML=`<div class="ans ${good?'':'bad'}" role="status">${good?'<b>Richtig!</b>':`Richtig ist: <b>${esc(sol)}</b>`}</div><button class="btn" id="qn" style="margin-top:12px">${i<qs.length?'Weiter':'Fertig'}</button>`;$('#qn').onclick=next;$('#qr').scrollIntoView({block:'nearest'})};
      if(q.k==='l'){x.bindKeys();$('#qf').onsubmit=e=>{e.preventDefault();const v=$('#qa').value;if(!v.trim())return;$('#qf .btn').disabled=true;$('#qa').readOnly=true;end(norm(v)===norm(q.a),q.a)}}
      else{const sol=q.k==='r'?(q.a?'Stimmt':'Stimmt nicht'):q.a[0];$$('[data-a]',el).forEach(b=>b.onclick=()=>{$$('[data-a]',el).forEach(o=>{o.disabled=true;if(o.dataset.a===sol)o.classList.add('yes')});if(b.dataset.a!==sol)b.classList.add('no');end(b.dataset.a===sol,sol)})}
    };next()}

  /* Abspielgerät */
  const mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
  const deck=()=>`<div class="deck"><button class="ic play" id="dp" aria-label="Abspielen">${ic('play')}</button><div class="dk"><input type="range" id="ds" min="0" max="100" step="0.1" value="0" aria-label="Stelle im Audio"><div class="row"><button class="btn line sm" id="db">5 Sekunden zurück</button><button class="btn line sm" id="dl" aria-pressed="false">Langsamer</button><span class="mut" id="dt"></span></div></div></div>`;
  let dk=null;
  async function bindDeck(k,mark,heard){
    const me=dk={a:new Audio()},a=me.a;a.preload='auto';a.preservesPitch=true;let slow=false;
    try{const b=await clip(k);if(dk!==me)return;a.src=me.url=URL.createObjectURL(b)}catch{toast('Das Audio konnte nicht geladen werden.');return}
    const dur=()=>A[k][2]/6000,ui=()=>{const s=$('#ds');if(!s||dk!==me)return;s.value=a.currentTime/dur()*100;$('#dt').textContent=`${mmss(a.currentTime)} / ${mmss(dur())}`;$('#dp').innerHTML=ic(a.paused?'play':'pause');$('#dp').setAttribute('aria-label',a.paused?'Abspielen':'Pause');
      if(mark){const o=A[k][3];let n=-1;if(!a.paused)for(let i=0;i<o.length;i+=2)if(a.currentTime>=o[i]/6000-.05)n=i/2;mark(n)}};
    for(const e of['timeupdate','play','pause','ended'])a.addEventListener(e,ui);
    a.addEventListener('ended',()=>heard?.());
    $('#dp').onclick=()=>{stop();if(a.paused){a.playbackRate=slow?.72:1;a.play().catch(()=>toast('Das Audio konnte nicht abgespielt werden.'))}else a.pause()};
    $('#ds').oninput=e=>{a.currentTime=e.target.value/100*dur()};$('#db').onclick=()=>{a.currentTime=Math.max(0,a.currentTime-5)};
    $('#dl').onclick=e=>{slow=!slow;a.playbackRate=slow?.72:1;e.target.setAttribute('aria-pressed',slow)};ui();
  }
  function quiet(){if(dk){dk.a?.pause();if(dk.url)URL.revokeObjectURL(dk.url);dk=null}closeSheet()}

  /* Antippbare Wörter */
  const tap=(sv,de,src)=>`<span class="tap" lang="sv" data-de="${esc(de)}" data-sv="${esc(sv)}" data-src="${src}">${sv.split(/([\p{L}\d]+(?:-[\p{L}\d]+)*)/u).map((t,i)=>i%2?`<span class="w" role="button" tabindex="0">${esc(t)}</span>`:esc(t)).join('')}</span>`;
  function lookup(ws,i){
    const t=ws.map(norm),hit=[],seen=new Set,add=w=>{if(!seen.has(w.id)){seen.add(w.id);hit.push(w)}};let span=null;
    for(let n=4;n>1;n--)for(let a=Math.max(0,i-n+1);a<=i&&a+n<=t.length;a++){const l=FM.get(t.slice(a,a+n).join(' '));if(l){l.forEach(add);span??=[a,a+n]}}
    (FM.get(t[i])||[]).forEach(add);let g=C.gloss[C.forms[t[i]]];
    if(!hit.length&&!g&&/s$/.test(t[i])){const k=t[i].slice(0,-1);(FM.get(k)||[]).forEach(add);g=C.gloss[C.forms[k]]} // Genitiv: skolans, mammas
    return{hit:hit.slice(0,4),gl:g&&!hit.some(w=>w.sv===g.sv)?g:null,name:C.names.includes(t[i])||C.names.includes(t[i].replace(/s$/,'')),span}}
  const sheet=()=>$('#sheet');
  function closeSheet(){const s=sheet();if(s&&!s.hidden){s.hidden=true;s.innerHTML='';$$('.w.on').forEach(e=>e.classList.remove('on'))}}
  function tapped(el){
    const box=el.closest('.tap'),W=$$('.w',box),i=W.indexOf(el),r=lookup(W.map(e=>e.textContent),i),{sv,de,src}=box.dataset;
    $$('.w.on').forEach(e=>e.classList.remove('on'));(r.span?W.slice(...r.span):[el]).forEach(e=>e.classList.add('on'));
    const row=w=>{const k=S().kn[w.id]?.on,c=k?{st:'rev'}:S().cards[w.id];return`<div class="mean">${pic(w.im)}<div class="mt"><b lang="sv">${esc(full(w))}</b> <span class="ipa">${w.ipa?`[${esc(w.ipa)}]`:''}</span><p>${esc(w.de)}</p><p class="mut">Schon in deiner Sammlung${c?c.st==='rev'?', gelernt':', gerade in Arbeit':', noch nicht gelernt'}</p></div><div class="ma">${x.playBtn('w:'+w.id,'sm')}${c?'':`<button class="btn line sm" data-ln="${esc(w.id)}">Jetzt lernen</button>`}<button class="btn line sm" data-word="${esc(w.id)}">Ansehen</button></div></div>`};
    const gl=r.gl?`<div class="mean">${pic(r.gl.im)}<div class="mt"><b lang="sv">${esc(full(r.gl))}</b> <span class="ipa">[${esc(r.gl.ipa)}]</span><p>${esc(r.gl.de)}</p></div><div class="ma">${x.playBtn('g:'+r.gl.sv,'sm')}<button class="btn sm" id="addw">Zur Sammlung hinzufügen</button></div></div>`:'';
    const s=sheet();s.innerHTML=`<div class="shin"><button class="ic sm" id="shx" aria-label="Schließen">${ic('x')}</button>${r.hit.map(row).join('')}${gl}${!r.hit.length&&!gl?`<div class="mean"><div class="mt"><b lang="sv">${esc(el.textContent)}</b><p>${r.name?'Das ist ein Name.':/^\d+$/.test(el.textContent)?'Das ist eine Zahl.':'Für dieses Wort gibt es noch keine Übersetzung.'}</p></div>${r.name||/^\d+$/.test(el.textContent)?'':`<div class="ma"><button class="btn line sm" id="self">Selbst eintragen</button></div>`}</div>`:''}<div class="mean sent">${x.playBtn(src,'sm')}<div class="mt"><span class="mut">Ganzer Satz</span><p>${esc(de)}</p></div></div></div>`;
    s.hidden=false;$('#shx').onclick=closeSheet;
    $$('[data-ln]',s).forEach(b=>b.onclick=()=>{learnNow(b.dataset.ln);tapped(el)});
    $('#addw')?.addEventListener('click',()=>{const g=r.gl;addOwn({sv:g.sv,f:g.f,pos:g.pos,ipa:g.ipa,de:g.de,im:g.im,ex:sv,exde:de,au:'g:'+g.sv,as:src,th:'Aus Texten'});forms();toast(`„${g.sv}“ ist jetzt in deiner Sammlung.`);tapped(el)});
    $('#self')?.addEventListener('click',()=>x.ownForm({sv:el.textContent.toLowerCase(),ex:sv,exde:de}));
    if(S().set.autoplay)play(r.hit[0]?'w:'+r.hit[0].id:r.gl?'g:'+r.gl.sv:'',true);
  }
  document.addEventListener('click',e=>{const w=e.target.closest('.tap .w');if(w)tapped(w);else if(e.target.isConnected&&!e.target.closest('#sheet'))closeSheet()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet();if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.tap .w')){e.preventDefault();tapped(e.target)}});

  /* Hören */
  let open=null,tr=null;
  function hoeren(){
    quiet();drawNav('hoeren');if(open)return piece(open);if(tr)return train();
    const d=dayAudio(),t=today();
    main.innerHTML=`<div class="wrap"><h1>Hören</h1><div class="feat">${pic(d.im,'xl')}<div><span class="tag">${t.h?'Heute schon gehört':'Dein Audio für heute'}</span><h2 lang="sv">${esc(d.t)}</h2><p class="mut">${esc(d.kind)}, ${d.lv}, ${mmss(A['h:'+d.id][2]/6000)} Minuten, ${d.q.length} Aufgaben</p><button class="btn" data-open="${d.id}">${t.h?'Noch einmal hören':'Anhören'}</button></div></div>
    <div class="feat two">${pic('👂')}<div><h3>Einzelne Sätze verstehen</h3><p class="mut">Ein Satz, drei Bedeutungen. ${x.W().filter(w=>w.ex&&A['s:'+w.id]).length} Sätze aus deinem Wortschatz, so viele du magst.</p></div><button class="btn line" id="tr">Üben</button></div>
    <section class="sec">${picks(H,'hoer')}${group(H,'hoer',h=>`${h.kind}, ${mmss(A['h:'+h.id][2]/6000)}`)}</section></div>`;
    $$('[data-open]').forEach(b=>b.onclick=()=>{open=b.dataset.open;hoeren();scrollTo(0,0)});bindPicks(hoeren);$('#tr').onclick=()=>{tr={n:0,ok:0,last:[]};train()};
  }
  const lineRow=(k,i,sv,de,name)=>`<div class="ln" data-i="${i}">${x.playBtn(k+'#'+i,'sm')}<div>${name?`<span class="tag">${esc(name)}</span>`:''}<p>${tap(sv,de,k+'#'+i)}</p><p class="mut de">${esc(de)}</p></div></div>`;
  const markLine=n=>$$('.ln').forEach((e,i)=>e.classList.toggle('now',i===n));
  function piece(id){
    const h=H.find(h=>h.id===id),k='h:'+id,names=[...new Set(h.l.map(l=>l[0]))];
    main.innerHTML=`<div class="wrap" style="max-width:820px"><div class="top"><button class="ic" id="bk" aria-label="Zurück">${ic('back')}</button><span class="mut">${esc(h.kind)}, ${h.lv}</span></div><div class="ph">${pic(h.im,'xl')}<div><h1 lang="sv">${esc(h.t)}</h1><p class="mut">${names.length>1?'Es sprechen: '+names.map(esc).join(' und ')+'. ':''}Hör erst zu, so oft du möchtest, und löse dann die Aufgaben. Den Text siehst du danach.</p></div></div>${deck()}<div id="qz"><button class="btn" id="go">Zu den Aufgaben</button></div><div id="tx"></div><div class="row" style="margin-top:20px"><button class="btn line sm" id="dn"></button></div></div>`;
    $('#bk').onclick=()=>{open=null;hoeren()};bindDeck(k,markLine,()=>{const s=S().hoer[id];if(!s?.hl){S().hoer[id]={n:0,...s,hl:Date.now(),last:Date.now()};save()}});
    const text=()=>{$('#tx').innerHTML=`<section class="sec"><div class="row" style="justify-content:space-between"><h2>Text zum Mitlesen</h2><button class="btn line sm" id="hd" aria-pressed="false">Übersetzung zeigen</button></div><p class="mut">Tippe auf ein Wort, um es nachzuschlagen.</p><div class="lns">${h.l.map((l,i)=>lineRow(k,i,l[1],l[2],l[0])).join('')}</div></section>`;$('#hd').onclick=e=>{const on=$('.lns').classList.toggle('showde');e.target.textContent=on?'Übersetzung ausblenden':'Übersetzung zeigen';e.target.setAttribute('aria-pressed',on)}};
    $('#go').onclick=()=>quiz($('#qz'),h.q,ok=>{
      $('#qz').innerHTML=`<div class="ans" role="status"><b>${ok} von ${h.q.length} richtig.</b> ${ok===h.q.length?'Du hast alles verstanden.':'Hör es mit dem Text noch einmal an.'}</div>`;text()},ok=>{finish('hoer','h',id,{ok,of:h.q.length});tickBtn('hoer','h',id)});tickBtn('hoer','h',id);
    if(isDone(S().hoer[id])){$('#go').insertAdjacentHTML('afterend',' <button class="btn line" id="st">Text zeigen</button>');$('#st').onclick=()=>{$('#st').remove();text()}}
  }
  function train(){
    const all=x.W().filter(w=>w.ex&&w.exde&&A['s:'+w.id]&&w.ex.split(' ').length>2),L0=learned().filter(w=>all.includes(w)),pool=(L0.length>=12?L0:all.filter(okLv())).filter(w=>!tr.last.includes(w.id)),w=pool[Math.floor(Math.random()*pool.length)];
    tr.last=[...tr.last,w.id].slice(-8);tr.n++;
    const len=w.exde.length,o=all.filter(v=>v.exde!==w.exde&&v.exde.endsWith(w.exde.at(-1))).sort((a,b)=>Math.abs(a.exde.length-len)-Math.abs(b.exde.length-len)).slice(0,24),opts=mix([w.exde,...mix(o).slice(0,2).map(v=>v.exde)]);
    main.innerHTML=`<div class="wrap" style="max-width:760px"><div class="top"><button class="ic" id="bk" aria-label="Beenden">${ic('x')}</button><span class="mut">${tr.ok} von ${tr.n-1} richtig</span></div><div class="card"><div class="q"><span class="tag">Was hast du gehört?</span>${x.playBtn('s:'+w.id,'xl')}</div><div class="opts">${opts.map(t=>`<button data-a="${esc(t)}">${esc(t)}</button>`).join('')}</div><div id="qr"></div></div></div>`;
    play('s:'+w.id,true);$('#bk').onclick=()=>{tr=null;hoeren()};
    $$('[data-a]').forEach(b=>b.onclick=()=>{const good=b.dataset.a===w.exde;if(good)tr.ok++;(good?x.yay:x.nix)('s:'+w.id,w.ex);$$('[data-a]').forEach(o=>{o.disabled=true;if(o.dataset.a===w.exde)o.classList.add('yes')});if(!good)b.classList.add('no');
      $('#qr').innerHTML=`<div class="ex">${x.playBtn('s:'+w.id)}<div><p>${tap(w.ex,w.exde,'s:'+w.id)}</p></div></div><button class="btn" id="qn" style="margin-top:14px">Nächster Satz</button>`;$('#qn').onclick=train;$('#qr').scrollIntoView({block:'nearest'})});
  }

  /* Lesen */
  let topen=null;
  function lesen(){
    quiet();drawNav('lesen');if(topen)return text(topen);const d=dayText(),t=today();
    main.innerHTML=`<div class="wrap"><h1>Lesen</h1><div class="feat">${pic(d.im,'xl')}<div><span class="tag">${t.l?'Heute schon gelesen':'Vorschlag für heute'}</span><h2 lang="sv">${esc(d.t)}</h2><p class="mut">${esc(d.td)}, ${d.lv}</p><button class="btn" data-open="${d.id}">Lesen</button></div></div><section class="sec">${picks(L,'les')}${group(L,'les',t=>t.td)}</section></div>`;
    $$('[data-open]').forEach(b=>b.onclick=()=>{topen=b.dataset.open;lesen();scrollTo(0,0)});bindPicks(lesen);
  }
  function text(id){
    const t=L.find(t=>t.id===id),k='r:'+id;let n=0;
    main.innerHTML=`<div class="wrap" style="max-width:820px"><div class="top"><button class="ic" id="bk" aria-label="Zurück">${ic('back')}</button><span class="mut">${esc(t.td)}, ${t.lv}</span></div><div class="ph">${pic(t.im,'xl')}<div><h1 class="ln" lang="sv">${esc(t.t)}</h1><p class="mut">Tippe auf ein Wort: Du siehst die Übersetzung und kannst es in deine Sammlung aufnehmen.</p></div></div>${deck()}
    <article class="read">${t.p.map(p=>`<p>${p.map(s=>`<span class="ln">${tap(s[0],s[1],k+'#'+ ++n)}</span>`).join(' ')}</p><p class="mut de">${esc(p.map(s=>s[1]).join(' '))}</p>`).join('')}</article><div class="row"><button class="btn line" id="hd" aria-pressed="false">Übersetzung zeigen</button></div><section class="sec" id="qz"><button class="btn" id="go" style="justify-self:start">Fragen zum Text</button></section><div class="row" style="margin-top:20px"><button class="btn line sm" id="dn"></button></div></div>`;
    $('#bk').onclick=()=>{topen=null;lesen()};bindDeck(k,markLine);
    $('#hd').onclick=e=>{const on=$('.read').classList.toggle('showde');e.target.textContent=on?'Übersetzung ausblenden':'Übersetzung zeigen';e.target.setAttribute('aria-pressed',on)};
    $('#go').onclick=()=>quiz($('#qz'),t.q,ok=>{$('#qz').innerHTML=`<div class="ans" role="status"><b>${ok} von ${t.q.length} richtig.</b></div><button class="btn line" id="nt" style="justify-self:start">Alle Texte</button>`;$('#nt').onclick=()=>{topen=null;lesen();scrollTo(0,0)}},ok=>{finish('les','l',id,{ok,of:t.q.length});tickBtn('les','l',id)});tickBtn('les','l',id);
  }
  return{hoeren,lesen,quiet,forms,tap,mix,dayAudio,dayText,home:()=>{open=topen=tr=null}};
}

// Einstufungstest: findet schnell heraus, welche Wörter und Grammatiklektionen schon bekannt sind.
// Gespeichert wird erst, wenn das Ergebnis übernommen wird.
export function einstufung(x){
  const{$,$$,esc,ic,pic,main,norm,dist,G,GR,play,playBtn,drawNav,today,save,toast,LV,FELDER,isNew,full,senses,reset}=x;
  const S=()=>x.S(),mix=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
  const NAME=Object.fromEntries(FELDER.map(f=>[f[0],f[1]])),wl=n=>`${n} ${n===1?'Wort':'Wörter'}`;
  let rw=null,rg=null; // laufender Test für Wörter und Grammatik

  function offer(){const t=S().test;if(t.x||t.w&&t.g)return'';
    return`<div class="note offer"><div><b>Kannst du schon etwas Schwedisch?</b><p>Der Einstufungstest findet heraus, was du nicht mehr lernen musst.</p></div><div class="row">${t.w?'':'<a class="btn" href="#test">Wörter testen</a>'}${t.g?'':`<a class="btn ${t.w?'':'line'}" href="#gtest">Grammatik testen</a>`}<button class="btn line" id="e-x">Ausblenden</button></div></div>`}

  const top=(n,p,end)=>`<div class="top"><button class="ic" id="e-q" aria-label="Test abbrechen">${ic('x')}</button><div class="bar"><i style="width:${p*100}%"></i></div>${end?`<button class="btn line sm" id="e-end">Jetzt auswerten</button>`:`<span class="mut">${n}</span>`}</div>`;
  const intro=(nav,h,ps,go,back)=>{drawNav(nav);main.innerHTML=`<div class="wrap" style="max-width:760px"><div class="top"><a class="ic" href="${back}" aria-label="Zurück">${ic('back')}</a><span class="mut">Einstufungstest</span></div><div class="card"><h1>${h}</h1>${ps.map(p=>`<p>${p}</p>`).join('')}<div class="row"><button class="btn" id="e-go">Test beginnen</button></div></div></div>`;$('#e-go').onclick=go};
  const leave=h=>{let sure=false;$('#e-q').onclick=()=>{if(!sure){sure=true;toast('Noch einmal tippen, um den Test abzubrechen. Es wird nichts gespeichert.');return}rw=rg=null;location.hash=h}};

  /* ---------- Wörter ---------- */
  // Ähnelt ein Wort dem deutschen, verrät es sich selbst und sagt wenig über das Themenfeld.
  const alike=w=>senses(w).some(d=>{const a=norm(w.sv),b=norm(d).replace(/^sich /,'');return dist(a,b)<=Math.max(1,Math.floor(Math.max(a.length,b.length)*.4))});
  const de=w=>w.de;
  function level(lv){
    const q=[];for(const[k]of FELDER){const l=x.W().filter(w=>w.lv===lv&&w.tf===k&&isNew(w));if(!l.length)continue;
      // Gefragt wird aus der hinteren, schwereren Hälfte eines Feldes.
      const h=l.slice(Math.floor(l.length/2)),c=mix(h.filter(w=>!alike(w))),p=[...c,...mix(h.filter(w=>!c.includes(w))),...mix(l.filter(w=>!h.includes(w)))].slice(0,l.length<6?1:2);
      q.push({k,l,p})}
    return mix(q)}
  function choices(w){const mine=new Set(senses(w)),near=new Set([...w.syn,...w.rel].map(a=>a[0])),out=[];
    const ok=o=>o!==w&&!o.own&&!near.has(o.id)&&!senses(o).some(s=>mine.has(s))&&!out.some(v=>senses(v).some(s=>senses(o).includes(s)));
    for(const f of[o=>o.lv===w.lv&&o.pos===w.pos,o=>o.pos===w.pos,()=>true])for(const o of mix(x.W().filter(f))){if(out.length===3)break;if(ok(o))out.push(o)}
    return mix([w,...out])}
  const start=i=>{const f=level(LV[i]);rw.i=i;rw.lv=LV[i];rw.g=f;rw.res[LV[i]]={f,n:0,ok:0};rw.q=[...f.map(g=>({g,j:0}))];rw.at='q'};
  function words(){
    drawNav('lexikon');if(rw)return draw();
    const n=x.W().filter(w=>!w.own&&isNew(w)).length;
    if(!n)return main.innerHTML=`<div class="wrap" style="max-width:760px"><div class="top"><a class="ic" href="#lexikon" aria-label="Zurück">${ic('back')}</a></div><div class="card"><h1>Keine neuen Wörter mehr</h1><p>Du hast schon alle Wörter gelernt, begonnen oder abgehakt.</p></div></div>`;
    intro('lexikon','Welche Wörter kennst du schon?',['Du siehst schwedische Wörter und wählst die passende Bedeutung. Aus jedem Themenfeld kommen ein bis zwei schwerere Wörter dran, erst aus A1, dann aus A2 und B1.','Kennst du ein Wort nicht, tippe auf „Weiß ich nicht“ und rate nicht. Pro Niveau dauert es etwa drei Minuten.','Am Ende siehst du alle Wörter, die du vermutlich kennst, und entscheidest selbst, welche abgehakt werden.'],
      ()=>{rw={res:{}};let i=0;while(i<LV.length-1&&!level(LV[i]).length)i++;start(i);draw();scrollTo(0,0)},'#lexikon');
  }
  function draw(){return rw.at==='q'?ask():rw.at==='lv'?between():rw.at==='done'?finished():result()}
  function ask(){
    const r=rw.res[rw.lv];
    // Wer auf einem Niveau fast nichts weiß, muss es nicht zu Ende raten.
    if(!rw.q.length||r.n>=12&&r.ok<=r.n*.25){rw.at=r.ok>=r.n*.5&&LV[rw.i+1]&&level(LV[rw.i+1]).length?'lv':'res';return draw()}
    const{g,j}=rw.q[0],w=g.p[j],left=rw.q.length;
    main.innerHTML=`<div class="wrap">${top('',r.n/(r.n+left),true)}<div class="card"><div class="q"><span class="tag">${rw.lv}: Was heißt das?</span><span class="big" lang="sv">${esc(full(w))}</span>${playBtn('w:'+w.id)}</div><div class="opts">${choices(w).map(o=>`<button data-a="${esc(o.id)}">${esc(de(o))}</button>`).join('')}<button data-a="" class="idk">Weiß ich nicht</button></div></div></div>`;
    leave('#lexikon');$('#e-end').onclick=()=>{rw.at='res';draw();scrollTo(0,0)};
    if(S().set.autoplay)play('w:'+w.id,true);
    $$('[data-a]').forEach(b=>b.onclick=()=>{const ok=b.dataset.a===w.id;rw.q.shift();r.n++;if(ok){r.ok++;(g.ok??=[]).push(w.id);if(g.p[j+1])rw.q.splice(Math.min(rw.q.length,8),0,{g,j:j+1});else g.all=true}else g.miss=w.id;ask();scrollTo(0,0)});
  }
  function between(){
    const r=rw.res[rw.lv],n=LV[rw.i+1];
    main.innerHTML=`<div class="wrap">${top('',1)}<div class="card"><h1>${r.ok} von ${r.n} richtig</h1><p>Von ${rw.lv} kennst du schon einiges. Möchtest du auch die Wörter aus ${n} testen?</p><div class="row"><button class="btn" id="e-n">Weiter mit ${n}</button><button class="btn line" id="e-r">Ergebnis ansehen</button></div></div></div>`;
    leave('#lexikon');$('#e-n').onclick=()=>{start(rw.i+1);draw();scrollTo(0,0)};$('#e-r').onclick=()=>{rw.at='res';draw();scrollTo(0,0)};
  }
  function result(){
    const L=Object.entries(rw.res).filter(([,r])=>r.n);
    // Vorgeschlagen werden ganze Felder, wenn alles richtig war, sonst nur die einzeln gewussten Wörter.
    if(!rw.sel){rw.sel=new Set;for(const[,r]of L)for(const g of r.f)for(const w of g.l)if(g.all||g.ok?.includes(w.id))rw.sel.add(w.id)}
    const sel=rw.sel,cnt=g=>g.l.filter(w=>sel.has(w.id)).length,ok=L.reduce((a,[,r])=>a+r.ok,0),n=L.reduce((a,[,r])=>a+r.n,0);
    main.innerHTML=`<div class="wrap"><div class="top"><button class="ic" id="e-q" aria-label="Test abbrechen">${ic('x')}</button><span class="mut">Einstufungstest</span></div><h1 style="margin-top:16px">Dein Ergebnis</h1><p style="margin:12px 0">${n?`${ok} von ${n} richtig. Waren alle Fragen zu einem Themenfeld richtig, ist es ganz ausgewählt. Klapp ein Feld auf und tippe Wörter an, um sie an- oder abzuwählen.`:'Du hast noch keine Frage beantwortet.'}</p>
    ${L.map(([lv,r])=>`<h2 class="gh">${lv}</h2>${r.f.filter(g=>g.ok||g.miss).map((g,i)=>`<details class="cl ef" data-g="${lv}/${g.k}"><summary><span>${esc(NAME[g.k])}</span><span class="chip ${g.all?'ok':''}" data-c>${cnt(g)} von ${g.l.length}</span></summary><div class="row" style="margin-bottom:12px"><button class="btn line sm" data-all="1">Alle auswählen</button><button class="btn line sm" data-all="">Keins</button></div><div class="wch">${g.l.map(w=>`<button data-w="${esc(w.id)}" aria-pressed="${sel.has(w.id)}"><b lang="sv">${esc(full(w))}</b><small>${esc(w.de)}</small></button>`).join('')}</div></details>`).join('')}`).join('')}
    <div class="say"><div class="row"><button class="btn" id="e-ok"></button><button class="btn line" id="e-no">Verwerfen</button></div></div></div>`;
    const sum=()=>{const b=$('#e-ok');b.textContent=sel.size?`${wl(sel.size)} abhaken`:'Fertig, nichts abhaken'};sum();leave('#lexikon');
    $$('.ef').forEach(d=>{const[lv,k]=d.dataset.g.split('/'),g=rw.res[lv].f.find(f=>f.k===k),up=()=>{$('[data-c]',d).textContent=`${cnt(g)} von ${g.l.length}`;$('[data-c]',d).classList.toggle('ok',cnt(g)===g.l.length);$$('[data-w]',d).forEach(b=>b.setAttribute('aria-pressed',sel.has(b.dataset.w)));sum()};
      $$('[data-w]',d).forEach(b=>b.onclick=()=>{const id=b.dataset.w;sel.has(id)?sel.delete(id):sel.add(id);up()});
      $$('[data-all]',d).forEach(b=>b.onclick=()=>{for(const w of g.l)b.dataset.all?sel.add(w.id):sel.delete(w.id);up()})});
    $('#e-no').onclick=()=>{rw=null;location.hash='#lexikon';toast('Verworfen. Es wurde nichts abgehakt.')};
    $('#e-ok').onclick=()=>{const t=Date.now();for(const id of sel)S().kn[id]={on:true,last:t};S().test.w=t;save();reset();rw.at='done';draw();scrollTo(0,0)};
  }
  function finished(){
    const n=rw.sel.size,ids=[...rw.sel];
    main.innerHTML=`<div class="wrap"><div class="card"><div class="q"><h1>${n?`${wl(n)} abgehakt`:'Alles klar!'}</h1><p>${n?'Sie werden nicht mehr eingeführt oder abgefragt.':'Du fängst ganz von vorn an.'}</p></div><div class="row" style="justify-content:center"><a class="btn" href="#heute">Weiter zum Lernen</a>${S().test.g?'':'<a class="btn line" href="#gtest">Grammatik testen</a>'}${n?'<button class="btn line" id="e-u">Rückgängig machen</button>':''}</div></div></div>`;
    rw=null;$('#e-u')?.addEventListener('click',()=>{const t=Date.now();for(const id of ids)S().kn[id]={on:false,last:t};delete S().test.w;save();reset();location.hash='#lexikon';toast('Die Haken sind wieder entfernt.')});
  }

  /* ---------- Grammatik, einmalig ---------- */
  function gram(){
    drawNav('grammatik');if(S().test.g){location.replace('#grammatik');return}if(rg)return gdraw();
    intro('grammatik','Welche Grammatik kannst du schon?',['Zu jeder Lektion kommen zwei bis drei Lückensätze. Sind alle richtig, gilt die Lektion als bekannt und kommt nicht mehr als Tageslektion dran.','Weißt du etwas nicht, tippe auf „Weiß ich nicht“ und rate nicht. Der Test hört von selbst auf, wenn es zu schwer wird, und du kannst jederzeit auswerten.','Diesen Test gibt es einmal. Brichst du ihn ab oder verwirfst du das Ergebnis, kannst du ihn später noch machen.'],
      ()=>{rg={l:G.filter(g=>!GR.good(S().gram[g.id])).map(g=>({g,p:mix(g.g.filter(v=>v[4].length)).slice(0,g.g.some(v=>v[4].length>1)?2:3),n:0,ok:0})),i:0,miss:0};gdraw();scrollTo(0,0)},'#grammatik');
  }
  function gdraw(){
    const e=rg.l[rg.i];if(rg.end||!e||rg.miss>=4)return gresult();
    const[pre,a,post,d,o]=e.p[e.n];
    main.innerHTML=`<div class="wrap">${top('',rg.i/rg.l.length,true)}<div class="card"><div class="q"><span class="tag">${e.g.lv}: Was passt in die Lücke?</span><p class="gap" lang="sv" style="font-size:clamp(24px,4vw,32px)">${esc(pre)}<span aria-label="Lücke">_____</span>${esc(post)}</p><p class="mut">${esc(d)}</p></div><div class="opts">${mix([a,...o]).map(v=>`<button lang="sv" data-a="${esc(v)}">${esc(v)}</button>`).join('')}<button class="idk" data-n>Weiß ich nicht</button></div></div></div>`;
    leave('#grammatik');$('#e-end').onclick=()=>{rg.end=true;gdraw();scrollTo(0,0)};
    const next=ok=>{e.n++;if(ok)e.ok++;if(!ok){rg.miss++;rg.i++}else if(e.n===e.p.length){e.good=true;rg.miss=0;rg.i++}gdraw();scrollTo(0,0)};
    $$('.opts button').forEach(b=>b.onclick=()=>next(b.dataset.a===a));
  }
  function gresult(){
    const T=rg.l.filter(e=>e.good||e.n>e.ok),sel=rg.sel??=new Set(T.filter(e=>e.good).map(e=>e.g.id));
    main.innerHTML=`<div class="wrap"><div class="top"><button class="ic" id="e-q" aria-label="Test abbrechen">${ic('x')}</button><span class="mut">Einstufungstest</span></div><h1 style="margin-top:16px">Dein Ergebnis</h1><p style="margin:12px 0">${T.length?'Lektionen mit Haken kannst du schon. Nimm den Haken weg, wenn du eine trotzdem lernen möchtest.':'Du hast noch keine Lektion zu Ende getestet.'}</p>
    ${LV.map(l=>{const g=T.filter(e=>e.g.lv===l);return g.length?`<h2 class="gh">${l}</h2><div class="set">${g.map(e=>`<label><span class="t">${GR.nr(e.g.id)}. ${esc(e.g.t)}<small>${e.good?'alles richtig':'noch nicht sicher'}</small></span><input type="checkbox" data-l="${e.g.id}" ${sel.has(e.g.id)?'checked':''}></label>`).join('')}</div>`:''}).join('')}
    <div class="say"><div class="row"><button class="btn" id="e-ok"></button><button class="btn line" id="e-no">Verwerfen</button></div></div></div>`;
    const sum=()=>$('#e-ok').textContent=sel.size?`${sel.size} ${sel.size===1?'Lektion':'Lektionen'} überspringen`:'Fertig, nichts überspringen';sum();leave('#grammatik');
    $$('[data-l]').forEach(c=>c.onchange=()=>{c.checked?sel.add(c.dataset.l):sel.delete(c.dataset.l);sum()});
    $('#e-no').onclick=()=>{rg=null;location.hash='#grammatik';toast('Verworfen. Du kannst den Test später machen.')};
    $('#e-ok').onclick=()=>{const t=Date.now();for(const e of rg.l)if(sel.has(e.g.id)){const of=e.p.length;S().gram[e.g.id]={n:S().gram[e.g.id]?.n||0,ok:of,of,last:t,p:1}}
      S().test.g=t;const d=today();if(sel.has(d.gid))delete d.gid;const n=sel.size;rg=null;save();location.hash='#grammatik';toast(n?`${n} ${n===1?'Lektion gilt':'Lektionen gelten'} jetzt als bekannt.`:'Alles klar, du beginnst mit der ersten Lektion.')};
  }
  return{offer,words,gram};
}

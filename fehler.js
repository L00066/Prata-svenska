// Fehlerheft: merkt sich eigene Fehler aus Gespräch, Grammatik und Aussprache und legt sie in wachsenden Abständen wieder vor.
// k: s Satz, a Wort für die Aussprache. st zählt die richtigen Wiederholungen, nach vier ist ein Eintrag geschafft. x: vom Nutzer entfernt.
export function fehler(x){
  const{$,$$,esc,ic,main,norm,drawNav,save,playBtn,tap,GR,dayStart,DAY}=x,S=()=>x.S(),NEXT=[1,3,7,16],FULL=NEXT.length;
  const clean=t=>String(t||'').replace(/[[\]|]/g,' ').replace(/\s+/g,' ').trim(),later=n=>dayStart(dayStart()+n*DAY+DAY/2);
  function add({k='s',sv,p='',de='',me='',note=[],src,ids=[],w='',score}){
    sv=clean(sv);if(!sv||k==='s'&&norm(sv)===norm(me))return null;
    const o=S().fh,id=k+':'+norm(k==='a'?w:sv),old=o[id]&&!o[id].x?o[id]:null,t=Date.now();
    o[id]={k,sv,p,de:de||old?.de||'',me,note:note.map(String).slice(0,3),src,ids,...(w?{w,score}:{}),n:(old?.n||0)+1,ts:old?.ts||t,st:0,due:later(1),last:t};save();return id}
  const drop=id=>{if(S().fh[id]){S().fh[id]={x:1,last:Date.now()};save()}};
  const all=()=>Object.entries(S().fh).filter(([,e])=>!e.x).map(([id,e])=>({id,...e})),can=e=>e.k!=='a'||x.azOn();
  const open=()=>all().filter(e=>e.st<FULL).sort((a,b)=>a.due-b.due||a.ts-b.ts),ready=()=>open().filter(can),due=()=>ready().filter(e=>e.due<=Date.now());
  function rate(id,ok){const e=S().fh[id];if(!e||e.x)return;e.st=ok?e.st+1:0;e.due=later(ok?NEXT[e.st]||0:1);e.last=Date.now();save()}
  const task=e=>{const b={fid:e.id,p:e.p||e.sv,ids:e.ids?.length?e.ids:undefined,st:e.src,mem:(e.me?`<div>Damals hattest du: <s lang="sv">${esc(e.me)}</s></div>`:'')+e.note.map(t=>`<div>${esc(t)}</div>`).join('')};
    return e.k==='a'?{...b,k:'a',w:e.w,sv:e.sv,p:e.sv,de:'',mem:''}:e.de?{...b,k:'s',q:'Schreib auf Schwedisch',de:e.de}:{...b,k:'u',q:'Verbessere diesen Satz',src:e.me,de:''}};
  function session(l){
    const seen=new Set;main.innerHTML=`<div class="wrap" style="max-width:820px"><div class="top"><button class="ic" id="bk" aria-label="Zurück">${ic('back')}</button><span class="mut">Fehlerheft</span></div><section class="sec" id="gz" style="margin-top:14px"></section></div>`;
    $('#bk').onclick=()=>{x.halt();view();scrollTo(0,0)};
    GR.session({T:l.slice(0,x.kurz()?x.left():10).map(task),
      // Was falsch war, kommt am Ende der Runde noch einmal, zählt dann aber nicht mehr.
      each(q,r,T){if(r===null||seen.has(q.fid))return;seen.add(q.fid);rate(q.fid,r);x.count();if(!r)T.push({...q,st:'Noch einmal'})},
      done(ok,of,box){const n=due().length;box.innerHTML=`<div class="ans" role="status"><b>${ok} von ${of} richtig.</b> ${n?`Heute ${n===1?'wartet noch ein Eintrag':`warten noch ${n} Einträge`}.`:'Die richtigen kommen erst in ein paar Tagen wieder, die anderen morgen.'}</div><div class="row">${n?`<button class="btn ${x.kurz()?'line':''}" id="mo">Weiter üben</button>`:''}${x.kurz()?'<a class="btn" href="#heute">Zurück zu Heute</a>':''}<button class="btn line" id="al">Zum Fehlerheft</button></div>`;
        $('#mo')?.addEventListener('click',()=>session(due()));$('#al').onclick=()=>{view();scrollTo(0,0)}}});
    scrollTo(0,0)}
  const when=e=>{const d=Math.round((dayStart(e.due+DAY/4)-dayStart())/DAY);return d<=0?'heute fällig':d===1?'morgen dran':`in ${d} Tagen dran`};
  function row(e){const done=e.st>=FULL,k='m:'+e.sv;
    return`<div class="fe">${playBtn(k,'sm')}<div><p>${e.k==='a'?`<b lang="sv">${esc(e.w)}</b> <span class="mut">${e.score??''}${e.score!=null?' von 100':''}</span><br>`:''}${tap(e.sv,e.de,k)}</p>${e.de?`<p class="mut">${esc(e.de)}</p>`:''}${e.me?`<p class="mut">Du: <s lang="sv">${esc(e.me)}</s></p>`:''}${e.note.map(t=>`<p class="mut">${esc(t)}</p>`).join('')}
    <div class="row"><span class="chip ${done?'hi':''}">${done?'Geschafft':when(e)}</span><span class="mut">${esc(e.src)}${e.n>1?`, ${e.n} Mal`:''}</span><button class="tr" data-rm="${esc(e.id)}">Entfernen</button></div></div></div>`}
  function view(){
    drawNav('heute');const o=open(),d=due(),r=ready(),done=all().filter(e=>e.st>=FULL).sort((a,b)=>b.last-a.last),s=o.filter(e=>e.k==='s'),a=o.filter(e=>e.k==='a'),mute=a.length&&!x.azOn();
    main.innerHTML=`<div class="wrap" style="max-width:860px"><div class="top"><a class="ic" href="#heute" aria-label="Zurück">${ic('back')}</a></div><h1>Fehlerheft</h1>
    ${o.length||done.length?`<div class="feat two"><span class="pic" style="color:var(--redt)">${ic('heft')}</span><div><h3>${d.length?`${d.length} ${d.length===1?'Eintrag ist':'Einträge sind'} heute dran`:'Heute ist nichts fällig'}</h3><p class="mut">${d.length?x.kurz()?'Am kurzen Tag genügen drei Sätze.':'Höchstens zehn auf einmal.':r.length?`Der nächste Eintrag ist ${when(r[0])}. Du kannst trotzdem schon üben.`:'Neue Fehler aus Gespräch, Grammatik und Aussprache landen hier.'}</p></div>${r.length?`<button class="btn ${d.length?'':'line'}" id="go">Üben</button>`:''}</div>`:`<div class="card"><p>Noch leer. Verbessert dich Pelle im Gespräch, schreibst du in der Grammatik einen Satz falsch oder sprichst du ein Wort undeutlich aus, landet das hier. Ab dem nächsten Tag übst du es, bis es viermal richtig war.</p></div>`}
    ${s.length?`<section class="sec"><h2>Sätze <span class="mut">(${s.length})</span></h2>${s.map(row).join('')}</section>`:''}
    ${a.length?`<section class="sec"><h2>Aussprache <span class="mut">(${a.length})</span></h2>${mute?'<p class="mut">Üben kannst du diese Wörter, sobald Azure unter „Mehr“ wieder eingerichtet ist.</p>':''}${a.map(row).join('')}</section>`:''}
    ${done.length?`<section class="sec"><details class="cl"><summary>Geschafft (${done.length})</summary>${done.slice(0,100).map(row).join('')}</details></section>`:''}</div>`;
    $('#go')?.addEventListener('click',()=>session(d.length?d:r));
    $$('[data-rm]').forEach(b=>b.onclick=()=>{const y=scrollY;drop(b.dataset.rm);x.toast('Aus dem Fehlerheft entfernt.');view();scrollTo(0,y)});
  }
  return{add,drop,due,open,view,rate};
}

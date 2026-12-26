// Jeden Tag eine kleine Grammatiklektion: Regel, Beispiele und Aufgaben, möglichst mit Wörtern, die schon gelernt sind.
export function grammatik(x){
  const{$,$$,esc,ic,pic,main,norm,formsOf,G,A,play,drawNav,today,save,learned,LV,tap,check,notes,mix,same}=x;
  const S=()=>x.S(),B=Object.fromEntries(G.map(g=>[g.id,g])),PASS=.6;
  const good=s=>s&&s.ok/s.of>=PASS;
  const from=()=>Math.max(0,G.findIndex(g=>g.lv===S().set.level));
  // Lektion des Tages: die nächste offene. Sind alle geschafft, die mit dem schwächsten und ältesten Ergebnis.
  function daily(){
    const t=today();if(B[t.gid])return B[t.gid];const s=S().gram,l=[...G.slice(from()),...G.slice(0,from())];
    const n=l.find(g=>!good(s[g.id]))||[...G].sort((a,b)=>s[a.id].ok/s[a.id].of-s[b.id].ok/s[b.id].of||s[a.id].last-s[b.id].last)[0];t.gid=n.id;save();return n}
  const md=t=>esc(t).replace(/\*([^*]+)\*/g,'<b lang="sv">$1</b>');
  const word=t=>/^\p{L}+$/u.test(t||'');

  /* Aufgaben */
  let K=new Set;const know=()=>{K=new Set;for(const w of learned())for(const f of formsOf(w))for(const t of norm(f).split(' '))K.add(t)};
  const share=s=>{const t=norm(s).split(' ');return t.filter(v=>K.has(v)).length/t.length};
  // Bekannte Wörter zuerst; reichen sie nicht, helfen die häufigsten aus A1.
  const words=(f,n=6)=>{const l=learned().filter(w=>!w.own&&f(w)),m=l.length>=n?l:[...l,...x.W().filter(w=>w.lv==='A1'&&!l.includes(w)&&f(w)).slice(0,n*2)];return mix(m)};
  const forms=w=>w.f.split(',').map(v=>v.trim());
  const noun=w=>{const[a,b,c]=forms(w);return w.pos==='n'&&/^(en|ett) \p{L}+$/u.test(a)&&word(b)&&word(c)&&{art:a.split(' ')[0],sg:a.split(' ')[1],best:b,pl:c,de:w.de.split(/[,;(]/)[0].trim(),w}};
  const verb=w=>{const[a,b,c]=forms(w);return w.pos==='v'&&word(w.sv)&&word(a)&&word(b)&&word(c)&&a!==w.sv&&!['kunna','vilja','böra','ska','måste','bruka'].includes(w.sv)&&{pr:a,pt:b,su:c,de:w.de.split(/[,;(]/)[0].trim(),w}};
  const plb=n=>{const p=n.pl;return n.art==='ett'&&p===n.sg?n.best.replace(/et$/,'en'):/r$/.test(p)?p+'na':/n$/.test(p)?p+'a':null};
  const THING=['Zu Hause','Kleidung','Stadt und Unterwegs','Wohnen und Haushalt'],ADJ=[['stor','stort','stora','groß'],['ny','nytt','nya','neu'],['fin','fint','fina','schön'],['gammal','gammalt','gamla','alt'],['röd','rött','röda','rot'],['blå','blått','blå','blau'],['billig','billigt','billiga','billig']];
  const nouns=()=>words(noun).map(noun),things=()=>words(w=>noun(w)&&THING.includes(w.th)).map(noun),verbs=()=>words(verb).map(verb),adj=()=>ADJ[Math.floor(Math.random()*(ADJ.length))];
  const type=(q,pre,a,de,w)=>({k:'t',q,pre,a,post:'',de,snd:null,w}),pickN=(l,f,n=2)=>{const o=[];for(const v of l){const r=f(v);if(r)o.push(r);if(o.length===n)break}return o};
  const GEN={
    enett:()=>pickN(nouns(),n=>({k:'g',pre:'',a:n.art,post:' '+n.sg,de:n.de,o:[n.art==='en'?'ett':'en'],w:n.w})),
    best:()=>pickN(nouns(),n=>type('Häng den Artikel hinten an.',`${n.art} ${n.sg} → `,n.best,n.de,n.w)),
    plural:()=>pickN(nouns(),n=>type('Setz in die Mehrzahl.',`${n.art} ${n.sg} → två `,n.pl,n.de,n.w)),
    bestpl:()=>pickN(nouns(),n=>plb(n)&&type('Mehrzahl mit „die“ am Ende.',`${n.pl} → `,plb(n),n.de,n.w)),
    pres:()=>pickN(verbs(),v=>type('Setz das Verb in die Gegenwart.',`att ${v.w.sv} → jag `,v.pr,v.de,v.w)),
    past:()=>pickN(verbs(),v=>/(de|te)$/.test(v.pt)&&type('Setz das Verb in die Vergangenheit.',`jag ${v.pr} → jag `,v.pt,v.de,v.w)),
    strong:()=>pickN(verbs(),v=>!/(de|te)$/.test(v.pt)&&type('Setz das Verb in die Vergangenheit.',`jag ${v.pr} → jag `,v.pt,v.de,v.w)),
    perf:()=>pickN(verbs(),v=>type('Setz ins Perfekt.',`jag ${v.pr} → jag har `,v.su,v.de,v.w)),
    adj:()=>pickN(things(),n=>{const a=adj(),i=Math.random()<.35?2:n.art==='ett'?1:0,u=[...new Set(a.slice(0,3))];return n.pl!==n.sg&&{k:'g',pre:i===2?'två ':n.art+' ',a:a[i],post:' '+(i===2?n.pl:n.sg),de:`${a[3]} + ${n.de}`,o:u.filter(v=>v!==a[i]),w:n.w}}),
    min:()=>pickN(things(),n=>{const u=Math.random()<.5?['min','mitt','mina']:['din','ditt','dina'],i=Math.random()<.35?2:n.art==='ett'?1:0;return n.pl!==n.sg&&{k:'g',pre:'',a:u[i],post:' '+(i===2?n.pl:n.sg),de:`${u[0]==='min'?'mein':'dein'} + ${n.de}${i===2?' (mehrere)':''}`,o:u.filter((v,j)=>j!==i),w:n.w}}),
    densta:()=>pickN(things(),n=>{const a=adj(),b=plb(n),i=b&&Math.random()<.35?2:n.art==='ett'?1:0,u=['den','det','de'];return{k:'g',pre:'',a:u[i],post:` ${a[2]} ${i===2?b:n.best}`,de:`${a[3]} + ${n.de}`,o:u.filter((v,j)=>j!==i),w:n.w}})
  };
  const gap=([pre,a,post,de,o])=>({k:o.length?'g':'t',q:'Welches Wort fehlt?',pre,a,post,de,o,snd:'m:'+pre+a+post});
  function tasks(g){
    know();const by=f=>l=>mix(l).sort((a,b)=>f(b)-f(a)),gaps=by(v=>share(v[0]+v[1]+v[2]))(g.g);
    const gen=g.gen?GEN[g.gen]():[],pool=mix(g.s.map(i=>x.BY[i]).filter(w=>w&&K.has(norm(w.ex).split(' ')[0])&&share(w.ex)>=.99)).sort((a,b)=>(S().seen[a.id]||0)-(S().seen[b.id]||0)).map(w=>({sv:w.ex,de:w.exde,snd:'s:'+w.id,w}));
    const own=mix(g.o).map(([sv,de])=>({sv,de,snd:'m:'+sv})),build=[...pool.slice(0,2),...own,...mix(g.ex).map(([sv,de])=>({sv,de,snd:'m:'+sv}))];
    const old=mix(G.filter(o=>o!==g&&S().gram[o.id])).slice(0,1).map(o=>({...gap(by(v=>share(v[0]+v[1]+v[2]))(o.g)[0]),back:o.t}));
    const T=[...gaps.slice(0,gen.length?2:4).map(gap),...gen,{k:'o',...build[0]},...old,{k:'o',...build[1]}];
    for(let i=3;T.length<7&&build[i];i++)T.push({k:'o',...build[i]});
    return[...T,{k:'w',...build[2]}];
  }

  /* Ansicht */
  let open=null;
  const levels=()=>LV.map(l=>`<h2 class="gh">${l}</h2><div class="tiles">${G.filter(g=>g.lv===l).map(g=>{const s=S().gram[g.id];return`<button class="tile" data-open="${g.id}">${pic(g.im)}<span><b>${esc(g.t)}</b></span>${s?`<span class="chip ${good(s)?'ok':''}">${s.p?'Kannst du schon':`${s.ok} von ${s.of}`}</span>`:''}</button>`}).join('')}</div>`).join('');
  function view(){
    x.quiet();drawNav('grammatik');if(open)return lesson(open);const g=daily(),t=today(),n=G.filter(g=>good(S().gram[g.id])).length;
    main.innerHTML=`<div class="wrap"><h1>Grammatik</h1><div class="feat">${pic(g.im,'xl')}<div><span class="tag">${t.g?'Heute schon geschafft':'Deine Lektion für heute'}</span><h2>${esc(g.t)}</h2><p class="mut">${g.lv}, etwa fünf Minuten</p><button class="btn" data-open="${g.id}">${t.g?'Noch einmal üben':'Lektion beginnen'}</button></div></div>${S().test.g?'':`<div class="note offer"><div><b>Kannst du schon etwas Grammatik?</b><p>Der Einstufungstest findet einmalig heraus, welche Lektionen du überspringen kannst.</p></div><a class="btn" href="#gtest">Grammatik testen</a></div>`}<section class="sec"><p class="mut">${n} von ${G.length} Lektionen geschafft. Jeden Tag kommt die nächste dran. Du kannst auch vorgehen oder etwas wiederholen.</p>${levels()}</section></div>`;
    $$('[data-open]').forEach(b=>b.onclick=()=>{open=b.dataset.open;view();scrollTo(0,0)});
  }
  function lesson(id){
    const g=B[id];
    main.innerHTML=`<div class="wrap" style="max-width:820px"><div class="top"><button class="ic" id="bk" aria-label="Zurück">${ic('back')}</button><span class="mut">Grammatik, ${g.lv}</span></div><div class="ph">${pic(g.im,'xl')}<h1>${esc(g.t)}</h1></div>
    <div class="rule">${g.b.map(b=>typeof b==='string'?`<p>${md(b)}</p>`:`<table>${b.map(r=>`<tr>${r.map(c=>`<td>${md(c)}</td>`).join('')}</tr>`).join('')}</table>`).join('')}</div>
    <h2 style="margin:26px 0 12px">Beispiele</h2><div class="lns showde">${g.ex.map(([sv,de])=>`<div class="ln">${x.playBtn('m:'+sv,'sm')}<div><p>${tap(sv,de,'m:'+sv)}</p><p class="mut de">${esc(de)}</p></div></div>`).join('')}</div>
    <section class="sec" id="gz"><button class="btn" id="go" style="justify-self:start">Zu den Aufgaben</button></section></div>`;
    $('#bk').onclick=()=>{open=null;view();scrollTo(0,0)};$('#go').onclick=()=>run(g);
  }
  function run(g){
    const T=tasks(g);let i=0,ok=0;const box=$('#gz');
    const next=()=>{
      if(i>=T.length)return done();const q=T[i++],n=`<span class="tag">Aufgabe ${i} von ${T.length}${q.back?`, zur Wiederholung: ${esc(q.back)}`:''}</span>`;
      const sent=q.sv||q.pre+q.a+q.post;
      box.innerHTML=`<div class="qz">${n}${q.k==='o'?`<h3>Bau den Satz</h3><p class="gap" style="font-weight:500">${esc(q.de)}</p><div class="toks out" id="out" lang="sv"></div><div class="toks" id="pool" lang="sv"></div>`
        :q.k==='w'?`<h3>Schreib den Satz auf Schwedisch</h3><p class="gap" style="font-weight:500">${esc(q.de)}</p><form id="qf" class="card" style="margin:0;gap:12px">${x.field('qa','Dein Satz')}<button class="btn">Prüfen</button></form>`
        :`<h3>${esc(q.q||'Was passt?')}</h3><p class="gap" lang="sv">${esc(q.pre)}<span aria-label="Lücke">_____</span>${esc(q.post)}</p><p class="mut">${esc(q.de)}</p>${q.k==='g'?`<div class="opts side">${mix([q.a,...q.o]).map(a=>`<button lang="sv" data-a="${esc(a)}">${esc(a)}</button>`).join('')}</div>`:`<form id="qf" class="card" style="margin:0;gap:12px">${x.field('qa','Fehlendes Wort')}<button class="btn">Prüfen</button></form>`}`}<div id="qr"></div></div>`;
      const end=(good,sol,extra='')=>{if(good)ok++;const k=q.snd&&(A[q.snd]?q.snd:null);
        $('#qr').innerHTML=`<div class="ans ${good?'':'bad'}" role="status">${good?'<b>Richtig!</b>':`Gesucht war: <b lang="sv">${esc(sol)}</b>`}${extra}</div>${k?`<div class="ex" style="margin-top:12px">${x.playBtn(k)}<div><p>${tap(sent,q.de,k)}</p></div></div>`:''}<button class="btn" id="qn" style="margin-top:12px">${i<T.length?'Weiter':'Fertig'}</button>`;
        if(k&&S().set.autoplay)play(k,true);$('#qn').onclick=next;$('#qr').scrollIntoView({block:'nearest'})};
      if(q.k==='g')$$('[data-a]',box).forEach(b=>b.onclick=()=>{const g=b.dataset.a===q.a;$$('[data-a]',box).forEach(o=>{o.disabled=true;if(o.dataset.a===q.a)o.classList.add('yes')});if(!g)b.classList.add('no');end(g,sent)});
      else if(q.k==='o')order(q,end);
      else{x.bindKeys();$('#qf').onsubmit=e=>{e.preventDefault();const v=$('#qa').value;if(!v.trim())return;$('#qf .btn').disabled=true;$('#qa').readOnly=true;$('#qa').blur();
        if(q.k==='t')return end(norm(v)===norm(q.a),q.a);const r=same(v)===same(q.sv),n=r?[]:check(v);end(r,q.sv,n.length?`<div style="margin-top:8px;display:grid;gap:4px">${notes(n)}</div>`:r?'':'<div class="mut" style="margin-top:6px">Manchmal geht es auch anders. Vergleiche deinen Satz mit dem Muster.</div>')}}
      if(i>1)box.scrollIntoView({block:'start'});
    };
    // Das erste Wort liegt schon, damit es nur eine sinnvolle Reihenfolge gibt.
    function order(q,end){
      const w=q.sv.split(' '),last=w.length-1,L=w.map((t,i)=>({t:i===last?t.replace(/[.!?]+$/,''):t,i})),mark=q.sv.match(/[.!?]+$/)?.[0]||'';let out=[L[0]],rest=mix(L.slice(1));if(rest.length>1&&rest.every((v,i)=>v.i===i+1))rest.reverse();
      const draw=()=>{$('#out').innerHTML=out.map((v,i)=>`<button ${i?`data-o="${i}"`:'disabled'}>${esc(v.t)}</button>`).join('')+(rest.length?'':`<span class="gap">${mark}</span>`);$('#pool').innerHTML=rest.map((v,i)=>`<button data-r="${i}">${esc(v.t)}</button>`).join('')||'<button class="btn" id="ck">Prüfen</button>';
        $$('[data-o]').forEach(b=>b.onclick=()=>{rest.push(...out.splice(+b.dataset.o,1));draw()});$$('[data-r]').forEach(b=>b.onclick=()=>{out.push(...rest.splice(+b.dataset.r,1));draw()});
        $('#ck')?.addEventListener('click',()=>{$('#pool').innerHTML='';$$('#out button').forEach(b=>b.disabled=true);end(out.map(v=>v.t).join(' ')===L.map(v=>v.t).join(' '),q.sv)})};draw()}
    function done(){
      const s=S().gram[g.id],t=today();S().gram[g.id]={n:(s?.n||0)+1,ok,of:T.length,last:Date.now()};t.g=(t.g||0)+1;save();const p=ok/T.length>=PASS;
      box.innerHTML=`<div class="ans ${p?'':'bad'}" role="status"><b>${ok} von ${T.length} richtig.</b> ${p?'Morgen kommt die nächste Lektion dran.':'Die Lektion kommt morgen noch einmal. Lies dir die Regel ruhig ein zweites Mal durch.'}</div><div class="row"><button class="btn line" id="ag">Noch einmal üben</button><button class="btn line" id="al">Alle Lektionen</button></div>`;
      $('#ag').onclick=()=>{run(g);box.scrollIntoView({block:'start'})};$('#al').onclick=()=>{open=null;view();scrollTo(0,0)};
    }
    next();box.scrollIntoView({block:'start'});
  }
  return{view,daily,tasks,good,B,home:()=>{open=null}};
}

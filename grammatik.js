// Jeden Tag eine Grammatiklektion: Regel, Beispiele, kurze Übungen und ganze Sätze zum Selberschreiben.
// Die Lektionen bauen aufeinander auf: up nennt die Grundlagen, w sind neue Sätze, c verbindet Neues mit Bekanntem, u formt um, f ist ein eigener kleiner Text.
// In den Lösungen steht [a|b] für gleichwertige Möglichkeiten und || für eine ganz andere Fassung.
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
  /* Ganze Sätze */
  const tidy=s=>s.replace(/\s+/g,' ').replace(/ ([,.!?])/g,'$1').trim();
  function expand(s){let i=0;const alt=inner=>{const out=[];let cur=[''];while(i<s.length){const c=s[i++];if(c==='['){const o=alt(true);cur=cur.flatMap(a=>o.map(b=>a+b))}else if(inner&&c==='|'){out.push(...cur);cur=['']}else if(inner&&c===']')break;else cur=cur.map(a=>a+c)}out.push(...cur);return out};return alt(false).map(tidy)}
  const variants=p=>p.split('||').flatMap(v=>expand(v.trim()));
  const NUM=['noll','ett','två','tre','fyra','fem','sex','sju','åtta','nio','tio','elva','tolv'];
  const flat=v=>same(v).replace(/\bistället\b/g,'i stället').replace(/\b\d{1,2}\b/g,n=>NUM[+n]||n);
  // Längste gemeinsame Wortfolge: zeigt, was in der eigenen Antwort fehlt oder anders ist.
  function missing(ans,sol){const a=flat(ans).split(' '),w=sol.split(' '),b=w.map(flat),t=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
    for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)t[i][j]=a[i]===b[j]?1+t[i+1][j+1]:Math.max(t[i+1][j],t[i][j+1]);
    const hit=new Set;for(let i=0,j=0;i<a.length&&j<b.length;)if(a[i]===b[j]){hit.add(j);i++;j++}else if(t[i+1][j]>=t[i][j+1])i++;else j++;
    return{n:Math.max(a.length,b.length)-hit.size,html:w.map((v,j)=>hit.has(j)?esc(v):`<mark>${esc(v)}</mark>`).join(' ')}}
  // Wie sicher sitzt eine Struktur? e steigt mit richtigen und fällt mit falschen Sätzen.
  const note=(ids,ok)=>{const o=S().gr;for(const id of new Set(ids))if(B[id])o[id]={e:Math.round(((o[id]?.e??.6)*.7+(ok?.3:0))*100)/100,n:(o[id]?.n||0)+1,last:Date.now()}};
  const need=id=>{const r=S().gr[id];return r?r.e-(Date.now()-r.last)/864e5*.03:.3+Math.random()*.2};
  const known=id=>good(S().gram[id]);
  const wt=(g,v)=>({k:'s',q:'Schreib auf Schwedisch',de:v[0],p:v[1],ids:[g.id,...(v[2]||[])]}),ut=(g,v)=>({k:'u',q:v[0],src:v[1],p:v[2],de:v[3],ids:[g.id]});
  // Wiederholung aus früheren Lektionen: zuerst, was am unsichersten sitzt oder lange nicht dran war.
  function repeat(before,n,skip=new Set){
    const ok=new Set(before.map(g=>g.id)),l=[...before].sort((a,b)=>need(a.id)-need(b.id)),out=[];
    for(let r=0;out.length<n&&r<4;r++)for(const g of l){if(out.length===n)break;
      const c=mix([...g.w.map(v=>wt(g,v)),...g.c.filter(v=>v[2].every(t=>ok.has(t))).map(v=>wt(g,v)),...g.c.filter(v=>v[2].every(t=>ok.has(t))).map(v=>wt(g,v)),...g.u.map(v=>ut(g,v))]).find(q=>!skip.has(q.p));if(c){skip.add(c.p);out.push({...c,back:g.t})}}
    return out}
  function tasks(g,mode){
    know();const i=G.indexOf(g),before=G.slice(0,i).filter(o=>known(o.id)||g.up.includes(o.id)),st=(s,l)=>l.map(q=>({...q,st:s}));
    const W=mix(g.w).map(v=>wt(g,v)),C=mix(g.c).map(v=>wt(g,v)),U=mix(g.u).map(v=>ut(g,v)),F=[{k:'f',q:g.f[0],must:g.f[1],p:g.f[2],de:g.f[3],ids:[g.id]}];
    if(mode==='sk')return[...st('Ganze Sätze',W.slice(0,3)),...st('Umformen',U.slice(0,2)),...st('Neues und Bekanntes verbinden',C.slice(0,3)),...st('Dein eigener Text',F)];
    const gaps=mix(g.g).slice(0,2).map(gap),gen=(g.gen?GEN[g.gen]():[]).slice(0,1),ord=mix([...g.o,...g.ex]).slice(0,1).map(([sv,de])=>({k:'o',sv,de,snd:'m:'+sv}));
    return[...st('Zum Aufwärmen, aus früheren Lektionen',repeat(before,2)),...st('Das Neue',[...gaps,...gen,...ord]),...st('Ganze Sätze',W.slice(0,C.length?2:3)),...st('Umformen',U.slice(0,1)),...st('Neues und Bekanntes verbinden',C.slice(0,2)),...st('Dein eigener Text',F)];
  }
  const review=()=>{know();return repeat(G.filter(g=>known(g.id)),8).map(q=>({...q,st:'Gemischte Wiederholung'}))};

  /* Ansicht */
  // Die Nummer ist die empfohlene Reihenfolge. weiter: die erste Lektion, die noch nicht geschafft ist.
  const nr=id=>G.findIndex(g=>g.id===id)+1,weiter=()=>[...G.slice(from()),...G.slice(0,from())].find(g=>!known(g.id));
  let open=null;
  const shaky=()=>G.filter(g=>known(g.id)&&S().gr[g.id]?.e<.55).sort((a,b)=>S().gr[a.id].e-S().gr[b.id].e).slice(0,3);
  const levels=()=>{const w=weiter()?.id;return LV.map(l=>`<h2 class="gh">${l}</h2><div class="tiles">${G.filter(g=>g.lv===l).map(g=>{const s=S().gram[g.id];return`<button class="tile lek ${g.id===w?'jetzt':''}" data-open="${g.id}"><span class="lnr ${good(s)?'on':''}" aria-label="Lektion ${nr(g.id)}">${nr(g.id)}</span><span><b>${esc(g.t)}</b>${g.id===w?'<span class="mut">Als Nächstes</span>':''}</span>${pic(g.im)}${s?`<span class="chip ${good(s)?'ok':''}">${s.p?'Kannst du schon':`${s.ok} von ${s.of}`}</span>`:''}</button>`}).join('')}</div>`).join('')};
  function view(){
    x.quiet();drawNav('grammatik');if(open)return lesson(open);const g=daily(),t=today(),n=G.filter(g=>good(S().gram[g.id])).length;
    main.innerHTML=`<div class="wrap"><h1>Grammatik</h1>${x.fort("g")}<div class="feat">${pic(g.im,'xl')}<div><span class="tag">${t.g?'Heute schon geschafft':'Deine Lektion für heute'}</span><h2>${nr(g.id)}. ${esc(g.t)}</h2><p class="mut">Lektion ${nr(g.id)} von ${G.length}, ${g.lv}, etwa zehn Minuten${g.up.length?`. Baut auf: ${g.up.map(u=>`${nr(u)}. ${esc(B[u].t)}`).join(', ')}`:''}</p><button class="btn" data-open="${g.id}">${t.g?'Noch einmal üben':'Lektion beginnen'}</button></div></div>${S().test.g?'':`<div class="note offer"><div><b>Kannst du schon etwas Grammatik?</b><p>Der Einstufungstest findet einmalig heraus, welche Lektionen du überspringen kannst.</p></div><a class="btn" href="#gtest">Grammatik testen</a></div>`}<section class="sec"><p class="mut">${n} von ${G.length} Lektionen geschafft. Geh der Nummer nach vor, denn jede Lektion baut auf den früheren auf. Eine grüne Nummer heißt geschafft.</p>${levels()}</section></div>`;
    $$('[data-open]').forEach(b=>b.onclick=()=>{open=b.dataset.open;view();scrollTo(0,0)});
  }
  function lesson(id){
    const g=B[id];
    main.innerHTML=`<div class="wrap" style="max-width:820px"><div class="top"><button class="ic" id="bk" aria-label="Zurück">${ic('back')}</button><span class="mut">Lektion ${nr(id)} von ${G.length}, ${g.lv}</span></div><div class="ph">${pic(g.im,'xl')}<h1>${nr(id)}. ${esc(g.t)}</h1></div>
    <div class="rule">${g.b.map(b=>typeof b==='string'?`<p>${md(b)}</p>`:`<table>${b.map(r=>`<tr>${r.map(c=>`<td>${md(c)}</td>`).join('')}</tr>`).join('')}</table>`).join('')}</div>
    <div class="note" style="margin-top:18px;display:grid;gap:8px"><b>${g.up.length?'So passt es zu dem, was du schon kannst':'Gut zu wissen'}</b><p>${md(g.k)}</p>${g.up.length?`<div class="chips"><span class="mut">Baut auf:</span>${g.up.map(u=>`<button class="chip ${known(u)?'hi':''}" data-up="${u}">${nr(u)}. ${esc(B[u].t)}</button>`).join('')}</div>`:''}</div>
    <h2 style="margin:26px 0 12px">Beispiele</h2><div class="lns showde">${g.ex.map(([sv,de])=>`<div class="ln">${x.playBtn('m:'+sv,'sm')}<div><p>${tap(sv,de,'m:'+sv)}</p><p class="mut de">${esc(de)}</p></div></div>`).join('')}</div>
    <section class="sec" id="gz"><div class="row"><button class="btn" id="go">Zu den Aufgaben</button><button class="btn line" id="gs">Nur Sätze schreiben</button></div></section></div>`;
    $('#bk').onclick=()=>{open=null;view();scrollTo(0,0)};$('#go').onclick=()=>run(g);$('#gs').onclick=()=>run(g,'sk');$$('[data-up]').forEach(b=>b.onclick=()=>{open=b.dataset.up;view();scrollTo(0,0)});
  }
  const area=(id,label)=>x.field(id,label).replace('<input ','<textarea rows="3" ').replace(' enterkeyhint="send">','></textarea>');
  const snd=q=>q.snd||(q.p?'m:'+variants(q.p)[0]:null);
  // Wörter, die in der Lösung vorkommen: unbekannte stehen gleich da, bekannte auf Wunsch.
  function hints(q){
    const l=x.hints(q.p),k=new Set(learned().map(w=>w.id)),neu=l.filter(w=>!k.has(w.id)),alt=l.filter(w=>k.has(w.id)),t=w=>`<span class="wh"><b lang="sv">${esc(w.sv)}</b> ${esc(w.de.split(/[,;(]/)[0].trim())}</span>`;
    return`${neu.length?`<p class="whs"><span class="mut">Neue Wörter:</span> ${neu.map(t).join(' ')}</p>`:''}${alt.length?`<details class="whd"><summary>${neu.length?'Weitere Wörter':'Wörter'} zeigen</summary><p class="whs">${alt.map(t).join(' ')}</p></details>`:''}`}
  function run(g,mode,X){
    const T=X?X.T:mode==='mix'?review():tasks(g,mode);let i=0,ok=0,of=0;const box=$('#gz');
    const next=()=>{
      if(i>=T.length)return done();const q=T[i++],n=`<span class="tag">${q.st?esc(q.st)+', ':''}Aufgabe ${i} von ${T.length}${q.back?`: ${esc(q.back)}`:''}</span>`;
      const sent=q.sv||(q.p?variants(q.p)[0]:q.pre+q.a+q.post);
      const form=(f,b='Prüfen')=>`<form id="qf" class="card" style="margin:0;gap:12px">${f}<button class="btn">${b}</button></form>`;
      box.innerHTML=`<div class="qz">${n}${q.k==='o'?`<h3>Bau den Satz</h3><p class="gap" style="font-weight:500">${esc(q.de)}</p><div class="toks out" id="out" lang="sv"></div><div class="toks" id="pool" lang="sv"></div>`
        :q.k==='s'?`${q.ctx||''}<h3>${esc(q.q)}</h3><p class="gap" style="font-weight:500">${esc(q.de)}</p>${hints(q)}${form(x.field('qa','Dein Satz'))}`
        :q.k==='u'?`<h3>${esc(q.q)}</h3><p class="gap" lang="sv" style="font-weight:500">${esc(q.src)}</p>${hints(q)}${form(x.field('qa','Der ganze neue Satz'))}`
        :q.k==='a'?`<h3>Sprich den Satz</h3><p class="gap" lang="sv">${q.sv.split(' ').map(t=>norm(t)===norm(q.w)?`<mark>${esc(t)}</mark>`:esc(t)).join(' ')}</p><p class="mut">Hör ihn dir an und achte auf „${esc(q.w)}“.</p><div class="row">${x.playBtn('m:'+q.sv)}<button class="mic" id="pm" aria-label="Aufnehmen">${ic('mic')}</button><button class="tr" id="pk" style="color:var(--lake);font-weight:600;min-height:44px">Überspringen</button></div><p id="ps" class="mut" role="status">Tippe auf das Mikrofon und sprich.</p>`
        :q.k==='f'?`<h3>Jetzt du</h3><p>${esc(q.q)}</p>${form(area('qa','Schreib hier auf Schwedisch'))}`
        :`<h3>${esc(q.q||'Was passt?')}</h3><p class="gap" lang="sv">${esc(q.pre)}<span aria-label="Lücke">_____</span>${esc(q.post)}</p><p class="mut">${esc(q.de)}</p>${q.k==='g'?`<div class="opts side">${mix([q.a,...q.o]).map(a=>`<button lang="sv" data-a="${esc(a)}">${esc(a)}</button>`).join('')}</div>`:form(x.field('qa','Fehlendes Wort'))}`}<div id="qr"></div></div>`;
      // good: true, false oder null (zählt nicht mit, zum Beispiel beim eigenen Text ohne KI)
      const end=(good,sol,extra='',o={})=>{
        // Bei „en bil → bilen“ wird nur das Ergebnis gesprochen. Hat das Gerät keine Stimme, bleibt die Aufnahme des Grundworts.
        let r=good;const k=x.can(snd(q))?snd(q):null,mod=(o.model||sent).split('→').pop().trim();if(q.w?.id)x.ERSATZ['m:'+mod]='w:'+q.w.id;const mk=x.can('m:'+mod)||q.w?.id&&A['w:'+q.w.id]?'m:'+mod:k;
        $('#qr').innerHTML=`<div class="ans ${good===false?'bad':''}" role="status">${o.head||(good?'<b>Richtig!</b>':`${o.near?'Fast! So ist es richtig':'Gesucht war'}: <b lang="sv">${o.html||esc(sol)}</b>`)}${extra}${q.mem?`<div class="mut" style="margin-top:8px;display:grid;gap:4px">${q.mem}</div>`:''}</div><div class="ex" style="margin-top:12px">${mk?x.playBtn(mk):''}<div>${q.k==='f'?'<span class="tag">Zum Vergleich</span>':''}<p>${tap(mod,q.de,mk||'')}</p>${(q.k==='u'||q.k==='f')&&q.de?`<p class="mut">${esc(q.de)}</p>`:''}</div></div><div class="row" style="margin-top:12px"><button class="btn" id="qn">${i<T.length?'Weiter':'Fertig'}</button>${o.own?'<button class="btn line" id="qo">Mein Satz stimmt auch</button>':''}</div>`;
        const sag=o.said||(q.k==='f'?'':mod),sk=sag&&(o.said?x.can('m:'+sag)&&'m:'+sag:mk)||'';
        if(!(good?x.yay:good===false?x.nix:()=>false)(sk||mk,sag||mod)&&mk)play(mk,true);
        $('#qo')?.addEventListener('click',e=>{r=true;x.yay(x.can('m:'+q.me)?'m:'+q.me:'',q.me);e.target.remove();$('#qr .ans').classList.remove('bad');$('#qr .ans').insertAdjacentHTML('beforeend','<div class="mut" style="margin-top:6px">In Ordnung, er zählt als richtig.</div>')});
        $('#qn').onclick=()=>{if(r!==null){of++;if(r)ok++}if(q.ids&&r!==null){note(q.ids,r);save()}if(X)X.each(q,r,T);else if(r===false&&(o.err||q.k==='s'||q.k==='u'))x.err(o.err||{sv:variants(q.p)[0],p:q.p,de:q.de,me:q.me,note:o.notes||[],src:'Grammatik',ids:q.ids});next()};$('#qr').scrollIntoView({block:'nearest'})};
      if(q.k==='g')$$('[data-a]',box).forEach(b=>b.onclick=()=>{const g=b.dataset.a===q.a;$$('[data-a]',box).forEach(o=>{o.disabled=true;if(o.dataset.a===q.a)o.classList.add('yes')});if(!g)b.classList.add('no');end(g,sent)});
      else if(q.k==='o')order(q,end);
      else if(q.k==='a')x.pron(q,end);
      else{x.bindKeys();$('#qf').onsubmit=async e=>{e.preventDefault();const v=q.me=$('#qa').value.trim();if(!v)return;const btn=$('#qf .btn');btn.disabled=true;$('#qa').readOnly=true;$('#qa').blur();
        if(q.k==='t')return end(norm(v)===norm(q.a),q.a);
        const L=variants(q.p),hint=n=>n.length?`<div style="margin-top:8px;display:grid;gap:4px">${notes(n)}</div>`:'',hit=q.k!=='f'&&L.find(s=>flat(s)===flat(v));
        if(hit)return end(true,hit,'',{model:hit});
        // Es gibt oft mehrere richtige Sätze. Mit KI prüft sie jeden abweichenden Satz und den eigenen Text.
        btn.textContent='Wird geprüft …';const me=box.firstElementChild,ai=await x.judge({free:q.k==='f',task:q.k==='u'?`${q.q} Ausgangssatz: ${q.src}`:q.k==='f'?q.q:`Übersetze: ${q.de}`,model:L[0],answer:v,level:(g||B[q.ids?.[0]])?.lv||x.lvl(),topic:(q.ids||[]).map(t=>B[t]?.t).filter(Boolean).join('; ')||'keine bestimmte'});
        if(box.firstElementChild!==me||!box.isConnected)return;btn.textContent='Prüfen';
        const miss=q.k==='f'?q.must.split(';').filter(Boolean).filter(m=>!m.split(',').some(w=>` ${flat(v)} `.includes(` ${flat(w)} `))).map(m=>m.split(',').slice(0,4).join(' / ')):[],lack=miss.length?`<div style="margin-top:8px">In deinem Text fehlt noch: <b lang="sv">${miss.map(esc).join(', ')}</b></div>`:'';
        if(ai&&!ai.error){const fix=ai.corrected&&flat(ai.corrected)!==flat(v)?`<div>Besser: <b lang="sv">${esc(ai.corrected)}</b></div>`:'',nt=ai.notes.map(t=>`<div>${esc(t)}</div>`).join('');
          const said=ai.ok?(ai.corrected||v):q.k==='f'?ai.corrected:'';return end(ai.ok,L[0],(fix||nt?`<div style="margin-top:8px;display:grid;gap:4px">${fix}${nt}</div>`:'')+lack,{head:ai.ok?`<b>${q.k==='f'?'Gut geschrieben!':'Richtig, so geht es auch.'}</b>`:'<b>Noch nicht ganz.</b>',own:!ai.ok&&q.k!=='f',said,notes:ai.notes,err:q.k==='f'?{sv:ai.practice.sv,de:ai.practice.de,me:v,note:ai.notes,src:'Grammatik',ids:q.ids}:null})}
        const off=ai?.error?`<div class="mut" style="margin-top:6px">${esc(ai.error)}</div>`:'',n=check(v);
        if(q.k==='f')return end(n.length?false:null,L[0],hint(n)+lack+(n.length?'':'<div class="mut" style="margin-top:6px">Ohne KI finde ich nur typische Fehler. Vergleiche deinen Text mit dem Beispiel.</div>')+off,{head:n.length?'<b>Schau noch einmal hin:</b>':'<b>Mir fällt kein Fehler auf.</b>'});
        const c=L.map(s=>[missing(v,s),s]).sort((a,b)=>a[0].n-b[0].n)[0];
        end(false,c[1],hint(n)+off,{html:c[0].html,near:c[0].n<=1,own:true,model:c[1],notes:n.map(t=>t.why)})}}
      if(i>1)box.scrollIntoView({block:'start'});
    };
    // Das erste Wort liegt schon, damit es nur eine sinnvolle Reihenfolge gibt.
    function order(q,end){
      const w=q.sv.split(' '),last=w.length-1,L=w.map((t,i)=>({t:i===last?t.replace(/[.!?]+$/,''):t,i})),mark=q.sv.match(/[.!?]+$/)?.[0]||'';let out=[L[0]],rest=mix(L.slice(1));if(rest.length>1&&rest.every((v,i)=>v.i===i+1))rest.reverse();
      const draw=()=>{$('#out').innerHTML=out.map((v,i)=>`<button ${i?`data-o="${i}"`:'disabled'}>${esc(v.t)}</button>`).join('')+(rest.length?'':`<span class="gap">${mark}</span>`);$('#pool').innerHTML=rest.map((v,i)=>`<button data-r="${i}">${esc(v.t)}</button>`).join('')||'<button class="btn" id="ck">Prüfen</button>';
        $$('[data-o]').forEach(b=>b.onclick=()=>{rest.push(...out.splice(+b.dataset.o,1));draw()});$$('[data-r]').forEach(b=>b.onclick=()=>{out.push(...rest.splice(+b.dataset.r,1));draw()});
        $('#ck')?.addEventListener('click',()=>{$('#pool').innerHTML='';$$('#out button').forEach(b=>b.disabled=true);end(out.map(v=>v.t).join(' ')===L.map(v=>v.t).join(' '),q.sv)})};draw()}
    function done(){
      if(X)return X.done(ok,of,box);
      const good=of?ok/of>=PASS:true,mixed=mode==='mix';if(!mixed){const s=S().gram[g.id],t=today();S().gram[g.id]={n:(s?.n||0)+1,ok,of:of||1,last:Date.now()};if(!of)S().gram[g.id].ok=1;t.g=(t.g||0)+1;save()}
      const w=shaky(),nx=!mixed&&good&&weiter();
      box.innerHTML=`<div class="ans ${good?'':'bad'}" role="status"><b>${ok} von ${of} richtig.</b> ${mixed?(w.length?`Das kommt bald wieder dran: ${w.map(v=>esc(v.t)).join(', ')}.`:'Das sitzt.'):good?'Morgen geht es mit der nächsten Lektion weiter, oder du machst gleich weiter. Diese hier begegnet dir in späteren Lektionen wieder.':'Die Lektion kommt morgen noch einmal. Lies dir die Regel ruhig ein zweites Mal durch.'}</div><div class="row">${nx?`<button class="btn" id="nl">Weiter mit ${nr(nx.id)}. ${esc(nx.t)}</button>`:''}<button class="btn line" id="ag">Noch einmal üben</button><button class="btn line" id="al">${mixed?'Zur Übungsseite':'Alle Lektionen'}</button></div>`;
      $('#nl')?.addEventListener('click',()=>{open=nx.id;view();scrollTo(0,0)});$('#ag').onclick=()=>{run(g,mode);box.scrollIntoView({block:'start'})};$('#al').onclick=()=>{if(mixed){location.hash='#ueben';return}open=null;view();scrollTo(0,0)};
    }
    next();box.scrollIntoView({block:'start'});
  }
  // Für die Übungsseite: wie viele Lektionen geschafft sind, was wackelt und wie viel davon sicher sitzt
  const stand=()=>{const l=G.filter(g=>known(g.id)),f=l.filter(g=>(S().gr[g.id]?.e??0)>=.7).length;return{n:l.length,w:shaky().map(g=>g.t),p:l.length?Math.floor(f/l.length*100):0}};
  return{stand,misch:()=>run(null,'mix'),session:X=>run(null,'fh',X),view,daily,tasks,variants,flat,hints,missing,good,B,nr,home:()=>{open=null}};
}

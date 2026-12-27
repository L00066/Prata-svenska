// Übungsseite: alles Freiwillige an einem Ort. Texte übersetzen, Vergangenheitsformen, Synonyme und Gegenteile, gemischte Wiederholung.
// Gemerkt wird je Aufgabe in S.ue: s zählt, wie oft hintereinander sie richtig war. Ab zweimal gilt sie als sicher.
export function uebungen(x){
  const{$,$$,esc,ic,pic,main,norm,drawNav,save,LV,GR,FH,BY,U,playBtn,mix}=x,S=()=>x.S(),N=8,SICHER=2;
  const VT=U.v.filter(v=>BY[v[0]]),WP=U.p.filter(p=>BY[p[0]]),kurz=t=>t.split(/[,;(]/)[0].trim(),ue=id=>S().ue[id];
  const merk=(id,ok)=>{const o=ue(id);S().ue[id]={s:ok?(o?.s||0)+1:0,n:(o?.n||0)+1,last:Date.now()};save()};
  const sicher=id=>(ue(id)?.s||0)>=SICHER,pz=(a,b)=>a?Math.max(1,Math.floor(a/b*100)):0;
  const gut=t=>{const r=ue('t:'+t.id);return!!r&&r.ok/r.of>=.7};
  let wahl={v:'',p:'',alle:false};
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
    drawNav('ueben');if(sub==='bilder')return x.SP.start();if(sub==='mix')return misch();if(sub==='text')return texte();if(sub==='verben')return verben();if(sub==='paare')return paare();
    if(sub?.startsWith('text-')){const t=U.t.find(t=>'text-'+t.id===decodeURIComponent(sub));if(t)return text(t)}
    const m=GR.stand(),td=U.t.filter(gut).length,vd=VT.filter(v=>sicher('v:'+v[0])).length,pd=WP.filter(p=>sicher(p[1]+':'+p[0])).length,f=FH.due().length;
    const karte=(im,t,p,bar,h,b,aus)=>`<div class="feat two ueb">${pic(im)}<div><h3>${t}</h3><p class="mut">${p}</p>${bar==null?'':balken(bar)}</div>${aus?'':`<a class="btn ${b==='Ansehen'||b==='Öffnen'?'line':''}" href="${h}">${b}</a>`}</div>`;
    main.innerHTML=`<div class="wrap"><h1>Üben</h1><p class="mut" style="margin-top:6px">Alles hier ist freiwillig. Such dir aus, worauf du Lust hast.</p>
    ${karte('🎯','Bilderspiel',`Ein Wort, sechs Bilder: Tippe auf das richtige und sammle Punkte.${x.SP.rek('zeit')?` Dein Rekord: ${x.SP.rek('zeit')} Punkte in 60 Sekunden.`:''}`,null,'#ueben/bilder','Spielen')}
    ${karte('🔁','Gemischte Wiederholung',m.n>=2?`Acht ganze Sätze aus allem, was du in der Grammatik schon kannst.${m.w.length?` Noch unsicher: ${m.w.map(esc).join(', ')}.`:''}`:'Acht ganze Sätze aus deinen Grammatiklektionen. Geht los, sobald du zwei Lektionen geschafft hast.',m.n>=2?m.p:null,'#ueben/mix','Üben',m.n<2)}
    ${karte('📝','Kurzen Text übersetzen',`Vier Sätze vom Deutschen ins Schwedische. ${td} von ${U.t.length} Texten geschafft.`,pz(td,U.t.length),'#ueben/text','Text wählen')}
    ${karte('⏳','Vergangenheit bilden',`Wie wird aus „äta“ åt und ätit? ${vd} von ${VT.length} Verben sitzen.`,pz(vd,VT.length),'#ueben/verben','Üben')}
    ${karte('↔️','Synonyme und Gegenteile',`Finde Wörter, die dasselbe oder das Gegenteil bedeuten. ${pd} von ${WP.length} sitzen.`,pz(pd,WP.length),'#ueben/paare','Üben')}
    <h2 style="margin-top:36px">Auch zum Üben</h2>
    ${karte('📕','Fehlerheft',f?`${f} ${f===1?'Eintrag wartet':'Einträge warten'} auf dich.`:'Deine eigenen Fehler, bis sie sitzen.',null,'#fehler',f?'Üben':'Ansehen')}
    ${karte('👂','Satz-Training','Sätze hören und verstehen, unter „Hören“.',null,'#hoeren','Öffnen')}
    ${karte('💬','Alltagssituationen','Nützliche Sätze üben und mit Pelle durchspielen, unter „Gespräch“.',null,'#prata','Öffnen')}</div>`;
  }
  function misch(){main.innerHTML=`<div class="wrap" style="max-width:820px">${kopf('Üben')}<h1 style="margin-top:12px">Gemischte Wiederholung</h1><section class="sec" id="gz"></section></div>`;GR.misch()}

  /* ---------- Kurzen Text übersetzen ---------- */
  function texte(){
    main.innerHTML=`<div class="wrap">${kopf('Üben')}<h1 style="margin-top:12px">Kurzen Text übersetzen</h1><p class="mut" style="margin-top:6px">Du schreibst jeden Satz auf Schwedisch. ${x.ki()?'Weicht dein Satz ab, prüft ihn die KI.':'Oft gibt es mehrere richtige Sätze. Stimmt deiner auch, kannst du ihn selbst als richtig werten.'}</p>${LV.map(l=>`<h2 class="gh" style="margin-top:26px">${l}</h2><div class="tiles">${U.t.filter(t=>t.lv===l).map(t=>{const r=ue('t:'+t.id);return`<a class="tile" href="#ueben/text-${encodeURIComponent(t.id)}">${pic(t.im)}<span><b>${esc(t.t)}</b><span class="mut">${t.s.length} Sätze</span></span>${r?`<span class="chip ${gut(t)?'ok':''}">${r.ok} von ${r.of}</span>`:''}</a>`}).join('')}</div>`).join('')}</div>`}
  function text(t){
    // Der ganze Text bleibt sichtbar, der aktuelle Satz ist hervorgehoben.
    const ctx=i=>`<p class="utx">${t.s.map(([d],j)=>j===i?`<mark>${esc(d)}</mark>`:`<span class="${j<i?'weg':''}">${esc(d)}</span>`).join(' ')}</p>`;
    main.innerHTML=`<div class="wrap" style="max-width:820px">${kopf('Kurzen Text übersetzen, '+t.lv,'#ueben/text')}<h1 style="margin-top:12px">${esc(t.t)}</h1><section class="sec" id="gz" style="margin-top:14px"></section></div>`;
    GR.session({T:t.s.map(([de,p],i)=>({k:'s',q:'Übersetze diesen Satz',de,p,ctx:ctx(i)})),
      each(q,r){if(r===false)FH.add({sv:GR.variants(q.p)[0],p:q.p,de:q.de,me:q.me,note:[],src:'Text übersetzen'})},
      done(ok,of,box){S().ue['t:'+t.id]={ok,of,last:Date.now(),n:(ue('t:'+t.id)?.n||0)+1};save();const nx=U.t.find(u=>!gut(u)&&u.id!==t.id&&LV.indexOf(u.lv)>=LV.indexOf(t.lv));
        box.innerHTML=`<div class="ans ${ok/of>=.7?'':'bad'}" role="status"><b>${ok} von ${of} richtig.</b> ${ok===of?'Der ganze Text stimmt!':'Was falsch war, liegt jetzt im Fehlerheft.'}</div><h2>Der Text auf Schwedisch</h2><div class="lns showde">${t.s.map(([de,p])=>{const v=GR.variants(p)[0];return`<div class="ln">${playBtn('m:'+v,'sm')}<div><p>${x.tap(v,de,'m:'+v)}</p><p class="mut de">${esc(de)}</p></div></div>`}).join('')}</div><div class="row">${nx?`<a class="btn" href="#ueben/text-${encodeURIComponent(nx.id)}">Nächster Text</a>`:''}<button class="btn line" id="nm">Noch einmal</button><a class="btn line" href="#ueben">Zur Übungsseite</a></div>`;
        $('#nm').onclick=()=>{text(t);scrollTo(0,0)}}})}

  /* ---------- Ablauf für Verben und Wortpaare ---------- */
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

  /* ---------- Synonyme und Gegenteile ---------- */
  const name=i=>BY[i]?.sv||i,deu=(i,g)=>g||(BY[i]?kurz(BY[i].de):''),art={s:'syn',a:'ant'};
  // Falsche Antworten dürfen weder Synonym noch Gegenteil sein, auch nicht über eine Ecke.
  function falsche(w,n){
    const nah=new Set([w.id]);for(let r=0;r<2;r++)for(const i of[...nah])for(const k of['syn','ant'])for(const[a]of BY[i]?.[k]||[])nah.add(a);
    for(const v of x.W())if((v.syn||[]).concat(v.ant||[]).some(a=>a[0]===w.id))nah.add(v.id);
    const sn=new Set([...nah].flatMap(i=>BY[i]?x.senses(BY[i]):[])),ok=v=>!nah.has(v.id)&&!v.own&&!x.senses(v).some(s=>sn.has(s)),L=LV.indexOf(w.lv);
    const l=mix(x.W().filter(v=>v.pos===w.pos&&LV.indexOf(v.lv)<=L+1&&ok(v)));return l.slice(0,n)}
  function paare(){
    const l=WP.filter(p=>!wahl.p||p[1]===wahl.p);
    main.innerHTML=`<div class="wrap" style="max-width:820px">${kopf('Üben')}<h1 style="margin-top:12px">Synonyme und Gegenteile</h1><div class="uw">${chips('p',[['','Gemischt'],['s','Synonyme'],['a','Gegenteile']])}${umfang()}</div><section class="sec" id="gz" style="margin-top:20px"></section></div>`;
    bindWahl(paare);
    ablauf(runde(l,p=>p[1]+':'+p[0]).map(p=>({id:p[1]+':'+p[0],p})),(q,tag,ende)=>{
      const w=BY[q.p[0]],syn=q.p[1]==='s',L=w[art[q.p[1]]],[a0,g0]=L[0],ziel=name(a0),frei=(ue(q.id)?.s||0)>=1; // beim zweiten Mal wird geschrieben
      const wahlen=frei?[]:mix([{sv:ziel,de:deu(a0,g0),ok:1},...falsche(w,3).map(v=>({sv:v.sv,de:kurz(v.de)}))]);
      $('#gz').innerHTML=`<div class="qz">${tag}<h3>${syn?'Welches Wort bedeutet fast dasselbe?':'Was ist das Gegenteil?'}</h3><div class="row" style="gap:14px;flex-wrap:nowrap">${playBtn('w:'+w.id,'sm')}<p class="gap" lang="sv">${esc(w.sv)}</p></div><p class="mut">${esc(w.de)}</p>${frei?`<form id="qf" class="card" style="margin:0;gap:12px">${x.field('qa',syn?'Synonym auf Schwedisch':'Gegenteil auf Schwedisch')}<div class="row"><button class="btn">Prüfen</button><button class="btn line" type="button" id="wn">Weiß ich nicht</button></div></form>`:`<div class="opts side">${wahlen.map((o,i)=>`<button lang="sv" data-a="${i}">${esc(o.sv)}</button>`).join('')}</div>`}<div id="qr"></div></div>`;
      const fertig=(ok,wort=ziel)=>{const key=BY[L.find(a=>name(a[0])===wort)?.[0]]?'w:'+L.find(a=>name(a[0])===wort)[0]:'m:'+wort,g=L.find(a=>name(a[0])===wort);
        ende({ok,key,laut:wort,html:`${ok?'<b>Richtig!</b> ':'Gesucht war: '}<b lang="sv">${esc(w.sv)} ${syn?'=':'↔'} ${esc(wort)}</b>`,
          mehr:`<div class="ex" style="margin-top:12px">${playBtn(key)}<div><p>${esc(w.sv)}: ${esc(kurz(w.de))}</p><p>${esc(wort)}: ${esc(deu(g[0],g[1]))}</p>${L.length>1?`<p class="mut">Geht auch: ${L.filter(a=>name(a[0])!==wort).map(a=>`<span lang="sv">${esc(name(a[0]))}</span> (${esc(deu(a[0],a[1]))})`).join(', ')}</p>`:''}</div></div>`})};
      if(frei){x.bindKeys();const e=$('#qa');e.focus({preventScroll:true});const zu=()=>{e.readOnly=true;e.blur();$('#qf .row').remove()};$('#wn').onclick=()=>{zu();fertig(false)};
        $('#qf').onsubmit=ev=>{ev.preventDefault();const v=norm(e.value).replace(/^(en|ett|att) /,'');if(!v)return;zu();const t=L.find(a=>norm(name(a[0]))===v)||w[syn?'syn':'ant'].find(a=>norm(name(a[0]))===v);fertig(!!t,t?name(t[0]):ziel)}}
      else $$('[data-a]').forEach(b=>b.onclick=()=>{const o=wahlen[b.dataset.a];$$('[data-a]').forEach((c,i)=>{c.disabled=true;const v=wahlen[c.dataset.a];c.insertAdjacentHTML('beforeend',`<small lang="de">${esc(v.de)}</small>`);if(v.ok)c.classList.add('yes')});if(!o.ok)b.classList.add('no');fertig(!!o.ok)})},paare)}
  return{view};
}

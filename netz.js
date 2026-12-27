// Wortnetz: In der Mitte steht ein Wort. Formen, Wortpartner, Synonyme und Gegenteile werden in vier Felder sortiert, einige Kärtchen passen nirgends.
// Ziehen oder antippen: erst das Kärtchen, dann das Feld. Jedes Kärtchen hat einen Versuch, danach liegt es richtig und wird vorgelesen.
export function netz(x){
  const{$,$$,esc,ic,main,norm,save,LV,BY,U,play,playBtn,mix,full}=x,S=()=>x.S(),N=U.n,E=U.e;
  const FELD={f:['Formen','Form'],k:['Wortpartner','Gebrauch'],s:['Synonyme','Bedeutung'],a:['Gegenteile','Bedeutung']},EIN={f:'eine Form',k:'ein Wortpartner',s:'ein Synonym',a:'ein Gegenteil'},KEIN={f:'keine Form',k:'kein Wortpartner',s:'kein Synonym',a:'kein Gegenteil'};
  const art={s:'syn',a:'ant'},kurz=t=>t.split(/[,;(]/)[0].trim(),ue=id=>S().ue[id],alle=Object.keys(N).filter(i=>BY[i]),GRP=U.g; // GRP: Wörter mit ähnlicher Bedeutung, die nicht als falsche Kärtchen taugen
  let nurMeine=true,zuletzt=[],serie=0;
  /* ---------- Kärtchen ---------- */
  const wort=(i,g)=>BY[i]?{t:full(BY[i]),d:kurz(BY[i].de),key:'w:'+i}:{t:E[i]||i,d:kurz(g),key:'m:'+(E[i]||i)};
  const nenn=w=>w.sv;
  function formen(w){
    const p=(w.f||'').split(',').map(t=>t.trim()).filter(t=>t&&!t.startsWith('(')),o=[],neu=(t,d,key)=>{if(t&&t!==w.sv&&!o.some(v=>v.t===t))o.push({t,d,key})};
    if(w.pos==='v'){const k='m:'+[w.sv,p[1],p[2]].join(', ');neu(p[1],'Vergangenheit',k);neu(p[2],'nach „har“',k)}
    else if(w.pos==='n'){const k='m:'+[...new Set(p)].join(', ');if(/^(en|ett) /.test(p[0]||'')){neu(p[1],'mit „der, die, das“',k);neu(p[2],'Mehrzahl',k)}else neu(p.at(-1),'mit „die“','w:'+w.id)}
    else if(w.pos==='a'){const k='m:'+[...new Set([w.sv,...p])].join(', ');neu(p[0],'bei ett-Wörtern',k);neu(p[1],'Mehrzahl',k)}
    return o}
  const passend=(w,l)=>{const m=l.filter(a=>!BY[a[0]]||BY[a[0]].pos===w.pos||!'nva'.includes(w.pos));return m.length?m:l}; // „tot“ und „Leben“ nur, wenn es nichts Besseres gibt
  const paare=(w,k)=>passend(w,w[art[k]]).map(([i,g])=>({...wort(i,g),id:i}));
  const partner=w=>(N[w.id]||[]).map(([t,d])=>({t,d,key:'m:'+t}));
  // Alles, was über Synonyme, Gegenteile oder gleiche Übersetzung mit dem Wort zusammenhängt, taugt nicht als falsches Kärtchen.
  function nah(w){
    const n=new Set([w.id]);for(let r=0;r<2;r++)for(const i of[...n])for(const k of['syn','ant'])for(const[a]of BY[i]?.[k]||[])n.add(a);
    for(const v of x.W())if([...(v.syn||[]),...(v.ant||[]),...(v.rel||[])].some(a=>a[0]===w.id))n.add(v.id);for(const[a]of w.rel||[])n.add(a);for(const g of GRP)if(g.some(i=>i===w.id||w.syn.some(a=>a[0]===i)))g.forEach(i=>n.add(i));
    const s=new Set([...n].flatMap(i=>BY[i]?x.senses(BY[i]):[]));return v=>n.has(v.id)||x.senses(v).some(d=>s.has(d))}
  function fremde(w,karten,anzahl){
    const zu=nah(w),L=LV.indexOf(w.lv),eigen=new Set([w.sv,...karten.filter(k=>k.f==='f').map(k=>k.t),...(w.f||'').split(',')].flatMap(t=>[norm(t),norm(t).replace(/^(en|ett) /,'')])),da=new Set(karten.map(k=>norm(k.t))),o=[],bei=new Set;
    const know=new Set(x.learned().map(v=>v.id)),l=mix(alle.map(i=>BY[i]).filter(v=>LV.indexOf(v.lv)<=L+(L?0:1)&&!zu(v))).sort((a,b)=>know.has(b.id)-know.has(a.id)||(b.pos===w.pos)-(a.pos===w.pos));
    const passt=k=>k&&!da.has(norm(k.t))&&!norm(k.t).split(' ').some(t=>eigen.has(t))&&!(k.id&&BY[k.id]&&zu(BY[k.id]));
    const arten=['s','k','f','a'];let n=0;
    for(const v of[...l.slice(0,60).sort(()=>Math.random()-.5),...l.slice(60)]){if(o.length>=anzahl)break;if(bei.has(v.id))continue;
      const a=arten[n%4],k=mix(a==='f'?formen(v):a==='k'?partner(v):[...paare(v,'s'),...paare(v,'a')]).find(passt);n++;if(!k)continue;bei.add(v.id);da.add(norm(k.t));o.push({...k,f:'',von:nenn(v)})}
    return o}
  function karten(w){
    const f=mix(formen(w)).slice(0,2),k=mix(partner(w)).slice(0,2);let s=mix(paare(w,'s')).slice(0,2),a=mix(paare(w,'a')).slice(0,2);if(s.length+a.length>3)(Math.random()<.5?s:a).pop();
    const da=new Set,o=[];for(const[n,l]of[['f',f],['k',k],['s',s],['a',a]])for(const c of l){if(da.has(norm(c.t)))continue;da.add(norm(c.t));o.push({...c,f:n})}
    return o}
  /* Reihenfolge: zuerst, was zuletzt falsch war, dann Neues, dann Unsicheres. Erst die gelernten Wörter, ergänzt durch leichte. */
  function naechstes(){
    const know=new Set(x.learned().map(w=>w.id)),ids=i=>['s','a'].filter(k=>BY[i][art[k]].length).map(k=>ue(k+':'+i)),r=i=>{const l=ids(i);return l.some(o=>o&&o.s===0)?0:l.some(o=>!o)?1:l.some(o=>o.s<2)?2:3},last=i=>Math.max(0,...ids(i).map(o=>o?.last||0));
    const frei=alle.filter(i=>!zuletzt.includes(i)),sort=l=>mix(l).sort((a,b)=>r(a)-r(b)||last(a)-last(b)),m=frei.filter(i=>know.has(i));
    let l=nurMeine&&m.length>=3?sort(m):nurMeine?[...sort(m),...sort(frei.filter(i=>!know.has(i)&&BY[i].lv===LV[0]))]:sort(frei);
    const i=l[0];zuletzt=[i,...zuletzt].slice(0,Math.min(12,Math.max(2,know.size>>1)));return BY[i]}
  /* ---------- Zeichnung: Pelles Kopf als Netz ---------- */
  const PKT=[[62,86],[78,72],[97,80],[84,97],[104,62],[120,78],[111,96],[136,64],[143,84],[158,72],[162,94],[140,102],[122,112],[98,114],[76,114],[156,114],[64,102]],LIN=[[0,1],[1,2],[2,3],[3,0],[1,4],[4,2],[4,5],[5,2],[5,6],[6,2],[6,3],[4,7],[7,5],[7,8],[8,5],[7,9],[9,8],[9,10],[10,8],[10,11],[11,8],[11,6],[11,12],[12,6],[12,13],[13,3],[13,6],[13,14],[14,3],[14,16],[16,0],[16,3],[10,15],[15,11],[15,12]];
  const AUSSEN=[[110,8],[60,22],[28,58],[12,104],[22,152],[52,190],[102,210],[150,202],[190,170],[208,122],[198,70],[166,28],[34,98],[40,134],[186,104],[180,142],[84,28],[138,24],[78,186],[134,190]],AL=[[0,16],[16,1],[1,2],[2,12],[12,3],[3,13],[13,4],[4,5],[5,18],[18,6],[6,19],[19,7],[7,8],[8,15],[15,9],[9,14],[14,10],[10,11],[11,17],[17,0],[12,13],[14,15],[16,17],[18,19],[2,3],[9,10],[3,4],[8,9]];
  const strich=(p,l)=>l.map(([a,b])=>`M${p[a]}L${p[b]}`).join('');
  const kopf=`<svg class="nzk" viewBox="0 0 220 220" aria-hidden="true"><path d="${strich(AUSSEN,AL)}" stroke="#fff" stroke-opacity=".17" fill="none"/>${AUSSEN.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2" fill="#fff" fill-opacity=".32"/>`).join('')}
  <g fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M110 46V33"/><circle cx="110" cy="27" r="5" fill="#f7bd3f" stroke="none"/><rect x="44" y="46" width="132" height="124" rx="34"/><path d="M44 92h-9v30h9M176 92h9v30h-9M92 170v14h36v-14"/></g>
  <path d="${strich(PKT,LIN)}" stroke="#f7bd3f" stroke-opacity=".6" stroke-width="1.3" fill="none"/>${PKT.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.800" fill="#f7bd3f"/>`).join('')}</svg>`;
  // Verbindungen zwischen den Feldern und der Mitte, grün sobald ein Feld vollständig ist
  function linien(){
    const n=$('.nz');if(!n)return;const s=$('.nzl',n),b=n.getBoundingClientRect(),m=$('.nzm',n).getBoundingClientRect(),R=m.width/2,cx=m.left+R-b.left,cy=m.top+R-b.top;
    s.innerHTML=$$('.nzf',n).map(f=>{const r=f.getBoundingClientRect(),links=r.left+r.width/2<m.left+R,oben=r.top+r.height/2<m.top+R,neben=links?r.right<=m.left+8:r.left>=m.right-8;let x1,y1,x2,y2,d;
      if(neben){x1=(links?r.right:r.left)-b.left;y1=r.top+r.height/2-b.top;const w=.42;x2=cx+(links?-1:1)*R*Math.cos(w);y2=cy+(oben?-1:1)*R*Math.sin(w);const h=(x2-x1)*.55;d=`M${x1} ${y1}C${x1+h} ${y1} ${x2-h} ${y2} ${x2} ${y2}`}
      else{x1=r.left+r.width/2-b.left;y1=(oben?r.bottom:r.top)-b.top;const w=.55;x2=cx+(links?-1:1)*R*Math.cos(w);y2=cy+(oben?-1:1)*R*Math.sin(w);d=`M${x1} ${y1}Q${x1} ${y2} ${x2} ${y2}`}
      return`<g class="${f.classList.contains('voll')?'voll':f.classList.contains('leer')?'leer':''}"><path d="${d}"/><circle cx="${x1}" cy="${y1}" r="5"/><circle cx="${x2}" cy="${y2}" r="5"/></g>`}).join('')}
  addEventListener('resize',linien);
  /* ---------- Eine Runde ---------- */
  function start(w=naechstes(),zurueck){
    x.vor?.();
    const K=karten(w),eng=innerWidth<620||innerHeight<520,alleK=mix([...K,...fremde(w,K,eng?4:8)]),ges=K.length,fehler=new Set;let gut=0,liegt=0,an=null,fertig=false;
    const zahl=f=>K.filter(k=>k.f===f).length,feld=f=>{const n=zahl(f);return`<section class="nzf nz-${f} ${n?'':'leer'}" data-f="${f}"><button class="nzt" ${n?'':'disabled'}><b>${FELD[f][0]}</b><small>${FELD[f][1]}</small>${n?`<span class="nzc" aria-label="gefunden">0/${n}</span>`:''}</button><div class="nzi">${n?'':`<p>${f==='f'?w.pos==='p'?'Hier gibt es nichts zu finden.':'Dieses Wort verändert sich nicht.':f==='s'?'Kein gebräuchliches Synonym':'Kein direktes Gegenteil'}</p>`}</div></section>`};
    main.innerHTML=`<div class="wrap nzw"><div class="top"><a class="ic" href="#ueben" aria-label="Zurück">${ic('back')}</a><h1>Wortnetz</h1><span class="nzb"><button class="btn line sm" id="nz-n">Nochmal</button><button class="btn sm" id="nz-w">Nächstes Wort</button></span></div>
    <p class="nzs" id="nz-s" role="status">Was gehört zu diesem Wort? Tippe ein Kärtchen an und dann das passende Feld, oder zieh es hinein.</p>
    <div class="nz"><svg class="nzl" aria-hidden="true"></svg>${feld('f')}${feld('k')}<div class="nzm">${kopf}<div class="nzx"><b lang="sv" class="${full(w).length>13?'lang':full(w).length>8?'mittel':''}">${esc(full(w))}</b><span>${esc(kurz(w.de))}</span>${playBtn('w:'+w.id,'sm')}</div></div>${feld('s')}${feld('a')}</div>
    <div class="nzp" id="nz-p"><div class="nzv" id="nz-v">${alleK.map((k,i)=>`<button class="nzk1" data-i="${i}" lang="sv" aria-pressed="false">${esc(k.t)}</button>`).join('')}</div></div>
    <div class="row nzu" role="group" aria-label="Auswahl"><button class="btn line sm" data-nm="1" aria-pressed="${nurMeine}">Meine gelernten Wörter</button><button class="btn line sm" data-nm="" aria-pressed="${!nurMeine}">Alle Wörter</button></div></div>`;
    const sag=(t,k='')=>{const s=$('#nz-s');s.innerHTML=t;s.className='nzs '+k},root=$('.nz');linien();if(!zurueck)scrollTo(0,0);if(S().set.autoplay)play('w:'+w.id,true);
    if(window.ResizeObserver)new ResizeObserver(()=>root.isConnected&&linien()).observe(root);
    const waehl=b=>{an=b;$$('.nzk1').forEach(c=>c.setAttribute('aria-pressed',c===b));root.classList.toggle('ziel',!!b)};
    const chip=(k,c)=>`<button class="nzd ${c}" data-play="${esc(k.key)}" aria-label="${esc(k.t)} anhören"><b lang="sv">${esc(k.t)}</b> <span>${esc(k.d)}${k.von?`, gehört zu „${esc(k.von)}“`:''}</span></button>`;
    const weg=()=>{let g=$('#nz-g');if(!g){$('#nz-p').insertAdjacentHTML('afterend','<div id="nz-g"><h2>Gehört nicht dazu</h2><div class="nzv"></div></div>');g=$('#nz-g')}return $('.nzv',g)};
    function leg(b,f){
      if(fertig||!b.isConnected)return;const k=alleK[b.dataset.i],ok=k.f===f;waehl(null);b.remove();
      if(k.f){const F=$(`.nzf[data-f="${k.f}"]`);$('.nzi',F).insertAdjacentHTML('beforeend',chip(k,ok?'':'daneben'));liegt++;if(ok)gut++;const n=$$('.nzd',F).length;$('.nzc',F).textContent=n+'/'+zahl(k.f);F.classList.toggle('voll',n===zahl(k.f))}
      else weg().insertAdjacentHTML('beforeend',chip(k,'daneben'));
      if(!ok){fehler.add(f);if(k.f)fehler.add(k.f)}linien();
      const alles=liegt===ges;
      sag(ok?`<b>Richtig!</b> <b lang="sv">${esc(k.t)}</b> ist ${EIN[f]}. Noch ${ges-liegt}.`:k.f?`<b lang="sv">${esc(k.t)}</b> ist ${EIN[k.f]}, ${KEIN[f]}.`:`<b lang="sv">${esc(k.t)}</b> gehört nicht zu „${esc(w.sv)}“, sondern zu „${esc(k.von)}“.`,ok?'ok':'bad');
      if(ok){if(!alles)play(k.key,true)}else if(!x.nix(k.key,k.t))play(k.key,true);
      if(alles)ende(ok)}
    function ende(ok){
      fertig=true;for(const k of['s','a'])if(zahl(k)){const id=k+':'+w.id,o=ue(id);S().ue[id]={s:fehler.has(k)?0:(o?.s||0)+1,n:(o?.n||0)+1,last:Date.now()}}save();serie=gut===ges&&!fehler.size?serie+1:0;
      const rest=$$('#nz-v .nzk1');if(rest.length)weg().insertAdjacentHTML('beforeend',rest.map(b=>chip(alleK[b.dataset.i],'')).join(''));$('#nz-p').remove();root.classList.add('fertig');
      sag(`<b>${gut} von ${ges} Verbindungen gefunden.</b> ${!fehler.size?serie>1?`Fehlerfrei, schon ${serie} Wörter hintereinander!`:'Fehlerfrei!':gut===ges?'Ein Kärtchen gehörte nicht dazu.':'Was orange ist, lag erst woanders.'}`,gut===ges?'ok':'bad');
      const satz=full(w);if(ok){if(!x.yay('w:'+w.id,satz))play('w:'+w.id,true)}$('#nz-w').focus({preventScroll:true});if(innerWidth<620)scrollTo({top:0,behavior:'smooth'})}
    /* Antippen */
    $$('.nzf').forEach(F=>F.addEventListener('click',e=>{if(e.target.closest('.nzd')||F.classList.contains('leer')||fertig)return;an?leg(an,F.dataset.f):sag('Tippe zuerst ein Kärtchen an.')}));
    /* Ziehen: Erst ab einer kleinen Bewegung, sonst gilt es als Antippen. */
    $$('.nzk1').forEach(b=>{let p=null,geist=null,z=null;
      const unter=e=>{const F=document.elementFromPoint(e.clientX,e.clientY)?.closest('.nzf:not(.leer)');if(F!==z){z?.classList.remove('drauf');F?.classList.add('drauf');z=F}};
      const los=()=>{geist?.remove();geist=null;z?.classList.remove('drauf');b.classList.remove('weg');p=null};
      b.addEventListener('pointerdown',e=>{if(e.button)return;p={x:e.clientX,y:e.clientY};z=null;b.setPointerCapture(e.pointerId)});
      b.addEventListener('pointermove',e=>{if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(!geist){if(Math.hypot(dx,dy)<9)return;const r=b.getBoundingClientRect();geist=b.cloneNode(true);geist.classList.add('geist');geist.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px`;document.body.append(geist);b.classList.add('weg');waehl(b)}
        geist.style.transform=`translate(${dx}px,${dy}px) rotate(-2deg)`;unter(e)});
      b.addEventListener('pointerup',()=>{const F=z,gezogen=!!geist;los();if(gezogen){b.dataset.zug=1;setTimeout(()=>delete b.dataset.zug,50);F?leg(b,F.dataset.f):waehl(null)}});
      b.addEventListener('pointercancel',()=>{los();waehl(null)});
      b.addEventListener('click',()=>{if(b.dataset.zug)return;waehl(an===b?null:b)})});
    $('#nz-n').onclick=()=>start(w,true);$('#nz-w').onclick=()=>start();$$('[data-nm]').forEach(b=>b.onclick=()=>{nurMeine=!!b.dataset.nm;start()})}
  return{start:()=>start(),probe:w=>({k:karten(w),f:fremde(w,karten(w),8)})};
}

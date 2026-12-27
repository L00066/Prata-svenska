// Bilderspiel: Ein schwedisches Wort erscheint, dazu sechs Bilder. Jedes auf Anhieb richtige Bild gibt einen Punkt.
// Gefragt und gezeigt werden nur Wörter, die im Lernen schon dran waren oder abgehakt sind.
export function spiel(x){
  const{$,$$,esc,ic,pic,main,norm,save,BY,U,playBtn,mix}=x,S=()=>x.S(),BILDER=6,ZEIT=60,RUNDE=20,OK=new Set(U.b),GR=new Map;
  U.k.forEach((g,i)=>g.forEach(w=>GR.set(w,[...(GR.get(w)||[]),i])));
  let uhr=0,punkte=0;
  const topf=()=>x.learned().filter(w=>w.im&&(w.own||OK.has(w.id))),teile=w=>w.im.startsWith('data:')?[w.id]:w.im.split(/\s+/);
  // Zwei Bilder passen nicht zusammen, wenn sie sich ähneln oder die Wörter fast dasselbe bedeuten.
  const beisst=(a,b)=>a.id===b.id||teile(a).some(t=>teile(b).includes(t))||(GR.get(a.id)||[]).some(g=>(GR.get(b.id)||[]).includes(g))||x.senses(a).some(s=>x.senses(b).includes(s))||[...(a.syn||[]),...(a.ant||[])].some(s=>s[0]===b.id);
  function auswahl(w,l){
    const o=[],m=mix(l),nah=m.filter(v=>v.pos===w.pos&&v.tf===w.tf),rest=m.filter(v=>v.pos===w.pos||w.pos==='prep');
    for(const v of[...nah.slice(0,3),...rest,...m]){if(o.length===BILDER-1)break;if(!beisst(w,v)&&!o.some(u=>beisst(u,v)))o.push(v)}
    return mix([w,...o])}
  const rek=m=>S().ue['g:'+m]?.best||0;
  const oben=t=>`<div class="top"><a class="ic" href="#ueben" aria-label="Zurück">${ic('back')}</a><span class="mut">${t}</span></div>`;
  const zu=()=>{clearInterval(uhr);uhr=0};
  function start(){
    zu();const l=topf(),fehlt=8-l.length;
    main.innerHTML=`<div class="wrap" style="max-width:820px">${oben('Üben')}<div class="ph">${pic('🎯','xl')}<div><h1>Bilderspiel</h1><p class="mut">Du siehst ein schwedisches Wort und sechs Bilder. Tippe auf das richtige. Triffst du sofort, gibt es einen Punkt.</p></div></div>
    ${fehlt>0?`<p class="note">Gespielt wird nur mit Wörtern, die du beim Lernen schon gesehen hast. Dir fehl${fehlt===1?'t':'en'} noch ${fehlt} ${fehlt===1?'Wort':'Wörter'} mit passendem Bild.</p><div class="row" style="margin-top:14px"><a class="btn" href="#lernen">Wörter lernen</a></div>`:
    `<p class="mut">${l.length} deiner Wörter spielen mit.</p><div class="spm"><button class="btn" data-m="zeit">Auf Zeit, ${ZEIT} Sekunden<small>${rek('zeit')?`Rekord: ${rek('zeit')} Punkte`:'Noch kein Rekord'}</small></button><button class="btn line" data-m="ruhig">In Ruhe, ${RUNDE} Wörter<small>${rek('ruhig')?`Rekord: ${rek('ruhig')} von ${RUNDE}`:'Noch kein Rekord'}</small></button></div>`}</div>`;
    $$('[data-m]').forEach(b=>b.onclick=()=>los(b.dataset.m))}
  function los(m){
    zu();const l=topf();let vorrat=[],n=0,serie=0,ende=0,aus=false;const falsch=new Map;punkte=0;
    main.innerHTML=`<div class="wrap sp" style="max-width:900px"><div class="top"><button class="ic" id="sx" aria-label="Spiel beenden">${ic('x')}</button><div class="bar"><i id="sb" style="width:${m==='zeit'?100:0}%"></i></div><b class="spk" id="sk" aria-live="polite">0</b></div><div id="sf"></div></div>`;
    $('#sx').onclick=()=>{zu();start()};const feld=$('#sf');
    const fertig=()=>{if(aus||!feld.isConnected)return;aus=true;zu();x.halt();const alt=rek(m),neu=punkte>alt;S().ue['g:'+m]={n:(S().ue['g:'+m]?.n||0)+1,best:Math.max(alt,punkte),last:Date.now()};save();
      const f=[...falsch.values()];main.innerHTML=`<div class="wrap" style="max-width:820px">${oben('Bilderspiel')}<div class="spe"><b>${punkte}</b><span>${punkte===1?'Punkt':'Punkte'}${m==='ruhig'?` von ${RUNDE}`:''}</span></div><p style="text-align:center;font-size:19px">${neu&&punkte?'Neuer Rekord!':`Dein Rekord: ${rek(m)}`}</p><div class="row" style="justify-content:center;margin:18px 0"><button class="btn" id="sn">Noch einmal</button><a class="btn line" href="#ueben">Zur Übungsseite</a></div>${f.length?`<section class="sec"><h2>Schau dir diese noch einmal an</h2><div class="tiles">${f.map(w=>`<div class="tile">${pic(w.im)}<span><b lang="sv">${esc(x.full(w))}</b><span class="mut">${esc(w.de)}</span></span>${playBtn('w:'+w.id,'sm')}</div>`).join('')}</div></section>`:''}</div>`;
      $('#sn').onclick=()=>los(m);scrollTo(0,0);if(punkte)x.yay('',neu?'Nytt rekord!':'Bra spelat!')};
    const next=()=>{
      if(aus||!feld.isConnected)return;if(m==='ruhig'&&n>=RUNDE)return fertig();
      if(!vorrat.length)vorrat=mix(l);let w=vorrat.pop();n++;const o=auswahl(w,l);let ersteWahl=true,gut=false;
      feld.innerHTML=`<div class="spw"><h1 lang="sv">${esc(x.full(w))}</h1>${playBtn('w:'+w.id,'sm')}</div><div class="spg">${o.map((v,i)=>`<button data-b="${i}" aria-label="Bild ${i+1}">${pic(v.im,'xl')}</button>`).join('')}</div>`;
      if(S().set.autoplay)x.play('w:'+w.id,true);
      $$('[data-b]',feld).forEach(b=>b.onclick=()=>{if(gut||aus)return;const v=o[b.dataset.b];
        if(v.id!==w.id){b.disabled=true;b.classList.add('no');serie=0;if(ersteWahl){ersteWahl=false;falsch.set(w.id,w);x.nix('','')}return}
        gut=true;b.classList.add('yes');if(ersteWahl){punkte++;serie++;$('#sk').textContent=punkte;b.insertAdjacentHTML('beforeend','<span class="plus" aria-hidden="true">+1</span>');if(serie%5===0)x.yay('',`${serie} i rad!`)}
        if(m==='ruhig')$('#sb').style.width=n/RUNDE*100+'%';setTimeout(next,ersteWahl?420:800)})};
    if(m==='zeit'){ende=Date.now()+ZEIT*1000;uhr=setInterval(()=>{if(!feld.isConnected)return zu();const r=Math.max(0,ende-Date.now());$('#sb').style.width=r/ZEIT/10+'%';$('#sb').parentElement.classList.toggle('eng',r<10000);if(!r)fertig()},200)}
    next()}
  return{start,rek,genug:()=>topf().length>=8,zu};
}

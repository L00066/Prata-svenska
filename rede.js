// Redewendung des Tages: erscheint beim ersten Öffnen an jedem Tag vor allem anderen. Gespeicherte liegen in S.rw (on: gespeichert, last: wann geändert).
// Welche dran ist, hängt nur vom Datum ab. So zeigen alle Geräte am selben Tag dieselbe.
export function rede(x){
  const{$,$$,esc,ic,main,save,drawNav,toast,playBtn,stop,dayKey,scene}=x,S=()=>x.S(),L=x.L,KEY='svenska-redewendung';
  const STERN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.600 2.600 5.300 5.800.800-4.200 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.200-4.100 5.800-.800z"/></svg>';
  const nr=(t=Date.now())=>{const[j,m,d]=dayKey(t).split('-').map(Number);return Math.floor(Date.UTC(j,m-1,d)/864e5)},vom=t=>L[nr(t)%L.length],an=r=>!!S().rw[r[0]]?.on;
  const gespeichert=()=>L.filter(an).sort((a,b)=>S().rw[b[0]].last-S().rw[a[0]].last),ton=r=>playBtn('m:'+r[0]),finde=sv=>L.find(r=>r[0]===sv);
  const merke=r=>{const on=!an(r);S().rw[r[0]]={on,last:Date.now()};save();return on};
  const wort=r=>r[1]!==r[2]?`Wörtlich: ${esc(r[1])}`:'';
  const knopf=(r,lang)=>`<button class="${lang?'btn line rws':'ic rws'}" data-rw="${esc(r[0])}" aria-pressed="${an(r)}" ${lang?'':`aria-label="${an(r)?'Aus der Sammlung nehmen':'In der Sammlung speichern'}"`}>${STERN}${lang?`<span>${an(r)?'Gespeichert':'Speichern'}</span>`:''}</button>`;
  // Alle Sterne einer Redewendung zeigen denselben Stand, auch wenn sie an mehreren Stellen steht.
  function bind(w,nach){$$('[data-rw]',w).forEach(b=>b.onclick=()=>{const r=finde(b.dataset.rw),on=merke(r);$$('[data-rw]').filter(c=>c.dataset.rw===r[0]).forEach(c=>{c.setAttribute('aria-pressed',on);const s=$('span',c);if(s)s.textContent=on?'Gespeichert':'Speichern';else c.setAttribute('aria-label',on?'Aus der Sammlung nehmen':'In der Sammlung speichern')});nach?.(on)})}
  const zahl=()=>$$('[data-rwn]').forEach(e=>e.textContent=gespeichert().length);
  /* ---------- Bild zum Tagesbeginn ---------- */
  const schon=()=>{try{return localStorage.getItem(KEY)===dayKey()}catch{return false}};
  function zeig(nochmal){
    if($('.rw')||!nochmal&&schon())return;try{localStorage.setItem(KEY,dayKey())}catch{}
    x.vor?.();const r=vom(),n=r[0].length,o=document.createElement('div'),vor=document.activeElement,rest=[main,$('#nav')];
    o.className='rw';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','rw-t');
    o.innerHTML=`<div class="rwi"><p class="rwh">Redewendung des Tages</p><h1 id="rw-t" lang="sv" class="${n>42?'lang':n>24?'mittel':''}">${esc(r[0])}</h1><p class="rwd">${esc(r[2])}</p>${wort(r)?`<p class="rww">${wort(r)}</p>`:''}<div class="row">${ton(r)}${knopf(r,true)}</div><button class="btn sun" id="rw-x">Weiter</button></div><div class="rwb" aria-hidden="true">${scene}</div>`;
    const zu=()=>{stop();o.remove();rest.forEach(e=>e.inert=false);removeEventListener('keydown',taste);vor?.isConnected&&vor.focus?.({preventScroll:true})},taste=e=>{if(e.key==='Escape')zu()};
    document.body.append(o);rest.forEach(e=>e.inert=true);addEventListener('keydown',taste);$('#rw-x').onclick=zu;bind(o,on=>{zahl();toast(on?'In deiner Sammlung gespeichert.':'Aus der Sammlung genommen.')});$('#rw-x').focus({preventScroll:true})}
  /* ---------- Karte auf „Heute“ ---------- */
  const karte=()=>{const r=vom();return`<section class="rwk"><span class="tag">Redewendung des Tages</span><div class="rwz">${ton(r)}<div><p class="rwt" lang="sv">${esc(r[0])}</p><p class="mut">${esc(r[2])}</p></div>${knopf(r)}</div><a class="rwl" href="#rede">Meine Sammlung (<span data-rwn>${gespeichert().length}</span>)</a></section>`};
  const bindKarte=()=>bind($('.rwk'),zahl);
  /* ---------- Sammlung ---------- */
  const zeile=(r,tag)=>`<li><div class="rwz">${ton(r)}<div>${tag?`<small class="mut">${tag}</small>`:''}<p class="rwt" lang="sv">${esc(r[0])}</p><p>${esc(r[2])}</p>${wort(r)?`<p class="mut">${wort(r)}</p>`:''}</div>${knopf(r)}</div></li>`;
  function seite(){
    drawNav('lexikon');const g=gespeichert(),tage=[...Array(14)].map((_,i)=>Date.now()-i*864e5);
    main.innerHTML=`<div class="wrap" style="max-width:820px"><div class="top"><a class="ic" href="#lexikon" aria-label="Zurück zu den Wörtern">${ic('back')}</a><span class="mut">Wörter</span></div><h1 style="margin-top:12px">Meine Redewendungen</h1>
    ${g.length?`<p class="mut" style="margin-top:8px">${g.length} gespeichert. Ein Tipp auf den Stern nimmt eine Redewendung wieder heraus.</p><ul class="rwu">${g.map(r=>zeile(r)).join('')}</ul>`:`<p style="margin-top:12px">Hier ist noch nichts gespeichert. Tippe bei einer Redewendung auf den Stern, dann findest du sie hier wieder.</p>`}
    <section class="sec"><h2>Die letzten 14 Tage</h2><p class="mut">Hier kannst du Redewendungen nachträglich speichern.</p><ul class="rwu">${tage.map((t,i)=>zeile(vom(t),i===0?'Heute':i===1?'Gestern':new Date(t).toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'}))).join('')}</ul></section></div>`;
    bind(main)}
  return{zeig,neu:()=>!schon(),karte,bindKarte,seite};
}

// Ein Tomte, der schwedische Hauswichtel, feiert richtige Antworten und schüttelt bei Fehlern den Kopf. Eigene Zeichnung.
const RUFE=['Hurra!','Bra jobbat!','Heja!','Jippi!','Toppen!','Snyggt!','Precis!','Vad bra!'],TANZ=['hopp','snurr','spark'],TOUR=['purzel','auto','rad'];
const FARBEN=['#f7bd3f','#2478b5','#c8352a','#3f9a5f'];
const bild=`<svg viewBox="0 0 120 170" aria-hidden="true"><ellipse class="tw-s" cx="60" cy="164" rx="30" ry="4.5" fill="#000" opacity=".16"/>
<g class="tw-k"><g class="tw-bl"><path d="M50 132v20" stroke="#5b6b75" stroke-width="11" stroke-linecap="round"/><path d="M36 162c0-7 5-10 12-10h8v10z" fill="#5a3a22"/></g><g class="tw-br"><path d="M70 132v20" stroke="#5b6b75" stroke-width="11" stroke-linecap="round"/><path d="M84 162c0-7-5-10-12-10h-8v10z" fill="#5a3a22"/></g>
<g class="tw-al"><path d="M38 98 18 84" stroke="#2f6d8f" stroke-width="12" stroke-linecap="round"/><circle cx="14" cy="81" r="8" fill="#c8352a"/></g><g class="tw-ar"><path d="M82 98l20-14" stroke="#2f6d8f" stroke-width="12" stroke-linecap="round"/><circle cx="106" cy="81" r="8" fill="#c8352a"/></g>
<path d="M60 78c-20 0-29 24-29 50 0 10 58 10 58 0 0-26-9-50-29-50z" fill="#2f6d8f"/><path d="M31 122c10 6 48 6 58 0v7c0 9-58 9-58 0z" fill="#f7bd3f"/>
<g class="tw-kopf"><circle cx="60" cy="70" r="21" fill="#f3c6a5"/><path d="M39 70c-3 26 9 48 21 54 12-6 24-28 21-54-5 7-13 9-21 9s-16-2-21-9z" fill="#f4f1ea"/><path d="M50 88c1 10 4 19 8 26M70 88c-1 10-4 19-8 26M60 90v26" stroke="#d9d3c6" stroke-width="2" fill="none" stroke-linecap="round"/>
<g class="tw-ges"><path class="tw-zu" d="M46 66q4-5 8 0M66 66q4-5 8 0" stroke="#4a2f20" stroke-width="2.600" fill="none" stroke-linecap="round"/><g class="tw-auf"><circle cx="50" cy="67.500" r="2.800" fill="#4a2f20"/><circle cx="70" cy="67.500" r="2.800" fill="#4a2f20"/><path d="M53.500 83.500q6.500-4 13 0" stroke="#8a2b22" stroke-width="2.600" fill="none" stroke-linecap="round"/></g><circle cx="44" cy="73" r="4" fill="#ee9a86"/><circle cx="76" cy="73" r="4" fill="#ee9a86"/><path class="tw-zu" d="M52 80q8 9 16 0z" fill="#8a2b22"/><ellipse cx="60" cy="74" rx="6.500" ry="5.500" fill="#e79d7c"/></g>
<g class="tw-h"><path d="M35 60C40 34 50 14 74 4c4-1 6 3 3 6-5 6-4 14 0 22 4 9 7 18 8 28z" fill="#c8352a"/><path d="M33 57c14-7 40-7 54 0 3 2 2 9-2 9-15-6-35-6-50 0-4 0-5-7-2-9z" fill="#f4f1ea"/><circle cx="77" cy="7" r="6" fill="#f4f1ea"/></g></g></g></svg>`;
let box=null,z=0,ctx=null,sack=[],vorher='',halt=null;
const ruhig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// Alle sechs Auftritte kommen gemischt dran, bevor sich einer wiederholt.
function naechster(){if(!sack.length){sack=[...TANZ,...TOUR].sort(()=>Math.random()-.5);if(sack.at(-1)===vorher)sack.reverse()}return vorher=sack.pop()}
// Kurze, leise Klänge: Jubel, Hupe oder Klingel
const KLANG={jubel:[[523.25,0,.16],[659.25,.085,.16],[783.99,.17,.16],[1046.5,.255,.3]],auto:[[392,0,.13,'square',.028],[494,0,.13,'square',.028],[392,.2,.22,'square',.028],[494,.2,.22,'square',.028]],rad:[[1760,0,.3,'sine'],[2217,.02,.3,'sine'],[1760,.17,.35,'sine'],[2217,.19,.35,'sine']]};
function klang(art){
  try{ctx??=new(window.AudioContext||window.webkitAudioContext)();if(ctx.state!=='running')ctx.resume().catch(()=>{});const t=ctx.currentTime+.02;
    for(const[f,s,d,typ='triangle',laut=.07]of KLANG[art]||KLANG.jubel){const o=ctx.createOscillator(),g=ctx.createGain(),a=t+s;o.type=typ;o.frequency.value=f;g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(laut,a+.015);g.gain.exponentialRampToValueAtTime(.0008,a+d);o.connect(g).connect(ctx.destination);o.start(a);o.stop(a+d+.05)}}catch{}}
export const da=()=>!!box;
export function weg(){const el=box;if(!el)return;box=null;halt?.();halt=null;clearTimeout(z);el.classList.add('weg');setTimeout(()=>el.remove(),300)}
// Wer weitertippt, will weiter: Dann verschwindet der Wichtel sofort. Anhören darf man trotzdem.
document.addEventListener('click',e=>{if(box&&e.target.closest?.('button,a')&&!e.target.closest('.play,[data-play],[data-say]'))weg()},true);
const sicher=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TROST=['Nästan!','Inte riktigt!','Försök igen!','Hoppsan!','Snart sitter det!'];
// Bei einem Fehler: kurzes, stummes Kopfschütteln mit einem aufmunternden Wort
export function nej(satz=''){
  if(box){halt?.();halt=null;box.remove();clearTimeout(z)}
  const el=box=document.createElement('div');el.className='tw tw-nej';el.dataset.art='nej';el.setAttribute('aria-hidden','true');
  el.innerHTML=`<span class="tw-r" lang="sv">${TROST[Math.floor(Math.random()*TROST.length)]}${satz?`<small>${sicher(satz)}</small>`:''}</span><div class="tw-w">${bild}</div>`;document.body.append(el);z=setTimeout(()=>{if(box===el)weg()},Math.max(2500,1800+satz.length*70))}
export function jubel({ton,satz='',art}={}){
  if(box){halt?.();halt=null;box.remove();clearTimeout(z)}
  let a=art||naechster();if(ruhig()&&TOUR.includes(a))a='hopp';const el=box=document.createElement('div'),ruf=RUFE[Math.floor(Math.random()*RUFE.length)];el.setAttribute('aria-hidden','true');if(ton)klang(a);
  if(TOUR.includes(a)){
    el.className='tw-bahn';el.dataset.art=a;el.innerHTML=`<div class="tw-b" lang="sv"><b>${ruf}</b>${satz?`<span>${sicher(satz)}</span>`:''}</div>`;document.body.append(el);
    halt=tour(el,a,Math.min(7500,Math.max(4600,3400+satz.length*55)),()=>{if(box===el)weg()});return}
  el.className='tw tw-'+a;el.dataset.art=a;
  const konf=Array.from({length:12},(_,i)=>`<i style="--x:${Math.round(Math.cos(i/12*6.28)*(78+Math.random()*30))}px;--y:${Math.round(-60-Math.random()*70)}px;--r:${Math.round(Math.random()*540)}deg;background:${FARBEN[i%4]};animation-delay:${(.1+Math.random()*.25).toFixed(2)}s"></i>`).join('');
  el.innerHTML=`<span class="tw-r" lang="sv">${ruf}${satz?`<small>${sicher(satz)}</small>`:''}</span>${konf}<div class="tw-w">${bild}</div>`;document.body.append(el);z=setTimeout(()=>{if(box===el)weg()},Math.max(2400,1900+satz.length*70))}

/* ---------- Touren am unteren Rand: Purzelbaum, Auto, Fahrrad ---------- */
// Seitenansicht mit beweglichen Armen und Beinen. Koordinaten: Boden y=0, nach oben negativ, Blick nach rechts.
const R=(a,x,y)=>{const c=Math.cos(a),s=Math.sin(a);return[x*c-y*s,x*s+y*c]},G=Math.PI/180,mix=(a,b,t)=>a+(b-a)*t,klemm=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sanft=t=>t*t*(3-2*t);
// Knie oder Ellenbogen: Knick zwischen zwei gleich langen Gliedern
function glied(a,b,l,dir){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.01;if(d>2*l-.2){const f=(2*l-.2)/d;b=[a[0]+dx*f,a[1]+dy*f];dx*=f;dy*=f;d=2*l-.2}const h=Math.sqrt(l*l-d*d/4)*dir;return[[(a[0]+b[0])/2-dy/d*h,(a[1]+b[1])/2+dx/d*h],b]}
const bogen=(a,k,b)=>`M${a.map(v=>v.toFixed(1))}L${k.map(v=>v.toFixed(1))}L${b.map(v=>v.toFixed(1))}`;
const stiefel='<path d="M-6-7h9c7 0 12 3 12 8v2H-6z" fill="#5a3a22"/>',strich=(c,w)=>`<path fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const arm=f=>`<g class="arm">${strich(f?'#255a76':'#2f6d8f',11)}<circle r="7.500" fill="${f?'#a32a21':'#c8352a'}"/></g>`,bein=f=>`<g class="bein">${strich(f?'#48555d':'#5b6b75',11)}<g>${stiefel}</g></g>`;
const kopf=`<g transform="translate(4 -62)"><circle r="20" fill="#f3c6a5"/><circle cx="9" cy="8" r="4" fill="#ee9a86"/><path d="M-12 2C-15 28 0 48 14 53 25 42 27 22 20 9 11 15-2 12-12 2z" fill="#f4f1ea"/><path d="M-2 16c1 10 5 19 10 26M9 17c0 8 2 15 5 21" stroke="#d9d3c6" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M6 13q6 7 13 0z" fill="#8a2b22"/><ellipse cx="19" cy="6" rx="7.500" ry="6" fill="#e79d7c"/><path d="M4 0q4-5.500 8 0" stroke="#4a2f20" stroke-width="2.800" fill="none" stroke-linecap="round"/>
<g transform="translate(-2 -6)"><g class="hut"><path d="M-20-9C-22-32-32-50-52-55-28-66 12-50 20-11z" fill="#c8352a"/><circle cx="-53" cy="-55" r="6.500" fill="#f4f1ea"/></g><path d="M-23-5C-12-16 12-17 22-9c4 3 1 9-3 8-13-5-26-3-38 4-4 2-8-4-4-8z" fill="#f4f1ea"/></g></g>`;
const rumpf=`<g class="rumpf"><path d="M0-54c-17 0-24 22-25 46 0 11 49 11 49 0C23-32 17-54 0-54z" fill="#2f6d8f"/><path d="M-25-12c12 6 38 6 49 0v7c0 9-49 9-49 0z" fill="#f7bd3f"/>${kopf}</g>`;
// Eingerollt: Kinn auf der Brust, Mütze am Rücken, Hände an den Knien
const kugel=`<g class="kugel"><path d="M10-39C-14-46-38-30-41-4c-1 6 7 7 9 1C-28-18-14-30 6-29z" fill="#c8352a"/><circle cx="-37" cy="2" r="5.500" fill="#f4f1ea"/><circle r="32" fill="#2f6d8f"/><path d="M-30 11C-22 27-6 34 8 31L6 22C-6 25-16 18-22 6z" fill="#f7bd3f"/><circle cx="17" cy="-17" r="16" fill="#f3c6a5"/><path d="M4-8C2 6 10 15 22 13 32 4 34-6 31-13 24-6 12-3 4-8z" fill="#f4f1ea"/><path d="M0-22C4-36 22-40 32-30c3 3 0 7-4 6-9-4-17-1-22 6-3 3-7 0-6-4z" fill="#f4f1ea"/><ellipse cx="32" cy="-13" rx="5.500" ry="5" fill="#e79d7c"/><path d="M19-18q3 4 7 0" stroke="#4a2f20" stroke-width="2.400" fill="none" stroke-linecap="round"/><path d="M-2 22 26 14 14 31" stroke="#5b6b75" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 27h14c4 0 7 3 6 8-7 4-14 5-20 4z" fill="#5a3a22"/><path d="M-8-4 8 12 25 9" stroke="#255a76" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="27" cy="9" r="7" fill="#c8352a"/></g>`;
const radbild=(r,s)=>`<g class="rad"><circle r="${r}" fill="${s?'none':'#2b2f33'}" stroke="#2b2f33" stroke-width="4"/>${s?'':`<circle r="${r*.55}" fill="#dfe5e8"/>`}${Array.from({length:s?8:5},(_,i)=>`<path d="M0 0L${R(i*(360/(s?8:5))*G,0,-(s?r:r*.5)).map(v=>v.toFixed(1))}" stroke="${s?'#9aa7ae':'#7d8a92'}" stroke-width="${s?1.4:2.5}"/>`).join('')}<circle r="3" fill="#7d8a92"/></g>`;
const auto=`<g class="wagen"><path d="M-22-52v-22" stroke="#5a3a22" stroke-width="0"/><path d="M26-50 38-76" stroke="#8a9aa3" stroke-width="4" stroke-linecap="round"/><path d="M28-51 39-74 44-72 36-50z" fill="#bfe0f2" opacity=".7"/><path d="M-78-22c-2-18 6-27 22-29h30c5 0 7 4 12 4h32c4 0 6-4 11-4 26 1 44 9 47 29 1 7-3 9-8 9H-70c-5 0-8-3-8-9z" fill="#f7bd3f"/><path d="M-76-30h148" stroke="#2478b5" stroke-width="6"/><path d="M-26-50c-1 12 0 20 3 33M18-47c1 11 0 19-3 30" stroke="#d79b22" stroke-width="2.500" fill="none"/><path d="M-20-38h10" stroke="#8a6414" stroke-width="3" stroke-linecap="round"/><circle cx="70" cy="-34" r="7" fill="#fff6d8" stroke="#d79b22" stroke-width="2"/><rect x="62" y="-20" width="18" height="6" rx="3" fill="#dfe5e8"/><rect x="-84" y="-20" width="18" height="6" rx="3" fill="#dfe5e8"/><g transform="translate(-46 -15)">${radbild(15)}</g><g transform="translate(44 -15)">${radbild(15)}</g></g>`;
const fahrrad=`<g class="fahrrad"><g transform="translate(-36 -23)">${radbild(21,1)}</g><g transform="translate(38 -23)">${radbild(21,1)}</g><path d="M-36-23-14-54 22-58 0-24zM-14-54 0-24M22-58 38-23M22-58 19-72h12" stroke="#c8352a" stroke-width="4.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-24-58h18" stroke="#3a2a20" stroke-width="7" stroke-linecap="round"/><path d="M-36-23-52-78" stroke="#8a9aa3" stroke-width="2.500"/><g transform="translate(-52 -78)"><path d="M0 0-32 6-28 26 5 18z" fill="#2478b5"/><path d="M-11 2-7 21M-31 15 3 8" stroke="#f7bd3f" stroke-width="5"/></g><circle r="7" cx="0" cy="-24" fill="none" stroke="#7d8a92" stroke-width="3"/></g>`;
function tour(el,art,dauer,fertig){
  const nr=document.querySelector('#nav').getBoundingClientRect(),seite=nr.height>nr.width,links=seite?nr.right:0;
  el.style.left=links+'px';el.style.bottom=(seite?0:Math.max(0,innerHeight-nr.top))+'px';
  const W=innerWidth-links,H=260,s=W<560?.72:W>1000?1.05:.9,wagen=art==='auto',velo=art==='rad';
  el.insertAdjacentHTML('beforeend',`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><ellipse class="schatten" ry="5" fill="#000" opacity=".15"/><g class="welt">${wagen?'<g class="rauch"></g>':''}<g class="fig">${arm(1)}${bein(1)}</g>${velo?fahrrad:''}<g class="fig">${rumpf}${bein()}${arm()}</g>${wagen?auto:''}${kugel}</g></svg>`);
  const q=c=>el.querySelector(c),welt=q('.welt'),schatten=q('.schatten'),ball=q('.kugel'),figs=[...el.querySelectorAll('.fig')],[a2,a1]=el.querySelectorAll('.arm'),[b2,b1]=el.querySelectorAll('.bein'),rf=q('.rumpf'),hut=q('.hut'),blase=q('.tw-b'),raeder=[...el.querySelectorAll('.rad')];
  const teil=(g,a,b,l,dir,w=0)=>{const[k,e]=glied(a,b,l,dir);g.firstElementChild.setAttribute('d',bogen(a,k,e));g.lastElementChild.setAttribute('transform',`translate(${e[0].toFixed(1)} ${e[1].toFixed(1)}) rotate(${w})`)};
  function pose({hx=0,hy=-33,w=0,hand1,hand2,fuss1,fuss2,lb=18,la=18,la2=la,dreh1=0,dreh2=0,huetchen=0}){
    const a=w*G,sch=R(a,1,-37),S=[hx+sch[0],hy+sch[1]];rf.setAttribute('transform',`translate(${hx.toFixed(1)} ${(hy+6).toFixed(1)}) rotate(${w.toFixed(1)})`);hut.setAttribute('transform',`rotate(${huetchen.toFixed(1)} 0 -8)`);
    teil(a1,S,hand1,la,1);teil(a2,S,hand2,la2,1);teil(b1,[hx+1,hy],fuss1,lb,-1,dreh1);teil(b2,[hx+3,hy],fuss2,lb,-1,dreh2)}
  const zeig=k=>{ball.style.display=k?'':'none';figs.forEach(f=>f.style.display=k?'none':'')};
  const lauf=p=>{const c=Math.cos(p),n=Math.sin(p);pose({hy:-32-Math.abs(n)*4,w:9,fuss1:[15*c,-2-Math.max(0,-n)*11],fuss2:[-15*c,-2-Math.max(0,n)*11],hand1:[4-22*c,-48],hand2:[8+22*c,-48],huetchen:Math.sin(p*2)*4-4})};
  // Purzelbaum: Die Kugel rollt ohne zu rutschen, der Weg ergibt sich aus Umfang und Drehung.
  const Rk=38,t0=.55,xs=Math.max(70,W*.13),platz=(W-xs-(W<560?70:150))/s,n=klemm(Math.round((platz/(Rk*G)+60)/360),1,5),weg=(360*n-60)*G*Rk,tRoll=n*620+120,tAn=950,tHock=300,tAuf=420,tFreu=1700;
  if(art==='purzel')dauer=tAn+tHock+tRoll+tAuf+tFreu;
  const breit=wagen?190:velo?150:0,von=-breit,bis=W+breit,start=performance.now();let lauft=true;
  function bild(jetzt){
    if(!lauft||!el.isConnected)return;const t=jetzt-start,p=t/dauer;if(p>=1){lauft=false;return fertig()}
    let x,y=0,sw=34;
    if(wagen||velo){
      const e=p<.5?.5*Math.pow(2*p,1.25):1-.5*Math.pow(2-2*p,1.25);x=mix(von,bis,mix(p,e,.35));const v=x/s;raeder.forEach(r=>r.setAttribute('transform',`rotate(${(v/(wagen?15:21)/G%360).toFixed(1)})`));y=Math.sin(t/70)*(wagen?1.3:.5);zeig(false);sw=wagen?78:52;
      const wink=Math.sin(t/130);
      if(wagen){pose({hx:-6,hy:-36+Math.sin(t/90)*1.2,w:4,hand1:[24,-62],hand2:[50+wink*8,-112+Math.abs(wink)*3],la2:38,fuss1:[16,-26],fuss2:[20,-26],la:24,huetchen:-8+wink*4});
        q('.rauch').innerHTML=[0,1,2].map(i=>{const f=((t/700+i/3)%1);return`<circle cx="${(-86-f*46).toFixed(1)}" cy="${(-18-f*20).toFixed(1)}" r="${(3+f*9).toFixed(1)}" fill="#9aa7ae" opacity="${(.5*(1-f)).toFixed(2)}"/>`}).join('')}
      else{const k=v/21/1.7,f=o=>[8.5*Math.cos(k+o),-24+8.5*Math.sin(k+o)-3];pose({hx:-14,hy:-62,w:16,hand1:[27,-73],hand2:p>.38&&p<.7?[52+wink*8,-134+Math.abs(wink)*3]:[27,-73],la2:p>.38&&p<.7?39:25,fuss1:f(0),fuss2:f(Math.PI),lb:25,la:25,huetchen:-14+Math.sin(t/110)*5})}
    }else if(t<tAn){const f=t/tAn;x=mix(-60,xs,f);zeig(false);lauf(t/75);y=0}
    else if(t<tAn+tHock){ // Hocke: Hände auf den Boden, Kopf einziehen
      const f=sanft((t-tAn)/tHock);x=xs+f*8*s;zeig(false);pose({hx:mix(0,-6,f),hy:mix(-33,-24,f),w:mix(9,78,f),hand1:[mix(24,42,f),mix(-48,-6,f)],hand2:[mix(-10,36,f),mix(-48,-5,f)],fuss1:[-2,-2],fuss2:[-9,-2],huetchen:mix(-4,-62,f)})}
    else if(t<tAn+tHock+tRoll){ // Abrollen
      const f=(t-tAn-tHock)/tRoll,g=(1-Math.pow(1-f,1.25))*(360*n-60);x=xs+8*s+(22+g*G*Rk)*s;zeig(true);ball.setAttribute('transform',`translate(0 ${-Rk}) rotate(${(60+g).toFixed(1)})`)}
    else if(t<tAn+tHock+tRoll+tAuf){ // Aufstehen
      const f=sanft((t-tAn-tHock-tRoll)/tAuf);x=xs+(30+weg)*s;zeig(false);pose({hx:mix(-8,0,f),hy:mix(-17,-34,f),w:mix(34,-4,f),hand1:[mix(26,36,f),mix(-26,-92,f)],hand2:[mix(20,-34,f),mix(-24,-92,f)],fuss1:[8,-2],fuss2:[-8,-2],huetchen:mix(-50,6,f)})}
    else{ // Tadaa
      const f=(t-tAn-tHock-tRoll-tAuf)/420,h=Math.abs(Math.sin(f*Math.PI));x=xs+(30+weg)*s;y=-h*20*(f<3?1:0);zeig(false);const w=Math.sin(t/85)*5;pose({hy:-34,w:-4+w*.5,hand1:[36+w*.6,-94-w],hand2:[-35+w*.6,-94+w],fuss1:[8+h*3,-2],fuss2:[-8-h*3,-2],huetchen:6+w});sw=34-h*9}
    welt.setAttribute('transform',`translate(${x.toFixed(1)} ${(H-10+y*s).toFixed(1)}) scale(${s})`);schatten.setAttribute('cx',x.toFixed(1));schatten.setAttribute('cy',H-7);schatten.setAttribute('rx',(sw*s).toFixed(1));
    if(blase){const b=blase.offsetWidth;blase.style.transform=`translate(${klemm(x-b/2,10,Math.max(10,W-b-10)).toFixed(1)}px,0)`;blase.style.opacity=x<10||x>W+20?0:1}
    requestAnimationFrame(bild)}
  if(blase)blase.style.bottom=(wagen?166:velo?196:168)*s+14+'px';
  requestAnimationFrame(bild);return()=>{lauft=false}}

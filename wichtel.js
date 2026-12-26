// Ein Tomte, der schwedische Hauswichtel, tanzt und jubelt nach jeder richtigen Antwort. Eigene Zeichnung.
const RUFE=['Hurra!','Bra jobbat!','Heja!','Jippi!','Toppen!','Snyggt!','Precis!','Vad bra!'],TANZ=['hopp','snurr','spark'];
let zahl=0; // spätestens jedes vierte Mal, sonst zufällig, purzelt er am unteren Rand entlang
const FARBEN=['#f7bd3f','#2478b5','#c8352a','#3f9a5f'];
const bild=`<svg viewBox="0 0 120 170" aria-hidden="true"><ellipse class="tw-s" cx="60" cy="164" rx="30" ry="4.5" fill="#000" opacity=".16"/>
<g class="tw-k"><g class="tw-bl"><path d="M50 132v20" stroke="#5b6b75" stroke-width="11" stroke-linecap="round"/><path d="M36 162c0-7 5-10 12-10h8v10z" fill="#5a3a22"/></g><g class="tw-br"><path d="M70 132v20" stroke="#5b6b75" stroke-width="11" stroke-linecap="round"/><path d="M84 162c0-7-5-10-12-10h-8v10z" fill="#5a3a22"/></g>
<g class="tw-al"><path d="M38 98 18 84" stroke="#2f6d8f" stroke-width="12" stroke-linecap="round"/><circle cx="14" cy="81" r="8" fill="#c8352a"/></g><g class="tw-ar"><path d="M82 98l20-14" stroke="#2f6d8f" stroke-width="12" stroke-linecap="round"/><circle cx="106" cy="81" r="8" fill="#c8352a"/></g>
<path d="M60 78c-20 0-29 24-29 50 0 10 58 10 58 0 0-26-9-50-29-50z" fill="#2f6d8f"/><path d="M31 122c10 6 48 6 58 0v7c0 9-58 9-58 0z" fill="#f7bd3f"/>
<circle cx="60" cy="70" r="21" fill="#f3c6a5"/><path d="M39 70c-3 26 9 48 21 54 12-6 24-28 21-54-5 7-13 9-21 9s-16-2-21-9z" fill="#f4f1ea"/><path d="M50 88c1 10 4 19 8 26M70 88c-1 10-4 19-8 26M60 90v26" stroke="#d9d3c6" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M46 66q4-5 8 0M66 66q4-5 8 0" stroke="#4a2f20" stroke-width="2.600" fill="none" stroke-linecap="round"/><circle cx="44" cy="73" r="4" fill="#ee9a86"/><circle cx="76" cy="73" r="4" fill="#ee9a86"/><path d="M52 80q8 9 16 0z" fill="#8a2b22"/><ellipse cx="60" cy="74" rx="6.500" ry="5.500" fill="#e79d7c"/>
<g class="tw-h"><path d="M35 60C40 34 50 14 74 4c4-1 6 3 3 6-5 6-4 14 0 22 4 9 7 18 8 28z" fill="#c8352a"/><path d="M33 57c14-7 40-7 54 0 3 2 2 9-2 9-15-6-35-6-50 0-4 0-5-7-2-9z" fill="#f4f1ea"/><circle cx="77" cy="7" r="6" fill="#f4f1ea"/></g></g></svg>`;
let box=null,z=0,ctx=null,last=-1;
const pick=n=>{let i;do i=Math.floor(Math.random()*n);while(n>1&&i===last);last=i;return i};
// Kurzer, leiser Jubelklang aus vier Tönen
function klang(){
  try{ctx??=new(window.AudioContext||window.webkitAudioContext)();if(ctx.state!=='running')ctx.resume().catch(()=>{});const t=ctx.currentTime+.02;
    [523.25,659.25,783.99,1046.5].forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),s=t+i*.085;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.07,s+.015);g.gain.exponentialRampToValueAtTime(.0008,s+(i===3?.4:.16));o.connect(g).connect(ctx.destination);o.start(s);o.stop(s+.45)})}catch{}}
export function jubel(ton,art){
  box?.remove();clearTimeout(z);const el=box=document.createElement('div');const purzel=art?art==='purzel':++zahl>=4||zahl>1&&Math.random()<.25;if(purzel)zahl=0;el.className='tw tw-'+(purzel?'purzel':art||TANZ[pick(TANZ.length)]);el.setAttribute('aria-hidden','true');
  const konf=Array.from({length:12},(_,i)=>`<i style="--x:${Math.round(Math.cos(i/12*6.28)*(78+Math.random()*30))}px;--y:${Math.round(-60-Math.random()*70)}px;--r:${Math.round(Math.random()*540)}deg;background:${FARBEN[i%4]};animation-delay:${(.1+Math.random()*.25).toFixed(2)}s"></i>`).join('');
  el.innerHTML=`<span class="tw-r" lang="sv">${RUFE[Math.floor(Math.random()*RUFE.length)]}</span>${konf}<div class="tw-w">${bild}</div>`;
  document.body.append(el);if(ton)klang();
  z=setTimeout(()=>{el.classList.add('weg');z=setTimeout(()=>{el.remove();if(box===el)box=null},300)},purzel?3300:2300)}

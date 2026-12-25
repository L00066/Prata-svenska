// Schreibblatt für Apple Pencil, Finger oder Maus. Es wird nichts erkannt oder bewertet, es geht um das Üben mit der Hand.
const FONT='"Noteworthy","Bradley Hand","Segoe Print","Comic Sans MS",cursive',ROW=92;
export const penHtml=(sv,de,label='Satz mit dem Apple Pencil schreiben')=>`<details class="pen" data-sv="${sv}"><summary>${label}</summary><div class="penin"><p><b lang="sv">${sv}</b> <span class="mut">${de}</span></p><canvas aria-label="Schreibfläche"></canvas><div class="row"><button class="btn line" data-p="ghost" aria-pressed="true">Vorlage ausblenden</button><button class="btn line" data-p="undo">Rückgängig</button><button class="btn line" data-p="clear">Neu anfangen</button></div></div></details>`;
export function bindPen(root){
  for(const d of root.querySelectorAll('.pen')){
    const cv=d.querySelector('canvas'),g=cv.getContext('2d'),text=d.querySelector('b').textContent;
    let W=0,H=0,rows=[],size=40,ghost=true,strokes=[],cur=null,id=null,penSeen=false;
    const css=n=>{cv.style.color=`var(${n})`;return getComputedStyle(cv).color};
    function layout(){
      W=cv.clientWidth;if(!W)return;size=Math.min(46,Math.max(30,W/13));g.font=`${size}px ${FONT}`;rows=[];let l='';
      for(const w of text.split(' ')){const t=l?l+' '+w:w;if(l&&g.measureText(t).width>W-36){rows.push(l);l=w}else l=t}rows.push(l);
      H=Math.max(2,rows.length)*ROW+14;cv.style.height=H+'px';const r=devicePixelRatio||1;cv.width=W*r;cv.height=H*r;g.setTransform(r,0,0,r,0,0);draw();
    }
    function line(s,from=1){
      g.strokeStyle=g.fillStyle=css('--ink');g.lineCap=g.lineJoin='round';
      if(s.length===1){g.beginPath();g.arc(s[0][0],s[0][1],s[0][2]/2,0,7);g.fill();return}
      for(let i=Math.max(1,from);i<s.length;i++){const a=s[i-1],b=s[i],z=s[i-2]||a;g.beginPath();g.lineWidth=(a[2]+b[2])/2;g.moveTo((z[0]+a[0])/2,(z[1]+a[1])/2);g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);if(i===s.length-1)g.lineTo(b[0],b[1]);g.stroke()}
    }
    function draw(){
      g.clearRect(0,0,W,H);
      for(let y=0;y<Math.max(2,rows.length);y++){const b=y*ROW+68;g.lineWidth=1.5;g.setLineDash([]);g.strokeStyle=css('--rule');g.beginPath();g.moveTo(10,b);g.lineTo(W-10,b);g.stroke();
        g.setLineDash([5,7]);g.lineWidth=1;g.beginPath();g.moveTo(10,b-size*.5);g.lineTo(W-10,b-size*.5);g.stroke();g.setLineDash([]);
        if(ghost&&rows[y]){g.font=`${size}px ${FONT}`;g.fillStyle=css('--ghost');g.fillText(rows[y],18,b)}}
      strokes.forEach(s=>line(s));
    }
    const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top,e.pointerType==='pen'?1.6+(e.pressure||.3)*4.4:3.4]};
    cv.addEventListener('pointerdown',e=>{
      if(e.pointerType==='pen'&&!penSeen){penSeen=true;if(cur){strokes.pop();cur=null;draw()}}
      if(penSeen&&e.pointerType==='touch'||cur||e.button>0)return; // Handballen auflegen ist erlaubt
      e.preventDefault();id=e.pointerId;try{cv.setPointerCapture(id)}catch{}cur=[pt(e)];strokes.push(cur);line(cur);
    });
    cv.addEventListener('pointermove',e=>{if(!cur||e.pointerId!==id)return;const n=cur.length,l=e.getCoalescedEvents?.();for(const x of l?.length?l:[e])cur.push(pt(x));line(cur,n)});
    const end=e=>{if(e.pointerId===id)cur=id=null};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
    for(const n of['touchstart','touchmove'])cv.addEventListener(n,e=>e.preventDefault(),{passive:false}); // sonst markiert oder scrollt das iPad beim Schreiben
    d.addEventListener('toggle',()=>{if(d.open){layout();d.scrollIntoView({block:'nearest'})}});
    new ResizeObserver(()=>{if(d.open&&cv.clientWidth!==W)layout()}).observe(d);
    d.addEventListener('click',e=>{const p=e.target.closest('[data-p]')?.dataset.p;if(!p)return;if(p==='ghost'){ghost=!ghost;e.target.textContent=ghost?'Vorlage ausblenden':'Vorlage einblenden';e.target.setAttribute('aria-pressed',ghost)}else if(p==='undo')strokes.pop();else strokes=[];draw()});
  }
}

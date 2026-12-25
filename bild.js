// Bilder zu den Wörtern. Ein Bild besteht aus einem oder mehreren Teilen:
// Emoji aus images.json, „#12“ für eine Zahl, „@name“ für eine Zeichnung, „@cal:mån“ für ein Kalenderblatt oder ein eigenes Foto.
let I={};
export const setImages=o=>{I=o};
const e=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// Kiste und Ball zeigen, wo etwas ist.
const ball=(x,y,r=4.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#e0342b"/><circle cx="${x-r*.3}" cy="${y-r*.35}" r="${r*.28}" fill="#ffb3a8"/>`;
const box=(x=8,y=13,w=16,h=14)=>`<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="#d99a55"/><path d="M${x} ${y}h${w}v3h-${w}z" fill="#b57636"/><path d="M${x+w/2-1.5} ${y}h3v${h}h-3z" fill="#f0c78d"/>`;
const arrow=(x1,y1,x2,y2)=>{const a=Math.atan2(y2-y1,x2-x1),p=d=>`${(x2-4.5*Math.cos(a+d)).toFixed(1)} ${(y2-4.5*Math.sin(a+d)).toFixed(1)}`;return`<path d="M${x1} ${y1}L${x2} ${y2}M${p(.6)}L${x2} ${y2}L${p(-.6)}" stroke="#2478b5" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`};
const open_=`<path d="M7 14h18v13H7z" fill="#b57636"/><path d="M7 14l-4-4M25 14l4-4" stroke="#d99a55" stroke-width="3" stroke-linecap="round"/>`,front=`<path d="M7 19h18v8H7z" fill="#d99a55"/><path d="M14.5 19h3v8h-3z" fill="#f0c78d"/>`;
const flag=(b,...r)=>`<rect x="2" y="7" width="28" height="18" rx="2" fill="${b}"/>`+r.join('');
const cross=(c,w)=>`<path d="M${11-w/2} 7h${w}v18h-${w}zM2 ${16-w/2}h28v${w}H2z" fill="${c}"/>`;
const D={
 i:open_+ball(16,17,5)+front,
 in:open_+front+ball(16,5,4)+arrow(16,10,16,17),
 ur:open_+front+ball(25,6,4)+arrow(14,16,20,8.5),
 pa:box()+ball(16,8.5),
 over:box(8,17,16,11)+ball(16,5.5)+`<path d="M16 11v5" stroke="#2478b5" stroke-width="1.8" stroke-dasharray="1.5 2"/>`,
 under:`<path d="M3 8h26v4H3z" fill="#b57636"/><path d="M5 12h3v16H5zM24 12h3v16h-3z" fill="#d99a55"/>`+ball(16,23.5),
 vid:`<path d="M4 4h4v24H4z" fill="#8a9aa3"/><path d="M8 5h13v9H8z" fill="#2478b5"/>`+ball(13,23.5),
 bredvid:box(3,13,15,14)+ball(24.5,22.5),
 mellan:box(1,14,9,13)+box(22,14,9,13)+ball(16,22.5),
 bakom:ball(22,13,6)+box(5,12,17,15),
 framfor:box(9,7,17,15)+ball(11,22,6),
 genom:`<path d="M13 3h6v26h-6z" fill="#b57636"/><ellipse cx="16" cy="16" rx="3" ry="6" fill="#3a2414"/>`+arrow(3,16,28,16),
 mot:`<path d="M25 4h4v24h-4z" fill="#b57636"/>`+ball(6,16)+arrow(12,16,22,16),
 bord:`<path d="M2 10h28v4H2z" fill="#b57636"/><path d="M5 14h3v14H5zM24 14h3v14h-3z" fill="#d99a55"/>`,
 se:flag('#1c66a8',cross('#fecb2f',4)),
 no:flag('#c8303a',cross('#fff',6),cross('#1d3a77',3)),
 de:`<rect x="2" y="7" width="28" height="18" rx="2" fill="#222"/><path d="M2 13h28v6H2z" fill="#d6281f"/><path d="M2 19h28v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill="#fecb2f"/>`,
 gb:flag('#21407f','<path d="M2 7l28 18M30 7L2 25" stroke="#fff" stroke-width="4"/><path d="M2 7l28 18M30 7L2 25" stroke="#cf2b36" stroke-width="1.6"/><path d="M13 7h6v18h-6zM2 13h28v6H2z" fill="#fff"/><path d="M14.3 7h3.400v18h-3.400zM2 14.300h28v3.400H2z" fill="#cf2b36"/>')};
const svg=b=>`<svg viewBox="0 0 32 32" aria-hidden="true">${b}</svg>`;
const cal=t=>svg(`<rect x="3" y="5" width="26" height="24" rx="4" fill="#fff" stroke="#c9b8b0"/><path d="M3 12V9a4 4 0 0 1 4-4h18a4 4 0 0 1 4 4v3z" fill="#e0342b"/><path d="M10 3v5M22 3v5" stroke="#6d5750" stroke-width="2" stroke-linecap="round"/><text x="16" y="24.5" text-anchor="middle" font-size="${t.length>3?9:11}" font-weight="700" fill="#241512" font-family="system-ui,sans-serif">${e(t)}</text>`);
const num=t=>svg(`<rect x="1" y="3" width="30" height="26" rx="7" fill="#2478b5"/><text x="16" y="${t.length>3?20:21.5}" text-anchor="middle" font-size="${t.length>3?11:t.length>2?13:17}" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">${e(t)}</text>`);
const part=t=>t[0]==='#'&&t.length>1?num(t.slice(1)):t.startsWith('@cal:')?cal(t.slice(5)):t[0]==='@'?svg(D[t.slice(1)]||''):I[t]?svg(I[t]):`<span class="emo">${e(t)}</span>`;
export function pic(im,c=''){
  if(!im)return'';if(im.startsWith('data:image/'))return`<span class="pic ${c}" aria-hidden="true"><img src="${e(im)}" alt=""></span>`;
  const p=im.split(/\s+/).filter(Boolean);return`<span class="pic n${Math.min(p.length,5)} ${c}" aria-hidden="true">${p.map(part).join('')}</span>`;
}
export const missing=im=>!im||im.startsWith('data:')?[]:im.split(' ').filter(t=>t[0]==='@'?!t.startsWith('@cal:')&&!D[t.slice(1)]:t[0]!=='#'&&!I[t]);

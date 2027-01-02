// Hält alle Dateien offline bereit. Neue Fassungen kommen von selbst an: App-Dateien werden bei jedem Start im Netz geprüft,
// Aufnahmen tragen eine Kennung aus audio.json, die sich mit ihrem Inhalt ändert.
const VER='75f0a14f'; // ändert sich mit jeder Fassung, damit das iPad sie bemerkt
const APP='app-v1',AUDIO='audio-v1';
const FILES=['./','index.html','app.css','app.js','lang.js','srs.js','bild.js','pen.js','texte.js','grammatik.js','felder.js','einstufung.js','cloud.js','konto.js','fehler.js','uebungen.js','spiel.js','netz.js','rede.js','wichtel.js','ai.js','aussprache.js','speech-sdk.js','words.json','dialogs.json','content.json','grammatik.json','uebungen.json','images.json','audio.json','manifest.json','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const a=await caches.open(APP);await a.addAll(FILES.map(f=>new Request(f,{cache:'reload'})));
  const v=(await (await a.match('audio.json')).json())._,b=await caches.open(AUDIO);for(const n in v){const u=`audio-${n}.bin?v=${v[n]}`;if(!await b.match(u)){for(const k of await b.keys())if(new URL(k.url).pathname.endsWith(`audio-${n}.bin`))await b.delete(k);await b.add(u)}}self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.endsWith('.bin'))return e.respondWith((async()=>{const c=await caches.open(AUDIO),h=await c.match(e.request);if(h)return h;
    const r=await fetch(e.request,{cache:'no-cache'});if(r.ok){for(const k of await c.keys())if(new URL(k.url).pathname===u.pathname)await c.delete(k);await c.put(e.request,r.clone())}return r})());
  if(u.searchParams.has('t'))return; // Die Frage nach einer neuen Version geht immer ins Netz
  // Zuerst das Netz, damit neue Fassungen sofort ankommen; ohne Netz der Speicher.
  e.respondWith((async()=>{const c=await caches.open(APP);try{const r=await Promise.race([fetch(e.request,{cache:'no-cache'}),new Promise((_,x)=>setTimeout(x,4000))]);if(r.ok)c.put(e.request,r.clone());return r}catch{return await c.match(e.request)||await c.match(e.request,{ignoreSearch:true})||await c.match('index.html')}})());
});

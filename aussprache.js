// Freiwillige Prüfung der Aussprache mit Azure Speech. Wird nur geladen, wenn unter Mehr ein Schlüssel eingetragen ist.
// Erst wird die Aufnahme in Text umgewandelt, danach dieselbe Aufnahme Wort für Wort mit diesem Text verglichen.
const RATE=16000;
async function sdk(){if(!window.SpeechSDK)await import('./speech-sdk.js?v=07be25d9');const K=window.SpeechSDK;K.Recognizer.enableTelemetry(false);return K}
function recognizer(K,{key,region},pause){
  const c=K.SpeechConfig.fromSubscription(key,region),P=K.PropertyId;c.speechRecognitionLanguage='sv-SE';
  c.setProperty(P.Speech_SegmentationSilenceTimeoutMs,String(pause));c.setProperty(P.SpeechServiceConnection_InitialSilenceTimeoutMs,'9000');
  const push=K.AudioInputStream.createPushStream(K.AudioStreamFormat.getWaveFormatPCM(RATE,16,1));
  return{push,rec:new K.SpeechRecognizer(c,K.AudioConfig.fromStreamInput(push))}}
const once=(K,rec,ms)=>new Promise(ok=>{
  let z;const end=v=>{clearTimeout(z);try{rec.close()}catch{}ok(v)};z=setTimeout(()=>end({err:'net'}),ms);
  rec.recognizeOnceAsync(r=>{if(r.reason===K.ResultReason.RecognizedSpeech)return end({r});if(r.reason===K.ResultReason.NoMatch)return end({none:true});
    const d=K.CancellationDetails.fromResult(r);end(d.reason===K.CancellationReason.EndOfStream?{none:true}:{err:d.ErrorCode===K.CancellationErrorCode.TooManyRequests?'viel':'net'})},()=>end({err:'net'}))});
const WORKLET=`registerProcessor('mikro',class extends AudioWorkletProcessor{process(i){const c=i[0][0];if(c)this.port.postMessage(c.slice());return true}})`;
const ready=new WeakMap();
async function mic(ctx,onPcm){
  const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  const off=()=>stream.getTracks().forEach(t=>t.stop());
  try{
    if(ctx.state!=='running')await Promise.race([ctx.resume(),new Promise((_,x)=>setTimeout(()=>x(new Error('tippen')),2000))]);
    if(!ready.has(ctx)){const u=URL.createObjectURL(new Blob([WORKLET],{type:'text/javascript'}));await ctx.audioWorklet.addModule(u);URL.revokeObjectURL(u);ready.set(ctx,true)}
    const src=ctx.createMediaStreamSource(stream),node=new AudioWorkletNode(ctx,'mikro',{numberOfOutputs:1}),step=ctx.sampleRate/RATE;let sum=0,n=0,pos=0,buf=[];
    node.port.onmessage=e=>{for(const v of e.data){sum+=v;n++;pos++;if(pos>=step){pos-=step;buf.push(Math.max(-1,Math.min(1,sum/n))*32767);sum=n=0}}
      if(buf.length>=1600){onPcm(Int16Array.from(buf));buf=[]}};
    src.connect(node);node.connect(ctx.destination); // Der Knoten gibt nur Stille aus, muss aber verbunden sein, damit er läuft
    return()=>{node.port.onmessage=null;src.disconnect();node.disconnect();off()};
  }catch(e){off();throw e}
}
// Nimmt eine Äußerung auf. result liefert {text,pcm}, {none:true} oder {err}.
export function hear({key,region,ctx,onReady,onText}){
  let off,push,rec,dead=false,shut=false,z;const chunks=[];
  const stop=()=>{if(shut)return;shut=true;clearTimeout(z);off?.();push?.close()};
  const abort=()=>{dead=true;stop();try{rec?.close()}catch{}};
  const result=(async()=>{
    let K;try{K=await sdk()}catch{return{err:'net'}}if(dead)return{none:true};
    ({push,rec}=recognizer(K,{key,region},1800));rec.recognizing=(_,e)=>{if(!dead)onText(e.result.text)};
    try{off=await mic(ctx,p=>{if(shut)return;chunks.push(p);push.write(p.buffer)})}catch(e){shut=true;push.close();try{rec.close()}catch{}return{err:e?.name==='NotAllowedError'?'mic':e?.message==='tippen'?'tap':'nomic'}}
    if(dead){off();return{none:true}}
    if(!shut)z=setTimeout(stop,28000); // Bewertet werden höchstens 30 Sekunden am Stück
    onReady();const o=await once(K,rec,45000);stop();
    if(!o.r)return o;const pcm=new Int16Array(chunks.reduce((a,c)=>a+c.length,0));let i=0;for(const c of chunks){pcm.set(c,i);i+=c.length}
    return{text:o.r.text,pcm}})();
  return{result,stop,abort};
}
// Vergleicht die Aufnahme mit dem Text. Punkte von 0 bis 100, für jedes Wort einzeln.
export async function assess({key,region,pcm,text,strict}){
  let K;try{K=await sdk()}catch{return{err:'net'}}const{push,rec}=recognizer(K,{key,region},4000);
  new K.PronunciationAssessmentConfig(text,K.PronunciationAssessmentGradingSystem.HundredMark,K.PronunciationAssessmentGranularity.Phoneme,!!strict).applyTo(rec);
  push.write(pcm.buffer);push.write(new ArrayBuffer(RATE));push.close();
  const o=await once(K,rec,20000);if(!o.r)return o.none?{none:true}:o;
  try{const p=K.PronunciationAssessmentResult.fromResult(o.r),W=(p.detailResult.Words||[]).map(w=>({w:w.Word,s:Math.round(w.PronunciationAssessment?.AccuracyScore??0),e:w.PronunciationAssessment?.ErrorType})).filter(w=>w.e!=='Insertion');
    return W.length?{score:Math.round(p.accuracyScore),flow:Math.round(p.fluencyScore),words:W}:{none:true}}catch{return{err:'net'}}
}
// Eine Sekunde Stille reicht, um Schlüssel und Region zu prüfen.
export async function probe(o){let K;try{K=await sdk()}catch{return false}const{push,rec}=recognizer(K,o,500);push.write(new ArrayBuffer(RATE*2));push.close();return!(await once(K,rec,12000)).err}

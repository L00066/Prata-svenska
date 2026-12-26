// Regelbasierte Prüfung einfacher schwedischer Sätze. Findet typische Anfängerfehler, keine vollständige Grammatik.
const COMMON = `är var varit ska skulle ha har hade att om som den det de dem dig mig oss er sig honom henne hans hennes deras vår vårt våra ert era sin sitt sina
denna detta dessa så då än vid efter före innan mellan av åt mot hos genom längs kring runt över bakom framför bredvid inne ute upp ner ut in hem bort fram
bara redan snart igen kanske gärna mer mest mindre bättre bäst större störst äldre äldst sämre ganska väldigt jätte mycket för fast eftersom medan
januari februari mars april maj juni juli augusti september oktober november december måndag tisdag onsdag torsdag fredag lördag söndag idag imorgon igår ikväll
morse morgonen kvällen natten dagen elva tolv tretton fjorton femton sexton sjutton arton nitton tjugo trettio fyrtio femtio sextio sjuttio åttio nittio tusen halv kvart
sverige tyskland österrike schweiz norge danmark finland italien spanien frankrike stockholm göteborg malmö berlin hamburg münchen wien zürich pelle
soppa pasta pizza ris sallad juice saft öl vin choklad glass korv gröt yoghurt bulle bullar banan bananer tomat tomater
dator datorn tv radio internet spel fotboll simma simmar springa springer cykla cyklar vandra vandrar bada badar dansa dansar sjunga sjunger
träna tränar studera studerar jobba jobbar handla handlar duscha duschar gå äta sova laga kyssa vila vilar byta byter visa visar flytta flyttar bodde kallas
brun brunt bruna grå grått gråa rosa orange lila mormor morfar farmor farfar son dotter söner döttrar fru sambo syskon kusin kompis kompisar tjej kille
universitet universitetet kontor kontoret bio bion centrum park parken trädgård torget posten bank banken museum museet kyrka kyrkan restaurang restaurangen kafé kaféet
häst hästar älg älgar björn björnar ko kor gris får månen stjärna stjärnor blåser regnar snöar skiner molnigt soligt hel hela helt flera få annan annat andra
ganska trevlig trevligt trevliga skön skönt sköna härlig härligt lycklig lyckligt rolig spännande intressant lättare svårare först sist nästa förra varje både båda
mage magen hals halsen rygg ryggen näsa mun kort kontant swish ja nej jo okej absolut självklart tyvärr tack hallå tjena mår glad pratade lärde börja börjar semester
engelska franska spanska lärt tycker kommer går vaknar ser finns fanns kan får vill ingenting något någonting allt allting ingenstans någonstans`.split(/\s+/);
const DE = {ich:'jag',und:'och',ist:'är',nicht:'inte',habe:'har',bin:'är',wir:'vi',aber:'men',auch:'också',heute:'i dag',gern:'gärna',mein:'min / mitt',meine:'min / mina',sehr:'mycket',mit:'med',das:'det',ein:'en / ett',eine:'en / ett',einen:'en / ett',oder:'eller',aus:'från',von:'från',wohne:'bor',heiße:'heter',heisse:'heter',komme:'kommer',trinke:'dricker',esse:'äter',möchte:'vill',zu:'till',auf:'på',ja:null};
const MODAL = ['vill','kan','måste','ska','skulle','brukar','behöver','ville','kunde','får'];
const PRON = ['jag','du','han','hon','hen','vi','ni','de','det'];
const TIME = ['i dag','idag','i går','igår','i morgon','imorgon','i kväll','ikväll','nu','sedan','sen','ibland','här','där','då','på morgonen','på kvällen','på natten','på måndag','på tisdag','på onsdag','på torsdag','på fredag','på lördag','på söndag','på sommaren','på vintern','på våren','på hösten','varje dag','varje morgon','varje kväll'];
export const norm = s => s.toLowerCase().normalize('NFC').replace(/[^a-zåäöéüß0-9\s-]/g,' ').replace(/\s+/g,' ').trim();
const fold = s => s.replace(/[åä]/g,'a').replace(/[öø]/g,'o').replace(/é/g,'e');
export function dist(a,b){
  let p=[...Array(b.length+1).keys()],pp;
  for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){
    c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],pp[j-2]+1)}
    pp=p;p=c}
  return p[b.length];
}
let KNOWN=new Set,GEN=new Map,VERB=new Map,ADJ=new Set,FINITE=new Set,PRES=new Map,FORMS=new Map;
export function formsOf(w){
  const f=w.f?w.f.split(',').map(x=>x.trim().replace(/^(en|ett) /,'')).filter(x=>x&&x!=='–'&&x[0]!=='('):[];
  const o=new Set([w.sv.toLowerCase(),...f.map(x=>x.toLowerCase())]);
  if(w.pos==='n'&&f.length>=3){const p=f[2];if(/^ett /.test(w.f)&&p===f[0]){o.add(p+'en');o.add(f[1].replace(/et$/,'en'))}else o.add(/r$/.test(p)?p+'na':/n$/.test(p)?p+'a':p+(p.endsWith('e')?'n':'en'))}
  if(w.pos==='v'){const i=w.sv.split(' ')[0];if(/a$/.test(i)&&!w.sv.includes(' ')){o.add(i.slice(0,-1).replace(/([mn])\1$/,'$1'))}}
  return [...o];
}
export function initLang(words,sentences){
  for(const w of COMMON)KNOWN.add(w);
  for(const w of words){
    const F=formsOf(w);FORMS.set(w.id,F);
    for(const f of F)for(const t of norm(f).split(' '))KNOWN.add(t);
    if(w.pos==='n'){const m=w.f.match(/^(en|ett) (\S+?),/);if(m)GEN.set(m[2].toLowerCase(),m[1])}
    if(w.pos==='a')for(const f of F)ADJ.add(f);
    if(w.pos==='v'){
      const [pres,past]=w.f.split(',').map(x=>x.trim().split(' ')[0]),inf=w.sv.split(' ')[0];
      FINITE.add(pres);FINITE.add(past);
      if(pres!==inf){PRES.set(pres,inf);VERB.set(inf,pres)}
    }
  }
  for(const [i,p] of [['simma','simmar'],['springa','springer'],['cykla','cyklar'],['jobba','jobbar'],['studera','studerar'],['träna','tränar'],['handla','handlar'],['bada','badar']]){PRES.set(p,i);VERB.set(i,p);FINITE.add(p)}
  MODAL.forEach(m=>FINITE.add(m));['var','finns','regnar','snöar'].forEach(v=>FINITE.add(v));
  for(const s of sentences)for(const t of norm(s).split(' '))KNOWN.add(t);
}
export const known=t=>KNOWN.has(t)||/^\d+$/.test(t);
export function guess(t){
  let b=null,bd=9;
  for(const k of KNOWN){
    if(Math.abs(k.length-t.length)>2)continue;
    const d=fold(k)===fold(t)?.5:dist(t,k)+(k[0]!==t[0]?.4:0);
    if(d<bd){bd=d;b=k}
  }
  return bd<=(t.length<=3?.5:t.length<=6?1.4:2)?b:null;
}
export const uses=(w,text)=>{const s=' '+norm(text)+' ';return (FORMS.get(w.id)||[w.sv]).some(f=>s.includes(' '+norm(f)+' '))};
export const hasVerb=text=>norm(text).split(' ').some(t=>FINITE.has(t));
export function match(pats,text){
  const s=' '+norm(text)+' ';
  return pats.some(p=>p.endsWith('*')?s.includes(' '+p.slice(0,-1)):s.includes(' '+p+' '));
}
// Liefert Hinweise {bad, good, why}; good kann null sein.
export function check(text){
  const out=[],add=(bad,good,why)=>{if(!out.some(o=>o.bad===bad))out.push({bad,good,why})};
  for(const part of text.split(/[.!?;\n]+/)){
    const raw=part.match(/[\p{L}\d-]+/gu)||[],t=raw.map(x=>x.toLowerCase());
    if(!t.length)continue;
    t.forEach((w,i)=>{
      if(known(w))return;
      if(DE[w])return add(raw[i],DE[w],'Das ist Deutsch.');
      if(i>0&&/^\p{Lu}/u.test(raw[i]))return; // Eigenname
      if(i===0&&t.length===1&&/^\p{Lu}/u.test(raw[0]))return;
      if(/s$/.test(w)&&GEN.has(w.slice(0,-1))||/(en|et|na|or)s$/.test(w)&&KNOWN.has(w.slice(0,-1)))return; // Genitiv: Bilens, barnets
      const g=guess(w);
      if(g)add(raw[i],g,'Schreibweise prüfen.');
    });
    for(let i=0;i<t.length;i++){
      const a=t[i],b=t[i+1],c=t[i+2];
      // Artikel und Possessiv
      if(['en','ett','min','mitt','din','ditt'].includes(a)){
        let n=null,mid='';
        if(GEN.has(b))n=b;else if(ADJ.has(b)&&GEN.has(c)){n=c;mid=b+' '}
        if(n&&!(mid===''&&ADJ.has(b)&&GEN.has(c))&&!(a==='en'&&(t[i-1]==='mer'||['kaffe','te','öl','vin'].includes(n)))) // „en kaffe“: eine Bestellung
        {
          const ett=GEN.get(n)==='ett',fix={en:'ett',ett:'en',min:'mitt',mitt:'min',din:'ditt',ditt:'din'}[a];
          if(/tt$/.test(a)!==ett)add(`${a} ${mid}${n}`,`${fix} ${mid?'… ':''}${n}`,`„${n}“ ist ein ${ett?'ett':'en'}-Wort.`);
        }
      }
      // Modalverb + Infinitiv
      if(MODAL.includes(a)){
        let j=i+1;while(j<t.length&&(PRON.includes(t[j])||['inte','också','bara','gärna','alltid','nu'].includes(t[j])))j++;
        const v=t[j];
        if(PRES.has(v)&&!VERB.has(v)&&!MODAL.includes(v)&&!(a==='får'&&j>i+1))add(`${a} … ${v}`,`${a} … ${PRES.get(v)}`,`Nach „${a}“ steht der Infinitiv.`);
      }
      // jag är heter
      if(a==='är'&&PRON.includes(t[i-1])&&PRES.has(b)&&b!=='är')add(`är ${b}`,b,'Hier reicht das eine Verb.');
      // jag inte förstår
      if(PRON.includes(a)&&b==='inte'&&FINITE.has(c)&&(i===0||['och','men'].includes(t[i-1])))add(`${a} inte ${c}`,`${a} ${c} inte`,'„inte“ steht im Hauptsatz nach dem Verb.');
      // Infinitiv statt Präsens
      if(PRON.includes(a)&&a!=='det'&&VERB.has(b)&&!FINITE.has(b)&&(i===0||['och','men'].includes(t[i-1])))add(`${a} ${b}`,`${a} ${VERB.get(b)}`,'Nach der Person steht das Verb in der Gegenwartsform.');
      // många
      if(a==='mycket'&&b&&/(ar|or|er)$/.test(b)&&known(b)&&!FINITE.has(b)&&!['vacker','säker'].includes(b)&&!PRES.has(b)&&b!=='pengar'&&b!=='kläder'&&b!=='väder'&&b!=='socker')add(`mycket ${b}`,`många ${b}`,'Bei zählbaren Dingen heißt es „många“.');
    }
    // Verb an zweiter Stelle
    const s=t.join(' ');
    for(const x of TIME)if(s.startsWith(x+' ')){
      const r=s.slice(x.length+1).split(' ');
      if(PRON.includes(r[0])&&FINITE.has(r[1])){add(`${x} ${r[0]} ${r[1]}`,`${x} ${r[1]} ${r[0]}`,'Das Verb steht im schwedischen Hauptsatz an zweiter Stelle, wie im Deutschen.');break}
    }
  }
  return out;
}

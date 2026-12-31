// Чистые музыкальные и звуковые расчёты, UI отдельно.
export const RU=['до','до-диез','ре','ре-диез','ми','фа','фа-диез','соль','соль-диез','ля','ля-диез','си'];
export const EN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
export const WHITE=[0,2,4,5,7,9,11];
export const OCTAVES=['субконтроктава','контроктава','большая октава','малая октава','первая октава','вторая октава','третья октава','четвёртая октава','пятая октава'];
export const MIDI_MIN=21,MIDI_MAX=108;
function note(m){if(!Number.isInteger(m)||m<21||m>108)throw Error('Выберите клавишу пианино.');return m;}
export function freq(m){return 440*Math.pow(2,(note(m)-69)/12);}
export function name(m,lang='ru'){note(m);return lang==='en'?EN[m%12]+(Math.floor(m/12)-1):RU[m%12]+' ('+(OCTAVES[Math.floor(m/12)-1]||'октава')+')';}
export function shortName(m,lang='ru'){note(m);return (lang==='en'?EN:RU)[m%12];}
export function keys(start,count){if(!Number.isInteger(start)||start<36||start>84||start%12!==0||!Number.isInteger(count)||count<1||count>3||start+12*count>96)throw Error('Выберите октавы.');return Array.from({length:count*12},(_,i)=>{const m=start+i,pc=m%12,white=WHITE.indexOf(pc);return {m,black:white<0,x:(Math.floor(i/12)*7+(white<0?WHITE.filter(x=>x<pc).length:white)),label:shortName(m),en:shortName(m,'en')};});}
export const KEYCODES=['KeyZ','KeyS','KeyX','KeyD','KeyC','KeyV','KeyG','KeyB','KeyH','KeyN','KeyJ','KeyM','KeyQ','Digit2','KeyW','Digit3','KeyE','KeyR','Digit5','KeyT','Digit6','KeyY','Digit7','KeyU'];
export const KEYLABELS=['Z/Я','S/Ы','X/Ч','D/В','C/С','V/М','G/П','B/И','H/Р','N/Т','J/О','M/Ь','Q/Й','2','W/Ц','3','E/У','R/К','5','T/Е','6','Y/Н','7','U/Г'];
export const CHORDS={major:[0,4,7],minor:[0,3,7],seven:[0,4,7,10],dim:[0,3,6]};
export const CHORD_NAMES={major:'мажорное трезвучие',minor:'минорное трезвучие',seven:'доминантсептаккорд',dim:'уменьшённое трезвучие'};
export function chord(root,type){note(root);const ints=CHORDS[type];if(!ints)throw Error('Выберите вид аккорда.');return ints.map(x=>note(root+x));}
// Запись аккорда терциями: одноимённые чёрные клавиши различаются по функции.
export function chordNames(root,type){const ns=chord(root,type),pc=root%12;const letter=WHITE.lastIndexOf(pc)>=0?WHITE.indexOf(pc):WHITE.filter(x=>x<pc).length-1;return ns.map((m,i)=>{const l=(letter+i*2)%7,base=WHITE[l],d=((m%12-base+18)%12)-6;return RU[base]+(d===1?'-диез':d===-1?'-бемоль':d===2?'-дубль-диез':d===-2?'-дубль-бемоль':'');});}
export const INTERVALS=['прима','малая секунда','большая секунда','малая терция','большая терция','чистая кварта','тритон','чистая квинта','малая секста','большая секста','малая септима','большая септима','чистая октава'];
export function interval(a,b){return Math.abs(note(a)-note(b));}
export function diatonic(m){note(m);const i=WHITE.indexOf(m%12);if(i===-1)throw Error('На стане пока показываем ноты без знаков.');return Math.floor(m/12)*7+i;}
export function staffStep(m,clef){return diatonic(m)-diatonic(clef==='bass'?43:64);}
export function staffSvg(m,clef='treble'){const s=staffStep(m,clef),y=65-s*5;let lines='';for(let i=0;i<5;i++)lines+='<line x1="10" y1="'+(65-i*10)+'" x2="180" y2="'+(65-i*10)+'"/>';for(let i=-2;i>=s;i-=2)lines+='<line x1="99" y1="'+(65-i*5)+'" x2="129" y2="'+(65-i*5)+'"/>';for(let i=10;i<=s;i+=2)lines+='<line x1="99" y1="'+(65-i*5)+'" x2="129" y2="'+(65-i*5)+'"/>';let sign=clef==='bass'?'<path d="M25 40 Q45 12 52 34 Q57 53 28 65 Q50 50 42 35 Q34 24 25 40Z" fill="currentColor"/><circle cx="59" cy="30" r="2.5"/><circle cx="59" cy="40" r="2.5"/>':'<path d="M35 82 Q58 79 44 45 Q22 5 40 3 Q58 4 42 30 Q13 52 28 66 Q51 81 56 58 Q59 36 38 43 Q25 48 39 60" fill="none" stroke-width="2.5"/>';return '<svg viewBox="0 0 190 100" role="img" aria-label="Нота на стане: '+(clef==='bass'?'басовый':'скрипичный')+' ключ"><g stroke="currentColor" stroke-width="1" fill="currentColor">'+lines+sign+'<ellipse cx="114" cy="'+y+'" rx="8" ry="4.4" transform="rotate(-13 114 '+y+')"/><line x1="'+(s>=4?107:121)+'" y1="'+y+'" x2="'+(s>=4?107:121)+'" y2="'+(y+(s>=4?25:-25))+'"/></g></svg>';}
export function staffQuestions(n=20){const a=[];for(let i=0;i<n;i++){const clef=i%2?'bass':'treble',range=clef==='bass'?[43,45,47,48,50,52,53,55,57,59,60]:[60,62,64,65,67,69,71,72,74,76,77,79];a.push({clef,m:range[(Math.floor(i/2)*5+2)%range.length]});}return a;}
export function melodyEvents(m,bpm=100){if(!Number.isFinite(bpm)||bpm<40||bpm>208)throw Error('Темп от 40 до 208.');const ev=[];let t=0;for(const bar of m.bars)for(const [p,q] of bar){const dur=q*60/bpm;if(p!==null)ev.push({m:p,t,d:dur});t+=dur;}return {events:ev,end:t};}
const quizRows=[];
for(const m of [60,62,64,65,67,69,71,72,74,76,77,79,81,83]){
 const v=shortName(m);quizRows.push({q:'Какая нота по буквенной записи '+EN[m%12]+(Math.floor(m/12)-1)+'?',a:v,opts:[v,RU[(m%12+2)%12],RU[(m%12+5)%12]]});
}
for(const clef of ['treble','bass'])for(const m of (clef==='treble'?[60,62,64,65,67,69,71,72,74,76,77,79]:[43,45,47,48,50,52,53,55,57,59,60,62])){
 const v=shortName(m);quizRows.push({q:'Как называется нота на стане?',a:v,opts:[v,RU[(m%12+2)%12],RU[(m%12+5)%12]],m,clef});
}
for(let d=1;d<=12;d++)quizRows.push({q:'Как называется интервал в '+d+' '+(d===1?'полутон':d<5?'полутона':'полутонов')+'?',a:INTERVALS[d],opts:[INTERVALS[d],INTERVALS[(d+3)%13],INTERVALS[(d+7)%13]]});
for(const [t,arr] of Object.entries(CHORDS)){
 quizRows.push({q:'Сколько звуков содержит '+CHORD_NAMES[t]+'?',a:String(arr.length),opts:[String(arr.length),'2',arr.length===3?'4':'3']});
 quizRows.push({q:'Сколько полутонов между первым и вторым звуками: '+CHORD_NAMES[t]+'?',a:String(arr[1]),opts:[String(arr[1]),'2',arr[1]===3?'4':'3']});
}
quizRows.push(...[
 ['Сколько клавиш у полного пианино?','88','76','61'],['Сколько белых клавиш в октаве?','7','5','8'],['Сколько чёрных клавиш в октаве?','5','7','6'],['Сколько полутонов в октаве?','12','7','8'],['Сколько полутонов между соседними клавишами?','1','2','3'],['Сколько полутонов в целом тоне?','2','1','4'],['Какой знак повышает ноту на полутон?','диез','бемоль','бекар'],['Какой знак понижает ноту на полутон?','бемоль','диез','бекар'],['Какая белая клавиша между до и ми?','ре','фа','соль'],['Какая нота после си?','до','ля','ре'],['Какой ключ используют для высоких нот?','скрипичный','басовый','оба всегда'],['Сколько четвертей в половинной ноте?','2','1','4']
].map(([q,a,...other])=>({q,a,opts:[a,...other]})));
export const quiz=Object.freeze(quizRows);
export const HARMONICS=[1,.38,.17,.07];
export function sampleTone(m,t,d){if(t<0||t>d+.21)return 0;const attack=Math.min(1,t/.007),decay=.55+.45*Math.exp(-t*3.2),release=t<=d?1:Math.max(0,1-(t-d)/.21);let v=0;for(let h=1;h<=HARMONICS.length;h++)v+=HARMONICS[h-1]*Math.sin(2*Math.PI*freq(m)*h*t);return .16*attack*decay*release*v;}
export function validateRecording(e){if(!Array.isArray(e)||e.length>2500)throw Error('Запись слишком длинная.');return e.map(x=>{note(x.m);if(!Number.isFinite(x.t)||!Number.isFinite(x.d)||x.t<0||x.t>120||x.d<=0||x.t+x.d>120.001)throw Error('Неверное время записи.');return {m:x.m,t:x.t,d:x.d};});}
export function wav(events,rate=22050){events=validateRecording(events);if(![22050,44100].includes(rate))throw Error('Неверная частота записи.');const length=Math.ceil((Math.max(0,...events.map(e=>e.t+e.d))+.22)*rate),mix=new Float32Array(length);for(const e of events){const f=freq(e.m);const start=Math.round(e.t*rate),end=Math.min(length,start+Math.ceil((e.d+.21)*rate));for(let i=start;i<end;i++){const t=(i-start)/rate,a=Math.min(1,t/.007)*(.55+.45*Math.exp(-t*3.2))*(t<=e.d?1:Math.max(0,1-(t-e.d)/.21));let v=0;for(let h=1;h<=4;h++)v+=HARMONICS[h-1]*Math.sin(2*Math.PI*f*h*t);mix[i]+=.16*a*v;}}const b=new ArrayBuffer(44+length*2),v=new DataView(b);const word=(s,o)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));word('RIFF',0);v.setUint32(4,b.byteLength-8,true);word('WAVEfmt ',8);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);word('data',36);v.setUint32(40,length*2,true);for(let i=0;i<length;i++)v.setInt16(44+2*i,Math.round(Math.tanh(mix[i])*.8*32767),true);return b;}

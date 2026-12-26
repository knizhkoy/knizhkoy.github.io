// Общие функции поиска, выбора вопросов и схем. Сеть и браузер здесь не нужны.
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const normal=s=>String(s??'').toLowerCase().replace(/ё/g,'е').trim();
export function poisk(items,q='',group=''){const s=normal(q);return items.filter(w=>(!group||w.group===group)&&(!s||normal([w.name,w.group,w.summary,...Object.values(w.fields||{})].join(' ')).includes(s)));}
export function rndPosev(seed=1){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
export function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function zadaniya(d,mode='all',n=10,rnd=Math.random){
 let list=d.questions.map(q=>({...q}));
 if(mode==='img'){const pool=d.items.filter(w=>w.img&&!(d.id==='narodnye-promysly'&&normal(w.name)==='палех'));list=pool.map(w=>({img:w.img,prompt:'Назови, что на рисунке.',answer:w.name,options:[w.name,...shuffle(pool.filter(x=>x.name!==w.name).map(x=>x.name),rnd).slice(0,2)],explanation:w.summary}));}
 else if(mode==='tools'){const subset=list.filter(q=>/инструмент|чем |кому |что нуж|кого |кто |пользу/i.test(q.prompt));if(subset.length>=10)list=subset;}
 return shuffle(list,rnd).slice(0,n).map(q=>({...q,options:shuffle(q.options,rnd)}));
}
export function seasonOfMonth(m,south=false){const n=Number(m);if(!Number.isInteger(n)||n<1||n>12)throw Error('Выберите месяц от 1 до 12.');const a=['Зима','Весна','Лето','Осень'];const i=Math.floor(n%12/3);return a[(i+(south?2:0))%4];}
export function monthOfDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Укажите дату.');const [y,m,d]=s.split('-').map(Number),t=new Date(Date.UTC(y,m-1,d));if(t.getUTCFullYear()!==y||t.getUTCMonth()!==m-1||t.getUTCDate()!==d)throw Error('Такой даты нет.');return m;}
export const display=v=>Array.isArray(v)?v.join(', '):String(v??'');
function text(x,y,t,size=4.4,c='#222',anchor='start'){return '<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'" style="fill:'+c+';font-family:PTSans,PT,Arial,sans-serif;text-anchor:'+anchor+'">'+esc(t)+'</text>';}
function line(x1,y1,x2,y2,stroke='#555',width=.7){return '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round"/>';}
export const PLANT_PARTS=['корень','стебель','лист','цветок','плод','семя'];
const label=(n,x,y,tx,ty,bw,answer,click)=>'<g '+(click?'role="button" tabindex="0" data-part="'+n+'" aria-label="'+PLANT_PARTS[n-1]+'"':'')+'>'+line(x,y,tx-1,ty-1,bw?'#333':'#777')+'<rect x="'+tx+'" y="'+(ty-5)+'" width="36" height="8" rx="1" fill="#fff" stroke="#777" stroke-width=".4"/>'+text(tx+2,ty,answer?PLANT_PARTS[n-1]:String(n),4.2)+'</g>';
export function plantSvg({answer=true,bw=false,click=false}={}){
 const green=bw?'#fff':'#87bd74',dark='#405e39',flower=bw?'#fff':'#ffc874',fruit=bw?'#fff':'#f3ac67',soil=bw?'none':'#f0e6cf';
 let s='<rect x="4" y="112" width="172" height="50" fill="'+soil+'" stroke="none"/><path d="M5 112H175" stroke="#888" stroke-dasharray="3 2" fill="none"/>';
 s+='<path d="M88 113V40 M88 84L57 61 M88 73L119 57 M88 93L120 79" stroke="'+dark+'" stroke-width="3.3" fill="none" stroke-linecap="round"/>';
 const leaves='<path d="M57 61Q31 36 36 64Q44 79 78 78Q62 75 57 61Z" fill="'+green+'" stroke="'+dark+'" stroke-width="1.2"/><path d="M119 57Q150 24 143 54Q139 70 99 73Q112 67 119 57Z" fill="'+green+'" stroke="'+dark+'" stroke-width="1.2"/>'+line(39,63,77,78,dark,.8)+line(142,50,100,72,dark,.8);
 s+=leaves; 
 s+='<g fill="'+flower+'" stroke="#725735" stroke-width=".9"><ellipse cx="88" cy="28" rx="7" ry="12"/><ellipse cx="99" cy="36" rx="11" ry="7" transform="rotate(-20 99 36)"/><ellipse cx="96" cy="47" rx="7" ry="11" transform="rotate(-20 96 47)"/><ellipse cx="79" cy="47" rx="7" ry="11" transform="rotate(20 79 47)"/><ellipse cx="76" cy="34" rx="11" ry="7" transform="rotate(20 76 34)"/><circle cx="88" cy="38" r="6" fill="'+(bw?'#fff':'#e4a334')+'"/></g>';
 s+='<g stroke="#77502c" stroke-width="1.2" fill="'+fruit+'"><path d="M120 79C108 68 106 99 123 101C141 101 141 72 128 77Q124 80 120 79Z"/><path d="M125 78Q125 69 128 68" fill="none"/><ellipse cx="124" cy="91" rx="2.8" ry="4.2" fill="'+(bw?'#fff':'#a97849')+'"/></g>';
 s+='<g stroke="#77502c" stroke-width="1.7" fill="none" stroke-linecap="round"><path d="M88 112Q86 131 89 156M87 121Q70 128 65 144M87 126Q108 137 111 154M86 135Q75 141 75 155M92 140Q101 146 102 157M65 142l-9 10M111 153l8 4"/></g>';
 s+=label(1,88,142,7,149,bw,answer,click)+label(2,88,99,7,101,bw,answer,click)+label(3,55,63,7,60,bw,answer,click)+label(4,88,28,132,24,bw,answer,click)+label(5,129,80,139,73,bw,answer,click)+label(6,124,91,138,99,bw,answer,click);
 return '<svg viewBox="0 0 180 166" role="img" aria-label="Схема цветкового растения">'+s+'</svg>';
}
export function seasonSvg({bw=false,answer=true}={}){
 const sun=bw?'#fff':'#ffd45b',earth=bw?'#fff':'#a6d7ee';let s='<ellipse cx="90" cy="87" rx="61" ry="59" fill="none" stroke="#777" stroke-dasharray="2 2"/><circle cx="90" cy="87" r="16" fill="'+sun+'" stroke="#333" stroke-width="1"/>';
 for(const a of [0,45,90,135,180,225,270,315]){const k=a*Math.PI/180;s+=line(90+20*Math.cos(k),87+20*Math.sin(k),90+24*Math.cos(k),87+24*Math.sin(k),'#a47b24',.7);}
 for(const [x,y,t,n] of [[29,87,'Лето',1],[90,146,'Осень',2],[151,87,'Зима',3],[90,28,'Весна',4]]){
  s+='<circle cx="'+x+'" cy="'+y+'" r="12" fill="'+earth+'" stroke="#333" stroke-width=".9"/>'+line(x-7,y+16,x+7,y-16,'#333',1.2)+text(x+8,y-16,'С',4.6)+text(x,y+23,answer?t:String(n),5.5,'#222','middle');
 }
 s+=text(90,87,'Солнце',4.8,'#222','middle')+text(90,8,'Ось Земли сохраняет направление',5.2,'#222','middle')+text(90,177,'Северное полушарие. Схема не в масштабе',4.4,'#555','middle');
 return '<svg viewBox="0 0 180 181" role="img" aria-label="Четыре положения Земли на орбите с одинаковым направлением оси">'+s+'</svg>';
}
export function extraPlantSvg(kind,bw=false){
 const g=bw?'#fff':'#a9cf8a';let s='';
 if(kind==='roots'){
  s='<path d="M42 15V32M136 15V32" stroke="#486c40" stroke-width="3"/><g fill="none" stroke="#845c37" stroke-width="2" stroke-linecap="round"><path d="M42 28V100M42 42Q19 57 18 78M42 55Q65 70 69 90M42 77Q29 90 29 99M136 29Q115 55 105 94M136 29Q130 63 127 99M136 29Q149 62 162 98M136 29Q143 73 144 103M136 29Q160 49 172 80"/></g>'+text(42,113,'Стержневая',4.4,'#222','middle')+text(136,113,'Мочковатая',4.4,'#222','middle');
 }else if(kind==='flower'){
  s='<g stroke="#555" stroke-width="1.1"><path d="M90 96V55" stroke="#456641" stroke-width="3"/><path d="M90 66Q50 64 48 42Q52 19 90 60Q127 19 132 42Q130 64 90 66Z" fill="'+(bw?'#fff':'#f6c3d0')+'"/><path d="M70 66Q90 76 110 66L100 78H80Z" fill="'+g+'"/><path d="M90 30V63" stroke="#9d6e3b" stroke-width="3"/><ellipse cx="90" cy="31" rx="6" ry="3.5" fill="#e4b04c"/><ellipse cx="90" cy="62" rx="8" ry="7" fill="#e4b04c"/><path d="M74 61L70 39M105 61L110 39" stroke="#986d39" stroke-width="2"/><ellipse cx="70" cy="39" rx="5" ry="3" fill="#e4b04c"/><ellipse cx="110" cy="39" rx="5" ry="3" fill="#e4b04c"/></g>'+line(53,41,16,27)+text(6,24,'Лепесток',4.4)+line(70,39,25,48)+text(6,46,'Тычинка',4.4)+line(90,31,136,22)+text(136,20,'Пестик',4.4)+line(90,63,134,61)+text(135,59,'Завязь',4.4)+line(102,76,135,87)+text(132,93,'Чашелистик',4.4);
 }else if(kind==='leaf'){
  s='<path d="M25 92Q45 80 65 66M65 66Q23 5 152 19Q151 94 65 66Z" fill="'+g+'" stroke="#486c40" stroke-width="1.4"/><path d="M26 93L147 22M65 66L52 30M88 57L81 22M107 45L124 66M122 36L143 47" stroke="#486c40" stroke-width="1" fill="none"/>'+line(100,33,114,8)+text(106,7,'Пластинка',4.2)+line(82,56,127,83)+text(127,88,'Жилки',4.2)+line(35,87,13,103)+text(6,109,'Черешок',4.2);
 }else{
  s='<path d="M42 54C34 11 119 6 138 37C158 70 123 103 87 97C55 95 37 76 42 54Z" fill="'+(bw?'#fff':'#e8ba85')+'" stroke="#855a36" stroke-width="2"/><path d="M87 22Q65 47 89 95" fill="none" stroke="#855a36" stroke-width="1.5"/><path d="M83 61Q72 47 66 58Q67 71 79 79Q83 90 79 94" stroke="#537d45" stroke-width="3" fill="none"/>'+line(48,39,9,27)+text(3,25,'Кожура',4.4)+line(118,49,151,26)+text(124,22,'Семядоли',4.4)+line(77,72,21,95)+text(3,101,'Зародыш',4.4);
 }
 return '<svg viewBox="0 0 180 120" role="img" aria-label="Схема строения части растения">'+s+'</svg>';
}
const WATER=[{x:85,y:66,X:85,Y:37},{x:80,y:33,X:64,Y:26},{x:22,y:26,X:22,Y:44},{x:40,y:58,X:66,Y:69},{x:19,y:79,X:19,Y:91},{x:24,y:93,X:70,Y:93}];
export function waterSvg({src='',step=0,answer=true,bw=false}={}){
 let s='';
 if(src&&!bw)s+='<image href="'+esc(src)+'" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>';
 else s+='<rect width="100" height="100" fill="#fff"/><circle cx="84" cy="14" r="7" stroke="#555" fill="none"/><path d="M4 32L20 17 37 44 49 29 65 52H98M2 76Q23 65 42 73Q55 67 72 77H99M0 88Q33 95 70 90Q83 85 100 88M9 19Q10 8 23 14Q36 3 42 19Q47 25 36 26H12Z M48 30Q48 20 59 23Q67 12 77 24Q86 31 75 34H52Z" stroke="#555" stroke-width=".7" fill="none"/>';
 const ids=[1,2,3,4,5,5],m=step||0;
 WATER.forEach((a,i)=>{const n=ids[i];if(m&&m!==n)return;const dx=a.X-a.x,dy=a.Y-a.y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,p1=[a.X-3*ux+1.8*uy,a.Y-3*uy-1.8*ux],p2=[a.X-3*ux-1.8*uy,a.Y-3*uy+1.8*ux];const color=bw?'#222':'#143f6b';s+='<path d="M'+a.x+' '+a.y+'L'+a.X+' '+a.Y+' M'+p1[0]+' '+p1[1]+'L'+a.X+' '+a.Y+'L'+p2[0]+' '+p2[1]+'" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M'+a.x+' '+a.y+'L'+a.X+' '+a.Y+' M'+p1[0]+' '+p1[1]+'L'+a.X+' '+a.Y+'L'+p2[0]+' '+p2[1]+'" stroke="'+color+'" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';if(i!==5)s+='<circle cx="'+(a.x+4)+'" cy="'+(a.y-2)+'" r="3.3" fill="#fff" stroke="'+color+'" stroke-width=".8"/>'+text(a.x+4,a.y-.7,String(n),4,color,'middle');});
 return '<svg viewBox="0 0 100 100" role="img" aria-label="Круговорот воды со стрелками и номерами">'+s+'</svg>';
}

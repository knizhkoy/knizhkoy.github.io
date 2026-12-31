import {shirina} from './shirina.js';
import {SLOVA,razobrat,sPropuskom,ZADANIYA} from './znak.js';
export const OTV='#c2185b';
const T=(t,x,y,size=5.6,o={})=>({t:String(t),x,y,size,...o});
const L=(t,x,y,size=5.6,o={})=>T(t,x,y,size,{sleva:true,...o});
const line=(x1,y1,x2,y2)=>({d:`M${x1} ${y1}L${x2} ${y2}`,m:[0,0,1],stroke:'#777',lw:.25});
const box=(x,y,w,h,fill)=>({d:`M${x} ${y}h${w}v${h}h${-w}Z`,m:[0,0,1],fill,stroke:'#444',lw:.35});
const head=(t,sub)=>[T(t,105,18,7.6),T(sub,105,27,4.6)];
const footer=t=>T(t,105,282,4.6,{c:'#444'});
const from=(s)=>{const q=SLOVA.find(x=>x.slovo===s);if(!q)throw Error('Нет слова: '+s);return q;};
const wrong=s=>s.replace(/[ьъ]/,m=>m==='ь'?'ъ':'ь');
const insert=['вьюга','подъезд','ручьи','объём','съёмка','платье','павильон','разъём','въезд','бельё','съел','пальто','отъезд','письмо','счастье','объект','семья','кольцо','съесть','скамья'].map(from);
const tipi=['альбом','деревья','пальчик','свинья','лось','крылья','стулья','тень','дверь','воробьи','перья','метель','долька','ручьём','пять','вьюнок','боль','соловьи','кровать','жильё'].map(from);
export const SLOGI=[
 ['га, вью','вьюга'],['езд, подъ','подъезд'],['лья, сту','стулья'],['то, паль','пальто'],
 ['ём, подъ','подъём'],['рья, пе','перья'],['бьи, во, ро','воробьи'],['мо, пись','письмо'],
 ['ка, съём','съёмка'],['ём, разъ','разъём'],['тье, пла','платье'],['ньи, о, ле','оленьи'],
 ['льон, бу','бульон'],['льон, поч, та','почтальон'],['льё, жи','жильё'],
 ['ник, подъ, ём','подъёмник']
];
export const OSHIBKI=['объявление','обезьяна','съедобный','вьюга','подъехать','листья','павильон','объектив','копьё','съезд','пальто','письмо','разъезд','свинья','съёмный','крылья','почтальон','счастье','объёмный','кольцо'].map((w,i)=>({w,a:i%2?w:wrong(w),b:i%2?wrong(w):w}));
export const DIKTANT=['семья','съёмка','медведь','воробьи','подъезд','пальто','бельё','разъём','вьюга','письмо','объект','перья','день','ружьё','съел','соловьи','почтальон','дверь','въезд','платье','мышь','крылья','объём','ручьи','тень','бульон','читаешь','съедобный','счастье','стулья'];
function pamyatka(cvet){
 const p=head(cvet?'Мягкий и твёрдый знаки':'Мягкий и твёрдый знаки','Запомни, зачем нужны ь и ъ.');
 const data=[
  ['1. Разделительный ь','Перед е, ё, ю, я, и в середине слова.','После согласного слышится звук [й].','семья, вьюга, ручьи, платье',''],
  ['2. Разделительный ъ','После приставки на согласную','перед е, ё, ю, я пишется ъ.','подъезд, съёмка, объявление',''],
  ['3. Ь показывает мягкость','В конце слова или перед согласной.','Мягкий знак звука не обозначает.','конь, тетрадь, письмо, пальто',''],
  ['4. Ь для формы слова','После шипящих ь нужен для формы.','Мягче согласный от него не становится.','мышь, ночь, читаешь, пишешь',''],
 ];
 const fills=['#fff3c9','#e4edfb','#dff0e4','#fce6ed'];
 data.forEach(([a,b,c,d],i)=>{let y=34+i*55;p.push(box(12,y,186,50,cvet?fills[i]:'#ffffff'),T(a,105,y+10,6.5),T(b,105,y+22,5.2),T(c,105,y+31,5.2),T(d,105,y+43,6.1,{c:cvet?OTV:'#222'}));});
 p.push(T('Запомни: бульон, почтальон, адъютант, объект.',105,266,4.8),
 T('При переносе не отделяй знак от предыдущей буквы.',105,276,4.6));return p;
}
function grid(t,sub,data,row,answer,foot){
 const p=head(answer?t.replace(/\?$/,'')+': ответы':t,answer?'Верные ответы выделены цветом.':sub),h=23.5;
 data.forEach((q,i)=>{const x=12+i%2*96,y=38+Math.floor(i/2)*h;p.push(...row(q,i,x,y,answer));});
 p.push(footer(foot));return p;
}
function listInsert(o){return grid('Вставь ь или ъ','Впиши пропущенный знак и запиши слово целиком.',insert,(q,i,x,y,a)=>[
 L(i+1+'. '+sPropuskom(q.slovo),x,y+5,6),
 ...(a?[L(q.slovo,x+8,y+16,6,{c:OTV,zhirno:true})]:[line(x+7,y+18,x+86,y+18)])
 ],o,'Проверяй буквы перед знаком и после него.');}
function listTip(o){return grid('Что обозначает мягкий знак?','Напиши Р (разделяет) или М (показывает мягкость).',tipi,(q,i,x,y,a)=>[
 L(i+1+'. '+q.slovo,x,y+7,6),
 ...(a?[T(q.tip==='razd'?'Р':'М',x+70,y+7,7,{c:OTV})]:[line(x+61,y+11,x+85,y+11)]),
 ],o,'Ь не обозначает отдельного звука.');}
function listSlog(o){
 const p=head(o?'Составь слова: ответы':'Составь слова из слогов',o?'Слоги поставлены по порядку.':'Поставь слоги в верном порядке. Запиши слова.');
 SLOGI.forEach(([a,w],i)=>{const x=12+i%2*96,y=38+Math.floor(i/2)*29.3;p.push(L(i+1+'. '+a,x,y+5,5.9),...(o?[L(w,x+8,y+19,6.2,{c:OTV,zhirno:true})]:[line(x+7,y+22,x+86,y+22)]));});
 p.push(footer('Сколько в слове гласных, столько и слогов.'));return p;
}
function listMist(o){return grid('Найди ошибки','В каждой паре одно слово неверно. Запиши верное.',OSHIBKI,(q,i,x,y,a)=>[
 L(i+1+'. '+q.a+' / '+q.b,x,y+5,4.8),
 ...(a?[L(q.w,x+8,y+16,6,{c:OTV,zhirno:true})]:[line(x+7,y+18,x+86,y+18)])
 ],o,'Не путай мягкий и твёрдый знаки.');}
function listDict(o){
 const p=head(o?'Словарный диктант: ответы':'Словарный диктант',o?'30 слов для чтения и проверки.':'Запиши 30 слов под диктовку.');
 DIKTANT.forEach((w,i)=>{const x=12+Math.floor(i/10)*63,y=43+(i%10)*23.6;p.push(L(i+1+'.',x,y,5.5),...(o?[L(w,x+10,y,5.6,{c:OTV,zhirno:true})]:[line(x+10,y+2,x+58,y+2)]));});p.push(footer('Проверь написание мягких и твёрдых знаков.'));return p;
}
export const LIST_IDS=['pamyatka','pamyatka-chb','vstav','tip','slogi','oshibki','diktant','otvety'];
export function listyZnak(id){
 switch(id){
 case 'pamyatka':return [pamyatka(true)];
 case 'pamyatka-chb':return [pamyatka(false)];
 case 'vstav':return [listInsert(false)];
 case 'tip':return [listTip(false)];
 case 'slogi':return [listSlog(false)];
 case 'oshibki':return [listMist(false)];
 case 'diktant':return [listDict(false)];
 case 'otvety':return [listInsert(true),listTip(true),listSlog(true),listMist(true),listDict(true)];
 default:throw Error('Неизвестный лист');
 }
}
export function proveritRazmery(parts){
 return parts.flatMap(q=>{if(!q.t)return [];const w=shirina(q.t,q.size,!q.sleva||q.zhirno),l=q.sleva?q.x:q.x-w/2,r=l+w;
 return l<11.99||r>198.01||q.y>285||q.y-q.size<10||q.size<4.4?[{t:q.t,l,r,y:q.y,size:q.size}]:[];});
}

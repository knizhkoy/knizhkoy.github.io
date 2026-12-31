import { VARIANTY, UDARENIYA, ISTOCHNIKI, PROVERENO } from './itsob-dannye.js';
import { shirina } from './shirina.js';
export { VARIANTY, UDARENIYA, ISTOCHNIKI, PROVERENO };
export const MAX = 17, ZACHET = 10;
export const ETAPY = [
 ['Подготовка к чтению и беседе',300],['1. Чтение вслух',120],['2. Беседа по тексту',240],
 ['Подготовка к монологу',120],['3. Монолог',180]
];
export const DATY = ['10 февраля 2027 года','10 марта 2027 года','19 апреля 2027 года'];
export const KRITERII = [
 ['ch1','Ч1. Интонация',1,'Паузы и интонация соответствуют знакам препинания.'],
 ['ch2','Ч2. Темп',1,'Чтение без неоправданной спешки и длинных пауз.'],
 ['ch3','Ч3. Точность чтения',1,'Ни одного искажённого слова.'],
 ...Array.from({length:5},(_,i)=>['d'+(i+1),'Д'+(i+1)+'. Ответ '+(i+1),1,'Ответ полный, верный по тексту, не односложный.']),
 ['m1','М1. Полнота монолога',2,'2 – от 10 фраз по теме, 1 – от 5 до 9, 0 – меньше 5.'],
 ['m2','М2. Логика',1,'Нет логических ошибок; М1 больше нуля.'],
 ['r1','Р1. Произношение',2,'0 ошибок – 2; 1–2 ошибки – 1; от 3 – 0.'],
 ['r2','Р2. Грамматика',2,'0 ошибок – 2; 1–2 ошибки – 1; от 3 – 0.'],
 ['r3','Р3. Речь',2,'0–2 ошибки – 2; 3–4 – 1; от 5 – 0.']
];
const bool = x => x === true || x === 1 || x === '1';
function nat(x){if(typeof x==='string'&&!/^\d+$/.test(x.trim()))return null;const n=Number(x);return x!==null&&x!==undefined&&Number.isSafeInteger(n)&&n>=0?n:null}
export function ocenka(v={}) {
 const started = [v.read,v.dialog,v.monolog].map(bool);
 const numbers = ['phrases','facts','ortho','grammar','speech'];
 if(numbers.some(k=>nat(v[k])===null)) return {ok:false,error:'Введите целое неотрицательное число в каждое поле.'};
 const [phrases,facts,ortho,grammar,speech] = numbers.map(k=>nat(v[k]));
 const scores = {};
 for(let i=1;i<=3;i++) scores['ch'+i]=started[0]&&bool(v['ch'+i])?1:0;
 for(let i=1;i<=5;i++) scores['d'+i]=started[1]&&bool(v['d'+i])?1:0;
 scores.m1=started[2]&&facts<2?(phrases>=10?2:phrases>=5?1:0):0;
 scores.m2=scores.m1>0&&bool(v.logic)?1:0;
 const active=started.filter(Boolean).length>=2;
 scores.r1=active?(ortho===0?2:ortho<=2?1:0):0;
 scores.r2=active?(grammar===0?2:grammar<=2?1:0):0;
 scores.r3=active?(speech<=2?2:speech<=4?1:0):0;
 const groups=[['ch1','ch2','ch3'],['d1','d2','d3','d4','d5'],['m1','m2'],['r1','r2','r3']].map(a=>a.reduce((s,k)=>s+scores[k],0));
 const total=groups.reduce((a,b)=>a+b,0);
 return {ok:true,scores,groups,total,zachet:total>=ZACHET,missing:KRITERII.filter(([k,,max])=>scores[k]<max).map(([,n,,p])=>n+': '+p)};
}
export const PRIMER = {read:true,dialog:true,monolog:true,ch1:true,ch2:true,ch3:true,d1:true,d2:true,d3:true,d4:false,d5:false,phrases:8,facts:0,logic:true,ortho:1,grammar:1,speech:3};
export function ostatok(etap,start,now=Date.now()){
 if(!ETAPY[etap]||!Number.isFinite(start)||!Number.isFinite(now))return 0;
 return Math.max(0,Math.min(ETAPY[etap][1],Math.ceil((start+ETAPY[etap][1]*1000-now)/1000)));
}
export function vremya(sec){sec=Math.max(0,Math.floor(sec)||0);return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
export const LEADINS = [
 'Смысл этой фразы в том, что…','Автор обращает внимание на то, что…','Это суждение подтверждают следующие события…','В тексте говорится о том, что…','В подтверждение приведу две детали…','Одна из деталей текста показывает…','Такой вывод можно сделать потому, что…','Сначала отмечу, какую работу выполнял герой…','Второй важный факт состоит в том, что…','Эти события связаны между собой следующим образом…','Поэтому приведённая мысль объясняет…','Таким образом, в тексте показано…'
];
export const VOPROSY_MONOLOGA = {
 'Описание':['Назовите место и общий вид.','Опишите людей и их действия.','Назовите детали переднего плана.','Опишите задний план и обстановку.','Выскажите своё впечатление.'],
 'Рассказ':['Назовите событие и обстоятельства.','Расскажите, как всё началось.','Опишите ваши действия.','Расскажите, чем завершилось дело.','Объясните, чему вас научил опыт.'],
 'Рассуждение':['Сформулируйте тезис.','Приведите первый довод.','Подкрепите довод примером.','Приведите второй довод.','Сделайте вывод.']
};
export const PRIMER_MONO = ['Мне запомнилась прогулка осенью. В тот день стояла ясная погода.','Мы вышли из дома после обеда. Сначала отправились по знакомой дорожке.','Я заметил, что листья изменили цвет. Мы остановились и рассмотрели красивые клёны.','Затем мы дошли до пруда. После прогулки мы вернулись домой.','Эта прогулка оставила приятное впечатление. Я понял, что полезно замечать красоту привычных мест.'];
export function frazy(text){
 return String(text??'').trim().split(/[.!?…]+(?:\s+|$)/u).filter(s=>/[А-Яа-яЁё]/u.test(s.trim())).length;
}
export function sobratMonolog(a){
 if(!Array.isArray(a)||a.length!==5)return {ok:false,error:'Заполните пять частей плана.'};
 const vals=a.map(x=>String(x??'').trim().replace(/\s+/g,' '));
 const missing=vals.map((x,i)=>!x||frazy(x)<2?i+1:null).filter(Boolean);
 if(missing.length)return {ok:false,error:'Добавьте по два полных предложения в части: '+missing.join(', ')+'.'};
 const text=vals.map(x=>/[.!?…]$/.test(x)?x:x+'.').join('\n\n');
 return {ok:true,text,phrases:frazy(text)};
}
// Для PDF разбиваем авторский текст по ширине с запасом 8 %. Не обрезаем слова.
export function listMonologa(title,text){
 const out=[];let page,y;
 const start=()=>{page=[{t:'Мой монолог',x:105,y:18,size:7}];out.push(page);y=30;};
 const line=(t,sz=4.8,bold=false)=>{if(y>272)start();page.push({t,x:14,y,size:sz,sleva:true,zhirno:bold});y+=7.2;};
 function para(s,size,bold=false){let row=''; for(const word of s.split(/\s+/).filter(Boolean)){if(shirina(word,size,bold)>166)throw new Error('Слишком длинное слово. Разделите его пробелами.');const nw=row?row+' '+word:word;if(row&&shirina(nw,size,bold)>166){line(row,size,bold);row=word;}else row=nw;}if(row)line(row,size,bold);y+=4;}
 start();para(String(title||'Без названия'),5.4,true);
 for(const p of String(text).split(/\n+/).filter(x=>x.trim()))para(p,4.8);
 return out;
}
// Авторские сюжетные рисунки. Координаты 320×176; одна и та же геометрия на экране и листе.
const shape=(d,fill='#fff',stroke='#354052',lw=1.7)=>({d,m:[0,0,1],fill,stroke,lw});
const rect=(x,y,w,h,c)=>shape(`M${x} ${y}h${w}v${h}h${-w}Z`,c);
const circle=(x,y,r,c)=>shape(`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`,c);
const ln=(x,y,X,Y,c='#354052')=>shape(`M${x} ${y}L${X} ${Y}`,'none',c);
const person=(x,y,c,act=0)=>[
 circle(x,y,10,'#efc49e'),shape(`M${x-10} ${y-2}Q${x-12} ${y-16} ${x} ${y-15}Q${x+12} ${y-16} ${x+10} ${y-2}L${x+4} ${y-8}L${x-4} ${y-7}Z`,'#594638'),
 shape(`M${x-10} ${y+12}Q${x} ${y+8} ${x+10} ${y+12}L${x+13} ${y+40}H${x-13}Z`,c),
 ln(x-6,y+40,x-10,y+65),ln(x+6,y+40,x+11,y+65),
 ln(x-10,y+15,x-19,y+32),ln(x+10,y+15,x+22,y+(act?3:31)),
 ln(x-13,y+65,x-6,y+65),ln(x+6,y+65,x+15,y+65)
];
const tree=(x,y)=>[rect(x-4,y,8,44,'#9d7550'),circle(x,y-4,20,'#8bb87b'),circle(x-12,y+5,15,'#8bb87b'),circle(x+12,y+5,15,'#8bb87b')];
const ptica=(x,y,c,k)=>[shape(`M${x-13*k} ${y+4}L${x-4*k} ${y-3}Q${x+6*k} ${y-9} ${x+9*k} ${y-2}L${x+15*k} ${y}L${x+9*k} ${y+2}Q${x+4*k} ${y+10} ${x-5*k} ${y+5}Z`,c),ln(x,y+7,x,y+12),ln(x+3*k,y+7,x+3*k,y+12)];
const book=(x,y)=>[shape(`M${x} ${y}l12 -4 12 4v17l-12 -4 -12 4Z`,'#f7e7af'),ln(x+12,y-4,x+12,y+13)];
const table=(x,y,w)=>[rect(x,y,w,7,'#b98d5e'),rect(x+5,y+7,5,26,'#b98d5e'),rect(x+w-10,y+7,5,26,'#b98d5e')];
const pot=(x,y)=>[shape(`M${x-10} ${y}h20l-3 17h-14Z`,'#cc8962'),ln(x,y,x,y-21,'#49794c'),shape(`M${x} ${y-8}q-16 -18 -18 -7q8 9 18 7M${x} ${y-15}q12 -15 16 -6q-6 10 -16 6`,'#75a767')];
export function risunok(id){
 const indoor=[0,1,3,4,7,10,11].includes(id);
 const out=[rect(2,2,316,172,indoor?'#f9f5eb':'#e8f2f4'),rect(2,128,316,46,indoor?'#e7d8bf':'#c6dfae')];
 const add=(...a)=>out.push(...a.flat());
 if(!indoor){add(tree(35,77),tree(288,68),shape('M2 174L128 128H190L318 174Z','#ded2b4'));}
 if(id===0){add(rect(13,14,100,110,'#cda77d'));for(let j=0;j<3;j++){add(ln(14,47+j*35,112,47+j*35));for(let k=0;k<6;k++)add(rect(18+k*14,20+j*35,10,26,['#a5bbd3','#edbe74','#8cb897'][k%3]));}add(table(205,113,98),rect(220,100,54,8,'#afc3d8'),rect(225,92,50,8,'#d8a769'),person(142,70,'#6388b7'),person(193,70,'#af755d',1),book(148,100));}
 if(id===1){add(rect(24,15,272,68,'#dfedf3'),ln(160,15,160,83),ln(24,49,296,49),rect(24,116,272,17,'#b08a69'),pot(61,115),pot(106,115),pot(244,115),person(144,62,'#7399ad'),person(207,62,'#b28565'),shape('M164 88h20v18h-20ZM184 94l19 -11 3 4 -22 14',' #8ab0c0'.trim()),pot(221,90));}
 if(id===2){add(table(15,108,100),person(130,61,'#8aa9bf',1),person(239,69,'#d59e65'),circle(149,137,22,'#fff'),circle(207,137,22,'#fff'),shape('M149 137L169 108L186 137L149 137L181 118L207 137M169 108L165 100H175M181 118L187 99H199','none'),rect(95,144,6,22,'#8f9b9d'));}
 if(id===3){add(rect(236,62,70,54,'#4c4e56'),rect(240,104,62,9,'#fff'));for(let i=0;i<8;i++)add(ln(243+i*7,104,243+i*7,113));add(person(49,72,'#8ba6bb',1),person(110,74,'#d3a86b'),person(160,74,'#8bb087'),person(210,74,'#bd8a98'),book(118,101),book(165,101),book(214,101));}
 if(id===4){add(rect(25,20,85,42,'#d7edf5'),ln(67,20,67,62),person(88,66,'#a1a9c5'),person(234,66,'#c58f77'),table(55,116,211),pot(151,100),shape('M118 94h23l-4 17h-15Z','#c98964'),shape('M179 94h22l-4 17h-14Z','#bd7b5a'));}
 if(id===5){add(person(115,65,'#85ad8e'),person(211,65,'#9ab0cd'),shape('M180 106Q157 124 165 151H202Q208 124 190 106Z','#6c8d77'),rect(255,104,22,34,'#9da9b1'),rect(249,100,34,5,'#74808a'),rect(136,146,13,6,'#fff'),shape('M217 147l12 -7 3 5 -12 7Z','#d6e6f3'));}
 if(id===6){add(shape('M74 145L239 145L270 171H48Z','#df9d8b'),person(109,75,'#8da9c4'),person(221,75,'#d6b473'),rect(143,130,49,29,'#b28c5e'),shape('M154 130Q168 104 181 130','none'),rect(119,152,15,15,'#f4e5ae'),rect(212,150,15,15,'#d4e7f4'));}
 if(id===7){add(rect(20,15,91,57,'#b78c62'),rect(24,19,83,49,'#e4ddc7'),shape('M25 65L52 30L67 54L84 37L106 65Z','#a3b28a'),rect(115,47,98,76,'#d2e8ed'),shape('M139 115Q126 98 140 78L143 70H156L160 78Q175 94 160 115Z','#c18c6b'),shape('M169 99H197L193 112H173Z','#d9b47a'),person(75,75,'#86a1c8',1),person(255,75,'#b19878'),rect(218,95,20,9,'#fff'));}
 if(id===8){add(rect(244,30,4,105,'#808a91'),rect(218,26,63,38,'#f8fafb'),shape('M227 62h36l-5 17h-26Z','none'),ln(227,62,258,79),ln(263,62,232,79),person(126,65,'#8da8ca',1),person(202,88,'#cc926a'),circle(155,63,10,'#d49854'),shape('M145 63h20M155 53v20','none'),table(26,118,70));}
 if(id===9){add(shape('M2 112Q90 92 160 106T318 100V118Q215 132 133 122T2 134Z','#91c0d4'),shape('M210 104L250 43L318 100Z','#aac39a'),person(103,74,'#af879e'),person(228,88,'#9cb3cf'),ln(142,144,164,77),ln(186,144,164,77),rect(146,75,39,44,'#f5e3b2'),shape('M150 113l14 -22 18 22Z','#93ac83'),book(236,113));}
 if(id===10){add(rect(18,14,284,105,'#d9eef7'),ln(160,14,160,119),ln(18,66,302,66),tree(239,52),rect(224,73,32,19,'#d9b681'),shape('M217 73L240 56L263 73Z','#966f4d'),ptica(212,44,'#7e8e9d',1),ptica(272,62,'#b49971',-1),person(86,75,'#81a9b7',1),person(162,75,'#c4a479'),circle(106,76,5,'#485464'),circle(116,76,5,'#485464'),book(172,109));}
 if(id===11){add(rect(37,15,245,90,'#e9dfc9'));for(let i=0;i<5;i++){let x=47+i*44,y=27+(i%2)*18;add(rect(x,y,34,34,'#fff'),shape(`M${x+3} ${y+29}l14 -22 14 22Z`,['#b5cfb1','#d6b18b','#a6bdd5'][i%3]));}add(person(101,79,'#8fa7c1',1),person(222,75,'#c2969e',1),table(130,126,67),rect(140,115,40,10,'#fff'));}
 return out;
}

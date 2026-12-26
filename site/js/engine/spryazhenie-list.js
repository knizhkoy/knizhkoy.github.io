import {SLOVA,OKONCHANIYA,TSYA,ENDS,PRONOUNS,EXCEPTIONS,strip,byInfinitive,explanation,label} from './spryazhenie.js';
export const MODES=[['conj','Спряжение'],['end','Окончание е или и'],['tsya','-тся или -ться']];
export const NABORY=[['table','Таблица личных окончаний'],['memo','Памятка: как определить спряжение'],['exceptions','Глаголы-исключения'],...MODES,['end-all','Все 90 заданий на окончания'],['tsya-all','Все 60 заданий на -тся и -ться']];
const letters={е:['е','и'],и:['е','и'],ю:['ю','я'],я:['ю','я'],а:['у','а'],у:['у','а']};
const cap=s=>s[0].toUpperCase()+s.slice(1);
const regular=SLOVA.filter(e=>['1','2'].includes(e.conj)&&e.forms[1]&&e.forms[5]&&!e.sense&&e.lemma.length<=14&&e.lemma!=='зиждиться'&&e.lemma!=='зыбиться');
export function questionBank(mode){
 if(mode==='conj')return regular.map(e=>({question:e.stress,answer:label(e.conj),options:['I спряжение','II спряжение'],hint:explanation(e).slice(1).join(' '),lemma:e.lemma}));
 if(mode==='end'||mode==='end-all')return OKONCHANIYA.filter(r=>mode==='end-all'||['е','и'].includes(r[1])).map(([q,a,w,f])=>({question:cap(q),answer:a,options:letters[a],hint:(byInfinitive(w)?explanation(byInfinitive(w)).join(' '):'Начальная форма: '+w+'.')+' Верно: '+f+'.',lemma:w,full:f}));
 if(mode==='tsya'||mode==='tsya-all')return TSYA.map(([q,a,v,w])=>({question:cap(q),answer:a,options:['тся','ться'],hint:'Задайте вопрос: '+v+' '+(a==='ться'?'В вопросе есть ь, значит в инфинитиве тоже.':'В вопросе нет ь, значит в этой личной форме его тоже нет.')+' Верно: '+w+'.',full:w}));
 throw Error('Неизвестный вид задания.');
}
export function shuffle(a,seed){const b=a.slice();let x=Number(seed)>>>0;for(let i=b.length-1;i>0;i--){x=(Math.imul(x,1664525)+1013904223)>>>0;const j=Math.floor(x/4294967296*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
export function tasks(mode,posev=4901,count=10){const pool=questionBank(mode);return shuffle(pool,posev).slice(0,Math.min(pool.length,Math.max(1,Number(count)||10)));}

// Координаты в миллиметрах, общий формат list.js. Поля 12 мм.
const L=12,W=186,R=198,INK='#222222',PINK='#c2185b';
const left=(t,x,y,size=5,b=false,c=INK)=>({t:String(t),x,y,size,sleva:true,zhirno:b,c});
const mid=(t,x,y,size=5,c=INK)=>({t:String(t),x,y,size,c});
const path=(d,lw=.3,stroke='#777777',fill='none')=>({d,m:[0,0,1],stroke,lw,...(fill!=='none'?{fill}:{})});
const rect=(x,y,w,h,fill='#fff',stroke='#777777')=>({d:'M0 0H'+w+'V'+h+'H0Z',m:[x,y,1],fill,stroke,lw:.3});
const line=(x,y,X,Y)=>path('M'+x+' '+y+'L'+X+' '+Y);
export function width(s,size){return Array.from(String(s)).reduce((a,c)=>a+(c==='́'?0:size*(' .,:;!1іl'.includes(c)?.40:'жшщюыЖШЩЮЫМФ'.includes(c)?.98:.70)),0);}
function wrap(t,w,size){const rows=[];let a='';for(const s of String(t).split(/\s+/)){if(a&&width(a+' '+s,size)>w){rows.push(a);a=s;}else a=a?a+' '+s:s;}if(a)rows.push(a);if(rows.some(r=>width(r,size)>w))throw Error('Длинная строка');return rows;}
function para(p,t,x,y,w=W,size=5,bold=false,c=INK,step=size+2){for(const r of wrap(t,w,size)){p.push(left(r,x,y,size,bold,c));y+=step;}return y;}
function head(t,sub){return [mid(t,105,20,8),mid(sub,105,30,4.6,'#555555')];}
const arrow=(p,x,y,Y)=>p.push(path('M'+x+' '+y+'V'+Y+'m-2 -3 2 3 2 -3',.55,INK));
function memo(cvet=true){
 const p=head('Как определить спряжение','Сначала проверь ударение в личной форме.');
 const F=cvet?'#fff2c0':'#eeeeee',G=cvet?'#e9f5d8':'#ffffff';
 p.push(rect(42,39,126,32,F),mid('Поставь глагол в форму «ты» или «они».',105,50,5.3),mid('несёшь, несут / строишь, строят',105,60,5.2));
 arrow(p,105,71,80);
 p.push(rect(30,80,150,26,G),mid('Различительное окончание ударное?',105,96,6.0));
 p.push(path('M105 106V113H57V125m-2 -3 2 3 2 -3M105 113H153V125m-2 -3 2 3 2 -3',.5,INK),mid('ДА',45,119,5),mid('НЕТ',165,119,5));
 p.push(rect(12,126,90,79,F),rect(108,126,90,79,G));
 para(p,'Смотри на личное окончание.',16,135,82,5.4,true);
 para(p,'I: несёшь, несут. II: летишь, летят.',16,154,82,5.2);
 para(p,'-у и -ю есть у обоих спряжений.',16,181,82,5);
 para(p,'Поставь в начальную форму того же вида.',112,135,82,5.1,true);
 para(p,'На -ить и 11 исключений – II.',112,159,82,5.1);
 para(p,'Брить, стелить и остальные обычные глаголы – I.',112,179,82,5.1);
 p.push(rect(12,215,186,65,cvet?'#f6f3e5':'#fff'));
 para(p,'Помни об особых глаголах',16,226,178,6,true);
 para(p,'Хотеть и бежать – разноспрягаемые. Есть, дать, быть имеют особые формы.',16,237,178,5.1);
 para(p,'Если приставка вы- ударная, сравни: вынесешь – несёшь. -ся и -сь не входят в окончание.',16,258,178,5.1);
 return p;
}
function table(cvet=true){
 const p=head('Личные окончания глаголов','Сравни окончания и примеры I и II спряжения.');
 const F=cvet?'#fff2c0':'#eee';
 p.push(rect(L,40,W,25,F));
 const xs=[12,60,129,198],cent=[36,94.5,163.5];
 p.push(mid('Лицо',cent[0],55,6),mid('I спряжение',cent[1],55,6),mid('II спряжение',cent[2],55,6));
 const ex1=['читаю','читаешь','читает','читаем','читаете','читают'],ex2=['строю','строишь','строит','строим','строите','строят'];
 PRONOUNS.forEach((s,i)=>{const y=65+i*31;p.push(rect(L,y,W,31,i%2?'#fff':cvet?'#fff9df':'#f7f7f7'));p.push(mid(s,cent[0],y+15,5.4));for(const [j,k,ex] of [[1,'1',ex1],[2,'2',ex2]]){p.push(mid(ENDS[k][i].split(' / ').map(t=>'-'+t).join(' / '),cent[j],y+12,6.8,cvet?PINK:INK),mid(ex[i],cent[j],y+23,5.6));}});
 for(const x of xs.slice(1,-1))p.push(line(x,40,x,251));
 para(p,'-у и -ю сами по себе не различают спряжения. -ся и -сь не входят в окончание.',12,264,186,5.0,true);
 return p;
}
function exceptions(cvet=true){
 const p=head('11 глаголов-исключений','У этих глаголов – II спряжение.');
 const F=cvet?'#fff2c0':'#eeeeee';
 p.push(rect(12,40,89,174,F),rect(109,40,89,174,cvet?'#e9f5d8':'#ffffff'));
 p.push(mid('4 на -ать',56.5,53,7),mid('7 на -еть',153.5,53,7));
 const a=['гнать','держать','дышать','слышать'];
 const b=['видеть','смотреть','терпеть','вертеть','обидеть','зависеть','ненавидеть'];
 a.forEach((s,i)=>p.push(mid(s,56.5,76+i*33,8)));
 b.forEach((s,i)=>p.push(mid(s,153.5,76+i*20,7.2)));
 p.push(rect(12,225,186,55,cvet?'#f6f3e5':'#fff'),mid('Два исключения I спряжения',105,238,6.8),mid('брить – бреешь, стелить – стелешь',105,252,6.2));
 para(p,'Запомни 4 + 7 = 11 глаголов II спряжения. Сначала проверь, не ударное ли личное окончание.',16,266,178,5);
 return p;
}
const name=m=>m==='conj'?'Определи спряжение':m.startsWith('end')?'Вставь букву в окончание':'-тся или -ться';
function worksheet(a,mode,answer,start=0,headingOverride=''){
 const heading=headingOverride||name(mode),p=head(answer?'Ответы: '+heading:heading,answer?'Сверь ответы по номерам.':mode==='conj'?'Запиши I или II.':mode.startsWith('end')?'Вставь пропущенную букву.':'Допиши -тся или -ться.');
 const h=239/a.length;
 a.forEach((q,i)=>{
  const y=41+i*h,num=(start+i+1)+')';
  p.push(rect(L,y,W,h-1,i%2?'#ffffff':'#fafafa'));
  p.push(left(num,L+2,y+8,5.4,true));
  const filled=mode==='conj'?q.question:answer?q.question.replace('…',q.answer):q.question.replace('…',mode.startsWith('end')?'__':'______');
  const size=mode==='conj'?7:6;
  const safe=width(filled,size)<W-26?size:5.5;
  let end=para(p,filled,L+17,y+8,W-22,safe,true,answer&&mode!=='conj'?PINK:INK,7);
  if(mode==='conj'){
   if(answer)p.push(left(q.answer,L+17,y+h-4,5.4,true,PINK));
   else p.push(line(L+17,y+h-4,R-4,y+h-4));
  }else{
   if(answer)p.push(left(mode.startsWith('end')?'Буква: '+q.answer:q.answer,L+17,y+h-3,4.7,true,PINK));
   else p.push(line(L+17,y+h-4,R-4,y+h-4));
  }
 });
 return p;
}
const group=(rows,n=12)=>{const c=Math.ceil(rows.length/n),base=Math.floor(rows.length/c),extra=rows.length%c,out=[];for(let i=0,j=0;i<c;i++){const z=base+(i<extra?1:0);out.push(rows.slice(j,j+z));j+=z;}return out;};
const known=['читать','строить','играть','клеить','рисовать','любить','гнать','держать','решать','смотреть','брить','стелить'];
export function gotovyeSpryazhenie(id,otvety=true){
 const modes={conj:'conj',end1:'end',end2:'end',tsya:'tsya'},mode=modes[id];
 if(!mode)throw Error('Нет набора.');
 const bank=questionBank(mode);let q;
 if(id==='conj')q=known.map(s=>bank.find(a=>a.lemma===s));
 else if(id==='end1')q=[0,36,1,37,2,38,3,39,4,40,5,41].map(i=>bank[i]);
 else if(id==='end2')q=[28,56,29,57,32,58,33,59,35,60,64,62].map(i=>bank[i]);
 else q=[0,1,4,5,8,9,14,15,22,23,32,33].map(i=>bank[i]);
 if(q.some(x=>!x))throw Error('Не найдено задание.');
 const heading=id==='end1'?'Вставь букву: 1-й уровень':id==='end2'?'Вставь букву: 2-й уровень':'';
 return otvety?[worksheet(q,mode,false,0,heading),worksheet(q,mode,true,0,heading)]:[worksheet(q,mode,false,0,heading)];
}
export function listySpryazhenie(vid='table'){
 const a=typeof vid==='string'?{vid}:vid;
 const own=pages=>a.svoi?pages.map(p=>[...p,mid('книжкой.рф',190,289,3.4,'#555555')]):pages;
 if(a.vid==='table')return own([table(a.cvet!==false)]);if(a.vid==='memo')return own([memo(a.cvet!==false)]);if(a.vid==='exceptions')return own([exceptions(a.cvet!==false)]);
 const n=a.vid==='end-all'?90:a.vid==='tsya-all'?60:Math.max(1,Math.min(30,Number(a.count)||10));
 const q=tasks(a.vid,a.posev??4901,n),p=[],ans=[];let start=0;
 for(const chunk of group(q)){p.push(worksheet(chunk,a.vid,false,start));ans.push(worksheet(chunk,a.vid,true,start));start+=chunk.length;}
 return own(a.otvety===false?p:p.concat(ans));
}

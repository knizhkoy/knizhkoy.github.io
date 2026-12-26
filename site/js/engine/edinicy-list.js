// Листы А4 в формате engine/list.js. Работа с величинами – через edinicy.js.
import {perevesti,sostavnoe,EDINICY} from './edinicy.js';
export const MERY={
 'длина':[['км','м'],['м','дм'],['дм','см'],['см','мм']],
 'масса':[['т','ц'],['ц','кг'],['кг','г'],['г','мг']],
 'площадь':[['км²','га'],['га','а'],['а','м²'],['м²','дм²'],['дм²','см²'],['см²','мм²']],
 'объём':[['км³','м³'],['м³','дм³'],['дм³','см³'],['см³','мм³'],['л','мл'],['л','дм³'],['мл','см³']],
 'время':[['нед','сут'],['сут','ч'],['ч','мин'],['мин','с'],['с','мс']],
 'календарь':[['век','год'],['десятилетие','год'],['год','мес']],
 'скорость':[['м/с','м/мин'],['м/мин','м/ч'],['км/с','км/мин'],['км/мин','км/ч'],['км/ч','м/ч'],['м/с','км/ч'],['км/ч','м/с']]
};
export const segmentText=a=>a.map(x=>typeof x==='string'?x:(x.w?x.w+' ':'')+x.c+'/'+x.z).join('');
export const rel=(a,b)=>'1 '+a+' = '+segmentText(perevesti('1',a,b).otvet);
export const randomSeed=posev=>{let x=Number(posev)>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};};
const rnd=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const choose=(r,a)=>a[rnd(r,0,a.length-1)];
const pairs={
 length:[['м','см'],['км','м'],['дм','см'],['см','мм'],['м','мм']],
 mass:[['кг','г'],['т','кг'],['ц','кг'],['г','мг'],['т','ц']],
 area:[['м²','см²'],['дм²','см²'],['га','м²'],['а','м²'],['км²','га']],
 volume:[['м³','дм³'],['дм³','см³'],['см³','мм³']],
 capacity:[['л','мл'],['л','дм³'],['мл','см³']],
 time:[['ч','мин'],['мин','с'],['сут','ч'],['нед','сут']],
 calendar:[['год','мес'],['век','год'],['десятилетие','год']],
 speed:[['м/с','км/ч'],['км/ч','м/с'],['м/с','м/мин'],['км/ч','м/ч']]
};
export const GOTOVYE_NABORY=[
 {vid:'length-up',nazvanie:'Длина: в мелкие единицы',posev:3101,tip:'convert',group:'length',direction:'down'},
 {vid:'length-back',nazvanie:'Длина: в крупные единицы',posev:3102,tip:'convert',group:'length',direction:'up'},
 {vid:'length-mix',nazvanie:'Составные меры длины',posev:3103,tip:'compound',group:'length'},
 {vid:'mass',nazvanie:'Меры массы',posev:3104,tip:'convert',group:'mass'},
 {vid:'mass-mix',nazvanie:'Килограммы и граммы',posev:3105,tip:'compound',group:'mass'},
 {vid:'area',nazvanie:'Площадь',posev:3106,tip:'convert',group:'area'},
 {vid:'volume',nazvanie:'Кубические единицы',posev:3107,tip:'convert',group:'volume'},
 {vid:'capacity',nazvanie:'Литры и миллилитры',posev:3108,tip:'convert',group:'capacity'},
 {vid:'time',nazvanie:'Меры времени',posev:3109,tip:'convert',group:'time'},
 {vid:'time-mix',nazvanie:'Часы, минуты и секунды',posev:3110,tip:'compound',group:'time'},
 {vid:'speed',nazvanie:'Скорость',posev:3111,tip:'convert',group:'speed'},
 {vid:'calendar',nazvanie:'Календарные единицы',posev:3112,tip:'convert',group:'calendar'},
 {vid:'compare-length',nazvanie:'Сравнение длины и массы',posev:3113,tip:'compare',group:'length-mass'},
 {vid:'compare-mixed',nazvanie:'Сравнение величин',posev:3114,tip:'compare',group:'mixed'},
 {vid:'add-length',nazvanie:'Сложение длины и массы',posev:3115,tip:'add',group:'length-mass'},
 {vid:'add-mixed',nazvanie:'Сложение именованных чисел',posev:3116,tip:'add',group:'mixed'}
];
const CONFIG=Object.fromEntries(GOTOVYE_NABORY.map(q=>[q.vid,q]));
const groupOf=(r,g)=>g==='length-mass'?choose(r,['length','mass']):g==='mixed'?choose(r,['length','mass','time','area','capacity']):g;
const hint=u=>({длина:'Проверь соотношение между единицами длины.',масса:'Проверь, сколько мелких единиц в одной крупной.',площадь:'Для квадратных единиц учитывай квадрат коэффициента длины.',объём:'Для кубических единиц учитывай куб коэффициента длины; 1 л = 1 дм³.',время:'У часа и минуты коэффициент 60, у суток и часа – 24.',календарь:'В году 12 месяцев; длительность месяцев в сутках неодинакова.',скорость:'Учти одновременно путь и время: 1 м/с = 3,6 км/ч.'})[EDINICY[u].gruppa];
const intValue=(n,a,b)=>{
 const t=segmentText(perevesti(String(n),a,b).otvet).slice(0,-b.length-1);
 if(!/^\d+$/.test(t))throw new Error('Ожидался целый результат.');
 return BigInt(t);
};
const step=(chto,stroki,poyasnenie)=>({chto,stroki:stroki.map(s=>[s]),poyasnenie});
function numericOptions(value,unit,r){
 const n=BigInt(value),values=[n,n+1n,n*10n,n/10n,n+10n,n+100n];
 const unique=Array.from(new Set(values.map(String))).slice(0,4);
 return unique.map(v=>v+' '+unit);
}
const SLOVA={год:['год','года','лет'],век:['век','века','веков'],десятилетие:['десятилетие','десятилетия','десятилетий']};
// «3200 год» → «3200 лет»; остальные единицы не склоняются
const poRusski=s=>s.replace(/^(\d+) (год|век|десятилетие)$/,(_,n,u)=>{const d=n%100,e=n%10;return n+' '+SLOVA[u][d>10&&d<20||e>4||e===0?2:e===1?0:1];});
function convertTask(r,g,direction){
 let [big,small]=choose(r,pairs[g]);let a,b,n;
 if(g==='speed'){
  [a,b]=[big,small];n=choose(r,[18,36,54,72,90,108,180,360]);
  if(a==='м/с'&&b==='км/ч')n=rnd(r,1,12)*5;
 }else{
  if(direction==='down'||(direction!=='up'&&r()<.5)){a=big;b=small;n=rnd(r,2,35);}
  else{a=small;b=big;const factor=intValue(1,b,a);n=String(BigInt(rnd(r,2,35))*factor);}
 }
 const result=perevesti(String(n),a,b),answer=segmentText(result.otvet);
 const value=answer.slice(0,-b.length-1);
 return {tip:'convert',question:poRusski(n+' '+a)+' = ? '+(SLOVA[b]?.[2]??b),answer:poRusski(answer),options:numericOptions(value,b,r).map(poRusski),shagi:result.shagi,hint:hint(a),data:{n:String(n),a,b}};
}
function compoundTask(r,g){
 const [big,small]=choose(r,g==='length'?[['м','см'],['дм','см'],['км','м']]:g==='mass'?[['кг','г']]:[['ч','мин'],['мин','с']]);
 const ratio=intValue(1,big,small),a=rnd(r,1,9),b=rnd(r,1,Number(ratio)-1);
 const reverse=r()<.5,raw=reverse?String(BigInt(a)*ratio+BigInt(b))+' '+small+' = ? '+big+' ? '+small:a+' '+big+' '+b+' '+small+' = ? '+small;
 const result=sostavnoe(raw),answer=segmentText(result.otvet);
 const options=reverse?[answer,(a+1)+' '+big+' '+b+' '+small,a+' '+big+' '+(b+1)+' '+small,a+' '+big+' 0 '+small]:numericOptions(answer.slice(0,-small.length-1),small,r);
 return {tip:'convert',question:raw,answer,options,shagi:result.shagi,hint:hint(big)+' Сначала переведи все части в одну единицу.',data:{raw}};
}
function compareTask(r,g){
 const [big,small]=choose(r,pairs[g]),factor=intValue(1,big,small),a=rnd(r,2,15),delta=choose(r,[-1n,0n,1n]),x=BigInt(a)*factor,b=x+delta;
 const answer=x===b?'=':x>b?'>':'<',result=perevesti(String(a),big,small);
 return {tip:'compare',question:a+' '+big+' … '+b+' '+small,answer,options:['<','=','>'],shagi:[...result.shagi,step('Сравни',[x+' '+small+' '+answer+' '+b+' '+small],'Сравни числа с одинаковыми единицами.')],hint:'Переведи оба значения в одну единицу, а затем сравни числа.',data:{a:String(a),big,b:String(b),small}};
}
function addTask(r,g){
 const [big,small]=choose(r,pairs[g]),a=rnd(r,1,8),factor=intValue(1,big,small),b=rnd(r,1,Number(factor)*2);
 const x=intValue(a,big,small),sum=x+BigInt(b),mixed=r()<.5&&factor>1n;
 const base=String(sum)+' '+small,result=mixed?sostavnoe(base+' = ? '+big+' ? '+small):null;
 const answer=result?segmentText(result.otvet):base;
 const options=result?[answer,String(sum/factor+1n)+' '+big+' '+sum%factor+' '+small,String(sum/factor)+' '+big+' '+(sum%factor+1n)+' '+small,String(sum/factor)+' '+big+' '+(sum%factor+2n)+' '+small]:numericOptions(String(sum),small,r);
 return {tip:'add',question:a+' '+big+' + '+b+' '+small+' = ? '+(mixed?big+' ? '+small:small),answer,options,shagi:[...perevesti(String(a),big,small).shagi,step('Сложи',[x+' '+small+' + '+b+' '+small+' = '+base],'Складывай только одинаковые единицы.'),...(result?result.shagi:[])],hint:'Сначала переведи слагаемые в одну единицу. При необходимости выдели целые крупные единицы.',data:{a:String(a),big,b:String(b),small,mixed}};
}
function config(nabor){
 const n=typeof nabor==='string'?{vid:nabor}:nabor;
 const base=CONFIG[n.vid];if(!base)throw new Error('Неизвестный набор.');
 return {...base,...n};
}
export function zadaniyaEdinicy(nabor,count=12){
 const cfg=config(nabor),r=randomSeed(cfg.posev);
 const out=[],used=new Set();
 for(let i=0;out.length<count&&i<1000;i++){
  const g=groupOf(r,cfg.group);
  const t=cfg.tip==='compound'?compoundTask(r,g):cfg.tip==='convert'?convertTask(r,g,cfg.direction):cfg.tip==='compare'?compareTask(r,g):addTask(r,g);
  if(!used.has(t.question)){used.add(t.question);out.push(t);}
 }
 if(out.length!==count)throw new Error('Не получилось собрать набор.');
 return out;
}
export function trenirovkaEdinicy(tip,posev=Date.now(),count=10){
 const choices=GOTOVYE_NABORY.filter(n=>tip==='all'||(tip==='convert'?(n.tip==='convert'||n.tip==='compound'):n.tip===tip));
 const r=randomSeed(posev),out=[],used=new Set();
 for(let i=0;out.length<count&&i<1000;i++){
  const a=choose(r,choices),t=zadaniyaEdinicy({...a,posev:rnd(r,1,2147483647)},1)[0];
  if(!used.has(t.question)){used.add(t.question);out.push(t);}
 }
 return out;
}
export const NABORY=[['table','Таблица всех мер'],...Object.keys(MERY).map(g=>['table-'+g,'Таблица: '+g]),['ladder','Лесенка перевода'],...GOTOVYE_NABORY.map(q=>[q.vid,q.nazvanie])];
const L=12,W=186;
const text=(l,t,x,y,size=4.5,sleva=true,zhirno=!sleva)=>l.push({t:String(t),x,y,size,sleva,zhirno});
const line=(l,x,y,X,Y,lw=.28)=>l.push({d:'M '+x+' '+y+' L '+X+' '+Y,m:[0,0,1],stroke:'#222222',lw,fill:'none'});
export const width=(s,size)=>Array.from(String(s)).reduce((w,c)=>w+size*(' .,:;!1іl'.includes(c)?.40:'жшщюыЖШЩЮЫМФ'.includes(c)?.98:.76),0);
function wrap(s,max,size){
 const out=[];let row='';
 for(const t of String(s).split(/\s+/)){if(row&&width(row+' '+t,size)>max){out.push(row);row=t;}else row=row?row+' '+t:t;}
 if(row)out.push(row);if(out.some(x=>width(x,size)>max))throw Error('Слишком длинная строка: '+s);return out;
}
function para(l,s,x,y,max,size=4.5,zhirno=false){
 const rows=wrap(s,max,size);rows.forEach((v,i)=>text(l,v,x,y+i*(size+1.5),size,true,zhirno));return y+rows.length*(size+1.5);
}
function head(title,sub){
 const l=[],y=para(l,title,L,21,W,5.7,true);para(l,sub,L,y+2,W,4.4);return l;
}
function table(group){
 if(group){
  const l=head('Таблица мер: '+group,'Прочитай равенства. Проверь себя по примерам.');
  let y=48;for(const [a,b] of MERY[group]){
   text(l,rel(a,b),L+4,y,5.6,true,true);line(l,L,y+4,L+W,y+4);y+=23;
  }
  if(group==='календарь')para(l,'Число суток в месяце зависит от календаря. Год бывает обычным или високосным.',L,y,W);
  if(group==='скорость')para(l,'При переводе скорости учитывай и длину пути, и время.',L,y,W);
  return l;
 }
 const l=head('Таблица единиц измерения','Запомни основные соотношения. Используй таблицу для проверки.');
 const cols=[['длина','масса','площадь'],['объём','время','календарь','скорость']];
 cols.forEach((gs,j)=>{let y=42,x=L+j*96;for(const g of gs){
  text(l,g.charAt(0).toUpperCase()+g.slice(1),x,y,4.8,true,true);y+=7;
  for(const [a,b] of MERY[g])y=para(l,rel(a,b),x,y,90,4.2);
  y+=5;
 }});
 return l;
}
function ladder(){
 const l=head('Лесенка перевода','Вниз к мелким единицам – умножай, в обратную сторону – дели.');
 const rows=[
 ['Длина',['км','м','дм','см','мм']],['Масса',['т','ц','кг','г','мг']],
 ['Площадь',['км²','га','а','м²','дм²','см²','мм²']],
 ['Объём',['м³','дм³','см³','мм³']],['Время',['сут','ч','мин','с']],['Вместимость',['л','мл']]
 ];
 rows.forEach(([title,units],i)=>{
  const y=42+i*38; text(l,title,L,y,4.8,true,true);
  const w=W/units.length;
  units.forEach((u,j)=>{const x=L+w*(j+.5);text(l,u,x,y+11,4.6,false);line(l,x-w*.28,y+15,x+w*.28,y+15,.4);
   if(j<units.length-1){const k=intValue(1,u,units[j+1]);text(l,'· '+k,x+w*.5,y+23,4.2,false);line(l,x+w*.30,y+12,x+w*.7,y+12);line(l,x+w*.64,y+10,x+w*.7,y+12);line(l,x+w*.64,y+14,x+w*.7,y+12);}
  });
 });
 text(l,'Скорость: 1 м/с = 3,6 км/ч. Календарь: 1 год = 12 мес.',L,278,4.2,true);
 return l;
}
function taskPage(tasks,title,answer){
 const l=head(answer?'Ответы: '+title:title,answer?'Сверь ответы с заданиями.':'Реши задания. Запиши ответы в нужных единицах.');
 tasks.forEach((t,i)=>{
  const y=48+i*19.1;
  text(l,(i+1)+')',L,y,4.5,true,true);
  const end=para(l,t.question,L+14,y,W-14,4.5,true);
  if(answer)para(l,t.answer,L+6,end+1,W-6,4.5);
  else line(l,L+7,end+3,L+W,end+3);
 });return l;
}
// nabor: строковый ключ из NABORY или объект {vid, posev, otvety}; готовые настройки в GOTOVYE_NABORY.
export function listyEdinicy(nabor='table'){
 const a=typeof nabor==='string'?{vid:nabor}:nabor;
 if(a.vid==='table')return [table()];
 if(a.vid==='all-tables')return [table(),...Object.keys(MERY).map(table),ladder()];
 if(a.vid.startsWith('table-')){const g=a.vid.slice(6);if(!MERY[g])throw Error('Неизвестная величина.');return [table(g)];}
 if(a.vid==='ladder')return [ladder()];
 const cfg=config(a),tasks=zadaniyaEdinicy(cfg);
 return [taskPage(tasks,cfg.nazvanie,false),...(cfg.otvety===false?[]:[taskPage(tasks,cfg.nazvanie,true)])];
}

// Готовая серия А4: один большой плакат и четыре листа «Переведи».
const POSTER_SECTIONS=[
 {title:'Длина',color:'#e2f3fc',x:12,y:36,w:90,h:72,rows:['1 км = 1000 м','1 м = 10 дм','1 м = 100 см','1 дм = 10 см','1 см = 10 мм']},
 {title:'Масса',color:'#fde4f1',x:108,y:36,w:90,h:72,rows:['1 т = 10 ц','1 т = 1000 кг','1 ц = 100 кг','1 кг = 1000 г','1 г = 1000 мг']},
 {title:'Площадь',color:'#fff5c2',x:12,y:113,w:90,h:87,rows:['1 км² = 100 га','1 га = 100 а','1 а = 100 м²','1 м² = 100 дм²','1 дм² = 100 см²','1 см² = 100 мм²']},
 {title:'Время',color:'#e8f1e4',x:108,y:113,w:90,h:87,rows:['1 нед = 7 сут','1 сут = 24 ч','1 ч = 60 мин','1 мин = 60 с','1 с = 1000 мс','1 год = 12 мес']},
 {title:'Объём и вместимость',color:'#efe6fc',x:12,y:205,w:186,h:68,rows:['1 м³ = 1000 дм³','1 дм³ = 1000 см³','1 см³ = 1000 мм³','1 л = 1000 мл','1 л = 1 дм³','1 мл = 1 см³']}
];
const rect=(l,x,y,w,h,fill='#fff',stroke='#222222')=>l.push({d:'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',m:[0,0,1],stroke,lw:.45,fill});
const label=(l,t,x,y,size=5.5,c='#222222',bold=false,sleva=true)=>l.push({t:String(t),x,y,size,c,zhirno:bold,sleva});
export function plakatEdinicy(cvet=true){
 const l=[];label(l,'Таблица единиц измерения',105,21,8.1,'#222222',true,false);label(l,'В мелкие единицы – умножай, в крупные – дели',105,29,4.6,'#444444',false,false);
 for(const b of POSTER_SECTIONS){
   rect(l,b.x,b.y,b.w,b.h,cvet?b.color:'#fff');label(l,b.title,b.x+5,b.y+11,6.3,'#222222',true);
   if(b.w>100){b.rows.forEach((r,i)=>label(l,r,b.x+5+(i%2)*92,b.y+25+Math.floor(i/2)*12,5.6));}
   else b.rows.forEach((r,i)=>label(l,r,b.x+5,b.y+24+i*9.8,5.6));
 }
 label(l,'В месяце 28–31 день; в году 365 или 366 суток.',105,283,4.4,'#333333',false,false);
 return l;
}
export const KARTOCHKI_EDINICY=[
 {id:'dlina-massa',nazvanie:'Длина и масса',items:[
 ['4','м','см'],['7','км','м'],['850','см','м'],['90','мм','см'],['6','дм','см'],['240','см','дм'],['3','кг','г'],['8','ц','кг'],['2500','г','кг'],['6','т','кг'],['500','кг','ц'],['9','г','мг']]},
 {id:'vremya',nazvanie:'Время',items:[
 ['6','ч','мин'],['8','мин','с'],['3','сут','ч'],['4','нед','сут'],['180','мин','ч'],['240','с','мин'],['48','ч','сут'],['21','сут','нед'],['5','год','мес'],['300','год','век'],'2 ч 25 мин = ? мин','135 мин = ? ч ? мин']},
 {id:'ploshchad',nazvanie:'Площадь',items:[
 ['5','м²','дм²'],['9','дм²','см²'],['1200','см²','дм²'],['7','см²','мм²'],['2400','мм²','см²'],['3','га','м²'],['6','км²','га'],['28','а','м²'],['500','а','га'],['60000','см²','м²'],['2','м²','см²'],['900','дм²','м²']]},
 {id:'obem',nazvanie:'Объём и составные величины',items:[
 ['4','м³','дм³'],['7','дм³','см³'],['5','л','мл'],['4500','мл','л'],['8','м³','л'],['750','см³','л'],['3000','см³','дм³'],['9','см³','мм³'],'3 м 8 см = ? см','4 кг 250 г = ? г','6 л 200 мл = ? мл','7250 г = ? кг ? г']}
];
export function kartochkiEdinicy(id,answer=false){
 const set=KARTOCHKI_EDINICY.find(q=>q.id===id);if(!set)throw Error('Неизвестный лист.');
 const l=[],title=(answer?'Ответы: ':'Переведи: ')+set.nazvanie;label(l,title,105,22,Math.min(8.2,180/(title.length*.57)),'#222222',true,false);
 label(l,answer?'Сверь каждое число и единицу.':'Запиши число и проверь единицу измерения.',105,31,4.6,'#444444',false,false);
 set.items.forEach((t,i)=>{
   const x=12+(i%2)*95,y=38+Math.floor(i/2)*40,w=91,h=37;
   rect(l,x,y,w,h,'#fff','#999999');label(l,String(i+1)+')',x+4,y+20,5.1,'#53565c',true);
   let question,result;
   if(Array.isArray(t)){const [v,a,b]=t;question=v+' '+(a==='год'?'лет':a)+' = ? '+(b==='век'?'веков':b);result=segmentText(perevesti(v,a,b).otvet);if(b==='век')result=result.replace(/ век$/, ' века');}
   else {question=t;result=segmentText(sostavnoe(t).otvet);}
   const sz=Math.min(7,69/(question.length*.56));
   label(l,question.split('?').join('…'),x+19,y+20,sz,'#222222',true);
   if(answer)label(l,result,x+19,y+31,6.5,'#c2185b',true);
   else line(l,x+19,y+32,x+w-4,y+32,.38);
 });
 return l;
}


import {levo,liniya,listy,pole,T,OTV} from './chasti-lista.mjs';
import {dva,nabor} from './shkola-listy.mjs';
import {FOLK,TASKS,task,convert,form,MEASURES,patternParts,samplePattern,blankPattern,wrap,story,readProject,projectPages,report} from '../../site/js/engine/promat.js';
const X=14,R=196,BLUE='#234c71',GREY='#526373';
function text(out,t,x,y,w=168,size=4.8,bold=false,c='#222'){for(const s of wrap(t,w,size,bold)){out.push(levo(s,x,y,size,{zhirno:bold,c}));y+=size*1.42;}return y;}
function head(t,sub){const out=[];let y=text(out,t,X,18,176,6.6,true,BLUE);if(sub)y=text(out,sub,X,y+1,172,4.5,false,GREY);if(y>40)throw Error('Длинный заголовок');return out;}
const ln=(x,y,x2)=>liniya(x,y,x2,y,.22,GREY);
const fItems=[0,1,2,4,45,46];
function folkSheet(o){
 const out=head(o?'Числа в пословицах: ответы':'Числа в пословицах и загадках',o?'Числа, смысл выражения или отгадка.':'Выпиши числа. Объясни смысл пословицы или отгадай загадку.');
 fItems.forEach((k,i)=>{const q=FOLK[k],top=42+i*39;
 let y=text(out,(i+1)+'. '+q.text,14,top,168,4.8,true);
 if(o){y=text(out,'Числа: '+q.numbers+'. '+q.meaning,18,y+2,162,4.6,false,OTV);if(y>top+34)throw Error('Длинный ответ');}
 else{out.push(levo('Числа:',18,y+3,4.6),ln(36,y+4,196));out.push(levo(q.kind==='загадка'?'Отгадка:':'Смысл:',18,y+13,4.6),ln(42,y+14,196));if(y+14>top+34)throw Error('Длинный вопрос');}
 });
 return out;
}
const aPattern=samplePattern('mirrorX'),bPattern=samplePattern('repeat2');
function patterns(o){
 const out=head(o?'Узоры по клеткам: ответы':'Узоры по клеткам',o?'Проверь каждую клетку.':'Продолжи узоры. Закрашивай клетки по указанному правилу.');
 let y=44;for(const [i,q] of [aPattern,bPattern].entries()){
 const instruction=i===0?'Отрази левую половину относительно средней линии.':'Повтори первые две колонки до конца узора.';
 text(out,(i+1)+'. '+instruction,14,y,168,4.8,true);
 const arr=o?q:q.map((v,j)=>j%8<(i===0?4:2)?v:0),top=y+10;
 out.push(...patternParts(arr,57,top,12));
 if(i===0)out.push(liniya(105,top,105,top+96,.7,'#b30062'));
 y+=116;
 }
 out.push(T(o?'Проверь совпадение клеток.':'Сравни клетки после раскрашивания.',105,275,4.4,{c:GREY}));
 return out;
}
const measuresRows=[
 ['arshin','2','to','30'],['vershok','4','to','30'],['pyad','3','to','30'],['sazhen','2','to','30'],['versta','1','to','30'],
 ['arshin','142,24','from','30'],['pyad','35,56','from','30'],['lokot','4','to','32'],['lokot','128','from','32'],['fut','3','to','30']
];
function measures(o){
 const out=head(o?'Старинные меры: ответы':'Старинные меры длины',o?'Сверь пересчёт с таблицей.':'Заполни пропуски. В задачах с локтем длина мерки 32 см.');
 let y=42;
 const header=['Мера','Дано','Ответ'];const widths=[73,49,60];
 const row=(cells,h,isHead)=>{let x=X;if(isHead)out.push(pole(X,y,182,h,'#e5eff9'));cells.forEach((s,j)=>{if(s){const end=text(out,s,x+4,y+6,widths[j]*.84,4.6,isHead,isHead?BLUE:o&&j===2?OTV:'#222');if(end>y+h+1)throw Error('Тесная строка '+s);}x+=widths[j];});out.push(liniya(X,y,R,y,.25,GREY));y+=h;};
 row(header,14,true);for(const [id,n,dir,el] of measuresRows){const m=MEASURES.find(x=>x.id===id),r=convert(id,n,dir,el);row([m.name,dir==='to'?n+' '+form(Number(n.replace(',','.')),m.words):n+' см',o?r.display:''],17.5,false);}
 let xx=X;for(const w of [...widths,0]){out.push(liniya(xx,42,xx,y,.25,GREY));xx+=w;}out.push(liniya(X,y,R,y,.25,GREY));
 text(out,'Сравни: аршин = 71,12 см; четверть аршина = 17,78 см.',14,246,168,4.6);text(out,'Казённая сажень = 213,36 см. Локоть измерь линейкой.',14,264,168,4.6);
 return out;
}
const TASK_VALUES=[
 [4,35],[500,145,2],[3,40,5,12],[750],[4,3],[5,4],[6,4,1],[6,8],[5,3],[4,6,3],[25,12,100],[25,15,10]
];
function taskPage(start,o){
 const out=head(o?'Книжка задач: ответы '+(start/4+1):'Книжка задач, лист '+(start/4+1),o?'Краткая запись, решение и ответ.':'Прочитай задачу. Запиши краткую запись, решение и ответ.');
 for(let i=0;i<4;i++){
  const j=start+i,r=task(TASKS[j].id,TASK_VALUES[j]),top=43+i*59.5;
  let y=text(out,(j+1)+'. '+r.prompt,14,top,168,4.6,true);
  if(o){for(const s of r.brief){y=text(out,s,18,y,164,4.4,false,GREY);}y=text(out,'Решение: '+r.calc,18,y+1,164,4.5,true,OTV);y=text(out,'Ответ: '+r.answer+'.',18,y,164,4.5,true,OTV);}
  else{out.push(levo('Краткая запись:',16,y+1,4.4),ln(48,y+2,196));out.push(levo('Решение:',16,y+11,4.4),ln(38,y+12,196));out.push(levo('Ответ:',16,y+21,4.4),ln(31,y+22,196));y+=23;}
  if(y>top+56)throw Error('Задача '+j+' не помещается '+y);
 }
 return out;
}
function storyFrame(o){
 const out=head(o?'Сказка с числами: образец':'Придумай математическую сказку',o?'Герои: Двойка и Тройка. Сложение.':'Выбери двух героев-чисел, событие и действие.');
 const titles=['Начало: кто герои?','Середина: что произошло?','Конец: как решили задачу?'];
 const phrases=['Двойка и Тройка встретились на тропинке.','Они нашли 2 и 3 яблока.','Сложили находки: 2 + 3 = 5.'];
 for(let i=0;i<3;i++){
  const y=42+i*78;out.push(levo(titles[i],14,y,5,{zhirno:true,c:BLUE}),pole(14,y+6,182,48,'none',.3));if(o){const ns=i===0?[2,3]:i===1?[2,3]:[5];ns.forEach((n,j)=>{const xx=ns.length===2?55+100*j:105;out.push(T(String(n),xx,y+21,9,{c:BLUE}));for(let k=0;k<n;k++)out.push({d:'M'+(xx-((n-1)*6)/2+6*k-2)+' '+(y+36)+'a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z',m:[0,0,1],fill:j?'#d25e48':'#227f9e'});});text(out,phrases[i],14,y+64,168,4.6,false,OTV);}
  else out.push(levo(i===2?'Ответ:':'Подпись:',14,y+64,4.6),ln(42,y+65,196));
 }
 return out;
}
function cover(style){
 const out=[];const colors=['#234c71','#227f9e','#6e5065'],c=colors[style];
 out.push(pole(14,14,182,262,'none',.6));
 text(out,'ПРОЕКТ ПО МАТЕМАТИКЕ',24,36,162,7,true,c);
 text(out,'Тема:',24,57,160,5,true,c);out.push(ln(24,72,186),ln(24,88,186));
 out.push(levo('Автор:',24,108,5),ln(43,109,186),levo('Класс:',24,121,5),ln(43,122,186));
 out.push(levo('Место:',24,134,5),ln(43,135,186));
 const y=146;if(style===0){out.push(pole(24,y,162,88,'none',.4));}
 if(style===1){out.push(pole(24,y,162,88,'none',.4));for(let i=0;i<8;i++){out.push(pole(28+i*19,y+5,10,5,i%2?'#e5eff9':'#d25e48',.1));out.push(pole(28+i*19,y+78,10,5,i%2?'#d25e48':'#e5eff9',.1));}}
 if(style===2){out.push(pole(24,y,162,88,'none',.4));for(const [x2,y2] of [[30,y+6],[174,y+6],[30,y+75],[174,y+75]])out.push({d:'M'+x2+' '+(y2+6)+'l5 -6l5 6Z',m:[0,0,1],stroke:c,lw:.5});}
 out.push(T('Наклей фото или нарисуй',105,192,5.3,{c:GREY}),levo('Год:',24,251,5),ln(37,252,186),T('Математика вокруг нас',105,267,4.4,{c}));return out;
}
export const NABORY={promat:nabor('proekt-po-matematike',[
 {id:'chisla',n:'Числа в пословицах и загадках – рабочий лист',alt:'Шесть народных выражений с местом для чисел и смысла, отдельные ответы',t:'Пословицы и загадки с ответами',listy:dva(folkSheet)},
 {id:'uzory',n:'Узоры на посуде по клеткам',alt:'Два орнамента на повтор и отражение, лист решений',t:'Узоры по клеткам: продолжи рисунок',listy:dva(patterns)},
 {id:'mery',n:'Старинные меры длины – задания и ответы',alt:'Десять переводов мер в сантиметры и обратно с ответами',t:'Старинные меры: таблица заданий',listy:dva(measures)},
 {id:'zadachi',n:'Книжка задач по математике для проекта',alt:'Двенадцать задач и места для краткой записи, решения и ответа, три листа ключей',t:'Книжка из 12 задач и ответы',listy:listy(()=>taskPage(0,false),()=>taskPage(4,false),()=>taskPage(8,false),()=>taskPage(0,true),()=>taskPage(4,true),()=>taskPage(8,true))},
 {id:'skazka',n:'Математическая сказка – листы с рамками',alt:'Три рамки для сюжета и образец истории о сложении',t:'Придумай сказку с числами',listy:dva(storyFrame)},
 {id:'oblozhki',n:'Обложки проекта по математике для печати',alt:'Три разные обложки с полями для темы, имени и рисунка',t:'Обложки для проекта: 3 варианта',listy:listy(()=>cover(0),()=>cover(1),()=>cover(2))}
],[1,2,0,'#234c71'],['Проект по математике','темы, задачи и узоры','<rect x="26" y="16" width="68" height="76" rx="4" fill="#e5eff9" stroke="#234c71" stroke-width="2"/><path d="M35 32H85M35 44H85M35 56H85M35 68H85M35 80H85" stroke="#234c71" stroke-width="2"/><circle cx="67" cy="43" r="9" fill="#e7bc52"/><path d="M43 64L53 79L33 79Z" fill="#d25e48"/>'])};

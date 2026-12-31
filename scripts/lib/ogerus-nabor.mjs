import { levo,T,liniya,pole,abzac,listy,OTV } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { gotovyyVariant,NOM_TIP,KRITERII,slova,planPodgotovki } from '../../site/js/engine/ogerus.js';
const X=14,W=168,S=4.55;
const gray='#a1a9ae';
function paged(title,subtitle,blocks,{scratch=true}={}){
 const pages=[];let out,y;
 function begin(){out=[...abzac(title,14,17,168,6.1,{zhirno:true,shag:7.7}).chasti,levo(subtitle+' · Лист '+(pages.length+1),14,28,4.35,{c:'#444'})];pages.push(out);y=40;}
 function end(){if(scratch&&y<249){out.push(levo('Место для записей',X,y,4.5,{c:'#555'}));y+=8;while(y<263){out.push(liniya(X,y,196,y,.22,gray));y+=9;}}out.push(levo('Проверь номер задания и запись ответа.',14,270,4.3,{c:'#555'}));}
 begin();
 for(const block of blocks){
  let B=[];let h=0;
  for(const row of block){const [text,size=S,style={}]=row;if(text===null){B.push({line:true,at:h+4});h+=12;continue;}
   const a=abzac(text,X,h,W,size,{shag:size*1.42,...style});B.push(...a.chasti);h=a.niz+2;
  }
  if(h>225)throw new Error(title+': слишком большой блок '+h);
  if(y+h>263){end();begin();}
  for(const q of B){if(q.line)out.push(liniya(X,y+q.at,196,y+q.at,.25,gray));else out.push({...q,y:q.y+y});}
  y+=h+3;
 }
 end();return pages;
}
const h=t=>[t,5.1,{zhirno:true,c:OTV}];
const p=t=>[t,S];
const notes=()=>[null];
const Btask=t=>{
 const a=[h('№ '+t.n+'. '+NOM_TIP[t.n]),p(t.prompt)];
 if(t.data.rules)t.data.rules.forEach((r,i)=>a.push(p('АБВ'[i]+'. '+r)));
 if(t.data.display)a.push(p(t.data.display));
 t.options.forEach((s,i)=>a.push(p((i+1)+') '+s)));
 a.push(notes());return a;
};
function writing(title,sub,rows=23){
 const out=[...abzac(title,14,17,W,6.1,{zhirno:true}).chasti,levo(sub,14,28,4.4),levo('Фамилия, имя: _______________________________',14,39,4.5)];
 for(let i=0;i<rows;i++)out.push(liniya(14,49+i*9.1,196,49+i*9.1,.23,gray));
 out.push(levo('Количество слов: ________',14,270,4.5));return out;
}
function pupil(v){
 const title='ОГЭ по русскому: вариант '+v.id;
 const first=writing(title,'№ 1. Сжатое изложение, не менее 70 слов');
 const blocks=[
 [h('Текст к заданиям 2 и 3'),p(v.micro.text)],
 ...v.tasks.slice(0,8).map(Btask),
 [h('Текст к заданиям 10–13'),p(v.story.title),...Array.from({length:4},(_,i)=>p(v.story.sentences.slice(i*5,i*5+5).map((s,j)=>`(${i*5+j+1}) ${s}`).join(' ')))],
 ...v.tasks.slice(8).map(Btask),
 [h('№ 13. Сочинение: выбери одну тему'),...v.story.topics.map(t=>p(t.type+'. '+t.prompt)),p('Дай ответ на вопрос, приведи два примера из прочитанного текста, поясни каждый пример, сделай вывод. Не менее 70 слов.')]
 ];
 const pp=paged(title,'Краткие ответы и тема сочинения',blocks);
 return [first,...pp,writing(title,'№ 13. Сочинение, не менее 70 слов')];
}
function key(v){
 const title='Ответы к варианту '+v.id;
 const blocks=[
 [h('№ 1. Исходный текст – читает взрослый дважды'),p(v.izl.title),...v.izl.paragraphs.map(p)],
 [h('Микротемы и образец сжатия'),...v.izl.micro.map((x,i)=>p((i+1)+'. '+x)),...v.izl.model.split('\n\n').map(p),p('ИК1 – 2, ИК2 – 2, ИК3 – 2. Всего 6 баллов за содержание.')],
 ...v.tasks.map(t=>[h('№ '+t.n+'. Ответ: '+t.answer),...t.steps.map(p),p('1 балл при совпадении ответа.')]),
 ...v.story.topics.map(t=>[h('№ '+t.type+'. Образец сочинения'),p(t.prompt),...t.model.split('\n\n').map(p),p('СК1 – 1, СК2 – 4, СК3 – 2, СК4 – 1. Всего 8 баллов за содержание.')])
 ];
 return paged(title,'Оценивание по модели 2027 года',blocks,{scratch:false});
}
function scoreSheet(){
 const out=[...abzac('Мои баллы по номерам',14,18,W,6.5,{zhirno:true}).chasti,levo('ОГЭ 2027. Вариант _______  Дата _______',14,30,4.6)];
 const rows=[
 ['ИК1–ИК3. Изложение','6'],
 ...Array.from({length:11},(_,i)=>['№ '+(i+2)+'. '+NOM_TIP[i+2],'1']),
 ['СК1. Ответ на вопрос','1'],['СК2. Примеры и пояснения','4'],['СК3. Логичность','2'],['СК4. Композиция','1'],
 ['ГК1–ГК4. Грамотность','12'],['ФК1. Факты','1']
 ];
 out.push(levo('Критерий или задание',14,43,4.4,{zhirno:true}),T('Макс.',157,43,4.4),T('Балл',186,43,4.4));
 rows.forEach(([name,points],i)=>{const y=53+i*9.8;out.push(levo(name,14,y,4.45),T(points,157,y,4.6),liniya(176,y+1,196,y+1,.25,gray));});
 out.push(levo('Изложение: ____ слов. Сочинение: ____ слов.',14,237,4.5),levo('Итог: ______ из 38 баллов.',14,247,5.3,{zhirno:true,c:OTV}),...abzac('Шкала отметок 2027 года пока не утверждена. При сумме менее 140 слов за грамотность и факты 0.',14,259,W,4.35).chasti);
 return out;
}
function memo(){
 const blocks=[
 [h('Изложение – 6 баллов'),p('Прослушай текст дважды. Передай все три микротемы, исключи лишние детали. Напиши от того же лица не менее 70 слов.')],
 [h('Краткие ответы – 11 баллов'),p('№ 2: подлежащее и полное сказуемое. № 3: число основ, связь, осложнение.'),p('№ 4: соответствие правила и предложения. № 5: границы частей и оборотов, вводные слова, обращения.'),p('№ 6: правило написания. № 7: пропущенные буквы. № 8: форма слова. № 9: сохрани смысл, измени вид связи.'),p('№ 10: сверяй утверждения с текстом. № 11: определи средство выразительности. № 12: найди слово или фразеологизм.')],
 [h('Сочинение – 8 баллов'),p('Выбери тему 13.1, 13.2 или 13.3. Тезис, два примера из текста и пояснение каждого, вывод. Не менее 70 слов.'),p('СК1 – 1, СК2 – 4, СК3 – 2, СК4 – 1. Цитата без пояснения даёт меньше баллов.')],
 [h('Грамотность и факты – 13 баллов'),p('Сумма слов в зачтённых работах от 140. При 139 и меньше за ГК1–ГК4 и ФК1 ставят 0. Проверь орфографию, пунктуацию, грамматику и речь.')],
 [h('Проверь бланк'),p('В кратком ответе не добавляй пробелы и знаки. В соответствии соблюдай порядок цифр. Шкала 2027 года ещё не утверждена.')]
 ];return paged('Памятка к ОГЭ по русскому','13 заданий · 38 баллов',blocks,{scratch:false});
}
function planning(){
 const out=[...abzac('План подготовки на 4 недели',14,18,W,6.5,{zhirno:true}).chasti,levo('Отмечай выполненное после каждого дня',14,29,4.5)];
 const steps=['Основы, виды предложений, формы слов.','Пунктуация, орфограммы, словосочетания.','Анализ текста, лексика, изложение.','Сочинение с пояснениями, полный вариант.'];
 steps.forEach((t,i)=>{const y=43+i*55;out.push(levo('Неделя '+(i+1),14,y,5.3,{zhirno:true,c:OTV}),...abzac(t,14,y+8,W,4.5).chasti);['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].forEach((d,j)=>{const x=23+j*26;out.push(T(d,x,y+21,4.4),pole(x-5,y+24,10,10,'none',.25));});out.push(levo('Что повторить:',14,y+43,4.45),liniya(47,y+44,196,y+44,.25,gray));});
 out.push(levo('Мой результат: ______ из 38 баллов.',14,270,4.5));return out;
}
const variants=Array.from({length:4},(_,i)=>gotovyyVariant(i));
const vp=variants.flatMap(pupil),kp=variants.flatMap(key),mp=memo();
export const NABORY={ogerus:nabor('oge-po-russkomu-yazyku',[
 {id:'varianty',n:'ОГЭ русский язык 2027: четыре варианта для печати',t:'4 варианта: условия и бланки',alt:'авторские варианты с текстами, заданиями и строками для записи',listy:listy(...vp.map(p=>()=>p))},
 {id:'otvety',n:'ОГЭ русский язык: ответы и решения',t:'Ответы с образцами и баллами',alt:'исходные тексты для чтения, ключи и образцы письменных работ',listy:listy(...kp.map(p=>()=>p))},
 {id:'balli',n:'Бланк моих баллов по ОГЭ по русскому',t:'Мои баллы по номерам',alt:'лист отметок по номерам и критерии оценки работ',listy:listy(scoreSheet)},
 {id:'pamyatka',n:'Памятка о заданиях ОГЭ русский 2027',t:'Памятка с правилами',alt:'советы по трём частям и грамотности',listy:listy(...mp.map(p=>()=>p))},
 {id:'plan',n:'Четырёхнедельный план подготовки к ОГЭ',t:'План на четыре недели',alt:'распорядок тренировки и недельные отметки',listy:listy(planning)}
],[0,1,2,'#547a9c'],['ОГЭ по русскому','2027: варианты и решения','<rect x="22" y="16" width="72" height="88" rx="4" fill="#f7f2db" stroke="#333" stroke-width="2"/><path d="M32 32H84M32 45H84M32 58H84M32 71H72M32 84H72" stroke="#315b80" stroke-width="2.7"/><path d="M88 81l8 8 15 -22" fill="none" stroke="#277447" stroke-width="4"/>'])};

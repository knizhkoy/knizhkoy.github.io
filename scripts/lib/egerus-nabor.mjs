import {levo,T,liniya,pole,listy,OTV,zagolovok} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
import {abzacD,mestoOtveta,stranicy,prostorno,shapkaVarianta,podval} from './vpr-potok.mjs';
import {gotovyyVariant,NOM_TIP,MAKS,KRITERII,tekst,slova} from '../../site/js/engine/egerus.js';
const X=14,W=182,S=4.4;
const line=(s,size=S,bold=false)=>[s,size,bold];
function block(rows,answer=false){
 return y=>{const out=[];let q=y;for(const [s,size,bold] of rows){const a=abzacD(s,X,q,W,size,{zhirno:bold,shag:size*1.39,c:bold?OTV:'#222'});out.push(...a.chasti);q=a.niz+1.0;}
 if(answer){const r=mestoOtveta(X,q,196,0);out.push(...r.chasti);q=r.niz+3;}
 return {chasti:out,niz:q};};
}
function task(t){return block([line('№ '+t.n+'. '+NOM_TIP[t.n]+' ('+t.maxPoints+' б.)',5.0,true),line(t.prompt),...t.context.split('\n').filter(Boolean).map(s=>line(s)),...t.options.map((s,i)=>line((i+1)+') '+s))],true);}
function txt(st,mask,header){
 const a=tekst(st,mask).split('\n');const out=[];
 out.push(block([line(header,5.1,true),line(st.title+' (текст составлен для тренировки)'),line(a.join(' '))]));return out;
}
function writing(title,k){const out=zagolovok(title,'Сочинение · лист '+k+' · не менее 150 слов');out.push(levo('Имя _______________________  Дата ______________',14,36,4.5));for(let i=0;i<24;i++)out.push(liniya(14,47+i*9.2,196,47+i*9.2,.23,'#999'));out.push(levo('Количество слов: ______',14,277,4.5));return out;}
function pupil(v){
 const title='ЕГЭ русский · вариант '+v.id;
 const blocks=[...txt(v.first,true,'Текст к заданиям 1–3'),...v.tasks.slice(0,22).map(task),...txt(v.last,false,'Текст к заданиям 23–27'),...v.tasks.slice(22).map(task),block([line('№ 27. Сочинение (22 б.)',5.1,true),line(v.essay.prompt)])];
 const pp=prostorno(()=>stranicy(shapkaVarianta(title,'210 минут · 50 первичных баллов · модель 2027 года'),blocks,{niz:278,mezh:5,bolshe:12}),1,1);
 return [...pp.map((a,i)=>[...a,podval('Вариант '+v.id+' · лист '+(i+1)+' из '+(pp.length+2))]),writing(title,1),writing(title,2)];
}
function key(v){
const blocks=[];
for(const t of v.tasks){blocks.push(block([line('№ '+t.n+'. Ответ: '+t.displayAnswer+' ('+t.maxPoints+' б.)',5.0,true),...t.steps.map(s=>line(s))]));}
blocks.push(block([line('№ 27. План сочинения (22 б.)',5.1,true),...v.essay.steps.map(s=>line(s))]));
blocks.push(block([line('Образец сочинения',5.1,true)]));
for(const q of v.essay.model.split('\n').filter(Boolean))blocks.push(block([line(q)]));
blocks.push(block([line('Критерии самопроверки',5.1,true),line('К1 – 1, К2 – 3, К3 – 2, К4 – 1, К5 – 2, К6 – 1, К7–К10 – по 3. Сочинение не менее 150 слов. В 8 и 22 заданиях за одну или две несовпадающие позиции – 1 балл. Лишние цифры – 0. Всего за работу – 50 баллов.')]));
return stranicy(shapkaVarianta('Ключ к варианту '+v.id,'Ответы, объяснения и сочинение'),blocks,{niz:270,mezh:4.5,bolshe:12}).map(a=>[...a,levo('Сверьте баллы и впишите результат в бланк.',14,277,4.5,{c:'#555'})]);
}
function score(){const out=zagolovok('Мои баллы по номерам','ЕГЭ по русскому языку 2027 · вариант ______');out.push(levo('Номер и тема',14,35,4.6,{zhirno:true}),T('Макс.',156,35,4.6),T('Балл',187,35,4.6));for(let n=1;n<=27;n++){const y=44+(n-1)*7.9;out.push(levo(n+'. '+NOM_TIP[n],14,y,4.5),T(String(MAKS[n]),156,y,4.5),liniya(178,y+1,196,y+1,.25,'#999'));}
out.push(levo('Итог: ______ из 50 первичных баллов.',14,269,5,{zhirno:true,c:OTV}));return out;}
const memo=()=>stranicy(shapkaVarianta('Памятка к ЕГЭ по русскому','27 заданий · 50 баллов · 210 минут'),[
 block([line('Краткие ответы: 28 баллов',5.2,true),line('В заданиях 8 и 22 порядок цифр важен: 2 балла за точный ответ, 1 за одну или две ошибки. В остальных заданиях за точный ответ дают 1 балл. В бланке не используйте пробелы, запятые и точки.')]),
 block([line('Орфография',5.2,true),line('№ 9: различайте проверяемые, непроверяемые и чередующиеся гласные в корне. № 10: проверьте приставку. № 11: определите суффикс. № 12: спряжение глагола и суффикс причастия. № 13–15: часть речи, контекст, НЕ, Н и НН.')]),
 block([line('Пунктуация',5.2,true),line('№ 16: основы, однородные члены. № 17: обороты. № 18: вводные слова и обращения. № 19–20: основы и союзы. № 21: функция знака.')]),
 block([line('Сочинение: 22 балла',5.2,true),line('Позиция автора. Два примера из текста, пояснение каждого, связь примеров и её объяснение. Своё отношение с примером-аргументом. Вывод. Не менее 150 слов.')]),
 ...KRITERII.map(([k,n,m,r])=>block([line(k+'. '+n+' ('+m+' б.)',5.0,true),line(r)]))
],{niz:274,mezh:4,bolshe:13});
function plan(){
const out=zagolovok('План подготовки на 4 недели','Отмечайте выполненное после каждого дня');const z=['Ударения, паронимы, лексика, формы слов.','Орфография и пунктуация, соответствия.','Анализ текста и выразительность, сочинение.','Полный вариант с таймером; разберите ошибки.'];
z.forEach((s,i)=>{const y=43+i*55;out.push(levo('Неделя '+(i+1),14,y,5.2,{zhirno:true,c:OTV}),...abzacD(s,14,y+9,168,4.5).chasti);['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].forEach((d,j)=>{const x=23+j*26;out.push(T(d,x,y+21,4.4),pole(x-5,y+24,10,10,'none',.25));});out.push(levo('Что повторить:',14,y+45,4.5),liniya(48,y+46,196,y+46,.22,'#999'));});
out.push(levo('Цель: ______ первичных баллов.',14,273,4.5));return out;}
const vs=Array.from({length:4},(_,i)=>gotovyyVariant(i));const vp=vs.flatMap(pupil),kp=vs.flatMap(key),mp=memo();
export const NABORY={egerus:nabor('ege-po-russkomu-yazyku',[
 {id:'varianty',n:'ЕГЭ по русскому языку 2027: четыре варианта',t:'Варианты для печати',alt:'четыре варианта, тексты, задания и бланки сочинения',listy:listy(...vp.map(a=>()=>a))},
 {id:'otvety',n:'ЕГЭ русский язык: ответы и разборы',t:'Ответы к четырём вариантам',alt:'ключи, баллы и образцы сочинений',listy:listy(...kp.map(a=>()=>a))},
 {id:'balli',n:'Мои баллы ЕГЭ русский язык',t:'Бланк с баллами',alt:'27 номеров и поле для итоговых баллов',listy:listy(score)},
 {id:'pamyatka',n:'Памятка ЕГЭ по русскому языку 2027',t:'Правила и критерии',alt:'правила выполнения заданий и критерии сочинения',listy:listy(...mp.map(a=>()=>a))},
 {id:'plan',n:'План подготовки ЕГЭ русский язык',t:'План на 4 недели',alt:'календарь подготовки на четыре недели',listy:listy(plan)}
],[0,1,2,'#476b90'],['ЕГЭ по русскому','2027: варианты и ответы','<rect x="22" y="16" width="72" height="88" rx="4" fill="#f7f2db" stroke="#333" stroke-width="2"/><path d="M32 32H84M32 45H84M32 58H84M32 71H72M32 84H72" stroke="#315b80" stroke-width="2.7"/><path d="M88 81l8 8 15 -22" fill="none" stroke="#277447" stroke-width="4"/>'])};

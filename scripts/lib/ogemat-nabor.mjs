import {NOMERA,SHKALA,GOTOVYE_VARIANTY} from '../../site/js/engine/ogemat.js';
import {abzac,levo,liniya,listy,OTV,pole,T,tablica,zagolovok} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
import {abzacD,svgNaList,mestoOtveta,stranicy,prostorno,shapkaVarianta} from './vpr-potok.mjs';
const VARIANTY=GOTOVYE_VARIANTY.slice(0,4);
const largeHead=(p)=>p.map(t=>t.t&&t.size===4?{...t,size:4.3}:t);
const safe=s=>String(s).replace(/∥/g,' параллельно ').replace(/→/g,' к ').replace(/\u2014/g,'–');
const wideD=abzacD;
const text=(s,y,o={})=>{
 let all=[],niz=y;for(const ln of safe(s).split('\n')){const r=wideD(ln,12,niz,184,o.size||5.2,{zhirno:o.bold,c:o.c,shag:7.5});all.push(...r.chasti);niz=r.niz;}return {chasti:all,niz};
};
const drawing=(svg,y,w=150)=>{
 const v=svgNaList(svg,(210-w)/2,y,w);return {chasti:v.chasti,niz:v.niz+5};
};
function storyBlock(v){return y=>{
 let r=text(v.syuzhet.nazv,y,{bold:true,size:5.2}),out=[...r.chasti];r=text(v.syuzhet.opis,r.niz+1);out.push(...r.chasti);const d=drawing(v.syuzhet.svg,r.niz+2,170);out.push(...d.chasti);return {chasti:out,niz:d.niz};
 };}
function block(z,strok){return y=>{
 const q=text(z.num+'. '+z.vopros,y,{size:5.2});let out=[...q.chasti],n=q.niz;
 if(z.num>5&&z.svg){const w=z.num===11?178:z.num===13?150:138;const r=drawing(z.svg,n+1,w);out.push(...r.chasti);n=r.niz;}
 if(z.vybor&&z.num!==13){
  // Каждая пара вариантов в своих колонках, перенос отдельно.
  for(let i=0;i<z.vybor.length;i+=2){const a=wideD((i+1)+') '+safe(z.vybor[i]),12,n+1,90,4.8,{shag:7});const b=wideD((i+2)+') '+safe(z.vybor[i+1]),106,n+1,90,4.8,{shag:7});out.push(...a.chasti,...b.chasti);n=Math.max(a.niz,b.niz)+1;}
 }
 const place=mestoOtveta(12,n,198,z.part===2?strok:0,z.part===2?'Решение и ответ:':'Ответ:');out.push(...place.chasti.map(t=>t.t&&t.size<4.2?{...t,size:4.2}:t));return {chasti:out,niz:place.niz+3};
 };}
function extra(p,label){const y=Math.max(...p.filter(t=>t.t).map(t=>t.y));if(y>=235)return p;const out=[...p,levo(label,12,y+12,4.3)];for(let q=y+20;q<=274;q+=9)out.push(liniya(12,q,198,q,.2,'#aaa'));return out;}
export function variantPages(v,n){
 const pages=prostorno(strok=>stranicy(shapkaVarianta('ОГЭ по математике: вариант '+n,'Задания 1–25. Первые пять по одной схеме.'),[storyBlock(v),...v.zadaniya.map(z=>block(z,strok))],{niz:276,mezh:7,bolshe:45}),5,2);
 return pages.map((p,i)=>[...largeHead(extra(p,'Дополнительное место для решения')),T('Вариант '+n+' · лист '+(i+1)+' из '+pages.length,105,282,4.2)]);
}
function keyFirst(v){return y=>{
 const rows=[['№','Ответ','Балл'],...v.zadaniya.slice(0,19).map(z=>[String(z.num),z.otvet,'1'])];
 // Две таблицы рядом для компактного ключа.
 const l=tablica(12,y,[14,48,28],9,rows.slice(0,11),{shapka:10,shs:4.2,size:4.5,cveta:(_,j)=>j===1?OTV:null});const r=tablica(108,y,[14,48,28],9,[rows[0],...rows.slice(11)],{shapka:10,shs:4.2,size:4.5,cveta:(_,j)=>j===1?OTV:null});
 return {chasti:[...l.chasti,...r.chasti],niz:Math.max(l.niz,r.niz)+4};
 };}
function keyPart(z){return y=>{
 let q=text('№ '+z.num+' (до 2 баллов). Ответ: '+z.otvet,y,{bold:true,c:OTV,size:5.2}),out=[...q.chasti],n=q.niz;
 // краткий, но полный ход решения: каждый смысловой шаг остаётся на листе
 for(const s of z.shagi){q=text(s,n+1,{size:5.2});out.push(...q.chasti);n=q.niz;}
 if(z.reshSvg){const d=drawing(z.reshSvg,n+1,125);out.push(...d.chasti);n=d.niz;}
 return {chasti:out,niz:n+2};
 };}
export function keyPages(v,n){
 const pages=stranicy(shapkaVarianta('Ответы к варианту '+n,'Часть 1: по 1 баллу. Часть 2: до 2 баллов.'),[keyFirst(v),...v.zadaniya.slice(19).map(keyPart)],{niz:276,mezh:5,bolshe:55});
 return pages.map((p,i)=>[...largeHead(p),T('Ответы к варианту '+n+' · лист '+(i+1)+' из '+pages.length,105,282,4.2)]);
}
function blankSheet(){
 const out=zagolovok('Мои баллы по номерам','Впиши баллы. Вторая часть – по самостоятельной проверке.');
 const rows=[['№','Тема','Геом.','Макс.','Мой балл'],...NOMERA.map(x=>[String(x.n),x.short,x.geom?'да':'',String(x.ball),''])];
 const t=tablica(12,36,[13,83,21,24,45],8.35,rows,{shapka:9,shs:4.2,levyy:[1],size:4.2});out.push(...t.chasti);
 out.push(levo('Всего: ______ из 31. Геометрия: ______ из 11.',12,263,4.6,{zhirno:true}),levo('По шкале 2026 года по геометрии нужно не менее 2 баллов.',12,274,4.4));
 return largeHead(out);
}
function memoSheet(){
 const out=zagolovok('Памятка по математике к ОГЭ','Повтори формулы. Запиши, где часто ошибаешься.');
 const entries=[
 ['Дроби','Чтобы сложить дроби, приведи их к общему знаменателю. При делении умножь на обратную дробь.'],
 ['Алгебра','(a + b)² = a² + 2ab + b²; (a − b)² = a² − 2ab + b².\na² − b² = (a − b)(a + b).'],
 ['Уравнение','D = b² − 4ac. Если D = 0, один корень x = −b : (2a); если D > 0, два: x = (−b плюс или минус √D) : (2a).'],
 ['Прогрессия','a(n) = a(1) + d(n − 1). Сумма: S(n) = (a(1) + a(n)) · n : 2.'],
 ['Вероятность','P = m/n при равновозможных исходах.'],
 ['Геометрия','S треугольника = ah/2; S параллелограмма = ah.\nS трапеции = (a + b) · h : 2; S ромба = d₁ · d₂ : 2.'],
 ['Треугольники','a² + b² = c² для катетов a, b и гипотенузы c.\nСумма углов треугольника равна 180°.'],
 ['Окружность','Вписанный угол равен половине дуги, на которую опирается.\nДлина окружности: C = 2πR; площадь круга: S = πR².'],
 ['Перед сдачей','Проверь арифметику, единицы измерения и запись ответа.']
 ];
 let y=37;for(const [h,b] of entries){let r=text(h,y,{size:4.6,bold:true});out.push(...r.chasti);r=text(b,r.niz,{size:4.4});out.push(...r.chasti);y=r.niz+2.4;}out.push(levo('Сначала вспомни правило, потом решай задачу.',12,276,4.3));return largeHead(out);
}
function planSheet(){
 const out=zagolovok('План подготовки на 8 недель','Запиши даты и отмечай темы, которые отработал.');
 const data=[['1','Дроби, вероятность, клетки'],['2','План участка и таблицы, формулы'],['3','Числовая прямая, уравнения, треугольники'],['4','Степени, графики, четырёхугольники'],['5','Практические задачи, неравенства, окружность'],['6','Прогрессии, утверждения, задачи на движение'],['7','Пробный вариант и разбор ошибок'],['8','Вторая часть, повторение, отдых']];
 const t=tablica(12,39,[22,143,21],25,[['Неделя','Тема','Готово'],...data.map(r=>[...r,''])],{shapka:10,shs:4.2,levyy:[1],size:4.4});out.push(...t.chasti);
 out.push(levo('Моя цель: ______   Дата экзамена: ____________',12,265,4.5));out.push(levo('Повторяй трудные темы и отмечай свой результат.',12,276,4.2));return largeHead(out);
}
const variants=VARIANTY.flatMap((v,i)=>variantPages(v,i+1)),keys=VARIANTY.flatMap((v,i)=>keyPages(v,i+1));
const ogemat=nabor('oge-po-matematike',[
 {id:'varianty',n:'ОГЭ по математике: 4 полных варианта',alt:'Четыре варианта по 25 заданий с рисунками и строками ответов',t:'4 полных варианта',listy:listy(...variants.map(p=>()=>p))},
 {id:'otvety',n:'Ответы и решения к четырём вариантам ОГЭ',alt:'Ответы 1–19 и решения 20–25, баллы',t:'Ответы и решения',listy:listy(...keys.map(p=>()=>p))},
 {id:'blank',n:'Бланк: мои баллы по 25 номерам ОГЭ',alt:'Таблица баллов, отметки геометрии',t:'Мои баллы',listy:listy(blankSheet)},
 {id:'pamyatka',n:'Памятка с формулами к ОГЭ',alt:'Алгебра, геометрия, вероятность и прогрессии',t:'Памятка с формулами',listy:listy(memoSheet)},
 {id:'plan',n:'План подготовки к ОГЭ на восемь недель',alt:'Восемь недель с темами и клетками для отметок',t:'План подготовки',listy:listy(planSheet)}
],[0,3,2,'#1d4f91'],['ОГЭ','варианты и ответы','<rect x="28" y="20" width="64" height="54" rx="4" fill="#fff3c9" stroke="#222"/><text x="60" y="42" font-size="12" text-anchor="middle">25</text><text x="60" y="60" font-size="10" text-anchor="middle">заданий</text>']);
export const NABORY={ogemat};
export const DLYA_TESTA={VARIANTY,variants,keys};

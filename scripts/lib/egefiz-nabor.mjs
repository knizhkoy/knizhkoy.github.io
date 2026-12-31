import {T,levo,liniya,pole,listy,OTV,tablica} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
import {svgNaList,stranicy,prostorno} from './vpr-potok.mjs';
import {pish,izYunikoda} from './indeksy.mjs';
import {shirina} from '../../site/js/engine/shirina.js';
import {gotovyyVariant,NOM_TIP,POINTS,svgZadaniya,letter,bally,CONSTANTS,drobi} from '../../site/js/engine/egefiz.js';
const X=14,W=182,S=5.2,NIZ=272;
const row=(s,size=S,bold=false,color='#222')=>[s,size,bold,color];
const dlyaLista=s=>izYunikoda(String(s).replace(/ₓ/g,'_x').replace(/ₐ/g,'_a').replace(/ₙ/g,'_n').replace(/_([A-Za-zА-Яа-яЁё]+(?:,max)?|\d+)/g,'_{$1}'));
/** Абзац с дробной чертой и настоящими индексами: { chasti, niz }; y – базовая линия первой строки. */
export function abzacF(text,x,y,w,size,o={}){
 const opt={...(o.zhirno?{zhirno:true}:{}),...(o.c?{c:o.c}:{})};
 size=Math.max(size,5.2); // чтобы индексы (0,62 кегля) были не мельче 3,2
 const dr=size,probel=shirina('н н',size,!!o.zhirno)-shirina('нн',size,!!o.zhirno);
 const shir=(s,k)=>pish(dlyaLista(s),0,0,k,opt).w;
 const slova=[[]];
 for(const k of drobi(text)){
  if(typeof k==='string')k.split(' ').forEach((s,i)=>{if(i)slova.push([]);if(s)slova.at(-1).push({s,w:shir(s,size)});});
  else slova.at(-1).push({n:k.n,d:k.d,w:Math.max(shir(k.n,dr),shir(k.d,dr))+1.4});
 }
 // не переносить единицу на новую строку после числа, знак равенства и «№» – от соседей
 const txt=a=>a.map(i=>i.s??'/').join(''),kuski=slova.filter(a=>a.length);
 for(let i=kuski.length-1;i>0;i--){
  const p=txt(kuski[i-1]),c=txt(kuski[i]);
  const ed=/\d$/.test(p)&&/^(Ом|Н|В|А|м|см|мм|км|кг|г|с|мс|Дж|кДж|МДж|кПа|Па|К|°С|Вт|кВт|Тл|мТл|Вб|Кл|Ф|мкФ|Гц|л|мл|эВ|нм|мкм|моль)([.,;:?)\/·²³]|$)/.test(c);
  if(ed||p==='№'||/^[=≈]/.test(c)||/[=≈]$/.test(p))kuski.splice(i-1,2,[...kuski[i-1],{s:' ',w:probel},...kuski[i]]);
 }
 const stroki=[[]];let tek=0;
 for(const items of kuski){const ws=items.reduce((n,i)=>n+i.w,0);if(stroki.at(-1).length&&tek+probel+ws>w){stroki.push([]);tek=0;}tek+=(stroki.at(-1).length?probel:0)+ws;stroki.at(-1).push(items);}
 const chasti=[];let q=y;
 for(const stroka of stroki){
  const d=stroka.some(a=>a.some(i=>i.d!==undefined));if(d)q+=size*.65;
  let a=x;
  stroka.forEach((items,i)=>{
   if(i)a+=probel;
   for(const it of items){
    if(it.d===undefined){if(it.s!==' ')chasti.push(...pish(dlyaLista(it.s),a,q,size,opt).out);}
    else{
     const cx=a+it.w/2;
     chasti.push(...pish(dlyaLista(it.n),cx-shir(it.n,dr)/2,q-size*.66,dr,opt).out,liniya(+(a+.2).toFixed(2),+(q-size*.33).toFixed(2),+(a+it.w-.2).toFixed(2),+(q-size*.33).toFixed(2),.3,o.c??'#222'),...pish(dlyaLista(it.d),cx-shir(it.d,dr)/2,q+size*.64,dr,opt).out);
    }
    a+=it.w;
   }
  });
  q+=size*1.37+(d?size*.65:0);
 }
 return {chasti,niz:q};
}
function otvetMesto(y,strok){
 const out=[];let q=y+5;for(let i=0;i<strok;i++){out.push(liniya(X,q+1,196,q+1,.2,'#999'));q+=7.5;}
 out.push(levo('Ответ:',X,q,4.6),liniya(X+shirina('Ответ:',4.6)+2,q+.8,X+75,q+.8,.25,'#555'));
 return {chasti:out,niz:q+2};
}
function zagolovok(t,pod){return [T(t,105,18,t.length>34?6.4:7.4),T(pod,105,25.5,4.5,{c:'#444'})];}
const shapkaVarianta=(nazv,pod)=>(n,vsego)=>{const c=zagolovok(vsego>1&&n>1?nazv+' · лист '+n:nazv,n===1?pod:'Продолжение');if(n>1)return {chasti:c,verh:34};return {chasti:[...c,levo('Имя',14,35,4.5),liniya(25,36,122,36,.3,'#222'),levo('Дата',130,35,4.5),liniya(143,36,196,36,.3,'#222')],verh:45};};
const podval=t=>T(t,105,280.5,4.4,{c:'#777'});
function block(rows,{answer=0,svg='',svgw=140}={}){
 return y=>{let q=y+3;const chasti=[];
  for(const [s,size,bold,c] of rows){
   const r=abzacF(s.trim(),X,q,W,size,{zhirno:bold,c});chasti.push(...r.chasti);q=r.niz+.7;
  }
  if(svg){const r=svgNaList(svg,(210-svgw)/2,q-3,svgw);chasti.push(...r.chasti);q=r.niz+3;}
  if(answer!==null){const m=otvetMesto(q-3,answer);chasti.push(...m.chasti);q=m.niz+2;}
  return {chasti,niz:q};
 };
}
function zad(t,strok){
 const rows=[row('№ '+t.n+'. '+NOM_TIP[t.n]+' ('+t.maxPoints+' '+bally(t.maxPoints)+')',5,true)];
 t.prompt.split('\n').forEach(s=>rows.push(row(s)));
 if(t.labels){
  rows.push(row('Величины:',4.8,true));
  t.options.forEach((s,i)=>rows.push(row(letter(i)+') '+s)));
  rows.push(row('Варианты:',4.8,true));rows.push(row(t.labels.map((s,i)=>(i+1)+') '+s).join(';     ')));
 }else if(t.options)t.options.forEach((s,i)=>rows.push(row((i+1)+') '+s)));
 return block(rows,{answer:t.part===1?0:Math.max(6,strok),svg:svgZadaniya(t),svgw:t.svgType==='scale'&&['°С','мл'].includes(t.data.unit)?92:140});
}
export function variantParts(i,strok){
 const all=gotovyyVariant(i).tasks;
 return stranicy(shapkaVarianta('ЕГЭ · Физика · Вариант '+(i+1),'235 минут · 26 заданий · 45 баллов'),all.map(t=>zad(t,strok)),{niz:NIZ,mezh:5,bolshe:25}).map((page,j,a)=>[...page,podval('Вариант '+(i+1)+' · лист '+(j+1)+' из '+a.length)]);
}
function answers(i){
 const all=gotovyyVariant(i).tasks;
 const first=all.slice(0,20).map(t=>row('№ '+t.n+': '+t.displayAnswer+' ('+t.maxPoints+' '+bally(t.maxPoints)+')',4.7,true,OTV));
 const blocks=[block([row('Часть 1. Краткие ответы',5.4,true),...first.slice(0,10)],{answer:null}),block([row('Часть 1. Продолжение',5.4,true),...first.slice(10)],{answer:null}),block([row('Оценивание части 1',5.2,true),row('№ 1–4, 7, 8, 11–13, 16, 19, 20: 1 балл за точный ответ. № 6, 10, 15, 17: 2 балла за верный ответ, 1 за одну неверную позицию при нужной длине. № 5, 9, 14, 18: 1 из 2 баллов за одну неверную, лишнюю или пропущенную цифру.')],{answer:null})];
 let kriterii='';
 for(const t of all.slice(20)){
  blocks.push(block([row('№ '+t.n+'. Образец решения ('+t.maxPoints+' '+bally(t.maxPoints)+')',5,true),...t.answer.split('\n').map(s=>row(s,S,false,OTV))],{answer:null}));
  const k=t.criteria.join('|');
  if(k!==kriterii){kriterii=k;blocks.push(block([row(t.n===22?'Критерии для № 22 и 23':t.n===24?'Критерии для № 24 и 25':'Критерии для № '+t.n,4.7,true),...t.criteria.map(s=>row(s))],{answer:null}));}
 }
 return stranicy(shapkaVarianta('Ответы · Вариант '+(i+1),'Максимум 45 первичных баллов. Сравните ответ и критерии.'),blocks,{niz:NIZ,mezh:6,bolshe:24}).map((p,j,a)=>[...p,podval('Ключ '+(i+1)+' · лист '+(j+1)+' из '+a.length)]);
}
const vparts=[0,1,2,3].flatMap(i=>prostorno(n=>variantParts(i,n),11,6));
const aparts=[0,1,2,3].flatMap(answers);
export function blank(){
 const out=zagolovok('Мои баллы по номерам','Запишите первичные баллы четырёх вариантов.');
 const rows=[['№','Макс.','В 1','В 2','В 3','В 4'],...Array.from({length:26},(_,i)=>[String(i+1),String(POINTS[i+1]),'','','','']),['Всего','45','','','','']];
 const tb=tablica(12,33,[23,23,35,35,35,35],8.1,rows,{size:4.8,shs:4.4,shapka:9});out.push(...tb.chasti);
 out.push(levo('Цель на следующий вариант: ______________________',14,271,4.6));return [...out,podval('Бланк · ЕГЭ по физике')];
}
const rules=[
 ['Механика','v = v₀ + at; s = v₀t + at²/2; ΣF = ma; F_тр = μN; F_упр = kx; p = mv; E_к = mv²/2; A = ΔE_к; E_п = mgh.'],
 ['Статика и волны','ΣM = 0; p = ρgh; F_A = ρgV; T = 2π√(m/k); v = λν.'],
 ['МКТ и термодинамика','pV = νRT; p = nkT; U = 3pV/2 для одноатомного газа; Q = cmΔT; Q = λm; Q = Lm; Q = ΔU + A.'],
 ['Электродинамика','I = U/R; I = ℰ/(R + r); P = UI; q = CU; W = CU²/2; F_A = BIl sin α; |ℰ| = N|ΔΦ|/Δt.'],
 ['Оптика и кванты','1/F = 1/d + 1/b; D = 1/F; E = hν = hc/λ; hν = A_вых + E_к,max; N = N₀ · 2^{−t/T}.'],
 ['Вторая часть','Запишите дано в СИ, законы, пояснения обозначений, преобразования и расчёт. Результат с единицами. В № 26 обоснуйте физическую модель и применимость законов.']
];
function memo(){
 const blocks=[...rules.map(([a,b])=>block([row(a,5.1,true),row(b)],{answer:null})),...CONSTANTS.map(([a,b])=>block([row(a,4.9,true),row(b)],{answer:null}))];
 return stranicy(shapkaVarianta('Памятка к ЕГЭ по физике','Формулы и справочные данные по ФИПИ 2027.'),blocks,{niz:NIZ,mezh:4,bolshe:12}).map((p,j,a)=>[...p,podval('Памятка · лист '+(j+1)+' из '+a.length)]);
}
const weeks=[
 'Кинематика и динамика: графики, силы, второй закон Ньютона (№ 1, 2).',
 'Импульс, энергия, статика, жидкости и волны (№ 3–6).',
 'Молекулярная физика и термодинамика (№ 7–10, 23).',
 'Постоянный ток и электростатика (№ 11, 14, 15).',
 'Магнитное поле, индукция, оптика (№ 12, 13, 21, 25).',
 'Квантовая физика, измерения, опыты (№ 16–20).',
 'Развёрнутые задачи: № 22, 24, 25 и 26. Пишите обоснование и законы.',
 'Полный вариант за 235 минут. Проверьте баллы и повторите ошибки.'
];
function planPaper(){
 const blocks=weeks.map((s,i)=>y=>{const r=block([row('Неделя '+(i+1),5,true),row(s)],{answer:null})(y);r.chasti.push(pole(14,r.niz+1,6,6,'none',.35),levo('Выполнено',23,r.niz+6,4.8),liniya(59,r.niz+7,196,r.niz+7,.25,'#888'));return {chasti:r.chasti,niz:r.niz+10};});
 return stranicy(shapkaVarianta('План подготовки на 8 недель','Отмечайте выполненные темы и записывайте трудности.'),blocks,{niz:NIZ,mezh:5,bolshe:18}).map((p,i,a)=>[...p,podval('План · лист '+(i+1)+' из '+a.length)]);
}
const m=memo(),pl=planPaper();
const icon='<rect x="10" y="14" width="100" height="96" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="52" font-size="22" text-anchor="middle" fill="#222">ЕГЭ</text><text x="60" y="78" font-size="18" text-anchor="middle" fill="#b30062">2027</text>';
const entry=(id,n,t,alt,parts)=>({id,n,t,alt,listy:listy(...parts.map(x=>()=>x))});
export const ALL_PARTS=[...vparts,...aparts,blank(),...m,...pl];
export const NABORY={egefiz:nabor('ege-po-fizike',[
 entry('varianty','ЕГЭ по физике: 4 варианта','4 варианта с заданиями','полные условия и место для ответов',vparts),
 entry('otvety','ЕГЭ по физике: ответы','Ответы и баллы','ключи, образцы и критерии',aparts),
 entry('balli','ЕГЭ по физике: мои баллы','Бланк «Мои баллы»','таблица четырёх вариантов',[blank()]),
 entry('pamyatka','ЕГЭ по физике: памятка','Памятка к экзамену','формулы и справочные данные',m),
 entry('plan','ЕГЭ по физике: план','План на 8 недель','темы и отметки по неделям',pl)
],[0,1,2,'#b30062'],['ЕГЭ 2027','физика',icon])};

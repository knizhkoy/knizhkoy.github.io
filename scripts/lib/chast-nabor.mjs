import {UPR} from '../../site/js/engine/chast.js';
import {T,levo,liniya,listy,OTV,abzac,pole} from './chasti-lista.mjs';
import {dva,nabor} from './shkola-listy.mjs';
import {text} from './listy.mjs';
const head=(t,p)=>[T(t,105,20,7.4),T(p,105,29,4.6,{c:'#444444'})];
const poster=()=>{
 const out=head('Частица как часть речи','Формообразующие, отрицательные и смысловые.');
 const rows=[
 ['Формообразующие','бы, б, пусть, пускай, да, давайте'],
 ['Отрицательные','не, ни'],
 ['Вопросительные','разве, неужели, ли'],
 ['Восклицательные','как, что за, ну и'],
 ['Усилительные','даже, же, ведь, уж, -то'],
 ['Указательные','вот, вон'],
 ['Уточняющие','именно, как раз'],
 ['Ограничительные','только, лишь, исключительно'],
 ['Сомнение','едва ли, вряд ли']
 ];
 const x=12,m=81,r=198,top=36,hh=13,h=21.5,bot=top+hh+h*rows.length;
 out.push(pole(x,top,r-x,hh,'#ffe27a'),T('Разряд',46,44,5.4),T('Частицы',139,44,5.4));
 for(let i=0;i<=rows.length;i++)out.push(liniya(x,top+hh+i*h,r,top+hh+i*h));
 for(const v of [x,m,r])out.push(liniya(v,top,v,bot));out.push(liniya(x,top,r,top));
 rows.forEach(([a,b],i)=>{const y=top+hh+i*h+13;out.push(levo(a,x+3,y,5.2,{zhirno:true}),levo(b,m+3,y,5.0));});
 out.push(levo('Раздельно: бы, же, ли. Через дефис: -то, -ка.',12,255,5.6,{zhirno:true}),levo('НЕ отрицает: не пришёл.',12,267,5.4),levo('НИ усиливает: не сказал ни слова.',12,278,5.4));
 return out;
};
const zad=(title,subtitle,ids)=>o=>{
 const out=head(title+(o?' – ответы':''),o?'Проверь свой ответ.':subtitle),h=238/ids.length;
 ids.forEach((id,i)=>{
  const q=UPR[id],y=44+i*h;
  out.push(...abzac((i+1)+'. '+q.pole,12,y,186,5.1).chasti);
  const line=y+h-8;
  if(o)out.push(levo(q.otvet,18,line-1,5.3,{zhirno:true,c:OTV}));else out.push(liniya(19,line,198,line,.3,'#888'));
 });return out;
};
const find=zad('Найди частицы','Выпиши частицу из каждого предложения.',[0,1,2,3,4,5,6,7,8,9]);
const category=zad('Определи разряд','Определи разряд частицы в квадратных скобках.',[15,16,17,18,19,20,22,24,26,28,30,32]);
const ne1=zad('НЕ или НИ: уровень 1','Вставь нужную частицу.',[35,36,37,38,39,40,41,42,43,44]);
const ne2=zad('НЕ или НИ: уровень 2','Вставь НЕ или НИ. Учитывай смысл.',[46,47,48,49,50,51,52,53,54,62,64,65]);
const union=zad('Частица или союз?','Определи часть речи слова в квадратных скобках.',[70,71,72,73,74,75,76,77,78,79,80,81]);
const mini=o=>{
 const out=head(o?'Мини-проверочная – ответы':'Мини-проверочная','Выполни восемь заданий.');
 const ids=[10,33,58,60,82,88,94,99];
 const qs={find:'Найди частицу.',razryad:'Определи разряд.',ne:'Вставь НЕ или НИ.',defis:'Слитно, раздельно или через дефис?',prist:'Частица, приставка или постфикс?'};
 ids.forEach((id,i)=>{const q=UPR[id],y=42+i*31;out.push(levo((i+1)+'. '+qs[q.tip],12,y,4.8,{zhirno:true}),...abzac(q.pole,12,y+7,186,5.0).chasti);if(o)out.push(levo(q.otvet,16,y+18,5.3,{c:OTV,zhirno:true}));else out.push(liniya(16,y+20,198,y+20,.3,'#888'));});return out;
};
export const LISTY=[
 {id:'pamyatka',n:'Частица – памятка-таблица',alt:'разряды и написание частиц',t:'Памятка А4',listy:listy(poster)},
 {id:'naydi',n:'Найди частицы в предложениях',alt:'10 предложений и ответы',t:'Найди частицу · 2 листа',listy:dva(find)},
 {id:'razryad',n:'Определи разряд частицы',alt:'12 предложений и ключ',t:'Разряды · 2 листа',listy:dva(category)},
 {id:'ne-ni',n:'НЕ или НИ: два уровня',alt:'22 предложения двух уровней с ответами',t:'НЕ и НИ · 4 листа',listy:listy(()=>ne1(false),()=>ne1(true),()=>ne2(false),()=>ne2(true))},
 {id:'soyuz',n:'Частица или союз: упражнения',alt:'12 заданий на различение и ответы',t:'Частица или союз · 2 листа',listy:dva(union)},
 {id:'proverka',n:'Частица: мини-проверочная',alt:'8 разных заданий и ответы',t:'Мини-проверочная · 2 листа',listy:dva(mini)}
];
export const PARTS=[poster(),find(false),find(true),category(false),category(true),ne1(false),ne1(true),ne2(false),ne2(true),union(false),union(true),mini(false),mini(true)];
export const NABORY={chast:nabor('chastica',LISTY,[0,1,3,'#c2185b'],['Частица','разряды и написание',text('НЕ и НИ',60,42,12)+text('бы, же, ли',60,59,8)])};

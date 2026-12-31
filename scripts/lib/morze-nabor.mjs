import {RU,EN,CIFRY,kodirovat,dekodirovat,napev} from '../../site/js/engine/morze.js';
import {T,levo,liniya,pole,OTV,listy,zagolovok,abzac} from './chasti-lista.mjs';
import {dva,nabor} from './shkola-listy.mjs';
// Точки и тире рисуем: в шрифте знаки «-.» сдвигаются и слипаются. x – левый край, y – строка текста.
const shagi=kod=>[...kod].map(s=>s==='.'?1:s==='-'?3:s==='/'?2:s===' '?1:0);
const shirKoda=(kod,size)=>{const a=shagi(kod);return (a.reduce((x,y)=>x+y,0)+a.length-1)*size*.2;};
const znakiKoda=(kod,x,y,size,o={})=>{
 const u=size*.2,c=o.c??'#222',cy=y-size*.33,out=[];let a=o.sleva?x:x-shirKoda(kod,size)/2;
 for(const s of kod){
  if(s==='.')out.push({d:`M${a.toFixed(2)} ${cy.toFixed(2)}a${u*.6} ${u*.6} 0 1 0 ${u*1.2} 0a${u*.6} ${u*.6} 0 1 0 ${-u*1.2} 0Z`,m:[0,0,1],fill:c});
  if(s==='-')out.push(pole(a,cy-u*.5,u*3,u,c));
  if(s==='/')out.push(liniya(a,cy+u*2,a+u*2,cy-u*2,.4,c));
  a+=(s==='.'?1:s==='-'?3:s==='/'?2:1)*u+u;
 }
 return out;
};
const table=(nazv,pod,entries,cols,nap=false)=>()=>{
 const n=Math.ceil(entries.length/cols),w=186/cols,h=236/n;
 return [...zagolovok(nazv,pod),...entries.flatMap(([l,k],i)=>{
 const x=12+(Math.floor(i/n))*w,y=36+(i%n)*h;
 return [pole(x,y,w,h,i%2?'#f6f3e8':'#fff',.25),T(l,x+w*.18,y+h*.43,6.8),...znakiKoda(k,x+w*.6,y+h*.43,7),...(nap?[T(napev(k),x+w*.58,y+h*.8,4.4)]:[])];})];
};
const cards=(entries,nazv)=>()=>[...zagolovok(nazv,'Разрежь карточки по линиям. Закрой код и назови его.'),...entries.flatMap(([l,k],i)=>{
 const w=62,h=240/Math.ceil(entries.length/3),x=12+i%3*w,y=34+Math.floor(i/3)*h;
 return [pole(x,y,w,h,'#fff',.4),T(l,x+w/2,y+h*.42,9),...znakiKoda(k,x+w/2,y+h*.8,8)];
})];
const quiz=(nazv,pod,qs,encode=false)=>(o)=>{
 const h=240/qs.length;
 return [...zagolovok(o?nazv+': ответы':nazv,pod),...qs.flatMap((word,i)=>{
 const text=encode?word:kodirovat(word),answer=encode?kodirovat(word):word,y=37+i*h;
 const a=encode?abzac((i+1)+'. '+text,12,y,180,5.3):{chasti:[levo((i+1)+'.',12,y,5.3),...znakiKoda(text,20,y,6.2,{sleva:true})],niz:y+7};
 return [...a.chasti,...(o?abzac(answer,18,a.niz+2,174,5.1,{c:OTV,zhirno:true}).chasti:[liniya(18,y+h-13,198,y+h-13,.25,'#888')])];
 }),T(o?'Сверь каждый знак с таблицей.':'Проверь пробелы между буквами.',105,282,4.4)];
};
const own=(o)=>[
 ...zagolovok(o?'Зашифруй слова: ответы':'Зашифруй своё имя и слова','Пиши пробелы между буквами, косую черту между словами.'),
 ...['КОЛЯ','ЛЕНА','СВЕТА','ДОМ','ЛУНА','ПЕТЯ','ТВОЁ ИМЯ','ТВОЁ СЛОВО'].flatMap((word,i)=>{
 const y=40+i*30;return [levo((i+1)+'. '+word,12,y,5.5),...(o?[...(i<6?znakiKoda(kodirovat(word),18,y+12,6.2,{sleva:true,c:OTV}):[levo('У каждого свой ответ.',18,y+12,5.2,{c:OTV})])]:[liniya(18,y+15,198,y+15,.3,'#777')])];
 }),T('Сверь каждую букву по таблице.',105,282,4.4)
];
const secret=o=>{
 const phrases=['ИЩИ КЛЮЧ','ПОД СТОЛОМ','ТАМ КАРТА','ИДИ К ДВЕРИ','ЗА ОКНОМ','СЕКРЕТ В КНИГЕ'];
 return [...zagolovok(o?'Секретная записка: ответы':'Секретная записка','Прочитай подсказки. Косая черта разделяет слова.'),...phrases.flatMap((q,i)=>{
 const y=40+i*39;
 return [levo((i+1)+'.',12,y,5.3),...znakiKoda(kodirovat(q),20,y,6.2,{sleva:true}),...(o?[levo(q,20,y+12,5.5,{c:OTV,zhirno:true})]:[liniya(18,y+24,198,y+24,.25,'#888')])];
 }),T('Составь свою тайную записку на обороте.',105,282,4.4)];
};
const ru=Object.entries(RU),en=Object.entries(EN),digits=Object.entries(CIFRY).sort(([a],[b])=>Number(a)-Number(b));
const entry=(id,n,t,alt,listy)=>({id,n,t,alt,listy});
export const NABORY={morze:nabor('azbuka-morze',[
 entry('russkiy-plakat','Русская азбука Морзе – плакат','Русские буквы с напевами','33 буквы и точки с тире',listy(table('Русская азбука Морзе','ти – точка, ТА – тире; Е и Ё имеют один код',ru,3,true))),
 entry('latinskiy-plakat','Латинская азбука и цифры – плакат','Латиница и цифры Морзе','26 латинских букв и 10 цифр',listy(table('Международная азбука Морзе','Точка короткая, тире втрое длиннее', [...en,...digits],3))),
 entry('kartochki','Карточки Морзе для разрезания','Карточки: буква и код','Русские буквы на карточках двух листов',listy(cards(ru.slice(0,17),'Карточки Морзе: А–П'),cards(ru.slice(17),'Карточки Морзе: Р–Я'))),
 entry('rasshifruy','Расшифруй слова – два уровня','Расшифровка слов с ответами','Восемь простых и восемь сложных слов',listy(()=>quiz('Расшифруй слова: уровень 1','Запиши слово под кодом.',['КОТ','САД','ДОМ','ЛЕС','ЧАЙ','МЯЧ','СЫР','ЛУК'])(false),()=>quiz('Расшифруй слова: уровень 1','Запиши слово под кодом.',['КОТ','САД','ДОМ','ЛЕС','ЧАЙ','МЯЧ','СЫР','ЛУК'])(true),()=>quiz('Расшифруй слова: уровень 2','Запиши слово под кодом.',['РАДУГА','ПИСЬМО','ЗВЕЗДА','СОЛНЦЕ','УЧЕБНИК','КАРАНДАШ','СНЕЖИНКА','СТРЕКОЗА'])(false),()=>quiz('Расшифруй слова: уровень 2','Запиши слово под кодом.',['РАДУГА','ПИСЬМО','ЗВЕЗДА','СОЛНЦЕ','УЧЕБНИК','КАРАНДАШ','СНЕЖИНКА','СТРЕКОЗА'])(true))),
 entry('zashifruy','Зашифруй имя и слова','Шифрование с ответами','Шесть слов и два собственных варианта',dva(own)),
 entry('zapiska','Секретная записка азбукой Морзе','Тайные подсказки с ответами','Шесть записок для расшифровки',dva(secret))
 ],[0,1,3,'#5b668b'],['Азбука Морзе','код и тайные записки','<text x="60" y="43" font-size="16" text-anchor="middle">... --- ...</text><text x="60" y="65" font-size="12" text-anchor="middle">SOS</text>'])};

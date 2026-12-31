import { listy, T, levo, liniya, pole, abzac } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { TEMY } from '../../site/js/engine/raznop.js';
const C='#416f51',BG='#eef6e9';
const frame=(title,sub)=>[pole(12,12,186,266,'none',.45),pole(12,12,186,17,BG,0),T(title,105,23,title.length>30?5.4:6.4,{c:C}),...abzac(sub,18,38,168,4.5).chasti];
const lines=(a,x,y,w,n,step=11)=>{for(let i=0;i<n;i++)a.push(liniya(x,y+i*step,x+w,y+i*step,.22,'#9ba69c'));};
const label=(a,t,y)=>a.push(levo(t,18,y,5,{zhirno:true,c:C}));
const pic=(a,y=165,h=87,t='Наклей фото или нарисуй')=>{a.push(pole(18,y,174,h,'none',.35),T(t,105,y+h/2,4.6,{c:'#55745d'}));};
const end=(a,t='Мои заметки')=>{label(a,t,265);lines(a,18,274,174,1);return a;};
const hints=['Напиши тему, имя, класс и регион.','Найди свой регион на карте. Назови природную зону.','Опиши поверхность: равнина, холмы или горы.','Запиши названия трёх рек или озёр.','Назови деревья, кустарники, травы и цветы.','Запиши грибы, которые ты изучил. Не пробуй незнакомые грибы.','Назови зверей, птиц, рыб и насекомых.','Назови редкие виды и охраняемое место.','Запиши только то, что ты действительно видел.','Напиши, что ты можешь сделать для природы.'];
function projectSheet(i){let a=frame(TEMY[i],hints[i]);if(i===0){['Тема проекта','Имя','Класс','Регион'].forEach((x,j)=>{label(a,x,60+j*24);lines(a,18,69+j*24,174,1);});pic(a,163,90);return end(a,'Дата');}label(a,'Мой рассказ',57);lines(a,18,67,174,8);pic(a,160,94);return end(a,'Подпись к фото');}
function observations(){let a=frame('Дневник наблюдений','Заполни таблицу после прогулки. Не приближайся к диким животным.');
 const xs=[18,61,130,192], y=55,h=25;
 a.push(pole(18,y,174,15,BG,.3));
 ['Дата','Что заметил','Где видел'].forEach((s,i)=>a.push(T(s,(xs[i]+xs[i+1])/2,y+9.5,4.5)));
 for(let i=0;i<7;i++){const yy=y+15+i*h;a.push(pole(18,yy,174,h,'none',.25));for(const x of xs.slice(1,-1))a.push(liniya(x,yy,x,yy+h,.25));}
 return end(a,'Что хочу узнать');
}
function card(plant){let a=frame(plant?'Карточка растения':'Карточка животного',plant?'Выбери растение. Узнай его название по справочнику.':'Выбери животное. Наблюдай издалека или по справочнику.');
 const names=plant?['Название','Дерево, кустарник или трава','Где растёт','Листья, цветы или плоды']:['Название','К какой группе относится','Где живёт','Чем питается'];
 names.forEach((t,i)=>{label(a,t,58+i*25);lines(a,18,67+i*25,174,1);});pic(a,158,96,plant?'Нарисуй растение':'Нарисуй животное');return end(a,'Интересный факт');}
function cover(variant){let a=frame('Разнообразие природы','Проект по окружающему миру');const y=56;
 a.push(T(variant?'Природа рядом со мной':'Природа родного края',105,y,6.4,{c:C}));
 ['Имя','Класс','Регион'].forEach((t,i)=>{label(a,t,75+i*22);lines(a,18,84+i*22,174,1);});
 if(variant){a.push(pole(18,153,174,102,'none',.4),T('Вклей герб или фото природы',105,204,5,{c:C}));}else pic(a,153,102,'Нарисуй любимое место');
 return end(a,'Дата');}
const RULES=[['Ходи по тропинкам.','Не вытаптывай растения.'],['Не оставляй мусор.','Унеси его с собой.'],['Не трогай незнакомые грибы.','Не пробуй их.'],['Не разоряй гнёзда.','Наблюдай птиц издалека.'],['Не приближайся к диким зверям.','Не корми их с руки.'],['Не разводи огонь.','Сохраняй лес от пожара.']];
function rules(){let a=frame('Правила друзей природы','Прочитай правила и отметь те, которые выполняешь.');
 RULES.forEach(([t,s],i)=>{let y=52+i*34;a.push(pole(18,y-5,5,5,'none',.4),levo(t,29,y,5,{zhirno:true,c:C}),levo(s,29,y+8,4.5),liniya(18,y+17,192,y+17,.25,'#aabbad'));});
 return end(a,'Моё правило');}
const L=[
 {id:'proekt',n:'Проект о природе со строчками',alt:'Десять листов проекта о природе родного края',t:'Проект: десять страниц',listy:listy(...TEMY.map((_,i)=>()=>projectSheet(i)))},
 {id:'nablyudeniya',n:'Таблица наблюдений природы',alt:'Дневник наблюдений за природой',t:'Таблица наблюдений',listy:listy(observations)},
 {id:'zhivotnoe',n:'Карточка животного края',alt:'Карточка для рассказа о животном',t:'Карточка животного',listy:listy(()=>card(false))},
 {id:'rastenie',n:'Карточка растения края',alt:'Карточка для рассказа о растении',t:'Карточка растения',listy:listy(()=>card(true))},
 {id:'oblozhki',n:'Обложки проекта о природе',alt:'Две обложки для школьного проекта',t:'Обложки проекта',listy:listy(()=>cover(false),()=>cover(true))},
 {id:'pravila',n:'Правила друзей природы',alt:'Памятка бережного отношения к природе',t:'Правила природы',listy:listy(rules)}
];
const icon='<g transform="translate(28 18) scale(.64)"><rect width="100" height="100" rx="12" fill="#eef6e9"/><path d="M10 76L37 30L55 55L71 23L92 76Z" fill="#80aa71" stroke="#416f51"/><path d="M10 77Q40 62 70 78T100 83" stroke="#77b9d2" stroke-width="8" fill="none"/><circle cx="23" cy="23" r="9" fill="#e6c86a"/></g>';
export const NABORY={raznop:nabor('proekt-raznoobrazie-prirody',L,[0,1,2,'#d6e8c9'],['Разнообразие природы','Проект о своём регионе',icon])};

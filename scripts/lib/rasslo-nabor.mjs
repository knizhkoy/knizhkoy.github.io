import {T,levo,liniya,pole,listy,abzac,OTV} from './chasti-lista.mjs';
import {nabor,dva} from './shkola-listy.mjs';
import {dictionary,TROIKI,SECTIONS,project} from '../../site/js/engine/rasslo.js';
const pen='#28617d',blue='#e7f2f9',cream='#fff4d6';
const head=(t,p)=>[T(t,105,18,6.6),T(p,105,27,4.5,{c:pen})];
const line=(x,y,w)=>liniya(x,y,x+w,y,.25,'#999999');
const box=(x,y,w,h,fill='none')=>pole(x,y,w,h,fill,.45);
function template(i){
 const labels=i?['Однокоренные слова','Синонимы и антонимы','Сочетания со словом','Пословицы или загадки','Устойчивые выражения','Два предложения']:['Выбранное слово и ударение','Значение слова','История слова','Слоги, число букв и звуков','Род и склонение','Состав слова'];
 const a=head(i?'Рассказ о слове: употребление':'Рассказ о слове: разбор','Заполни поля своими словами');
 for(let j=0;j<6;j++){const y=43+j*39;a.push(levo(labels[j],13,y,5,{zhirno:true}),line(13,y+12,184),line(13,y+23,184));}
 return a;
}
function sun(){
 const a=head('Слово-солнышко','Напиши слово в центре, заполни лучи');
 for(const [x,y,X,Y] of [[93,133,82,98],[117,133,128,98],[90,147,84,147],[120,147,126,147],[93,161,82,192],[117,161,128,192]])a.push(liniya(x,y,X,Y,.7,'#28617d'));
 const coords=[[12,36],[126,36],[12,116],[126,116],[12,196],[126,196]],labs=['Значение','Происхождение','Слоги и ударение','Состав слова','Однокоренные','Предложение'];
 for(let i=0;i<6;i++){const [x,y]=coords[i];a.push(box(x,y,72,62,i%2?blue:cream),T(labs[i],x+36,y+10,4.7),line(x+5,y+22,62),line(x+5,y+36,62),line(x+5,y+50,62));}
 a.push({d:'M90 147A15 15 0 1 1 120 147A15 15 0 1 1 90 147Z',m:[0,0,1],fill:'#fff4d6',stroke:pen,lw:.45},T('Моё слово',105,144,4.3),line(93,153,24),T('Расскажи о слове по своим записям.',105,275,4.5,{c:pen}));return a;
}
function sample(word){return project({word,name:word==='снег'?'Коля':'Лена',klass:'3',place:'Мой родной край'}).map(x=>x.list);}
function trio(j,o){const a=head(o?'Однокоренные: ответы':'Найди лишнее слово','Вариант '+(j+1));TROIKI.slice(j*10,j*10+10).forEach((q,i)=>{
 const y=40+i*23;
 a.push(levo((j*10+i+1)+'.',12,y,4.6),...q.words.map((w,k)=>levo(w,[26,82,138][k],y,5,{...(o&&k===q.correct?{c:OTV,zhirno:true}:{})})));
 if(o){const b=abzac(q.explain,20,y+9,168,4.3,{c:pen});a.push(...b.chasti);}else a.push(line(18,y+12,180));
 });a.push(T(o?'Лишние слова выделены цветом.':'Подчеркни слово, у которого другой корень.',105,275,4.5,{c:pen}));return a;}
function cover(){const a=head('Рассказ о слове','Проект по русскому языку');for(const [i,l] of ['Моё слово','Имя','Класс','Место'].entries()){const y=44+i*19;a.push(levo(l,13,y,5),line(61,y+1,136));}a.push(box(15,128,180,120),T('Нарисуй или вклей фото',105,191,5),T('Мой проект',105,273,5));return a;}
const snow=sample('снег'),bread=sample('хлеб');
const L=[
{id:'shablon',n:'Рассказ о слове: шаблон из двух листов',alt:'Два листа с полями разбора и употребления',t:'Шаблон рассказа',listy:listy(()=>template(0),()=>template(1))},
{id:'solnyshko',n:'Солнышко для рассказа о слове',alt:'Шесть цветных полей вокруг слова',t:'Схема солнышко',listy:listy(sun)},
{id:'sneg',n:'Готовый проект Рассказ о слове снег',alt:'Обложка и разбор слова снег',t:'Готовый рассказ о снеге',listy:listy(...snow.map(p=>()=>p))},
{id:'hleb',n:'Готовый проект Рассказ о слове хлеб',alt:'Обложка и разбор слова хлеб',t:'Готовый рассказ о хлебе',listy:listy(...bread.map(p=>()=>p))},
{id:'odnokorennye',n:'Однокоренные слова: 40 заданий',alt:'Четыре варианта троек и четыре листа ответов',t:'Найди лишнее с ответами',listy:()=>[0,1,2,3].flatMap(j=>dva(o=>trio(j,o))())},
{id:'oblozhka',n:'Обложка проекта Рассказ о слове',alt:'Обложка с полями для имени и рисунка',t:'Обложка проекта',listy:listy(cover)}
];
export const NABORY={rasslo:nabor('rasskaz-o-slove',L,[0,1,2,'#28617d'],['Рассказ о слове','шаблон и проект','<rect x="21" y="18" width="78" height="55" rx="6" fill="#e7f2f9" stroke="#28617d" stroke-width="1.7"/><path d="M27 28H93M27 40H93M27 52H93M27 64H93" stroke="#28617d" stroke-width="1.3"/>'])};

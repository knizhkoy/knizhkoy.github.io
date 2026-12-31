import {VIDY,proekt,layout,UZNAY,ZONY} from '../../site/js/engine/kkros.js';
import {T,levo,liniya,pole,abzac,zagolovok,listy,OTV} from './chasti-lista.mjs';
import {nabor,dva} from './shkola-listy.mjs';
const head=(t,p)=>[T(t,105,18,6.2),...(p?[T(p,105,28,4.5)]:[])];
const P=proekt([1,4,15,31],'Коля','4 класс','');
function card(){const out=head('Карточка редкого вида','Выбери вид и заполни поля.');for(const [i,s] of ['Название','Категория редкости','Место обитания','Природная зона','Размер','Питание','Почему редок','Как охраняют'].entries()){let y=42+i*22;out.push(levo(s,14,y,4.8),liniya(14,y+9,196,y+9,.25,'#777'))}out.push(pole(35,221,140,48,'none',.4),T('Нарисуй вид или наклей фото.',105,276,4.4));return out}
const pairs=[VIDY[3],VIDY[2],VIDY[7],VIDY[4],VIDY[1],VIDY[35]];
const pair=(o)=>{const out=head('Природная зона и вид',o?'Сверь ответы.':'Запиши природную зону рядом с видом.');for(let i=0;i<pairs.length;i++){const v=pairs[i],y=48+i*41;out.push(...abzac((i+1)+'. '+v.nazv,14,y,172,5).chasti);if(o)out.push(...abzac(v.zona,18,y+13,170,4.6,{c:OTV}).chasti);else out.push(liniya(18,y+17,194,y+17,.3,'#666'))}return out}
const CW=[['ЛОТОС',1,'Розовый цветок с круглыми листьями над водой.'],['ВЫХУХОЛЬ',2,'Зверёк с длинным носом, живущий у рек.'],['ТИГР',3,'Большая полосатая кошка.'],['КАЛАН',1,'Морской зверь, который разбивает раковины.'],['НАРВАЛ',0,'Арктический кит с длинным бивнем.'],['АПОЛЛОН',0,'Редкая светлая бабочка с красными пятнами.']];
function cross(o){const out=head('Кроссворд о редких видах','Прочитай подсказки. В выделенных клетках – ключевое слово.');for(let i=0;i<CW.length;i++){const [word,k,clue]=CW[i],y=43+i*39;out.push(...abzac((i+1)+'. '+clue,14,y,172,4.5).chasti);for(let j=0;j<word.length;j++){const x=64+(j-k)*10;out.push(pole(x,y+8,10,10,j===k?'#f3df91':'none',.3));if(o)out.push(T(word[j],x+5,y+15,5,{c:OTV}))}}out.push(T(o?'Ключ: ОХРАНА':'Ключевое слово: __________________',105,278,4.5));return out}
function cover(n){const out=head('Красная книга России','Проект по окружающему миру');out.push(pole(25,43,160,126,'none',.5),T(n?'Нарисуй растение.':'Нарисуй животное.',105,110,5.2));for(const [i,s] of ['Имя','Класс','Школа','Год'].entries()){const y=193+i*24;out.push(levo(s,20,y,5),liniya(50,y+2,190,y+2,.3,'#777'))}out.push(T('Мой проект',105,278,5));return out}
const tq=[0,3,7,9,14,24,28,32];
function test(o){const out=head('Тест о редких видах',o?'Ответы':'Прочитай описания и впиши названия.');for(let i=0;i<tq.length;i++){const q=UZNAY[tq[i]],y=40+i*30;const a=abzac((i+1)+'. '+q.q,14,y,172,4.4);out.push(...a.chasti);if(o)out.push(...abzac(q.a,18,a.niz+1,170,4.4,{c:OTV}).chasti);else out.push(liniya(18,a.niz+4,195,a.niz+4,.25,'#777'))}return out}
export const NABORY={kkros:nabor('proekt-krasnaya-kniga-rossii',[
{id:'proekt',n:'Красная книга России: готовый проект',alt:'Образец проекта из восьми листов с видами и выводом',t:'Восемь страниц готового проекта',listy:listy(...P.map((p,i)=>()=>layout(p,i+1,P.length).list))},
{id:'kartochka',n:'Карточка редкого вида для заполнения',alt:'Поля для сведений о редком виде и иллюстрации',t:'Заполни карточку вида',listy:listy(card)},
{id:'zony',n:'Природная зона и редкий вид',alt:'Шесть названий видов и ответы по природным зонам',t:'Соотнеси зоны и виды',listy:dva(pair)},
{id:'krossvord',n:'Кроссворд Красная книга России',alt:'Шесть загадок с ключевым словом и решениями',t:'Кроссворд с ответами',listy:dva(cross)},
{id:'oblozhki',n:'Обложки проекта Красная книга России',alt:'Две обложки с рамкой для растения или животного',t:'Две обложки для проекта',listy:listy(()=>cover(0),()=>cover(1))},
{id:'test',n:'Тест Красная книга России',alt:'Восемь вопросов по описаниям редких видов и ответы',t:'Тест с листом ответов',listy:dva(test)}
],[0,1,2,'#8c443d'],['Красная книга России','проект и задания','<path d="M25 22H95V70H25Z" fill="#eecccc" stroke="#933"/>'])};

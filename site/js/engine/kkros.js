import {VIDY} from './kkros-slova.js';
export {VIDY};
export const KATEGORII=['Вероятно исчезнувшие','Находящиеся под угрозой исчезновения','Сокращающиеся в численности и (или) распространении','Редкие','Неопределённые по статусу','Восстанавливаемые и восстанавливающиеся'];
export const ZONY=[...new Set(VIDY.map(v=>v.zona))];
export const GRUPPY=[...new Set(VIDY.map(v=>v.gruppa))];
export const SOURCES=['Минприроды России. Приказ от 24 марта 2020 года № 162, редакция от 28 мая 2026 года.','Минприроды России. Приказ от 23 мая 2023 года № 320.'];
export const message=v=>[...v.rasskaz];
export function vybrat(gr='',z=''){return VIDY.filter(v=>(!gr||v.gruppa===gr)&&(!z||v.zona===z))}
export function proekt(ids,imya='Коля',klass='4 класс',mesto=''){const a=[...new Set(ids)].map(id=>VIDY.find(v=>v.id===+id)).filter(Boolean);if(a.length<4||a.length>8)throw new Error('Выберите от четырёх до восьми видов.');const pg=[{title:'Красная книга России',tip:'oblozhka',lines:['Проект по окружающему миру',imya,klass,mesto].filter(Boolean)},{title:'Оглавление',tip:'oglavlenie',lines:[...a.map((v,i)=>v.nazv+' – '+(i+3)),'Вывод – '+(a.length+3),'Источники – '+(a.length+4)]},...a.map(v=>({title:v.nazv,tip:'vid',lines:message(v),vid:v})),{title:'Вывод',tip:'vyvod',lines:['Редкие виды нуждаются в охране.','Для них сохраняют леса, степи, горы и водоёмы.','Я буду наблюдать природу, не тревожа растения и животных.','Нельзя срывать редкие цветы, разорять гнёзда и оставлять мусор.']},{title:'Источники',tip:'istochniki',lines:SOURCES}];return pg}
export function rasskaz(ids,n=8){const a=ids.map(id=>VIDY.find(v=>v.id===+id)).filter(Boolean);if(!a.length)return [];const nach=['Мой рассказ – о Красной книге России.','В неё записывают редкие виды, которым нужна наша защита.'].slice(0,n>5?2:1),konec='Давайте беречь природу, чтобы редких видов становилось меньше.';let ost=n-nach.length-1;const skolko=a.map(()=>0);for(let i=0;ost>0&&i<200;i++){const k=i%a.length;if(skolko[k]<a[k].rasskaz.length){skolko[k]++;ost--}}return [...nach,...a.flatMap((v,i)=>v.rasskaz.slice(0,skolko[i])),konec]}
export const VOPROSY = [
['Зачем нужна Красная книга?','Чтобы учитывать и охранять редкие виды.'],['Кто ведёт федеральный перечень?','Минприроды России.'],['Чем региональная книга отличается от федеральной?','Она учитывает редкость в отдельном регионе.'],['Где искать точную категорию?','В действующем федеральном перечне.'],['Что значит категория 1?','Вид находится под угрозой исчезновения.'],['Что значит категория 3?','Редкий вид.'],['Почему важна среда обитания?','Она даёт пищу, укрытия и места размножения.'],['Можно ли срывать редкий цветок?','Нет, он должен остаться в природе.'],['Что делать при встрече с животным?','Наблюдать на расстоянии, не тревожить его.'],['Зачем создают заповедники?','Для сохранения природных комплексов.'],['Почему нельзя оставлять мусор?','Он загрязняет природную среду.'],['Что вправе сделать школьник?','Не тревожить животных и беречь места их обитания.']];
export const UZNAY=VIDY.map((v,i)=>({q:v.kto,a:v.nazv,opts:[v,...VIDY.filter(x=>x.gruppa===v.gruppa&&x.id!==v.id).sort((x,y)=>((x.id*7+i)%11)-((y.id*7+i)%11)).slice(0,3),...VIDY.filter(x=>x.gruppa!==v.gruppa).slice(0,3)].slice(0,4).map(x=>x.nazv),o:v.rasskaz.slice(0,2).join(' ')}));
UZNAY.push(...[
['Какой вид дышит воздухом, имеет усовые пластины и кормится на дне?',13, [11,12,5]],
['У какого растения тонкие рассечённые листья и ярко-красные цветки?',34,[32,33,36]],
['Какой вид строит нору с входом под водой?',10,[6,8,1]],
['Какой вид известен бивнем – вытянутым зубом?',11,[12,13,5]]
].map(([q,id,other])=>({q,a:VIDY[id-1].nazv,opts:[id,...other].map(x=>VIDY[x-1].nazv),o:VIDY[id-1].rasskaz.slice(0,2).join(' ')})));
import {shirina} from './shirina.js';
const CV='#8c443d',FON='#fbeee9';
function wrap(t,w,size,zhirno=false){const a=[''];for(const s of String(t).split(/\s+/)){const n=(a.at(-1)+' '+s).trim();if(a.at(-1)&&shirina(n,size,zhirno)*1.06>w)a.push(s);else a[a.length-1]=n}return a}
const chisto=t=>String(t).replace(/[—]/g,'–').replace(/[^а-яёА-ЯЁa-zA-Z0-9\s.,:;!?()«»–\-+%№/≈°]/g,' ');
/** Страница проекта: список частей листа и рамка для фото (frame = null, если фото здесь не нужно). Части с foto:true прячутся, когда вставлен снимок. */
export function layout(page,num=1,total=1){
 const out=[],tip=page.tip||'vyvod',lines=page.lines.map(chisto).filter(s=>s.trim());let frame=null;
 const tx=(t,x,y,size,o={})=>out.push({t,x,y,size,sleva:true,...o}),ce=(t,y,size,o={})=>out.push({t,x:105,y,size,...o});
 const box=(x,y,w,h,fill,stroke,o={})=>out.push({d:'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',m:[0,0,1],fill,stroke,lw:.45,...o});
 const cherta=(x,y,w)=>out.push({d:'M'+x+' '+y+'h'+w,m:[0,0,1],stroke:'#999999',lw:.25});
 const ramka=(x,y,w,h,t)=>{frame={x,y,w,h};box(x,y,w,h,'#ffffff','#8c6d66',{foto:true});ce(t,y+h/2+2,4.8,{c:'#777777',foto:true})};
 const zag=(t,y,size)=>{let s=size,a=wrap(t,178,s,true);while(a.length>1&&s>7){s-=.5;a=wrap(t,178,s,true)}for(const l of a){ce(l,y,s,{c:CV});y+=s*1.25}return y};
 const tekst=(xs,y,niz,sizes,x=14,w=182)=>{for(const s of sizes){const shag=s*1.5,rows=xs.map(t=>wrap(t,w,s));const h=rows.reduce((q,r)=>q+r.length*shag,0);if(y+h>niz&&s!==sizes.at(-1))continue;if(y+h>niz+2)throw new Error('Сократите текст страницы «'+page.title+'».');for(const r of rows)for(const l of r){tx(l,x,y,s);y+=shag}return y}};
 if(tip==='oblozhka'){
  box(8,8,194,272,'none',CV);let y=zag(page.title,42,14);if(lines[0])ce(lines[0],y+1,6.4);
  ramka(30,72,150,122,'Нарисуй или наклей фото');
  const pod=['Выполнил(а): '+(lines[1]||'____________________'),...lines.slice(2)];y=215;for(const l of pod.flatMap(t=>wrap(t,170,6.4))){tx(l,30,y,6.4);y+=12}
 }else if(tip==='oglavlenie'){
  let y=zag(page.title,30,11)+12;for(const s of lines){const k=s.lastIndexOf(' – '),t=k<0?s:s.slice(0,k),n=k<0?'':s.slice(k+3);const r=wrap(t,152,6);for(const l of r){tx(l,20,y,6);y+=8}if(n)out.push({t:n,x:186,y:y-8,size:6});cherta(20,y-5,170);y+=6}
 }else if(tip==='vid'&&page.vid){
  const v=page.vid;let y=zag(page.title,21,10);y=Math.max(y,31);for(const l of wrap('Категория редкости: '+v.kategoriya+' ('+KATEGORII[v.kategoriya].toLowerCase()+')',176,4.6,true)){ce(l,y,4.6);y+=6}
  ramka(35,y+1,140,76,'Нарисуй или наклей фото');y+=85;
  const sv=[['Где живёт',v.mesto],['Природная зона',v.zona==='Арктика'?v.zona:v.zona.toLowerCase()],['Размер',v.razmer],[v.gruppa==='Растения'?'Что нужно':'Чем питается',v.pitanie],['Почему редкий',v.ugroza],['Как охраняют',v.ohrana]];if(v.gruppa==='Растения')sv[0][0]='Где растёт';
  const ry=sv.map(([a,b])=>[a,wrap(chisto(b),126,4.6)]),h=ry.reduce((q,r)=>q+r[1].length*6.2+1.4,0)+5;box(14,y,182,h,FON,'#dcbdb4');let q=y+7;for(const [a,r] of ry){tx(a,19,q,4.6,{zhirno:true,c:CV});for(const l of r){tx(l,66,q,4.6);q+=6.2}q+=1.4}
  tekst([lines.join(' ')],y+h+11,276,[5.6,5.3,5,4.7,4.4,4.1]);
 }else if(tip==='istochniki'){
  let y=zag(page.title,30,11)+10;y=tekst(lines.map((s,i)=>(i+1)+'. '+s),y,190,[5.4,5,4.6]);y+=10;tx('Мои книги и сайты:',14,y,5.4,{zhirno:true,c:CV});for(let i=0;i<5;i++)cherta(14,y+13+i*13,182);
 }else{
  let y=zag(page.title,30,11)+10;y=tekst(lines,y,150,[6.4,6,5.6,5.2,4.8]);y+=8;tx('Что я понял(а), когда делал(а) проект:',14,y,5.4,{zhirno:true,c:CV});for(let i=0;i<3;i++)cherta(14,y+13+i*12,182);y+=50;if(y<205)ramka(35,y,140,Math.min(80,272-y),'Нарисуй, как ты бережёшь природу');
 }
 if(num>1)ce(String(num),284,4.6,{c:'#777777'});
 return {list:out,frame};
}

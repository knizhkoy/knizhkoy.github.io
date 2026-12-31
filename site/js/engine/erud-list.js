import {shirina} from './shirina.js';
const t=(s,x,y,size=4.4,o={})=>({t:String(s),x,y,size,sleva:true,...o});
const l=(x1,y1,x2,y2)=>({d:`M${x1} ${y1}L${x2} ${y2}`,m:[0,0,1],stroke:'#888',lw:.2});
const header=(s,sub)=>[{t:s,x:105,y:19,size:6.7},{t:sub,x:105,y:26,size:4.3,c:'#444'}];
export const LETTERS=['А','Б','В','Г'];
const wrap=(s,w,size,bold=false)=>{let out=[''];for(let word of String(s).split(/\s+/)){let a=(out[out.length-1]+' '+word).trim();if(shirina(a,size,bold)*1.08>w&&out[out.length-1])out.push(word);else out[out.length-1]=a;}return out;};
const block=(str,x,y,w,size,o={})=>{const lines=wrap(str,w,size,!!o.zhirno);return {parts:lines.map((s,i)=>t(s,x,y+i*6.3,size,o)),height:lines.length*6.3};};
export function questionPage(qs,title,sub,offset=0,key=false){
 if(!qs.length)throw Error('Нет вопросов.');
 const parts=header(title,sub),blocks=qs.map((q,i)=>{
 const a=block(`${offset+i+1}. ${q.q}`,12,0,182,4.4,{zhirno:true});
 if(key){const b=block(`${LETTERS[q.a]}. ${q.v[q.a]}. ${q.why}`,16,a.height,178,4.3,{c:'#b30062'});return {p:[...a.parts,...b.parts],height:a.height+b.height+3};}
 const cols=[q.v.slice(0,2),q.v.slice(2,4)];let y=a.height+2,ps=[...a.parts];
 for(let row=0;row<2;row++){let b=block(`${LETTERS[row*2]}. ${q.v[row*2]}`,14,y,86,4.3);let c=block(`${LETTERS[row*2+1]}. ${q.v[row*2+1]}`,108,y,86,4.3);ps.push(...b.parts,...c.parts);y+=Math.max(b.height,c.height)+1;}
 return {p:ps,height:y+2};
 });
 const room=240, total=blocks.reduce((s,b)=>s+b.height,0);if(total>room)throw Error('Вопросы не помещаются на листе.');
 const gap=(room-total)/Math.max(1,blocks.length),top=35;let y=top;
 for(const [i,b] of blocks.entries()){parts.push(...b.p.map(p=>({...p,y:p.y+y})));y+=b.height+gap;if(i+1<blocks.length)parts.push(l(12,y-6.5,198,y-6.5));}
 // Строка внизу заполняет свободное пространство и подводит итог.
 parts.push(t(key?'Сверьте ответы и прочитайте объяснения.':'Проверьте, отмечен ли один ответ в каждом вопросе.',12,277,4.2));return parts;
}
export function makeQuestionPages(qs,title,sub,key=false){
 if(!qs.length)throw Error('Нет вопросов.');
 for(let count=Math.ceil(qs.length/6);count<=qs.length;count++){let pages=[],at=0;try{for(let k=0;k<count;k++){let n=Math.ceil((qs.length-at)/(count-k));pages.push(questionPage(qs.slice(at,at+n),title,sub,at,key));at+=n;}return pages;}catch(e){if(count===qs.length)throw e;}}
 throw Error('Вопросы не помещаются.');
}
export function answerBlank(n,title='Бланк ответов',team=''){
 if(![10,20,30].includes(n))throw Error('Выберите число вопросов.');
 const a=header(title,'Запишите букву выбранного ответа.');a.push(t('Имя или команда: '+team,12,36,4.6),l(64+(team.length?12:0),37,198,37));
 let rows=Math.ceil(n/2),step=Math.min(16,220/rows);for(let i=0;i<n;i++){let c=Math.floor(i/rows),r=i%rows,x=14+c*92,y=48+r*step;a.push(t(String(i+1)+'.',x,y,5),l(x+15,y+1,x+80,y+1));}
 a.push(t('Верных ответов: __________',14,276,4.8));return a;
}
export function companyPages(qs,nTeams=2){if(!Number.isInteger(nTeams)||nTeams<2||nTeams>6)throw Error('Выберите от 2 до 6 команд.');
 return [...makeQuestionPages(qs,'Вопросы ведущего','Зачитайте вопрос и четыре варианта.'),...Array.from({length:nTeams},(_,i)=>answerBlank(qs.length,'Бланк для команды',String(i+1))),...makeQuestionPages(qs,'Ответы ведущего','Оставьте ключи у ведущего.',true)];
}
export function classPages(vs){return vs.flatMap((qs,i)=>[...makeQuestionPages(qs,`Вариант ${i+1}`,'Выберите один ответ.'),answerBlank(qs.length,`Бланк варианта ${i+1}`)]).concat(vs.flatMap((qs,i)=>makeQuestionPages(qs,`Ответы варианта ${i+1}`,'Ключи для проверки.',true)));}
export const TRUEFALSE=[
['Квадрат имеет только две равные стороны.',false,'Все четыре стороны квадрата равны.'],
['Слово «читать» является существительным.',false,'Это глагол в неопределённой форме.'],
['Волейбольный мяч направляют в лунку.',false,'В волейболе мяч отбивают через сетку.'],
['Ноль – положительное число.',false,'Ноль не положительный и не отрицательный.'],
['У куба шесть граней.',true,'Каждая грань куба – квадрат.'],
['Треугольник имеет четыре вершины.',false,'У треугольника три вершины.'],
['Час состоит из ста минут.',false,'В одном часе 60 минут.'],
['Грибы относятся к растениям.',false,'Грибы образуют отдельное царство.'],
['Магнит имеет северный и южный полюсы.',true,'Постоянный магнит имеет два полюса.'],
['Уравнение 7 + 5 = 12 верно.',true,'Сумма семи и пяти равна двенадцати.'],
['Скрипка относится к духовым инструментам.',false,'Скрипка – струнный смычковый инструмент.'],
['Прямой угол равен 45 градусам.',false,'Прямой угол равен 90 градусам.'],
['Солнце – планета.',false,'Солнце – звезда.'],
['Тихий океан больше Атлантического.',true,'Тихий океан – крупнейший по площади.'],
['В шахматах доска содержит 64 клетки.',true,'Доска имеет восемь рядов по восемь клеток.'],
['Фортепиано имеет клавиатуру.',true,'Клавиши приводят в действие молоточки.'],
['Шесть десятков – это число 600.',false,'Шесть десятков равны 60.'],
['Воздух расширяется при нагревании при постоянном давлении.',true,'При нагревании газ занимает больший объём.'],
['Алмаз состоит из углерода.',true,'Алмаз – одна из форм углерода.'],
['У бабочки шесть ног.',true,'Бабочка – насекомое.'],
['В русском алфавите 33 буквы.',true,'В алфавите 33 буквы, включая ё.'],
['В году с обычной длиной февраля 365 суток.',true,'В невисокосном году 365 суток.'],
['Меркурий обращается вокруг Солнца ближе Земли.',true,'Меркурий – ближайшая к Солнцу планета.'],
['Кипячёная вода всегда замерзает при 100 градусах.',false,'При обычном атмосферном давлении чистая вода замерзает около нуля градусов.'],
];
export function truthPage(qs,offset,key=false){
 const a=header(key?'Правда или нет: ответы':'Правда или нет','Отметьте один вариант.');
 const step=238/qs.length;qs.forEach(([q,b,e],i)=>{let y=36+i*step;let p=block(`${offset+i+1}. ${q}`,12,y,180,4.4,{zhirno:true});a.push(...p.parts);let opts=key?(b?'Правда. ':'Нет. ')+e:'Правда  __________     Нет  __________';a.push(...block(opts,17,y+p.height+1,176,4.3,key?{c:'#b30062'}:{}).parts);if(i+1<qs.length)a.push(l(12,y+step-3,198,y+step-3));});a.push(t(key?'Проверьте себя по пояснениям.':'Сосчитайте верные ответы после проверки.',12,277,4.2));return a;
}

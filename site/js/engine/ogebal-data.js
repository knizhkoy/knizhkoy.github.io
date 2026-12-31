// Проверено 31.12.2026. Максимумы и задания: спецификации ФИПИ 2027.
// Шкала и профильные минимумы: письмо Рособрнадзора 25.02.2026 № 02-20.
export const SOURCES = {
 date:'31.12.2026',
 scale:'https://doc.fipi.ru/oge/normativno-pravovye-dokumenty/02-20_25.02.2026.pdf',
 specs:'https://fipi.ru/oge/demoversii-specifikacii-kodifikatory',
 changes:'https://doc.fipi.ru/oge/demoversii-specifikacii-kodifikatory/2027/Izmeneniya_KIM_OGE_2027.pdf',
 list:'https://fipi.ru/oge/',
 order:'https://docs.edu.gov.ru/document/c3071fa396430e2554454c07a2179cbe',
 attestat:'https://docs.edu.gov.ru/document/cb801fa9f228b82d91e6e2455511c046/',
 };
const zip = c=>'https://doc.fipi.ru/oge/demoversii-specifikacii-kodifikatory/2027/'+c+'_9_2027.zip';
const arr=(n,over={})=>Array.from({length:n},(_,i)=>[String(i+1),over[i+1]??1]);
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>String(a+i));
const yaz=()=>[...arr(35,{5:5,12:6,35:10}),['Устная 1',2],['Устная 2',6],['Устная 3',7]];
const ru=[...arr(13,{1:6,13:8}),...range(1,4).map(n=>['ГК'+n,3]),['ФК1',1]];
const two=nums=>Object.fromEntries(nums.map(n=>[n,2]));
const make=(name,code,max,limits,profile,tasks,first,firstLabel,extra={})=>({
 name,max,oldMax:extra.oldMax??max,limits,profile,tasks,first,firstLabel,source:zip(code),...extra
});
export const SUBJECTS={
 ru:make('Русский язык','ru',38,[15,26,33],28,ru,['1'],'Часть 1 (изложение)',{oldMax:37,changed:true,condition:'gk',short:range(2,12)}),
 ma:make('Математика','ma',31,[8,15,22],null,arr(25,two([20,21,22,23,24,25])),range(1,19),'Часть 1',{condition:'geo',geo:['15','16','17','18','19','23','24','25'],profiles:[['Естественнонаучный',18,6],['Экономический',18,5],['Физико-математический',19,7]]}),
 ob:make('Обществознание','ob',32,[14,24,32],29,arr(20,{...two([1,7,8,14,17,18,19]),12:4,20:3}),['2','3','4','5','6','9','10','11','13','14','15','16'],'Задания с кратким ответом',{oldMax:37,changed:true}),
 bi:make('Биология','bi',47,[13,26,38],33,arr(26,{...two([4,5,7,9,10,11,16,17,18,19,21,22,23]),13:3,24:3,25:3,26:3}),range(1,21),'Часть 1'),
 gg:make('География','gg',31,[12,19,26],23,arr(30,{12:2}),[...range(1,11),...range(13,28)],'Задания с кратким ответом'),
 inf:make('Информатика','inf',21,[5,11,17],15,arr(16,{13:2,14:3,15:2,16:2}),range(1,10),'Часть 1'),
 fi:make('Физика','fi',39,[10,20,30],26,arr(22,{...two([1,2,4,12,13,14,16,18,19]),17:3,20:3,21:3,22:3}),range(1,16),'Задания с кратким ответом'),
 hi:make('Химия','hi',38,[10,21,31],27,arr(23,{...two([4,9,10,12,17]),20:3,21:3,22:3,23:5}),range(1,19),'Часть 1'),
 is:make('История','is',35,[11,21,30],26,arr(23,{...two([1,4,7,13,18,19,20,22]),21:3,23:3}),range(1,17),'Часть 1',{oldMax:37,changed:true}),
 li:make('Литература','li',40,[16,25,33],27,arr(5,{1:5,2:5,3:5,4:8,5:17}),range(1,4),'Часть 1'),
 en:make('Английский язык','aya',68,[29,46,58],55,yaz(),range(1,35),'Письменная часть'),
 de:make('Немецкий язык','nya',68,[29,46,58],55,yaz(),range(1,35),'Письменная часть'),
 fr:make('Французский язык','fya',68,[29,46,58],55,yaz(),range(1,35),'Письменная часть'),
 es:make('Испанский язык','iya',68,[29,46,58],55,yaz(),range(1,35),'Письменная часть'),
 zh:{name:'Китайский язык',unavailable:true,source:SOURCES.list}
};

/**
 * Перевод величин: ES-модуль Safari 15 / Node 20, без зависимостей.
 * perevesti(znachenie, iz, v): значение строкой (целое, 1,25, 1.25,
 * 0,(3), 1.2(34), 5/7, 2 1/3), BigInt или безопасное целое number.
 * sostavnoe("3 м 5 см = ? см") или sostavnoe("7250 г = ? кг ? г").
 * Можно писать один и несколько знаков ?, единицы справа идут по убыванию.
 * Слева у составного числа единицы тоже по убыванию, без повторов.
 * Результат {shagi,otvet}; шаг {chto,stroki,poyasnenie},
 * stroki — массив строк (массивов сегментов), otvet — массив сегментов.
 * Сегмент — текст или {c,z}/{w,c,z}, поля — неотрицательные строки.
 * Дроби не округляются: конечные десятичные выводятся с запятой, прочие
 * дробью (периодические входные десятичные точно преобразуются в дробь).
 * EDINICY — словарь по каноническому символу: {gruppa,nazvanie,
 * sklonenie:[один,два,пять] (для суток: одни, двое, пять),\n * koefficient:{c,z}|null}, коэффициент в базовой
 * единице (метр, килограмм, секунда, м², м³, м/с); null — календарная.
 * Ввод мм²/мм2/мм^2, м³/м3/м^3, русские названия, л/мл, м/с и т.д.
 * Месяцы/годы/века нельзя переводить в секунды без конкретного календаря.
 * Всё вычисляется BigInt, ограничения: 1000 цифр, 20 компонентов.
 */
const abs=n=>n<0n?-n:n;
function gcd(a,b){a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b];}return a;}
function err(s){throw new Error(s);}
function rat(n,d=1n){if(!d)err("Знаменатель не может равняться нулю.");if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return {n:n/g,d:d/g};}
const mul=(a,b)=>rat(a.n*b.n,a.d*b.d);
const div=(a,b)=>rat(a.n*b.d,a.d*b.n);
const add=(a,b)=>rat(a.n*b.d+b.n*a.d,a.d*b.d);
const sub=(a,b)=>rat(a.n*b.d-b.n*a.d,a.d*b.d);
const cmp=(a,b)=>a.n*b.d-b.n*a.d;
const pow10=k=>10n**BigInt(k);
const LIMIT=1000;
function number(s){
  if(typeof s==="bigint")return rat(s);
  if(typeof s==="number"){if(!Number.isSafeInteger(s))err("Введи дробное или большое число строкой, чтобы сохранить точность.");return rat(BigInt(s));}
  if(typeof s!=="string"||s.length>LIMIT+20)err("Введи число длиной до 1000 символов.");
  s=s.trim().replace(/[−–]/g,"-").replace(/,/g,".");
  if(!s)err("Введи число.");
  let m=s.match(/^([+-]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if(m){let w=BigInt(m[2]),c=BigInt(m[3]),d=BigInt(m[4]);if(!d||c>=d)err("В смешанном числе дробная часть должна быть правильной.");return rat((w*d+c)*(m[1]==="-"?-1n:1n),d);}
  m=s.match(/^([+-]?\d+)\s*\/\s*(\d+)$/);if(m)return rat(BigInt(m[1]),BigInt(m[2]));
  m=s.match(/^([+-]?)(\d+)(?:\.(\d*)(?:\((\d+)\))?)?$/);
  if(!m || (s.includes(".")&&!m[3]&&!m[4]))err("Не получилось прочитать число. Пример: 3,5; 2 1/3; 0,(3).");
  let sign=m[1]==="-"?-1n:1n, w=BigInt(m[2]), a=m[3]||"", b=m[4]||"",d=pow10(a.length),n=w*d+BigInt(a||"0");
  if(b){const k=pow10(b.length)-1n;n=n*k+BigInt(b);d*=k;}
  return rat(n*sign,d);
}
const S=n=>n.toString();
function show(q){
  const n=q.n, d=q.d, a=abs(n), prefix=n<0n?["−"]:[];
  if(d===1n)return [...prefix,S(a)];
  let t=d;while(t%2n===0n)t/=2n;while(t%5n===0n)t/=5n;
  if(t===1n){let w=a/d,r=a%d,s="";while(r){r*=10n;s+=S(r/d);r%=d;}return [...prefix,S(w)+","+s];}
  let w=a/d,c=a%d;return [...prefix,w?{w:S(w),c:S(c),z:S(d)}:{c:S(c),z:S(d)}];
}
const withUnit=(q,s)=>[...show(q)," "+s];
const step=(chto,stroki,poyasnenie)=>({chto,stroki,poyasnenie});
const rows=[
["мм","длина","миллиметр","миллиметра","миллиметров",1n,1000n],
["см","длина","сантиметр","сантиметра","сантиметров",1n,100n],
["дм","длина","дециметр","дециметра","дециметров",1n,10n],
["м","длина","метр","метра","метров",1n,1n],
["км","длина","километр","километра","километров",1000n,1n],
["мг","масса","миллиграмм","миллиграмма","миллиграммов",1n,1000000n],
["г","масса","грамм","грамма","граммов",1n,1000n],
["кг","масса","килограмм","килограмма","килограммов",1n,1n],
["ц","масса","центнер","центнера","центнеров",100n,1n],
["т","масса","тонна","тонны","тонн",1000n,1n],
["мс","время","миллисекунда","миллисекунды","миллисекунд",1n,1000n],
["с","время","секунда","секунды","секунд",1n,1n],
["мин","время","минута","минуты","минут",60n,1n],
["ч","время","час","часа","часов",3600n,1n],
["сут","время","сутки","суток","суток",86400n,1n],
["нед","время","неделя","недели","недель",604800n,1n],
["мес","календарь","месяц","месяца","месяцев",1n,1n],
["год","календарь","год","года","лет",12n,1n],
["десятилетие","календарь","десятилетие","десятилетия","десятилетий",120n,1n],
["век","календарь","век","века","веков",1200n,1n],
["мм²","площадь","квадратный миллиметр","квадратных миллиметра","квадратных миллиметров",1n,1000000n],
["см²","площадь","квадратный сантиметр","квадратных сантиметра","квадратных сантиметров",1n,10000n],
["дм²","площадь","квадратный дециметр","квадратных дециметра","квадратных дециметров",1n,100n],
["м²","площадь","квадратный метр","квадратных метра","квадратных метров",1n,1n],
["а","площадь","ар","ара","аров",100n,1n],
["га","площадь","гектар","гектара","гектаров",10000n,1n],
["км²","площадь","квадратный километр","квадратных километра","квадратных километров",1000000n,1n],
["мм³","объём","кубический миллиметр","кубических миллиметра","кубических миллиметров",1n,1000000000n],
["см³","объём","кубический сантиметр","кубических сантиметра","кубических сантиметров",1n,1000000n],
["дм³","объём","кубический дециметр","кубических дециметра","кубических дециметров",1n,1000n],
["м³","объём","кубический метр","кубических метра","кубических метров",1n,1n],
["км³","объём","кубический километр","кубических километра","кубических километров",1000000000n,1n],
["мл","объём","миллилитр","миллилитра","миллилитров",1n,1000000n],
["л","объём","литр","литра","литров",1n,1000n],
["м/с","скорость","метр в секунду","метра в секунду","метров в секунду",1n,1n],
["м/мин","скорость","метр в минуту","метра в минуту","метров в минуту",1n,60n],
["м/ч","скорость","метр в час","метра в час","метров в час",1n,3600n],
["км/ч","скорость","километр в час","километра в час","километров в час",5n,18n],
["км/мин","скорость","километр в минуту","километра в минуту","километров в минуту",50n,3n],
["км/с","скорость","километр в секунду","километра в секунду","километров в секунду",1000n,1n]
];
const defs=new Map(),aliases=new Map();
const publicUnits={};
for(const [symbol,gruppa,a,b,c,n,d] of rows){
  defs.set(symbol,{symbol,group:gruppa,factor:rat(n,d)});
  const sklonenie=Object.freeze([a,b,c]);
  const koefficient=gruppa==="календарь"?null:Object.freeze({c:S(n),z:S(d)});
  publicUnits[symbol]=Object.freeze({gruppa,nazvanie:a,sklonenie,koefficient});
  for(const x of [symbol,a,b,c])aliases.set(x,symbol);
}
function alias(x,to){aliases.set(x,to);}
for(const x of ["сутки","суток","сутках","сут.","день","дня","дней"])alias(x,"сут");
for(const x of ["неделя","недели","недель","нед.","нед"])alias(x,"нед");
for(const x of ["сотка","сотки","соток"])alias(x,"а");
for(const x of ["лет","г."])alias(x,"год");
const extra=[["сек","с"],["сек.","с"],["мин.","мин"],["час.","ч"],["ч.","ч"],["мес.","мес"],["кв. м","м²"],["кв. см","см²"],["кв. км","км²"],["куб. м","м³"],["куб. см","см³"],["куб. дм","дм³"]];
for(const [x,to] of extra)alias(x,to);
export const EDINICY=Object.freeze(publicUnits);
function unit(s){
  if(typeof s!=="string")err("Выбери единицу измерения.");
  s=s.trim().toLowerCase().replace(/\s+/g," ").replace(/\s*\/\s*/g,"/").replace(/\^?2/g,"²").replace(/\^?3/g,"³");
  const key=aliases.get(s);
  if(!key)err("Неизвестная единица: "+s+". Выбери единицу из списка.");
  return defs.get(key);
}
function compatible(a,b){
 if(a.group===b.group)return;
 if([a.group,b.group].includes("календарь")&&[a.group,b.group].includes("время"))err("В месяце, а иногда и в году, разное число суток. Без конкретных календарных дат точно перевести нельзя.");
 err("Нельзя перевести "+a.group+" в "+b.group+": это разные величины.");
}
function checkPositive(q,u){if(q.n<0n)err("Значение величины не может быть отрицательным.");}
function convert(q,a,b){compatible(a,b);return div(mul(q,a.factor),b.factor);}
export function perevesti(znachenie,iz,v){
 const a=unit(iz),b=unit(v),q=number(znachenie);compatible(a,b);checkPositive(q,a);
 const f=div(a.factor,b.factor),res=convert(q,a,b);
 const relation=cmp(f,rat(1n));
 const shagi=[step("Сравни единицы",[[...withUnit(rat(1n),a.symbol)," = ",...withUnit(f,b.symbol)]],a.group==="календарь"?"Используем только точное соотношение календарных единиц.":"Найди, сколько нужных единиц содержится в исходной.")];
 if(relation>0n)shagi.push(step("Умножь",[[...show(q)," · ",...show(f)," = ",...withUnit(res,b.symbol)]],"Умножь на коэффициент перевода. Если исходное число равно нулю, результат тоже ноль."));
 else if(relation<0n){const g=div(b.factor,a.factor);shagi.push(step("Раздели",[[...show(q)," : ",...show(g)," = ",...withUnit(res,b.symbol)]],"Раздели на коэффициент перевода. Если исходное число равно нулю, результат тоже ноль."));}
 else shagi.push(step("Оставь число",[[...withUnit(q,a.symbol)," = ",...withUnit(res,b.symbol)]],"Единицы имеют одинаковый размер."));
 return {shagi,otvet:withUnit(res,b.symbol)};
}
// Scans an anchored number then a unit up to next number/question/sign; canonical
// superscript unit symbols get normalized before scanning to avoid splitting м2.
const numPattern=/^[+-]?(?:\d+\s+\d+\s*\/\s*\d+|\d+\s*\/\s*\d+|\d+(?:[.,]\d*(?:\(\d+\))?)?)/;
function squish(s){return s.replace(/[−–]/g,"-").replace(/([а-яё])\^?([23])(?=\s|$|[?=])/gi,(_,a,b)=>a+(b==="2"?"²":"³"));}
function parseList(str,target){
 let s=squish(str.trim()), out=[];
 while(s){
  if(out.length>=20)err("Введи не больше 20 частей.");
  let m=target?s.match(/^\?\s*/):s.match(numPattern);
  if(!m)err(target?"Перед каждой единицей справа поставь ?: ? кг ? г.":"Запиши число перед каждой единицей, например 3 м 5 см.");
  const q=target?null:number(m[0]);
  s=s.slice(m[0].length).trimStart();
  const u=s.match(/^[а-яё²³.]+(?:\s+[а-яё²³.]+)*(?:\s*\/\s*[а-яё²³.]+(?:\s+[а-яё²³.]+)*)?/i);
  if(!u)err("После числа или вопроса укажи единицу измерения.");
  const def=unit(u[0]);
  if(q)checkPositive(q,def);
  out.push({q,u:def});
  s=s.slice(u[0].length).trimStart();
 }
 if(!out.length)err("Укажи хотя бы одну единицу.");
 return out;
}
function verifyOrder(xs){
 const first=xs[0].u;for(let i=1;i<xs.length;i++){const prev=xs[i-1].u, curr=xs[i].u;compatible(first,curr);if(cmp(prev.factor,curr.factor)<=0n)err("Запиши разные единицы по убыванию: сначала крупные, потом мелкие.");}
}
export function sostavnoe(stroka){
 if(typeof stroka!=="string"||stroka.length>LIMIT+20)err("Введи пример длиной до 1000 символов.");
 const halves=stroka.split("=");if(halves.length!==2)err("Запиши пример со знаком =, например 3 м 5 см = ? см.");
 const src=parseList(halves[0],false),dst=parseList(halves[1],true);
 verifyOrder(src);verifyOrder(dst);compatible(src[0].u,dst[0].u);
 if(src.length===1&&dst.length===1)return perevesti(src[0].q.n===0n?"0":S(src[0].q.n)+"/"+S(src[0].q.d),src[0].u.symbol,dst[0].u.symbol);
 const base=dst[dst.length-1].u;
 const converted=src.map(({q,u})=>convert(q,u,base));
 let full=converted.reduce(add,rat(0n));let shagi=[];
 const lines=src.map(({q,u},i)=>[...withUnit(q,u.symbol)," = ",...withUnit(converted[i],base.symbol)]);
 let sum=[];
 converted.forEach((q,i)=>{if(i)sum.push(" + ");sum.push(...show(q));});sum.push(" = ",...withUnit(full,base.symbol));lines.push(sum);
 shagi.push(step("Переведи в одну единицу",lines,"Сложи все части, выраженные в одной и той же единице."));
 if(dst.length===1)return {shagi,otvet:withUnit(full,base.symbol)};
 let rest=full,answer=[];
 for(let i=0;i<dst.length;i++){
  const u=dst[i].u, count=convert(rest,base,u),last=i===dst.length-1;
  const piece=last?count:rat(count.n/count.d);
  if(i)answer.push(" ");answer.push(...withUnit(piece,u.symbol));
  if(!last){
   const used=convert(piece,u,base),after=sub(rest,used);
   shagi.push(step("Выдели "+u.symbol,[[...withUnit(rest,base.symbol)," = ",...withUnit(piece,u.symbol)," + ",...withUnit(after,base.symbol)]],"Найди, сколько целых крупных единиц помещается в остатке."));rest=after;
  }else shagi.push(step("Запиши остаток",[[...withUnit(rest,base.symbol)]],"Это оставшееся число мелких единиц."));
 }
 return {shagi,otvet:answer};
}


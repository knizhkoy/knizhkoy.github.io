/**
 * kvadraty.js – квадрат, куб, целая неотрицательная степень и квадратный
 * корень. Чистый ES-модуль, Safari 15 / Node 20, без внешних зависимостей.
 *
 * kvadrat(a), kub(a), stepen(a,n), koren(a,znakov=3).
 * a – целое число: десятичная строка, bigint либо безопасное целое number.
 * Допустимы - и −, необязательный +. До 1000 цифр на входе.
 * n – целое 0..1000; 0^0 не определено в школьном калькуляторе.
 * Результат степени до 5000 цифр (без знака); большие отклоняются.
 * Корень неотрицательного целого: точное упрощение гарантировано до
 * 1 000 000 000 000; совершенный квадрат распознаётся точно при любом
 * допустимом размере. У большего неквадратного числа извлекаем доступные
 * множители за ограниченное число операций. Если полная простота
 * подкоренного остатка не доказана, uproshchyon:false и пояснение.
 * Математическое равенство остаётся точным; приближение вычисляется отдельно.
 * znakov – 0..100 знаков после запятой, округление к ближайшему с обычным
 * школьным правилом 5–9 вверх. Все вычисления выполняются в BigInt.
 *
 * Результат: {otvet,tochno,priblizhenno,vid,tochnyy,shagi,zapis}.
 * Для корня также {mnozhitel,podKornem,celayaChast,uproshchyon,
 * preduprezhdenie,znakov,otbroshennayaCifra}. tochnyy true для целого
 * квадратного корня; символическое выражение tochno всегда точное.
 * priblizhenno – строка с запятой и ровно znakov дробных цифр для корня,
 * null для остальных операций. Все большие числа в JSON – строки.
 * shagi [{chto,stroki:[string],poyasnenie}], zapis – строки решения.
 * KVADRATY (1..100), KUBY (1..30) – [{n,otvet}]; TABLE – обе таблицы.
 */
const MAX_INPUT=1000,MAX_EXP=1000,MAX_RESULT=5000,MAX_PRECISION=100;
const ROOT_GUARANTEE=1000000000000n,PARTIAL_D=100000n;
const abs=n=>n<0n?-n:n;
const str=n=>n.toString().replace('-','−');
const fail=t=>{throw Error(t);};
function integer(value,label='число'){
  let n;
  if(typeof value==='bigint')n=value;
  else if(typeof value==='number'&&Number.isSafeInteger(value))n=BigInt(value);
  else if(typeof value==='string'){
    const s=value.trim();
    if(!/^[+\-−]?\d+$/.test(s))fail('Введите целое значение для поля «'+label+'» без запятых, точек и дробей.');
    if(s.replace(/^[+\-−]/,'').length>MAX_INPUT)fail('Не более 1000 цифр в числе.');
    n=BigInt(s.replace('−','-'));
  }else fail('Введите целое значение для поля «'+label+'». Большие числа передавайте строкой.');
  if(abs(n).toString().length>MAX_INPUT)fail('Не более 1000 цифр в числе.');
  return n;
}
function bounded(value,max,label){
 const n=integer(value,label);
 if(n<0n||n>BigInt(max))fail('Укажите целое значение для поля «'+label+'» от 0 до '+max+'.');
 return Number(n);
}
const SUPER='⁰¹²³⁴⁵⁶⁷⁸⁹';
const exp=n=>String(n).split('').map(c=>SUPER[Number(c)]).join('');
const btext=n=>n<0n?'('+str(n)+')':str(n);
const step=(chto,stroki,poyasnenie)=>({chto,stroki,poyasnenie});
function result(vid,n,shagi,zapis){
 const r=str(n);return {vid,otvet:r,tochno:r,priblizhenno:null,tochnyy:true,shagi,zapis};
}
function calcPower(value,nValue,vid){
 const a=integer(value),n=bounded(nValue,MAX_EXP,'показатель степени');
 if(a===0n&&n===0)fail('Выражение 0⁰ не определено. Выберите ненулевое основание или положительный показатель.');
 const digits=abs(a).toString().length;
 // A rigorous lower bound; if close to the boundary the exact computation
 // can exceed 5000 by at most the exponent, which is bounded separately.
 if(n>0&&(digits-1)*n+1>MAX_RESULT)fail('Результат степени превышает 5000 цифр. Уменьшите основание или показатель.');
 const q=a**BigInt(n);
 if(abs(q).toString().length>MAX_RESULT)fail('Результат степени превышает 5000 цифр. Уменьшите основание или показатель.');
 const b=btext(a),expression=b+exp(n),end=expression+' = '+str(q),shagi=[],zapis=[];
 if(n===0){
  shagi.push(step('Степень с нулевым показателем',[end],'Любое ненулевое число в нулевой степени равно единице.'));
 }else if(n===1){
  shagi.push(step('Первая степень',[end],'Число в первой степени равно самому себе.'));
 }else{
  const name=vid==='kvadrat'?'квадрат':vid==='kub'?'куб':'степень';
  const product=n<=8?Array(n).fill(b).join(' · '):b+' · '+b+' · … · '+b+' ('+n+' множителей)';
  shagi.push(step('Запишите '+name+' как произведение',[expression+' = '+product],'Основание повторяется в произведении '+n+' раз. Не умножайте основание на показатель степени.'));
  if(n<=12&&digits*n<=600){
   let r=a;const rows=[];
   for(let i=2;i<=n;i++){const previous=r;r*=a;rows.push(btext(previous)+' · '+b+' = '+str(r));}
   shagi.push(step('Вычислите произведение',rows,(a<0n?(n%2===0?'Чётное число отрицательных множителей даёт положительный результат.':'Нечётное число отрицательных множителей даёт отрицательный результат.'):'Умножайте последовательно, не меняя разряды числа.')));
  }else shagi.push(step('Вычислите произведение',[end],a<0n?(n%2===0?'Показатель чётный, поэтому результат положительный.':'Показатель нечётный, поэтому результат отрицательный.'):'Повторное умножение даёт точный целочисленный результат.'));
  if(n<=8)zapis.push(expression+' = '+product+' = '+str(q));
 }
 zapis.push(end);
 return result(vid,q,shagi,zapis);
}
export function kvadrat(a){return calcPower(a,2,'kvadrat');}
export function kub(a){return calcPower(a,3,'kub');}
export function stepen(a,n){return calcPower(a,n,'stepen');}
// Exact floor square root. Newton iteration starts at a power of two no
// smaller than sqrt(n); it decreases monotonically until the floor.
function isqrt(n){
 if(n<2n)return n;
 let x=1n<<BigInt(Math.ceil(n.toString(2).length/2));
 for(;;){const y=(x+n/x)>>1n;if(y>=x)return x;x=y;}
}
function fmtScaled(n,k){
 const s=n.toString().padStart(k+1,'0');
 return k?s.slice(0,-k)+','+s.slice(-k):s;
}
function extract(n){
 let rest=n,out=1n,inside=1n;
 function take(p){
  let e=0;
  while(rest%p===0n){rest/=p;e++;}
  if(e){out*=p**BigInt(Math.floor(e/2));if(e%2)inside*=p;}
  return e;
 }
 function squareRest(){
  const t=isqrt(rest);
  if(t*t===rest){out*=t;rest=1n;return true;}return false;
 }
 take(2n);take(3n);if(squareRest())return {out,inside,full:true};
 let d=5n,k=2n;
 // For school-sized roots the complete trial division ends at sqrt(rest).
 // For larger numbers only small factors are tried. A residual square is
 // still extracted exactly, without claiming a partial result is final.
 while(d*d<=rest&&(rest<=ROOT_GUARANTEE||d<=PARTIAL_D)){
  if(take(d)&&squareRest())return {out,inside,full:true};
  d+=k;k=6n-k;
 }
 if(squareRest())return {out,inside,full:true};
 const full=d*d>rest;
 return {out,inside:inside*rest,full};
}
export function koren(value,znakovValue=3){
 const n=integer(value);if(n<0n)fail('Квадратный корень из отрицательного числа не является действительным числом.');
 const znakov=bounded(znakovValue,MAX_PRECISION,'количество знаков после запятой');
 const floor=isqrt(n),perfect=floor*floor===n;
 const {out,inside,full}=perfect?{out:floor,inside:1n,full:true}:extract(n);
 if(out*out*inside!==n)fail('Не удалось подтвердить равенство при вынесении множителя.');
 const exact=inside===1n?str(out):(out===1n?'':str(out))+'√'+str(inside);
 const extra=isqrt(n*10n**BigInt(2*(znakov+1))),digit=Number(extra%10n),scaled=extra/10n;
 const rounded=scaled+(digit>=5?1n:0n),priblizhenno=fmtScaled(rounded,znakov);
 const warning=full?'':'Для такого большого числа извлечены только подтверждённые квадратные множители. Полное упрощение подкоренного остатка не удалось доказать в пределах вычислительного ограничения. Запись точная, но может упрощаться дальше.';
 const shagi=[],zapis=[];
 if(perfect){
  shagi.push(step('Проверьте точный квадрат',[str(floor)+'² = '+str(n),'√'+str(n)+' = '+str(floor)],'Квадратный корень – неотрицательное число, квадрат которого равен подкоренному числу.'));
  zapis.push('√'+str(n)+' = '+exact);
 }else{
  shagi.push(step('Найдите соседние квадраты',[str(floor)+'² = '+str(floor*floor),str(floor+1n)+'² = '+str((floor+1n)*(floor+1n)),str(floor)+' < √'+str(n)+' < '+str(floor+1n)],'Подкоренное число находится строго между двумя соседними полными квадратами.'));
  if(out>1n){
   const square=out*out,equality='√'+str(n)+' = √('+str(square)+' · '+str(inside)+') = '+exact;
   shagi.push(step('Вынесите квадратный множитель',[str(n)+' = '+str(square)+' · '+str(inside),equality],'Корень произведения неотрицательных чисел равен произведению корней. Корень из '+str(square)+' равен '+str(out)+'.'+(warning?' '+warning:'')));
   zapis.push(equality);
  }else{
   shagi.push(step(full?'Корень уже упрощён':'Подтверждённое упрощение',['√'+str(n)],full?'Подкоренное число не содержит квадратного множителя больше единицы.':warning));
   zapis.push('√'+str(n));
  }
 }
 const original='√'+str(n);
 shagi.push(step('Округлите до '+znakov+' знаков после запятой',[fmtScaled(extra,znakov+1),'Первая отброшенная цифра: '+digit,original+(perfect?' = ':' ≈ ')+priblizhenno],
  (digit>=5?'Первая отброшенная цифра от 5 до 9: увеличьте последний оставленный разряд на единицу.':'Первая отброшенная цифра от 0 до 4: последний оставленный разряд не меняется.')+' Расчёт выполнен целочисленно, без округления промежуточных чисел.'));
 if(!perfect)zapis.push(original+' ≈ '+priblizhenno);
 return {vid:'koren',otvet:exact,tochno:exact,priblizhenno,tochnyy:perfect,shagi,zapis,mnozhitel:str(out),podKornem:str(inside),celayaChast:str(floor),uproshchyon:full,preduprezhdenie:warning,znakov,otbroshennayaCifra:digit};
}
export const KVADRATY=Object.freeze(Array.from({length:100},(_,i)=>Object.freeze({n:i+1,otvet:String(BigInt(i+1)**2n)})));
export const KUBY=Object.freeze(Array.from({length:30},(_,i)=>Object.freeze({n:i+1,otvet:String(BigInt(i+1)**3n)})));
export const TABLE=Object.freeze({kvadraty:KVADRATY,kuby:KUBY});


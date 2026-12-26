/**
 * Проценты и пропорции. Самостоятельный ES-модуль для Safari 15 и Node 20+.
 * Экспорты возвращают {shagi, otvet}. Каждый шаг содержит chto,
 * stroki: массив строк-массивов, poyasnenie: текст. otvet — плоский массив.
 * Фрагмент — текст либо {c,z} / {w,c,z}. Все поля дробного фрагмента —
 * неотрицательные десятичные строки; знаменатель положителен.
 * Знак отрицательного числа — самостоятельная строка "−".
 * Конечную десятичную дробь выводим с запятой; бесконечную не округляем,
 * вместо неё выводим точную обыкновенную (при необходимости смешанную).
 * В ответах на skolkoProcentov и izmenenie число сопровождается отдельным фрагментом "%".
 *
 * Аргументы принимаются как BigInt, безопасное число Number либо строка:
 * "12", "-12,5", "12.5", "3/4", "2 1/3". Для p допустимо "15 %".
 * Дробь в смешанном числе должна быть правильной. Для Number используется
 * его десятичное представление; большие целые передавай строкой/BigInt.
 * В процентных задачах величины и p неотрицательны. p может быть >100
 * при нахождении процента, числа по проценту и повышении. Для уменьшения
 * p <= 100, чтобы результат оставался неотрицательной величиной.
 * chisloPo(0,b) не даёт единственного числа и вызывает понятную ошибку.
 * skolkoProcentov(b,0), izmenenie(0,stalo) не определены.
 * izmenenie — знаковое изменение относительно исходной величины:
 * положительное означает рост, отрицательное — снижение.
 *
 * proporciya(a,b,c) решает a:b=c:x при b != 0 и x != 0.
 * Здесь допускаются и отрицательные аргументы. Если решений нет или
 * решений бесконечно много, otvet содержит соответствующий текст.
 * Нулевой известный знаменатель b — недопустимый ввод.
 * Способ 2 в шагах — отдельное альтернативное решение, а не продолжение
 * способа 1. Никаких зависимостей, DOM, eval и регулярных lookbehind.
 */
const MAX_INPUT = 2000;
const HUNDRED = 100n;
const abs = n => n < 0n ? -n : n;
const str = n => n.toString();
const fail = msg => { throw new Error(msg); };

function gcd(a,b) {
  a=abs(a);b=abs(b);
  while(b!==0n){const r=a%b;a=b;b=r;}
  return a;
}
function rat(n,d=1n) {
  if(d===0n)fail("На ноль делить нельзя.");
  if(d<0n){n=-n;d=-d;}
  const g=gcd(n,d);
  return {n:n/g,d:d/g};
}
const plus=(a,b)=>rat(a.n*b.d+b.n*a.d,a.d*b.d);
const minus=(a,b)=>rat(a.n*b.d-b.n*a.d,a.d*b.d);
const times=(a,b)=>rat(a.n*b.n,a.d*b.d);
const divide=(a,b)=>{if(b.n===0n)fail("На ноль делить нельзя.");return rat(a.n*b.d,a.d*b.n);};
const cmp=(a,b)=>a.n*b.d < b.n*a.d ? -1 : a.n*b.d > b.n*a.d ? 1 : 0;
const zero=rat(0n), hundred=rat(HUNDRED);
function textInput(v,name,percent) {
  if(typeof v==="bigint")return str(v);
  if(typeof v==="number"){
    if(!Number.isFinite(v)||Number.isInteger(v)&&!Number.isSafeInteger(v))
      fail(name+": введи число строкой, чтобы сохранить точность.");
    v=String(v);
    // Number may stringify in exponent notation; expand its shortest decimal.
    const e=v.match(/^([+-]?)(\d+)(?:\.(\d+))?[eE]([+-]?\d+)$/);
    if(e){
      const sign=e[1], head=e[2], tail=e[3]||"", shift=Number(e[4]);
      const digits=head+tail,pos=head.length+shift;
      v=sign+(pos<=0?"0."+"0".repeat(-pos)+digits:pos>=digits.length?digits+"0".repeat(pos-digits.length):digits.slice(0,pos)+"."+digits.slice(pos));
    }
  }
  if(typeof v!=="string"||v.length>MAX_INPUT)fail(name+": введи число (до "+MAX_INPUT+" символов).");
  v=v.trim().replace(/−/g,"-");
  if(percent && v.endsWith("%")) v=v.slice(0,-1).trim();
  if(!v)fail(name+": введи число.");
  return v;
}
function parse(input,name,percent=false) {
  const s=textInput(input,name,percent);
  let m=s.match(/^([+-]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if(m) {
    const d=BigInt(m[4]),num=BigInt(m[3]);
    if(!d)fail(name+": знаменатель дроби не может быть нулём.");
    if(num>=d)fail(name+": дробная часть смешанного числа должна быть меньше единицы.");
    return rat((m[1]==="-"?-1n:1n)*(BigInt(m[2])*d+num),d);
  }
  m=s.match(/^([+-]?)(\d+)\s*\/\s*([+-]?\d+)$/);
  if(m) {
    const d=BigInt(m[3]);
    if(!d)fail(name+": знаменатель дроби не может быть нулём.");
    return rat((m[1]==="-"?-1n:1n)*BigInt(m[2]),d);
  }
  m=s.match(/^([+-]?)(\d+)(?:[.,](\d+))?$/);
  if(!m) m=s.match(/^([+-]?)()[.,](\d+)$/);
  if(m) {
    const tail=m[3]||"",whole=m[2]||"0";
    return rat((m[1]==="-"?-1n:1n)*BigInt(whole+tail),10n**BigInt(tail.length));
  }
  fail(name+": неверная запись. Введи, например, 12,5 или 3/4.");
}
function nonnegative(v,name,percent=false) {
  const a=parse(v,name,percent);
  if(a.n<0n)fail(name+": введи неотрицательное число.");
  return a;
}
const parts=(...xs)=>xs.flat(1);
const sign=(n)=>n<0n?["−"]:[];
function raw(n,d,force=true) {
  if(d===0n) fail("На ноль делить нельзя.");
  if(d<0n){n=-n;d=-d;}
  if(!force&&d===1n) return parts(sign(n),str(abs(n)));
  return parts(sign(n),[{c:str(abs(n)),z:str(d)}]);
}
const fraction=(a,force=false)=>raw(a.n,a.d,force);
function finite(a) {
  let d=a.d,two=0,five=0;
  while(d%2n===0n){d/=2n;two++;}
  while(d%5n===0n){d/=5n;five++;}
  if(d!==1n)return null;
  const scale=Math.max(two,five);
  if(!scale)return str(abs(a.n));
  const n=abs(a.n)*10n**BigInt(scale)/a.d;
  const padded=str(n).padStart(scale+1,"0");
  return padded.slice(0,-scale)+","+padded.slice(-scale);
}
function show(a) {
  const s=finite(a);
  if(s!==null)return parts(sign(a.n),s);
  const n=abs(a.n),w=n/a.d,c=n%a.d;
  return parts(sign(a.n),w?[{w:str(w),c:str(c),z:str(a.d)}]:[{c:str(c),z:str(a.d)}]);
}
function operand(a,asFraction=false) {
  const p=asFraction?fraction(a,true):show(a);
  return a.n<0n?parts("(",p,")"):p;
}
const pct=a=>parts(show(a)," ","%");
function step(shagi,chto,stroki,poyasnenie) {
  shagi.push({chto,stroki,poyasnenie});
}
function finish(shagi,a,isPercent=false,explanation="Записываем точный ответ.") {
  const otvet=isPercent?pct(a):show(a);
  step(shagi,"Ответ",[otvet.slice()],explanation);
  return {shagi,otvet};
}
function special(shagi,answer,explanation) {
  const otvet=[answer];step(shagi,"Ответ",[otvet.slice()],explanation);return {shagi,otvet};
}
function pFraction(p) {return rat(p.n,p.d*HUNDRED);}
function percentFractionStep(shagi,p,way="Способ 1. Через дробь") {
  const t=pFraction(p);
  step(shagi,way,[
    parts(pct(p)," = ",show(p)," : 100 = ",raw(p.n,p.d*HUNDRED)," = ",fraction(t,true))
  ],"Процент – одна сотая. Делим число процентов на 100 и сокращаем полученную дробь.");
  return t;
}
function propTitle(shagi,row,text) {
  step(shagi,"Способ 2. Через пропорцию (альтернатива)",[row],text+" Это самостоятельный второй способ, а не следующий шаг первого.");
}
export function procentOt(p,a) {
  p=nonnegative(p,"Процент",true);a=nonnegative(a,"Число");
  const shagi=[],t=percentFractionStep(shagi,p),result=times(a,t);
  step(shagi,"Находим часть числа",[
    parts(show(a)," · ",fraction(t,true)," = ",raw(a.n*t.n,a.d*t.d)," = ",show(result))
  ],"Умножаем всё число на дробь, соответствующую проценту.");
  if(a.n!==0n){
    propTitle(shagi,parts("x : ",show(a)," = ",show(p)," : 100"),"Если целое составляет 100 %, искомая часть составляет "+str(p.n)+(p.d===1n?"":"/"+str(p.d))+" %.");
    step(shagi,"Решаем пропорцию",[
      parts("100 · x = ",show(a)," · ",show(p)),
      parts("x = ",show(times(a,p))," : 100 = ",show(result))
    ],"Произведение крайних членов равно произведению средних. Делим обе части равенства на 100.");
  }
  return finish(shagi,result);
}
export function chisloPo(p,b) {
  p=nonnegative(p,"Процент",true);b=nonnegative(b,"Часть числа");
  if(!p.n) {
    if(!b.n)fail("0 % любого числа равны 0. Единственное исходное число найти нельзя.");
    fail("0 % любого числа равны 0. При ненулевой части решения нет.");
  }
  const shagi=[],t=percentFractionStep(shagi,p),result=divide(b,t);
  step(shagi,"Находим всё число",[
    parts(show(b)," : ",fraction(t,true)," = ",raw(b.n*t.d,b.d*t.n)," = ",show(result))
  ],"Делим известную часть числа на дробь, которая соответствует проценту.");
  // This orientation is valid even when both the part and result are 0.
  propTitle(shagi,parts(show(b)," : ",show(p)," = x : 100"),"Известная часть относится к своему проценту так же, как всё число к 100.");
  step(shagi,"Решаем пропорцию",[
    parts(show(p)," · x = ",show(b)," · 100"),
    parts("x = ",show(times(b,hundred))," : ",show(p)," = ",show(result))
  ],"Делим произведение известной части и 100 на заданный ненулевой процент.");
  return finish(shagi,result);
}
function ratioFractionStep(shagi,b,a,result,explanation) {
  const t=divide(b,a);
  step(shagi,"Способ 1. Через дробь",[
    parts(operand(b)," : ",operand(a)," = ",fraction(t,true)),
    parts(fraction(t,true)," · 100 = ",show(result))
  ],explanation);
  return t;
}
function ratioProp(shagi,b,a,result) {
  propTitle(shagi,parts(operand(b)," : ",operand(a)," = x : 100"),"Всё число соответствует 100 %, а сравниваемая величина – x %.");
  step(shagi,"Решаем пропорцию",[
    parts(operand(a)," · x = ",operand(b)," · 100"),
    parts("x = ",operand(times(b,hundred))," : ",operand(a)," = ",show(result))
  ],"Умножаем сравниваемую величину на 100, делим на исходное число.");
}
export function skolkoProcentov(b,a) {
  b=nonnegative(b,"Сравниваемая величина");a=nonnegative(a,"Исходное число");
  if(!a.n)fail("Исходное число равно нулю. Нельзя определить, сколько процентов от нуля составляет величина.");
  const shagi=[],result=times(divide(b,a),hundred);
  ratioFractionStep(shagi,b,a,result,"Делим часть на всё число, а затем умножаем полученную долю на 100, чтобы узнать число процентов.");
  ratioProp(shagi,b,a,result);
  return finish(shagi,result,true,"Сравниваемая величина составляет найденный процент от исходного числа.");
}
function change(a,p,increase) {
  a=nonnegative(a,"Исходное число");p=nonnegative(p,"Процент",true);
  if(!increase && cmp(p,hundred)>0)fail("Для уменьшения неотрицательной величины введи процент от 0 до 100.");
  const shagi=[],t=percentFractionStep(shagi,p),amount=times(a,t);
  const rest=increase?plus(hundred,p):minus(hundred,p);
  const result=increase?plus(a,amount):minus(a,amount),sym=increase?" + ":" − ";
  step(shagi,"Находим величину изменения",[
    parts(show(a)," · ",fraction(t,true)," = ",show(amount))
  ],"Умножаем исходное число на дробь, соответствующую проценту изменения.");
  step(shagi,increase?"Прибавляем найденную величину":"Вычитаем найденную величину",[
    parts(show(a),sym,show(amount)," = ",show(result))
  ],increase?"При повышении прибавляем найденную часть к исходной величине.":"При уменьшении вычитаем найденную часть из исходной величины.");
  if(a.n!==0n){
    propTitle(shagi,parts("100 %",sym,pct(p)," = ",pct(rest)),"У исходного числа 100 %. После изменения остаётся или получается указанное число процентов.");
    step(shagi,"Записываем и решаем пропорцию",[
      parts("x : ",show(a)," = ",show(rest)," : 100"),
      parts("100 · x = ",show(a)," · ",show(rest)),
      parts("x = ",show(times(a,rest))," : 100 = ",show(result))
    ],"Перекрёстно перемножаем члены и делим на 100.");
  }
  return finish(shagi,result);
}
export function uvelichit(a,p) {return change(a,p,true);}
export function umenshit(a,p) {return change(a,p,false);}
export function izmenenie(bylo,stalo) {
  const a=nonnegative(bylo,"Было"),b=nonnegative(stalo,"Стало");
  if(!a.n) fail("Исходное значение равно нулю. Процентное изменение относительно нуля не определено.");
  const shagi=[],delta=minus(b,a),result=times(divide(delta,a),hundred);
  step(shagi,"Находим разность",[
    parts(show(b)," − ",show(a)," = ",show(delta))
  ],"Из нового значения вычитаем исходное. Плюс означает рост, минус – снижение.");
  ratioFractionStep(shagi,delta,a,result,"Делим изменение на исходное значение, а не на новое. Умножаем долю на 100 для перевода в проценты.");
  ratioProp(shagi,delta,a,result);
  const p=abs(result.n);
  return finish(shagi,result,true,p===0n?"Величина не изменилась.":result.n>0n?"Положительный процент означает увеличение.":"Отрицательный процент означает уменьшение.");
}
export function proporciya(a,b,c) {
  a=parse(a,"Первый член");b=parse(b,"Второй член");c=parse(c,"Третий член");
  if(b.n===0n)fail("Второй член пропорции стоит в знаменателе. Он не может быть равен нулю.");
  const shagi=[],bc=times(b,c);
  step(shagi,"Записываем условие",[
    parts(operand(a)," : ",operand(b)," = ",operand(c)," : x"),
    ["x ≠ 0"]
  ],"Знаменатели в пропорции не могут быть нулевыми.");
  step(shagi,"Способ 1. Перемножаем крест-накрест",[
    parts(operand(a)," · x = ",operand(b)," · ",operand(c)),
    parts(operand(a)," · x = ",show(bc))
  ],"В пропорции произведение крайних членов равно произведению средних.");
  if(a.n===0n) {
    if(bc.n===0n)return special(shagi,"Бесконечно много решений: любое x ≠ 0.","Равенство 0 · x = 0 верно при любом x, но значение 0 исключено из исходной пропорции.");
    return special(shagi,"Нет решений.","Произведение 0 · x равно нулю при любом x, а правая часть не равна нулю.");
  }
  const result=divide(bc,a);
  step(shagi,"Находим x",[
    parts("x = ",operand(bc)," : ",operand(a)," = ",show(result))
  ],"Первый член не равен нулю, поэтому можно разделить на него обе части равенства.");
  if(result.n===0n)return special(shagi,"Нет решений.","Из равенства получилось x = 0, но в исходной пропорции делить на ноль нельзя.");
  const ratio=divide(c,a);
  step(shagi,"Способ 2. Через отношение (альтернатива)",[
    parts("k = ",operand(c)," : ",operand(a)," = ",show(ratio)),
    parts("x = ",operand(b)," · ",operand(ratio)," = ",show(result))
  ],"Третий член равен первому, умноженному на k. Чтобы отношение не изменилось, второй член также умножаем на этот ненулевой k. Это самостоятельный второй способ.");
  const lhs=divide(a,b),rhs=divide(c,result);
  step(shagi,"Проверяем ответ",[
    parts(operand(a)," : ",operand(b)," = ",show(lhs)),
    parts(operand(c)," : ",operand(result)," = ",show(rhs))
  ],"Подставляем найденное ненулевое значение x. Отношения должны совпасть.");
  return finish(shagi,result);
}


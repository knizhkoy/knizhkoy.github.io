/**
 * НОД и НОК, делимость натуральных чисел.
 *
 * Входы: десятичная строка целого числа (до 1000 цифр), bigint или
 * безопасное целое number. Пробелы по краям строки допустимы.
 * Выходы: точные десятичные строки, без bigint в JSON.
 *
 * prostyeMnozhiteli(n): n >= 1, не больше 10^12. {stolbik:[[число,делитель]],
 *   mnozhiteli:[{p,stepen}], zapis, shagi, otvet}. В столбике последняя пара
 *   соответствует делению до 1; единица добавляется в конце при отрисовке.
 * deliteli(n): список положительных делителей (строки, по возрастанию);
 *   n != 0, |n| <= 10^12. Для отрицательного числа берутся делители модуля.
 * prostoe(n): простое только натуральное число > 1; точная проверка до 10^12.
 * nod/nok(массив, способ?): непустой массив, до 100 элементов; берётся модуль.
 *   По умолчанию оба способа, если разложение входит в границы; иначе только Евклид с пояснением.
 *   Явный способ "mnozhiteli" либо "evklid", также {sposob:...}.
 *   При способе mnozhiteli положительные ненулевые входы <= 10^12.
 *   При способе evklid допустимы все входные целые до 1000 цифр; есть
 *   дополнительная граница результата НОК 1000 цифр. НОД(0,...,0)=0
 *   по соглашению; НОК с нулём = 0. Один элемент допустим.
 * priznaki(n): {n, priznaki:[{delitel,da,poyasnenie}]}, знак не влияет.
 * ostatok(a,b): школьное деление a>=0, b>0; 0<=ostatok<b, a=b*chastnoe+ostatok.
 *   {chastnoe,ostatok,otvet,shagi}. В otvet полная текстовая запись.
 * shagi: [{chto,stroki:[["строка"], ...],poyasnenie}].
 * PRAVILA: [{nazvanie,pravilo,primer}], ZADANIYA:
 *   [{id,tip,uslovie,dannye,otvet,shagi}], VOPROSY:[{vopros,otvet}].
 * Ограничения нужны, чтобы точные вычисления на школьной странице
 * не блокировали браузер на произвольно больших числах.
 */
const LIMIT=1000000000000n;
const MAX_DIGITS=1000;
const s=n=>n.toString();
const abs=n=>n<0n?-n:n;
function integer(value,name='число') {
  let n;
  if(typeof value==='bigint') n=value;
  else if(typeof value==='number' && Number.isSafeInteger(value)) n=BigInt(value);
  else if(typeof value==='string') {
    const t=value.trim();
    if(!/^[+\-−]?\d+$/.test(t)) throw Error('Введите целое число: '+name+'.');
    if(t.replace(/^[+\-−]/,'').length>MAX_DIGITS) throw Error('Слишком много цифр: не более 1000.');
    n=BigInt(t.replace('−','-'));
  } else throw Error('Введите целое число: '+name+'. Большие числа вводите строкой.');
  if(s(abs(n)).length>MAX_DIGITS) throw Error('Слишком много цифр: не более 1000.');
  return n;
}
function factorLimit(n) {
  if(n>LIMIT) throw Error('Для разложения и проверки простоты используйте число не больше 1 000 000 000 000.');
}
function listNumbers(values) {
  if(!Array.isArray(values)||!values.length) throw Error('Укажите хотя бы одно число.');
  if(values.length>100) throw Error('Введите не более 100 чисел.');
  return Array.from(values,(x,i)=>abs(integer(x,'число '+(i+1))));
}
function method(option) {
  if(option===undefined) return 'mnozhiteli';
  const m=typeof option==='object' && option!==null?option.sposob:option;
  if(m!=='mnozhiteli'&&m!=='evklid') throw Error('Выберите способ: простые множители или алгоритм Евклида.');
  return m;
}
const step=(chto,stroki,poyasnenie)=>({chto,stroki:stroki.map(x=>[x]),poyasnenie});
function factors(n) {
  factorLimit(n);
  const rows=[],map=new Map();
  let q=n;
  function take(p) {
    while(q%p===0n) {
      rows.push([s(q),s(p)]); q/=p;
      map.set(p,(map.get(p)||0)+1);
    }
  }
  if(q>1n) take(2n);
  if(q>1n) take(3n);
  for(let d=5n,k=2n;d*d<=q;d+=k,k=6n-k) take(d);
  if(q>1n) take(q);
  return {rows,map};
}
const supers='⁰¹²³⁴⁵⁶⁷⁸⁹';
const exp=e=>e===1?'':String(e).split('').map(x=>supers[Number(x)]).join('');
function productText(map) {
  return [...map].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0).map(([p,e])=>s(p)+exp(e)).join(' · ')||'1';
}
function factorStep(n,f) {
  return step('Разложите на простые множители',[s(n)+' = '+productText(f.map)],n===1n?'Единица не имеет простых множителей.':'Делите на наименьший возможный простой делитель, пока не получите 1.');
}
export function prostyeMnozhiteli(value) {
  const n=integer(value);
  if(n<1n) throw Error('Разлагать на простые множители можно положительные целые числа.');
  const f=factors(n);
  const zapis=productText(f.map);
  const shagi=f.rows.map(([a,b])=>step('Деление на простой множитель',[a+' : '+b+' = '+(BigInt(a)/BigInt(b))],'Запишите делитель справа, частное под числом.'));
  shagi.push(factorStep(n,f));
  return {stolbik:f.rows,mnozhiteli:[...f.map].map(([p,stepen])=>({p:s(p),stepen})),zapis,shagi,otvet:zapis};
}
function gcd(a,b) { while(b!==0n) { const r=a%b; a=b; b=r; } return a; }
function gcdSteps(a,b,shagi) {
  if(a===0n||b===0n) {
    const r=a+b;
    shagi.push(step('НОД с нулём',['НОД('+a+'; '+b+') = '+r],r===0n?'По соглашению НОД двух нулей равен 0.':'Любой положительный делитель ненулевого числа делит и ноль.'));
    return r;
  }
  if(a<b) [a,b]=[b,a];
  const rows=[];
  while(b!==0n) {
    const q=a/b,r=a%b;
    rows.push(a+' = '+b+' · '+q+' + '+r);
    a=b; b=r;
  }
  shagi.push(step('Алгоритм Евклида',rows,'Делите большее число на меньшее с остатком. Повторяйте с делителем и остатком. Последний ненулевой делитель – НОД: '+a+'.'));
  return a;
}
function lcmCheck(n) {
  if(s(n).length>MAX_DIGITS) throw Error('Результат слишком велик: допустимо не более 1000 цифр.');
  return n;
}
function calculate(values,option,isLcm) {
  const methodName=method(option), ns=listNumbers(values);
  const name=isLcm?'НОК':'НОД';
  const shagi=[];
  let result;
  if(isLcm && ns.some(n=>n===0n)) {
    result=0n;
    shagi.push(step('Ноль в списке',['НОК('+ns.join('; ')+') = 0'],'По соглашению НОК с нулём равен 0.'));
  } else if(!isLcm && ns.every(n=>n===0n)) {
    result=0n;
    shagi.push(step('Все числа равны нулю',['НОД('+ns.join('; ')+') = 0'],'Используем соглашение НОД(0; 0) = 0.'));
  } else if(methodName==='mnozhiteli') {
    const nonzero=ns.filter(n=>n>0n), fs=nonzero.map(factors);
    if(nonzero.length!==ns.length) shagi.push(step('Уберите нули',nonzero.map(s),'Нули не меняют НОД ненулевых чисел.'));
    fs.forEach((f,i)=>shagi.push(factorStep(nonzero[i],f)));
    const common=new Map(fs[0].map);
    for(const f of fs.slice(1)) {
      if(isLcm) {
        for(const [p,e] of f.map) common.set(p,Math.max(common.get(p)||0,e));
      } else {
        for(const [p,e] of common) {
          const m=Math.min(e,f.map.get(p)||0);
          if(m===0) common.delete(p); else common.set(p,m);
        }
      }
    }
    result=1n;
    for(const [p,e] of common) {
      result*=p**BigInt(e);
      if(isLcm) lcmCheck(result);
    }
    shagi.push(step('Выберите множители',[name+' = '+productText(common)+' = '+result],isLcm?'Возьмите каждый простой множитель в наибольшей встречающейся степени.':'Возьмите только общие простые множители в наименьшей степени. Если их нет, НОД равен 1.'));
  } else {
    result=ns[0];
    for(const n of ns.slice(1)) {
      const previous=result, d=gcdSteps(previous,n,shagi);
      if(isLcm) {
        result=lcmCheck(previous/d*n);
        shagi.push(step('Найдите НОК',[name+'('+previous+'; '+n+') = ('+previous+' : '+d+') · '+n+' = '+result],'Разделите одно число на НОД, затем умножьте на другое.'));
      } else result=d;
    }
  }
  shagi.push(step('Ответ',[name+'('+ns.join('; ')+') = '+result],'Запишите результат.'));
  return {shagi,otvet:s(result),sposob:methodName};
}
function both(values,option,isLcm) {
  if(option!==undefined) return calculate(values,option,isLcm);
  const ns=listNumbers(values), e=calculate(ns,'evklid',isLcm);
  if(ns.some(n=>n>LIMIT) && !(isLcm&&ns.includes(0n))) return {...e,shagi:[
    step('Способ разложения недоступен',[],'Для разложения на простые множители в этом калькуляторе число не должно превышать 1 000 000 000 000. Ниже точное решение по алгоритму Евклида.'),...e.shagi]};
  const f=calculate(ns,'mnozhiteli',isLcm);
  if(f.otvet!==e.otvet) throw Error('Не удалось согласовать результаты двух способов.');
  if((isLcm&&ns.includes(0n))||ns.every(n=>n===0n)) return {...f,sposob:'oba'};
  return {otvet:f.otvet,sposob:'oba',shagi:[
    step('Способ 1. Простые множители',[],'Разложите ненулевые числа на простые множители.'),...f.shagi,
    step('Способ 2. Алгоритм Евклида',[],'Найдите НОД последовательным делением с остатком.'),...e.shagi]};
}
export function nod(values,option) {return both(values,option,false);}
export function nok(values,option) {return both(values,option,true);}
export function deliteli(value) {
  const n=abs(integer(value));
  if(n===0n) throw Error('У нуля бесконечно много положительных делителей.');
  const f=factors(n);
  let ds=[1n];
  for(const [p,e] of f.map) {
    const base=ds.slice();
    for(let k=1;k<=e;k++) for(const d of base) ds.push(d*p**BigInt(k));
  }
  return ds.sort((a,b)=>a<b?-1:a>b?1:0).map(s);
}
export function prostoe(value) {
  const n=integer(value);
  if(n<0n) return {da:false,poyasnenie:'Отрицательное число не является простым.'};
  if(n===0n||n===1n) return {da:false,poyasnenie:n+' – не простое и не составное число.'};
  const f=factors(n), p=f.map.keys().next().value;
  const da=p===n;
  return {da,poyasnenie:da?n+' имеет ровно два положительных делителя: 1 и '+n+'.':n+' составное: '+p+' · '+n/p+' = '+n+'.'};
}
export function priznaki(value) {
  const n=abs(integer(value)), t=s(n);
  const sum=[...t].reduce((a,c)=>a+Number(c),0);
  const alternating=[...t].reverse().reduce((a,c,i)=>a+(i%2?-1:1)*Number(c),0);
  const last=Number(t.slice(-1)), last2=Number(t.slice(-2)), last3=Number(t.slice(-3));
  const rules=[
    [2,'Последняя цифра '+last+(last%2===0?' чётная.':' нечётная.')],
    [3,'Сумма цифр '+sum+(sum%3===0?' делится':' не делится')+' на 3.'],
    [4,'Последние две цифры (или всё число, если цифр меньше): '+last2+(last2%4===0?' делится':' не делится')+' на 4.'],
    [5,'Последняя цифра '+last+([0,5].includes(last)?' равна 0 или 5.':' не равна ни 0, ни 5.')],
    [6,'Число '+(n%6n===0n?'делится':'не делится')+' одновременно на 2 и на 3.'],
    [8,'Последние три цифры (или всё число, если цифр меньше): '+last3+(last3%8===0?' делится':' не делится')+' на 8.'],
    [9,'Сумма цифр '+sum+(sum%9===0?' делится':' не делится')+' на 9.'],
    [10,'Последняя цифра '+last+(last===0?' равна нулю.':' не равна нулю.')],
    [11,'Разность сумм цифр через одну равна '+alternating+(alternating%11===0?' и кратна':' и не кратна')+' 11.'],
    [25,'Число из последних двух цифр равно '+last2+(last2%25===0?' и делится':' и не делится')+' на 25.']
  ];
  return {n:s(n),priznaki:rules.map(([d,poyasnenie])=>({delitel:s(d),da:n%BigInt(d)===0n,poyasnenie}))};
}
export function ostatok(aValue,bValue) {
  const a=integer(aValue,'делимое'), b=integer(bValue,'делитель');
  if(a<0n) throw Error('Делимое должно быть неотрицательным.');
  if(b<=0n) throw Error('Делитель должен быть больше нуля.');
  const q=a/b,r=a%b;
  return {chastnoe:s(q),ostatok:s(r),otvet:a+' : '+b+' = '+q+' (ост. '+r+')',
    shagi:[
      step('Неполное частное',[b+' · '+q+' = '+b*q],'Возьмите наибольшее целое число, при умножении на делитель не превышающее делимое.'),
      step('Найдите остаток',[a+' – '+b*q+' = '+r],'Остаток меньше делителя: '+r+' < '+b+'.'),
      step('Проверка',[b+' · '+q+' + '+r+' = '+a],'Умножьте частное на делитель и прибавьте остаток.')
    ]};
}
export const PRAVILA=[
  ['Делитель','Число a делится на b, если остаток равен нулю. Делитель не может быть нулём.','24 : 6 = 4'],
  ['Кратное','Кратное числа получается при умножении этого числа на целое число.','7 · 3 = 21'],
  ['Простое число','Натуральное число больше 1 с двумя положительными делителями: 1 и самим числом.','7: делители 1 и 7'],
  ['Составное число','Натуральное число больше 1, у которого больше двух положительных делителей.','12: 1, 2, 3, 4, 6, 12'],
  ['Единица и ноль','Оба числа не являются ни простыми, ни составными.','1 имеет один положительный делитель; 0 имеет бесконечно много'],
  ['Простые множители','Разделите число на простые делители последовательно, пока не получите 1.','36 = 2² · 3²'],
  ['НОД','Наибольший общий делитель. При разложении возьмите общие простые множители в наименьших степенях.','НОД(24; 36) = 12'],
  ['Алгоритм Евклида','Заменяйте пару чисел делителем и остатком. Последний ненулевой делитель равен НОД.','24 = 18 · 1 + 6; 18 = 6 · 3'],
  ['НОК','Наименьшее положительное общее кратное ненулевых натуральных чисел. Возьмите все простые множители в наибольших степенях.','НОК(12; 18) = 36'],
  ['НОК через НОД','Для положительных a и b: НОК = (a : НОД(a; b)) · b.','НОК(8; 12) = (8 : 4) · 12 = 24'],
  ['Признак делимости','Признак позволяет определить делимость без полного деления в столбик.','72 делится на 9, так как 7 + 2 = 9'],
  ['Деление с остатком','Делимое равно произведению делителя и неполного частного плюс остаток; остаток меньше делителя.','29 = 6 · 4 + 5']
].map(([nazvanie,pravilo,primer])=>({nazvanie,pravilo,primer}));
export const VOPROSY=[
  ['Зачем искать НОД?','Чтобы сокращать дроби и делить предметы на одинаковые группы без остатка.'],
  ['Зачем искать НОК?','Чтобы находить удобный общий знаменатель дробей и моменты совпадения повторяющихся событий.'],
  ['Единица простая?','Нет. У неё только один положительный делитель, а у простого числа ровно два.'],
  ['Ноль делится на 5?','Да, 0 : 5 = 0. Остаток равен нулю.'],
  ['Можно делить на ноль?','Нет. Деление на ноль не определено.'],
  ['Может НОД быть равен 1?','Да. Например, у 8 и 15 нет общего положительного делителя больше 1.'],
  ['Два одинаковых числа имеют одинаковые НОД и НОК?','Да, для положительных чисел оба результата равны самому числу.'],
  ['Есть ли у 12 отрицательные делители?','Да, в целых числах есть и отрицательные делители. В школьных задачах обычно перечисляют положительные.'],
  ['Может НОК двух положительных чисел быть меньше одного из них?','Нет, оно кратно каждому и не меньше каждого.'],
  ['Как проверять остаток?','Умножьте делитель на частное, прибавьте остаток. Должно получиться делимое, причём остаток меньше делителя.'],
  ['Как найти НОД трёх чисел?','Сначала найдите НОД двух чисел, затем НОД полученного числа и третьего числа.'],
  ['Все нечётные числа простые?','Нет, например, 9 нечётное, но делится на 3.']
].map(([vopros,otvet])=>({vopros,otvet}));

/** Все задания с собственными условиями и точными вычисляемыми объяснениями. */
const taskSpecs=[
  ['mnozhiteli','Разложите 18 на простые множители.',18],
  ['mnozhiteli','Разложите 45 на простые множители.',45],
  ['mnozhiteli','Разложите 56 на простые множители.',56],
  ['mnozhiteli','Разложите 84 на простые множители.',84],
  ['mnozhiteli','Разложите 96 на простые множители.',96],
  ['mnozhiteli','Разложите 150 на простые множители.',150],
  ['mnozhiteli','Разложите 225 на простые множители.',225],
  ['mnozhiteli','Разложите 420 на простые множители.',420],
  ['deliteli','Перечислите все положительные делители числа 16.',16],
  ['deliteli','Перечислите все положительные делители числа 28.',28],
  ['deliteli','Перечислите все положительные делители числа 33.',33],
  ['deliteli','Перечислите все положительные делители числа 49.',49],
  ['deliteli','Перечислите все положительные делители числа 54.',54],
  ['deliteli','Перечислите все положительные делители числа 72.',72],
  ['deliteli','Перечислите все положительные делители числа 91.',91],
  ['deliteli','Перечислите все положительные делители числа 120.',120],
  ['prostoe','Является ли 17 простым числом?',17],
  ['prostoe','Является ли 27 простым числом?',27],
  ['prostoe','Является ли 41 простым числом?',41],
  ['prostoe','Является ли 51 простым числом?',51],
  ['prostoe','Является ли 59 простым числом?',59],
  ['prostoe','Является ли 77 простым числом?',77],
  ['prostoe','Является ли 83 простым числом?',83],
  ['prostoe','Является ли 121 простым числом?',121],
  ['nod','Найдите НОД чисел 12 и 30.',[12,30]],
  ['nod','Найдите НОД чисел 24 и 40.',[24,40]],
  ['nod','Найдите НОД чисел 35 и 64.',[35,64]],
  ['nod','Найдите НОД чисел 44 и 66.',[44,66]],
  ['nod','Найдите НОД чисел 81 и 108.',[81,108]],
  ['nod','Найдите НОД чисел 72, 90 и 126.',[72,90,126]],
  ['nod','Найдите НОД чисел 128 и 80.',[128,80]],
  ['nod','Есть 36 синих и 48 красных карандашей. Сколько одинаковых наборов можно собрать без остатка, если нужно как можно больше наборов?',[36,48]],
  ['nod','Ленты длиной 84 см и 126 см нужно разрезать на равные куски без остатка. Какова наибольшая длина куска в сантиметрах?',[84,126]],
  ['nod','Есть 24 яблока, 36 груш и 60 слив. Сколько одинаковых пакетов можно собрать без остатка, если нужно как можно больше пакетов?',[24,36,60]],
  ['nok','Найдите НОК чисел 6 и 14.',[6,14]],
  ['nok','Найдите НОК чисел 9 и 15.',[9,15]],
  ['nok','Найдите НОК чисел 11 и 12.',[11,12]],
  ['nok','Найдите НОК чисел 18 и 24.',[18,24]],
  ['nok','Найдите НОК чисел 25 и 40.',[25,40]],
  ['nok','Найдите НОК чисел 8, 10 и 12.',[8,10,12]],
  ['nok','Найдите НОК чисел 27 и 45.',[27,45]],
  ['nok','Два таймера подают сигналы каждые 12 и 18 секунд. Сейчас сигналы совпали. Через сколько секунд они снова совпадут впервые?',[12,18]],
  ['nok','Один автобус отправляется каждые 20 минут, другой каждые 30 минут. Сейчас оба отправились. Через сколько минут ближайшее совместное отправление?',[20,30]],
  ['nok','Назовите наименьший положительный общий знаменатель дробей 1/14 и 2/21.',[14,21]],
  ['priznak','Делится ли 378 на 2?',[378,2]],
  ['priznak','Делится ли 124 на 3?',[124,3]],
  ['priznak','Делится ли 516 на 4?',[516,4]],
  ['priznak','Делится ли 753 на 5?',[753,5]],
  ['priznak','Делится ли 234 на 6?',[234,6]],
  ['priznak','Делится ли 1116 на 8?',[1116,8]],
  ['priznak','Делится ли 459 на 9?',[459,9]],
  ['priznak','Делится ли 612 на 10?',[612,10]],
  ['priznak','Делится ли 726 на 11?',[726,11]],
  ['priznak','Делится ли 1350 на 25?',[1350,25]],
  ['ostatok','Найдите частное и остаток при делении 47 на 6.',[47,6]],
  ['ostatok','Найдите частное и остаток при делении 81 на 9.',[81,9]],
  ['ostatok','Найдите частное и остаток при делении 17 на 20.',[17,20]],
  ['ostatok','Найдите частное и остаток при делении 137 на 12.',[137,12]],
  ['ostatok','В коробку помещается 8 кубиков. Сколько полных коробок получится из 67 кубиков и сколько останется?',[67,8]],
  ['ostatok','Из 95 метров шнура нарезают куски по 12 метров. Сколько целых кусков получится и сколько метров останется?',[95,12]]
];
function makeTask([tip,uslovie,data],i) {
  let r;
  if(tip==='mnozhiteli') r=prostyeMnozhiteli(data);
  else if(tip==='deliteli') {
    const d=deliteli(data);
    r={otvet:d.join(', '),shagi:[step('Подберите пары делителей',d.filter(x=>BigInt(x)*BigInt(x)<=BigInt(data)).map(x=>x+' · '+BigInt(data)/BigInt(x)+' = '+data),'Перечислите все числа из пар без повторений.'),step('Ответ',[d.join(', ')],'Расположите делители по возрастанию.')]};
  } else if(tip==='prostoe') {
    const p=prostoe(data);
    r={otvet:p.da?'Да':'Нет',shagi:[step('Проверьте делители',[p.poyasnenie],'Простое число имеет ровно два положительных делителя.') ]};
  } else if(tip==='nod') r=nod(data);
  else if(tip==='nok') r=nok(data);
  else if(tip==='priznak') {
    const p=priznaki(data[0]).priznaki.find(x=>x.delitel===s(data[1]));
    r={otvet:p.da?'Да':'Нет',shagi:[step('Примените признак',[p.poyasnenie],p.da?'Число делится без остатка.':'Число не делится без остатка.')]};
  } else r=ostatok(...data);
  return {id:i+1,tip,uslovie,dannye:Array.isArray(data)?data.map(s):s(data),otvet:r.otvet,shagi:r.shagi};
}
export const ZADANIYA=taskSpecs.map(makeTask);


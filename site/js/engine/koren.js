import { abs, chislo, drob, plus, umn, delit, tochno, desyatichnaya } from './schet.js';
import { nod } from './drobi.js';

const signed = n => String(n).replace('-', '−');
const sup = n => String(n).split('').map(x => '⁰¹²³⁴⁵⁶⁷⁸⁹'[x]).join('');
const radical = (n, s) => (n === 2 ? '' : sup(n)) + '√' + (/^[0-9]+$/.test(s) ? s : '(' + s + ')');
const fraction = ([a,b]) => signed(a) + (b === 1n ? '' : '/' + b);
const fail = error => ({error});
function read(t, name = 'Число') {
  if (!String(t).trim()) return fail(name + ' не задано. Заполните поле.');
  const x = chislo(t);
  if (!x) return fail(name + ' запишите цифрами, например 18, 0,25 или 4/9. Знаменатель не может быть нулём. В каждой части допускается до 12 цифр.');
  if (abs(x[0]) >= 10n ** 12n || x[1] >= 10n ** 12n) return fail(name + ' слишком велико. После сокращения числитель и знаменатель должны содержать до 12 цифр каждый.');
  return x;
}

// Делим только исходные числитель и знаменатель, каждый меньше 10¹².
function split(x, n) {
  let q = Number(x), k = 1n, r = 1n;
  const factors = [];
  function take(p, e) {
    k *= BigInt(p) ** BigInt(Math.floor(e / n));
    r *= BigInt(p) ** BigInt(e % n);
    factors.push(String(p) + (e > 1 ? sup(e) : ''));
  }
  for (let i = 2; i*i <= q; i += i === 2 ? 1 : 2) {
    if (q % i) continue;
    let e = 0;
    while (!(q % i)) { e++; q /= i; }
    take(i,e);
  }
  if (q > 1) take(q,1);
  return {k, r, text: factors.join(' · ') || '1'};
}

function term([a,b], m) {
  if (!a || m === 1n) return tochno([a,b]);
  return (a < 0n ? '−' : '') + (abs(a) === 1n ? '' : abs(a)) + '√' + m + (b === 1n ? '' : '/' + b);
}

function simplify([a,b], n) {
  if (!a) return {k: drob(0n), m: 1n, result: '0', steps: ['Ноль в любой положительной целой степени равен нулю.']};
  const u = split(abs(a), n), v = split(b,n);
  const sign = a < 0n ? -1n : 1n;
  const steps = [];
  if (a < 0n) steps.push('Степень нечётная. Извлекаем корень из положительного числа и ставим минус перед ответом.');
  for (const [x,f] of [[abs(a),u],[b,v]]) {
    if (x > 1n && f.text !== String(x)) steps.push(x + ' = ' + f.text + '.');
  }
  const outside = drob(sign*u.k,v.k);
  const inside = fraction([u.r,v.r]);
  if (u.k !== 1n || v.k !== 1n) {
    const group = n === 2 ? 'пару' : n === 3 ? 'тройку' : 'группу из ' + n;
    const base = fraction([u.k,v.k]);
    steps.push('За каждую ' + group + ' одинаковых множителей выносим один. ' +
      fraction([abs(a),b]) + ' = ' + (v.k === 1n ? base : '('+base+')') + sup(n) + (inside === '1' ? '' : ' · '+(v.r === 1n ? inside : '('+inside+')')) + '.');
  } else if (inside !== '1') steps.push('Нет группы из ' + n + ' одинаковых простых множителей. Целую степень вынести нельзя.');
  if (n === 2) {
    const m = u.r*v.r;
    const k = drob(u.k,v.k*v.r);
    if (v.r !== 1n) steps.push('Убираем корень из знаменателя. √(' + inside + ') = √' + m + '/' + v.r + '.');
    return {k,m,result: term(k,m),steps};
  }
  const prefix = outside[1] === 1n ? (u.k === 1n ? (sign < 0n ? '−' : '') : signed(outside[0])+' · ') : '('+fraction(outside)+') · ';
  return {k:outside,m:inside === '1' ? 1n : null, result: inside === '1' ? tochno(outside) : prefix+radical(n,inside), steps};
}

// Нижняя целая граница для корня, умноженного на scale.
function floorRoot(a,b,n,scale) {
  const target = a * scale ** n;
  let l = 0n, h = 1n;
  while (h ** n * b <= target) { l = h; h *= 2n; }
  while (h-l > 1n) {
    const mid = (h+l)/2n;
    if (mid ** n * b <= target) l = mid;
    else h = mid;
  }
  return l;
}

export function izvlech(t, degree = 2) {
  const x = read(t);
  if (x.error) return x;
  if (!/^\d{1,3}$/.test(String(degree).trim()) || +degree < 2) return fail('Введите целую степень от 2 до 999.');
  const n = Number(degree), N = BigInt(n);
  const [a,b] = x;
  if (a < 0n && !(n%2)) return fail('У отрицательного числа нет действительного корня чётной степени. При чётной степени результат возведения в степень всегда неотрицателен.');
  const expr = radical(n,tochno(x));
  const ans = simplify(x,n);
  const scale = 1000000n;
  const v = floorRoot(abs(a),b,N,scale);
  const rounded = v + ((2n*v+1n) ** N * b <= abs(a)*(2n*scale) ** N ? 1n : 0n);
  const sign = a < 0n ? -1n : 1n;
  const approx = tochno(drob(sign*rounded,scale));
  const low = v/scale;
  const exact = low ** N * b === abs(a);
  const bounds = exact ? [sign*low,sign*low] : a < 0n ? [-low-1n,-low] : [low,low+1n];
  const [l,h] = bounds;
  if (exact) ans.steps.push('Проверка. ' + (l < 0n ? '('+signed(l)+')' : l) + sup(n) + ' = ' + signed(a) + '. Корень целый.');
  else {
    const power = z => (z < 0n ? '('+signed(z)+')' : z) + sup(n);
    ans.steps.push(power(l)+' < '+tochno(x)+' < '+power(h)+', поэтому '+signed(l)+' < '+expr+' < '+signed(h)+'.');
  }
  return {...ans,expr,approx,bounds};
}

export function deystvie(c,a,op,d,b) {
  const data = [c,a,d,b].map((s,i) => read(s,['Первое число перед корнем','Первое число под корнем','Второе число перед корнем','Второе число под корнем'][i]));
  const err = data.find(x => x.error);
  if (err) return err;
  const [C,A,D,B] = data;
  if (A[0]<0n || B[0]<0n) return fail('Под квадратным корнем нужно неотрицательное число.');
  const signs = {add:'+',sub:'−',mul:'·',div:':'};
  if (!Object.prototype.hasOwnProperty.call(signs,op)) return fail('Выберите действие.');
  const x = simplify(A,2), y = simplify(B,2);
  const u = umn(C,x.k), v = umn(D,y.k);
  if (op === 'div' && !v[0]) return fail('Делитель равен нулю. На ноль делить нельзя.');
  const raw = (k,t) => t[0] === t[1] ? tochno(k) : (fraction(k) === '1' ? '' : fraction(k) === '−1' ? '−' : k[1] === 1n ? signed(k[0]) : '('+fraction(k)+') · ') + radical(2,tochno(t));
  const wrap = s => s.startsWith('−') || s.includes('/') || s.includes(' · ') ? '('+s+')' : s;
  const first = raw(C,A), second = raw(D,B);
  const expr = first+' '+signs[op]+' '+wrap(second);
  const left = term(u,x.m), right = term(v,y.m);
  const steps = [];
  if (first !== left) steps.push(first+' = '+left+'.');
  if (second !== right && second !== first) steps.push(second+' = '+right+'.');
  let result;
  if (op === 'add' || op === 'sub') {
    const w = op === 'add' ? v : [-v[0],v[1]];
    if (!u[0] || !w[0]) {
      result = u[0] ? left : term(w,y.m);
      steps.push('Нулевое слагаемое можно опустить. Сохраняем знак другого слагаемого.');
    } else if (x.m === y.m) {
      const sum = plus(u,w);
      result = term(sum,x.m);
      steps.push((x.m === 1n ? 'Считаем без корней. ' : 'Общий корень √'+x.m+'. Считаем коэффициенты. ')+tochno(u)+' '+signs[op]+' '+wrap(tochno(v))+' = '+tochno(sum)+'.');
    } else {
      result = left+(w[0]<0n ? ' − ' : ' + ')+term([abs(w[0]),w[1]],y.m);
      steps.push('После упрощения у слагаемых нет общей корневой части. Оставляем их по отдельности.');
    }
  } else {
    const g = nod(x.m,y.m);
    const m = (x.m/g)*(y.m/g);
    let k = op === 'mul' ? umn(u,v) : delit(u,v);
    steps.push('Коэффициенты считаем отдельно. '+tochno(u)+' '+signs[op]+' '+wrap(tochno(v))+' = '+tochno(k)+'.');
    if (op === 'div' && y.m !== 1n) {
      steps.push('Умножаем числитель и знаменатель на √'+y.m+'. Получаем √'+x.m+' : √'+y.m+' = √'+(x.m*y.m)+'/'+y.m+'.');
      k = delit(k,drob(y.m));
    } else if (op === 'mul') steps.push('Под корнем перемножаем числа. '+x.m+' · '+y.m+' = '+(x.m*y.m)+'.');
    if (g>1n) steps.push('Выносим множитель. √'+(x.m*y.m)+' = '+term(drob(g),m)+'.');
    result = term(umn(k,drob(g)),m);
  }
  return {expr,result,steps};
}

export function stolbik(t, places = 3) {
  const x = read(t);
  if (x.error) return x;
  if (x[0]<0n) return fail('Для квадратного корня возьмите число от нуля и больше.');
  if (!/^[0-8]$/.test(String(places))) return fail('Выберите от 0 до 8 знаков.');
  const dec = desyatichnaya(x);
  if (!dec) return fail('Столбиком здесь можно разобрать конечную десятичную дробь. Для периодической используйте первый блок.');
  let [whole,tail=''] = dec.replace(/\s/g,'').split(',');
  if (whole.length%2) whole = '0'+whole;
  if (tail.length%2) tail += '0';
  const count = whole.length/2;
  const pairs = (whole+tail.padEnd(2*places,'0')).match(/../g);
  const groups = pairs.slice(0,count).join(' | ') + (pairs.length>count ? ', '+pairs.slice(count).join(' | ') : '');
  let root = 0n, rem = 0n;
  const rows = [];
  for (let i=0;i<count+Number(places);i++) {
    const current = 100n*rem + BigInt(pairs[i]);
    const base = 20n*root;
    let digit = 9n;
    while ((base+digit)*digit > current) digit--;
    const product = (base+digit)*digit;
    rem = current-product;
    root = 10n*root+digit;
    const digits = String(root).padStart(i+1,'0');
    const partial = i<count ? digits : digits.slice(0,count)+','+digits.slice(count);
    rows.push({pair:pairs[i],current,base,digit,product,rem,partial});
    if (i+1>=count && !rem && pairs.slice(i+1).every(p => p === '00')) break;
  }
  const exact = root*root*x[1] === x[0]*100n**BigInt(rows.length-count);
  const steps = ['Делим число на пары от запятой в обе стороны. '+groups+'.'];
  rows.forEach(({pair,current,base,digit,product,rem,partial},i) => {
    const start = i ? (i===count ? 'Ставим запятую. ' : '')+'Сносим '+pair+', получаем '+current+'. ' : 'Берём '+pair+'. ';
    const next = digit === 9n ? 'Это самая большая цифра.' : 'Следующая цифра не подходит, '+(base+digit+1n)+' · '+(digit+1n)+' = '+(base+digit+1n)*(digit+1n)+' > '+current+'.';
    steps.push(start+(i ? 'Удваиваем '+(base/20n)+' и приписываем справа цифру '+digit+'. ' : 'Ищем самый большой подходящий квадрат. ')+(base+digit)+' · '+digit+' = '+product+'. '+next+' Остаток '+current+' − '+product+' = '+rem+'. В ответе '+partial+'.');
  });
  return {expr:radical(2,tochno(x)),result:rows[rows.length-1].partial,exact,rows,steps};
}

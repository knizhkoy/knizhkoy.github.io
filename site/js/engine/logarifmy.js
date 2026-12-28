import { abs, chislo, drob, plus, minus, umn, delit, sravnit, chislom, tochno } from './schet.js';

const one = drob(1n), zero = drob(0n);
const inv = ([n,d]) => [d,n];
const eq = (a,b) => !sravnit(a,b);
const fmt = q => q === 'e' ? 'e' : tochno(q);
const frac = ([n,d]) => String(n).replace('-', '−') + (d === 1n ? '' : '/' + d);
const num = n => String(n).replace('-', '−');
const pow = (a,c) => (a.includes('/') ? '(' + a + ')' : a) + '<sup>' + c + '</sup>';
const group = s => s.includes('/') && !s.startsWith('(') ? '('+s+')' : s;
const log = (a,b) => (a === 'e' ? 'ln ' : a === '10' ? 'lg ' : 'log<sub>' + a + '</sub> ') + group(b);
const result = (answer,...steps) => ({ answer, steps });
const limit = 'Для надёжного округления нужны числа поменьше или дальше от единицы.';
function read(v,name,base=false) {
  if (base && /^[eе]$/i.test(String(v).trim())) return 'e';
  const q = chislo(v);
  if (!q) throw new Error('Поле «' + name + '». Введите число, например 0,5 или 2/3. До 12 цифр в каждой части. Знаменатель не может быть нулём.');
  if (base && q[0] <= 0n) throw new Error('Основание a должно быть положительным. При a ≤ 0 логарифм не определён.');
  if (base && eq(q,one)) throw new Error('Основание a = 1 не подходит. Единица в любой степени равна единице.');
  return q;
}
function arg(v,name='b') {
  const b = read(v,name);
  if (b[0] <= 0n) throw new Error('Аргумент ' + name + ' должен быть положительным. При ' + name + ' ≤ 0 действительного логарифма нет.');
  return b;
}

// Целый корень проверяем возведением в степень, без округления.
function root(n,k) {
  if (n === 1n || k === 1n) return n;
  if (k >= BigInt(n.toString(2).length)) return null;
  let l = 2n, r = 1n << ((BigInt(n.toString(2).length)+k-1n)/k);
  while (l <= r) {
    const m = (l+r)/2n, p = m**k;
    if (p === n) return m;
    if (p < n) l = m+1n;
    else r = m-1n;
  }
  return null;
}
function extract([n,d],k) {
  const a = root(n,k), b = a && root(d,k);
  return b ? [a,b] : null;
}
function primitive(q) {
  const sign = sravnit(q,one);
  if (sign < 0) q = inv(q);
  for (let i = q[0].toString(2).length-1; i>1; i--) {
    const r = extract(q,BigInt(i));
    if (r) return [r,sign*i];
  }
  return [q,sign];
}

// Ряд ln(t) = 2(z + z³/3 + ...), z = (t−1)/(t+1).
// Сводим t к [1,2], чтобы |z| не превышал 1/3 даже у больших дробей.
const scale = 10n**60n;
function series(n,d) {
  const z = (n-d)*scale/(n+d);
  let s = 0n;
  for (let p=z,i=1n; p; p=p*z*z/scale/scale,i+=2n) s += p/i;
  return 2n*s;
}
const ln2 = series(2n,1n);
function ln(a) {
  if (a === 'e') return scale;
  let [n,d] = a, k = 0n;
  while (n < d) { n *= 2n; k--; }
  while (n >= 2n*d) { d *= 2n; k++; }
  return k*ln2 + series(n,d);
}
function approx(x) {
  if (!Number.isFinite(x) || !x) throw new Error(limit);
  return String(Number(x.toPrecision(9))).replace('.',',').replace(/-/g,'−').replace(/e\+?(.*)/,' · 10<sup>$1</sup>');
}
function logarithm(a,b) {
  const A = fmt(a), B = fmt(b), L = log(A,B);
  if (eq(b,one)) return result(L+' = 0',pow(A,0)+' = 1.');
  if (a !== 'e') {
    const [u,m] = primitive(a), [v,n] = primitive(b);
    if (eq(u,v)) {
      const c = frac(drob(BigInt(n),BigInt(m)));
      const h = frac(u);
      if (m===1) return result(L+' = '+c, 'Ищем показатель x в равенстве '+pow(A,'x')+' = '+B+'.',
        'Запишем число как степень основания. '+B+' = '+pow(A,c)+', поэтому x = '+c+'.');
      return result(L+' = '+c, 'Общее основание – '+h+'. Запишем '+A+' = '+pow(h,num(m))+', '+B+' = '+pow(h,num(n))+'.',
        pow(A,'x')+' = '+B+', поэтому '+num(m)+' · x = '+num(n)+'.',
        'x = '+num(n)+' : '+(m<0?'('+num(m)+')':num(m))+' = '+c+'.');
    }
  }
  const [n,d] = drob(ln(b),ln(a));
  const lo = n/d - (n%d < 0n ? 1n : 0n);
  const hi = lo+1n;
  const sign = ln(a)>0n ? ' &lt; ' : ' &gt; ';
  const val = approx(chislom([n,d]));
  return result(L+' ≈ '+val,
    pow(A,num(lo))+sign+B+sign+pow(A,num(hi))+'. '+(ln(a)<0n?'При основании меньше единицы степени убывают. ':'')+num(lo)+' &lt; '+L+' &lt; '+num(hi)+'.',
    (a==='e' ? 'Перейдём к десятичным логарифмам. '+L+' = lg '+group(B)+' : lg e' : 'Сменим основание. '+L+' = ln '+group(B)+' : ln '+group(A))+' ≈ '+val+'.');
}
function power(a,c) {
  if (!c[0] || (a!=='e' && eq(a,one))) return {q:one,s:'1'};
  const r = a==='e' ? null : extract(a,c[1]);
  if (r && abs(c[0])*BigInt(String(r[0]).length+String(r[1]).length) <= 300n) {
    const q = (c[0]<0n ? inv(r) : r).map(x=>x**abs(c[0]));
    return {q,s:fmt(q)};
  }
  const t = chislom([ln(a)*c[0],scale*c[1]]);
  if (Math.abs(t)>680) throw new Error(limit);
  const value = Math.exp(t);
  const s = approx(value);
  if (s==='1') throw new Error(limit);
  return {value,s};
}
function equation(a,c,k,m) {
  const line = (eq(k,one)?'':eq(k,drob(-1n))?'−':fmt(k)+' · ')+'x'+(m[0] ? (m[0]<0n?' − ':' + ')+fmt([abs(m[0]),m[1]]) : '');
  const P = pow(fmt(a),frac(c));
  if (!k[0] && m[0]<=0n) return result('Решений нет','При k = 0 аргумент равен '+fmt(m)+'. Он должен быть больше нуля.');
  const y = power(a,c);
  if (!k[0]) {
    if (!y.q && Math.abs(chislom(m)/y.value-1)<1e-10) throw new Error(limit);
    return result(y.q && eq(m,y.q)?'Подходит любое действительное x':'Решений нет','При k = 0 аргумент всегда равен '+fmt(m)+'. Сравним его с '+P+(y.q?' = ':' ≈ ')+y.s+'.');
  }
  const bound = fmt(delit(minus(zero,m),k));
  const domain = 'ОДЗ. '+line+' &gt; 0, значит x '+(k[0]>0n?'&gt;':'&lt;')+' '+bound+'.';
  const step = line+' = '+P+(y.q?' = ':' ≈ ')+y.s+'.';
  const expr = 'x = ('+P+' − ('+fmt(m)+')) : ('+fmt(k)+')';
  if (!y.q) {
    const diff = y.value-chislom(m);
    if (Math.abs(diff)<1e-6*y.value || Math.abs(diff)>1e8*y.value) throw new Error(limit);
    const x = approx(diff/chislom(k));
    return result('x ≈ '+x, domain,step,expr+' ≈ '+x+'.','До округления аргумент равен '+P+' &gt; 0. Условие выполнено.');
  }
  const x = delit(minus(y.q,m),k);
  const check = plus(umn(k,x),m);
  return result('x = '+fmt(x), domain,step,expr+' = '+fmt(x)+'.','Подставим x. '+fmt(k)+' · ('+fmt(x)+') + ('+fmt(m)+') = '+fmt(check)+' &gt; 0. '+log(fmt(a),fmt(check))+' = '+fmt(c)+'.');
}
export function solve(mode,data) {
  try {
    const a = mode==='base'?null:read(data.a,'a',true);
    if (mode==='log') return logarithm(a,arg(data.b));
    if (mode==='sum' || mode==='diff') {
      const b = arg(data.b), d = arg(data.d,'d'), sum = mode==='sum';
      const q = sum?umn(b,d):delit(b,d);
      const L = v=>log(fmt(a),v), r = logarithm(a,q);
      r.steps.unshift(L(fmt(b))+(sum?' + ':' − ')+L(fmt(d))+' = '+L('('+group(fmt(b))+(sum?' · ':' : ')+group(fmt(d))+')')+' = '+L(fmt(q))+'.');
      return r;
    }
    const c = read(data.c,'c');
    if (mode==='eq') return equation(a,c,read(data.k,'k'),read(data.m,'m'));
    const base = mode==='base', u = base?arg(data.b):a;
    if (base && !c[0]) return result(eq(u,one)?'Любое x &gt; 0, кроме 1':'Решений нет','Для любого допустимого основания x<sup>0</sup> = 1.');
    if (base && eq(u,one)) return result('Решений нет','При ненулевом c равенство x<sup>c</sup> = 1 даёт x = 1. Такое основание запрещено.');
    const exp = base ? drob(c[1],c[0]) : c;
    const y = power(u,exp), answer = 'x'+(y.q?' = ':' ≈ ')+y.s;
    return result(answer, base?'Основание x &gt; 0, x ≠ 1. По определению '+pow('x',frac(c))+' = '+fmt(u)+'.':'По определению x = a<sup>c</sup>.',
      (base?'Возведём обе части в степень 1/c. ':'')+'x = '+pow(fmt(u),frac(exp))+(y.q?' = ':' ≈ ')+y.s+'.');
  } catch (e) { return {error:e.message}; }
}

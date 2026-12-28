import test from 'node:test';
import assert from 'node:assert/strict';
import { solve, value, tangent, stationary, parse } from '../site/js/engine/proizvodnaya.js';
const {sin,cos,tan,asin,acos,atan,log,log10,sqrt,exp,PI}=Math;
const cases=[
  ['x^3 − 5x + 2',x=>x**3-5*x+2],['sin(2x)',x=>sin(2*x)],['x*ln x',x=>x*log(x)],
  ['(x+1)/(x−1)',x=>(x+1)/(x-1)],['√(x²+1)',x=>sqrt(x*x+1)],['e^(3x)',x=>exp(3*x)],
  ['-x^2',x=>-x*x],['(-x)^2',x=>x*x],['x^2^3',x=>x**8],['x^-2',x=>x**-2],
  ['-2,5x+7',x=>7-2.5*x],['(2/3)x³',x=>2*x**3/3],['x(x+1)',x=>x*(x+1)],
  ['(x-2)(x+3)',x=>(x-2)*(x+3)],['2πx',x=>2*PI*x],['π',()=>PI],
  ['x^x',x=>x**x],['2^x',x=>2**x],['(x+1)^(2x)',x=>(1+x)**(2*x)],['x^(sin x)',x=>x**sin(x)],
  ['sin x',sin],['cos x',cos],['tg x',tan],['ctg x',x=>1/tan(x)],['ln x',log],
  ['lg x',log10],['√x',sqrt],['arcsin x',asin],['arccos x',acos],['arctg x',atan],
  ['sin 2x',x=>sin(2*x)],['cos(x²)',x=>cos(x*x)],['tg(1-x)',x=>tan(1-x)],
  ['ctg(2x+1)',x=>1/tan(2*x+1)],['ln(1+x^2)',x=>log(1+x*x)],['lg(3x)',x=>log10(3*x)],
  ['arccos(x/2)',x=>acos(x/2)],['arcsin(x²)',x=>asin(x*x)],['arctg(1/x)',x=>atan(1/x)],
  ['√(1-x²)',x=>sqrt(1-x*x)],
  ['sin(x)cos(x)',x=>sin(x)*cos(x)],['x²/(x+1)',x=>x*x/(x+1)],['x/(1+x²)',x=>x/(1+x*x)],
  ['ln(sin x)',x=>log(sin(x))],['sin(cos x)',x=>sin(cos(x))],['(sin x)^3',x=>sin(x)**3],
  ['1/(1/x)',x=>x],['x/x',()=>1],['(x-3)^4',x=>(x-3)**4],['x^0,5',sqrt],
  ['x^(1/3)',x=>x**(1/3)],['e^(-x²)',x=>exp(-x*x)],['π^x',x=>PI**x],
  ['2x²+3x²-4x',x=>5*x*x-4*x],['x-x+2',()=>2],['x^0',()=>1],
  ['(x+2)/(x+3)^2',x=>(x+2)/(x+3)**2],['x·e^x',x=>x*exp(x)],
  ['-sin(-x)',sin],['(3x-2)^(-2)',x=>(3*x-2)**-2]
];
function near(a,b,s) { assert.ok(Math.abs(a-b)<1e-6*(1+Math.abs(b)),s+' '+a+' ≠ '+b); }
test('60 независимых функций, по пять точек',()=>{
  assert.equal(cases.length,60);
  for(const [s,g] of cases) {
    const {f,d,formula}=solve(s);
    for(const x of [.13,.29,.41,.57,.84]) {
      const h=1e-6;
      near(value(f,x),g(x),s);
      near(value(d,x),(g(x+h)-g(x-h))/(2*h),s+' → '+formula);
    }
  }
});
test('Подобные, дроби и постоянные',()=>{
  for(const [s,d] of [['2x²+3x²','10x'],['0x+1','0'],['-x²','−2x'],['x*x','2x'],['(1/3)x³','x<sup>2</sup>'],['x*ln x','ln(x) + 1'],['x^0','0'],['x^1','1'],['0,5x²','x']])
    assert.equal(solve(s).formula,d,s);
});
test('Ошибки ввода и области определения',()=>{
  for(const s of ['','1/0','x/(x-x)','x+','cos()','1 2','x)','(x','x**2','9'.repeat(20),'ln(-1)','√(-2)']) assert.throws(()=>solve(s),s);
  assert.throws(()=>parse('x@2'),/«@»/);
  for(const [s,a] of [['x/x','0'],['√x','0'],['ln x','-1'],['tg x','π/2'],['x',''],['x','1/0']]) assert.throws(()=>tangent(solve(s),a));
});
test('Касательные',()=>{
  for(const [s,x,line] of [['x²','-1/2','−x − 0,25'],['x³−5x+2','1','−2x'],['x²','2','4x − 4'],['x²+1','0','1'],['x','0,5','x']])
    assert.equal(tangent(solve(s),x).line,line);
});
test('Периодичность и область определения',()=>{
  assert.equal(tangent(solve('sin x'),'π').y,0);
  assert.equal(tangent(solve('cos x'),'π/2').k,-1);
  assert.throws(()=>tangent(solve('1/sin x'),'π'));
  assert.throws(()=>tangent(solve('1/cos x'),'π/2'));
  assert.match(solve('√x').formula,/^1\/\(2 · √\(x\)\)$/);
  assert.equal(solve('(x²)^3').formula,'6x<sup>5</sup>');
});
test('Нули производной',()=>{
  for(const [s,xs] of [['(x−2)^3',[2]],['x³−3x',[-1,1]],['-x²+3x',[1.5]],['x³-5x+2',[-sqrt(5/3),sqrt(5/3)]]])
    assert.deepEqual(stationary(solve(s)).points.map(p=>+p.x.toFixed(8)),xs.map(x=>+x.toFixed(8)));
  for(const [s,re] of [['2',/любое/],['2x',/нет/],['x³+x',/нет/],['x⁴',/многочлен/],['0,5x',/целыми/]]) assert.match(stationary(solve(s)).message,re);
});

test('Вычисления в тексте и на памятке',()=>{
  for(const [s,x,y,k] of [['x²',2,4,4],['x²',3,9,6],['x³−3x+2',-2,0,9],['x³−3x+2',0,2,-3],['x³−3x+2',2,4,9],['x³−3x+2',-1,4,0],['x³−3x+2',1,0,0],['x³',0,0,0]]) {
    const a=tangent(solve(s),String(x));
    assert.deepEqual([a.y,a.k],[y,k]);
  }
  for(const [s,r] of [['x³−5x+2','3x²−5'],['sin(2x)','2cos(2x)'],['x*ln x','ln(x)+1'],['(x+1)/(x-1)','-2/(x-1)^2'],['e^(3x)','3e^(3x)'],['cos(3x)','-3sin(3x)'],['x^x','x^x*(ln x+1)'],['x³−4x+7','3x²−4'],['−5x²','−10x'],['x*sin x','sin x+x*cos x'],['x/(x+2)','2/(x+2)^2'],['1/2x','0,5']])
    for(const x of [0.2,1.5,3]) near(value(solve(s).d,x),value(parse(r),x),s);
});
test('Задания печатных листов',()=>{
  for(const [s,r] of [['5x²+3x−8','10x+3'],['7−2x³','−6x²'],['x³−6x²+9x','3x²−12x+9'],['(x²+4x)/2','x+2'],['3√x−5','3/(2√x)'],['2/x+x','−2/x²+1'],['4sin x−cos x','4cos x+sin x'],['6ln x+πx','6/x+π'],['sin(5x−1)','5cos(5x−1)'],['(2x+3)³','6(2x+3)²'],['√(x²+4)','x/√(x²+4)'],['ln(3x²+1)','6x/(3x²+1)'],['x²*cos x','2x*cos x−x²*sin x'],['(x−3)/(x+1)','4/(x+1)²'],['x*ln(2x)','ln(2x)+1'],['arctg(3x)','3/(1+9x²)']])
    for(const x of [.25,1,2]) near(value(solve(s).d,x),value(parse(r),x),s);
  for(const [s,x,k,b] of [['x²+3',2,4,-1],['3x²−2x',-1,-8,-3],['x³−x',1,2,-2],['√x',4,.25,1],['2/x',2,-.5,2],['sin x',0,1,0],['ln x',1,1,-1],['x³−12x',-2,0,16]]) {
    const a=tangent(solve(s),String(x));
    assert.deepEqual([a.k,a.b],[k,b]);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { bank, TEMY, MASS, atoms, molar, fraction, amount, solutionFraction, checkEquation, balance, result, mark, variants, select, seconds, calcValue, letters, vid } from '../site/js/engine/testhim.js';
import { REAKCII } from '../site/js/engine/testhim-reakcii.js';
import { controlPages, questionPages } from '../site/js/engine/testhim-pechat.js';
import { shirina } from '../site/js/engine/shirina.js';
const a=await bank('all');
const parse=s=>{const stack=[{}];const toks=s.match(/[A-Z][a-z]?|\d+|[()]/g);for(let i=0;i<toks.length;i++){const z=toks[i];if(z==='(')stack.push({});else if(z===')'){const o=stack.pop(),k=/^\d+$/.test(toks[i+1]||'')?+toks[++i]:1;for(const [e,n] of Object.entries(o))stack.at(-1)[e]=(stack.at(-1)[e]||0)+n*k;}else{const k=/^\d+$/.test(toks[i+1]||'')?+toks[++i]:1;stack.at(-1)[z]=(stack.at(-1)[z]||0)+k}}return stack[0]};
const mass=f=>Object.entries(parse(f)).reduce((s,[e,n])=>s+MASS[e]*n,0);
const counts=(fs,cs)=>{const o={};fs.forEach((f,i)=>Object.entries(parse(f)).forEach(([e,n])=>o[e]=(o[e]||0)+n*cs[i]));return o};
const good=(e,c)=>{const l=counts(e.left,c.slice(0,e.left.length)),r=counts(e.right,c.slice(e.left.length));const k=[...new Set([...Object.keys(l),...Object.keys(r)])];return k.every(e=>l[e]===r[e])};
const G=(a,b)=>b?G(b,a%b):a;
test('12 тем, по 25 уникальных вопросов и пояснений',async()=>{assert.equal(TEMY.length,12);assert.equal(a.length,300);assert.equal(new Set(a.map(q=>q.id)).size,300);assert.equal(new Set(a.map(q=>q.prompt)).size,300);
 for(let i=1;i<=12;i++)assert.equal((await bank(String(i))).length,25);
 for(const q of a){assert(q.prompt.length>=15);assert(q.explanation.length>=8);assert.equal(new Set(q.options).size,4);assert(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4);assert(q.options.every(Boolean));assert(!JSON.stringify(q).includes('—'))}
});
test('Равномерное положение верного варианта, проверка длины',()=>{assert.deepEqual([0,1,2,3].map(i=>a.filter(q=>q.correct===i).length),[75,75,75,75]);let samyi=0,korotkiy=0;for(const q of a){const l=q.options.map(s=>s.length),v=l[q.correct],d=l.filter((_,i)=>i!==q.correct);if(v>Math.max(...d))samyi++;if(v<Math.min(...d))korotkiy++;}assert(samyi<=75,'длиннее всех '+samyi);assert(korotkiy<=75,'короче всех '+korotkiy)});
test('Класс есть у каждого вопроса, фильтр не пропускает старшие',async()=>{for(const q of a)assert([8,9,10,11].includes(q.klass),q.id);for(const k of [8,9,10,11])assert((await bank('all',k)).every(q=>q.klass<=k));assert.equal((await bank('12',9)).length,0);assert((await bank('all','8')).length>=150);await assert.rejects(()=>bank('1','7'))});
test('Индексы и заряды записаны знаками, а не цифрами в строке',()=>{for(const q of a)for(const s of [q.prompt,...q.options,q.explanation])assert(!/[A-Za-z)]\d|\^|\d%/.test(s),q.id+' '+s);assert.equal(vid('Al2(SO4)3'),'Al₂(SO₄)₃');assert.equal(vid('2H2O'),'2H₂O')});
test('Уравнения в вопросах и пояснениях уравнены',()=>{const n=s=>s.replace(/\u00a0/g,' ').replace(/[₀-₉]/g,c=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(c));let k=0;for(const q of a)for(const s of [q.prompt,...q.options,q.explanation])for(const m of n(s).matchAll(/((?:\d*[A-Z][A-Za-z0-9()]*)(?: \+ \d*[A-Z][A-Za-z0-9()]*)*) = ((?:\d*[A-Z][A-Za-z0-9()]*)(?: \+ \d*[A-Z][A-Za-z0-9()]*)*)/g)){const side=t=>t.split(' + ').map(x=>x.match(/^(\d*)(.+)$/)),l=side(m[1]),r=side(m[2]);if([...l,...r].some(x=>/^(Ar|M|N)$/.test(x[2])))continue;k++;assert(good({left:l.map(x=>x[2]),right:r.map(x=>x[2])},[...l,...r].map(x=>+(x[1]||1))),q.id+' '+m[0])}assert(k>=60,'уравнений '+k)});
test('Атомный состав, молярная масса, массовая доля и количество',()=>{
 for(const f of ['Al2(SO4)3','Ca(OH)2','Mg(NO3)2','H2SO4','CaCO3','NaCl','Na2CO3','CO2','C2H5OH']){assert.deepEqual(atoms(f),parse(f));assert.equal(molar(f),mass(f))}
 assert.equal(molar('CaCO3'),100);assert.equal(fraction('CaCO3','Ca'),40);assert.equal(amount('CO2',22),.5);
 assert.equal(solutionFraction(25,125),20);assert.throws(()=>atoms('Ca(OH'));assert.throws(()=>atoms('Na0'));assert.throws(()=>atoms('Ab3'));assert.throws(()=>amount('H2O',-1));assert.throws(()=>solutionFraction(1,0))
});
test('Числовые ответы сверены с отдельными расчётами',()=>{
 const all=a.filter(q=>q.calc);assert.equal(all.length,44);
 for(const q of all){const c=q.calc;let v;switch(c.kind){case 'molar':v=mass(c.formula);break;case 'mass':v=mass(c.formula)*c.moles;break;case 'fraction':v=parse(c.formula)[c.element]*MASS[c.element]/mass(c.formula)*100;break;case 'amount':v=c.mass/mass(c.formula);break;case 'solution':v=c.part/c.total*100;break;case 'part':v=c.total/100*c.percent;break;case 'total':v=c.part/c.percent*100;break;
  default:{const k=c.eq.left.length+c.eq.right.length;let b=null;const limit=8;const search=cur=>{if(cur.length===k){if(good(c.eq,cur)&&(!b||cur.reduce((x,y)=>x+y)<b.reduce((x,y)=>x+y)))b=[...cur];return;}for(let i=1;i<=limit;i++)search([...cur,i]);};search([]);assert(b,q.id);v=c.kind==='coef'?b[c.index]:c.kind==='sumcoef'?b.reduce((x,y)=>x+y):c.amount*b[c.to]/b[c.from];}
 }assert(Math.abs(calcValue(c)-v)<1e-8,q.id);assert(Math.abs(Number(q.options[q.correct].split(/\s|%/)[0].replace(',','.'))-v)<1e-8,q.id)}
});
test('80 уравнений: независимо подсчитаны атомы и минимальные коэффициенты',()=>{assert.equal(REAKCII.length,80);assert.equal(new Set(REAKCII.map(e=>e.left.join('+')+'='+e.right.join('+'))).size,80);
 for(const e of REAKCII){assert.equal(e.expected.reduce(G),1);assert(good(e,e.expected),e.id);assert.deepEqual(balance(e),e.expected);assert(checkEquation(e,e.expected).minimal);assert(checkEquation(e,e.expected.map(x=>2*x)).balanced);assert(!checkEquation(e,e.expected.map(x=>2*x)).minimal);assert(!checkEquation(e,e.expected.map((x,i)=>x+(i===0?1:0))).balanced)}
 assert(!checkEquation(REAKCII[0],[0,1,1,1]).valid);assert(!checkEquation(REAKCII[0],[2.1,1,1,1]).valid);
});
test('Выбор без повторов; контрольные не повторяют вопросы, пока хватает банка',()=>{const p=a.slice(0,25);assert.equal(select(p,20).length,20);assert.equal(new Set(select(p,20)).size,20);const v=variants(p,5,4);assert.equal(new Set(v.flat()).size,20);assert.equal(new Set(variants(p,10,4).flat()).size,25);assert(variants(p,20,4).every(z=>new Set(z).size===20));assert.equal(new Set(variants(a,20,4).flat()).size,80);assert.throws(()=>variants(p,26,1));assert.throws(()=>variants(p,10,5))});
test('Оценки, подсчёт ошибок, таймер',()=>{assert.deepEqual([0,4,5,6,7,8,9,10].map(n=>mark(n,10)),[2,2,3,3,4,4,5,5]);assert.equal(mark(17,20),4);assert.equal(mark(18,20),5);assert.equal(mark(0,0),null);let q=a.slice(0,10);let answers=q.map(x=>x.correct);answers[2]=(answers[2]+1)%4;assert.deepEqual(result(q,answers).bad,[q[2]]);assert.equal(result(q,answers).correct,9);assert.equal(seconds(60000,59501),1);assert.equal(seconds(60000,60001),0)});
test('PDF: бланки отделены от ключей, вопросы и ответы в границах листа',()=>{const v=variants(a,20,4);const pages=controlPages(v);assert(pages.length>12);
 for(const page of [...pages,...questionPages('Все вопросы',a,true)]){for(const p of page){if(p.t===undefined)continue;assert(p.y<=278&&p.y>=12,p.t);assert(p.size>=3.2);assert(p.x>=12&&p.x+shirina(p.t,p.size,!!p.zhirno)*1.08<=198.1,p.t)}}
 assert.equal(pages.filter(p=>(p[0].t||'').startsWith('Бланк.')).length,4);assert.equal(pages.filter(p=>(p[0].t||'').startsWith('Ключ.')).length,4);
 for(let i=0;i<4;i++){let p=pages.find(p=>p[0].t==='Ключ. Химия, вариант '+(i+1));for(let j=0;j<20;j++)assert(p.some(z=>z.t===`${j+1}.  ${letters[v[i][j].correct]}`))}
});

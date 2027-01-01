import test from 'node:test';
import assert from 'node:assert/strict';
import {VERBS,NOUNS,MASS,ADJECTIVES,TIME,THEMES,LEVELS,allowed,task,series,daily,seeded,signature,isCorrect,session} from '../site/js/engine/trangl.js';
const irregular=Object.fromEntries(`read read read
write wrote written
eat ate eaten
drink drank drunk
make made made
take took taken
buy bought bought
bring brought brought
go went gone
come came come
run ran run
swim swam swum
sing sang sung
sit sat sat
stand stood stood
sleep slept slept
do did done
draw drew drawn
wear wore worn
speak spoke spoken
teach taught taught
send sent sent
build built built
drive drove driven
ride rode ridden
sell sold sold
choose chose chosen
break broke broken
cut cut cut
give gave given
find found found
tell told told
know knew known
understand understood understood
have had had
keep kept kept
forget forgot forgotten
meet met met`.split('\n').map(r=>{const [a,b,c]=r.split(' ');return [a,[b,c]]}));
const doubles=['travel','plan','stop','shop','prefer'];
const ingDouble=[...doubles,'run','swim','sit','cut','forget'];
function third(s){return s==='have'?'has':/[^aeiou]y$/.test(s)?s.slice(0,-1)+'ies':/(s|x|z|ch|sh|o)$/.test(s)?s+'es':s+'s'}
function past(s){return /[^aeiou]y$/.test(s)?s.slice(0,-1)+'ied':s.endsWith('e')?s+'d':doubles.includes(s)?s+s.at(-1)+'ed':s+'ed'}
function ing(s){return s.endsWith('ie')?s.slice(0,-2)+'ying':s.endsWith('e')&&!s.endsWith('ee')?s.slice(0,-1)+'ing':ingDouble.includes(s)?s+s.at(-1)+'ing':s+'ing'}
test('Словари и формы: независимая проверка 80 глаголов',()=>{assert(VERBS.length>=60);assert.equal(new Set(VERBS.map(v=>v.base)).size,VERBS.length);
 for(const v of VERBS){const [p,pp]=irregular[v.base]||[past(v.base),past(v.base)];assert.equal(v.past,p,v.base);assert.equal(v.pp,pp,v.base);assert.equal(v.third,third(v.base),v.base);assert.equal(v.ing,ing(v.base),v.base);assert(v.objects.length>=3);assert.equal(new Set(v.objects).size,v.objects.length);assert(LEVELS.includes(v.level))}
 assert(NOUNS.length>=120);assert(ADJECTIVES.length>=60);assert(TIME.length>=40);assert.equal(new Set(NOUNS.map(n=>n.sing)).size,NOUNS.length);assert.equal(new Set(ADJECTIVES.map(n=>n.base)).size,ADJECTIVES.length);assert.equal(new Set(TIME.map(n=>n.text)).size,TIME.length);
 assert.equal(NOUNS.find(n=>n.sing==='hour').article,'an');assert.equal(NOUNS.find(n=>n.sing==='university').article,'a');assert.equal(NOUNS.find(n=>n.sing==='child').plural,'children');assert(MASS.includes('water'));
});
test('500 случайных заданий каждой доступной темы каждого уровня',()=>{assert.equal(THEMES.length,20);const all=new Set();let count=0;
 for(const l of LEVELS)for(const t of allowed(l)){const rng=seeded(654321+THEMES.indexOf(t));for(let i=0;i<500;i++){const q=task(t.id,l,rng);count++;all.add(signature(q));assert(q.rule.length>12&&q.prompt.length>5,q.topic);assert(isCorrect(q,q.answer));assert.equal(q.topic,t.id);assert(/^[A-Z]/.test(q.solution),q.solution);assert(/[.?!]$/.test(q.solution),q.solution);assert(!JSON.stringify(q).includes('—'));assert(!/undefined|NaN/.test(q.solution));if(q.kind==='choice'||q.kind==='input'){assert.equal((q.sentence.match(/___/g)||[]).length,1);assert.equal(new Set(q.options).size,q.options.length);assert.equal(q.options.filter(x=>isCorrect(q,x)).length,1);}else if(q.kind==='order'){const w=q.answer.replace(/\.$/,'').split(' ').map(x=>x.toLowerCase());assert.deepEqual(q.tokens.map(x=>x.toLowerCase()).sort(),[...w].sort());assert.notEqual(q.tokens.join(' ').toLowerCase(),w.join(' '));assert(q.tokens.every(x=>!x.endsWith('.')));assert(isCorrect(q,w.join(' ')))}else assert.equal(q.kind,'transform')}}
 assert(count>=28000);assert(all.size>=4000);console.log('Проверено заданий:',count,'уникальных сочетаний:',all.size);
});
test('Исключения a/an, уровень и окончания',()=>{const r=seeded(890),found=new Set();for(let i=0;i<2000;i++){const q=task('articles','B1',r,'choice');if(/___ hour\b/.test(q.sentence)&&q.answer==='an')found.add('hour');if(/___ university\b/.test(q.sentence)&&q.answer==='a')found.add('university')}assert.deepEqual([...found].sort(),['hour','university']);assert.throws(()=>task('presentPerfect','A1',r));assert.equal(allowed('B1').length,20)});
test('Краткие формы, апострофы, регистр и знаки',()=>{const r=seeded(989);let hits=0;for(let i=0;i<700;i++){const q=task('negatives','B1',r),s=q.answer;assert(isCorrect(q,s.toLowerCase().replace(/[.!?]$/,'')));for(const [a,b] of [['does not','doesn’t'],['do not','don’t'],['did not','didn’t'],['is not','isn’t'],['are not','aren’t'],['have not','haven’t'],['has not','hasn’t'],['will not','won’t']])if(s.includes(a)){assert(isCorrect(q,s.replace(a,b)),s);hits++}}assert(hits>100);
 const q=task('be','A1',seeded(1),'input');assert(isCorrect(q,q.answer.toUpperCase()));assert(!isCorrect(q,'xyz'));
});
test('Дневная серия стабильна, другая дата меняет задания',()=>{const a=daily('A2',new Date(2027,0,1,1)),b=daily('A2',new Date(2027,0,1,22)),c=daily('A2',new Date(2027,0,2));assert.deepEqual(a,b);assert.notDeepEqual(a,c);assert.equal(new Set(a.map(signature)).size,10);assert.equal(series('pastSimple','A1',seeded(22)).length,10)});
test('Повтор ошибки ровно через три задания, в том числе после последнего',()=>{const qs=series('be','A1',seeded(1)),bridge=()=>task('be','A1',Math.random),s=session(qs,bridge),failed=new Map(),repeats=new Map();let a,n=0;
 while((a=s.next())&&n++<80){const r=s.check(a.type==='main'?'incorrect':a.q.answer);if(a.type==='main')failed.set(a.number,r.step);if(a.type==='retry'){assert.equal(r.step-failed.get(a.number),4);repeats.set(a.number,r.step)}}
 assert.equal(failed.size,10);assert.equal(repeats.size,10);assert.equal(s.summary().main,10);assert.equal(s.summary().correct,0);assert(s.summary().done);
});
test('Верные ответы заканчивают серию без добавлений',()=>{const qs=series('all','B1',seeded(67)),s=session(qs);let a,n=0;while((a=s.next())){assert.equal(a.type,'main');assert(s.check(a.q.answer).right);n++;if(n>10)throw Error('лишние задания')}assert.equal(n,10);assert.equal(s.summary().correct,10);assert(s.summary().done)});
test('Ошибочный повтор тоже повторяется через три других; серию можно закончить',()=>{const r=seeded(123),s=session(series('be','A1',r),()=>task('be','A1',r));let q,n=0,steps=[];while((q=s.next())&&n++<30){const fail=q.number===1&&steps.length<2;const out=s.check(fail?'incorrect':q.q.answer);if(q.number===1)steps.push(out.step)}assert.equal(steps.length,3);assert.equal(steps[1]-steps[0],4);assert.equal(steps[2]-steps[1],4);const u=session(series('be','A1',seeded(5)));u.next();u.stop();assert.equal(u.next(),null);assert(u.summary().stopped)});

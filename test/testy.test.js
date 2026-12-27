import * as engine from '../site/js/engine/testy.js';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {TESTY} from '../site/js/engine/testy-dannye.js';
import {getTest,topics,selectQuestions,readyTest,reviewPage} from '../site/js/engine/testy.js';
import {rndPosev,esc} from '../site/js/engine/okr.js';
import {listyTesty,wrapText} from '../site/js/engine/testy-list.js';
import {shirina} from '../site/js/engine/shirina.js';
import {existsSync} from 'node:fs';
test('780 исходных вопросов, 26 тем на предмет',()=>{for(const d of Object.values(TESTY)){assert.equal(d.questions.length,260);assert.equal(new Set(d.questions.map(q=>q.id)).size,260);assert.equal([1,2,3,4].reduce((n,c)=>n+topics(d.id,c).length,0),26);for(let c=1;c<=4;c++)for(const t of topics(d.id,c))assert.equal(d.questions.filter(q=>q.grade===c&&q.topic===t).length,10);}});
test('в каждой тройке ровно один ключ',()=>{for(const d of Object.values(TESTY))for(const q of d.questions){assert.equal(q.options.length,3);assert.equal(new Set(q.options).size,3);assert.equal(q.options.filter(a=>a===q.answer).length,1);}});
test('ключи распределены по А, Б, В; не всегда длиннее остальных',()=>{for(const d of Object.values(TESTY)){const counts=[0,0,0];let longest=0;for(const q of d.questions){counts[q.options.indexOf(q.answer)]++;if(q.options.every(x=>x.length<=q.answer.length)&&q.options.some(x=>x.length<q.answer.length))longest++;}assert.ok(counts.every(n=>n>=85&&n<=89));assert.ok(longest<d.questions.length*.8);}});
test('выбор темы и класса даёт 10 правильных вопросов без повторов',()=>{for(const id of Object.keys(TESTY))for(let c=1;c<=4;c++)for(const t of topics(id,c)){const q=selectQuestions(id,c,t,rndPosev(6));assert.equal(q.length,10);assert.equal(new Set(q.map(x=>x.id)).size,10);assert.ok(q.every(x=>x.grade===c&&x.topic===t));}});
test('смешанный экранный тест выбирает 10 вопросов класса',()=>{for(const id of Object.keys(TESTY))for(let c=1;c<=4;c++){const q=selectQuestions(id,c,'',rndPosev(25));assert.equal(q.length,10);assert.ok(q.every(x=>x.grade===c));assert.equal(new Set(q.map(x=>x.id)).size,10);}});
test('два готовых варианта на каждый класс, все темы и без пересечения',()=>{for(const id of Object.keys(TESTY))for(let c=1;c<=4;c++){const a=readyTest(id,c,1),b=readyTest(id,c,2);assert.equal(a.length,10);assert.equal(b.length,10);assert.ok(!a.some(q=>b.some(w=>w.id===q.id)));for(const row of [a,b])assert.equal(new Set(row.map(q=>q.topic)).size,topics(id,c).length);}});
test('печатные листы: 24 комплекта с ответами',()=>{for(const id of Object.keys(TESTY))for(let c=1;c<=4;c++)for(let v=1;v<=2;v++){const a=listyTesty(id,c,v);assert.ok(a.length>=2&&a.length<=3);assert.ok(a[0].includes('Имя:'));assert.ok(a.at(-1).includes('Ответы:'));assert.ok(a.at(-1).includes('#c2185b'));}});
test('все использованные изображения существуют',()=>{const d=getTest('testy-po-okruzhayushchemu-miru');let n=0;for(const q of d.questions)if(q.img){assert.ok(existsSync(new URL('../site/shablony/'+d.id+'/kart/'+q.img,import.meta.url)));n++;}assert.ok(n>=8);});
test('ширина переносов ограничена реальной метрикой',()=>{const s='Какой из перечисленных объектов относится к живой природе?';const a=wrapText(s,60,5.2,true);assert.ok(a.length>1);assert.ok(a.every(l=>shirina(l,5.2,true)<=60));});
test('есть ссылки на повторение известных тем',()=>{assert.equal(reviewPage('testy-po-matematike','Таблица умножения и деления'),'../tablica-umnozheniya/');assert.equal(reviewPage('testy-po-okruzhayushchemu-miru','Растения'),'../stroenie-rasteniya/');assert.equal(reviewPage('testy-po-russkomu-yazyku','Спряжение глаголов'),'../spryazhenie-glagolov/');});
test('чистый импорт страницы под Node',async()=>{await import('../site/js/testy-stranica.js');});

test('Окружающий мир – пояснения, порядок ответов и печатные ключи', () => {
  const id = 'testy-po-okruzhayushchemu-miru';
  const {questions} = getTest(id);
  const words = s => s.toLowerCase().match(/[а-яёa-z0-9]+/gu);
  for (const q of questions) {
    const known = new Set(words(q.prompt + ' ' + q.answer));
    const extra = new Set(words(q.explanation).filter(w => w.length > 2 && !known.has(w)));
    assert.ok(extra.size >= 3, 'Слишком мало новых слов в пояснении № ' + q.id);
    for (const option of q.options) wrapText(option, q.img ? 37 : 48, 4.8);
  }
  for (let i = 0; i < questions.length; i += 10) {
    const keys = questions.slice(i, i + 10).map(q => q.options.indexOf(q.answer));
    assert.equal(new Set(keys).size, 3);
    assert.ok(keys.slice(3).some((k, j) => k !== keys[j]), 'Повтор цикла А–Б–В');
  }
  for (let grade = 1; grade <= 4; grade++) {
    for (const variant of [1, 2]) {
      const pages = listyTesty(id, grade, variant);
      const key = pages.pop();
      for (const sheet of pages) {
        for (const image of sheet.matchAll(/<image [^>]* y="([\d.]+)"[^>]* height="([\d.]+)"/g)) {
          const line = sheet.slice(image.index).match(/<path d="M12 ([\d.]+)H198"/);
          assert.ok(line && Number(line[1]) > Number(image[1]) + Number(image[2]) + 0.175,
            'Разделитель задевает рисунок, класс ' + grade + ', вариант ' + variant);
        }
      }
      const rows = [...key.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map(m => m[1]).slice(2);
      const expected = readyTest(id, grade, variant).flatMap((q, i) => [
        (i + 1) + ')',
        ...wrapText('АБВ'[q.options.indexOf(q.answer)] + ') ' + q.answer, 166, 5.2, true),
        ...wrapText(q.explanation, 166, 4.8)
      ]);
      assert.deepEqual(rows, expected.map(esc));
    }
  }

  // При совместной установке с комплектом по математике и русскому сохраняем его проверки.
  if (engine.mixOptions) checkOtherSubjects();
});

function checkOtherSubjects(){
 const {mixOptions,ABC}=engine;
 const subjects=['testy-po-matematike','testy-po-russkomu-yazyku'];
{
 for(const id of subjects){
  const source=getTest(id).questions,before=JSON.stringify(source);
  const order=qs=>qs.slice().sort((a,b)=>a.id-b.id).map(q=>q.options);
  for(let c=1;c<=4;c++)for(const topic of topics(id,c)){
   const a=selectQuestions(id,c,topic,rndPosev(6)),saved=JSON.stringify(a);
   const b=selectQuestions(id,c,topic,rndPosev(25)),retry=mixOptions(a,rndPosev(33));
   assert.notDeepEqual(order(a),order(b));
   assert.notDeepEqual(order(a),order(retry));
   for(const q of [...a,...b,...retry]){
    const orig=source.find(x=>x.id===q.id);
    assert.deepEqual([...q.options].sort(),[...orig.options].sort());
    assert.equal(q.answer,orig.answer);
   }
   assert.equal(JSON.stringify(a),saved);
  }
  assert.equal(JSON.stringify(source),before);
 }
}
// Читаем именно строки напечатанных колонок, в том числе после переноса.
function rows(svg){
 return svg.split('<path ').flatMap(block=>{
  const strings=[...block.matchAll(/<text [^>]+>([^<]*)<\/text>/g)].map(m=>m[1]);
  const start=strings.findIndex(s=>/^\d+\)$/.test(s));
  return start===-1?[]:[strings.slice(start)];
 });
}
{
 for(const id of Object.keys(TESTY))for(let c=1;c<=4;c++){
  const orders=[];
  for(let v=1;v<=2;v++){
   const pages=listyTesty(id,c,v);
   assert.ok(pages.length>=2&&pages.length<=3);
   assert.ok(pages[0].includes('Имя:')&&pages.at(-1).includes('Ответы:')&&pages.at(-1).includes('#c2185b'));
   if(!subjects.includes(id))continue;
   const printed=rows(pages[0]),keys=rows(pages.at(-1)),qs=readyTest(id,c,v);
   assert.equal(pages.length,2);
   assert.equal(printed.length,10);
   assert.equal(keys.length,10);
   orders.push(qs.map((q,i)=>{
    const orig=getTest(id).questions.find(w=>w.id===q.id);
    const actual=printed[i].join(' ');
    const options=q.options.map((s,k)=>ABC[k]+') '+esc(s)).join(' ');
    assert.equal(actual,(i+1)+') '+esc(orig.prompt)+' '+options);
    const letter=ABC[q.options.indexOf(orig.answer)];
    assert.equal(keys[i].join(' '),(i+1)+') '+letter+') '+esc(orig.answer)+' '+esc(orig.explanation));
    return q.options.map(a=>orig.options.indexOf(a)).join('');
   }));
   assert.ok(new Set(orders.at(-1)).size>1);
  }
  if(subjects.includes(id))assert.notDeepEqual(orders[0],orders[1]);
 }
}
{
 const [m,r]=subjects.map(id=>getTest(id).questions);
 assert.deepEqual([m[88].prompt,m[89].prompt,m[183].answer,r[86].answer,r[196].answer],
  ['Вычисли: 28 + (20 − 8).','Вычисли: 84 − (22 + 18).','1000 мм','Сахарница','К степи́']);
 assert.match(r[51].prompt,/выпечк/);
 assert.match(r[98].explanation,/розы/);
 for(const id of subjects){
  const html=readFileSync(new URL('../site/shablony/'+id+'/index.html',import.meta.url),'utf8');
  const qs=getTest(id).questions;
  assert.ok(qs.filter(q=>q.options.indexOf(q.answer)!==(q.id-1)%3).length>100);
  for(const q of qs){
   assert.match(q.explanation,/[А-Яа-яЁё]{4,}/);
   assert.doesNotMatch(q.explanation,/^(Первое предложение|В первом предложении)|НЕ ПРОВЕРЕНО|—/);
   const size=q.prompt.startsWith('Вычисли:')?7:4.8;
   for(const a of q.options)assert.ok(wrapText(a,48,size).every(l=>shirina(l,size)<=48));
   const answer=ABC[q.options.indexOf(q.answer)]+') '+esc(q.answer);
   assert.ok(html.includes('<b>'+answer+'</b><br>'+esc(q.explanation)),id+' № '+q.id);
  }
 }
}
}

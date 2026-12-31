import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, clean, limit, pages } from '../site/js/engine/simvoly.js';

test('Пустое поле и пробельные строки', () => {
  assert.equal(analyze('').lines,0);
  const r = analyze(' \t\r\n\u00a0');
  assert.deepEqual([r.all,r.solid,r.words,r.sentences,r.lines,r.paragraphs],[4,0,0,0,2,0]);
});
test('Семья, флаг, тон кожи и составные буквы', () => {
  const r = analyze('👨‍👩‍👧‍👦🇷🇺👍🏽 е\u0308ж и\u0306');
  assert.deepEqual([r.all,r.solid,r.words,r.length],[8,6,2,2]);
});
test('Строки, абзацы и знаки конца предложения', () => {
  const r = analyze('Кто-то пришёл?!\r\n\r\nЭто я…\nПривет');
  assert.deepEqual([r.lines,r.paragraphs,r.sentences,r.words,r.longest],[4,3,3,5,'Кто-то']);
});
test('Числа, инициалы, дефис', () => {
  const r = analyze('В. П. Лесной взял 3.5 кг. Из-за туч вышло солнце.');
  assert.deepEqual([r.sentences,r.words],[2,9]);
});
test('Частота и переход к повтору', () => {
  const s = 'В лесу, лесу. В лесу тихо. Тихо!';
  const r = analyze(s);
  assert.deepEqual(r.top,[{word:'лесу',n:3},{word:'тихо',n:2}]);
  assert.deepEqual(r.repeats.map(x => s.slice(x.at,x.to)),['лесу, лесу']);
});
test('Пробелы и пустые строки', () => {
  const s = clean('  Раз\t два  \r\n \n три ','spaces');
  assert.equal(s,'Раз два\n\nтри');
  assert.equal(clean(s,'empty'),'Раз два\nтри');
});
test('Кавычки и тире', () => {
  assert.equal(clean(clean('"Лес" - это что-то. „Да“','quotes'),'dash'),'«Лес» — это что-то. «Да»');
});
test('Регистр и осторожная замена е', () => {
  assert.equal(clean('Елка ЕЖИК все','yo'),'Ёлка ЁЖИК все');
  assert.equal(clean(clean('Ёж','plain'),'upper'),'ЕЖ');
  assert.equal(clean('ЛЁД','lower'),'лёд');
});
test('Лимиты', () => {
  const r = analyze('Мы тут.');
  assert.match(limit(r,70,'all'),/Осталось 63\./);
  assert.match(limit(r,6,'solid'),/Ровно/);
  assert.match(limit(r,1,'words'),/Сверх лимита 1/);
  for (const v of ['','0','-1','2,3','1/2','9999999999']) assert.match(limit(r,v,'all'),/целое/);
});
test('Страницы и время', () => {
  const r = analyze('дом '.repeat(600));
  assert.deepEqual([r.aloud,r.silent],[300,180]);
  assert.equal(pages(3600).a4,2);
  assert.equal(pages(40000).sheets,1);
});
test('Большой текст', () => {
  const r = analyze('слон '.repeat(60000));
  assert.deepEqual([r.all,r.solid,r.top[0].n,r.repeats.length],[300000,240000,60000,8]);
});

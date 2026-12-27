import test from 'node:test';
import assert from 'node:assert/strict';
import { poisk, zadaniya, peremeshat } from '../site/js/engine/narechie.js';
import { slova, osnovy } from '../site/js/engine/narechie-slova.js';

test('600 наречий и отдельные сочетания', () => {
  assert.equal(slova.filter(x=>!x.slovo.includes(' ')).length,600);
  assert.equal(new Set(slova.map(x=>x.slovo)).size,slova.length);
  for (const {slovo:w} of slova) {
    const a = poisk(w);
    assert.equal(a.slovo,w);
    assert.ok(a.context.toLowerCase().includes(w) && a.razryad && a.vopros.endsWith('?') && a.pravila[0]);
    assert.match(w,/^[а-яё]+(?:[ -][а-яё]+)*$/);
  }
});
test('вопрос от главного слова', () => {
  for (const [w,r,v] of [['вчера','времени','когда?'],['издалека','места','откуда?'],['бегом','образа действия','как?'],['слишком','меры и степени','в какой степени?'],['сгоряча','причины','почему?'],['нарочно','цели','зачем?']]) {
    assert.deepEqual([poisk(w).razryad,poisk(w).vopros],[r,v]);
  }
});
test('пробелы, дефисы, регистр, ударение и ё', () => {
  assert.equal(poisk('  ПО Новому ').slovo,'по-новому');
  assert.equal(poisk('вдвоем').slovo,'вдвоём');
  assert.equal(poisk('наощупь').tip,'раздельно');
  assert.equal(poisk('КОЕ‑ГДЕ').tip,'через дефис');
  assert.equal(poisk('на́ право').tip,'слитно');
});
test('шесть приставок и границы правила', () => {
  for (const w of 'изредка досуха справа влево направо заново'.split(' ')) assert.equal(poisk(w).tema,'ao');
  for (const w of Object.keys(osnovy)) assert.match(poisk(w).pravila[1],/суффиксом -[ао]/);
  for (const w of ['быстро','сначала','дома','весело']) assert.equal(poisk(w).tema,null);
});
test('суффиксы после шипящих', () => {
  assert.match(poisk('хорошо').pravila.join(' '),/под ударением/);
  assert.match(poisk('певуче').pravila.join(' '),/без ударения/);
  for (const w of ['уже','ещё','позже','иначе']) assert.equal(poisk(w).tema,null);
});
test('мягкий знак и три исключения', () => {
  for (const w of ['настежь','навзничь','прочь','вскачь','сплошь']) assert.equal(poisk(w).tema,'znak');
  for (const w of ['уж','замуж','невтерпеж']) assert.match(poisk(w).pravila.join(' '),/исключение/);
  assert.equal(poisk('в полночь').tema,null);
});
test('подсказки для неизвестных слов и неверного ввода', () => {
  for (const w of ['',null,'0','−','-1','3,5','1/2','9'.repeat(150),'котёнок','<script>']) assert.ok(poisk(w).error);
  assert.equal(poisk('настеж').slovo,'настежь');
  assert.equal(poisk('справо').slovo,'справа');
  assert.equal(poisk('хороше').slovo,'хорошо');
  assert.equal(poisk('в открытую').tip,'раздельно');
});
test('уникальные задания с одним ответом', () => {
  const bank = zadaniya();
  assert.ok(bank.length>=80);
  assert.equal(new Set(bank.map(q=>q.vopros+q.pole)).size,bank.length);
  for (const q of bank) {
    assert.ok(q.h.length>15 && !q.pole.includes('*'));
    assert.equal(q.varianty.filter(x=>x===q.otvet).length,1);
    assert.equal(new Set(q.varianty).size,q.varianty.length);
  }
});
test('карточки после правок и подсказки не меняют значения', () => {
  assert.equal(poisk('сначала').razryad,'времени');
  assert.equal(poisk('кое где').slovo,'кое-где');
  assert.match(poisk('вовремя').pravila[0],/нужный момент/);
  assert.equal(poisk('в открытую').tip,'раздельно');
  assert.equal(poisk('замужь').slovo,'замуж');
  assert.equal(poisk('уже').ispravlenie,undefined);
});
test('позиция ответа меняется', () => {
  const a = ['о','а'];
  assert.deepEqual(peremeshat(a,()=>0),['а','о']);
  assert.deepEqual(peremeshat(a,()=>0.9),['о','а']);
});

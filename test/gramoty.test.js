// Грамота с именем: надписи не выходят за рамку и не наезжают друг на друга.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { layoutGramota, wrap } from '../site/js/gramota-tekst.js';
import { createDocWithFont } from '../site/js/engine/compose.js';

const file = (f) => readFileSync(new URL(`../site/${f}`, import.meta.url));
const CASES = [
  { title: 'Грамота', kind: 'Награждается', who: 'Иванова Маша', why: 'за первое место в конкурсе рисунков', from: 'Воспитатель Петрова А. В.', date: '20 декабря 2026 г.' },
  { title: 'Благодарственное письмо', kind: 'Объявляется', who: 'Константинопольская Александра Владиславовна и Константинопольский Владислав Александрович', why: 'за большую помощь в подготовке новогоднего праздника, изготовление костюмов и украшений, терпение, доброту и постоянное участие в жизни нашей группы в течение всего учебного года', from: 'Заведующая муниципальным детским садом № 125 Рождественская Е. К.', date: 'декабрь 2026' },
  { title: 'Ш'.repeat(40), kind: '', who: 'ЩЩЩЩЩЩЩЩЩЩ ЩЩЩЩЩЩЩЩЩЩ ЩЩЩЩЩЩЩЩЩЩ', why: '', from: '', date: '' },
];

test('надписи помещаются в рамку: настоящая ширина шрифта не больше места', async () => {
  const { font: plain, bold } = await createDocWithFont(file('fonts/PTSans-Regular.ttf'), file('fonts/PTSans-Bold.ttf'));
  for (const c of CASES.slice(0, 2)) {
    for (const l of layoutGramota(c)) {
      const w = (l.bold ? bold : plain).widthOfTextAtSize(l.t, l.size);
      const [a, b] = l.align === 'left' ? [l.x, l.x + w] : [l.x - w / 2, l.x + w / 2];
      assert.ok(a >= 22 && b <= 188, `«${l.t}»: ${a.toFixed(1)}–${b.toFixed(1)}`);
    }
  }
});

test('строки не наезжают друг на друга и не уходят вниз', () => {
  for (const c of CASES) {
    const ys = layoutGramota(c).filter((l) => l.align !== 'left').map((l) => [l.y - l.size * 0.72, l.y + l.size * 0.22]);
    for (let i = 1; i < ys.length; i++) assert.ok(ys[i][0] >= ys[i - 1][1], `${c.title}: строка ${i}`);
    assert.ok(ys.at(-1)[1] < 258);
  }
});

test('инициалы не отрываются от фамилии, предлог — от слова', () => {
  for (const [t, w] of [['Воспитатель Петрова А. В.', 30], ['за помощь в подготовке праздника и концерта', 40]]) {
    for (const l of wrap(t, 5.4, w, 9).lines) assert.ok(!/^\p{Lu}\.|(^|[ \u00a0])\p{Ll}{1,2}$/u.test(l), l);
  }
});

test('очень длинное слово не зацикливает разбивку', () => {
  assert.equal(wrap('а'.repeat(400), 8, 100, 1).lines.length, 1);
  assert.deepEqual(wrap('  ', 8, 100, 1).lines, []);
});

test('у каждой рамки есть PDF на один лист и картинка', async () => {
  for (const k of ['klassika', 'strogaya', 'zvezdy', 'shkola', 'sport', 'novyygod', 'vypusk', 'raskraska']) {
    assert.equal((await PDFDocument.load(file(`shablony/gramoty/fon-${k}.pdf`))).getPageCount(), 1);
    assert.ok(file(`shablony/gramoty/fon-${k}.svg`).includes('<svg'));
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  chisloStrof,
  esc,
  listyRisunkovData,
  naytiStih,
  planUcheniya,
  PROVERKA_VOPROSY,
  razbitNaStrofy,
  SHAGI_TREN,
  skl,
  skrytStroku,
  sostavitShagiRezhima,
  STIHI,
  vseStroki,
} from '../site/js/engine/vyust.js';

test('в базе 24 стихотворения всех 12 авторов без длинного тире', () => {
  assert.equal(STIHI.length, 24);
  const avtory = new Set(STIHI.map((s) => s.avtor));
  assert.equal(avtory.size, 12);
  const ids = new Set(STIHI.map((s) => s.id));
  assert.equal(ids.size, 24);
  for (const s of STIHI) {
    assert.ok(s.nazv && s.god && s.klass && s.tekst && s.kartinka, `пустые поля у ${s.id}`);
    assert.ok(s.pauzy.length >= 4, `мало пауз у ${s.id}`);
    assert.ok(s.trudnye.length >= 2, `мало трудных слов у ${s.id}`);
    assert.equal(s.tekst.includes('\u2014'), false, `длинное тире в ${s.id}`);
    assert.equal(s.kartinka.includes('\u2014'), false, `длинное тире в подсказке ${s.id}`);
  }
});

test('razbitNaStrofy делит по пустой строке и по 4 строки', () => {
  const poPustym = razbitNaStrofy('А\nБ\n\nВ\nГ\nД');
  assert.deepEqual(poPustym, [['А', 'Б'], ['В', 'Г', 'Д']]);

  const poChetyre = razbitNaStrofy('1\n2\n3\n4\n5\n6');
  assert.deepEqual(poChetyre, [['1', '2', '3', '4'], ['5', '6']]);
  assert.equal(chisloStrof('1\n2\n3\n4\n5\n6'), 2);
  assert.equal(vseStroki('А\nБ\n\nВ').length, 3);
  assert.deepEqual(razbitNaStrofy('   \n  '), []);
});

test('skrytStroku корректно работает на всех 6 шагах', () => {
  assert.equal(SHAGI_TREN.length, 6);
  const s = 'Белеет парус одинокой в тумане моря';
  assert.equal(skrytStroku(s, 1).tekst, s);

  const sh2 = skrytStroku(s, 2, 0).tekst;
  assert.ok(sh2.includes('_'), 'на шаге 2 должно быть скрыто 5-е слово');
  assert.ok(sh2.includes('Белеет') && !sh2.includes('тумане'));

  const sh3 = skrytStroku(s, 3).tekst;
  assert.ok(sh3.startsWith('Б п о'));

  const sh4 = skrytStroku(s, 4).tekst;
  assert.ok(sh4.includes('Белеет') && sh4.includes('_'));

  const sh5 = skrytStroku(s, 5).tekst;
  assert.ok(sh5.startsWith('Белеет _'));
  assert.equal(sh5.includes('парус'), false);

  const sh6 = skrytStroku(s, 6).tekst;
  assert.equal(sh6, '••••••••••');
});

test('sostavitShagiRezhima поддерживает режимы strofy, kom и konca', () => {
  const st = [['а', 'б'], ['в', 'г']];
  assert.equal(sostavitShagiRezhima(st, 'strofy').length, 2);
  assert.deepEqual(sostavitShagiRezhima(st, 'konca').map((x) => x.stroki[0]), ['в', 'а']);
  const kom = sostavitShagiRezhima(st, 'kom');
  assert.equal(kom.length, 4);
  assert.deepEqual(kom[0].stroki, ['а']);
  assert.deepEqual(kom[3].stroki, ['а', 'б', 'в', 'г']);
});

test('planUcheniya учитывает число строф и сроки без обещаний за 5 минут', () => {
  const p1 = planUcheniya('zavtra', 2);
  const p2 = planUcheniya('zavtra', 6);
  assert.ok(p2.vsegoMinut > p1.vsegoMinut);
  assert.ok(p1.shagi.some((x) => /перед сном/i.test(x.kogda)));
  assert.ok(p1.shagi.some((x) => /утром/i.test(x.kogda)));
  assert.equal(planUcheniya('3dnya', 4).shagi.length, 6);
  assert.equal(planUcheniya('nedelya', 4).shagi.length, 7);
  assert.equal(planUcheniya('zavtra', 0).strof, 1);
  assert.equal(planUcheniya('zavtra', 99).strof, 20);
});

test('skl и esc работают правильно', () => {
  assert.equal(skl(1, 'строфа', 'строфы', 'строф'), 'строфа');
  assert.equal(skl(2, 'строфа', 'строфы', 'строф'), 'строфы');
  assert.equal(skl(5, 'строфа', 'строфы', 'строф'), 'строф');
  assert.equal(skl(11, 'строфа', 'строфы', 'строф'), 'строф');
  assert.equal(esc('<a>"b"&'), '&lt;a&gt;&quot;b&quot;&amp;');
  assert.equal(naytiStih('lermontov-utes')?.nazv, 'Утёс');
  assert.equal(naytiStih('net-takogo'), null);
});

test('listyRisunkovData строит непустые листы А4 для PDF', () => {
  const l1 = listyRisunkovData('Утёс', naytiStih('lermontov-utes').tekst);
  assert.equal(l1.length, 1);
  assert.ok(l1[0].length > 10);

  const l2 = listyRisunkovData('Парус', naytiStih('lermontov-parus').tekst);
  assert.equal(l2.length, 2);
});

test('PROVERKA_VOPROSY содержит 8 вопросов с одним верным ответом', () => {
  assert.equal(PROVERKA_VOPROSY.length, 8);
  for (const q of PROVERKA_VOPROSY) {
    assert.equal(q.otvety.length, 4);
    assert.ok(q.verno >= 0 && q.verno <= 3);
    assert.ok(q.poyasnenie.length > 10);
  }
});

test('импорты страницы vyust-stranica.js совпадают с экспортами движка vyust.js', async () => {
  const src = readFileSync(new URL('../site/js/vyust-stranica.js', import.meta.url), 'utf8');
  const m = src.match(/import\s*\{([\s\S]*?)\}\s*from\s*'\.\/engine\/vyust\.js'/);
  assert.ok(m, 'не найден import из ./engine/vyust.js');
  const names = m[1].split(',').map((s) => s.trim()).filter(Boolean);
  const mod = await import('../site/js/engine/vyust.js');
  for (const name of names) {
    assert.ok(name in mod, `в engine/vyust.js нет экспорта ${name}`);
  }
});

const goloe = (s) => s.replace(/\|/g, '').replace(/ё/g, 'е').replace(/Ё/g, 'Е').replace(/\s+/g, ' ').trim();

test('паузы повторяют первые строки стиха, ласточки с запятыми', () => {
  for (const s of STIHI) {
    const stroki = vseStroki(s.tekst);
    s.pauzy.forEach((p, i) => assert.equal(goloe(p), goloe(stroki[i]), `${s.id}, строка ${i + 1}`));
  }
  assert.match(naytiStih('fet-lastochki').tekst, /Да, как сеть, мелькали/);
});

test('скрытие: ё, ударение, знаки и цифры', () => {
  assert.equal(skrytStroku('Ёлка, на́ бок – хлоп! 1812', 3).tekst, 'Ё, н б – х! 1');
  assert.equal(skrytStroku('«Ну, скорей гулять!»', 4).tekst, '«Ну, скорей ______!»');
  assert.equal(skrytStroku('«Ну, скорей гулять!»', 5).tekst, '«Ну, ______ ______!»');
  assert.equal(skrytStroku('..........', 5).tekst, '..........');
});

test('план не пишет «первые 1 строфу»', () => {
  for (const srok of ['3dnya', 'nedelya']) {
    for (let n = 1; n <= 20; n += 1) {
      const t = planUcheniya(srok, n).shagi.map((x) => x.chto).join(' ');
      assert.doesNotMatch(t, /(первые|оставшиеся) 1 /);
    }
  }
});

test('клетки: длинный текст, кегль от 4,4 мм, низ не ниже 282 мм', () => {
  const dlinnyy = Array.from({ length: 40 }, () => 'оченьдлинноесловобезпробелов'.repeat(4) + ' и ещё немного слов').join('\n');
  const L = listyRisunkovData('Очень длинное название '.repeat(8), dlinnyy);
  assert.equal(L.length, 5);
  for (const q of L.flat().filter((x) => x.t !== undefined)) {
    assert.ok(q.size >= 4.4, q.t);
    assert.ok(q.y + 0.2 * q.size <= 282, q.t);
    assert.ok(q.t.length <= 80, q.t);
  }
});

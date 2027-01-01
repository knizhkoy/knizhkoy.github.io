import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AVTORY,
  CHASTI_DOKLADA,
  CHEHOV,
  ESENIN,
  formatDvuhStiley,
  listyDoklada,
  listyRasskaza,
  minutVsluh,
  NEKRASOV,
  polnyhLet,
  poschitatSlova,
  raznicaStiley,
  razobratDatu,
  sobratDoklad,
  TOLSTOY,
  viktorinaHtml,
} from '../site/js/engine/biogp2.js';
import { shirina } from '../site/js/engine/shirina.js';
import { NABORY } from '../scripts/lib/biogp2-nabor.mjs';

const PAPKI = {
  tolstoy: 'biografiya-tolstogo',
  chehov: 'biografiya-chehova',
  nekrasov: 'biografiya-nekrasova',
  esenin: 'biografiya-esenina',
};

test('четыре писателя: полных лет посчитано верно', () => {
  assert.equal(polnyhLet(TOLSTOY), 82);
  assert.equal(polnyhLet(CHEHOV), 44);
  assert.equal(polnyhLet(NEKRASOV), 56);
  assert.equal(polnyhLet(ESENIN), 30);
});

test('разница стилей 12 дней в XIX веке, 13 в XX и 0 после 14.02.1918', () => {
  assert.equal(raznicaStiley(1828, 8), 12);
  assert.equal(raznicaStiley(1904, 7), 13);
  assert.equal(raznicaStiley(1910, 11), 13);
  assert.equal(raznicaStiley(1925, 12), 0);
  assert.equal(formatDvuhStiley(28, 8, 1828), '28 августа (9 сентября) 1828');
  assert.equal(formatDvuhStiley(7, 11, 1910), '7 (20) ноября 1910');
  assert.equal(formatDvuhStiley(17, 1, 1860), '17 (29) января 1860');
  assert.equal(formatDvuhStiley(2, 7, 1904), '2 (15) июля 1904');
  assert.equal(formatDvuhStiley(28, 11, 1821), '28 ноября (10 декабря) 1821');
  assert.equal(formatDvuhStiley(27, 12, 1877), '27 декабря 1877 (8 января 1878)');
  assert.equal(formatDvuhStiley(21, 9, 1895), '21 сентября (3 октября) 1895');
  assert.equal(formatDvuhStiley(28, 12, 1925), '28 декабря 1925');
});

test('даты рождения и смерти всех четырёх писателей согласованы в двух стилях', () => {
  for (const d of AVTORY) {
    for (const [s, god] of [[d.dataRozhd, d.rodilsya], [d.dataSmerti, d.umer]]) {
      const r = razobratDatu(s);
      assert.ok(r, `${d.id}: не разобрана дата «${s}»`);
      if (r.st) assert.equal(s, formatDvuhStiley(...r.st), `${d.id}: ${s}`);
      else assert.ok(r.nov[2] >= 1918, `${d.id}: до 1918 нужны два стиля`);
      assert.equal((r.st ?? r.nov)[2], god, `${d.id}: год`);
    }
  }
});

test('объём рассказов, таблицы, факты и ошибки в заданных границах', () => {
  for (const d of AVTORY) {
    for (const [k, a, b] of [['1-4', 100, 130], ['5-7', 250, 300], ['9', 500, 600]]) {
      const n = poschitatSlova(d.rasskazy[k]);
      assert.ok(n >= a && n <= b, `${d.id} ${k}: ${n} слов`);
      assert.ok(d.rasskazy[k].includes(d.dataRozhd), `${d.id} ${k}: нет даты рождения`);
    }
    const minRows = ['tolstoy', 'chehov'].includes(d.id) ? 22 : 18;
    assert.ok(d.tablica.length >= minRows, `${d.id}: строк в таблице ${d.tablica.length}`);
    assert.equal(d.fakty.length, 10, `${d.id}: фактов`);
    assert.equal(d.oshibki.length, 5, `${d.id}: ошибок`);
    // Нет одинаковых абзацев между рассказами одного писателя.
    const ab = ['1-4', '5-7', '9'].flatMap((k) => d.rasskazy[k].split(/\n\n+/).map((x) => x.trim()));
    assert.equal(new Set(ab).size, ab.length, `${d.id}: повторяющиеся абзацы`);
  }
});

test('викторины: 20 уникальных вопросов, 4 варианта, сбалансированные позиции, подсказка без спойлера', () => {
  for (const d of AVTORY) {
    assert.equal(new Set(d.viktorina.map((q) => q.vopros)).size, 20, d.id);
    const mesta = [0, 0, 0, 0];
    for (const q of d.viktorina) {
      assert.equal(new Set(q.otvety).size, 4, `${d.id}: повтор варианта в «${q.vopros}»`);
      assert.ok(q.podskazka && q.poyasnenie, q.vopros);
      assert.ok(!q.podskazka.toLowerCase().includes(q.otvety[q.verno].toLowerCase()), `${d.id}: подсказка выдаёт ответ «${q.vopros}»`);
      mesta[q.verno] += 1;
    }
    assert.ok(Math.min(...mesta) >= 3 && Math.max(...mesta) <= 7, `${d.id}: баланс ${mesta}`);
  }
});

test('помощник «Собрать доклад»: объём отвечает времени, план по порядку', () => {
  for (const d of AVTORY) {
    for (const klass of ['1-4', '5-7', '9']) {
      for (const m of ['1', '3', '5']) {
        const r = sobratDoklad({ geroj: d.id, klass, minuty: m });
        assert.equal(minutVsluh(r.slov, klass), Number(m), `${d.id} ${klass} ${m}: ${r.slov} слов`);
        assert.equal(r.plan.length, CHASTI_DOKLADA.length + 2);
        assert.ok(!/undefined|  /.test(r.tekst), `${d.id}: ${r.tekst}`);
      }
    }
  }
  const r = sobratDoklad({ geroj: 'tolstoy', chasti: ['final', 'semya'] });
  assert.deepEqual(r.plan, ['Вступление', 'Семья и детство', 'Последние годы', 'Вывод']);
});

test('листы PDF: строки не выходят за поля, лишние знаки убраны', () => {
  for (const d of AVTORY) {
    for (const k of ['1-4', '5-7', '9']) {
      for (const list of [
        listyRasskaza(d.imya, d.rasskazy[k], k),
        listyDoklada(sobratDoklad({ geroj: d.id, klass: k, minuty: '5' })),
      ]) {
        for (const str of list) {
          for (const q of str) {
            assert.ok(q.y <= 290, `${d.id}: y=${q.y}`);
            if (q.sleva) assert.ok(q.x + shirina(q.t, q.size, q.zhirno) <= 196, `${d.id}: ${q.t}`);
          }
        }
      }
    }
  }
  assert.ok(!JSON.stringify(listyRasskaza('Тест', 'Привет 😀 мир')).includes('😀'));
});

test('куски HTML собираются без пустых мест', () => {
  const html = AVTORY.map(viktorinaHtml).join('');
  assert.ok(!/undefined|NaN|null|\[object/.test(html));
});

test('печатные наборы: по 14 листов, полное имя папки, поля не повторяются, SVG без длинного тире', () => {
  const klyuchi = [
    ['biogp2Tolstoy', PAPKI.tolstoy],
    ['biogp2Chehov', PAPKI.chehov],
    ['biogp2Nekrasov', PAPKI.nekrasov],
    ['biogp2Esenin', PAPKI.esenin],
  ];
  for (const [k, papka] of klyuchi) {
    const q = NABORY[k];
    assert.equal(q.id, papka, `${k}: ожидалось ${papka}`);
    assert.equal(q.LISTY.length, 14, `${k}: число листов`);
    for (const pole of ['id', 'n', 't', 'alt']) {
      assert.equal(new Set(q.LISTY.map((x) => x[pole])).size, 14, `${k}: повтор ${pole}`);
    }
    for (const l of q.LISTY) {
      for (const svg of l.listy()) {
        assert.ok(!/NaN|undefined|null|\[object|\u2014/.test(svg), l.id);
      }
    }
  }
});

test('в текстах нет длинного тире, двойных пробелов, и громких слов', () => {
  const t = JSON.stringify({ TOLSTOY, CHEHOV, NEKRASOV, ESENIN }).toLowerCase();
  for (const s of ['\u2014', '  ', 'великий', 'гениальн', 'бессмертн', 'неоценим', 'внёс вклад', 'за минуту', 'за пять минут']) {
    assert.ok(!t.includes(s), `найдено запрещённое: «${s}»`);
  }
});

test('смерть Есенина описана одной нейтральной фразой без обстоятельств и версий', () => {
  const f = JSON.stringify(ESENIN).toLowerCase();
  assert.ok(ESENIN.final.includes('28 декабря 1925') && ESENIN.final.includes('Ленинграде'));
  for (const s of ['англетер', 'самоуб', 'убийств', 'повеси', 'версия', 'версии']) {
    assert.ok(!f.includes(s), `найдено недопустимое слово у Есенина: «${s}»`);
  }
});

test('таблицы: годы идут по порядку, от рождения до смерти', () => {
  for (const d of AVTORY) {
    const gody = d.tablica.map((r) => Number(r[0].slice(0, 4)));
    assert.deepEqual(gody, [...gody].sort((a, b) => a - b), d.id);
    assert.equal(gody[0], d.rodilsya, d.id);
    assert.equal(gody.at(-1), d.umer, d.id);
  }
});

test('викторины: верный ответ не выделяется длиной', () => {
  for (const d of AVTORY) {
    const n = d.viktorina.filter((q) => q.otvety.every((s, i) => i === q.verno || s.length < q.otvety[q.verno].length)).length;
    assert.ok(n <= 9, `${d.id}: верный ответ самый длинный в ${n} вопросах из 20`);
  }
});

test('Белолобый у Чехова – щенок, а не волчонок', () => {
  const q = CHEHOV.viktorina.find((x) => x.vopros.includes('Белолобый'));
  assert.equal(q.otvety[q.verno], 'Щенок');
  assert.ok(CHEHOV.rasskazy['1-4'].includes('щенка'));
});

test('листы: буквы не мельче 4,4 мм, текст не ниже 282 мм', () => {
  for (const [k, q] of Object.entries(NABORY)) {
    for (const l of q.LISTY) {
      for (const svg of l.listy()) {
        for (const m of svg.matchAll(/<text ([^>]*)>([^<]*)</g)) {
          if (m[2] === 'книжкой.рф') continue;
          const [size, y] = ['font-size', 'y'].map((a) => Number(m[1].match(new RegExp(`(?:^| )${a}="([\\d.]+)"`))[1]));
          assert.ok(size >= 4.4, `${k} ${l.id}: ${size} мм «${m[2]}»`);
          assert.ok(y <= 282, `${k} ${l.id}: низ ${y} «${m[2]}»`);
        }
      }
    }
  }
});

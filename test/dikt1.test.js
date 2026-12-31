import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import test from 'node:test';
import {
  CHETVERTI,
  ORFOGRAMMY,
  PREDL_BANK,
  SLOVA_BANK,
  TEKSTY_BANK,
  VSE_DIKTANTY,
  ZRITELNYE,
  bukvSkl,
  naytiDiktant,
  opredelitPravilo,
  oshibokSkl,
  proveritDiktant,
  razbitPredlozheniya,
  schitatSlova,
  sekSkl,
  slovaSkl,
  vybratDiktanty,
} from '../site/js/engine/dikt1.js';
import { NABORY } from '../scripts/lib/dikt1-nabor.mjs';

const nezavisimyyPodschet = (s) =>
  String(s)
    .replace(/[.,!?:;«»„“"()–—\-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;

test('размер банка: 40 слогов/слов, 40 предложений, 40 коротких текстов, 6x6 зрительных', () => {
  assert.equal(SLOVA_BANK.length, 40);
  assert.equal(PREDL_BANK.length, 40);
  assert.equal(TEKSTY_BANK.length, 40);
  assert.equal(VSE_DIKTANTY.length, 120);
  assert.equal(ZRITELNYE.length, 6);
  for (const n of ZRITELNYE) {
    assert.equal(n.predl.length, 6);
  }
});

test('нет пустых полей, дублей id и дублей текстов', () => {
  const ids = new Set();
  const teksty = new Set();
  for (const d of VSE_DIKTANTY) {
    assert.ok(d.id && d.id.trim().length > 0, `пустой id`);
    assert.ok(d.nazv && d.nazv.trim().length > 0, `пустое название у ${d.id}`);
    assert.ok(d.tekst && d.tekst.trim().length > 0, `пустой текст у ${d.id}`);
    assert.ok(['1', '2', '3', '4'].includes(d.chetvert), `неверная четверть у ${d.id}`);
    assert.ok(ORFOGRAMMY.some(([k]) => k === d.orf), `неизвестная орфограмма у ${d.id}`);
    assert.ok(!ids.has(d.id), `повтор id: ${d.id}`);
    assert.ok(!teksty.has(d.tekst), `повтор текста: ${d.id}`);
    ids.add(d.id);
    teksty.add(d.tekst);
  }
});

test('подсчёт слов совпадает с независимым и соответствует нормам 1 класса', () => {
  for (const d of VSE_DIKTANTY) {
    assert.equal(schitatSlova(d.tekst), nezavisimyyPodschet(d.tekst), d.id);
  }
  for (const d of PREDL_BANK) {
    for (const s of razbitPredlozheniya(d.tekst)) {
      const n = nezavisimyyPodschet(s);
      if (d.chetvert === '2') {
        assert.ok(n >= 2 && n <= 4, `${d.id}: ${n} слов в «${s}»`);
      } else {
        assert.ok(n >= 4 && n <= 6, `${d.id}: ${n} слов в «${s}»`);
      }
    }
  }
  for (const d of TEKSTY_BANK) {
    const n = nezavisimyyPodschet(d.tekst);
    if (d.chetvert === '4') {
      assert.ok(n >= 15 && n <= 20, `${d.id}: ${n} слов`);
    } else {
      assert.ok(n >= 8 && n <= 12, `${d.id}: ${n} слов`);
    }
  }
});

test('без длинного тире', () => {
  const vse = JSON.stringify({ CHETVERTI, ORFOGRAMMY, SLOVA_BANK, PREDL_BANK, TEKSTY_BANK, ZRITELNYE });
  assert.ok(!vse.includes('—'), 'найдено длинное тире');
});

test('фильтрация по четверти и орфограмме работает', () => {
  assert.equal(vybratDiktanty({ chetvert: 'vse', orf: 'vse' }).length, 120);
  const zhishi = vybratDiktanty({ orf: 'zhishi' });
  assert.ok(zhishi.length >= 10);
  assert.ok(zhishi.every((d) => d.orf === 'zhishi'));
  const ch4 = vybratDiktanty({ chetvert: '4' });
  assert.equal(ch4.length, 24);
  assert.equal(naytiDiktant('t-4-08').nazv, 'Лыжная прогулка');
});

test('проверка диктанта находит ошибки, пропуски и правила без процентов', () => {
  const ok = proveritDiktant('У ели живут ежи.', 'У ели живут ежи.');
  assert.equal(ok.oshibok, 0);
  assert.equal(ok.verno, 4);
  assert.ok(!ok.itog.includes('%'));

  const bad = proveritDiktant('У ели живут ежи.', 'у ели жывут ежы');
  assert.equal(bad.oshibok, 3);
  assert.ok(bad.pravila.some((p) => p.key === 'zhishi'));
  assert.ok(bad.pravila.some((p) => p.key === 'bolshaya'));
  assert.ok(!bad.itog.includes('%'));

  const pusto = proveritDiktant('У дома сад.', '   ');
  assert.equal(pusto.pusto, true);

  assert.equal(opredelitPravilo('чашка', 'чяшка'), 'chashcha');
  assert.equal(opredelitPravilo('щука', 'щюка'), 'chushchu');
  assert.equal(opredelitPravilo('дуб', 'дуп'), 'parnye');
  assert.equal(opredelitPravilo('конь', 'кон'), 'myagkiy');
});

test('окончания для слов, букв, секунд и ошибок', () => {
  assert.equal(slovaSkl(1), '1 слово');
  assert.equal(slovaSkl(3), '3 слова');
  assert.equal(slovaSkl(5), '5 слов');
  assert.equal(bukvSkl(2), '2 буквы');
  assert.equal(bukvSkl(11), '11 букв');
  assert.equal(sekSkl(4), '4 секунды');
  assert.equal(sekSkl(8), '8 секунд');
  assert.equal(oshibokSkl(1), '1 ошибка');
  assert.equal(oshibokSkl(2), '2 ошибки');
  assert.equal(oshibokSkl(5), '5 ошибок');
});

test('размеры всех файлов dikt1 меньше 300 КБ', () => {
  const fayly = [
    '../site/js/engine/dikt1.js',
    '../site/js/engine/dikt1-slova.js',
    '../site/js/engine/dikt1-teksty.js',
    '../site/js/dikt1-stranica.js',
    '../scripts/lib/dikt1-nabor.mjs',
  ];
  for (const f of fayly) {
    const sz = statSync(new URL(f, import.meta.url)).size;
    assert.ok(sz > 0 && sz < 300 * 1024, `${f}: ${sz} байт`);
  }
});

test('набор печатных листов dikt1 содержит не меньше 14 листов без повторов', () => {
  const q = NABORY.dikt1;
  assert.ok(q);
  assert.equal(q.id, 'diktanty-1-klass');
  for (const k of ['id', 'n', 't', 'alt']) {
    assert.equal(new Set(q.LISTY.map((x) => x[k])).size, q.LISTY.length, `повтор поля ${k}`);
  }
  const vsegoListov = q.LISTY.reduce((s, l) => s + l.listy().length, 0);
  assert.ok(vsegoListov >= 14, `листов: ${vsegoListov}`);
  for (const l of q.LISTY) {
    assert.ok(l.id.startsWith('diktanty-1-klass-'), l.id);
    for (const svg of l.listy()) {
      assert.ok(!/NaN|undefined|null|\[object/.test(svg), l.id);
      assert.ok(!/<ellipse/i.test(svg), `найден ellipse в ${l.id}`);
    }
  }
});

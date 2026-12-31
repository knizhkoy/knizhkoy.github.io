import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  filtrProduktov,
  peremeshatVarianty,
  raschetKormushki,
  rasskazTekst,
  sobratRasskaz,
  stranicyProekta,
} from '../site/js/engine/ptizim.js';
import {
  FAQ,
  IMENA_RAZRESHENNYE,
  KORMUSHKI,
  MESTA,
  OBRAZCY,
  OBYAVLENIYA,
  PERELETNYE_SPISOK,
  PRODUKTY,
  PTICY,
  VIKTORINA,
  VOPROSY_KLASS,
} from '../site/js/engine/ptizim-slova.js';

test('рассказ на 5, 8 и 12 предложений содержит ровно столько предложений', () => {
  assert.equal(sobratRasskaz({}, 5).length, 5);
  assert.equal(sobratRasskaz({}, 8).length, 8);
  assert.equal(sobratRasskaz({}, 12).length, 12);
});

test('500 случайных ответов без пустых мест и без undefined/null/NaN', () => {
  const kormy = ['семечки', 'овсяные хлопья', 'несолёное сало', 'ягоды рябины', 'просо'];
  for (let i = 0; i < 500; i++) {
    const raw = {
      imya: IMENA_RAZRESHENNYE[i % IMENA_RAZRESHENNYE.length],
      klass: `${(i % 4) + 1} класс`,
      mesto: MESTA[i % MESTA.length][0],
      kormushka: KORMUSHKI[i % KORMUSHKI.length].id,
      korm: kormy[i % kormy.length],
      pticy: [PTICY[i % PTICY.length].id, PTICY[(i + 3) % PTICY.length].id],
      zametil: `Наблюдение номер ${i + 1}`,
    };
    const dlina = [5, 8, 12][i % 3];
    const r = sobratRasskaz(raw, dlina, { 0: i % 3 });
    assert.equal(r.length, dlina);
    const joined = r.join(' ');
    assert.ok(joined.length > 40);
    assert.doesNotMatch(joined, /undefined|null|NaN|\[object/);
  }
});

test('разные ответы дают разные рассказы', () => {
  const a = sobratRasskaz({ imya: 'Коля', mesto: 'dvor', kormushka: 'korobka', pticy: ['sinica'] }, 8).join(' ');
  const b = sobratRasskaz({ imya: 'Лена', mesto: 'park', kormushka: 'doshchechki', pticy: ['snegir', 'sviristel'] }, 8).join(' ');
  assert.notEqual(a, b);
});

test('в списке ровно 16 зимующих птиц и ни одной перелётной', () => {
  assert.equal(PTICY.length, 16);
  const ids = new Set(PTICY.map((p) => p.id));
  assert.equal(ids.size, 16);
  for (const pt of PTICY) {
    const low = pt.name.toLowerCase();
    for (const per of PERELETNYE_SPISOK) {
      assert.equal(low.includes(per), false, `перелётная птица ${per} попала в список: ${pt.name}`);
    }
  }
});

test('ровно 40 продуктов и ни один продукт не стоит в двух списках', () => {
  assert.equal(PRODUKTY.length, 40);
  const seenId = new Set();
  const seenName = new Set();
  for (const p of PRODUKTY) {
    assert.ok(['mozhno', 'ponemnogu', 'nelzya'].includes(p.tip));
    assert.equal(seenId.has(p.id), false, `дубль id: ${p.id}`);
    assert.equal(seenName.has(p.name.toLowerCase()), false, `дубль названия: ${p.name}`);
    seenId.add(p.id);
    seenName.add(p.name.toLowerCase());
  }
  assert.equal(filtrProduktov('vse').length, 40);
  assert.equal(
    filtrProduktov('mozhno').length + filtrProduktov('ponemnogu').length + filtrProduktov('nelzya').length,
    40,
  );
});

test('викторина: по 4 уникальных варианта, без скобок и мусорных приписок', () => {
  assert.ok(VIKTORINA.length >= 10);
  for (const q of VIKTORINA) {
    assert.equal(q.v.length, 4, `не 4 варианта в вопросе: ${q.vopros}`);
    assert.ok(q.verno >= 0 && q.verno < 4);
    assert.ok(q.h && q.h.length > 15, `слабое пояснение: ${q.vopros}`);
    const norm = new Set(q.v.map((x) => x.trim().toLowerCase()));
    assert.equal(norm.size, 4, `повтор вариантов в вопросе: ${q.vopros}`);
    for (const opt of q.v) {
      assert.doesNotMatch(opt, /\(|\)/, `скобки в варианте ответа: ${opt}`);
      assert.doesNotMatch(opt, /неверно|ошибка|неподходящ/i, `мусорная приписка в варианте: ${opt}`);
      assert.ok(opt.trim().length >= 3);
    }
    const per = peremeshatVarianty(q, 1);
    assert.equal(per.filter((x) => x.verno).length, 1);
  }
});

test('все кормушки возвращают детали, размеры и материалы', () => {
  for (const id of ['korobka', 'butylka', 'doshchechki']) {
    const k = raschetKormushki(id);
    assert.equal(k.id, id);
    assert.ok(k.detali.length >= 4);
    assert.ok(k.shagi.length >= 4);
    assert.ok(k.bezopasnost.toLowerCase().includes('взрослый'));
  }
});

test('разделы заполнены: 8 образцов, 12 вопросов класса, 6 объявлений, 6 FAQ', () => {
  assert.equal(OBRAZCY.length, 8);
  assert.equal(VOPROSY_KLASS.length, 12);
  assert.equal(OBYAVLENIYA.length, 6);
  assert.equal(FAQ.length, 6);
});

test('7 страниц проекта А4 строятся без undefined, null и NaN', () => {
  const pages = stranicyProekta({ imya: 'Коля', klass: '2 класс' }, false);
  assert.equal(pages.length, 7);
  for (const p of pages) {
    assert.ok(p.length > 5);
    const s = JSON.stringify(p);
    assert.doesNotMatch(s, /undefined|NaN|"null"/);
  }
  const txt = rasskazTekst({ imya: 'Лена' }, 5);
  assert.ok(txt.includes('Лена'));
});

test('в файлах движка и словарей нет длинного тире', () => {
  for (const f of ['site/js/engine/ptizim.js', 'site/js/engine/ptizim-slova.js']) {
    const src = readFileSync(f, 'utf8');
    assert.equal(src.includes('—'), false, `найдено длинное тире в ${f}`);
  }
});

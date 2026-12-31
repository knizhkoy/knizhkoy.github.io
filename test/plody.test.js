// Проверки страницы «Виды плодов растений»: словари, дубли, определитель, поиск, схемы, HTML и карточка подключения.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  najtiRastenie,
  norm,
  opredelit,
  RASTENIYA,
  risunokPloda,
  svodka,
  TIPY,
  TIP_PO_ID,
  VOPROSY_TRENAZHER,
  voprosyTrenazhera,
} from '../site/js/engine/plody.js';
import { NABORY, PROV_VOPROSY } from '../scripts/lib/plody-nabor.mjs';

test('словарь растений: больше 100, без дублей, все типы существуют', () => {
  assert.ok(RASTENIYA.length >= 100, `растений: ${RASTENIYA.length}`);
  const names = RASTENIYA.map((r) => norm(r.name));
  assert.equal(new Set(names).size, names.length, 'есть дубли в названиях растений');
  for (const r of RASTENIYA) {
    assert.ok(TIP_PO_ID[r.tip], `неизвестный тип ${r.tip} у ${r.name}`);
    assert.ok(r.pochemu && r.pochemu.length > 10, `короткое пояснение у ${r.name}`);
  }
  const s = svodka();
  assert.equal(s.vsegoTipov, 12);
  assert.equal(s.sochnyhTipov, 5);
  assert.equal(s.suhihTipov, 7);
});

test('ботанические факты ключевых растений верны', () => {
  const check = [
    ['томат', 'yagoda', 'сочный', 'много'],
    ['вишня', 'kostyanka', 'сочный', 'одно'],
    ['яблоня', 'yabloko', 'сочный', 'много'],
    ['апельсин', 'pomeranec', 'сочный', 'много'],
    ['арбуз', 'tykvina', 'сочный', 'много'],
    ['огурец', 'tykvina', 'сочный', 'много'],
    ['горох', 'bob', 'сухой', 'много'],
    ['капуста', 'struchok', 'сухой', 'много'],
    ['мак', 'korobochka', 'сухой', 'много'],
    ['пшеница', 'zernovka', 'сухой', 'одно'],
    ['подсолнечник', 'semyanka', 'сухой', 'одно'],
    ['лещина', 'oreh', 'сухой', 'одно'],
    ['клён', 'krylatka', 'сухой', 'одно'],
    ['земляника', 'oreh', 'сухой', 'много'],
    ['малина', 'kostyanka', 'сочный', 'много'],
  ];
  for (const [name, tip, sok, semena] of check) {
    const r = najtiRastenie(name);
    assert.equal(r.status, 'naydeno', name);
    assert.equal(r.item.tip, tip, `${name}: тип`);
    assert.equal(r.item.sok, sok, `${name}: сочный/сухой`);
    assert.equal(r.item.semena, semena, `${name}: семян`);
  }
});

test('банк тренажёра: не меньше 80 вопросов, без повторов, все категории есть', () => {
  assert.ok(VOPROSY_TRENAZHER.length >= 80, `вопросов: ${VOPROSY_TRENAZHER.length}`);
  const qs = VOPROSY_TRENAZHER.map((q) => norm(q.q));
  assert.equal(new Set(qs).size, qs.length, 'есть повторяющиеся вопросы в тренажёре');
  for (const q of VOPROSY_TRENAZHER) {
    assert.ok(q.v.length >= 2 && q.verno >= 0 && q.verno < q.v.length, q.id);
    assert.ok(q.h && q.h.length > 8, `нет пояснения у ${q.id}`);
  }
  for (const kat of ['tip', 'sok', 'sem', 'vskr', 'raspr']) {
    assert.ok(VOPROSY_TRENAZHER.some((q) => q.kat === kat), `нет категории ${kat}`);
  }
});

test('вопросы листа не повторяют вопросы тренажёра', () => {
  const trSet = new Set(VOPROSY_TRENAZHER.map((q) => norm(q.q)));
  const sheetQs = PROV_VOPROSY.map(([q]) => norm(q));
  assert.equal(new Set(sheetQs).size, sheetQs.length, 'повторы внутри PROV_VOPROSY');
  for (const sq of sheetQs) {
    assert.ok(!trSet.has(sq), `вопрос листа повторяет тренажёр: ${sq}`);
  }
});

test('определитель приводит ко всем 12 видам плодов', () => {
  const marshruty = [
    [{ sok: 'сочный', semena: 'одно' }, 'kostyanka'],
    [{ sok: 'сочный', semena: 'много', osob: 'myakot' }, 'yagoda'],
    [{ sok: 'сочный', semena: 'много', osob: 'kamery' }, 'yabloko'],
    [{ sok: 'сочный', semena: 'много', osob: 'dolki' }, 'pomeranec'],
    [{ sok: 'сочный', semena: 'много', osob: 'korka' }, 'tykvina'],
    [{ sok: 'сухой', vskr: 'вскрывается', osob: 'stvorki' }, 'bob'],
    [{ sok: 'сухой', vskr: 'вскрывается', osob: 'peregorodka' }, 'struchok'],
    [{ sok: 'сухой', vskr: 'вскрывается', osob: 'korob' }, 'korobochka'],
    [{ sok: 'сухой', vskr: 'не вскрывается', osob: 'sros' }, 'zernovka'],
    [{ sok: 'сухой', vskr: 'не вскрывается', osob: 'svobodno' }, 'semyanka'],
    [{ sok: 'сухой', vskr: 'не вскрывается', osob: 'tverdo' }, 'oreh'],
    [{ sok: 'сухой', vskr: 'не вскрывается', osob: 'krylo' }, 'krylatka'],
  ];
  for (const [vxod, zhdem] of marshruty) {
    const r = opredelit(vxod);
    assert.equal(r.gotov, true);
    assert.equal(r.tip, zhdem);
  }
});

test('поиск обрабатывает ё/е, синонимы, пустой и неизвестный ввод', () => {
  assert.equal(najtiRastenie('Клен').item.name, 'клён');
  assert.equal(najtiRastenie('помидор').item.name, 'томат');
  assert.equal(najtiRastenie('подсолнух').item.name, 'подсолнечник');
  assert.equal(najtiRastenie('   ').status, 'pusto');
  assert.equal(najtiRastenie('несуществующийцветок').status, 'net');
});

test('SVG-схемы всех 12 плодов собираются без NaN и undefined', () => {
  for (const t of TIPY) {
    const svg = risunokPloda(t.id);
    assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), t.id);
    assert.ok(!/NaN|undefined|null|\[object/.test(svg), `ошибка в SVG ${t.id}`);
  }
});

test('выборка тренажёра без дублей', () => {
  const sample = voprosyTrenazhera('vse', 20);
  assert.equal(sample.length, 20);
  assert.equal(new Set(sample.map((q) => q.id)).size, 20);
});

test('страница vidy-plodov: якоря, title, description, отсутствие дублей id', () => {
  const html = readFileSync('site/shablony/vidy-plodov/index.html', 'utf8');
  const title = html.match(/<title>(.*?) \| Книжкой<\/title>/)?.[1] ?? '';
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  assert.ok(title.length > 0 && title.length <= 60, `title: ${title.length}`);
  assert.ok(desc.length >= 140 && desc.length <= 160, `description: ${desc.length}`);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'повторяющиеся id в HTML');
  const idSet = new Set(ids);
  for (const m of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(idSet.has(m[1]), `битый якорь #${m[1]}`);
  }
});


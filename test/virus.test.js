import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as virusEngine from '../site/js/engine/virus.js';

const {
  chastiVirusa,
  ETAPY_FAGA,
  etapPoNomeru,
  kartaRazbora,
  opisatChast,
  POR_VIRUSOV,
  predydushchiyEtap,
  risunokEtapa,
  risunokVirusa,
  sleduyushchiyEtap,
  SRAVNENIE_TABLICA,
  STROENIE_TABLICA,
  TEMY_TRENAZHERA,
  VIRUSY,
  VOPROSY_TRENAZHERA,
  vzyatVoprosy,
} = virusEngine;

test('три вируса имеют части и описания', () => {
  assert.deepEqual(POR_VIRUSOV, ['fag', 'gripp', 'vtm']);
  for (const id of POR_VIRUSOV) {
    const v = VIRUSY[id];
    assert.ok(v && v.nazv && v.razmer && v.genom);
    assert.ok(chastiVirusa(id).length >= 2);
    for (const c of chastiVirusa(id)) {
      assert.equal(opisatChast(id, c.id).nazv, c.nazv);
      assert.ok(c.rol.length > 10);
    }
  }
});

test('этапы размножения бактериофага ограничены 1..4', () => {
  assert.equal(ETAPY_FAGA.length, 4);
  assert.equal(predydushchiyEtap(1), 1);
  assert.equal(predydushchiyEtap(3), 2);
  assert.equal(sleduyushchiyEtap(4), 4);
  assert.equal(sleduyushchiyEtap(2), 3);
  assert.equal(etapPoNomeru(0).n, 1);
  assert.equal(etapPoNomeru(9).n, 4);
});

test('SVG схем вирусов и этапов без NaN и undefined', () => {
  for (const id of POR_VIRUSOV) {
    for (const c of chastiVirusa(id)) {
      const svg = risunokVirusa(id, c.id);
      assert.ok(svg.startsWith('<svg') && svg.includes('</svg>'));
      assert.ok(!/NaN|undefined|null/.test(svg));
      assert.ok(svg.includes(`data-chast="${c.id}"`));
    }
  }
  for (let n = 1; n <= 4; n++) {
    const svg = risunokEtapa(n);
    assert.ok(svg.startsWith('<svg') && svg.includes('</svg>'));
    assert.ok(!/NaN|undefined|null/.test(svg));
  }
});

test('в тренажёре не меньше 60 уникальных вопросов по всем темам', () => {
  assert.ok(VOPROSY_TRENAZHERA.length >= 60);
  const ids = new Set(VOPROSY_TRENAZHERA.map((q) => q.id));
  const texts = new Set(VOPROSY_TRENAZHERA.map((q) => q.v));
  assert.equal(ids.size, VOPROSY_TRENAZHERA.length);
  assert.equal(texts.size, VOPROSY_TRENAZHERA.length);
  for (const [tema] of TEMY_TRENAZHERA) {
    if (tema === 'vse') continue;
    assert.ok(VOPROSY_TRENAZHERA.some((q) => q.tema === tema), `нет вопросов по теме ${tema}`);
  }
});

test('vzyatVoprosy возвращает ровно один верный ответ на вопрос', () => {
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const spisok = vzyatVoprosy('vse', 12, rand);
  assert.equal(spisok.length, 12);
  for (const q of spisok) {
    assert.equal(q.varianty.filter((x) => x.verno).length, 1);
    assert.ok(q.varianty.length >= 3);
  }
  const karta = kartaRazbora(spisok[0]);
  assert.ok(karta.includes(spisok[0].o[spisok[0].ok]));
});

test('таблицы узкие (не больше 3 колонок)', () => {
  for (const row of STROENIE_TABLICA) assert.equal(row.length, 3);
  for (const row of SRAVNENIE_TABLICA) assert.equal(row.length, 3);
});

test('научные факты: ДНК/РНК, нм, Ивановский 1892, антибиотики', () => {
  const ivan = VOPROSY_TRENAZHERA.find((q) => q.id === 'u2');
  assert.equal(ivan.o[ivan.ok], '1892');
  const ab = VOPROSY_TRENAZHERA.find((q) => q.id === 't3');
  assert.equal(ab.o[ab.ok], 'На бактерии');
  const both = VOPROSY_TRENAZHERA.find((q) => q.id === 'c14');
  assert.match(both.o[both.ok], /Нет/);
});

test('браузерный скрипт совместим со старым Safari и без сети/хранилища', () => {
  const src = readFileSync('site/js/virus-stranica.js', 'utf8');
  assert.ok(!/localStorage|sessionStorage|cookie|fetch\(|XMLHttpRequest|\(\?<=|:has\(|structuredClone/.test(src));
  const imp = src.match(/import\s+\{([^}]+)\}\s+from\s+'\.\/engine\/virus\.js'/);
  assert.ok(imp);
  const names = imp[1].split(',').map((s) => s.trim()).filter(Boolean);
  for (const n of names) {
    assert.ok(n in virusEngine, `движок virus.js не экспортирует ${n}`);
  }
});

test('собранная страница virusy/index.html корректна', () => {
  const html = readFileSync('site/shablony/virusy/index.html', 'utf8');
  assert.ok(html.includes('id="virus"'));
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  assert.ok(desc.length >= 140 && desc.length <= 160, `длина description: ${desc.length}`);
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1].replace(' | Книжкой', '') ?? '';
  assert.ok(title.length <= 60, `длина title: ${title.length}`);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'есть повторяющиеся id');
  const idSet = new Set(ids);
  for (const m of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(idSet.has(m[1]), `якорь #${m[1]} не найден на странице`);
  }
});

test('задания на листах и в тренажёре не повторяются', () => {
  const listSrc = readFileSync('scripts/lib/virus-nabor.mjs', 'utf8');
  assert.ok(!listSrc.includes('книжкой.рф'), 'адрес сайта добавляет общий сборщик');
  for (const q of VOPROSY_TRENAZHERA) {
    assert.ok(!listSrc.includes(q.v), `вопрос тренажёра повторился на листе: ${q.v}`);
  }
});

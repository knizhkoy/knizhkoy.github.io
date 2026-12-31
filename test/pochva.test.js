import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as pochva from '../site/js/engine/pochva.js';
import { NABORY } from '../scripts/lib/pochva-nabor.mjs';

const norm = (s) => String(s).toLowerCase().replace(/[^а-яёa-z0-9]+/g, ' ').trim();

test('состав почвы в сумме равен 100 %', () => {
  const manual = 45 + 25 + 25 + 5;
  assert.equal(pochva.summaSostava(), manual);
  assert.equal(manual, 100);
});

test('все 5 слоёв, 4 опыта, 6 видов почв и 5 групп жителей заполнены', () => {
  assert.equal(pochva.SLOI.length, 5);
  assert.equal(pochva.OPYTY.length, 4);
  assert.equal(pochva.VIDY_POCHV.length, 6);
  assert.equal(pochva.ZHITELI.length, 5);
  const heating = pochva.OPYTY.filter((o) => o.id !== 'voda');
  assert.ok(heating.every((o) => o.vzroslyy === true), 'опыты с нагреванием должны отмечать взрослого');
});

test('тренажёр: не меньше 60 уникальных вопросов по всем 6 темам', () => {
  assert.ok(pochva.VOPROSY.length >= 60, `вопросов ${pochva.VOPROSY.length}`);
  const texts = pochva.VOPROSY.map((q) => norm(q.vopros));
  assert.equal(new Set(texts).size, texts.length, 'найдены повторяющиеся вопросы в тренажёре');
  const expectedTemy = ['sostav', 'zhivoe', 'opyt', 'plodorodie', 'zhiteli', 'vidy'];
  for (const t of expectedTemy) {
    assert.ok(pochva.VOPROSY.some((q) => q.tema === t), `нет вопросов по теме ${t}`);
  }
});

test('нет пересечений вопросов тренажёра и проверочного листа', () => {
  const trSet = new Set(pochva.VOPROSY.map((q) => norm(q.vopros)));
  for (const [q] of pochva.LIST_ZADANIYA) {
    assert.ok(!trSet.has(norm(q)), `пересечение с листом: ${q}`);
  }
});

test('vzyatVoprosy возвращает нужное число без повторов и variantyVoprosa даёт 1 верный из 3', () => {
  const batch = pochva.vzyatVoprosy('vse', 15, () => 0.37);
  assert.equal(batch.length, 15);
  assert.equal(new Set(batch.map((q) => q.id)).size, 15);
  for (const q of pochva.VOPROSY) {
    const v = pochva.variantyVoprosa(q, () => 0.5);
    assert.equal(v.length, 3);
    assert.equal(v.filter((x) => x.verno).length, 1);
  }
});

test('SVG-рисунки валидны и без NaN/undefined/null', () => {
  for (const [name, svg] of [
    ['razrez', pochva.svgRazrez('a1')],
    ['razrez-print', pochva.svgRazrez('a1', { dlyaPechati: true })],
    ['diagramma', pochva.svgDiagramma()],
    ['treugolnik', pochva.svgTreugolnik()],
  ]) {
    assert.ok(svg.startsWith('<svg') && svg.includes('</svg>'), `${name} невалиден`);
    assert.ok(!/NaN|undefined|null|\[object/.test(svg), `${name} содержит мусор`);
  }
});

test('все импорты pochva-stranica.js есть в экспорте движка', () => {
  const src = readFileSync(new URL('../site/js/pochva-stranica.js', import.meta.url), 'utf8');
  const m = src.match(/import\s*\{([^}]+)\}\s*from\s*'\.\/engine\/pochva\.js'/);
  assert.ok(m, 'не найден import из ./engine/pochva.js');
  const names = m[1].split(',').map((s) => s.trim()).filter(Boolean);
  for (const n of names) {
    assert.ok(n in pochva, `в pochva.js нет экспорта ${n}`);
  }
});

test('6 наборов листов А4, уникальные id/n/t/alt, без адреса сайта внутри контента', () => {
  const q = NABORY.pochva;
  assert.ok(q, 'нет NABORY.pochva');
  assert.equal(q.LISTY.length, 6);
  for (const k of ['id', 'n', 't', 'alt']) {
    assert.equal(new Set(q.LISTY.map((x) => x[k])).size, q.LISTY.length, `повтор поля ${k}`);
  }
  for (const l of q.LISTY) {
    for (const svg of l.listy()) {
      assert.equal(svg.split('книжкой.рф').length, 2, `адрес сайта один раз: ${l.id}`);
      assert.ok(!/NaN|undefined|null|\[object/.test(svg), `мусор в ${l.id}`);
    }
  }
});

test('собранная страница: title, description 140–160, уникальные id и рабочие якоря', () => {
  const html = readFileSync(new URL('../site/shablony/sostav-pochvy/index.html', import.meta.url), 'utf8');
  const title = html.match(/<title>([^<]+)<\/title>/)[1].replace(/\s*\|\s*Книжкой$/, '');
  assert.ok(title.length <= 60, `длинный title: ${title.length}`);
  const desc = html.match(/<meta name="description" content="([^"]*)"/)[1];
  assert.ok(desc.length >= 140 && desc.length <= 160, `description ${desc.length} знаков`);

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'есть повторяющиеся id на странице');
  assert.ok(ids.includes('pochva'), 'нет контейнера #pochva');

  const hrefs = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  for (const h of hrefs) {
    assert.ok(ids.includes(h), `битый якорь #${h}`);
  }
});


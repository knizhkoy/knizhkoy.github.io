// Календарь: нерабочие дни 2027 по производственному календарю и сборка листов.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { daysOff, monthWeeks, makeCalendar } from '../site/js/engine/calendar.js';

test('2027: праздники, переносы по постановлению № 1187 и праздники, выпавшие на выходные', () => {
  const off = daysOff(2027);
  for (const k of ['01-01', '01-08', '01-09', '01-10', '02-22', '02-23', '03-08', '05-01', '05-03', '05-09', '05-10', '06-12', '06-14', '11-04', '11-05', '12-31']) {
    assert.ok(off.has(k), `${k} — выходной`);
  }
  for (const k of ['01-11', '02-20', '03-09', '05-04', '05-11', '06-15', '11-03', '12-30']) assert.ok(!off.has(k), `${k} — рабочий`);
  assert.equal(365 - off.size, 247, 'рабочих дней в 2027 — 247');
});

test('недели месяца: январь 2027 начинается с пятницы', () => {
  const w = monthWeeks(2027, 0);
  assert.deepEqual(w[0], [null, null, null, null, 1, 2, 3]);
  assert.equal(w.flat().filter(Boolean).length, 31);
  assert.equal(monthWeeks(2027, 1).length, 4); // февраль 2027 — ровно 4 недели с понедельника
});

test('календарь: на год — 1 лист А4, по месяцам — 12', async () => {
  const fonts = join(import.meta.dirname, '..', 'site', 'fonts');
  const fontBytes = readFileSync(join(fonts, 'PTSans-Regular.ttf'));
  const boldBytes = readFileSync(join(fonts, 'PTSans-Bold.ttf'));
  for (const [kind, n] of [['year', 1], ['months', 12]]) {
    const doc = await PDFDocument.load(await makeCalendar({ fontBytes, boldBytes, kind }));
    assert.equal(doc.getPageCount(), n);
    assert.deepEqual(Object.values(doc.getPage(0).getSize()).map((v) => Math.round((v * 25.4) / 72)), [210, 297]);
  }
});
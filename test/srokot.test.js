import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  dneySlovom,
  formatRu,
  moiSroki,
  perenosSroka,
  rabochiyDen,
  sdelatIcs,
  srokiMesyaca,
  vseSroki2027,
} from '../site/js/engine/srokot.js';

test('в справочнике не меньше 40 записей и у каждой заполнены поля', () => {
  const list = vseSroki2027();
  assert.ok(list.length >= 40, `ожидалось >= 40 записей, получено ${list.length}`);
  for (const z of list) {
    assert.ok(z.id && z.chto && z.kto && z.period && z.srokZakon && z.srokFakt && z.kuda && z.osnovanie && z.provereno);
  }
});

test('все переносы в справочнике совпадают с расчётом движка', () => {
  for (const z of vseSroki2027()) {
    const r = perenosSroka(z.srokZakon, z.tipSroka);
    assert.equal(r.itog, z.srokFakt, `ошибка переноса для ${z.id}: ${z.srokZakon}`);
  }
});

test('производственный календарь РФ на 2027 год (Постановление № 1187)', () => {
  assert.equal(rabochiyDen('2027-01-08'), false);
  assert.equal(rabochiyDen('2027-01-10'), false);
  assert.equal(rabochiyDen('2027-01-11'), true);
  assert.equal(rabochiyDen('2027-02-20'), true);
  assert.equal(rabochiyDen('2027-02-22'), false);
  assert.equal(rabochiyDen('2027-02-23'), false);
  assert.equal(rabochiyDen('2027-05-03'), false);
  assert.equal(rabochiyDen('2027-05-10'), false);
  assert.equal(rabochiyDen('2027-06-14'), false);
  assert.equal(rabochiyDen('2027-11-05'), false);
  assert.equal(rabochiyDen('2027-12-30'), true);
  assert.equal(rabochiyDen('2027-12-31'), false);
});

test('правило переноса 28–31 декабря: налоги назад, прочее вперёд', () => {
  const nalog = perenosSroka('31.12.2027', 'nalog');
  assert.equal(nalog.itog, '2027-12-30');
  assert.equal(nalog.nazad, true);

  const prochee = perenosSroka('31.12.2027', 'prochee');
  assert.equal(prochee.nazad, false);
  assert.equal(prochee.perenesen, true);
  assert.ok(prochee.itog > '2027-12-31');
});

test('обычные переносы 2027 года на следующий рабочий день', () => {
  assert.equal(perenosSroka('25.04.2027', 'prochee').itog, '2027-04-26');
  assert.equal(perenosSroka('28.03.2027', 'nalog').itog, '2027-03-29');
  assert.equal(perenosSroka('03.05.2027', 'prochee').itog, '2027-05-04');
  assert.equal(perenosSroka('25.12.2027', 'prochee').itog, '2027-12-27');
});

test('некорректная дата и чужой год дают понятную ошибку', () => {
  assert.ok(perenosSroka('32.01.2027').oshibka);
  assert.ok(perenosSroka('25.04.2026').oshibka);
  assert.ok(perenosSroka('').oshibka);
});

test('все комбинации режима и работников дают непустой список без чужих отчётов', () => {
  for (const kto of ['ip', 'ooo']) {
    for (const rezhim of ['usn_d', 'usn_dr', 'osno', 'patent', 'npd']) {
      for (const rab of [false, true]) {
        for (const nds of [false, true]) {
          const { spisok, vsego } = moiSroki({ kto, rezhim, rab, nds });
          assert.ok(vsego > 0, `пустой список: ${kto} ${rezhim} rab=${rab} nds=${nds}`);
          if (rezhim === 'npd') {
            assert.ok(spisok.every((z) => z.rezhim.includes('npd')));
          } else if (!rab) {
            assert.ok(!spisok.some((z) => z.id === 'rsv-2026' || z.id === '6ndfl-2026'));
          }
          if (kto === 'ip' && rezhim === 'usn_d' && !rab && !nds) {
            assert.ok(!spisok.some((z) => z.id === 'buh-2026' || z.id === 'usn-ooo-2026'));
            assert.ok(spisok.some((z) => z.id === 'usn-ip-2026'));
          }
        }
      }
    }
  }
});

test('генерация .ics содержит VCALENDAR, VALARM за 3 дня и CRLF', () => {
  const { spisok } = moiSroki({ kto: 'ip', rezhim: 'usn_d', rab: false, nds: false });
  const ics = sdelatIcs(spisok);
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(ics.includes('BEGIN:VALARM\r\n'));
  assert.ok(ics.includes('TRIGGER:-P3D\r\n'));
  assert.ok(ics.trimEnd().endsWith('END:VCALENDAR'));
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, spisok.length);
});

test('выборка по месяцам отсортирована и содержит январские сроки', () => {
  const yan = srokiMesyaca(1);
  assert.ok(yan.length >= 8);
  for (let i = 1; i < yan.length; i++) {
    assert.ok(yan[i - 1].srokFakt <= yan[i].srokFakt);
  }
  assert.equal(formatRu('2027-01-25'), '25.01.2027');
});

test('склонение слова «день» и отсутствие длинного тире', () => {
  assert.equal(dneySlovom(1), '1\u00a0день');
  assert.equal(dneySlovom(2), '2\u00a0дня');
  assert.equal(dneySlovom(5), '5\u00a0дней');
  assert.equal(dneySlovom(11), '11\u00a0дней');
  assert.equal(dneySlovom(21), '21\u00a0день');

  const slova = readFileSync(new URL('../site/js/engine/srokot-slova.js', import.meta.url), 'utf8');
  const dvizh = readFileSync(new URL('../site/js/engine/srokot.js', import.meta.url), 'utf8');
  assert.equal(slova.includes('\u2014'), false, 'в srokot-slova.js найдено длинное тире');
  assert.equal(dvizh.includes('\u2014'), false, 'в srokot.js найдено длинное тире');
});

// Тесты движка транспортного налога: 500 случайных проверок вторым способом,
// 15 ручных случаев, границы 15-го и 16-го числа, доли, кВт, округление и крайние значения.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  divRound,
  dvaGodaProdazha,
  fmtDrob,
  fmtRub,
  formaMes,
  kvtVLs,
  lsVKvt,
  mesyacyVladeniya,
  okruglDoRublya,
  parseChislo,
  proveritUvedomlenie,
  raschetNaloga,
  sravnitMoshchnost,
  srokUplaty,
} from '../site/js/engine/transp.js';
import { REGIONY, VIDY_TS } from '../site/js/engine/transp-slova.js';

let seed = 42;
const rand = (n) => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return Math.floor((seed / 2147483648) * n);
};

test('15 случаев, решённых вручную', () => {
  const cases = [
    [{ regionKod: '77', moshchnost: '100', mesyacy: 12, god: 2026 }, 140000n],
    [{ regionKod: '77', moshchnost: '101', mesyacy: 12, god: 2026 }, 313100n],
    [{ regionKod: '77', moshchnost: '120', mesyacy: 12, god: 2026 }, 372000n],
    [{ regionKod: '77', moshchnost: '150', mesyacy: 12, god: 2026 }, 525000n],
    [{ regionKod: '77', moshchnost: '200', mesyacy: 12, god: 2026 }, 1000000n],
    [{ regionKod: '77', moshchnost: '250', mesyacy: 12, god: 2026 }, 1875000n],
    [{ regionKod: '77', moshchnost: '300', mesyacy: 12, god: 2026 }, 4500000n],
    [{ regionKod: '78', moshchnost: '100', mesyacy: 12, god: 2026 }, 240000n],
    [{ regionKod: '50', moshchnost: '100', mesyacy: 12, god: 2026 }, 140000n],
    [{ regionKod: '50', moshchnost: '100', mesyacy: 12, god: 2027 }, 150000n],
    [{ regionKod: '23', moshchnost: '140', mesyacy: 6, god: 2026 }, 175000n],
    [{ regionKod: '77', moshchnost: '120', mesyacy: 1, god: 2026 }, 31000n],
    [{ regionKod: '77', moshchnost: '120', mesyacy: 12, dolya: '1/2', god: 2026 }, 186000n],
    [{ regionKod: '77', moshchnost: '120', mesyacy: 12, koef: 3, god: 2026 }, 1116000n],
    [{ regionKod: 'svoya', svoyaStavka: '25', moshchnost: '110', mesyacy: 12, god: 2026 }, 275000n],
  ];
  for (const [params, expectedKop] of cases) {
    const r = raschetNaloga(params);
    assert.ok(!r.oshibka, `Ошибка для ${JSON.stringify(params)}: ${r.oshibka}`);
    assert.equal(r.itogKop, expectedKop, `${JSON.stringify(params)}: ${r.itogKop} !== ${expectedKop}`);
  }
});

test('500 случайных случаев: сверка независимым способом', () => {
  const regList = REGIONY.filter((r) => r.stavki);
  for (let i = 0; i < 500; i++) {
    const reg = regList[rand(regList.length)];
    const ls = 20 + rand(380);
    const mes = 1 + rand(12);
    const koef = rand(5) === 0 ? 3 : 1;
    const dolyaList = ['1', '1/2', '1/3', '2/3', '1/4'];
    const dolyaStr = dolyaList[rand(dolyaList.length)];
    const dolyaMap = { '1': 1, '1/2': 0.5, '1/3': 1 / 3, '2/3': 2 / 3, '1/4': 0.25 };
    const god = 2025 + rand(3);

    const r = raschetNaloga({
      regionKod: reg.kod,
      vid: 'legkovoy',
      moshchnost: String(ls),
      edinica: 'ls',
      god,
      mesyacy: mes,
      dolya: dolyaStr,
      koef,
    });
    assert.ok(!r.oshibka, r.oshibka);

    const tab = god >= 2027 && reg.stavki2027 ? reg.stavki2027 : reg.stavki;
    let stRub = Number(tab[tab.length - 1][1]) / 100;
    for (const [verh, kop] of tab) {
      if (ls <= verh) {
        stRub = Number(kop) / 100;
        break;
      }
    }
    const rawRub = ls * stRub * koef * (mes / 12) * dolyaMap[dolyaStr];
    const expRub = Math.floor(rawRub + 0.5 + 1e-9);
    const gotRub = Number(r.itogKop / 100n);
    assert.ok(Math.abs(gotRub - expRub) <= 1, `i=${i} ${reg.nazv} ls=${ls} mes=${mes} dolya=${dolyaStr}: ${gotRub} vs ${expRub}`);
  }
});

test('правило 15-го и 16-го числа при покупке и продаже', () => {
  assert.equal(mesyacyVladeniya(2026, '15.03.2026', '').mesyacy, 10);
  assert.equal(mesyacyVladeniya(2026, '16.03.2026', '').mesyacy, 9);
  assert.equal(mesyacyVladeniya(2026, '', '15.09.2026').mesyacy, 8);
  assert.equal(mesyacyVladeniya(2026, '', '16.09.2026').mesyacy, 9);
  assert.equal(mesyacyVladeniya(2026, '10.03.2026', '20.09.2026').mesyacy, 7);
  // Один и тот же месяц
  assert.equal(mesyacyVladeniya(2026, '05.05.2026', '20.05.2026').mesyacy, 1);
  assert.equal(mesyacyVladeniya(2026, '05.05.2026', '15.05.2026').mesyacy, 0);
  assert.equal(mesyacyVladeniya(2026, '16.05.2026', '25.05.2026').mesyacy, 0);
  // Дата продажи раньше покупки
  assert.ok(mesyacyVladeniya(2026, '20.05.2026', '10.05.2026').oshibka);
});

test('перевод кВт и л. с.', () => {
  const ls = kvtVLs(parseChislo('110'));
  assert.equal(fmtDrob(ls, 2), '149,56');
  const kvt = lsVKvt(parseChislo('100'));
  assert.equal(fmtDrob(kvt, 2), '73,55');
  const rKvt = raschetNaloga({ regionKod: '77', moshchnost: '110', edinica: 'kvt', god: 2026, mesyacy: 12 });
  assert.ok(!rKvt.oshibka);
  // 149.56 * 35 = 5234.60 -> 5235 руб.
  assert.equal(rKvt.itogKop, 523500n);
});

test('округление до полных рублей и форматирование', () => {
  assert.equal(okruglDoRublya(123449n), 123400n);
  assert.equal(okruglDoRublya(123450n), 123500n);
  assert.equal(fmtRub(372000n, true), '3\u00a0720\u00a0руб.');
  assert.equal(fmtRub(123450n, false), '1\u00a0234,50\u00a0руб.');
  assert.equal(divRound(5n, 2n), 3n);
  assert.equal(divRound(4n, 2n), 2n);
});

test('сроки уплаты и перенос выходного', () => {
  assert.equal(srokUplaty(2025).data, '01.12.2026');
  assert.equal(srokUplaty(2025).perenos, false);
  assert.equal(srokUplaty(2026).data, '01.12.2027');
  assert.equal(srokUplaty(2026).perenos, false);
  // 1 декабря 2024 года было воскресенье -> перенос на 2 декабря
  assert.equal(srokUplaty(2023).data, '02.12.2024');
  assert.equal(srokUplaty(2023).perenos, true);
  // 1 декабря 2029 года будет суббота -> перенос на 3 декабря
  assert.equal(srokUplaty(2028).data, '03.12.2029');
  assert.equal(srokUplaty(2028).perenos, true);
});

test('помощники 2, 3 и 4', () => {
  const d = dvaGodaProdazha({ regionKod: '77', moshchnost: '120', god: 2026, dataPokupki: '10.03.2026', dataProdazhi: '' });
  assert.equal(d.r1.mesyacy, 10);
  assert.equal(d.r2.mesyacy, 12);
  assert.equal(d.summaKop, d.r1.itogKop + d.r2.itogKop);

  const sr = sravnitMoshchnost('77', 'legkovoy', [100, 101, 150, 151], 2026);
  assert.equal(sr.length, 4);
  assert.equal(sr[0].godKop, 140000n);
  assert.equal(sr[1].godKop, 313100n);
  assert.equal(sr[1].pyatLetKop, 313100n * 5n);

  const base = raschetNaloga({ regionKod: '77', moshchnost: '120', god: 2026, mesyacy: 12 });
  assert.equal(proveritUvedomlenie(base, '3720').sovpadaet, true);
  const x3 = proveritUvedomlenie(base, '11160');
  assert.equal(x3.sovpadaet, false);
  assert.ok(x3.prichiny.some((s) => /коэффициент 3/.test(s)));
});

test('крайние значения и ошибки ввода', () => {
  assert.ok(raschetNaloga({ moshchnost: '0' }).oshibka);
  assert.ok(raschetNaloga({ moshchnost: '-100' }).oshibka);
  assert.ok(raschetNaloga({ moshchnost: '' }).oshibka);
  assert.ok(raschetNaloga({ moshchnost: 'abc' }).oshibka);
  assert.ok(raschetNaloga({ moshchnost: '999999' }).oshibka);
  assert.ok(raschetNaloga({ regionKod: 'svoya', svoyaStavka: '' }).oshibka);
  assert.ok(raschetNaloga({ dolya: '0' }).oshibka);
  assert.ok(raschetNaloga({ dolya: '2' }).oshibka);
  assert.equal(formaMes(1), '1 месяц');
  assert.equal(formaMes(2), '2 месяца');
  assert.equal(formaMes(5), '5 месяцев');
  assert.equal(formaMes(11), '11 месяцев');
});

test('все виды транспорта считаются и в списке больше 30 регионов', () => {
  const realRegs = REGIONY.filter((r) => r.stavki && r.kod !== 'baza');
  assert.ok(realRegs.length >= 30, `Регионов ${realRegs.length}`);
  for (const [vid] of VIDY_TS) {
    const r = raschetNaloga({ regionKod: '77', vid, moshchnost: '120', god: 2026, mesyacy: 12 });
    assert.ok(!r.oshibka, `${vid}: ${r.oshibka}`);
    assert.ok(r.itogKop > 0n);
  }
});

test('в файлах нет длинного тире', () => {
  const files = [
    'site/js/engine/transp.js',
    'site/js/engine/transp-slova.js',
    'site/js/transp-stranica.js',
    'scripts/lib/transp-nabor.mjs',
  ];
  for (const f of files) {
    const txt = readFileSync(f, 'utf8');
    assert.equal(txt.includes('\u2014'), false, `Найдено длинное тире в ${f}`);
  }
});

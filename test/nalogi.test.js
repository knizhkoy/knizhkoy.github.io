import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VOPROSY,
  isLeapYear,
  kogdaPlatit,
  raschetArenda,
  raschetImushchestvo,
  raschetNdfl,
  raschetNpd,
  raschetProdazha,
  raschetUsn,
  raschetVyigrysh,
  raschetZemlya,
  sravnitRezhimy,
  srokVladenia,
} from '../site/js/engine/nalogi.js';

// 1. НДФЛ: границы ступеней на рубль (12 проверок)
test('НДФЛ 2026–2027: границы ступеней на рубль', () => {
  const cases = [
    [0, 0],
    [100000, 13000],
    [2400000, 312000],
    [2400001, 312000], // 1 * 0.15 = 0.15 -> округление 0
    [2400010, 312002], // 10 * 0.15 = 1.5 -> округление 2
    [2500000, 327000], // 312000 + 15000
    [5000000, 702000], // 312000 + 2600000 * 0.15 = 312000 + 390000
    [5000010, 702002], // 702000 + 10 * 0.18 = 702001.8 -> 702002
    [6000000, 882000], // 702000 + 180000
    [20000000, 3402000], // 702000 + 15000000 * 0.18 = 3402000
    [21000000, 3602000], // 3402000 + 200000
    [50000000, 9402000], // 3402000 + 30000000 * 0.20 = 9402000
    [51000000, 9622000], // 9402000 + 220000
  ];
  for (const [dohod, expected] of cases) {
    assert.equal(raschetNdfl({ dohod, god: 2026 }).nalog, expected, `2026 dohod=${dohod}`);
    assert.equal(raschetNdfl({ dohod, god: 2027 }).nalog, expected, `2027 dohod=${dohod}`);
  }
  assert.ok(raschetNdfl({ dohod: -100 }).err);
  assert.ok(raschetNdfl({ dohod: '' }).err);
  assert.ok(raschetNdfl({ dohod: 'abc' }).err);
});

// 2. НПД (самозанятый): 4 % / 6 %, вычет 10 000, лимит 2,4 млн (6 проверок)
test('НПД: ставки, вычет 10 000 и лимит 2 400 000', () => {
  assert.equal(raschetNpd({ dohodFl: 100000, dohodUl: 0, bonusOstatok: 0 }).nalog, 4000);
  assert.equal(raschetNpd({ dohodFl: 0, dohodUl: 100000, bonusOstatok: 0 }).nalog, 6000);
  assert.equal(raschetNpd({ dohodFl: 50000, dohodUl: 50000, bonusOstatok: 0 }).nalog, 5000);

  const b1 = raschetNpd({ dohodFl: 50000, dohodUl: 0, bonusOstatok: 10000 });
  assert.equal(b1.nalog, 1500);
  assert.equal(b1.ostatokBonus, 9500);

  const b2 = raschetNpd({ dohodFl: 0, dohodUl: 600000, bonusOstatok: 10000 });
  assert.equal(b2.nalog, 26000); // 36000 - 10000
  assert.equal(b2.ostatokBonus, 0);

  const lim = raschetNpd({ dohodFl: 2400001, dohodUl: 0, bonusOstatok: 0 });
  assert.equal(lim.prevyshaet, true);
  assert.equal(raschetNpd({ dohodFl: 2400000, dohodUl: 0, bonusOstatok: 0 }).prevyshaet, false);
});

// 3. Срок владения день в день + високосный год (6 проверок)
test('Срок владения: день в день и високосный год', () => {
  assert.equal(isLeapYear(2024), true);
  assert.equal(isLeapYear(2026), false);
  assert.equal(srokVladenia('15.05.2021', '14.05.2026', 5).proshel, false);
  assert.equal(srokVladenia('15.05.2021', '15.05.2026', 5).proshel, true);
  assert.equal(srokVladenia('29.02.2024', '27.02.2027', 3).proshel, false);
  assert.equal(srokVladenia('29.02.2024', '28.02.2027', 3).proshel, true);
});

// 4. Продажа жилья и машины: 2026 vs 2027, доли, 70 % кадастра (7 проверок)
test('Продажа квартиры и машины: доли, вычет, 70 % кадастра и 2026/2027', () => {
  // Авто с вычетом 250 000
  assert.equal(raschetProdazha({ tip: 'avto', cenaProdazhi: 650000, sposob: 'vychet', god: 2026 }).nalog, 52000);
  // Квартира освобождена по сроку 5 лет
  assert.equal(raschetProdazha({ tip: 'kvartira', cenaProdazhi: 5000000, dataPokupki: '01.01.2020', dataProdazhi: '01.01.2026' }).nalog, 0);
  // Доля 1/2: доход 2 млн, вычет 500 тыс., база 1,5 млн -> 195 000
  assert.equal(raschetProdazha({ tip: 'kvartira', cenaProdazhi: 4000000, dolya: 0.5, sposob: 'vychet', god: 2026 }).nalog, 195000);
  // 70 % кадастра выше цены: кадастр 5 млн -> 3,5 млн, вычет 1 млн -> база 2,5 млн
  // 2026: 2,4 * 0.13 + 0,1 * 0.15 = 312000 + 15000 = 327000
  assert.equal(raschetProdazha({ tip: 'kvartira', cenaProdazhi: 2000000, kadastr: 5000000, sposob: 'vychet', god: 2026 }).nalog, 327000);
  // Сравнение 2026 (п. 1.1: 15 % сверх 2,4 млн) и 2027 (единая шкала 18 % сверх 5 млн): база 6 млн
  assert.equal(raschetProdazha({ tip: 'kvartira', cenaProdazhi: 7000000, sposob: 'vychet', god: 2026 }).nalog, 852000); // 312000 + 3600000*0.15
  assert.equal(raschetProdazha({ tip: 'kvartira', cenaProdazhi: 7000000, sposob: 'vychet', god: 2027 }).nalog, 882000); // 312000 + 390000 + 180000
  // Расходы больше цены продажи -> налог 0
  assert.equal(raschetProdazha({ tip: 'avto', cenaProdazhi: 500000, sposob: 'rashody', rashody: 600000 }).nalog, 0);
});

// 5. Аренда, имущество, земля, выигрыш, УСН (10 проверок)
test('Аренда, имущество, земля, выигрыш, УСН', () => {
  const ar = raschetArenda({ vMesyac: 30000, mesyacev: 12, sdachaTip: 'fl', god: 2026 });
  assert.equal(ar.vsego, 360000);
  assert.equal(ar.ndfl, 46800);
  assert.equal(ar.npd, 14400);

  // Квартира 50 м², вычет 20 м², кадастр 5 млн, ставка 0,1 % -> 3000
  assert.equal(raschetImushchestvo({ tip: 'kvartira', kadastr: 5000000, ploshchad: 50, stavka: 0.1 }).nalog, 3000);
  // Доля 1/2
  assert.equal(raschetImushchestvo({ tip: 'kvartira', kadastr: 5000000, ploshchad: 50, dolya: 0.5, stavka: 0.1 }).nalog, 1500);
  // Ограничение роста 10 % от 2000 -> 2200
  const imLim = raschetImushchestvo({ tip: 'kvartira', kadastr: 5000000, ploshchad: 50, stavka: 0.1, proshlyyNalog: 2000 });
  assert.equal(imLim.nalog, 2200);
  assert.equal(imLim.ogranichenie, true);
  // Дом 40 м² < вычет 50 м² -> 0
  assert.equal(raschetImushchestvo({ tip: 'dom', kadastr: 4000000, ploshchad: 40, stavka: 0.1 }).nalog, 0);

  // Земля 10 соток, 1 млн, льгота 6 соток, 0,3 % -> 1200
  assert.equal(raschetZemlya({ kadastr: 1000000, ploshchadSotki: 10, stavka: 0.3, lgota6: true }).nalog, 1200);
  // Без льготы -> 3000
  assert.equal(raschetZemlya({ kadastr: 1000000, ploshchadSotki: 10, stavka: 0.3, lgota6: false }).nalog, 3000);

  // Выигрыш: 4000 не облагается, рекламный 24000 -> 7000, лотерея 24000 -> 2600
  assert.equal(raschetVyigrysh({ summa: 4000, tip: 'reklama' }).nalog, 0);
  assert.equal(raschetVyigrysh({ summa: 24000, tip: 'reklama' }).nalog, 7000);
  assert.equal(raschetVyigrysh({ summa: 24000, tip: 'lotereya' }).nalog, 2600);

  // УСН 2026: доход 1 500 000, 6 % = 90 000; взносы 57 390 + 12 000 = 69 390; УСН = 20 610; всего = 90 000
  const u26 = raschetUsn({ dohod: 1500000, stavka: 6, umenVznosy: true, god: 2026 });
  assert.equal(u26.fiksVznos, 57390);
  assert.equal(u26.dopVznos, 12000);
  assert.equal(u26.nalog, 20610);
  assert.equal(u26.vsegoNalogov, 90000);
  // УСН 2027: фикс 61 154
  const u27 = raschetUsn({ dohod: 1500000, stavka: 6, umenVznosy: true, god: 2027 });
  assert.equal(u27.fiksVznos, 61154);
  assert.equal(raschetUsn({ dohod: 21000000, god: 2026 }).nuzhenNds, true);
});

// 6. Помощник 2 (сравнение режимов) и Помощник 3 (сроки с переносами) (5 проверок)
test('Сравнение режимов и сроки уплаты с переносом выходных', () => {
  const sr = sravnitRezhimy({ vMesyac: 100000, god: 2026 });
  assert.equal(sr.godovoy, 1200000);
  assert.equal(sr.npdFl.nalog, 48000);
  assert.equal(sr.npdUl.nalog, 72000);
  assert.equal(sr.naym.nalog, 156000);

  // 01.12.2026 – вторник (без переноса)
  assert.equal(kogdaPlatit({ srokId: 'imushchestvo', god: 2026 }).dataTekst, '01.12.2026');
  // 28.03.2026 – суббота -> 30.03.2026
  assert.equal(kogdaPlatit({ srokId: 'usn-god-ul', god: 2026 }).dataTekst, '30.03.2026');
  // 28.03.2027 – воскресенье -> 29.03.2027
  assert.equal(kogdaPlatit({ srokId: 'usn-god-ul', god: 2027 }).dataTekst, '29.03.2027');
  // 28.12.2026 – понедельник (без переноса)
  assert.equal(kogdaPlatit({ srokId: 'vznosy-ip-fiks', god: 2026 }).dataTekst, '28.12.2026');
});

// 7. Проверка качества банка вопросов (уникальность 4 вариантов, без мусора и скобок на неверных)
test('Банк вопросов: 4 уникальных варианта, без пояснений в скобках и длинных тире', () => {
  assert.ok(VOPROSY.length >= 10, 'должно быть не меньше 10 вопросов');
  for (const [i, item] of VOPROSY.entries()) {
    assert.equal(item.v.length, 4, `вопрос ${i + 1}: должно быть 4 варианта`);
    const uniq = new Set(item.v.map((s) => s.trim().toLowerCase()));
    assert.equal(uniq.size, 4, `вопрос ${i + 1}: варианты не уникальны`);
    assert.ok(item.ok >= 0 && item.ok < 4, `вопрос ${i + 1}: неверный индекс ответа`);
    assert.ok(item.p && item.p.trim().length > 15, `вопрос ${i + 1}: нет пояснения`);
    assert.equal(item.q.includes('\u2014'), false, `вопрос ${i + 1}: длинное тире в вопросе`);
    assert.equal(item.p.includes('\u2014'), false, `вопрос ${i + 1}: длинное тире в пояснении`);
    item.v.forEach((opt, j) => {
      assert.equal(opt.includes('\u2014'), false, `вопрос ${i + 1}, вариант ${j + 1}: длинное тире`);
      if (j !== item.ok) {
        assert.equal(/\([^)]{5,}\)/.test(opt), false, `вопрос ${i + 1}, вариант ${j + 1}: пояснение в скобках`);
        assert.equal(/неверно|ошибк|мусор|неправильн/i.test(opt), false, `вопрос ${i + 1}, вариант ${j + 1}: мусорная приписка`);
      }
    });
  }
});

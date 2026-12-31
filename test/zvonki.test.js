// Автотесты для движка «Расписание звонков» и банка вопросов. Не читает podklyuchenie.json и папку sborka.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cfgIzSsylki, izMin, proveritNormy, seychas, sostavit, ssylkaIzCfg, vMin, vTablicu, zagotovka, ZAGOTOVKI } from '../site/js/engine/zvonki.js';
import { CVETA, VIDY_PDF, VOPROSY_BANK, VOPROSY_FAQ } from '../site/js/engine/zvonki-slova.js';

let z = 42;
const sl = (n) => { z = (z * 1103515245 + 12345) % 2147483648; return Math.floor((z / 2147483648) * n); };

test('20 расписаний, решённых вручную, включая переход через полдень', () => {
  const sluchai = [
    [{ nachalo: '8:00', dlina: 40, chislo: 1, peremena: 10 }, '8:40'],
    [{ nachalo: '8:00', dlina: 40, chislo: 2, peremena: 10 }, '9:30'],
    [{ nachalo: '8:00', dlina: 40, chislo: 3, peremena: 10 }, '10:20'],
    [{ nachalo: '8:00', dlina: 40, chislo: 4, peremena: 10 }, '11:10'],
    [{ nachalo: '8:00', dlina: 40, chislo: 5, peremena: 10 }, '12:00'],
    [{ nachalo: '8:00', dlina: 40, chislo: 6, peremena: 10 }, '12:50'],
    [{ nachalo: '8:30', dlina: 40, chislo: 5, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 20 }, '12:40'],
    [{ nachalo: '8:30', dlina: 45, chislo: 6, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 20, bolshaya2: true }, '14:10'],
    [{ nachalo: '9:00', dlina: 40, chislo: 4, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 20 }, '12:20'],
    [{ nachalo: '8:00', dlina: 30, chislo: 6, peremena: 10, bolshayaPosle: 3, bolshayaDlina: 20 }, '12:00'],
    [{ nachalo: '8:30', dlina: 35, chislo: 4, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 40 }, '11:50'],
    [{ nachalo: '11:40', dlina: 40, chislo: 1, peremena: 10 }, '12:20'],
    [{ nachalo: '11:50', dlina: 45, chislo: 2, peremena: 15 }, '13:35'],
    [{ nachalo: '13:30', dlina: 40, chislo: 6, peremena: 10, bolshayaPosle: 3, bolshayaDlina: 20 }, '18:30'],
    [{ nachalo: '14:00', dlina: 45, chislo: 5, peremena: 10 }, '18:25'],
    [{ nachalo: '8:00', dlina: 45, chislo: 7, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 20, bolshaya2: true }, '14:35'],
    [{ nachalo: '8:15', dlina: 40, chislo: 3, peremeny: [15, 25] }, '10:55'],
    [{ nachalo: '10:00', dlina: 50, chislo: 3, peremena: 10 }, '12:50'],
    [{ nachalo: '8:00', dlina: 40, chislo: 1, peremena: 0 }, '8:40'],
    [{ nachalo: '23:00', dlina: 45, chislo: 1, peremena: 0 }, '23:45'],
  ];
  assert.equal(sluchai.length, 20);
  sluchai.forEach(([cfg, zhdem], i) => {
    const r = sostavit(cfg);
    assert.equal(r.oshibka, '', `кейс ${i + 1}: ${r.oshibka}`);
    assert.equal(r.konecStr, zhdem, `кейс ${i + 1}: ждали ${zhdem}, получили ${r.konecStr}`);
  });
});

test('время не выходит за 23:59 и неверные значения дают ошибку словами', () => {
  assert.ok(sostavit({ nachalo: '23:30', dlina: 40, chislo: 1, peremena: 10 }).oshibka);
  assert.ok(sostavit({ nachalo: '22:00', dlina: 45, chislo: 3, peremena: 10 }).oshibka);
  assert.ok(sostavit({ nachalo: '25:00', dlina: 40, chislo: 1, peremena: 10 }).oshibka);
  assert.ok(sostavit({ nachalo: '8:00', dlina: 5, chislo: 1, peremena: 10 }).oshibka);
  assert.ok(sostavit({ nachalo: '8:00', dlina: 40, chislo: 11, peremena: 10 }).oshibka);
  assert.equal(vMin('8:30'), 510);
  assert.equal(izMin(510), '8:30');
  assert.equal(vMin('99:00'), null);
});

test('для каждой готовой заготовки проверен конец последнего урока', () => {
  const ozhid = {
    'u40-800': '14:00',
    'u40-830': '14:30',
    'u40-900': '14:10',
    'u45-800': '14:35',
    'u45-830': '15:05',
    'sok30': '12:00',
    'kl1-35': '11:50',
    'dve': '13:00',
    'subbota': '12:40',
  };
  assert.equal(ZAGOTOVKI.length, 9);
  for (const z of ZAGOTOVKI) {
    const r = sostavit(z);
    assert.equal(r.oshibka, '', z.id);
    assert.equal(r.konecStr, ozhid[z.id], `${z.id}: ${r.konecStr} != ${ozhid[z.id]}`);
    if (z.smena2) {
      assert.equal(r.smena2.konecStr, '18:30');
    }
  }
});

test('300 случайных настроек: уроки не пересекаются и сумма сходится', () => {
  for (let i = 0; i < 300; i++) {
    const nachMin = 8 * 60 + sl(360);
    const dlina = 20 + sl(35);
    const chislo = 1 + sl(9);
    const peremena = sl(25);
    const r = sostavit({ nachalo: nachMin, dlina, chislo, peremena, bolshayaPosle: 1 + sl(3), bolshayaDlina: 20 + sl(15) });
    assert.equal(r.oshibka, '');
    assert.equal(r.uroki.length, chislo);
    let summa = 0;
    for (let j = 0; j < r.uroki.length; j++) {
      const u = r.uroki[j];
      assert.equal(u.kon - u.nach, dlina);
      assert.ok(u.kon <= 23 * 60 + 59);
      summa += dlina + u.peremena;
      if (j > 0) {
        const prev = r.uroki[j - 1];
        assert.ok(u.nach >= prev.kon, 'пересечение уроков');
        assert.equal(u.nach - prev.kon, prev.peremena);
      }
    }
    assert.equal(summa, r.vsegoMin);
    assert.equal(r.uroki.at(-1).peremena, 0);
  }
});

test('определение текущего состояния: до, урок, перемена, между сменами, после', () => {
  const r = sostavit(zagotovka('dve'));
  assert.equal(seychas(r, 7 * 60 + 30).vid, 'do');
  assert.equal(seychas(r, 8 * 60 + 10).vid, 'urok');
  assert.equal(seychas(r, 8 * 60 + 10).nomer, 1);
  assert.equal(seychas(r, 8 * 60 + 45).vid, 'peremena');
  assert.equal(seychas(r, 13 * 60 + 10).vid, 'mezhdu');
  assert.equal(seychas(r, 13 * 60 + 40).vid, 'urok');
  assert.equal(seychas(r, 13 * 60 + 40).smena, 2);
  assert.equal(seychas(r, 19 * 60 + 5).vid, 'posle');
});

test('проверка норм СП 2.4.3648-20 и СанПиН 1.2.3685-21', () => {
  assert.equal(proveritNormy(sostavit(zagotovka('u40-800'))).ok, true);
  assert.equal(proveritNormy(sostavit(zagotovka('kl1-35'))).ok, true);
  assert.equal(proveritNormy(sostavit({ nachalo: '7:30', dlina: 40, chislo: 5, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 20 })).ok, false);
  assert.equal(proveritNormy(sostavit({ nachalo: '8:00', dlina: 50, chislo: 5, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 20 })).ok, false);
  assert.equal(proveritNormy(sostavit({ nachalo: '8:30', dlina: 40, chislo: 4, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 40, klass: '1-sen' })).ok, false);
  assert.equal(proveritNormy(sostavit({ nachalo: '8:30', dlina: 40, chislo: 5, peremena: 5, bolshayaPosle: 2, bolshayaDlina: 20 })).ok, false);
  assert.equal(proveritNormy(sostavit({ nachalo: '8:30', dlina: 40, chislo: 5, peremena: 10, bolshayaPosle: 0 })).ok, false);
  assert.equal(proveritNormy(sostavit({ nachalo: '8:00', dlina: 40, chislo: 5, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 20, smena2: true, s2Nachalo: '15:00', s2Chislo: 6, s2Dlina: 45 })).ok, false);
});

test('ссылка с настройками хранит только числа времени, без имени школы и класса', () => {
  const qs = ssylkaIzCfg({ nachalo: '8:30', dlina: 40, chislo: 6, peremena: 10, bolshayaPosle: 2, bolshayaDlina: 20, shkola: 'Гимназия № 1', klassTxt: '5А' });
  assert.ok(!qs.includes('Гимназия') && !qs.includes('5А'));
  const parsed = cfgIzSsylki(qs);
  assert.equal(parsed.nachalo, '8:30');
  assert.equal(parsed.dlina, 40);
  assert.equal(parsed.chislo, 6);
  const tsv = vTablicu(sostavit(zagotovka('u40-800')), { shkola: 'Школа 1', klass: '4А' });
  assert.ok(tsv.includes('Школа 1') && tsv.includes('8:00\t8:40'));
});

test('банк вопросов: 4 уникальных варианта, без пояснений в скобках и без длинного тире', () => {
  const razreshennyeImena = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];
  assert.ok(VOPROSY_BANK.length >= 10);
  assert.equal(CVETA.length, 6);
  assert.equal(VIDY_PDF.length, 6);
  assert.equal(VOPROSY_FAQ.length, 10);

  VOPROSY_BANK.forEach((q, idx) => {
    assert.ok(!q.vopros.includes('\u2014'), `длинное тире в вопросе ${idx + 1}`);
    assert.ok(!q.razbor.includes('\u2014'), `длинное тире в разборе ${idx + 1}`);
    assert.equal(q.varianty.length, 4, `вопрос ${idx + 1}: нужно 4 варианта`);
    assert.equal(new Set(q.varianty).size, 4, `вопрос ${idx + 1}: дубли вариантов`);
    assert.ok(q.verno >= 0 && q.verno < 4, `вопрос ${idx + 1}: неверный индекс ответа`);
    q.varianty.forEach((v, vi) => {
      assert.ok(!v.includes('\u2014'), `длинное тире в варианте ${idx + 1}.${vi + 1}`);
      assert.ok(!/\([^)]*\)/.test(v), `мусорные скобки в варианте ${idx + 1}.${vi + 1}: «${v}»`);
    });
  });

  // Проверка, что хотя бы часть имён из разрешённого списка используется
  const allText = VOPROSY_BANK.map((q) => q.vopros).join(' ');
  assert.ok(razreshennyeImena.some((name) => allText.includes(name)));
});

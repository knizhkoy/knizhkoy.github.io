// Автотесты движка и банка вопросов «Тесты по информатике».
// Не читают podklyuchenie.json и файлы из sborka/.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GRUPPY,
  TEMY,
  forma,
  generirovatZadachu,
  ocenka,
  proveritOtvet,
  sobratKontrolnuyu,
  vybratVoprosy,
  zagruzitVse,
} from '../site/js/engine/testinf.js';

const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
const MUSOR_SLOVA = /\b(в коде|в памяти|в файле|на диске|в программе)\s*$/i;
const DLINNOE_TIRE = /—/;

test('в банке ровно 12 тем по 25 вопросов (всего 300) и все поля на месте', async () => {
  assert.equal(TEMY.length, 12);
  assert.equal(GRUPPY.length, 4);
  const vse = await zagruzitVse();
  assert.equal(vse.length, 300);

  const poTemam = {};
  const vidy = new Set();
  const ids = new Set();
  for (const q of vse) {
    assert.ok(q.id && !ids.has(q.id), `повтор или пустой id: ${q.id}`);
    ids.add(q.id);
    assert.ok(TEMY.some((t) => t.id === q.t), `неизвестная тема: ${q.t}`);
    assert.ok(q.q && q.q.trim().length > 8, `пустой вопрос ${q.id}`);
    assert.ok(q.o && q.o.trim().length > 8, `пустое объяснение ${q.id}`);
    assert.ok(!DLINNOE_TIRE.test(q.q) && !DLINNOE_TIRE.test(q.o), `длинное тире в ${q.id}`);
    const klyuch = norm(q.q + (q.kod ?? ''));
    assert.ok(!vidy.has(klyuch), `повтор вопроса ${q.id}`);
    vidy.add(klyuch);
    poTemam[q.t] = (poTemam[q.t] ?? 0) + 1;
    if (q.kod) {
      assert.ok(q.kod.split('\n').length <= 8, `код длиннее 8 строк в ${q.id}`);
    }
  }
  for (const t of TEMY) {
    assert.equal(poTemam[t.id], 25, `тема ${t.id}: ${poTemam[t.id]} вопросов`);
  }
});

test('качество вариантов: 4 уникальных, без мусорных приписок и скобок-подсказок', async () => {
  const vse = await zagruzitVse();
  const poz = [0, 0, 0, 0];
  let samyyDlinnyyVeren = 0;

  for (const q of vse) {
    assert.equal(q.v.length, 4, `${q.id}: должно быть 4 варианта`);
    assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < 4, `${q.id}: неверный индекс ответа`);
    const unikal = new Set(q.v.map(norm));
    assert.equal(unikal.size, 4, `${q.id}: повторяющиеся варианты: ${JSON.stringify(q.v)}`);
    for (let i = 0; i < 4; i++) {
      const s = String(q.v[i]).trim();
      assert.ok(s.length > 0, `${q.id}: пустой вариант`);
      assert.ok(!DLINNOE_TIRE.test(s), `${q.id}: длинное тире в варианте`);
      if (i !== q.a) {
        assert.ok(!MUSOR_SLOVA.test(s), `${q.id}: лишняя приписка в конце неверного варианта «${s}»`);
        assert.ok(!/\([^)]{8,}\)\s*$/.test(s), `${q.id}: пояснение в скобках в конце неверного варианта «${s}»`);
      }
    }
    poz[q.a]++;
    const dlina = q.v.map((x) => x.length);
    const maxLen = Math.max(...dlina);
    if (dlina[q.a] === maxLen && dlina.filter((x) => x === maxLen).length === 1) {
      samyyDlinnyyVeren++;
    }
  }

  for (let i = 0; i < 4; i++) {
    assert.ok(poz[i] >= 60 && poz[i] <= 90, `перекос позиций верного ответа: ${poz.join(', ')}`);
  }
  assert.ok(
    samyyDlinnyyVeren <= Math.ceil(vse.length / 3),
    `самый длинный вариант верен слишком часто: ${samyyDlinnyyVeren} из ${vse.length}`,
  );
});

test('расчётные вопросы и проверки по Python/системам/логике', async () => {
  const vse = await zagruzitVse();
  const poId = Object.fromEntries(vse.map((q) => [q.id, q]));

  // Сверяем другим способом ключевые расчёты
  assert.equal(poId['inf-02'].v[poId['inf-02'].a], `${2 ** 10} байта`);
  assert.equal(poId['inf-11'].v[poId['inf-11'].a], '16 384');
  assert.equal(poId['inf-24'].v[poId['inf-24'].a], String(3 * 1024));
  assert.equal(poId['sis-02'].v[poId['sis-02'].a], String(parseInt('1010', 2)));
  assert.equal(poId['sis-03'].v[poId['sis-03'].a], `${(13).toString(2)}₂`);
  assert.equal(poId['sis-05'].v[poId['sis-05'].a], String(parseInt('1A', 16)));
  assert.equal(poId['sis-06'].v[poId['sis-06'].a], String(parseInt('25', 8)));
  assert.equal(poId['sis-15'].v[poId['sis-15'].a], String(parseInt('FF', 16)));
  assert.equal(poId['sis-24'].v[poId['sis-24'].a], `${(20).toString(8)}₈`);
  assert.equal(poId['py-01'].v[poId['py-01'].a], String(Math.floor(7 / 2)));
  assert.equal(poId['py-02'].v[poId['py-02'].a], String(17 % 5));
  assert.equal(poId['py-03'].v[poId['py-03'].a], String('информатика'.length));
  assert.equal(poId['py-04'].v[poId['py-04'].a], String(2 ** 3 + 4));
  assert.equal(poId['py-05'].v[poId['py-05'].a], String(0 + 1 + 2 + 3));
  assert.equal(poId['py-14'].v[poId['py-14'].a], 'питон'.slice(0, 3));
  assert.equal(poId['py-23'].v[poId['py-23'].a], String(3 * 3 + 1));
  assert.equal(poId['set-17'].v[poId['set-17'].a], '4 секунды');
});

test('выборка, проверка ответа и школьная отметка без процентов', async () => {
  const vse = await zagruzitVse();
  const nabor = vybratVoprosy(vse, { tema: 'python', skolko: 10, nomer: 5 });
  assert.equal(nabor.length, 10);
  assert.ok(nabor.every((q) => q.t === 'python'));
  const r1 = proveritOtvet(nabor[0], nabor[0].a);
  assert.equal(r1.ok, true);
  const r2 = proveritOtvet(nabor[0], (nabor[0].a + 1) % 4);
  assert.equal(r2.ok, false);
  assert.equal(ocenka(10, 10).ball, 5);
  assert.equal(ocenka(8, 10).ball, 4);
  assert.equal(ocenka(6, 10).ball, 3);
  assert.equal(ocenka(3, 10).ball, 2);
  assert.ok(!/%/.test(ocenka(8, 10).slova));
  assert.equal(forma(1, 'вопрос', 'вопроса', 'вопросов'), 'вопрос');
  assert.equal(forma(3, 'вопрос', 'вопроса', 'вопросов'), 'вопроса');
  assert.equal(forma(5, 'вопрос', 'вопроса', 'вопросов'), 'вопросов');
});

test('контрольная для класса не повторяет вопросы между вариантами, пока их хватает', async () => {
  const vse = await zagruzitVse();
  const kon = sobratKontrolnuyu(vse, { tema: 'sistemy', skolko: 6, variantov: 4, nomer: 3 });
  assert.equal(kon.length, 4);
  const vstrech = new Set();
  for (const v of kon) {
    assert.equal(v.voprosy.length, 6);
    for (const q of v.voprosy) {
      assert.ok(!vstrech.has(q.id), `повтор вопроса ${q.id} между вариантами`);
      vstrech.add(q.id);
    }
  }
});

test('все 80 расчётных задач считаются без ошибок и NaN', () => {
  for (let i = 1; i <= 80; i++) {
    const z = generirovatZadachu(i);
    assert.equal(z.nomer, i);
    assert.ok(z.uslovie && z.otvet && z.otvetChislo && z.shagi.length >= 2);
    assert.ok(!/NaN|undefined|null|—/.test(`${z.uslovie} ${z.otvet} ${z.shagi.join(' ')}`), `ошибка в задаче ${i}`);
  }
});

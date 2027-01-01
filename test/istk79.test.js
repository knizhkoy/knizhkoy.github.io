import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, statSync } from 'node:fs';
import * as engine from '../site/js/engine/istk79.js';
import { KLASSY, imyaTemy, itogi, naborVoprosov, proveritOtvet, temy, vernyyTekst, voprosy } from '../site/js/engine/istk79.js';
import { VOPROSY as RUS_EXISTING } from '../site/js/engine/testist-rus.js';
import { VOPROSY as MIR_EXISTING } from '../site/js/engine/testist-mir.js';
import { VOPROSY as XIX_EXISTING } from '../site/js/engine/testist-xix.js';
import { poyasnenie } from '../site/js/engine/istk79.js';
import { izRaznyhTem, NABORY, voprosyNaList } from '../scripts/lib/istk79-nabor.mjs';
import { SPRAVKA_7 } from '../site/js/engine/istk79-sp7.js';
import { SPRAVKA_8 } from '../site/js/engine/istk79-sp8.js';
import { SPRAVKA_9 } from '../site/js/engine/istk79-sp9.js';

const SPRAVKI = { 7: SPRAVKA_7, 8: SPRAVKA_8, 9: SPRAVKA_9 };

test('структура банков: 7–9 классы, все темы имеют не меньше 14 вопросов', () => {
  assert.deepEqual(KLASSY, [7, 8, 9]);
  assert.equal(temy(7).length, 15);
  assert.equal(temy(8).length, 13);
  assert.equal(temy(9).length, 14);
  for (const g of KLASSY) {
    for (const [k, n] of temy(g)) {
      assert.ok(k && n, `пустая тема в ${g} классе`);
      const list = voprosy(g, k);
      assert.ok(list.length >= 14, `класс ${g}, тема ${k}: ${list.length} < 14`);
    }
  }
});

test('вопросы без длинного тире и без повторов (в том числе с общей страницей)', () => {
  const existing = new Set(
    [...RUS_EXISTING, ...MIR_EXISTING, ...XIX_EXISTING].map((x) => x.vopros.toLowerCase().replace(/\s+/g, ' ').trim()),
  );
  const seen = new Set();
  for (const g of KLASSY) {
    for (const q of voprosy(g, 'all')) {
      assert.ok(q.q && q.q.trim().length > 10, `короткий вопрос: ${q.q}`);
      assert.ok(q.h && q.h.trim().length > 8, `короткая подсказка: ${q.q}`);
      assert.ok(q.e && q.e.trim().length > 12, `короткое пояснение: ${q.q}`);
      const blob = JSON.stringify(q);
      assert.equal(blob.includes('\u2014'), false, `длинное тире в вопросе: ${q.q}`);
      const norm = q.q.toLowerCase().replace(/\s+/g, ' ').trim();
      assert.equal(seen.has(norm), false, `повтор вопроса между классами: ${q.q}`);
      assert.equal(existing.has(norm), false, `повтор вопроса с общей страницей: ${q.q}`);
      seen.add(norm);
    }
  }
});

test('все четыре типа вопросов корректны, варианты уникальны, позиции сбалансированы и верный не длиннее чаще трети', () => {
  for (const g of KLASSY) {
    const all = voprosy(g, 'all');
    const types = new Set(all.map((q) => q.typ));
    assert.ok(types.has('one') && types.has('multi') && types.has('order') && types.has('tf'), `не все типы в ${g}`);
    const pos = [0, 0, 0, 0];
    let oneCount = 0;
    let longestCount = 0;
    for (const q of all) {
      if (q.typ === 'one') {
        oneCount++;
        assert.equal(q.o.length, 4);
        assert.equal(new Set(q.o.map((x) => x.trim().toLowerCase())).size, 4, `дубли вариантов: ${q.q}`);
        assert.ok(q.v >= 0 && q.v <= 3);
        pos[q.v]++;
        const lens = q.o.map((x) => x.length);
        const maxL = Math.max(...lens);
        if (lens[q.v] === maxL && lens.filter((l) => l === maxL).length === 1) longestCount++;
      } else if (q.typ === 'multi') {
        assert.equal(q.o.length, 4);
        assert.equal(new Set(q.o.map((x) => x.trim().toLowerCase())).size, 4, `дубли multi: ${q.q}`);
        assert.ok(Array.isArray(q.v) && q.v.length >= 2);
      } else if (q.typ === 'order') {
        assert.ok(Array.isArray(q.items) && q.items.length >= 3);
        assert.equal(new Set(q.items.map((x) => x.trim().toLowerCase())).size, q.items.length, `дубли order: ${q.q}`);
        assert.equal(q.v.length, q.items.length);
        assert.equal(new Set(q.v).size, q.items.length);
      } else if (q.typ === 'tf') {
        assert.equal(typeof q.v, 'boolean');
        assert.equal(q.o.length, 2);
      }
      assert.ok(vernyyTekst(q).length > 0);
    }
    const maxPos = Math.max(...pos);
    const minPos = Math.min(...pos);
    assert.ok(maxPos - minPos <= 2, `дисбаланс позиций ${g}: ${pos}`);
    assert.ok(longestCount <= oneCount / 3, `верный чаще трети самый длинный в ${g}: ${longestCount}/${oneCount}`);
  }
});

test('не меньше 6 заданий на порядок, карту или пересказ отрывка в каждом классе', () => {
  for (const g of KLASSY) {
    const all = voprosy(g, 'all');
    const special = all.filter((q) => q.typ === 'order' || /пересказ|карт|схем/i.test(q.q));
    assert.ok(special.length >= 6, `класс ${g}: спецзаданий ${special.length} < 6`);
  }
});

test('движок: выборка 10/15/20, проверка всех типов ответов и подсчёт тем для повторения', () => {
  for (const g of KLASSY) {
    for (const len of [10, 15, 20]) {
      const s = naborVoprosov(g, 'all', len, 100 + g);
      assert.equal(s.length, len);
      const ansOk = s.map((q) => q.v);
      const resOk = itogi(g, s, ansOk);
      assert.equal(resOk.verno, len);
      assert.equal(resOk.povtorit.length, 0);

      const ansEmpty = s.map(() => null);
      const resEmpty = itogi(g, s, ansEmpty);
      assert.equal(resEmpty.verno, 0);
      assert.ok(resEmpty.povtorit.length > 0);
    }
    const tk = temy(g)[0][0];
    assert.equal(imyaTemy(g, tk), temy(g)[0][1]);
    const tSet = naborVoprosov(g, tk, 10, 17);
    assert.equal(tSet.length, 10);
    assert.ok(tSet.every((q) => q.t === tk));
    const qOne = voprosy(g, 'all').find((q) => q.typ === 'one');
    assert.equal(proveritOtvet(qOne, qOne.v).ok, true);
    assert.equal(proveritOtvet(qOne, (qOne.v + 1) % 4).ok, false);
    const qMulti = voprosy(g, 'all').find((q) => q.typ === 'multi');
    assert.equal(proveritOtvet(qMulti, qMulti.v).ok, true);
    assert.equal(proveritOtvet(qMulti, [qMulti.v[0]]).ok, false);
    const qOrder = voprosy(g, 'all').find((q) => q.typ === 'order');
    assert.equal(proveritOtvet(qOrder, qOrder.v).ok, true);
    assert.equal(proveritOtvet(qOrder, [...qOrder.v].reverse()).ok, false);
    const qTf = voprosy(g, 'all').find((q) => q.typ === 'tf');
    assert.equal(proveritOtvet(qTf, qTf.v).ok, true);
    assert.equal(proveritOtvet(qTf, !qTf.v).ok, false);
  }
});

test('справочные материалы заполнены, без длинного тире, экспорты движка полные', () => {
  for (const name of ['KLASSY', 'temy', 'imyaTemy', 'voprosy', 'peremeshat', 'vernyyTekst', 'naborVoprosov', 'proveritOtvet', 'itogi']) {
    assert.ok(name in engine, `нет экспорта ${name}`);
  }
  for (const g of KLASSY) {
    const sp = SPRAVKI[g];
    assert.equal(sp.znat.length, temy(g).length, `znat ${g}: не совпадает число тем`);
    assert.ok(sp.terminy.length >= 20 && sp.terminy.length <= 30, `терминов ${g}: ${sp.terminy.length}`);
    assert.equal(sp.voprosy.length, 6, `вопросов FAQ ${g}`);
    assert.equal(JSON.stringify(sp).includes('\u2014'), false, `длинное тире в справке ${g}`);
  }
});

// Ответы, выписанные отдельно от банка: [класс, часть вопроса, верный ответ].
const KLYUCH = [
  [7, 'разделе открытых земель', 'Тордесильясский'], [7, 'Кортеса', 'Ацтеков'], [7, 'Писарро в', 'Инков'], [7, 'с «95 тезисами»?', 'Виттенберг'],
  [7, 'чья власть, того и вера', 'Аугсбургский мир'], [7, 'Непобедимой армадой', '1588'], [7, 'лордом-протектором', 'Оливер Кромвель'], [7, 'при Василии III в', 'Смоленск'],
  [7, 'малолетнего Ивана IV', 'Елена Глинская'], [7, 'сжёг Москву', 'Девлет-Гирей'], [7, 'Какое сражение 1572', 'Битва при Молодях'], [7, 'Речью Посполитой заключила', 'Ям-Запольское'],
  [7, '1583 года со Швецией', 'Плюсское'], [7, 'Рюриковичей после смерти', '1598'], [7, 'Первое народное ополчение в', 'Прокопий Ляпунов'], [7, 'освободило Москву', '1612'],
  [7, 'исправление богослужебных', '1653'], [7, 'казнён Степан Разин', 'В Москве в 1671 году'], [7, 'Царь-пушку в Москве', 'Андрей Чохов'], [7, 'достиг Охотского моря', 'Иван Москвитин'],
  [8, 'идею разделения властей', 'Монтескьё'], [8, 'прялку «Дженни»', 'Джеймс Харгривс'], [8, 'переломным в Войне', 'При Саратоге'], [8, 'провозглашена республикой', null], [8, 'матерью Полтавской', 'У деревни Лесной'],
  [8, 'по Ништадтскому миру', 'Ингрию, Эстляндию и Лифляндию'], [8, 'вместо патриаршества', 'Святейший Синод'], [8, 'пригласили на престол', 'Анну Иоанновну'], [8, 'при Кунерсдорфе', 'Пётр Салтыков'], [8, 'европейскую столицу', 'Берлин'],
  [8, 'при Ларге и Кагуле', 'Пётр Румянцев'], [8, 'штурмом в декабре', 'Измаил'], [8, 'завершил русско-турецкую войну', 'Ясский'], [8, 'Павел I вступил', '1796'], [8, 'Чёртов мост', 'Швейцария'], [8, 'Недоросль', 'Денис Фонвизин'],
  [9, 'под Аустерлицем', '1805'], [9, 'Бухарестскому миру', 'Бессарабия'], [9, 'Первая и Вторая русские армии', 'Смоленск'], [9, 'защищал флеши', 'Петра Багратиона'], [9, 'декабристов казнили', 'Пятерых'],
  [9, 'оборонительных укреплений Севастополя', 'Эдуард Тотлебен'], [9, 'ноябре 1855', 'Карс'], [9, 'обязал бывших помещичьих', '1881'], [9, 'реформу 1874', 'Дмитрий Милютин'], [9, 'в 1889 году', 'Земских начальников'],
  [9, 'через Маньчжурию', 'Китайско-Восточная'], [9, 'Нобелевскую премию', 'Иван Павлов'], [9, 'Николай II вступил', '1894'], [9, 'Портсмутскому', 'Южную часть Сахалина'], [9, 'к Зимнему дворцу', 'Георгий Гапон'],
  [9, 'смертельно ранили Петра Столыпина', 'В Киеве'], [9, 'между Севером и Югом', '1865'], [9, 'провозгласили Германскую', 'Версаль'],
];
const prosto = (s) => s.replace(/\u00a0/g, ' ');

test('верные ответы совпадают с отдельным списком', () => {
  for (const [g, kusok, otvet] of KLYUCH.filter((x) => x[2])) {
    const nashli = voprosy(g, 'all').filter((q) => q.typ === 'one' && prosto(q.q).includes(kusok));
    assert.equal(nashli.length, 1, `«${kusok}»: вопросов ${nashli.length}`);
    assert.equal(prosto(nashli[0].o[nashli[0].v]), otvet, nashli[0].q);
  }
});

test('порядок событий: годы в пояснении идут по возрастанию, пункты заранее не расставлены', () => {
  let sverheno = 0;
  for (const g of KLASSY) {
    for (const q of voprosy(g, 'all').filter((x) => x.typ === 'order')) {
      assert.notDeepEqual(q.v, q.v.map((_, i) => i), `уже по порядку: ${q.q}`);
      const gody = [...q.e.matchAll(/(?<![\d–])1[4-9]\d\d(?!\d)/g)].map((m) => Number(m[0]));
      if (gody.length < 3) continue;
      sverheno++;
      assert.deepEqual(gody, [...gody].sort((a, b) => a - b), `годы не по порядку: ${q.e}`);
    }
  }
  assert.ok(sverheno >= 70, `сверено только ${sverheno}`);
});

test('подсказка не называет ответ, пояснение к «верно – неверно» не спорит с ответом, на сайте обращение на «вы»', () => {
  const vNizhnem = (s) => prosto(s).toLowerCase();
  for (const g of KLASSY) {
    for (const q of voprosy(g, 'all')) {
      if (q.typ === 'one') assert.ok(!vNizhnem(q.h).includes(vNizhnem(q.o[q.v])), `подсказка выдаёт ответ: ${q.h}`);
      if (q.typ === 'one') assert.ok(!vNizhnem(q.q).includes(vNizhnem(q.o[q.v])), `вопрос выдаёт ответ: ${q.q}`);
      if (q.typ === 'tf') assert.equal(/^Верно/.test(q.e), q.v, q.q);
      assert.ok(!/(?<![а-яё])(ты|вспомни|подумай|выбери|расставь|поставь|установи|назови)(?![а-яё])/i.test([q.q, q.h, q.e].join(' ')), q.q);
      assert.ok(!/[a-z][а-яё]|[а-яё][a-z]/i.test([q.q, q.h, q.e, ...(q.o ?? []), ...(q.items ?? [])].join(' ')), `смешаны алфавиты: ${q.q}`);
    }
  }
});

test('листы: буквы не меньше 4 мм, низ не ниже 282 мм, варианты разные, виды заданий чередуются', () => {
  const godnye = (list) => { for (const x of list) if (x.t) assert.ok(x.size >= 4 && x.y <= 282, `мелко или низко: ${x.t} (${x.size}, ${x.y})`); };
  for (const g of KLASSY) {
    const klyuchi = temy(g).map((x) => x[0]);
    const v1 = izRaznyhTem(g, klyuchi, 10, 0); const v2 = izRaznyhTem(g, klyuchi, 10, 1); const v3 = izRaznyhTem(g, klyuchi, 8, 2);
    assert.equal(new Set([...v1, ...v2, ...v3].map((q) => q.q)).size, 28);
    for (const v of [v1, v2, v3]) assert.equal(new Set(v.map((q) => q.typ)).size, 4);
    const nabory = [v1, v2, v3, ...klyuchi.map((k) => [0, 1, 2, 3, 4, 7, 8, 10, 12, 13].map((i) => voprosy(g, k)[i]))];
    for (const v of nabory) {
      const vopr = voprosyNaList(v, 'Проверка', 'Под'); const otv = voprosyNaList(v, 'Проверка', 'Под', true);
      godnye(vopr); godnye(otv);
      for (const x of vopr) for (const z of vopr) if (x.t && z.t && x !== z && Math.abs(x.x - z.x) < 5 && Math.abs(x.y - z.y) < 3.5) assert.fail(`строки налезли: ${x.t} / ${z.t}`);
      const slova = vopr.filter((x) => x.t).map((x) => x.t).join(' ');
      assert.ok(!/Расставьте|Прочитайте|Выберите|Установите/.test(slova), 'на листе осталось «вы»');
      const slovaOtv = otv.filter((x) => x.t).map((x) => x.t).join(' ');
      for (const q of v) assert.ok(slovaOtv.includes(vernyyTekst(q)) && slovaOtv.includes(poyasnenie(q)), `нет ответа: ${q.q}`);
    }
    assert.equal(NABORY[`istk79${g}`].LISTY.length, klyuchi.length + 4);
  }
});

test('размер каждого файла движка, справки и страницы строго меньше 300 КБ', () => {
  const files = [
    '../site/js/engine/istk79.js',
    '../site/js/engine/istk79-d7.js',
    '../site/js/engine/istk79-d8.js',
    '../site/js/engine/istk79-d9.js',
    '../site/js/engine/istk79-sp7.js',
    '../site/js/engine/istk79-sp8.js',
    '../site/js/engine/istk79-sp9.js',
    '../site/js/istk79-stranica.js',
    '../scripts/lib/istk79-nabor.mjs',
  ];
  for (const rel of files) {
    const url = new URL(rel, import.meta.url);
    assert.ok(existsSync(url), `нет файла ${rel}`);
    const sz = statSync(url).size;
    assert.ok(sz < 300 * 1024, `файл ${rel} слишком большой: ${sz}`);
  }
});

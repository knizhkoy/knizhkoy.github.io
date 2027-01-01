import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { KLASSY, imyaTemy, itogi, naborVoprosov, proveritOtvet, schemaSvg, shemyKlassa, temy, vernyyTekst, voprosy } from '../site/js/engine/biok89.js';
import { shemaNaList, SHEMY } from '../site/js/engine/biok89-shemy.js';
import { INFO_8, INFO_9 } from '../site/js/engine/biok89-info.js';

const chisto = (s) => String(s).replace(/\u00a0/g, ' ');
const vse = KLASSY.flatMap((g) => voprosy(g).map((q) => ({ g, ...q })));

test('8 класс – 19 тем, 9 класс – 17 тем, в каждой по 14 вопросов четырёх видов', () => {
  assert.deepEqual([temy(8).length, temy(9).length, voprosy(8).length, voprosy(9).length], [19, 17, 266, 238]);
  for (const g of KLASSY) for (const [k] of temy(g)) {
    const n = { one: 0, multi: 0, order: 0, tf: 0 };
    for (const q of voprosy(g, k)) n[q.typ]++;
    assert.deepEqual(n, { one: 8, multi: 2, order: 2, tf: 2 }, `${g}/${k}`);
  }
});

test('поля заполнены, повторов нет, длинного тире нет, варианты разные', () => {
  assert.equal(new Set(vse.map((q) => chisto(q.q).toLowerCase())).size, vse.length);
  for (const q of vse) {
    assert.ok(q.q.length > 10 && q.h.length > 8 && q.e.length > 20, q.q);
    assert.ok(!JSON.stringify(q).includes('\u2014'), q.q);
    assert.match(q.e, /[.!?]$/, q.q);
    const v = q.items ?? q.o;
    assert.equal(new Set(v.map((x) => x.toLowerCase())).size, v.length, q.q);
    if (q.typ === 'one') assert.ok(v.length === 4 && q.v >= 0 && q.v < 4, q.q);
    if (q.typ === 'multi') assert.ok(v.length === 4 && q.v.length >= 2 && q.v.length <= 3, q.q);
    if (q.typ === 'order') assert.deepEqual(q.v.slice().sort(), v.map((_, i) => i), q.q);
    if (q.typ === 'tf') assert.equal(typeof q.v, 'boolean', q.q);
  }
  assert.ok(!JSON.stringify([INFO_8, INFO_9]).includes('\u2014'));
});

// Ключ записан отдельно от банка: начало вопроса и верный ответ словами.
const KLYUCH = [
  ['Какая ткань покрывает тело животного', 'Эпителиальная ткань'], ['К какому типу тканей относятся кость, хрящ', 'Соединительная'],
  ['Сколько отделов в желудке коровы', 'Четыре'], ['Сколько камер имеет сердце у большинства рыб', 'Две камеры'],
  ['У какого типа животных впервые появляется замкнутая', 'Кольчатые черви'], ['Какие органы выделения у насекомых', 'Мальпигиевы сосуды'],
  ['Какая нервная система у гидры', 'Диффузная'], ['Какая стадия отсутствует в развитии кузнечика', 'Куколка'],
  ['Сколько ядер у инфузории-туфельки', 'Два'], ['Сколько слоёв клеток образует тело пресноводной гидры', 'Два слоя'],
  ['Как чаще всего человек заражается аскаридой', 'Через немытые овощи и руки'], ['К какому классу моллюсков относятся беззубка', 'Двустворчатые'],
  ['Чем дышит обыкновенный прудовик', 'Лёгким'], ['Сколько пар усиков у речного рака', 'Две'],
  ['Какая кровь течёт через сердце рыбы', 'Венозная кровь'], ['Чего нет у акул и скатов', 'Жаберных крышек'],
  ['Сколько кругов кровообращения у взрослой лягушки', 'Два'], ['У каких пресмыкающихся четырёхкамерное сердце', 'У крокодилов'],
  ['Из каких костей образована вилочка', 'Из ключиц'], ['К какому отряду относятся бобр', 'Грызуны'],
  ['Какое животное человек одомашнил раньше других', 'Волка'],
  ['К какому отряду класса Млекопитающие относится человек', 'Приматы'], ['В какой доле больших полушарий находится зрительная зона', 'Затылочная'],
  ['Какая железа выделяет инсулин', 'Поджелудочная железа'], ['Какой химический элемент необходим щитовидной железе', 'Йод'],
  ['Сколько пар рёбер у человека', '12'], ['Какой отдел позвоночника человека состоит из 7', 'Шейный'],
  ['Какой белок образует нити тромба', 'Фибрин'], ['Какая кровь течёт по лёгочным венам', 'Артериальная'],
  ['Какая кровь находится в правой половине сердца', 'Венозная'], ['Что происходит с диафрагмой при вдохе', 'Сокращается и опускается'],
  ['Какое вещество начинает перевариваться уже во рту', 'Крахмал'], ['Куда поступает желчь', 'В двенадцатиперстную кишку'],
  ['Какие вещества дают больше всего энергии', 'Жиры'], ['При нехватке какого витамина развивается цинга', 'Витамина C'],
  ['Как называется наружный слой кожи', 'Эпидермис'], ['Где в почке фильтруется кровь', 'В капсулах нефронов'],
  ['Где находятся молоточек', 'В среднем ухе'], ['Какая часть внутреннего уха отвечает за равновесие', 'Полукружные каналы'],
  ['Сколько хромосом в клетке кожи человека', '46'], ['Как называется деление, при котором образуются половые клетки', 'Мейоз'],
  ['Где накладывают кровоостанавливающий жгут', 'Выше раны'], ['Какой единый номер экстренных служб', '112'],
];
const KLYUCH_PORYADKA = [
  ['Расположите отделы желудка жвачного', ['Рубец', 'Сетка', 'Книжка', 'Сычуг']],
  ['Проследите путь крови у рыбы', ['Желудочек', 'Капилляры жабр', 'Капилляры тела', 'Предсердие']],
  ['Расположите слои раковины моллюска', ['Роговой слой', 'Известковый слой', 'Перламутровый слой']],
  ['Расположите отделы позвоночника человека', ['Шейный', 'Грудной', 'Поясничный', 'Крестцовый']],
  ['Проследите путь крови по большому кругу', ['Левый желудочек', 'Аорта', 'Капилляры органов', 'Правое предсердие']],
  ['Расположите части глаза по ходу', ['Роговица', 'Зрачок', 'Хрусталик', 'Сетчатка']],
  ['Расположите части уха по пути звука', ['Наружный слуховой проход', 'Барабанная перепонка', 'Слуховые косточки', 'Улитка']],
  ['Расположите звенья рефлекторной дуги', ['Рецептор в коже', 'Чувствительный нейрон', 'Спинной мозг', 'Двигательный нейрон', 'Мышца']],
];
const nayti = (nachalo) => { const a = vse.filter((q) => chisto(q.q).startsWith(nachalo)); assert.equal(a.length, 1, `${nachalo}: найдено ${a.length}`); return a[0]; };
test('ответы банка совпадают с отдельным ключом', () => {
  for (const [q, o] of KLYUCH) { const v = nayti(q); assert.equal(chisto(v.o[v.v]), o, q); }
  for (const [q, o] of KLYUCH_PORYADKA) { const v = nayti(q); assert.deepEqual(v.v.map((i) => chisto(v.items[i])), o, q); }
});

test('в вопросе по рисунку верный ответ – подпись названной цифры', () => {
  const s = vse.filter((q) => q.s);
  assert.ok(s.length >= 18);
  for (const q of s) {
    const n = Number(/цифрой\s(\d)/.exec(q.q)[1]), shema = SHEMY.find((x) => x.id === q.s);
    assert.equal(shema.klass, q.g, q.q);
    assert.equal(q.o[q.v], shema.parts.find((p) => p.n === n).name, q.q);
    assert.match(q.e, new RegExp(`Цифрой\\s${n}\\s`), q.q);
  }
});

test('ответ не угадывается по месту и длине', () => {
  for (const g of KLASSY) {
    const one = voprosy(g).filter((q) => q.typ === 'one'), mesta = [0, 0, 0, 0];
    for (const q of one) mesta[q.v]++;
    assert.equal(Math.max(...mesta), Math.min(...mesta));
    const dlinnee = one.filter((q) => q.o.every((x, i) => i === q.v || x.length < q.o[q.v].length)).length;
    assert.ok(dlinnee <= one.length / 3, `${g}: ${dlinnee} из ${one.length}`);
    const uzory = new Set(temy(g).map(([k]) => voprosy(g, k).filter((q) => q.typ === 'one').map((q) => q.v).join('')));
    assert.ok(uzory.size >= temy(g).length - 1, 'буквы ответов идут по одному узору');
    for (const q of voprosy(g)) if (q.typ === 'order') assert.ok(q.v.some((x, i) => x !== i), `пункты уже стоят по порядку: ${q.q}`);
    const tf = voprosy(g).filter((q) => q.typ === 'tf');
    assert.equal(tf.filter((q) => q.v).length, tf.length / 2);
  }
});

test('рисунки: четыре на класс, у каждой цифры есть подпись и место, ответа в описании нет', () => {
  for (const g of KLASSY) for (const s of shemyKlassa(g)) {
    assert.deepEqual(s.parts.map((p) => p.n), [1, 2, 3, 4]);
    assert.deepEqual(Object.keys(s.metki), ['1', '2', '3', '4']);
    for (const [x, y, a, b] of Object.values(s.metki)) assert.ok(x >= 8 && x <= 212 && y >= 8 && y <= 142 && a > 0 && a < 220 && b > 0 && b < 150, s.id);
    const svg = schemaSvg(s.id, { highlight: 1 });
    assert.ok(!/NaN|undefined/.test(svg) && !/[а-яё]/i.test(svg.replace(/aria-label="[^"]*"/, '')), s.id);
    for (const p of s.parts) assert.ok(!/aria-label="([^"]*)"/.exec(svg)[1].includes(p.name.toLowerCase()), p.name);
    assert.ok(shemaNaList(s.id, 0, 0, 0.33).length > s.kontury.length);
  }
  assert.equal(shemyKlassa(8).length + shemyKlassa(9).length, 8);
});

test('движок: выборка, проверка всех видов ответов и темы для повторения', () => {
  for (const g of KLASSY) {
    for (const n of [10, 15, 20]) {
      const s = naborVoprosov(g, 'all', n, 50 + g);
      assert.equal(new Set(s.map((q) => q.q)).size, n);
      assert.deepEqual([itogi(g, s, s.map((q) => q.v)).verno, itogi(g, s, s.map(() => null)).verno], [n, 0]);
    }
    const [k, imya] = temy(g)[0];
    assert.equal(imyaTemy(g, k), imya);
    const s = naborVoprosov(g, k, 20, 7);
    assert.equal(s.length, 14);
    for (const q of s) {
      assert.equal(q.t, k);
      if (q.pokaz) assert.ok(q.pokaz.some((x, i) => x !== q.v[i]));
      const plokho = { one: (q.v + 1) % 4, tf: !q.v, multi: Array.isArray(q.v) ? q.v.slice(1) : 0, order: Array.isArray(q.v) ? q.v.slice().reverse() : 0 }[q.typ];
      assert.ok(proveritOtvet(q, q.v).ok && !proveritOtvet(q, plokho).ok, q.q);
      assert.ok(vernyyTekst(q).length > 0);
    }
  }
});

test('справка заполнена по всем темам, сценарий страницы на месте', () => {
  for (const [g, info] of [[8, INFO_8], [9, INFO_9]]) {
    assert.deepEqual(info.fakty.map(([n]) => n), temy(g).map(([, n]) => n));
    assert.deepEqual([info.terminy.length, info.faq.length], [26, 6]);
    assert.ok(info.faq.some(([, o]) => o.includes(String(voprosy(g).length))));
  }
  const src = readFileSync(new URL('../site/js/biok89-stranica.js', import.meta.url), 'utf8');
  assert.ok(src.includes("gotovo('biok89')") && src.includes("schitaem('biok89')"));
  assert.ok(!/localStorage|fetch\(/.test(src));
});

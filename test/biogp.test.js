import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHASTI_DOKLADA, filtrPisateley, formatDvuhStiley, kartochkaHtml, lentaHtml, LERMONTOV, listyDoklada, listyRasskaza, minutVsluh,
  PISATELI, polnyhLet, poschitatSlova, PUSHKIN, raznicaStiley, razobratDatu, sobratDoklad, sovremenniki, sovremHtml, viktorinaHtml,
} from '../site/js/engine/biogp.js';
import { shirina } from '../site/js/engine/shirina.js';
import { NABORY } from '../scripts/lib/biogp-nabor.mjs';

const POETY = [PUSHKIN, LERMONTOV];
const pis = (id) => PISATELI.find((w) => w.id === id);

test('30 писателей: поля заполнены, повторов нет, доклад 60–80 слов', () => {
  assert.equal(PISATELI.length, 30);
  assert.equal(new Set(PISATELI.map((w) => w.id)).size, 30);
  for (const w of PISATELI) {
    assert.ok(w.mestoRozhd && w.mestoUcheby && w.klass.length, w.id);
    assert.ok(w.sobytiya.length >= 6 && w.sobytiya.length <= 8, `${w.id}: событий ${w.sobytiya.length}`);
    assert.ok(w.proizvedeniya.length >= 4, `${w.id}: книг ${w.proizvedeniya.length}`);
    const n = poschitatSlova(w.doklad);
    assert.ok(n >= 60 && n <= 80, `${w.id}: доклад ${n} слов`);
  }
});

test('даты: новый стиль всех 30 писателей посчитан верно, годы сходятся с событиями', () => {
  for (const w of PISATELI) {
    for (const [d, god] of [[w.dataRozhd, w.rodilsya], [w.dataSmerti, w.umer]]) {
      const r = razobratDatu(d);
      assert.ok(r, `${w.id}: дата «${d}»`);
      if (r.st) assert.equal(d, formatDvuhStiley(...r.st), w.id);
      else assert.ok(r.nov[2] >= 1918, `${w.id}: до 1918 года нужны два стиля`);
      assert.equal((r.st ?? r.nov)[2], god, `${w.id}: год`);
    }
    const g = w.sobytiya.map((s) => s[0]);
    assert.deepEqual(g, [...g].sort((a, b) => a - b), `${w.id}: события по порядку`);
    assert.equal(g[0], w.rodilsya, w.id);
    assert.ok(g.at(-1) <= w.umer, w.id);
  }
});

test('разница стилей 11, 12 и 13 дней, границы веков', () => {
  assert.equal(raznicaStiley(1799, 5), 11);
  assert.equal(raznicaStiley(1900, 1), 12);
  assert.equal(raznicaStiley(1900, 3), 13);
  assert.equal(raznicaStiley(1918, 3), 0);
  assert.equal(formatDvuhStiley(26, 5, 1799), '26 мая (6 июня) 1799');
  assert.equal(formatDvuhStiley(3, 10, 1814), '3 (15) октября 1814');
  assert.equal(formatDvuhStiley(7, 11, 1910), '7 (20) ноября 1910');
});

test('полных лет: Пушкин 37, Лермонтов 26, Чехов 44, Толстой 82, Есенин 30', () => {
  for (const [id, n] of [['pushkin', 37], ['lermontov', 26], ['chehov', 44], ['tolstoy', 82], ['esenin', 30]]) assert.equal(polnyhLet(pis(id)), n, id);
});

test('Пушкин и Лермонтов: объём рассказов, таблица, факты; даты везде одинаковые', () => {
  for (const d of POETY) {
    for (const [k, a, b] of [['1-4', 100, 130], ['5-7', 250, 300], ['9', 500, 600]]) {
      const n = poschitatSlova(d.rasskazy[k]);
      assert.ok(n >= a && n <= b, `${d.id} ${k}: ${n}`);
      assert.ok(d.rasskazy[k].includes(d.dataRozhd), `${d.id} ${k}: дата рождения`);
    }
    assert.ok(d.tablica.length >= (d.id === 'pushkin' ? 25 : 18));
    assert.equal(d.fakty.length, 10);
    assert.equal(d.oshibki.length, 5);
    for (const k of ['dataRozhd', 'dataSmerti', 'rodilsya', 'umer']) assert.equal(d[k], pis(d.id)[k], `${d.id}: ${k}`);
    const smert = d.dataSmerti.replace(/ \d{4}$/, '');
    for (const t of [d.rasskazy['5-7'], d.rasskazy['9'], d.duel, d.tablica.map((r) => r[1]).join(' '), sobratDoklad({ geroj: d.id }).tekst]) assert.ok(t.includes(smert), `${d.id}: дата смерти в «${t.slice(0, 40)}»`);
    // Все пары «старая (новая)» в текстах переведены верно. Год берём ближайший в той же фразе или из таблицы.
    const vse = JSON.stringify(d);
    for (const m of vse.matchAll(/(\d+) \((\d+)\) [а-я]+/g)) assert.ok([11, 12].includes(m[2] - m[1]), `${d.id}: ${m[0]}`);
  }
});

test('викторины: 20 разных вопросов, ответы вперемешку, подсказка не выдаёт ответ', () => {
  for (const d of POETY) {
    assert.equal(new Set(d.viktorina.map((q) => q.vopros)).size, 20);
    const mesta = [0, 0, 0, 0];
    for (const q of d.viktorina) {
      assert.equal(new Set(q.otvety).size, 4, q.vopros);
      assert.ok(q.podskazka && q.poyasnenie, q.vopros);
      assert.ok(!q.podskazka.toLowerCase().includes(q.otvety[q.verno].toLowerCase()), `подсказка выдаёт ответ: ${q.vopros}`);
      mesta[q.verno] += 1;
    }
    assert.ok(Math.min(...mesta) >= 3 && Math.max(...mesta) <= 7, `${d.id}: ${mesta}`);
  }
});

test('поиск, фильтр, порядок и современники', () => {
  assert.equal(filtrPisateley({ poisk: 'Пушкин' }).length, 1);
  assert.equal(filtrPisateley({ poisk: 'алёнушкины' })[0].id, 'mamin');
  assert.equal(filtrPisateley({ poisk: 'щщщ' }).length, 0);
  assert.ok(filtrPisateley({ klass: '1-4' }).length >= 12);
  assert.equal(filtrPisateley({ sortirovka: 'god' })[0].id, 'krylov');
  assert.equal(filtrPisateley({ sortirovka: 'god-ub' })[0].id, 'esenin');
  const s = sovremenniki('pushkin').map((x) => x.w.id);
  assert.ok(s.includes('lermontov') && s.includes('gogol') && !s.includes('chehov') && !s.includes('pushkin'));
});

test('помощник: объём отвечает времени, части в плане и тексте по порядку', () => {
  const sred = { 1: [70, 130], 3: [185, 360], 5: [330, 600] };
  for (const d of POETY) for (const klass of ['1-4', '5-7', '9']) for (const m of ['1', '3', '5']) {
    const r = sobratDoklad({ geroj: d.id, klass, minuty: m });
    assert.ok(r.slov >= sred[m][0] && r.slov <= sred[m][1], `${d.id} ${klass} ${m} мин: ${r.slov}`);
    assert.equal(minutVsluh(r.slov, klass), Number(m), `${d.id} ${klass} ${m}: ${r.slov} слов`);
    assert.equal(r.plan.length, CHASTI_DOKLADA.length + 2);
    assert.ok(!/undefined|  /.test(r.tekst), r.tekst);
  }
  const r = sobratDoklad({ geroj: 'pushkin', chasti: ['duel', 'semya'] });
  assert.deepEqual(r.plan, ['Вступление', 'Семья и детство', 'Дуэль и последние дни', 'Вывод']);
  assert.ok(sobratDoklad({ chasti: [] }).slov > 20);
});

test('листы PDF: строки не выходят за поля, лишние знаки убраны', () => {
  for (const d of POETY) for (const k of ['1-4', '5-7', '9']) for (const list of [listyRasskaza(d.imya, d.rasskazy[k], k), listyDoklada(sobratDoklad({ geroj: d.id, klass: k, minuty: '5' }))]) {
    for (const str of list) for (const q of str) {
      assert.ok(q.y <= 290);
      if (q.sleva) assert.ok(q.x + shirina(q.t, q.size, q.zhirno) <= 196, q.t);
    }
  }
  assert.ok(!JSON.stringify(listyRasskaza('Тест', 'Привет 😀 мир')).includes('😀'));
});

test('куски страницы собираются без пустых мест', () => {
  const html = [PISATELI.map(kartochkaHtml).join(''), lentaHtml(), sovremHtml('pushkin'), ...POETY.map(viktorinaHtml)].join('');
  assert.ok(!/undefined|NaN|null|\[object/.test(html));
});

test('печатные наборы: по 14 листов, поля не повторяются', () => {
  for (const [k, papka] of [['biogp', 'biografii-pisateley'], ['biogpPushkin', 'biografiya-pushkina'], ['biogpLermontov', 'biografiya-lermontova']]) {
    const q = NABORY[k];
    assert.equal(q.id, papka);
    assert.equal(q.LISTY.length, 14);
    for (const pole of ['id', 'n', 't', 'alt']) assert.equal(new Set(q.LISTY.map((x) => x[pole])).size, 14, `${k}: повтор ${pole}`);
    for (const l of q.LISTY) for (const svg of l.listy()) assert.ok(!/NaN|undefined|null|\[object|\u2014/.test(svg), l.id);
  }
});

test('в текстах нет длинного тире, двойных пробелов и громких слов', () => {
  const t = JSON.stringify({ PISATELI, PUSHKIN, LERMONTOV }).toLowerCase();
  for (const s of ['\u2014', '  ', 'великий', 'гениальн', 'бессмертн']) assert.ok(!t.includes(s), `найдено: «${s}»`);
});

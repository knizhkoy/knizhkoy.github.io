// Тесты для страницы «Сочинение по картине» (ключ sochkar).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import * as M from '../site/js/engine/sochkar.js';
import { NABORY } from '../scripts/lib/sochkar-nabor.mjs';

const { KARTINY, OBRAZCY } = M;
const slovaBez = (t) => t.replace(/[^А-Яа-яЁё0-9\s-]/g, ' ').split(/\s+/).filter((x) => /[А-Яа-яЁё0-9]/.test(x));
const predl = (t) => t.split(/[.!?…]+\s+|\n+/).map((x) => x.toLowerCase().replace(/[^а-яё0-9]+/g, ' ').trim()).filter(Boolean);
const polya = (k) => ({ vperedi: k.foreground, seredina: k.midground, vdali: k.background, svet: k.light, cveta: k.colors, zvuki: k.sounds, nastroenie: k.mood });

test('картины: 18 штук, годы и музеи совпадают с каталогами', () => {
  const nado = {
    'utro-v-sosnovom-lesu': [1889, 'ГТГ', '841'], rozh: [1878, 'ГТГ', '837'], 'zolotaya-osen-levitan': [1895, 'ГТГ', '1490'], 'mart-levitan': [1895, 'ГТГ', '1489'],
    'grachi-prileteli': [1871, 'ГТГ', '828'], 'mokryy-lug': [1872, 'ГТГ', '905'], 'moskovskiy-dvorik': [1878, 'ГТГ', '2670'], 'lunnaya-noch-na-dnepre': [1880, 'ГРМ', 'Ж-4191'],
    'berezovaya-roshcha': [1879, 'ГТГ', '882'], 'devyatyy-val': [1850, 'ГРМ', 'Ж-2202'], bogatyri: [1898, 'ГТГ', '1019'], alenushka: [1881, 'ГТГ', '1010'],
    'burlaki-na-volge': [1873, 'ГРМ', 'Ж-4056'], 'troyka-perov': [1866, 'ГТГ', '364'], 'vzyatie-snezhnogo-gorodka': [1891, 'ГРМ', 'Ж-4235'],
    'maslenica-kustodiev': [1916, 'ГРМ', 'Ж-4358'], 'v-golubom-prostore': [1918, 'ГТГ', '4415'], 'carevna-lebed': [1900, 'ГТГ', 'Ж-42'],
  };
  assert.deepEqual(KARTINY.map((k) => k.id).sort(), Object.keys(nado).sort());
  for (const k of KARTINY) {
    const [god, muzey, inv] = nado[k.id];
    assert.equal(k.year, god);
    assert.equal(k.museumShort, muzey);
    assert.ok(k.museumFind.includes(`номер ${inv})`), k.id);
    assert.ok(k.yearLabel.endsWith(String(god)), k.id);
    assert.ok(k.death <= 1955 && (k.coauthorDeath ?? 0) <= 1955 && god > k.birth && god <= k.death, k.id);
    assert.ok(k.keywords.length >= 12 && k.keywords.length <= 15, k.id);
    assert.equal(new Set(k.keywords).size, k.keywords.length, k.id);
    assert.equal(k.openings.length, 3);
    assert.equal(k.plan.length, 4);
    for (const s of Object.values(polya(k))) assert.match(s, /^[А-ЯЁ].*\.$/, `${k.id}: ${s}`);
  }
});

test('в текстах нет того, чего на картинах не видно', () => {
  const vse = (id) => { const k = KARTINY.find((x) => x.id === id); return [OBRAZCY[id].mlad, OBRAZCY[id].star, ...Object.values(polya(k)), ...k.openings, ...k.keywords, ...k.plan.flat()].join(' '); };
  const net = { 'carevna-lebed': /месяц/i, rozh: /васильк/i, 'mart-levitan': /слева (стоит |виден )?дом/i, 'vzyatie-snezhnogo-gorodka': /изб/i, 'troyka-perov': /деревянн/i, 'utro-v-sosnovom-lesu': /овраг/i };
  for (const [id, re] of Object.entries(net)) assert.doesNotMatch(vse(id), re, id);
  assert.match(vse('v-golubom-prostore'), /семь/i);
  assert.match(vse('burlaki-na-volge'), /одиннадцать/i);
});

test('36 сочинений: объём посчитан двумя способами, все опорные слова есть', () => {
  for (const k of KARTINY) {
    for (const [ur, [a, b]] of Object.entries({ mlad: [80, 120], star: [150, 220] })) {
      const t = OBRAZCY[k.id][ur];
      const n = slovaBez(t).length;
      assert.equal(M.podschetSlov(t), n, `${k.id} ${ur}`);
      assert.ok(n >= a && n <= b, `${k.id} ${ur}: ${n}`);
      assert.ok(t.split('\n\n').length >= (ur === 'star' ? 4 : 2), `${k.id} ${ur}: абзацы`);
    }
    assert.deepEqual(M.proveritOpornye(OBRAZCY[k.id].star, k.keywords).net, [], k.id);
  }
});

test('ни одно предложение не повторяется: сочинения, начала, черновики', () => {
  const gde = new Map();
  const dobavit = (t, otkuda) => {
    for (const s of predl(t)) {
      if (s.split(' ').length < 3) continue;
      assert.ok(!gde.has(s), `${otkuda} и ${gde.get(s)}: ${s}`);
      gde.set(s, otkuda);
    }
  };
  const nach = [];
  const kon = [];
  for (const k of KARTINY) {
    for (const ur of ['mlad', 'star']) {
      const t = OBRAZCY[k.id][ur];
      dobavit(t, `${k.id} ${ur}`);
      nach.push(slovaBez(t).slice(0, 2).join(' ').toLowerCase());
      kon.push(slovaBez(t).slice(-3).join(' ').toLowerCase());
      assert.doesNotMatch(t, /я смотрю на картину|очень понравилась|дарит чувство|художник мастерски|неповторим/i, k.id);
    }
    dobavit(k.openings.join(' '), `${k.id} начала`);
    dobavit(Object.values(polya(k)).join(' '), `${k.id} описание`);
  }
  assert.equal(new Set(nach).size, 36, 'начала');
  assert.equal(new Set(kon).size, 36, 'концы');
});

test('опорные слова: склонение, выпадающие гласные, словосочетания целиком', () => {
  const est = (t, w) => M.proveritOpornye(t, [w]).naydeny.length === 1;
  assert.ok(est('Он вынул меч из ножен.', 'ножны'));
  assert.ok(est('Подул сильный ветер, с ветром пришёл холод.', 'ветер'));
  assert.ok(est('Она сидит на камне.', 'камень'));
  assert.ok(est('Снег осел, он рыхлый.', 'рыхлый снег'));
  assert.ok(!est('Лежит снег.', 'рыхлый снег'));
  assert.ok(!est('Стало лучше, и он стал большим.', 'лучи'));
  assert.ok(!est('Стало светло.', 'стая'));
  assert.ok(!est('Конец наступил.', 'конь'));
});

test('помощник: черновик по каждой картине связный и без обрывков', () => {
  for (const k of KARTINY) {
    for (const nachalo of k.openings) {
      const r = M.sobratChernovik({ kartina: k, nachalo, ...polya(k), uroven: 'mlad' });
      assert.ok(r.tekst.startsWith(nachalo));
      assert.equal(r.tekst.split('\n\n').length, 4);
      assert.ok(r.slov >= 80 && r.slov <= 120, `${k.id}: ${r.slov}`);
      assert.doesNotMatch(r.tekst, /undefined|null|\.\.|\s\.|\s\s(?!)/);
      assert.equal(r.plan.length, 5);
    }
    const s = M.sobratChernovik({ kartina: k, ...polya(k), mysl: 'мне хочется туда', uroven: 'star' });
    assert.match(s.tekst, /Сейчас она хранится в (Третьяковской|Русском)/);
    assert.ok(s.tekst.endsWith('Мне хочется туда.'));
    assert.equal(s.status, 'malo');
  }
});

test('помощник: своя картина, обрывки не требуют падежа, предложения идут как есть', () => {
  const r = M.sobratChernovik({ nazvanie: '«Осенний пруд»', hudozhnik: 'И. И. Иванов', sezon: 'зима', vperedi: 'Старый пруд, лодка', seredina: 'мостик.', vdali: 'Лес темнеет. Над ним туча.', svet: 'мягкий, утренний', cveta: 'серая, зелёная', zvuki: 'плеск воды', nastroenie: 'спокойное и задумчивое' });
  assert.equal(r.tekst, [
    'Картина, о которой я расскажу, называется «Осенний пруд». Её автор – И. И. Иванов. Художник изобразил зиму.',
    'Ближе всего к нам – старый пруд, лодка. Чуть дальше – мостик. Лес темнеет. Над ним туча.',
    'Свет на картине мягкий, утренний. Главные краски здесь такие: серая, зелёная.',
    'Если прислушаться, можно представить звуки: плеск воды. Настроение у картины спокойное и задумчивое.',
  ].join('\n\n'));
  assert.match(M.sobratChernovik({ svet: 'луна за тучей' }).tekst, /^Луна за тучей – вот что освещает картину\.$/);
  assert.match(M.sobratChernovik({ nastroenie: 'тихая грусть' }).tekst, /– тихая грусть\.$/);
  assert.equal(M.sobratChernovik({}).status, 'pusto');
  assert.equal(M.sobratChernovik({}).tekst, '');
});

test('счёт слов, предложений, повторов и советы по объёму', () => {
  assert.equal(M.podschetSlov('Кто-то идёт – и всё. 18 картин!'), 6);
  assert.equal(M.podschetPredlozheniy('Один. Два! Три?'), 3);
  assert.deepEqual(M.poiskPovtorov('река река поле'), [{ slovo: 'река', skolko: 2 }]);
  const n = (k) => M.ocenit('слово '.repeat(k), 'mlad').status;
  assert.deepEqual([0, 79, 80, 120, 121].map(n), ['pusto', 'malo', 'norma', 'norma', 'mnogo']);
  assert.match(M.ocenit('слово '.repeat(79)).sovet, /1\u00a0слово/);
});

test('PDF: весь длинный текст попадает на листы и не вылезает за поля', () => {
  const tekst = Array.from({ length: 700 }, (_, i) => `слово${i}`).join(' ');
  const l = M.stranicyPdf({ nazvanie: 'Очень длинное название картины, которое придумал ученик, чтобы проверить перенос строк', hudozhnik: 'Х', plan: KARTINY[0].plan, slova: KARTINY[0].keywords, tekst });
  assert.ok(l.length >= 2);
  const vse = l.flat().filter((x) => x.t).map((x) => x.t).join(' ');
  for (const w of tekst.split(' ')) assert.ok(vse.includes(w), w);
  for (const x of l.flat()) if (x.t) { assert.ok(x.y <= 282, `${x.y}`); assert.ok(x.size >= 4.3); }
  assert.equal(M.stranicyPdf({ plan: KARTINY[0].plan }).length, 1);
});

test('вопросы: верный ответ на разных местах и не всегда самый длинный', () => {
  const q = M.VOPROSY_PROVERKA;
  assert.equal(q.length, 6);
  assert.deepEqual([0, 1, 2].map((m) => q.filter((x) => x.verno === m).length), [2, 2, 2]);
  assert.ok(q.filter((x) => x.otvety[x.verno].length === Math.max(...x.otvety.map((o) => o.length))).length <= 3);
  for (const x of q) { assert.equal(new Set(x.otvety).size, 3); assert.ok(x.podskazka && x.pochemu); assert.ok(!x.podskazka.includes(x.otvety[x.verno])); }
  assert.equal(M.OSHIBKI.length, 10);
  assert.equal(M.VOPROSY_FAQ.length, 8);
  assert.equal(M.SHAGI_OPISANIYA.length, 5);
});

test('листы: 18 карточек, 19 страниц, все картины в опорных словах', () => {
  const L = NABORY.sochkar.LISTY;
  assert.equal(L.length, 18);
  const str = L.flatMap((x) => x.listy());
  assert.equal(str.length, 19);
  const op = L.filter((x) => x.id.includes('-opornye-')).flatMap((x) => x.listy()).join('');
  for (const k of KARTINY) assert.ok(op.includes(`«${k.title}»`), k.id);
  for (const s of str) assert.doesNotMatch(s, /undefined|NaN|→/);
  assert.ok(NABORY.sochkar.svgGlavnaya().length > 1000);
});

test('файлы: размер, тире, запрещённые слова', () => {
  for (const f of ['site/js/engine/sochkar-slova.js', 'site/js/engine/sochkar-obrazcy-1.js', 'site/js/engine/sochkar-obrazcy-2.js', 'site/js/engine/sochkar.js', 'site/js/sochkar-stranica.js', 'scripts/lib/sochkar-nabor.mjs']) {
    const u = new URL(`../${f}`, import.meta.url);
    assert.ok(statSync(u).size < 300 * 1024, f);
    const t = readFileSync(u, 'utf8');
    assert.doesNotMatch(t, /\u2014|\(\?<[=!]|красно[д]ар|малыши|в нашем приложении/i, f);
  }
});

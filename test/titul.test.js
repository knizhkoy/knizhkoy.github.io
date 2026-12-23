// Титульный лист: склонение предмета, раскладка строк и файл Word.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abzacy, komuPredmet, mesta, OFORMLENIE, RABOTY, ramka, razlozhit, vKlasse } from '../site/js/engine/titul.js';
import { docx, zip } from '../site/js/engine/docx.js';
import { shirina } from '../site/js/engine/shirina-times.js';

const D = { vid: 'referat', gde: 'shkola', shkola: 'Средняя школа № 5', predmet: 'История', tema: 'Крещение Руси.', kto: 'Иванов Иван', rod: 'm', klass: '8а', uchitel: 'Петрова А. С.', gorod: 'Самара', god: '2027' };
const slova = (d) => Object.values(abzacy(d)).flat().map((p) => p.t.replace(/\u00a0/g, ' '));

test('предмет склоняется: «по истории», «по окружающему миру»; сложный — в кавычках', () => {
  const kak = {
    История: 'истории', Биология: 'биологии', Физика: 'физике', Математика: 'математике', Алгебра: 'алгебре', Литература: 'литературе', Технология: 'технологии', Право: 'праву', Труд: 'труду', Обществознание: 'обществознанию', Черчение: 'черчению',
    'Русский язык': 'русскому языку', 'Окружающий мир': 'окружающему миру', 'Физическая культура': 'физической культуре', 'Изобразительное искусство': 'изобразительному искусству', 'Литературное чтение': 'литературному чтению', 'Всеобщая история': 'всеобщей истории', 'История России': 'истории России', ОБЖ: 'ОБЖ', ИЗО: 'ИЗО',
  };
  for (const [bylo, stalo] of Object.entries(kak)) assert.equal(komuPredmet(bylo), stalo);
  for (const x of ['Русский язык и литература', 'Основы безопасности и защиты Родины', '', 'Вероятность']) assert.equal(komuPredmet(x), null, x);
  assert.ok(slova({ ...D, predmet: 'Русский язык и литература' }).includes('по предмету «Русский язык и литература»'));
  assert.ok(slova({ ...D, gde: 'kolledzh', klass: 'ИС-21' }).includes('по дисциплине «История»'));
});

test('класс, тема и подписи: кавычки ставим сами, точку убираем, пустое поле исчезает', () => {
  const NB = '\u00a0';
  for (const [a, b] of [['8а', `8${NB}«А» класса`], ['8 «А»', `8${NB}«А» класса`], ['11 класс', '11 класса'], ['подготовительный', 'подготовительный']]) assert.equal(vKlasse(a), b);
  assert.deepEqual(slova(D), ['Средняя школа № 5', 'РЕФЕРАТ', 'по истории', 'на тему:', '«Крещение Руси»', 'Выполнил: ученик 8 «А» класса', 'Иванов Иван', 'Учитель:', 'Петрова А. С.', 'Самара 2027']);
  assert.ok(slova({ ...D, tema: 'Роман "Дубровский" и его герои' }).includes('«Роман „Дубровский“ и его герои»'));
  assert.ok(slova({ ...D, gde: 'kolledzh', klass: 'ИС-21', rod: 'zh' }).includes('Выполнила: студентка группы ИС-21'));
  assert.ok(slova({ ...D, vid: 'proekt', kto: 'Иванов Иван\nПетрова Аня', rod: 'mn' }).includes('Руководитель проекта:'));
  assert.deepEqual(slova({ vid: 'doklad' }), ['ДОКЛАД']); // всё пусто — остаётся вид работы, а не ошибка
  assert.deepEqual(slova({ ...D, vid: 'svoy', svoyVid: 'Эссе' })[1], 'ЭССЕ');
});

test('строки не выходят за поля даже с длинной темой, город и год — внизу', () => {
  const tema = 'Влияние погоды, времени года и длины светового дня на настроение и успехи школьников разных классов в небольшом городе и в сельской местности по данным опросов и дневников наблюдений за два учебных года подряд с выводами и советами';
  for (const oform of Object.keys(OFORMLENIE)) for (const vid of Object.keys(RABOTY)) {
    const [l, p, v, n] = OFORMLENIE[oform].polya;
    const stroki = razlozhit({ ...D, vid, tema }, oform);
    for (const q of stroki) {
      assert.ok(q.x >= l - 0.01 && q.x + q.w <= 210 - p + 0.01, `${oform} ${vid}: ${q.t}`);
      assert.ok(q.y > v && q.y < 297 - n, `${oform} ${vid}: ${q.t}`);
    }
    for (let i = 1; i < stroki.length; i++) assert.ok(stroki[i].y > stroki[i - 1].y, 'строки идут сверху вниз');
    assert.ok(stroki.at(-1).y > 297 - n - 8);
    assert.ok(Math.abs(mesta(oform).vysoty.reduce((s, x) => s + x) - (297 - v - n - 2)) < 0.01);
    for (const r of ramka(oform)) assert.ok(r.x < l && r.y < v, 'рамка снаружи текста');
  }
  assert.ok(Math.abs(shirina('Привет, мир', 1) - 5.278) < 0.01); // ширина букв Times New Roman
});

/** Разбор своего же zip: имена, размеры и контрольные суммы. */
function raspakovat(b) {
  const v = new DataView(b.buffer);
  const out = {};
  let i = 0;
  while (v.getUint32(i, true) === 0x04034b50) {
    const [dl, n] = [v.getUint32(i + 18, true), v.getUint16(i + 26, true)];
    out[new TextDecoder().decode(b.subarray(i + 30, i + 30 + n))] = { crc: v.getUint32(i + 14, true), t: new TextDecoder().decode(b.subarray(i + 30 + n, i + 30 + n + dl)) };
    i += 30 + n + dl;
  }
  assert.equal(v.getUint32(i, true), 0x02014b50, 'после файлов — оглавление');
  assert.equal(v.getUint32(b.length - 22, true), 0x06054b50, 'в конце — подпись архива');
  assert.equal(v.getUint32(b.length - 6, true), i, 'оглавление там, где сказано');
  return out;
}
test('zip: контрольная сумма как у всех', () => {
  assert.equal(raspakovat(zip({ 'a.txt': '123456789' }))['a.txt'].crc, 0xcbf43926); // известная сумма CRC-32
});
test('Word: все части на месте, знаки < и & не ломают файл, порядок элементов по схеме', () => {
  for (const rabota of [false, true]) {
    const f = raspakovat(docx({ ...D, tema: 'Кошки & <собаки>', kto: 'Иванов\nПетров' }, { oform: 'tolstaya', cvet: 'siniy', rabota }));
    assert.deepEqual(Object.keys(f), ['[Content_Types].xml', '_rels/.rels', 'word/document.xml', 'word/_rels/document.xml.rels', 'word/styles.xml', 'word/settings.xml', ...(rabota ? ['word/footer1.xml'] : [])]);
    const doc = f['word/document.xml'].t;
    assert.ok(doc.includes('Кошки &amp;') && doc.includes('&lt;собаки&gt;'));
    for (const { t } of Object.values(f)) { // теги закрыты попарно
      const stek = [];
      for (const [, konec, imya, sam] of t.matchAll(/<(\/?)([\w:]+)[^>]*?(\/?)>/g)) if (konec) assert.equal(stek.pop(), imya); else if (!sam) stek.push(imya);
      assert.equal(stek.length, 0);
    }
    const PORYADOK = ['pStyle', 'keepNext', 'pageBreakBefore', 'tabs', 'spacing', 'ind', 'jc', 'outlineLvl', 'rPr', 'sectPr'];
    for (const t of [doc, f['word/styles.xml'].t]) for (const [, vnutri] of t.matchAll(/<w:pPr>([\s\S]*?)<\/w:pPr>/g)) {
      const deti = [...vnutri.replace(/<w:(rPr|sectPr|tabs)>[\s\S]*?<\/w:\1>/g, '<w:$1/>').matchAll(/<w:(\w+)/g)].map((m) => PORYADOK.indexOf(m[1]));
      assert.deepEqual(deti, [...deti].sort((a, b) => a - b), vnutri);
      assert.ok(!deti.includes(-1), vnutri);
    }
    assert.equal((doc.match(/<w:sectPr>/g) ?? []).length, rabota ? 2 : 1);
    if (rabota) assert.ok(doc.includes('СОДЕРЖАНИЕ') && doc.includes('r:id="rId3"') && f['word/_rels/document.xml.rels'].t.includes('Id="rId3"'));
  }
});

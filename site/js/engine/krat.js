// Общий движок страниц краткого содержания: заголовки, проверка данных, тест, запись для дневника.
// Новое произведение – файл krat-<id>.js с тем же устройством и строка в krat-spisok.js.

export const skl = (n, f1, f2, f5) => {
  const m = Math.abs(Math.trunc(n)) % 100;
  if (m >= 11 && m <= 19) return f5;
  const d = m % 10;
  if (d === 1) return f1;
  if (d >= 2 && d <= 4) return f2;
  return f5;
};

export const kolvoSlov = (text) => (String(text ?? '').match(/[0-9A-Za-zА-Яа-яЁё]+(?:-[0-9A-Za-zА-Яа-яЁё]+)*/g) ?? []).length;

export const kolvoFraz = (text) => String(text ?? '').trim().split(/[.!?…]+[»)]*\s+(?=[А-ЯЁ«–])/).filter(Boolean).length;

/** Как делится подробный пересказ: K.po, а если его нет – по жанру и названиям частей. */
export const poChastyam = (K) => {
  if (K.po) return K.po;
  if (/комедия|драма|трагедия|пьеса/i.test(K.rod)) return 'по действиям';
  return K.chasti.every((c) => /^глава/i.test(c.n)) ? 'по главам' : 'по частям';
};

/** Заголовок до 65 знаков и описание 140–160 знаков для любой книги. Своё можно задать полями K.title и K.opisanie. */
export function meta(K) {
  const po = poChastyam(K);
  const title = K.title ?? [
    `«${K.nazvanie}» – краткое содержание ${po}, герои, тест`,
    `«${K.nazvanie}» – краткое содержание ${po}`,
    `«${K.nazvanie}» – краткое содержание`,
    `${K.nazvanie} – кратко`,
  ].find((t) => t.length <= 65);
  let opisanie = K.opisanie;
  if (!opisanie) {
    const nachala = [
      `Краткое содержание «${K.nazvanie}» (${K.avtor}): очень кратко, кратко и подробно ${po}.`,
      `«${K.nazvanie}» (${K.avtor}): очень кратко, кратко и подробно ${po}.`,
      `«${K.nazvanie}» (${K.avtor}): кратко и ${po}.`,
    ];
    const kuski = ['герои', 'главная мысль', 'смысл названия', 'вопросы с ответами', 'тест', 'читательский дневник', 'листы для печати'];
    const ves = [0, 5, 2, 3, 0, 6, 4]; // что важнее назвать, если всё не помещается
    let luchshiy = -1;
    for (const [n, nachalo] of nachala.entries()) {
      for (let m = 0; m < 2 ** kuski.length; m += 1) {
        const est = kuski.filter((_, i) => m & (1 << i));
        if (est.length < 3 || !est.includes('герои') || !est.includes('тест')) continue;
        const hvost = `${est.slice(0, -1).join(', ')} и ${est.at(-1)}.`;
        const vse = `${nachalo} ${hvost[0].toUpperCase()}${hvost.slice(1)}`;
        const ball = (nachala.length - n) * 100 + kuski.reduce((s, _, i) => s + (m & (1 << i) ? ves[i] : 0), 0);
        if (vse.length >= 140 && vse.length <= 160 && ball > luchshiy) { luchshiy = ball; opisanie = vse; }
      }
    }
  }
  return { title, opisanie };
}

/** Год словами: K.godTekst, если дата создания и дата публикации сильно расходятся. */
export const godStroka = (K) => K.godTekst ?? `${K.god} г.`;

/** Герои для дневника: K.dnevnik.geroi, а если поля нет – имена из таблицы героев. */
export const geroiStroka = (K) => K.dnevnik.geroi ?? `${K.geroi.map((g) => g.imya).join(', ')}.`;

export function dnevnikZapis(K, mnenie = '') {
  const svoe = String(mnenie ?? '').trim();
  const itog = svoe || K.dnevnik.mnenie;
  return [
    `Автор: ${K.avtorPolno}`,
    `Название: «${K.nazvanie}» (${K.rod}, ${godStroka(K)})`,
    `Главные герои: ${geroiStroka(K)}`,
    `О чём произведение: ${K.dnevnik.sut}`,
    `Главная мысль: ${K.mysl}`,
    `Моё мнение: ${itog}`,
  ].join('\n');
}

export function proveritTest(K, vybor) {
  const voprosy = K.test;
  let verno = 0;
  let otvecheno = 0;
  const razbor = voprosy.map((q, i) => {
    const raw = vybor[i];
    const otv = raw === null || raw === undefined || raw === '' ? null : Number(raw);
    const ok = otv !== null && Number.isInteger(otv) && otv === q.b;
    if (otv !== null && Number.isInteger(otv)) otvecheno += 1;
    if (ok) verno += 1;
    return {
      nomer: i + 1,
      otv,
      vernyy: q.b,
      vernyyTekst: q.o[q.b],
      ok,
      podskazka: q.h,
      poyasnenie: q.p,
    };
  });
  return {
    verno,
    otvecheno,
    vsego: voprosy.length,
    razbor,
  };
}

const POLYA = {
  chasti: ['n'],
  geroi: ['imya', 'kto', 'harakter', 'postupok'],
  citaty: ['t', 'o'],
  slova: ['s', 'z'],
  test: ['v', 'h', 'p'],
  voprosy: ['v', 'o'],
  tezisy: ['t', 'd'],
  chasto: ['v', 'o'],
};

/** Проверка одной книги: пустой список – всё в порядке. */
export function proveritKnigu(K) {
  const oshibki = [];
  if (!K || typeof K !== 'object') return ['нет объекта книги'];
  for (const pole of ['id', 'papka', 'avtor', 'avtorPolno', 'avtorGody', 'nazvanie', 'rod', 'god', 'klass', 'minuta', 'tema', 'mysl', 'smysl', 'konflikt']) {
    if (typeof K[pole] !== 'string' || !K[pole].trim()) oshibki.push(`пустое поле ${pole}`);
  }
  const skolko = (pole, ot, doo) => {
    const n = Array.isArray(K[pole]) ? K[pole].length : 0;
    if (n < ot || n > doo) oshibki.push(`${pole}: ${n}, нужно ${ot === doo ? ot : `${ot}–${doo}`}`);
  };
  skolko('kratko', 5, 8);
  skolko('chasti', 2, 40);
  skolko('geroi', 5, 12);
  skolko('plan', 9, 14);
  // Пустой список – если цитировать нельзя (автор ещё под охраной): раздел и строка «Цитата» не выводятся
  if (!Array.isArray(K.citaty) || K.citaty.length) skolko('citaty', 5, 8);
  skolko('slova', 8, 14);
  skolko('test', 14, 14);
  skolko('voprosy', 6, 6);
  skolko('tezisy', 4, 4);
  skolko('chasto', 6, 6);
  if (!K.dnevnik?.sut?.trim() || !K.dnevnik?.mnenie?.trim()) oshibki.push('dnevnik: нужны sut и mnenie');
  if (oshibki.length) return oshibki;

  for (const [spisok, polya] of Object.entries(POLYA)) {
    K[spisok].forEach((x, i) => polya.forEach((p) => { if (typeof x[p] !== 'string' || !x[p].trim()) oshibki.push(`${spisok}[${i}].${p}: пусто`); }));
  }
  K.chasti.forEach((c, i) => { if (!Array.isArray(c.t) || !c.t.length) oshibki.push(`chasti[${i}]: нет абзацев`); });
  if (K.papka !== `kratkoe-soderzhanie-${K.id}`) oshibki.push(`papka не совпадает с id: ${K.papka}`);
  if (oshibki.length) return oshibki;

  // Объёмы
  const obem = (nazv, n, ot, doo) => { if (n < ot || n > doo) oshibki.push(`${nazv}: ${n}, нужно ${ot}–${doo}`); };
  const slovKratko = kolvoSlov(K.kratko.join(' '));
  obem('minuta, слов', kolvoSlov(K.minuta), 50, 115);
  obem('minuta, фраз', kolvoFraz(K.minuta), 3, 8);
  obem('kratko, слов', slovKratko, 250, 480);
  if (kolvoSlov(K.chasti.flatMap((c) => c.t).join(' ')) <= slovKratko) oshibki.push('chasti: подробный пересказ не длиннее краткого');

  // Тест
  const poz = [0, 0, 0, 0];
  K.test.forEach((q, i) => {
    if (!Array.isArray(q.o) || q.o.length !== 4 || new Set(q.o.map((x) => x.trim().toLowerCase())).size !== 4) { oshibki.push(`вопрос ${i + 1}: нужно 4 разных варианта`); return; }
    if (!Number.isInteger(q.b) || q.b < 0 || q.b > 3) { oshibki.push(`вопрос ${i + 1}: неверный номер ответа`); return; }
    poz[q.b] += 1;
    if (q.o[q.b].length > Math.max(...q.o.filter((_, k) => k !== q.b).map((x) => x.length))) oshibki.push(`вопрос ${i + 1}: верный ответ длиннее всех`);
    if (q.h.trim().length < 10) oshibki.push(`вопрос ${i + 1}: нужна подсказка`);
    if (q.p.trim().length < 10) oshibki.push(`вопрос ${i + 1}: нужно пояснение`);
  });
  if (Math.min(...poz) < 2) oshibki.push(`перекос позиций ответов: ${poz.join(', ')}`);

  // Страница
  const m = meta(K);
  if (!m.title || m.title.length > 65) oshibki.push(`title: ${m.title}`);
  if (!m.opisanie || m.opisanie.length < 140 || m.opisanie.length > 160) oshibki.push(`описание не 140–160 знаков: ${m.opisanie}`);
  return oshibki;
}

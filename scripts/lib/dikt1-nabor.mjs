// Листы А4 для страницы «Диктанты для 1 класса» (11 наборов, 18 листов).
import { SLOVA_BANK, PREDL_BANK } from '../../site/js/engine/dikt1-slova.js';
import { TEKSTY_BANK, ZRITELNYE } from '../../site/js/engine/dikt1-teksty.js';
import { obyom, schitatSlova, slovaSkl } from '../../site/js/engine/dikt1.js';
import { abzac, levo, liniya, listy, OTV, pole, T, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

/** Блок косой линейки для первоклассника: n рабочих строк, начиная с y0. */
function kosayaLineyka(x1, x2, y0, n, shag = 16) {
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const y = y0 + i * shag;
    // Рабочая строка: верхняя и нижняя тонкие линии + средняя пунктирная
    out.push(liniya(x1, y, x2, y, 0.28, '#7799bb'));
    out.push(liniya(x1, y + 6, x2, y + 6, 0.35, '#557799'));
    // Косые вспомогательные линии (через каждые 12 мм)
    for (let x = x1 + 6; x < x2 - 2; x += 12) {
      out.push(liniya(x, y + 8, x + 4.5, y - 2, 0.14, '#c0d0e0'));
    }
  }
  return out;
}

/** Тексты для взрослого: 1 четверть (слоги и первые слова). */
const vzroslyy1 = () => {
  const out = zagolovok('Диктанты для взрослого · 1 четверть', 'Слоги и первые слова. Читайте медленно, делайте паузы между словами');
  const sp = SLOVA_BANK.filter((d) => d.chetvert === '1').slice(0, 10);
  let y = 40;
  sp.forEach((d, i) => {
    const a = abzac(`${i + 1}. ${d.nazv} (${obyom(d)}): ${d.tekst}`, 14, y, 172, 5.6, { shag: 8 });
    out.push(...a.chasti);
    y = a.niz + 10;
    if (i < sp.length - 1) out.push(liniya(14, y - 9.5, 196, y - 9.5, 0.18, '#cccccc'));
  });
  const pod = abzac('Совет взрослому: диктуйте не дольше 10 минут. В конце попросите ребёнка прочитать написанное вслух и похвалите за старание.', 14, Math.max(y + 4, 248), 172, 4.2, { c: '#444' });
  out.push(pole(12, Math.max(y + 1, 243), 186, 26, '#fffdf3', 0.3), ...pod.chasti);
  return out;
};

/** Тексты для взрослого: 2 четверть (слова и простые предложения). */
const vzroslyy2 = () => {
  const out = zagolovok('Диктанты для взрослого · 2 четверть', 'Слова с орфограммами и короткие предложения по 2–4 слова');
  const sp = [
    ...SLOVA_BANK.filter((d) => d.chetvert === '2').slice(0, 5),
    ...PREDL_BANK.filter((d) => d.chetvert === '2').slice(0, 5),
  ];
  let y = 36;
  sp.forEach((d, i) => {
    const a = abzac(`${i + 1}. ${d.nazv} (${obyom(d)}): ${d.tekst}`, 14, y, 172, 5.2, { shag: 7.4 });
    out.push(...a.chasti);
    y = a.niz + (d.podskazki ? 0.5 : 6);
    if (d.podskazki) {
      const p = abzac(`Подсказка: ${d.podskazki}.`, 18, y, 168, 4.6, { c: OTV, shag: 6 });
      out.push(...p.chasti);
      y = p.niz + 6;
    }
    if (i < sp.length - 1) out.push(liniya(14, y - 7, 196, y - 7, 0.18, '#cccccc'));
  });
  const pod = abzac('Трудные слова перед диктовкой напишите на листе и разберите с ребёнком вслух. Отметок в первом классе не ставят.', 14, Math.max(y + 4, 248), 172, 4.2, { c: '#444' });
  out.push(pole(12, Math.max(y + 1, 243), 186, 26, '#fffdf3', 0.3), ...pod.chasti);
  return out;
};

/** Тексты для взрослого: 3 четверть (предложения и короткие тексты). */
const vzroslyy3 = () => {
  const out = zagolovok('Диктанты для взрослого · 3 четверть', 'Предложения по 4–6 слов и короткие тексты по 8–12 слов');
  const sp = [
    ...PREDL_BANK.filter((d) => d.chetvert === '3').slice(0, 4),
    ...TEKSTY_BANK.filter((d) => d.chetvert === '3').slice(0, 4),
  ];
  let y = 36;
  sp.forEach((d, i) => {
    const a = abzac(`${i + 1}. ${d.nazv} (${obyom(d)}): ${d.tekst}`, 14, y, 172, 5, { shag: 6.8 });
    out.push(...a.chasti);
    y = a.niz + (d.podskazki ? 1 : 4.5);
    if (d.podskazki) {
      const p = abzac(`Подсказка: ${d.podskazki}.`, 18, y, 168, 4.2, { c: OTV, shag: 5.8 });
      out.push(...p.chasti);
      y = p.niz + 5;
    }
    if (i < sp.length - 1) out.push(liniya(14, y - 6.4, 196, y - 6.4, 0.18, '#cccccc'));
  });
  const pod = abzac('Сначала прочитайте весь текст, потом диктуйте по одному предложению. В конце прочитайте ещё раз для проверки.', 14, Math.max(y + 3, 250), 172, 4.2, { c: '#444' });
  out.push(pole(12, Math.max(y, 245), 186, 25, '#fffdf3', 0.3), ...pod.chasti);
  return out;
};

/** Тексты для взрослого: 4 четверть (короткие тексты 15–20 слов). */
const vzroslyy4 = () => {
  const out = zagolovok('Диктанты для взрослого · 4 четверть', 'Короткие связные тексты по 15–20 слов с трудными словами');
  const sp = TEKSTY_BANK.filter((d) => d.chetvert === '4').slice(0, 6);
  let y = 36;
  sp.forEach((d, i) => {
    const a = abzac(`${i + 1}. ${d.nazv} (${obyom(d)})`, 14, y, 172, 4.6, { zhirno: true, shag: 6.4 });
    out.push(...a.chasti);
    y = a.niz + 1;
    const b = abzac(d.tekst, 14, y, 172, 4.4, { shag: 6.4 });
    out.push(...b.chasti);
    y = b.niz + 1;
    const p = abzac(`Слова для подсказки: ${d.podskazki}.`, 18, y, 168, 4.2, { c: OTV, shag: 5.8 });
    out.push(...p.chasti);
    y = p.niz + 4.5;
    if (i < sp.length - 1) out.push(liniya(14, y - 6.4, 196, y - 6.4, 0.18, '#cccccc'));
  });
  const pod = abzac('Если ребёнок забыл середину предложения, спокойно повторите его ещё раз. Оценивайте работу словом.', 14, Math.max(y + 2, 250), 172, 4.2, { c: '#444' });
  out.push(pole(12, Math.max(y - 1, 245), 186, 25, '#fffdf3', 0.3), ...pod.chasti);
  return out;
};

/** Контрольный диктант (для 1 полугодия и года). */
const kontrolnyy = (nazv, t, zad) => (otvety) => {
  if (!otvety) {
    const out = zagolovok(nazv, 'Запиши текст аккуратно в косую линейку и выполни задание внизу');
    out.push(levo('Имя', 14, 35, 4.4), liniya(26, 36, 122, 36, 0.3, '#222'), levo('Дата', 132, 35, 4.4), liniya(146, 36, 196, 36, 0.3, '#222'));
    out.push(...kosayaLineyka(14, 196, 48, 10, 16));
    const y = 216;
    out.push(pole(12, y, 186, 56, '#fffdf3', 0.35), levo('Задание после диктанта:', 16, y + 9, 4.5, { zhirno: true, c: OTV }));
    const z = abzac(zad.vopros, 16, y + 18, 172, 4.4, { shag: 6.4 });
    out.push(...z.chasti);
    out.push(liniya(16, y + 42, 192, y + 42, 0.25, '#888'));
    out.push(levo('Обрати внимание на аккуратность букв и точки в конце предложений.', 16, 266, 4.2, { c: '#555' }));
    return out;
  }
  const out = zagolovok(`${nazv}: текст и ответы`, 'Лист для взрослого. Отметок в 1 классе нет');
  const a = abzac(`Текст диктанта (${slovaSkl(schitatSlova(t.tekst))}):`, 14, 42, 172, 4.8, { zhirno: true, c: OTV });
  out.push(...a.chasti);
  const b = abzac(t.tekst, 14, a.niz + 9, 172, 5.4, { shag: 8.2 });
  out.push(pole(12, a.niz + 1, 186, b.niz - a.niz + 8, '#fffdf3', 0.35), ...b.chasti);
  let y = b.niz + 18;
  const p = abzac(t.podskazki ? `Слова для подсказки (написать на доске): ${t.podskazki}.` : 'Слова для подсказки не нужны: всё пишется по известным правилам.', 14, y, 172, 4.4, { shag: 6.4 });
  out.push(...p.chasti);
  y = p.niz + 12;
  out.push(levo('Ответ к заданию:', 14, y, 4.8, { zhirno: true, c: OTV }));
  const z = abzac(zad.otvet, 14, y + 10, 172, 4.6, { zhirno: true, shag: 6.8 });
  out.push(...z.chasti);
  const sov = abzac('Как проверить: проговорите вместе каждую ошибку спокойно. Не ставьте цифровую отметку, лучше отметьте удачные слова.', 14, 246, 172, 4.3, { c: '#444', shag: 6.2 });
  out.push(pole(12, 240, 186, 30, '#f6f3e8', 0.3), ...sov.chasti);
  return out;
};

/** Спиши слова в косую линейку. */
const SPISHI_SLOVA = ['мама', 'лыжи', 'чашка', 'щука', 'Коля', 'дуб', 'ель', 'письмо'];
const spishi = (otvety) => {
  const out = zagolovok(otvety ? 'Спиши слова: образец' : 'Спиши слова в косую линейку', otvety ? 'Проверь каждую букву и поставь точку' : 'Прочитай слово, проговори по слогам и спиши аккуратно');
  let y = 40;
  SPISHI_SLOVA.forEach((sl, i) => {
    out.push(levo(`${i + 1}. ${sl}`, 14, y, 5.2, { zhirno: true }));
    if (otvety) {
      out.push(levo(sl, 68, y, 5.4, { zhirno: true, c: OTV }));
    } else {
      out.push(...kosayaLineyka(64, 194, y - 4, 1, 16));
    }
    y += 26;
  });
  const pod = abzac(otvety ? 'Все 8 слов списаны верно? Похвали себя за аккуратные буквы!' : 'Списывай без спешки. Сначала смотри на слово целиком, потом пиши.', 14, 256, 172, 4.3, { c: '#444' });
  out.push(pole(12, 250, 186, 24, '#fffdf3', 0.3), ...pod.chasti);
  return out;
};

/** Вставь букву. */
const VSTAV = [
  ['лыж_', 'ы или и', 'лыжи'],
  ['ш_шка', 'ы или и', 'шишка'],
  ['ч_шка', 'а или я', 'чашка'],
  ['рощ_', 'а или я', 'роща'],
  ['щ_ка', 'у или ю', 'щука'],
  ['ч_до', 'у или ю', 'чудо'],
  ['еж_', 'ы или и', 'ежи'],
  ['туч_', 'а или я', 'туча'],
  ['ищ_', 'у или ю', 'ищу'],
  ['кон_ки', 'ь или ничего', 'коньки'],
];
const vstavBukvu = (otvety) => {
  const out = zagolovok(otvety ? 'Вставь букву: ответы' : 'Вставь пропущенную букву', otvety ? 'Правила: жи–ши, ча–ща, чу–щу и мягкий знак' : 'Вспомни правило и впиши нужную букву на линию');
  let y = 40;
  VSTAV.forEach(([sl, pod, otv], i) => {
    const col = i < 5 ? 0 : 1;
    const row = i % 5;
    const x = col ? 108 : 14;
    const yy = 48 + row * 40;
    out.push(levo(`${i + 1}. ${otvety ? otv : sl}`, x, yy, 5.4, { zhirno: true, c: otvety ? OTV : '#222' }));
    out.push(levo(`(${pod})`, x + 6, yy + 9, 4.2, { c: '#555' }));
    if (!otvety) out.push(liniya(x + 6, yy + 22, x + 76, yy + 22, 0.25, '#888'));
  });
  y = 252;
  const prav = abzac('Запомни: жи–ши пиши с буквой и, ча–ща пиши с буквой а, чу–щу пиши с буквой у.', 14, y, 172, 4.4, { zhirno: true });
  out.push(pole(12, 245, 186, 28, '#fffdf3', 0.35), ...prav.chasti);
  return out;
};

/** Исправь ошибки. */
const ISPRAV = [
  ['У ели жывут ежы.', 'У ели живут ежи.'],
  ['На столе стоит чяшка.', 'На столе стоит чашка.'],
  ['В реке плывёт щюка.', 'В реке плывёт щука.'],
  ['коля кормит пса шарика.', 'Коля кормит пса Шарика.'],
  ['Под дубом вырос грип.', 'Под дубом вырос гриб.'],
  ['На белом крылце писмо.', 'На белом крыльце письмо.'],
];
const ispravOshibki = (otvety) => {
  const out = zagolovok(otvety ? 'Исправь ошибки: ответы' : 'Исправь ошибки в предложениях', otvety ? 'Проверь себя по готовым предложениям' : 'Найди ошибки в каждом предложении и запиши его верно');
  let y = 40;
  ISPRAV.forEach(([bad, good], i) => {
    const a = abzac(`${i + 1}. ${bad}`, 14, y, 172, 4.8, { zhirno: true, shag: 6.8 });
    out.push(...a.chasti);
    y = a.niz + 2;
    if (otvety) {
      const b = abzac(good, 18, y + 1, 168, 4.8, { zhirno: true, c: OTV, shag: 6.8 });
      out.push(...b.chasti);
      y = b.niz + 11;
    } else {
      out.push(...kosayaLineyka(18, 194, y + 4, 1, 16));
      y += 23;
    }
  });
  const pod = abzac('Проверь в каждом предложении первую букву, орфограмму и точку в конце.', 14, 256, 172, 4.2, { c: '#444' });
  out.push(pole(12, 250, 186, 22, '#fffdf3', 0.3), ...pod.chasti);
  return out;
};

/** Слоговой диктант. */
const SLOGI_ZAD = ['ма, ла, му, лу, мо, ло', 'на, ра, са, но, ро, со', 'жи, ши, жа, ша, жу, шу', 'ча, ща, чи, щи, чу, щу', 'ам, ан, ал, ас, ом, он'];
const slogovoy = (otvety) => {
  if (!otvety) {
    const out = zagolovok('Слоговой диктант', 'Слушай слоги и записывай их через запятую в косую линейку');
    out.push(levo('Имя', 14, 35, 4.4), liniya(26, 36, 122, 36, 0.3, '#222'), levo('Дата', 132, 35, 4.4), liniya(146, 36, 196, 36, 0.3, '#222'));
    let y = 52;
    SLOGI_ZAD.forEach((_, i) => {
      out.push(levo(`Строка ${i + 1}:`, 14, y - 3, 4.4, { zhirno: true }));
      out.push(...kosayaLineyka(14, 196, y + 2, 1, 16));
      y += 38;
    });
    const pod = abzac('После записи прочитай каждую строчку вслух и проверь, все ли слоги на месте.', 14, 252, 172, 4.3, { c: '#444' });
    out.push(pole(12, 246, 186, 25, '#fffdf3', 0.3), ...pod.chasti);
    return out;
  }
  const out = zagolovok('Слоговой диктант: текст для взрослого', 'Читайте слоги чётко, с паузой 2–3 секунды');
  let y = 46;
  SLOGI_ZAD.forEach((st, i) => {
    out.push(levo(`Строка ${i + 1}:`, 14, y, 5, { zhirno: true, c: OTV }));
    out.push(levo(st, 52, y, 5.4, { zhirno: true }));
    out.push(liniya(14, y + 10, 196, y + 10, 0.2, '#cccccc'));
    y += 36;
  });
  const pod = abzac('Напомните ребёнку перед строками 3 и 4: жи–ши с буквой и, ча–ща с а, чу–щу с у.', 14, 248, 172, 4.3, { c: '#444' });
  out.push(pole(12, 242, 186, 26, '#fffdf3', 0.3), ...pod.chasti);
  return out;
};

/** Зрительный диктант для показа (2 листа: карточки + бланк ученика). */
const zritPokaz = () => {
  const out = zagolovok('Зрительный диктант: карточки для показа', 'Покажите одну строку на 4–8 секунд, затем закройте листом бумаги');
  const n = ZRITELNYE[1];
  let y = 42;
  n.predl.forEach((p, i) => {
    out.push(pole(14, y, 182, 28, '#fffdf3', 0.4));
    out.push(levo(`${i + 1}.`, 20, y + 16, 5.4, { zhirno: true, c: OTV }));
    out.push(T(p, 110, y + 16.5, 6.2, { zhirno: true }));
    y += 34;
  });
  const pod = abzac('Увеличивайте время только если предложение длинное. Главное – запомнить образ слов целиком.', 14, 252, 172, 4.2, { c: '#444' });
  out.push(...pod.chasti);
  return out;
};

const zritBlank = () => {
  const out = zagolovok('Зрительный диктант: бланк для тебя', 'Прочитай предложение, запомни его и запиши по памяти');
  out.push(levo('Имя', 14, 35, 4.4), liniya(26, 36, 122, 36, 0.3, '#222'), levo('Дата', 132, 35, 4.4), liniya(146, 36, 196, 36, 0.3, '#222'));
  let y = 50;
  for (let i = 0; i < 6; i += 1) {
    out.push(levo(`${i + 1}.`, 14, y + 4, 4.8, { zhirno: true, c: OTV }));
    out.push(...kosayaLineyka(24, 196, y, 1, 16));
    y += 32;
  }
  const pod = abzac('Сверь каждую запись с карточкой. Если есть ошибка, обведи слово и запиши рядом верно.', 14, 250, 172, 4.2, { c: '#444' });
  out.push(pole(12, 244, 186, 26, '#fffdf3', 0.3), ...pod.chasti);
  return out;
};

// Простая иконка SVG только из rect, line, path, circle, text (без ellipse и aria-label).
const ikona = `<rect x="20" y="16" width="80" height="62" rx="4" fill="#fffdf3" stroke="#222" stroke-width="2"/><line x1="28" y1="30" x2="92" y2="30" stroke="#7799bb" stroke-width="1.5"/><line x1="28" y1="42" x2="92" y2="42" stroke="#7799bb" stroke-width="1.5"/><line x1="28" y1="54" x2="92" y2="54" stroke="#7799bb" stroke-width="1.5"/><circle cx="34" cy="66" r="3" fill="#b30062"/><text x="60" y="48" font-size="18" font-weight="700" text-anchor="middle" fill="#b30062">Аа</text>`;

const dikt1 = nabor('diktanty-1-klass', [
  { id: 'vzroslyy-1-chetvert', n: 'Тексты для взрослого: 1 четверть', alt: 'десять диктантов из слогов и первых слов для 1 класса', t: '1 четверть: для взрослого', listy: listy(vzroslyy1) },
  { id: 'vzroslyy-2-chetvert', n: 'Тексты для взрослого: 2 четверть', alt: 'десять диктантов из слов и коротких предложений', t: '2 четверть: для взрослого', listy: listy(vzroslyy2) },
  { id: 'vzroslyy-3-chetvert', n: 'Тексты для взрослого: 3 четверть', alt: 'восемь диктантов из предложений и коротких текстов', t: '3 четверть: для взрослого', listy: listy(vzroslyy3) },
  { id: 'vzroslyy-4-chetvert', n: 'Тексты для взрослого: 4 четверть', alt: 'шесть связных текстов по 15–20 слов с подсказками', t: '4 четверть: для взрослого', listy: listy(vzroslyy4) },
  {
    id: 'kontrolnyy-polugodie',
    n: 'Контрольный диктант за 1 полугодие',
    alt: 'бланк в косую линейку и лист взрослого с текстом и ответом',
    t: 'Контрольный: 1 полугодие',
    listy: dva(kontrolnyy(
      'Контрольный диктант · 1 полугодие',
      TEKSTY_BANK.find((d) => d.id === 't-1-06'),
      { vopros: 'Выпиши из текста два слова с жи–ши и подчеркни буквы и.', otvet: 'Лыжи, тишина.' }
    )),
  },
  {
    id: 'kontrolnyy-god',
    n: 'Контрольный диктант за год',
    alt: 'бланк в косую линейку и итоговый текст с заданием и ответом',
    t: 'Контрольный: итог года',
    listy: dva(kontrolnyy(
      'Итоговый диктант · 1 класс',
      TEKSTY_BANK.find((d) => d.id === 't-4-08'),
      { vopros: 'Выпиши имена детей из текста и подчеркни заглавную букву.', otvet: 'Игорь, Света.' }
    )),
  },
  { id: 'spishi-slova', n: 'Спиши слова в косую линейку', alt: 'восемь слов с косой линейкой и лист-образец', t: 'Спиши слова', listy: dva(spishi) },
  { id: 'vstav-bukvu', n: 'Вставь букву: жи–ши, ча–ща, чу–щу, ь', alt: 'десять слов с пропусками и лист с ответами', t: 'Вставь букву', listy: dva(vstavBukvu) },
  { id: 'isprav-oshibki', n: 'Исправь ошибки в предложениях', alt: 'шесть предложений с ошибками и ответы', t: 'Исправь ошибки', listy: dva(ispravOshibki) },
  { id: 'slogovoy-diktant', n: 'Слоговой диктант в косую линейку', alt: 'бланк для ребёнка и текст слогов для взрослого', t: 'Слоговой диктант', listy: dva(slogovoy) },
  { id: 'zritelnyy-pokaz', n: 'Зрительный диктант для показа', alt: 'карточки для показа и бланк для ученика', t: 'Зрительный диктант', listy: listy(zritPokaz, zritBlank) },
], [0, 4, 5, '#b30062'], ['Диктанты', '1 класс, А4', ikona]);

export const NABORY = { dikt1 };

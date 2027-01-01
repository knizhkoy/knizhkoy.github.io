// Листы А4 для страниц «Изложения, 7 и 8 класс: подробные и сжатые».
// По 14 листов на класс: 7 позиций × 2 листа.
// Листы собираем функцией listy из chasti-lista.mjs: размер строк считаем здесь сами, под высоту листа.

import {
  KLASSY,
  podpisVida,
  PRIEMY_SZHATIYA,
  schitatSlova,
  slovaSkl,
  tekstyKlassa,
} from '../../site/js/engine/izl78.js';
import { abzac, levo, liniya, listy, OTV, pole, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

/** Пара: лист ученика и лист учителя. */
const dva = (f) => listy(() => f(false), () => f(true));

const SHIR = 182;
const NIZ_MAX = 281;

/** Самый крупный кегль, при котором лист помещается. sobrat(size) возвращает { out, y }. */
const podobrat = (nazv, sobrat, ot = 5, dO = 4.1) => {
  for (let size = ot; size >= dO - 1e-9; size -= 0.05) {
    const r = sobrat(size);
    if (r.y <= NIZ_MAX) return r.out;
  }
  throw Error(`Не помещается на лист: ${nazv}`);
};

const imyaData = () => [
  levo('Имя', 14, 36, 4.4),
  liniya(26, 37, 120, 37, 0.3, '#222'),
  levo('Дата', 130, 36, 4.4),
  liniya(144, 37, 196, 37, 0.3, '#222'),
];

const linii = (y0, y1, shag = 9.0, x1 = 14, x2 = 196) => {
  const out = [];
  for (let y = y0; y <= y1; y += shag) out.push(liniya(x1, y, x2, y, 0.24, '#99a8b8'));
  return out;
};

const zadanie = (item, slov) => item.vid === 'szhatoe'
  ? `Напиши сжатое изложение: примерно ${Math.round(slov / 30) * 10 - 10}–${Math.round(slov / 30) * 10 + 10} слов, все микротемы на месте.`
  : 'Напиши подробное изложение: сохрани порядок событий и важные подробности.';

/** Лист ученика (otvety = false) и лист учителя: текст, план, ответы, сжатый образец (otvety = true). */
const listIzlozheniya = (klass, item) => (otvety) => {
  const slov = schitatSlova(item.abzacy.join(' '));
  const vid = podpisVida(item.vid);
  const kontr = item.kontrolnyy === 'polugodie' ? ' · контрольное за полугодие' : item.kontrolnyy === 'god' ? ' · итоговое за год' : '';

  if (!otvety) {
    const out = [
      ...zagolovok(item.nazv, `${klass} класс · изложение ${vid}${kontr} · лист ученика`),
      ...imyaData(),
      levo('Послушай текст и запиши микротему каждого абзаца', 14, 47, 4.5, { zhirno: true, c: OTV }),
    ];
    const rows = [['№', 'Микротема и опорные слова'], ...item.plan.map((_, i) => [String(i + 1), ''])];
    const tb = tablica(14, 51, [14, 168], 10.5, rows, { size: 4.4, shapka: 7.5, shs: 4.2, levyy: [1] });
    out.push(...tb.chasti);
    let y = tb.niz + 7.5;
    const blok = (zag, s) => {
      out.push(levo(zag, 14, y, 4.5, { zhirno: true, c: OTV }));
      const a = abzac(s, 14, y + 6, SHIR, 4.4, { shag: 5.9 });
      out.push(...a.chasti);
      y = a.niz + 2.5;
    };
    blok('Трудные слова', `${item.trudnye.map(([w]) => w).join(', ')}.`);
    blok('Ответь устно', item.voprosy.map((v, i) => `${i + 1})\u00a0${v.vopros}`).join(' '));
    blok('Задание', `${zadanie(item, slov)} Продолжить можно на обороте.`);
    out.push(...linii(y + 5, NIZ_MAX, 8.5));
    return out;
  }

  return podobrat(item.nazv, (size) => {
    const shag = size * 1.32;
    const out = zagolovok(`${item.nazv}: лист учителя`, `${klass} класс · изложение ${vid}${kontr} · ${slovaSkl(slov)}`);
    let y = 38;
    for (const p of item.abzacy) {
      const a = abzac(p, 14, y, SHIR, size, { shag });
      out.push(...a.chasti);
      y = a.niz + 1;
    }
    out.push(pole(11, 31.5, 188, y - shag - 28.5, 'none', 0.35));
    y += 5;
    const zag = (n) => { out.push(levo(n, 14, y, size * 1.06, { zhirno: true, c: OTV })); y += shag * 1.08; };
    const ab = (s) => { const a = abzac(s, 14, y, SHIR, size, { shag }); out.push(...a.chasti); y = a.niz; };
    zag('План');
    item.plan.forEach((q, i) => ab(`${i + 1}. ${q.mysl}`));
    y += 2.2;
    zag('Ответы на вопросы');
    item.voprosy.forEach((v, i) => ab(`${i + 1}. ${v.otvet}`));
    y += 2.2;
    zag(`Образец сжатого изложения (${slovaSkl(schitatSlova(item.obrazecSzhat))})`);
    ab(item.obrazecSzhat);
    return { out, y: y - shag };
  });
};

/** Памятка: порядок работы и приёмы сжатия. */
const listPamyatka1 = (klass) => () => podobrat('памятка', (size) => {
  const shag = size * 1.36;
  const out = zagolovok(`Памятка по изложению, ${klass} класс`, 'Порядок работы и приёмы сжатия текста');
  let y = 37;
  const zag = (n) => { out.push(levo(n, 14, y, size * 1.1, { zhirno: true, c: OTV })); y += shag * 1.25; };
  zag('Как работать над изложением');
  for (const s of [
    '1. Прослушай текст целиком. Пойми, о чём он и какая в нём главная мысль.',
    '2. Раздели текст на части и запиши микротему каждой части своими словами.',
    '3. Выпиши опорные слова, имена, даты и числа.',
    '4. Напиши черновик по плану. Не старайся вспомнить каждое предложение дословно.',
    '5. Проверь, связаны ли абзацы, нет ли повторов и ошибок.',
  ]) {
    const a = abzac(s, 14, y, SHIR, size, { shag });
    out.push(...a.chasti);
    y = a.niz + 1.2;
  }
  y += 4;
  zag('Три приёма сжатия');
  for (const pr of PRIEMY_SZHATIYA) {
    const verh = y - shag * 0.9;
    const telo = [];
    for (const [s, o] of [[`${pr.priem}. ${pr.sut}`, { zhirno: true }], [`Было: ${pr.bylo}`, {}], [`Стало: ${pr.stalo}`, { zhirno: true, c: OTV }]]) {
      const a = abzac(s, 17, y, SHIR - 6, size, { shag, ...o });
      telo.push(...a.chasti);
      y = a.niz + 1.2;
    }
    out.push(pole(12, verh, 186, y - verh - shag * 0.45, '#fffdf3', 0.3), ...telo);
    y += shag * 0.95;
  }
  return { out, y: y - shag * 1.4 };
}, 5.4);

/** Чек-лист самопроверки и таблица видов изложения. */
const listPamyatka2 = (klass) => () => {
  const out = [
    ...zagolovok(`Проверь своё изложение, ${klass} класс`, 'Поставь галочку, когда пункт проверен'),
  ];
  let y = 40;
  for (const p of [
    'Все микротемы переданы, порядок частей сохранён.',
    'Имена, даты, числа и названия написаны верно.',
    'В соседних предложениях нет лишних повторов одного слова.',
    'Каждая часть начинается с красной строки, части связаны между собой.',
    'Если изложение сжатое, сокращён каждый абзац, а не только один.',
    'Знаки препинания при прямой речи расставлены правильно.',
    'Причастные и деепричастные обороты проверены, запятые на месте.',
    'Трудные слова сверены со списком или словарём.',
    'Текст перечитан целиком, неловкие фразы исправлены.',
  ]) {
    out.push(pole(14, y - 5.1, 6.4, 6.4, '#fff', 0.35));
    const a = abzac(p, 25, y, SHIR - 12, 5, { shag: 6.6 });
    out.push(...a.chasti);
    y = a.niz + 7;
  }
  y += 5;
  out.push(levo('Какие бывают изложения', 14, y, 5, { zhirno: true, c: OTV }));
  const tb = tablica(14, y + 5, [54, 128], 14, [
    ['Вид изложения', 'Главная задача'],
    ['Подробное', 'Сохрани порядок событий и важные детали'],
    ['Сжатое', 'Сократи примерно втрое, оставь все микротемы'],
    ['Выборочное', 'Возьми из текста только заданную тему'],
    ['С сочинением', 'Перескажи и добавь абзац со своим мнением'],
  ], { size: 4.7, shapka: 10, shs: 4.5, levyy: [0, 1] });
  out.push(...tb.chasti);
  const obiem = klass === 8
    ? 'Объём в 8 классе: исходный текст 250–275 слов, сжатое изложение примерно 80–100 слов. На экзамене в 9 классе нужно не меньше 70 слов.'
    : 'Объём в 7 классе: исходный текст 220–245 слов, сжатое изложение примерно 70–90 слов.';
  out.push(...abzac(obiem, 14, tb.niz + 12, SHIR, 5, { shag: 6.4 }).chasti);
  return out;
};

const ikona = (klass) =>
  `<rect x="20" y="16" width="80" height="62" rx="4" fill="#fffdf3" stroke="#222" stroke-width="2"/><line x1="28" y1="30" x2="92" y2="30" stroke="#7799bb" stroke-width="1.5"/><line x1="28" y1="44" x2="92" y2="44" stroke="#7799bb" stroke-width="1.5"/><line x1="28" y1="66" x2="92" y2="66" stroke="#7799bb" stroke-width="1.5"/><text x="60" y="59" font-size="14" font-weight="700" text-anchor="middle" fill="#b30062">${klass} кл.</text>`;

const sobratKlass = (klass) => {
  const teksty = tekstyKlassa(klass);
  const podrob = teksty.filter((x) => x.vid === 'podrobnoe' && !x.kontrolnyy);
  const szhat = teksty.filter((x) => x.vid === 'szhatoe' && !x.kontrolnyy);
  const polugodie = teksty.find((x) => x.kontrolnyy === 'polugodie');
  const god = teksty.find((x) => x.kontrolnyy === 'god');

  const poz = (id, n, alt, t, listyFn) => ({ id, n, alt, t, listy: listyFn });

  return nabor(
    `izlozheniya-${klass}-klass`,
    [
      poz(
        'pamyatka-szhatie',
        `Памятка по изложению, ${klass} класс`,
        `порядок работы, три приёма сжатия и чек-лист самопроверки для ${klass} класса`,
        'Памятка и чек-лист',
        listy(listPamyatka1(klass), listPamyatka2(klass)),
      ),
      poz(
        'podrobnoe-1',
        `Подробное изложение 1, ${klass} класс: ${podrob[0].nazv}`,
        `лист ученика и лист учителя по тексту «${podrob[0].nazv}», ${klass} класс`,
        'Подробное 1 с ответами',
        dva(listIzlozheniya(klass, podrob[0])),
      ),
      poz(
        'podrobnoe-2',
        `Подробное изложение 2, ${klass} класс: ${podrob[1].nazv}`,
        `лист ученика и лист учителя по тексту «${podrob[1].nazv}», ${klass} класс`,
        'Подробное 2 с ответами',
        dva(listIzlozheniya(klass, podrob[1])),
      ),
      poz(
        'szhatoe-1',
        `Сжатое изложение 1, ${klass} класс: ${szhat[0].nazv}`,
        `лист ученика и лист учителя для сжатого изложения «${szhat[0].nazv}», ${klass} класс`,
        'Сжатое 1 с ответами',
        dva(listIzlozheniya(klass, szhat[0])),
      ),
      poz(
        'szhatoe-2',
        `Сжатое изложение 2, ${klass} класс: ${szhat[1].nazv}`,
        `лист ученика и лист учителя для сжатого изложения «${szhat[1].nazv}», ${klass} класс`,
        'Сжатое 2 с ответами',
        dva(listIzlozheniya(klass, szhat[1])),
      ),
      poz(
        'kontrolnoe-polugodie',
        `Контрольное изложение за полугодие, ${klass} класс`,
        `лист ученика и лист учителя за первое полугодие, ${klass} класс`,
        'Контрольное: полугодие',
        dva(listIzlozheniya(klass, polugodie)),
      ),
      poz(
        'kontrolnoe-god',
        `Итоговое контрольное изложение за год, ${klass} класс`,
        `лист ученика и лист учителя с итоговым текстом за ${klass} класс`,
        'Итоговое за год',
        dva(listIzlozheniya(klass, god)),
      ),
    ],
    [0, 1, 3, '#b30062'],
    ['Изложения', `${klass} класс, А4`, ikona(klass)],
  );
};

export const NABORY = Object.fromEntries(KLASSY.map((k) => [`izl78${k}`, sobratKlass(k)]));

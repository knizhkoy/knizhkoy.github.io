// Листы А4 для страниц «Изложения, 5 и 6 класс».
// Два набора (по одному на класс), по 14 листов А4 в каждом:
// 6 пар (лист ученика + лист учителя с текстом, ответами и образцом) = 12 листов,
// памятка о сжатии и таблица оценивания с бланком плана.

import {
  KLASSY,
  OCENKA_TABLICA,
  PRIEMY_SZHATIYA,
  abzacy,
  podpisTipaRechi,
  podpisVida,
  schitatSlova,
  slovaSkl,
  tekstyKlassa,
} from '../../site/js/engine/izl56.js';
import { abzac, levo, liniya, OTV, pole, tablica, zagolovok } from './chasti-lista.mjs';
import { dva, listy, nabor } from './shkola-listy.mjs';

const KEGL = 4.5;
const SHIR = 172;
const X0 = 19;
const NIZ = 280;

const imyaData = (y = 35) => [
  levo('Имя', X0, y, 4.4),
  liniya(X0 + 11, y + 1, 122, y + 1, 0.3, '#222'),
  levo('Дата', 130, y, 4.4),
  liniya(143, y + 1, X0 + SHIR, y + 1, 0.3, '#222'),
];

const linii = (y0, y1, shag = 8.6) => {
  const out = [];
  for (let y = y0; y <= y1; y += shag) out.push(liniya(X0, y, X0 + SHIR, y, 0.24, '#99a8b8'));
  return out;
};

const podzag = (t, y, size = 4.7) => levo(t, X0, y, size, { zhirno: true, c: OTV });

/** Текст по абзацам: { chasti, niz }. */
const tekstom = (t, x, y, w, size, shag) => {
  const chasti = [];
  for (const ab of abzacy(t)) {
    const a = abzac(ab, x, y, w, size, { shag });
    chasti.push(...a.chasti);
    y = a.niz + 1.2;
  }
  return { chasti, niz: y - 1.2 };
};

/** Задание, которое ученик выполняет кроме пересказа по плану. */
const svoeZadanie = (d) => d.vid === 'vyborochnoe' || d.vid === 'tvorcheskoe';

const listUchenika = (nazv, d) => {
  const out = [
    ...zagolovok(nazv, `«${d.nazv}» · ${podpisTipaRechi(d.tipRechi).toLowerCase()} · ${slovaSkl(schitatSlova(d.tekst))}`),
    ...imyaData(35),
  ];
  let y = 46;
  if (svoeZadanie(d)) {
    const pered = d.vid === 'tvorcheskoe' ? 'Перескажи текст по плану, а потом выполни задание. ' : '';
    const a = abzac(`${pered}${d.tvorcheskoe.zadanie}`, X0 + 4, y + 2, SHIR - 8, KEGL, { shag: 6 });
    out.push(pole(X0, y - 4.5, SHIR, a.niz - y + 2.5, '#fff3c9', 0.35), ...a.chasti);
    y = a.niz + 6;
  }
  out.push(podzag(d.vid === 'vyborochnoe' ? 'План всего текста' : 'План изложения', y));
  y += 6.8;
  d.plan.forEach((p, i) => {
    const a = abzac(`${i + 1}. ${p}`, X0, y, SHIR, KEGL, { shag: 6 });
    out.push(...a.chasti);
    y = a.niz + 0.4;
  });
  y += 3;
  out.push(podzag('Трудные слова', y));
  y += 6.6;
  const tr = abzac(d.trudnye.map(([w]) => w).join(', '), X0, y, SHIR, KEGL, { shag: 6 });
  out.push(...tr.chasti);
  y = tr.niz + 3.5;
  out.push(podzag('Мой текст', y));
  out.push(...linii(y + 9, 252));
  out.push(pole(X0, 257, SHIR, 22, '#fffdf3', 0.3));
  out.push(levo('Проверь себя перед сдачей', X0 + 4, 263.3, 4.4, { zhirno: true, c: OTV }));
  const pervoe = d.vid === 'vyborochnoe' ? '1) Взято только нужное по теме.' : '1) Есть все пункты плана.';
  out.push(levo(`${pervoe}  2) Порядок не нарушен.  3) Трудные слова верны.`, X0 + 4, 269.8, 4.3));
  out.push(levo('4) Нет повторов и лишних фраз.  5) Знаки препинания проверены.', X0 + 4, 276, 4.3));
  return out;
};

const listUchitelya = (nazv, d) => {
  const sobrat = (s) => {
    const shag = s * 1.27;
    const out = zagolovok(`${nazv}: учителю`, `«${d.nazv}» · ${podpisVida(d.vid).toLowerCase()} · ${slovaSkl(schitatSlova(d.tekst))}`);
    const t = tekstom(d.tekst, 19, 39, SHIR, s, shag);
    out.push(pole(14, 32, 182, t.niz - 34, '#fffdf3', 0.35), ...t.chasti);
    let y = t.niz + 6;
    out.push(podzag('Вопросы и ответы', y));
    y += 6.4;
    d.voprosy.forEach(([v, , otv], i) => {
      const a = abzac(`${i + 1}. ${v}`, X0, y, SHIR, s, { shag });
      const b = abzac(otv, X0 + 5, a.niz, SHIR - 5, s, { shag, c: OTV });
      out.push(...a.chasti, ...b.chasti);
      y = b.niz + 1;
    });
    if (d.vid === 'tvorcheskoe') {
      y += 3;
      out.push(podzag('Творческое задание', y));
      const a = abzac(`${d.tvorcheskoe.zadanie} ${d.tvorcheskoe.samoproverka}`, X0, y + 6.4, SHIR, s, { shag });
      out.push(...a.chasti);
      y = a.niz;
    }
    y += 3;
    const vyb = d.vid === 'vyborochnoe';
    const obr = vyb ? d.obrazecVyborochnoe : d.obrazecSzhatoe;
    out.push(podzag(`Образец ${vyb ? 'выборочного' : 'сжатого'} изложения (${slovaSkl(schitatSlova(obr))})`, y));
    const o = tekstom(obr, X0, y + 6.4, SHIR, s, shag);
    out.push(...o.chasti);
    return { out, y: o.niz - shag };
  };
  for (let s = 5; s >= 4.2; s -= 0.05) {
    const r = sobrat(s);
    if (r.y > NIZ) continue;
    // Оставшееся место – под заметки
    const sZagolovkom = r.y < 252;
    if (sZagolovkom) r.out.push(podzag('Заметки', r.y + 10));
    for (let y = 279; y >= r.y + (sZagolovkom ? 18 : 10); y -= 9) r.out.push(...linii(y, y));
    return r.out;
  }
  throw new Error(`Не помещается на лист: ${nazv}`);
};

const listIzlozheniya = (nazv, d) => (otvety) => (otvety ? listUchitelya(nazv, d) : listUchenika(nazv, d));

/** Лист-памятка: три приёма сжатия текста и шаги работы над изложением. */
const listPamyatkaSzhatiya = (klass) => () => {
  const out = zagolovok(`Как сжать текст · ${klass} класс`, 'Сохрани главные мысли, убери лишние подробности');
  let y = 40;
  for (const [nazv, pravilo, bylo, stalo] of PRIEMY_SZHATIYA) {
    out.push(podzag(nazv, y, 5.6));
    y += 7.8;
    const pr = abzac(pravilo.replace('Уберите', 'Убери').replaceAll('Замените', 'Замени'), X0, y, SHIR, 5, { shag: 6.9 });
    out.push(...pr.chasti);
    y = pr.niz + 1;
    const b = abzac(`Было: ${bylo}`, X0 + 5, y + 4, SHIR - 10, 5, { shag: 6.9 });
    const s = abzac(`Стало: ${stalo}`, X0 + 5, b.niz + 1.5, SHIR - 10, 5, { shag: 6.9, zhirno: true });
    out.push(pole(X0, y - 2.5, SHIR, s.niz - y, '#fff3c9', 0.35), ...b.chasti, ...s.chasti);
    y = s.niz + 7;
  }
  out.push(podzag('Пять шагов работы над изложением', y, 5.6));
  y += 7.5;
  for (const sh of [
    '1. Прослушай текст и запомни, о чём говорится в каждой части.',
    '2. Запиши план из 4–7 пунктов и выпиши к нему опорные слова.',
    '3. Повтори написание трудных слов и имён героев.',
    '4. Напиши пересказ на черновике, не меняя порядок событий.',
    '5. Проверь объём, главные мысли, орфографию и знаки препинания.',
    'Не заучивай текст: передавай смысл своими словами и следи, чтобы абзацы были связаны.',
  ]) {
    const a = abzac(sh, X0, y, SHIR, 5, { shag: 7 });
    out.push(...a.chasti);
    y = a.niz + 1.6;
  }
  if (y - 6 > NIZ) throw new Error(`Не помещается памятка: ${y}`);
  return out;
};

/** Лист с ориентирами оценивания и чистым бланком для составления своего плана. */
const listOcenkaIPlan = (klass) => () => {
  const out = zagolovok(`Как оценивают изложение · ${klass} класс`, 'Ориентиры для самопроверки, точные нормы устанавливает школа');
  const tb = tablica(14, 34, [22, 114, 46], 11, [['Отметка', 'Содержание', 'Ошибки'], ...OCENKA_TABLICA], { size: 4.4, shs: 4.4, shapka: 10, levyy: [1, 2] });
  out.push(...tb.chasti);
  let y = tb.niz + 11;
  out.push(podzag('Мой бланк для подготовки к изложению', y, 5));
  y += 10;
  out.push(levo('Название текста:', X0, y, 4.5), liniya(X0 + 37, y + 1, X0 + SHIR, y + 1));
  y += 10;
  out.push(levo('Тип речи:', X0, y, 4.5), liniya(X0 + 22, y + 1, 98, y + 1), levo('Вид:', 104, y, 4.5), liniya(115, y + 1, X0 + SHIR, y + 1));
  y += 11;
  out.push(levo('План (4–7 пунктов)', X0, y, 4.6, { zhirno: true }));
  y += 9.5;
  for (let i = 1; i <= 7; i += 1) {
    out.push(levo(`${i}.`, X0, y, 4.5), liniya(X0 + 8, y + 1, X0 + SHIR, y + 1, 0.25, '#888'));
    y += 10;
  }
  y += 3;
  out.push(levo('Опорные и трудные слова', X0, y, 4.6, { zhirno: true }));
  out.push(...linii(y + 10, 268, 9.5));
  out.push(levo('Перед переписыванием на чистовик перечитай текст вслух и исправь повторы.', X0, 277, 4.4));
  return out;
};

const ikona = (klass) =>
  `<rect x="20" y="16" width="80" height="62" rx="4" fill="#fffdf3" stroke="#222" stroke-width="2"/><line x1="28" y1="30" x2="92" y2="30" stroke="#7799bb" stroke-width="1.5"/><line x1="28" y1="42" x2="78" y2="42" stroke="#7799bb" stroke-width="1.5"/><line x1="28" y1="66" x2="92" y2="66" stroke="#7799bb" stroke-width="1.5"/><text x="60" y="56" font-size="14" font-weight="700" text-anchor="middle" fill="#b30062">${klass} кл.</text>`;

const sobratKlass = (klass) => {
  const teksty = tekstyKlassa(klass);
  const nayti = (f) => {
    const t = teksty.find(f);
    if (!t) throw new Error(`Нет текста для листа, ${klass} класс`);
    return t;
  };
  const poz = (id, n, alt, t, ls) => ({ id, n, alt, t, listy: ls });
  const para = (id, n, alt, t, zag, f) => poz(id, n, alt, t, dva(listIzlozheniya(zag, nayti(f))));

  return nabor(
    `izlozheniya-${klass}-klass`,
    [
      para('kontrolnyy-polugodie', `Контрольное изложение, ${klass} класс: 1 полугодие`, `лист ученика с планом и текст для учителя, ${klass} класс, 1 полугодие`, 'Контрольное: 1 полугодие', `Контрольное изложение, ${klass} класс`, (x) => x.kontrolnyy === 'polugodie'),
      para('kontrolnyy-god', `Итоговое изложение, ${klass} класс: за год`, `итоговый лист ученика и текст с образцом, ${klass} класс`, 'Итоговое за год', `Итоговое изложение, ${klass} класс`, (x) => x.kontrolnyy === 'god'),
      para('podrobnoe', `Подробное изложение, ${klass} класс`, `лист ученика с планом и текст с ответами для подробного изложения, ${klass} класс`, 'Подробное изложение с планом', `Подробное изложение, ${klass} класс`, (x) => x.vid === 'podrobnoe' && !x.kontrolnyy),
      para('szhatoe', `Сжатое изложение, ${klass} класс`, `лист ученика и образец сжатого изложения, ${klass} класс`, 'Сжатое изложение с образцом', `Сжатое изложение, ${klass} класс`, (x) => x.vid === 'szhatoe'),
      para('vyborochnoe', `Выборочное изложение, ${klass} класс`, `лист ученика с темой и образец выборочного изложения, ${klass} класс`, 'Выборочное изложение с образцом', `Выборочное изложение, ${klass} класс`, (x) => x.vid === 'vyborochnoe'),
      para('tvorcheskoe', `Изложение с творческим заданием, ${klass} класс`, `лист ученика и текст с ответами к творческому изложению, ${klass} класс`, 'С творческим заданием', `Творческое изложение, ${klass} класс`, (x) => x.vid === 'tvorcheskoe' && !x.kontrolnyy),
      poz('pamyatka-szhatie', `Памятка о сжатии текста, ${klass} класс`, `исключение, обобщение и замена с пояснениями, ${klass} класс`, 'Памятка о сжатии', listy(listPamyatkaSzhatiya(klass))),
      poz('ocenka-i-plan', `Как оценивают изложение и бланк плана, ${klass} класс`, `таблица отметок и чистый бланк для подготовки, ${klass} класс`, 'Оценивание и бланк плана', listy(listOcenkaIPlan(klass))),
    ],
    [0, 6, 7, '#b30062'],
    ['Изложения', `${klass} класс, А4`, ikona(klass)],
  );
};

export const NABORY = Object.fromEntries(KLASSY.map((k) => [`izl56${k}`, sobratKlass(k)]));

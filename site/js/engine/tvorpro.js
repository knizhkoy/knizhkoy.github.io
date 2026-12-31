// Движок «Творческий проект по технологии»: сборка проекта, расчёт стоимости в копейках, выбор варианта, звёздочка и PDF-листы.
import { IZDELIYA, KATEGORIYA_IMYA } from './tvorpro-slova.js';
import { shirina } from './shirina.js';

const nbsp = '\u00a0';

/** Склонение существительного: 1 шаг, 2 шага, 5 шагов. */
export const slovoSkl = (n, forms) => {
  const k = Math.abs(Math.trunc(Number(n))) % 100;
  const k1 = k % 10;
  if (k > 10 && k < 20) return forms[2];
  if (k1 > 1 && k1 < 5) return forms[1];
  if (k1 === 1) return forms[0];
  return forms[2];
};

/** Разбор пользовательского числа (поддержка запятой, точки и пробелов). */
export function parseNum(val) {
  if (val === null || val === undefined) return NaN;
  const s = String(val).replace(/\s+/g, '').replace(/\u00a0/g, '').replace(',', '.');
  if (!s) return NaN;
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

/** Форматирование числа с неразрывными пробелами между разрядами и запятой. */
export function formatChislo(n, maxFrac = 2) {
  if (!Number.isFinite(n)) return '0';
  const sign = n < 0 ? '−' : '';
  const abs = Math.abs(n);
  const fixed = maxFrac === 0 ? String(Math.round(abs)) : abs.toFixed(maxFrac).replace(/\.?0+$/, '');
  const [cel, drob] = fixed.split('.');
  const celSp = cel.replace(/\B(?=(\d{3})+(?!\d))/g, nbsp);
  return sign + celSp + (drob ? ',' + drob : '');
}

/** Форматирование суммы из целых копеек: 12345 -> "123,45 руб." или "120 руб." */
export function formatRub(kop) {
  const k = Math.round(kop);
  const sign = k < 0 ? '−' : '';
  const abs = Math.abs(k);
  const r = Math.floor(abs / 100);
  const c = abs % 100;
  const rStr = String(r).replace(/\B(?=(\d{3})+(?!\d))/g, nbsp);
  return `${sign}${rStr}${c ? ',' + String(c).padStart(2, '0') : ''}${nbsp}руб.`;
}

/** Найти изделие по id или вернуть первое (разделочная доска). */
export function naytiIzdelie(id) {
  return IZDELIYA.find((x) => x.id === id) ?? IZDELIYA[0];
}

/** Список изделий по категории и классу (необязательный фильтр). */
export function spisokIzdeliy(vid = '', klass = 0) {
  return IZDELIYA.filter((x) => (!vid || x.vid === vid) && (!klass || x.klass.includes(Number(klass))));
}

/**
 * Точный расчёт себестоимости в копейках.
 * materialy: [{ nazv, kupleno, cena, ushlo }]
 * elektro: { moshchnostVt, chasy, tarif }
 * cenaMagazin: число в рублях (или 0 / пусто)
 */
export function raschetStoimosti(materialy = [], elektro = {}, cenaMagazin = 0) {
  const stroki = [];
  let sumMatKop = 0;

  for (const m of materialy) {
    const nazv = String(m?.nazv ?? '').trim() || 'Материал';
    const kupleno = parseNum(m?.kupleno);
    const cena = parseNum(m?.cena);
    const ushlo = parseNum(m?.ushlo);
    if (!(kupleno > 0) || !(cena >= 0) || !(ushlo >= 0)) {
      stroki.push({ nazv, kupleno: 0, cenaKop: 0, ushlo: 0, stoimKop: 0, okrugl: false, valid: false });
      continue;
    }
    const cenaKop = Math.round(cena * 100);
    const rawKop = (cenaKop * ushlo) / kupleno;
    const stoimKop = Math.round(rawKop);
    const okrugl = Math.abs(rawKop - stoimKop) > 1e-6;
    sumMatKop += stoimKop;
    stroki.push({ nazv, kupleno, cenaKop, ushlo, stoimKop, okrugl, valid: true });
  }

  const moshchnostVt = Math.max(0, parseNum(elektro?.moshchnostVt) || 0);
  const chasy = Math.max(0, parseNum(elektro?.chasy) || 0);
  const tarif = Math.max(0, parseNum(elektro?.tarif) || 0);
  const kwh = (moshchnostVt * chasy) / 1000;
  const tarifKop = Math.round(tarif * 100);
  const rawElKop = kwh * tarifKop;
  const elektroKop = Math.round(rawElKop);
  const elektroOkrugl = Math.abs(rawElKop - elektroKop) > 1e-6;

  const itogoKop = sumMatKop + elektroKop;
  const magNum = parseNum(cenaMagazin);
  const magKop = Number.isFinite(magNum) && magNum > 0 ? Math.round(magNum * 100) : 0;
  const ekonomiyaKop = magKop > 0 ? magKop - itogoKop : 0;

  return {
    stroki,
    sumMatKop,
    kwh,
    elektroKop,
    elektroOkrugl,
    itogoKop,
    magKop,
    ekonomiyaKop,
    itogoStr: `${elektroOkrugl || stroki.some((s) => s.okrugl) ? '≈' : '='} ${formatRub(itogoKop)}`,
  };
}

/**
 * Выбор лучшего варианта: 3 варианта × признаки с баллами (1–5).
 * bally: двумерный массив [признак][вариант]
 */
export function vyborVarianta(varianty = [], priznaki = [], bally = []) {
  const vars = varianty.length === 3 ? varianty : ['Вариант 1', 'Вариант 2', 'Вариант 3'];
  const normVars = vars.map((v, i) => String(v ?? '').trim() || `Вариант ${i + 1}`);
  const normPriz = priznaki.map((p, i) => String(p ?? '').trim() || `Признак ${i + 1}`);
  const summy = [0, 0, 0];

  const tablica = normPriz.map((p, i) => {
    const row = [0, 1, 2].map((j) => {
      const raw = Number(bally?.[i]?.[j]);
      const val = Number.isFinite(raw) ? Math.min(5, Math.max(0, Math.round(raw))) : 0;
      summy[j] += val;
      return val;
    });
    return { priznak: p, bally: row };
  });

  const max = Math.max(...summy);
  const pobediteli = summy.map((s, i) => (s === max ? i : -1)).filter((i) => i >= 0);

  return {
    varianty: normVars,
    tablica,
    summy,
    max,
    pobediteli,
    itogText: pobediteli.length === 1
      ? `Лучший вариант: ${normVars[pobediteli[0]]} (${max}${nbsp}${slovoSkl(max, ['балл', 'балла', 'баллов'])})`
      : `Ничья (${max}${nbsp}${slovoSkl(max, ['балл', 'балла', 'баллов'])}): ${pobediteli.map((i) => normVars[i]).join(', ')}`,
  };
}

/** 8 лучей «Звёздочки обдумывания». */
export const LUCHI_NAZV = [
  'Назначение',
  'Материалы',
  'Инструменты',
  'Безопасность',
  'Форма и цвет',
  'Технология',
  'Стоимость',
  'Экология',
];

export function zvezdochka(tema = 'Моё изделие', luchi = []) {
  const t = String(tema ?? '').trim() || 'Моё изделие';
  const items = LUCHI_NAZV.map((nazv, i) => ({
    nazv,
    text: String(luchi?.[i] ?? '').trim() || 'Заполни сам',
  }));
  return { tema: t, items };
}

/** Сборка полного проекта по выбранному изделию (без пустых мест). */
export function sobratProekt({ klass = 6, vid = '', id = '', imya = '', cenaMagazin = 0 } = {}) {
  const izd = id ? naytiIzdelie(id) : (spisokIzdeliy(vid, klass)[0] ?? IZDELIYA[0]);
  const avtor = String(imya ?? '').trim() || 'Ученик';
  const kl = Number(klass) >= 5 && Number(klass) <= 9 ? Number(klass) : izd.klass[0];
  const katName = KATEGORIYA_IMYA[izd.vid] ?? 'Технология';

  const obosnovanie = `Мне понадобилась полезная вещь для дома или учёбы – ${izd.nazvanie.toLowerCase()}. Покупные аналоги не всегда подходят по размеру, цвету или цене. Сделать её самостоятельно интересно: я освою работу с материалами раздела «${katName}» и получу аккуратное готовое изделие.`;
  const cel = `Спроектировать и изготовить изделие «${izd.nazvanie}» своими руками с соблюдением правил безопасности.`;
  const zadachi = [
    'Подобрать безопасные материалы и нужные инструменты.',
    'Сравнить три варианта оформления и выбрать самый удобный.',
    `Выполнить все ${izd.karta.length}${nbsp}${slovoSkl(izd.karta.length, ['шаг', 'шага', 'шагов'])} технологической карты.`,
    'Проверить качество изделия и посчитать себестоимость.',
    'Оценить экологичность и подготовить короткую защиту.',
  ];

  const varianty = [
    izd.dizayn[0],
    izd.dizayn[1],
    'Упрощённый вариант без дополнительного декора',
  ];
  const vybor = vyborVarianta(
    ['Вариант 1', 'Вариант 2', 'Вариант 3'],
    ['Удобство в деле', 'Простота сборки', 'Внешний вид', 'Стоимость'],
    [[5, 4, 4], [4, 4, 5], [5, 5, 3], [4, 4, 5]],
  );

  const matText = izd.materialy.map(([n, q]) => `– ${n}: ${q}`).join('\n');
  const instText = izd.instrumenty.map((x) => `– ${x}`).join('\n');
  const kartaText = izd.karta.map((s, i) => `${i + 1}. ${s}`).join('\n');

  // Базовый расчёт (пользователь уточняет реальные цены)
  const ekonItems = izd.cena.map((c) => `– ${c}: ${/врем|работ/i.test(c) ? 'в рублях не считаем, но время в проекте указываем' : /электр/i.test(c) ? 'впиши мощность, часы и тариф' : 'впиши цену за упаковку и расход'}`);
  const ekonText = [
    `Из чего складывается стоимость (${izd.nazvanie}):`,
    ...ekonItems,
    cenaMagazin > 0 ? `Цена похожего товара в магазине: ${formatRub(Math.round(cenaMagazin * 100))}` : 'Сравни итог с ценой похожего товара в ближайшем магазине.',
  ].join('\n');

  const ekoText = `Изделие «${izd.nazvanie}» выполнено из понятных материалов (${izd.materialy[0][0]}). При аккуратной работе отходов почти не остаётся, а обрезки можно пустить на мелкие детали. Готовая вещь прослужит долго, что снижает количество одноразового мусора.`;

  const vyvod = `Изделие «${izd.nazvanie}» готово (ориентировочное время: ${izd.vremya}). Проверка качества пройдена: ${izd.kontrol[0].toLowerCase()}${izd.kontrol.slice(1)} Правила безопасности соблюдены. Проект показал, что такую вещь можно сделать своими руками.`;

  return {
    izdelie: izd,
    nazvanie: izd.nazvanie,
    klass: kl,
    avtor,
    katName,
    titul: {
      zagolovok: 'Творческий проект по технологии',
      tema: izd.nazvanie,
      avtor,
      klass: `${kl} класс`,
      god: String(new Date().getFullYear()),
    },
    chasti: {
      obosnovanie,
      cel,
      zadachi: zadachi.map((z, i) => `${i + 1}. ${z}`).join('\n'),
      varianty: varianty.map((v, i) => `Вариант ${i + 1}: ${v}`).join('\n') + `\n\n${vybor.itogText}`,
      materialy: `Материалы:\n${matText}\n\nИнструменты:\n${instText}\n\nБезопасность:\n${izd.bezopasnost}`,
      karta: kartaText,
      ekonomika: ekonText,
      ekologiya: ekoText,
      vyvod,
    },
    vybor,
  };
}

/** Перенос строки на ширину w мм (для PDF-генератора). */
function razbitTekst(t, w, size, zhirno = false) {
  const out = [];
  for (const para of String(t).split('\n')) {
    const clean = para.trim();
    if (!clean) {
      out.push('');
      continue;
    }
    const lines = [''];
    for (const word of clean.split(/\s+/)) {
      const probe = `${lines[lines.length - 1]} ${word}`.trim();
      if (lines[lines.length - 1] && shirina(probe, size, zhirno) > w) {
        lines.push(word);
      } else {
        lines[lines.length - 1] = probe;
      }
    }
    out.push(...lines);
  }
  return out;
}

const bezRedkih = (s) => String(s)
  .replace(/\u2014/g, '–')
  .replace(/×/g, 'x')
  .replace(/[^\u0020-\u007e\u00a0\u00ab\u00bb\u00b0\u00b2\u00b3\u0400-\u04ff\u2013\u2026\u2116\u2212\u2248\u2260\u2264\u2265\u2081\u2082\u221a\u03c0\u00b7]/g, ' ');

/** Листы PDF для собранного проекта (формат engine/list-pdf.js). */
export function proektListy(proekt) {
  const pages = [];
  const T = (t, x, y, size, o = {}) => ({ t: bezRedkih(t), x, y, size, ...o });
  const L = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
  const line = (x1, y1, x2, y2, lw = 0.35, c = '#222222') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
  const box = (x, y, w, h, lw = 0.35, fill = undefined) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], ...(fill ? { fill } : {}), stroke: '#222222', lw });

  // Страница 1: титульный лист
  const p1 = [
    box(12, 12, 186, 273, 0.5),
    T('Творческий проект по технологии', 105, 58, 7.2, { c: '#222222' }),
    line(40, 66, 170, 66, 0.4, '#888888'),
    T('Тема проекта:', 105, 98, 4.8, { c: '#555555' }),
    ...razbitTekst(proekt.nazvanie, 160, 8.2, true).map((s, i) => T(s, 105, 114 + i * 11, 8.2)),
    L(`Автор: ${proekt.avtor}`, 105, 190, 5.2, { sleva: true }),
    L(`Класс: ${proekt.klass}`, 105, 202, 5.2, { sleva: true }),
    L(`Направление: ${proekt.katName}`, 105, 214, 5.2, { sleva: true }),
    L('Руководитель: ________________________', 105, 226, 4.8, { sleva: true }),
    T(proekt.titul.god, 105, 268, 5.2, { c: '#444444' }),
  ];
  pages.push(p1);

  // Остальные страницы: части проекта с автопереносом
  const sections = [
    ['1. Обоснование выбора темы', proekt.chasti.obosnovanie],
    ['2. Цель проекта', proekt.chasti.cel],
    ['3. Задачи', proekt.chasti.zadachi],
    ['4. Варианты и выбор лучшего', proekt.chasti.varianty],
    ['5. Материалы, инструменты и безопасность', proekt.chasti.materialy],
    ['6. Технологическая карта', proekt.chasti.karta],
    ['7. Экономический расчёт', proekt.chasti.ekonomika],
    ['8. Экологическая оценка', proekt.chasti.ekologiya],
    ['9. Вывод', proekt.chasti.vyvod],
  ];

  let cur = [];
  let y = 24;
  const maxY = 278;
  const pushPage = () => { if (cur.length) pages.push(cur); cur = []; y = 24; };

  for (const [hdr, body] of sections) {
    if (y > maxY - 24) pushPage();
    cur.push(L(hdr, 14, y, 5.6, { zhirno: true, c: '#b30062' }));
    y += 8;
    const lines = razbitTekst(body, 172, 4.3, false);
    for (const s of lines) {
      if (y > maxY) {
        pushPage();
      }
      if (s) cur.push(L(s, 14, y, 4.3));
      y += s ? 6.1 : 3.5;
    }
    y += 6;
  }
  pushPage();

  return pages;
}

/** Лист PDF для «Звёздочки обдумывания» (8 лучей). */
export function zvezdochkaListy(zv) {
  const T = (t, x, y, size, o = {}) => ({ t: bezRedkih(t), x, y, size, ...o });
  const L = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
  const line = (x1, y1, x2, y2, lw = 0.4, c = '#222222') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
  const box = (x, y, w, h, lw = 0.4, fill = undefined) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], ...(fill ? { fill } : {}), stroke: '#222222', lw });

  const out = [
    T('Звёздочка обдумывания', 105, 18, 7.2),
    T('Восемь главных вопросов перед началом проекта', 105, 25, 4.2, { c: '#555555' }),
  ];

  // Центр звезды
  const cx = 105;
  const cy = 92;
  const rx = 62;
  const ry = 42;
  const coords = [
    [cx - rx, cy - ry],
    [cx, cy - ry - 8],
    [cx + rx, cy - ry],
    [cx + rx, cy],
    [cx + rx, cy + ry],
    [cx, cy + ry + 8],
    [cx - rx, cy + ry],
    [cx - rx, cy],
  ];

  coords.forEach(([x, y], i) => {
    out.push(line(cx, cy, x, y, 0.45, '#888888'));
    out.push(box(x - 24, y - 9, 48, 18, 0.35, '#fffdf3'));
    out.push(T(zv.items[i].nazv, x, y + 1.5, 4.0, { c: '#b30062' }));
  });

  out.push(box(cx - 28, cy - 11, 56, 22, 0.6, '#ffe27a'));
  const tLines = razbitTekst(zv.tema, 50, 4.2, true);
  tLines.slice(0, 2).forEach((s, i) => out.push(T(s, cx, cy - (tLines.length > 1 ? 1.5 : -1.5) + i * 5.2, 4.2)));

  // Расшифровка всех 8 лучей ниже
  let y = 160;
  for (let i = 0; i < zv.items.length; i++) {
    const it = zv.items[i];
    out.push(L(`${i + 1}. ${it.nazv}:`, 14, y, 4.5, { zhirno: true, c: '#b30062' }));
    const txtLines = razbitTekst(it.text, 128, 4.3, false);
    txtLines.slice(0, 2).forEach((s, k) => out.push(L(s, 54, y + k * 5.6, 4.3)));
    const nextY = y + Math.max(1, txtLines.length) * 5.6 + 2;
    out.push(line(14, nextY, 196, nextY, 0.2, '#cccccc'));
    y = nextY + 7.5;
  }

  return [out];
}

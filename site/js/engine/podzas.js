// Движок проекта «Красная книга, или Возьмём под защиту» (2 класс).
// Чистая логика без DOM: работает и на странице в браузере, и в тестах Node.

import { MINIBOOK8_LAYOUT } from './layouts.js';
import { shirina } from './shirina.js';
import {
  CVETA_STRANIC,
  DELA_12,
  GRUPPY,
  KARTINKI,
  VIDY,
  VOPROSY_BEDY,
  ZAMENY_KONEC,
  ZAMENY_NACHALO,
  ZAMENY_PRO_KNIGU,
  ZNAKI_BEDY,
} from './podzas-slova.js';

const malaya = (t) => t.charAt(0).toLowerCase() + t.slice(1);

export const PO_UMOLCHANIYU_VIDY = [
  'amurskiy-tigr',
  'sterh',
  'lotos-orehonosnyy',
  'apollon-obyknovennyy',
];

export const OBRAZEC_PROEKTA = {
  imya: 'Коля и Лена',
  klass: '2',
  mesto: 'город Речной',
  zagolovok: 'Наша Красная книга',
  format: 'a4',
  vidy: [...PO_UMOLCHANIYU_VIDY],
};

/** Безопасное экранирование HTML. */
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
})[c]);

/** Правильные окончания: sklonit(3, 'вид', 'вида', 'видов'). */
export function sklonit(n, one, two, many) {
  const a = Math.abs(Math.trunc(Number(n) || 0)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return many;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return two;
  return many;
}

/** Найти вид по id. */
export const naytiVid = (id) => VIDY.find((v) => v.id === id) ?? null;

/** Проверить и отобрать от 3 до 8 видов (без дублей). */
export function vybratVidy(ids) {
  const raw = Array.isArray(ids) ? ids : [];
  const seen = new Set();
  const out = [];
  for (const id of raw) {
    if (seen.has(id)) continue;
    const v = naytiVid(id);
    if (v) {
      seen.add(id);
      out.push(v);
    }
  }
  if (out.length < 3) return { ok: false, oshibka: 'Выберите хотя бы 3 вида.', vidy: out };
  if (out.length > 8) return { ok: false, oshibka: 'В книжку помещается до 8 видов.', vidy: out.slice(0, 8) };
  return { ok: true, oshibka: '', vidy: out };
}

/** Проверить ответ в тренажёре «Почему стало мало». */
export function proveritOtvetBedy(vopros, indeks) {
  if (!vopros || typeof indeks !== 'number') return { verno: false, razbor: 'Выберите один вариант ответа.' };
  const verno = indeks === vopros.verno;
  return {
    verno,
    razbor: vopros.razbor,
    pravilnyy: vopros.otvety[vopros.verno],
  };
}

/** Собрать пул предложений и их замен для рассказа на 5, 8 или 12 предложений. */
export function variantyPredlozheniy({ imya = 'Коля и Лена', klass = '2', mesto = 'наш край', vidy = PO_UMOLCHANIYU_VIDY } = {}) {
  const im = String(imya || '').trim() || 'Коля';
  const kl = String(klass || '').trim() || '2';
  const ms = String(mesto || '').trim() || 'наш край';
  const spisok = (Array.isArray(vidy) ? vidy : [])
    .map((x) => (typeof x === 'string' ? naytiVid(x) : x))
    .filter(Boolean);
  const v = spisok.length ? spisok : PO_UMOLCHANIYU_VIDY.map(naytiVid);
  const v0 = v[0];
  const v1 = v[1] ?? v[0];
  const v2 = v[2] ?? v[0];
  const v3 = v[3] ?? v[1] ?? v[0];
  const names = v.map((x) => x.nazvanie.toLowerCase()).join(', ');

  return [
    ZAMENY_NACHALO.map((fn) => fn(im, kl, ms)),
    ZAMENY_PRO_KNIGU,
    [
      `В книжку вошли такие виды: ${names}.`,
      `В мою подборку вошли ${v.length} ${sklonit(v.length, 'редкий вид', 'редких вида', 'редких видов')}: ${names}.`,
      `Больше всего меня заинтересовали ${names}.`,
    ],
    [
      `${v0.nazvanie} – это ${GRUPPY[v0.gruppa].n.toLowerCase()}. ${v0.kakVyglyadit}`,
      `Начну с вида «${v0.nazvanie}»: ${malaya(v0.kakVyglyadit)}`,
      `Первый герой книжки – ${v0.nazvanie.toLowerCase()}. ${v0.gdeZhivyot}`,
    ],
    [
      `Почему стало мало? ${v0.pochemuMalo}`,
      `Главная беда этого вида: ${malaya(v0.pochemuMalo)}`,
      `Вид «${v0.nazvanie}» записан на ${v0.cvet.toLowerCase()} страницы.`,
    ],
    [
      `${v0.sovet}`,
      `Помочь можно просто: ${malaya(v0.sovet)}`,
      `Даже второклассник может сделать шаг: ${malaya(v0.sovet)}`,
    ],
    [
      `Ещё в книжке есть ${v1.nazvanie.toLowerCase()}. Где живёт: ${malaya(v1.gdeZhivyot)}`,
      `Второй пример – ${v1.nazvanie.toLowerCase()}. ${v1.kakVyglyadit}`,
      `Рядом с ним в моей книжке есть ${v1.nazvanie.toLowerCase()} (${v1.cvet.toLowerCase()} страницы).`,
    ],
    [
      `Его главная беда – «${ZNAKI_BEDY[v1.znak].n.toLowerCase()}»: ${malaya(v1.pochemuMalo)}`,
      `Чтобы помочь виду «${v1.nazvanie}», важно: ${malaya(v1.sovet)}`,
      `${v1.pochemuMalo}`,
    ],
    [
      `Третий герой – ${v2.nazvanie.toLowerCase()}. ${v2.kakVyglyadit}`,
      `В моей книжке также есть ${v2.nazvanie.toLowerCase()}: ${malaya(v2.gdeZhivyot)}`,
      `Нельзя забывать и про вид «${v2.nazvanie}»: ${malaya(v2.pochemuMalo)}`,
    ],
    [
      `Для него подходит совет: ${malaya(v2.sovet)}`,
      `Его знак беды – «${ZNAKI_BEDY[v2.znak].n.toLowerCase()}». ${v2.sovet}`,
      `Правило для вида «${v2.nazvanie}»: ${malaya(v2.sovet)}`,
    ],
    [
      `Ещё один вид – ${v3.nazvanie.toLowerCase()}. ${v3.kakVyglyadit}`,
      `Если рассказать дома про «${v3.nazvanie}», больше людей узнают о нём.`,
      `В природе всё связано: спасая один вид, мы бережём и ${v3.nazvanie.toLowerCase()}.`,
    ],
    ZAMENY_KONEC,
  ];
}

/** Собрать рассказ для класса ровно на 5, 8 или 12 предложений. */
export function sobratRasskaz({ imya, klass, mesto, vidy, dlina = 8, zamena = {} } = {}) {
  const n = [5, 8, 12].includes(Number(dlina)) ? Number(dlina) : 8;
  const pul = variantyPredlozheniy({ imya, klass, mesto, vidy });
  const indeksy = n === 5
    ? [0, 2, 3, 4, 11]
    : n === 8
      ? [0, 1, 2, 3, 4, 5, 6, 11]
      : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  const predlozheniya = indeksy.map((idx, pos) => {
    const vars = pul[idx];
    const vIdx = ((Number(zamena[pos]) || 0) % vars.length + vars.length) % vars.length;
    return {
      nomer: pos + 1,
      text: vars[vIdx],
      varianta: vIdx,
      vsegoVariantov: vars.length,
    };
  });

  return {
    dlina: n,
    predlozheniya,
    text: predlozheniya.map((x) => x.text).join(' '),
  };
}

/** Построить 8 страниц для складной книжки из одного листа А4. */
export function stranicyKnizhki({ imya = 'Коля и Лена', klass = '2', mesto = 'город Речной', zagolovok = 'Наша Красная книга', vidy = PO_UMOLCHANIYU_VIDY } = {}) {
  const im = String(imya || '').trim() || 'Коля';
  const kl = String(klass || '').trim() || '2';
  const ms = String(mesto || '').trim() || 'наш край';
  const zag = String(zagolovok || '').trim() || 'Наша Красная книга';
  const spisok = (Array.isArray(vidy) ? vidy : [])
    .map((x) => (typeof x === 'string' ? naytiVid(x) : x))
    .filter(Boolean);
  const v = spisok.length ? spisok : PO_UMOLCHANIYU_VIDY.map(naytiVid);

  const str = [];
  // 1 – обложка
  str.push({
    page: 1,
    zag,
    stroki: ['Возьмём под защиту', `Сделали: ${im}`, `Класс: ${kl}`, `Место: ${ms}`, 'Красная книга РФ'],
    vidId: null,
  });
  // 2–7 – до 6 видов (если выбрано меньше, оставшиеся страницы – советы / место для своего вида)
  for (let i = 0; i < 6; i++) {
    const item = v[i];
    if (item) {
      str.push({
        page: i + 2,
        zag: item.nazvanie,
        stroki: [
          `${GRUPPY[item.gruppa].n} • ${item.cvet} стр.`,
          item.kakVyglyadit,
          `Беда: ${ZNAKI_BEDY[item.znak].n}.`,
          item.sovet,
        ],
        vidId: item.id,
      });
    } else if (i === v.length) {
      str.push({
        page: i + 2,
        zag: 'Цвета страниц',
        stroki: CVETA_STRANIC.map((c) => `${c.cvet} (${c.kat}): ${c.znach.split('.')[0]}.`),
        vidId: null,
      });
    } else {
      str.push({
        page: i + 2,
        zag: 'Мой редкий вид',
        stroki: ['Нарисуй животное или растение своего края.', 'Запиши, почему ему нужна помощь.', 'Напиши один простой совет.'],
        vidId: null,
      });
    }
  }
  // 8 – задняя обложка
  str.push({
    page: 8,
    zag: 'Что могу сделать я',
    stroki: [
      ...DELA_12.slice(0, 4),
      'Береги природу!',
    ],
    vidId: null,
  });

  return str;
}

/** Раскладка 8 страничек на альбомный лист А4 (297 × 210 мм) через MINIBOOK8_LAYOUT. */
export function raskladkaKnizhki(stranicy) {
  return MINIBOOK8_LAYOUT.map((cell) => {
    const info = stranicy.find((s) => s.page === cell.position) ?? { page: cell.position, zag: `Стр. ${cell.position}`, stroki: [] };
    return {
      ...cell,
      ...info,
    };
  });
}

/**
 * Виртуально сложить книжку из одного листа А4 по MINIBOOK8_LAYOUT и вернуть порядок чтения.
 * Лист 4 колонки × 2 ряда:
 *   ряд 0 (вверх ногами): 5 4 3 2
 *   ряд 1 (прямо):        6 7 8 1
 * После сгиба пополам по горизонтали и разреза посередине (между 2-й и 3-й колонками)
 * и складывания гармошкой в книгу порядок чтения должен быть [1, 2, 3, 4, 5, 6, 7, 8].
 */
export function proveritSkladku() {
  const byPos = (col, row) => MINIBOOK8_LAYOUT.find((c) => c.col === col && c.row === row);
  // Проверяет, что верхний ряд перевёрнут на 180°, нижний на 0°, а пары сгибов дают 1–8.
  const top = [0, 1, 2, 3].map((col) => byPos(col, 0));
  const bot = [0, 1, 2, 3].map((col) => byPos(col, 1));
  const rotOk = top.every((c) => c.rotate === 180) && bot.every((c) => c.rotate === 0);
  // Обход при складывании стандартного зина: 1 (col 3, row 1) -> разворот 2|3 -> 4|5 -> 6|7 -> 8 (col 2, row 1)
  const poryadok = [
    bot[3].position, // 1 – обложка (спереди)
    top[3].position, // 2 – оборот обложки (за спиной у 1)
    top[2].position, // 3 – напротив 2
    top[1].position, // 4 – за спиной у 3 (через сгиб в разрезе)
    top[0].position, // 5 – напротив 4
    bot[0].position, // 6 – за спиной у 5 (через сгиб слева)
    bot[1].position, // 7 – напротив 6
    bot[2].position, // 8 – задняя обложка (за спиной у 7)
  ];
  return { poryadok, rotOk, vseVerno: rotOk && poryadok.every((n, i) => n === i + 1) };
}

/** Собрать проект простым текстом (для кнопки «Скачать рассказ текстом»). */
export function sborkaTeksta({ imya = 'Коля и Лена', klass = '2', mesto = 'город Речной', zagolovok = 'Наша Красная книга', vidy = PO_UMOLCHANIYU_VIDY, dlina = 8 } = {}) {
  const checked = vybratVidy(vidy);
  const vList = checked.vidy.length ? checked.vidy : PO_UMOLCHANIYU_VIDY.map(naytiVid);
  const rasskaz = sobratRasskaz({ imya, klass, mesto, vidy: vList.map((x) => x.id), dlina });

  const lines = [
    zagolovok.toUpperCase(),
    `Проект по теме «Красная книга, или Возьмём под защиту»`,
    `Сделали: ${imya} | Класс: ${klass} | Место: ${mesto}`,
    '',
    'РАССКАЗ ДЛЯ КЛАССА',
    rasskaz.text,
    '',
    'ВЫБРАННЫЕ ВИДЫ',
  ];

  vList.forEach((v, idx) => {
    lines.push(`${idx + 1}. ${v.nazvanie} (${GRUPPY[v.gruppa].n}, ${v.cvet.toLowerCase()} страницы, категория ${v.kat})`);
    lines.push(`   Знак беды: ${ZNAKI_BEDY[v.znak].n}.`);
    lines.push(`   ${v.rasskaz.join(' ')}`);
    lines.push(`   Что могу сделать я: ${v.sovet}`);
    lines.push('');
  });

  lines.push('12 БЕЗОПАСНЫХ ДЕЛ ДЛЯ ШКОЛЬНИКА');
  DELA_12.forEach((d, i) => lines.push(`${i + 1}. ${d}`));
  return lines.join('\n');
}

/** Перенос строки по словам с учётом ширины PT Sans. */
export function razbitStroki(t, maxW, size, zhirno = false) {
  const st = [''];
  for (const slovo of String(t ?? '').split(/\s+/).filter(Boolean)) {
    const proba = `${st[st.length - 1]} ${slovo}`.trim();
    if (st[st.length - 1] && shirina(proba, size, zhirno) > maxW) st.push(slovo);
    else st[st.length - 1] = proba;
  }
  return st;
}

const levoPdf = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, sleva: true, ...o });
const centrPdf = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const liniyaPdf = (x1, y1, x2, y2, lw = 0.3, stroke = '#222222') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke, lw });
const ramkaPdf = (x, y, w, h, fill = 'none', stroke = '#222222', lw = 0.35) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, stroke, lw });

/** Построить листы А4 проекта в формате примитивов для listyPdf() и vSvg(). */
export function listyProekta({ imya = 'Коля и Лена', klass = '2', mesto = 'город Речной', zagolovok = 'Наша Красная книга', vidy = PO_UMOLCHANIYU_VIDY, format = 'a4', foto = false } = {}) {
  const checked = vybratVidy(vidy);
  const vList = checked.vidy.length ? checked.vidy : PO_UMOLCHANIYU_VIDY.map(naytiVid);
  const pages = [];

  if (format === 'knizhka') {
    // Один лист А4 (книжной ориентации в 4 ряда × 2 колонки? Нет, на книжном А4 210×297 делаем удобную схему раскладки 4×2 повернутую на 90° или 2×4, но сохраняем MINIBOOK8_LAYOUT).
    // Чтобы listyPdf (210×297) напечатал лист без обрезки, рисуем 2 колонки × 4 ряда как чёткий лист-схему, либо делаем 1 лист с чёткой инструкцией сложения и номерами 1–8.
    const str = stranicyKnizhki({ imya, klass, mesto, zagolovok, vidy: vList.map((x) => x.id) });
    const cells = raskladkaKnizhki(str);
    // Лист 1: Схема раскладки (210×297, таблица 4×2 по ширине 186 мм, всё читаемо и крупно)
    const p1 = [
      centrPdf('Складная книжка из одного листа', 105, 16, 6.8, { zhirno: true }),
      centrPdf('Вырежи по контуру, согни по пунктиру, разрежь посередине', 105, 22, 3.8, { c: '#444444' }),
    ];
    const [gx, gy, cw, ch] = [12, 30, 46.5, 62];
    for (const c of cells) {
      const x = gx + c.col * cw;
      const y = gy + c.row * ch;
      p1.push(ramkaPdf(x, y, cw, ch, '#fffdf5', '#666666', 0.3));
      const label = c.rotate === 180 ? `${c.position} (вверх ногами)` : `${c.position}`;
      p1.push(centrPdf(label, x + cw / 2, y + 7, 3.4, { zhirno: true, c: '#b30062' }));
      let ty = y + 15;
      for (const s of razbitStroki(c.zag, cw - 6, 3.8, true).slice(0, 2)) {
        p1.push(centrPdf(s, x + cw / 2, ty, 3.6, { zhirno: true }));
        ty += 4.8;
      }
      ty += 2;
      for (const line of c.stroki) {
        for (const s of razbitStroki(line, cw - 6, 3.2)) {
          if (ty > y + ch - 4) break;
          p1.push(levoPdf(s, x + 3, ty, 3.2));
          ty += 4.1;
        }
      }
    }
    // Красная линия разреза посередине между колонками 1 и 3
    p1.push(liniyaPdf(gx + cw, gy + ch, gx + cw * 3, gy + ch, 0.9, '#c4183c'));
    p1.push(centrPdf('ЛИНИЯ РАЗРЕЗА', gx + cw * 2, gy + ch - 2, 3.2, { zhirno: true, c: '#c4183c' }));

    // Инструкция сложения ниже
    let iy = gy + ch * 2 + 12;
    p1.push(levoPdf('Как сложить книжку-малышку:', 12, iy, 4.8, { zhirno: true, c: '#b30062' }));
    iy += 8;
    const shagi = [
      '1. Отрежь нижнюю часть листа под рамкой, чтобы остались только 8 клеток.',
      '2. Согни лист пополам по длинной линии, затем ещё раз пополам и расправь.',
      '3. Сложи лист поперёк и сделай один разрез по красной линии в середине.',
      '4. Расправь лист, сложи по длинному сгибу и сведи середину – получится книжка на 8 страниц.',
      '5. Проверь порядок: обложка 1, дальше 2, 3, 4, 5, 6, 7 и задняя обложка 8.',
    ];
    for (const sh of shagi) {
      for (const s of razbitStroki(sh, 182, 4.2)) {
        p1.push(levoPdf(s, 12, iy, 4.2));
        iy += 6.2;
      }
      iy += 1.5;
    }
    p1.push(ramkaPdf(12, 224, 186, 52, '#f6f3e8', '#444444', 0.35));
    p1.push(centrPdf('Место для твоего рисунка или наклейки на память', 105, 250, 4.4, { c: '#555555' }));
    p1.push(centrPdf(`Сделали: ${imya}  •  ${klass} класс  •  ${mesto}`, 105, 260, 4, { c: '#444444' }));
    pages.push(p1);
    return pages;
  }

  // Формат А4: обложка + по странице на каждые 2 вида (экономим бумагу) + лист добрых дел
  const cover = [
    ramkaPdf(12, 14, 186, 266, foto ? 'none' : '#fffdf3', '#222222', 0.7),
    ramkaPdf(18, 20, 174, 254, 'none', '#c4183c', 0.4),
    centrPdf('ПРОЕКТ ПО ОКРУЖАЮЩЕМУ МИРУ', 105, 42, 4.6, { c: '#b30062', zhirno: true }),
    centrPdf(zagolovok, 105, 68, 8.6, { zhirno: true }),
    centrPdf('Красная книга, или Возьмём под защиту', 105, 80, 5.2, { c: '#333333' }),
    ramkaPdf(34, 98, 142, 92, 'none', '#666666', 0.45),
    ...(foto ? [] : [
      centrPdf('Наклей фото или нарисуй рисунок', 105, 142, 4.4, { c: '#666666' }),
      centrPdf('редкого животного или растения', 105, 150, 4.2, { c: '#666666' }),
    ]),
    levoPdf(`Кто делал: ${imya}`, 28, 222, 5.2, { zhirno: true }),
    levoPdf(`Класс: ${klass}`, 28, 234, 5.2),
    levoPdf(`Место: ${mesto}`, 28, 246, 5.2),
    levoPdf(`Видов в книжке: ${vList.length}`, 28, 258, 5.2),
  ];
  pages.push(cover);

  for (let i = 0; i < vList.length; i += 2) {
    const page = [centrPdf(zagolovok, 105, 16, 5.6, { zhirno: true, c: '#444444' })];
    [vList[i], vList[i + 1]].filter(Boolean).forEach((v, slot) => {
      const top = 26 + slot * 126;
      const znak = ZNAKI_BEDY[v.znak];
      page.push(ramkaPdf(12, top, 186, 118, 'none', '#222222', 0.45));
      page.push(ramkaPdf(12, top, 186, 16, '#ffe27a', '#222222', 0.45));
      page.push(levoPdf(`${i + slot + 1}. ${v.nazvanie}`, 18, top + 10.5, 5.6, { zhirno: true }));
      page.push(levoPdf(`${GRUPPY[v.gruppa].n} • ${v.cvet} стр. (${v.kat})`, 18, top + 24, 4.2, { c: '#b30062', zhirno: true }));
      page.push(levoPdf(`Знак беды: ${znak.n}`, 18, top + 31, 4.2, { c: '#333333' }));
      let y = top + 40;
      for (const s of razbitStroki(v.rasskaz.join(' '), 112, 4.2)) {
        if (y > top + 96) break;
        page.push(levoPdf(s, 18, y, 4.2));
        y += 6;
      }
      page.push(ramkaPdf(136, top + 22, 56, 73, 'none', '#666666', 0.35));
      page.push(centrPdf('Нарисуй сам', 164, top + 92, 3.8, { c: '#666666' }));
      page.push(ramkaPdf(18, top + 98, 174, 14, '#eef7f0', '#1d7a37', 0.3));
      const sov = razbitStroki(`Как помочь: ${v.sovet}`, 166, 3.9, true)[0] ?? '';
      page.push(levoPdf(sov, 22, top + 106.5, 3.9, { c: '#1d7a37', zhirno: true }));
    });
    pages.push(page);
  }

  // Заключительный лист: 12 дел + цвета страниц
  const endPage = [
    centrPdf('Что может сделать школьник', 105, 18, 6.8, { zhirno: true }),
    centrPdf('12 безопасных дел для защиты природы', 105, 25, 4.2, { c: '#444444' }),
  ];
  let ey = 36;
  DELA_12.forEach((d, idx) => {
    endPage.push(ramkaPdf(14, ey - 4.2, 5, 5, '#ffffff', '#222222', 0.35));
    const lines = razbitStroki(`${idx + 1}. ${d}`, 168, 4.4);
    lines.forEach((s) => {
      endPage.push(levoPdf(s, 23, ey, 4.4));
      ey += 6.4;
    });
    ey += 3.2;
  });
  endPage.push(liniyaPdf(14, ey + 2, 196, ey + 2, 0.35, '#888888'));
  ey += 12;
  endPage.push(levoPdf('Цвета страниц Красной книги', 14, ey, 5.2, { zhirno: true, c: '#b30062' }));
  ey += 8;
  CVETA_STRANIC.forEach((c) => {
    endPage.push(ramkaPdf(14, ey - 4, 8, 5, c.hex, '#222222', 0.25));
    endPage.push(levoPdf(`${c.cvet} (${c.kat}): ${c.znach}`, 26, ey, 4.2));
    ey += 8.2;
  });
  pages.push(endPage);

  return pages;
}

/** Где на листах А4 лежат готовые рисунки: { номер листа: [{ src, x, y, w, h }] }. */
export function kartinkiProekta({ vidy = PO_UMOLCHANIYU_VIDY, format = 'a4' } = {}) {
  const mesta = {};
  if (format === 'knizhka') return mesta;
  vybratVidy(vidy).vidy.forEach((v, i) => {
    if (!KARTINKI[v.id]) return;
    (mesta[1 + Math.floor(i / 2)] ??= []).push({ src: KARTINKI[v.id], x: 137, y: 26 + (i % 2) * 126 + 23, w: 54, h: 32.9 });
  });
  return mesta;
}

/** Простые аккуратные SVG-значки в 2–3 цветах (и контурные для раскрашивания). */
export function ikonkaSvg(znak, kontur = false) {
  const c = kontur ? '#222222' : (ZNAKI_BEDY[znak]?.cvet ?? '#2a5db0');
  const f = kontur ? '#ffffff' : '#fff3c9';
  const map = {
    rubka: `<rect x="10" y="10" width="80" height="80" rx="14" fill="${f}" stroke="${c}" stroke-width="4"/><path d="M50 22L30 56H44V74H56V56H70Z" fill="${kontur ? '#fff' : '#2d7d46'}" stroke="#222" stroke-width="3"/><line x1="20" y1="20" x2="80" y2="80" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
    lovyat: `<rect x="10" y="10" width="80" height="80" rx="14" fill="${f}" stroke="${c}" stroke-width="4"/><circle cx="50" cy="50" r="22" fill="none" stroke="#222" stroke-width="3.5"/><path d="M50 22V78M22 50H78" stroke="#222" stroke-width="3"/><line x1="20" y1="20" x2="80" y2="80" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
    musor: `<rect x="10" y="10" width="80" height="80" rx="14" fill="${f}" stroke="${c}" stroke-width="4"/><path d="M32 34H68L63 76H37Z" fill="${kontur ? '#fff' : '#cfe3ff'}" stroke="#222" stroke-width="3"/><path d="M26 34H74M42 26H58" stroke="#222" stroke-width="3.5" stroke-linecap="round"/><line x1="20" y1="20" x2="80" y2="80" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
    bukety: `<rect x="10" y="10" width="80" height="80" rx="14" fill="${f}" stroke="${c}" stroke-width="4"/><circle cx="50" cy="36" r="12" fill="${kontur ? '#fff' : '#ffccd5'}" stroke="#222" stroke-width="3"/><path d="M50 48V76M50 64C42 58 34 62 34 68M50 64C58 58 66 62 66 68" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round"/><line x1="20" y1="20" x2="80" y2="80" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
    eda: `<rect x="10" y="10" width="80" height="80" rx="14" fill="${f}" stroke="${c}" stroke-width="4"/><path d="M24 62C36 42 64 42 76 62" fill="none" stroke="#222" stroke-width="3.5" stroke-linecap="round"/><path d="M28 70H72" stroke="${c}" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="34" r="9" fill="${kontur ? '#fff' : '#ffe27a'}" stroke="#222" stroke-width="3"/>`,
  };
  return `<svg viewBox="0 0 100 100" width="44" height="44" aria-hidden="true">${map[znak] ?? map.eda}</svg>`;
}

export { VOPROSY_BEDY };

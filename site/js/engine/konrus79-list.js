// Общая раскладка печатных листов А4 и PDF для контрольных работ по русскому языку 7–9 классов.
// Используется и на странице (через list-pdf.js), и в scripts/lib/konrus79-nabor.mjs.
import { shirina } from './shirina.js';
import { plural } from './konrus79-data.js';

const OTV = '#b30062';
const INK = '#222222';
const MUTED = '#444444';
const X_LEFT = 19; // при ширине 172 мм: 19 + 172 = 191 мм (поля с запасом)
const X_RIGHT = 191;
const SHIR_TEXT = 172;
const KEGL_VOP = 4.8; // условия заданий не мельче 4,8 мм
const KEGL_TXT = 4.4; // подписи и текст разбора не мельче 4,2 мм
const NIZ_RABOTY = 273; // ниже – строка самопроверки на 278 мм
const NIZ_OTVETOV = 256; // ниже – рамка критериев 259..276 мм

const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, c: INK, ...o });
const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
const lin = (x1, y1, x2, y2, lw = 0.25, c = '#888888') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const rectEl = (x, y, w, h, fill = 'none', stroke = INK, lw = 0.3) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, stroke, lw });

/** Перенос по словам с запасом 8 % к расчётной ширине PT Sans. */
export function razbit(text, w, size, zhirno = false) {
  const out = [];
  for (const para of String(text ?? '').replace(/\u2014/g, '–').split('\n')) {
    let cur = '';
    for (const word of para.split(/ +/).filter(Boolean)) {
      const next = cur ? `${cur} ${word}` : word;
      if (cur && shirina(next, size, zhirno) * 1.08 > w) { out.push(cur); cur = word; } else cur = next;
    }
    if (cur) out.push(cur);
  }
  return out;
}

/** Абзац: { chasti, niz } – относительно y = 0. */
function abzac(text, x, w, size, o = {}) {
  const shag = o.shag ?? size * 1.28;
  const lines = razbit(text, w, size, Boolean(o.zhirno));
  return {
    chasti: lines.map((s, i) => levo(s, x, i * shag, size, { ...(o.zhirno ? { zhirno: true } : {}), ...(o.c ? { c: o.c } : {}) })),
    niz: lines.length * shag,
  };
}

const sdvig = (chasti, dy) => chasti.map((el) => ({ ...el, y: el.y + dy }));

function shapka(rabota, otvety, nomer, vsego, podpis) {
  const kor = rabota.temaNazv.replace(/ \(.*\)$/, '');
  const zag = `${rabota.klass} класс · ${kor}${otvety ? ': ответы' : ''}${vsego > 1 ? `, лист ${nomer}` : ''}`;
  const zSize = shirina(zag, 5.8, true) * 1.06 > 172 ? 5.0 : 5.8;
  return [
    T(zag, 105, 17, zSize, { zhirno: true }),
    T(`Вариант ${rabota.variant}. ${podpis}`, 105, 24, KEGL_TXT, { c: MUTED }),
  ];
}

const imyaData = () => [
  levo('Имя', X_LEFT, 33, KEGL_TXT),
  lin(X_LEFT + 11, 34, 118, 34, 0.3, MUTED),
  levo('Дата', 126, 33, KEGL_TXT),
  lin(139, 34, X_RIGHT, 34, 0.3, MUTED),
];

function podelit(vys, n, mesto) {
  const summa = (a, b) => vys.slice(a, b).reduce((s, v) => s + v, 0);
  if (n === 1) return summa(0, vys.length) <= mesto(0) ? [[0, vys.length]] : null;
  let luchshiy = null;
  const idti = (ot, k, chasti, hudshiy) => {
    if (k === n - 1) {
      const p = summa(ot, vys.length);
      if (p > mesto(k)) return;
      const h = Math.max(hudshiy, p);
      if (!luchshiy || h < luchshiy.h) luchshiy = { h, chasti: [...chasti, [ot, vys.length]] };
      return;
    }
    for (let b = ot + 1; b <= vys.length - (n - k - 1); b += 1) {
      const p = summa(ot, b);
      if (p > mesto(k)) break;
      idti(b, k + 1, [...chasti, [ot, b]], Math.max(hudshiy, p));
    }
  };
  idti(0, 0, [], 0);
  return luchshiy?.chasti ?? null;
}

function listyRaboty(rabota) {
  const d = rabota.diktant;
  const isTest = rabota.tip === 'test';
  const blocks = rabota.zadaniya.map((q, i) => ({
    q,
    abz: abzac(`${i + 1}. ${q.vopros}`, X_LEFT, SHIR_TEXT, isTest ? 4.35 : KEGL_VOP, { zhirno: true, shag: isTest ? 5.3 : 6.0 }),
    strok: isTest ? 1 : 2,
  }));

  const shagLine = isTest ? 5.6 : 7.2;
  const blok = (b, y, strok) => {
    const chasti = sdvig(b.abz.chasti, y);
    const lineStart = y + b.abz.niz + 1.8;
    for (let k = 0; k < strok; k += 1) {
      chasti.push(lin(X_LEFT + 4, lineStart + k * shagLine, X_RIGHT, lineStart + k * shagLine, 0.22));
    }
    const niz = b.abz.niz + 1.8 + (strok - 1) * shagLine + 5.8;
    return { chasti, niz };
  };

  const verh = (i) => (d || i ? 33 : 43);
  const mesto = (i) => NIZ_RABOTY - verh(i);

  let plan = podelit(blocks.map((b) => blok(b, 0, b.strok).niz), 1, mesto);
  if (!plan && isTest) {
    // Чуть плотнее, чтобы 12 тестовых вопросов точно поместились на 1 лист А4
    plan = [[0, blocks.length]];
  }
  if (!plan) {
    for (let n = 2; !plan; n += 1) plan = podelit(blocks.map((b) => blok(b, 0, b.strok).niz), n, mesto);
  }

  const vsego = plan.length + (d ? 1 : 0);
  const out = [];

  if (d) {
    const list = [
      ...shapka(rabota, false, 1, vsego, 'Сначала пиши диктант'),
      ...imyaData(),
      levo(`Диктант «${d.nazv}»`, X_LEFT, 43, KEGL_TXT, { zhirno: true }),
    ];
    for (let y = 52; y <= NIZ_RABOTY; y += 8.8) list.push(lin(X_LEFT, y, X_RIGHT, y, 0.22));
    out.push(list);
  }

  plan.forEach(([a, b], i) => {
    const group = blocks.slice(a, b);
    const baseVys = group.reduce((s, g) => s + blok(g, 0, g.strok).niz, 0);
    const svob = Math.max(0, mesto(i) - baseVys);
    const extra = group.length ? Math.min(14, svob / group.length) : 0;
    const nomer = out.length + 1;
    const list = [...shapka(rabota, false, nomer, vsego, d ? 'Выполни задания по тексту' : 'Впиши краткий ответ в строку')];
    if (!d && !i) list.push(...imyaData());
    let y = verh(i) + 1;
    group.forEach((g) => {
      const r = blok(g, y, g.strok);
      list.push(...r.chasti);
      y += r.niz + extra;
    });
    out.push(list);
  });

  const proverka = 'Проверь: все ли буквы, знаки препинания и ответы на месте.';
  out.forEach((list) => list.push(levo(proverka, X_LEFT, 279, 4.2, { c: MUTED })));
  return out;
}

function listyOtvetov(rabota) {
  const d = rabota.diktant;
  const dikt = d && abzac(`Текст диктанта «${d.nazv}» (${d.slov}\u00a0${plural(d.slov, 'слово', 'слова', 'слов')}), читает взрослый.\n${d.tekst}`, X_LEFT + 3, 166, 4.2, { shag: 5.2 });
  const isTest = rabota.tip === 'test';

  const blocks = rabota.zadaniya.map((q, i) => {
    const chasti = [];
    let y = 0;
    const polozhit = (a, posle = 0) => { chasti.push(...sdvig(a.chasti, y)); y += a.niz + posle; };
    polozhit(abzac(`${i + 1}. Ответ: ${q.otvet} (${q.bally}\u00a0б.)`, X_LEFT, SHIR_TEXT, isTest ? 4.25 : 4.4, { zhirno: true, c: OTV, shag: isTest ? 5.1 : 5.5 }));
    polozhit(abzac(q.razbor, X_LEFT + 4, SHIR_TEXT - 4, 4.2, { c: '#333333', shag: isTest ? 4.9 : 5.2 }), isTest ? 1.2 : 2.0);
    return { chasti, vys: y };
  });

  const verh = (i) => 31 + (!i && dikt ? dikt.niz + 8 : 0);
  const mesto = (i) => NIZ_OTVETOV - verh(i);

  let plan = podelit(blocks.map((b) => b.vys), 1, mesto);
  if (!plan) {
    for (let n = 2; !plan; n += 1) plan = podelit(blocks.map((b) => b.vys), n, mesto);
  }

  const maxB = rabota.maxBally;
  const ballov = plural(maxB, 'балл', 'балла', 'баллов');

  return plan.map(([a, b], i) => {
    const list = [...shapka(rabota, true, i + 1, plan.length, 'Проверь по ответам и правилам')];
    if (!i && dikt) {
      const boxH = dikt.niz + 5;
      list.push(rectEl(X_LEFT, 29, SHIR_TEXT, boxH, '#fffdf3', INK, 0.35), ...sdvig(dikt.chasti, 34));
    }
    const group = blocks.slice(a, b);
    const baseVys = group.reduce((s, g) => s + g.vys, 0);
    const svob = Math.max(0, mesto(i) - baseVys);
    const zazor = Math.min(10, svob / Math.max(1, group.length));
    let y = verh(i) + 2;
    group.forEach((g) => {
      list.push(...sdvig(g.chasti, y));
      y += g.vys + zazor;
    });
    list.push(
      rectEl(X_LEFT, 260, SHIR_TEXT, 16, '#fffdf3', INK, 0.25),
      levo(`Ориентир за ${isTest ? 'тест' : 'задания'}: от 90% – «5», от 70% – «4», от 50% – «3».`, X_LEFT + 3, 266, 4.2, { zhirno: true, c: OTV }),
      levo(`Заданий: ${rabota.zadaniya.length}. Максимум: ${maxB}\u00a0${ballov}. Нормы устанавливает школа.`, X_LEFT + 3, 272.5, 4.2, { c: '#333333' }),
    );
    return list;
  });
}

/** Листы работы или ответов: массив страниц, каждая – массив элементов для list.js и list-pdf.js. */
export function rabotaVListy(rabota, otvety = false) {
  return otvety ? listyOtvetov(rabota) : listyRaboty(rabota);
}

/** Собирает и сохраняет PDF контрольной работы прямо на странице. */
export async function skachatRabotuPdf(rabota, otvety, { listyPdf, shrift, savePdf } = {}) {
  if (!listyPdf) throw new Error('Не передана функция listyPdf');
  const pages = rabotaVListy(rabota, otvety);
  const bytes = await listyPdf(pages, shrift, rabota.nazv);
  const name = `konrus79-${rabota.klass}kl-${rabota.tema}-v${rabota.variant}${otvety ? '-otvety' : ''}.pdf`;
  if (typeof savePdf === 'function') {
    await savePdf(bytes, name);
  }
  return { bytes, name, pagesCount: pages.length };
}

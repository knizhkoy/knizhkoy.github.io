// Общая раскладка печатных листов А4 и PDF для контрольных работ 2, 3 и 4 классов.
// Используется и на странице (через list-pdf.js), и в scripts/lib/konrab-nabor.mjs.
import { shirina } from './shirina.js';

const OTV = '#b30062';
const INK = '#222222';
const MUTED = '#444444';
const GRID = '#c7d8e7';
const NIZ_MAX = 278;
const VERH_MIN = 35;
const SHIR_TEXT = 172;

const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, c: INK, ...o });
const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
const lin = (x1, y1, x2, y2, lw = 0.25, c = '#888888') => ({
  d: `M${x1} ${y1}L${x2} ${y2}`,
  m: [0, 0, 1],
  stroke: c,
  lw,
});
const rectEl = (x, y, w, h, fill = 'none', stroke = '#222222', lw = 0.3) => ({
  d: `M${x} ${y}h${w}v${h}h${-w}Z`,
  m: [0, 0, 1],
  fill,
  ...(lw ? { stroke, lw } : {}),
});

/** Перенос по словам с запасом 6 % к расчётной ширине PT Sans. */
export function razbit(text, w, size, zhirno = false) {
  const out = [];
  for (const para of String(text ?? '').split('\n')) {
    const lineWords = para.trim().split(/ +/).filter(Boolean);
    if (!lineWords.length) continue;
    let cur = '';
    for (const word of lineWords) {
      const next = cur ? `${cur} ${word}` : word;
      if (cur && shirina(next, size, zhirno) * 1.06 > w) {
        out.push(cur);
        cur = word;
      } else {
        cur = next;
      }
    }
    if (cur) out.push(cur);
  }
  return out;
}

function abzac(text, x, y, w, size, o = {}) {
  const shag = o.shag ?? size * 1.38;
  const lines = razbit(text, w, size, Boolean(o.zhirno));
  return {
    chasti: lines.map((s, i) => levo(s, x, y + i * shag, size, {
      ...(o.zhirno ? { zhirno: true } : {}),
      ...(o.c ? { c: o.c } : {}),
    })),
    niz: y + lines.length * shag,
    count: lines.length,
  };
}

/** Сетка клеток для вычислений в столбик. */
function drawKletki(x, y, cols = 14, rows = 4, cell = 5.0) {
  const out = [];
  const W = cols * cell;
  const H = rows * cell;
  out.push(rectEl(x, y, W, H, '#ffffff', GRID, 0.2));
  for (let i = 1; i < cols; i += 1) {
    out.push(lin(x + i * cell, y, x + i * cell, y + H, 0.16, GRID));
  }
  for (let j = 1; j < rows; j += 1) {
    out.push(lin(x, y + j * cell, x + W, y + j * cell, 0.16, GRID));
  }
  return { chasti: out, niz: y + H };
}

/** Небольшой векторный чертёж геометрии прямо в координатах листа (мм). */
function drawGeomOnSheet(geom, x, y) {
  if (!geom) return { chasti: [], niz: y };
  const out = [];
  if (geom.tip === 'pryam' || geom.tip === 'kvadrat' || geom.tip === 'find_side') {
    const kv = geom.tip === 'kvadrat' || geom.a === geom.b;
    const rw = kv ? 16 : 28;
    const rh = kv ? 16 : 14;
    out.push(rectEl(x, y, rw, rh, '#fff3c9', '#222222', 0.35));
    const mA = geom.metki?.a ?? `${geom.a} ${geom.ed || 'см'}`;
    const mB = geom.tip === 'kvadrat' ? mA : (geom.metki?.b ?? `${geom.b} ${geom.ed || 'см'}`);
    out.push(T(mA, x + rw / 2, y + rh + 4.4, 3.6, { c: INK }));
    out.push(levo(mB, x + rw + 2.5, y + rh / 2 + 1.2, 3.6, { c: INK }));
    return { chasti: out, niz: y + rh + 6 };
  }
  if (geom.tip === 'lomana') {
    const [z1, z2, z3] = geom.zvenya || [4, 5, 3];
    const ed = geom.ed || 'см';
    out.push(lin(x, y + 10, x + 16, y + 2, 0.55, OTV));
    out.push(lin(x + 16, y + 2, x + 32, y + 9, 0.55, OTV));
    out.push(lin(x + 32, y + 9, x + 48, y + 2, 0.55, OTV));
    const m = (v) => (v === '?' ? '?' : `${v} ${ed}`);
    out.push(T(m(z1), x + 7, y + 4, 3.5));
    out.push(T(m(z2), x + 25, y + 3.5, 3.5));
    out.push(T(m(z3), x + 41, y + 10.5, 3.5));
    return { chasti: out, niz: y + 13 };
  }
  if (geom.tip === 'otrezok') {
    const ed = geom.ed || 'см';
    const max = Math.max(geom.a, geom.b || 0);
    const w1 = (42 * geom.a) / max;
    const w2 = (42 * (geom.b || geom.a * 0.62)) / max;
    out.push(lin(x, y + 4, x + w1, y + 4, 0.55, INK));
    out.push(lin(x, y + 2, x, y + 6, 0.4, INK));
    out.push(lin(x + w1, y + 2, x + w1, y + 6, 0.4, INK));
    out.push(T(`${geom.a} ${ed}`, x + w1 / 2, y + 2, 3.6));
    out.push(lin(x, y + 11, x + w2, y + 11, 0.55, OTV));
    out.push(lin(x, y + 9, x, y + 13, 0.4, OTV));
    out.push(lin(x + w2, y + 9, x + w2, y + 13, 0.4, OTV));
    out.push(levo('?', x + w2 + 3, y + 12.2, 3.8, { zhirno: true }));
    return { chasti: out, niz: y + 15 };
  }
  if (geom.tip === 'l_shape') {
    const ed = geom.ed || 'см';
    out.push({
      d: `M${x} ${y}h16v8h14v10h-30Z`,
      m: [0, 0, 1],
      fill: '#fff3c9',
      stroke: '#222222',
      lw: 0.35,
    });
    out.push(T(`${geom.w1} ${ed}`, x + 8, y - 1.2, 3.4));
    out.push(T(`${geom.h1} ${ed}`, x - 5.5, y + 10, 3.4));
    out.push(levo(`${geom.h2} ${ed}`, x + 32.5, y + 14.5, 3.4));
    out.push(T(`${geom.wAll} ${ed}`, x + 15, y + 22, 3.4));
    return { chasti: out, niz: y + 24 };
  }
  return { chasti: [], niz: y };
}

function buildHeader(rabota, otvety, pageIdx, totalPages) {
  const chMap = {
    q1: '1 четверть', q2: '2 четверть', q3: '3 четверть',
    q4: '4 четверть', h1: '1 полугодие', god: 'за год',
  };
  const prNazv = rabota.predmet === 'math' ? 'Математика' : 'Русский язык';
  const chNazv = chMap[rabota.chetvert] || '1 четверть';
  const suffix = totalPages > 1 ? `, лист ${pageIdx + 1}` : '';
  const zag = otvety
    ? `${rabota.klass} класс · ${prNazv} · ${chNazv}: ответы${suffix}`
    : `${rabota.klass} класс · ${prNazv} · ${chNazv}${suffix}`;
  const zagSize = shirina(zag, 6.2, true) > 176 ? 5.2 : 6.2;
  const pod = otvety
    ? `Вариант ${rabota.variant}. Примерно: 90% баллов – «5», 70% – «4», 50% – «3»`
    : (rabota.diktant && pageIdx === 0
      ? `Диктант и задания. Вариант ${rabota.variant}. Сначала пиши диктант`
      : `Вариант ${rabota.variant}. Реши задания аккуратно и запиши ответы`);
  const out = [
    T(zag, 105, 17, zagSize, { zhirno: true }),
    T(pod, 105, 23.5, 3.9, { c: MUTED }),
  ];
  let y = 30;
  if (!otvety && pageIdx === 0) {
    out.push(
      levo('Имя', 14, y, 4.2),
      lin(26, y + 1, 118, y + 1, 0.3, '#444444'),
      levo('Дата', 126, y, 4.2),
      lin(140, y + 1, 194, y + 1, 0.3, '#444444'),
    );
    y = 37;
  } else {
    y = VERH_MIN - 2;
  }
  return { chasti: out, y };
}

function buildFooter(rabota, otvety) {
  if (!otvety) return [levo('Проверь: подписаны ли единицы, верны ли знаки, нет ли пропущенных букв.', 14, 281, 4.2, { c: MUTED })];
  const safeY = 261;
  const h = 17;
  const out = [rectEl(14, safeY, 182, h, '#fffdf3', '#222222', 0.3)];
  {
    const n = rabota.maxBally;
    const ballov = n % 10 === 1 && n % 100 !== 11 ? 'балл' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'балла' : 'баллов');
    out.push(
      levo('Критерии оценки (ориентир):', 18, safeY + 6.5, 4.2, { zhirno: true, c: OTV }),
      levo(`Всего заданий: ${rabota.zadaniya.length}. Максимум: ${n} ${ballov}. Итоговую отметку ставит школа.`, 18, safeY + 12.8, 3.8, { c: '#333333' }),
    );
  }
  return out;
}

/**
 * Измеряет и раскладывает работу на 1 или 2+ листа А4 (ни одно задание не теряется).
 * Возвращает массив страниц, каждая страница – массив элементов для list.js / list-pdf.js.
 */
export function rabotaVListy(rabota, otvety = false) {
  const clean = (s) => String(s ?? '').replace(/см²/g, 'кв. см').replace(/дм²/g, 'кв. дм').replace(/м²/g, 'кв. м')
    .replace(/кв\. /g, 'кв.\u00a0').replace(/([ИРДВТП]\.) п\./g, '$1\u00a0п.');
  const zadSize = otvety ? 4.4 : 4.7;
  const lineStep = 7.4;

  const strokUchenika = (z) => Math.max(1, Math.min(3, z.strok || (z.bally >= 2 ? 2 : 1)));

  /** Рисует задание с отметки y; svob – сколько лишнего места отдать под решение. */
  const zadanie = (b, y0, svob, maxStrok) => {
    const chasti = [];
    let y = y0;
    const polozhit = (abz) => { abz.chasti.forEach((el) => chasti.push({ ...el, y: el.y + y })); y += abz.niz; };
    polozhit(b.qAbz);
    if (otvety) {
      polozhit(b.aAbz);
      polozhit(b.rAbz);
      return { chasti, niz: y + 3.5 + svob };
    }
    if (b.z.stolbik) {
      const kl = drawKletki(18, y - 1.5, 24, 4 + Math.floor(svob / 5), 5.0);
      chasti.push(...kl.chasti);
      return { chasti, niz: kl.niz + 8.5 };
    }
    let dno = y;
    let pravo = 194;
    if (b.z.geom) {
      const g = drawGeomOnSheet(b.z.geom, 148, y + 0.5);
      chasti.push(...g.chasti);
      dno = g.niz + 6;
      pravo = 134;
    }
    const n = Math.min(maxStrok, strokUchenika(b.z)) + Math.floor(svob / lineStep);
    for (let k = 0; k < n; k += 1) chasti.push(lin(18, y + 3.4 + k * lineStep, pravo, y + 3.4 + k * lineStep, 0.22, '#888888'));
    return { chasti, niz: Math.max(dno, y + 3.4 + (n - 1) * lineStep + 9) };
  };

  const blocks = rabota.zadaniya.map((z, idx) => ({
    z,
    qAbz: abzac(`${idx + 1}. ${clean(z.vopros)}`, 14, 0, SHIR_TEXT, zadSize, { zhirno: true, shag: zadSize * 1.28 }),
    aAbz: otvety && abzac(`Ответ: ${clean(z.otvet)} (${z.bally} б.)`, 18, 0, SHIR_TEXT - 6, 4.4, { zhirno: true, c: OTV, shag: 5.4 }),
    rAbz: otvety && abzac(clean(z.razbor), 18, 0, SHIR_TEXT - 6, 4.4, { c: '#333333', shag: 5.4 }),
  }));

  // Диктант: ученику – пустые строки под диктовку, взрослому – текст на листе ответов.
  let diktH = 0;
  let diktAbz = null;
  let diktStrok = 0;
  if (rabota.diktant) {
    if (otvety) {
      diktAbz = abzac(`Текст диктанта «${rabota.diktant.nazv}» (${rabota.diktant.slov} слов), читает взрослый. ${rabota.diktant.tekst}`, 18, 0, SHIR_TEXT - 4, 4.2, { shag: 5.5 });
      diktH = diktAbz.niz + 7;
    } else {
      // крупным детским почерком в строку входит около семи слов
      diktStrok = Math.ceil(rabota.diktant.slov / 6) + 1;
      diktH = 6 + diktStrok * 8.5;
    }
  }

  // Разбивка на страницы, чтобы нижняя рамка не опускалась ниже 278 мм и задания не терялись.
  // Работу ученика стараемся уместить на один лист; если листов больше, делим задания поровну.
  const limitY = otvety ? 258 : 280;
  const nachalo = (pIdx) => (pIdx || otvety ? 37 : 43) + (!pIdx && diktH ? diktH + 6 : 0);
  let maxStrok = 3;
  const summa = () => nachalo(0) + blocks.reduce((s, b) => s + zadanie(b, 0, 0, maxStrok).niz, 0);
  while (maxStrok > 1 && summa() > limitY) maxStrok -= 1;
  if (summa() > limitY) maxStrok = 3;
  const cel = summa() > limitY ? Math.max(limitY * 0.6, nachalo(0) + 25) : limitY;
  const pages = [[]];
  let curY = nachalo(0);
  for (const b of blocks) {
    const h = zadanie(b, 0, 0, maxStrok).niz;
    if (pages[pages.length - 1].length > 0 && curY + h > (pages.length === 1 ? cel : limitY)) {
      pages.push([]);
      curY = nachalo(1);
    }
    pages[pages.length - 1].push(b);
    curY += h;
  }

  // Отрисовка каждой страницы.
  return pages.map((group, pIdx) => {
    const out = [...buildHeader(rabota, otvety, pIdx, pages.length).chasti];
    const verh = nachalo(pIdx) - (!pIdx && diktH ? diktH + 6 : 0);
    if (pIdx === 0 && diktAbz) {
      out.push(rectEl(14, verh - 5, 182, diktH, '#fffdf3', '#222222', 0.35));
      diktAbz.chasti.forEach((el) => out.push({ ...el, y: el.y + verh + 1.5 }));
    } else if (pIdx === 0 && diktStrok) {
      out.push(levo('Диктант', 14, verh, 4.4, { zhirno: true }));
      for (let k = 1; k <= diktStrok; k += 1) out.push(lin(14, verh + k * 8.5, 196, verh + k * 8.5, 0.22, '#888888'));
    }

    // Свободное место делим между заданиями: где больше строк нужно, там и больше.
    const zanyato = nachalo(pIdx) + group.reduce((s, b) => s + zadanie(b, 0, 0, maxStrok).niz, 0);
    const ves = (b) => (otvety ? 1 : strokUchenika(b.z));
    const vsego = group.reduce((s, b) => s + ves(b), 0);
    let y = nachalo(pIdx);
    let ostatok = 0;
    group.forEach((b) => {
      const dolya = Math.max(0, limitY - zanyato) * ves(b) / vsego + ostatok;
      const svob = Math.min(otvety ? 5 : 52, dolya);
      const r = zadanie(b, y, svob, maxStrok);
      ostatok = otvety ? 0 : Math.max(0, dolya - (r.niz - y - zadanie(b, 0, 0, maxStrok).niz));
      out.push(...r.chasti);
      y = r.niz;
    });

    out.push(...buildFooter(rabota, otvety));
    return out;
  });
}

/**
 * Собирает и (если передан savePdf) сохраняет PDF контрольной работы.
 * Шрифты и функция сохранения передаются параметрами (shrift, savePdf).
 */
export async function skachatRabotuPdf(rabota, otvety, { listyPdf, shrift, savePdf } = {}) {
  if (!listyPdf) throw new Error('Не передана функция listyPdf');
  const pages = rabotaVListy(rabota, otvety);
  const bytes = await listyPdf(pages, shrift, rabota.nazv);
  const name = `konrab-${rabota.klass}kl-${rabota.predmet}-${rabota.chetvert}-v${rabota.variant}${otvety ? '-otvety' : ''}.pdf`;
  if (typeof savePdf === 'function') {
    await savePdf(bytes, name);
  }
  return { bytes, name, pagesCount: pages.length };
}

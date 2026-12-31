// Раскладка печатных листов А4 и PDF для контрольных работ 1 класса.
// Используется и на странице (через list-pdf.js), и в scripts/lib/konr1-nabor.mjs.
import { shirina } from './shirina.js';

const OTV = '#b30062';
const INK = '#222222';
const MUTED = '#444444';
const GRID = '#c7d8e7';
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
const circleEl = (cx, cy, r, fill = '#fff3c9', stroke = '#222222', lw = 0.4) => ({
  d: `M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}Z`,
  m: [0, 0, 1],
  fill,
  stroke,
  lw,
});

/** Заменяет символы, которых может не быть в PT Sans, на безопасные. */
const cleanText = (s) => String(s ?? '')
  .replace(/□/g, '___')
  .replace(/\u2014/g, '–')
  .replace(/[’']/g, '\'');

/** Перенос по словам с запасом 8 % к расчётной ширине PT Sans. */
export function razbit(text, w, size, zhirno = false) {
  const out = [];
  for (const para of cleanText(text).split('\n')) {
    const words = para.trim().split(/ +/).filter(Boolean);
    if (!words.length) continue;
    let cur = '';
    for (const word of words) {
      const next = cur ? `${cur} ${word}` : word;
      if (cur && shirina(next, size, zhirno) * 1.08 > w) {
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
  const shag = o.shag ?? size * 1.32;
  const lines = razbit(text, w, size, Boolean(o.zhirno));
  return {
    chasti: lines.map((s, i) => levo(s, x, y + i * shag, size, {
      ...(o.zhirno ? { zhirno: true } : {}),
      ...(o.c ? { c: o.c } : {}),
    })),
    niz: y + lines.length * shag,
  };
}

/** Сетка клеток для записи чисел и решений (1 класс). */
function drawKletki(x, y, cols = 20, rows = 2, cell = 5.0) {
  const out = [];
  const W = cols * cell;
  const H = rows * cell;
  out.push(rectEl(x, y, W, H, '#ffffff', GRID, 0.22));
  for (let i = 1; i < cols; i += 1) {
    out.push(lin(x + i * cell, y, x + i * cell, y + H, 0.16, GRID));
  }
  for (let j = 1; j < rows; j += 1) {
    out.push(lin(x, y + j * cell, x + W, y + j * cell, 0.16, GRID));
  }
  return { chasti: out, niz: y + H };
}

/** Рисунок геометрии прямо в координатах листа А4 (мм). */
function drawGeomOnSheet(geom, x, y) {
  if (!geom) return { chasti: [], niz: y };
  const out = [];
  if (geom.tip === 'otrezki_sravn') {
    const max = Math.max(geom.a, geom.b, 1);
    const w1 = 16 + (42 * geom.a) / max;
    const w2 = 16 + (42 * geom.b) / max;
    out.push(
      levo('А', x, y + 4.5, 4.4, { zhirno: true }),
      lin(x + 6, y + 3, x + 6 + w1, y + 3, 0.65, INK),
      lin(x + 6, y + 1, x + 6, y + 5, 0.4, INK),
      lin(x + 6 + w1, y + 1, x + 6 + w1, y + 5, 0.4, INK),
      levo('Б', x, y + 12.5, 4.4, { zhirno: true }),
      lin(x + 6, y + 11, x + 6 + w2, y + 11, 0.65, OTV),
      lin(x + 6, y + 9, x + 6, y + 13, 0.4, OTV),
      lin(x + 6 + w2, y + 9, x + 6 + w2, y + 13, 0.4, OTV),
    );
    return { chasti: out, niz: y + 15 };
  }
  if (geom.tip === 'figura') {
    if (geom.kod === 'krug') out.push(circleEl(x + 12, y + 8.5, 7.5));
    else if (geom.kod === 'kvadrat') out.push(rectEl(x + 4, y + 1, 15, 15, '#fff3c9', INK, 0.4));
    else if (geom.kod === 'treugolnik') {
      out.push({ d: `M${x + 12} ${y + 1}L${x + 21} ${y + 16}L${x + 3} ${y + 16}Z`, m: [0, 0, 1], fill: '#fff3c9', stroke: INK, lw: 0.4 });
    } else {
      out.push(rectEl(x + 1, y + 3.5, 24, 11, '#fff3c9', INK, 0.4));
    }
    return { chasti: out, niz: y + 18 };
  }
  if (geom.tip === 'otrezok_len') {
    const max = Math.max(geom.a, geom.b, 1);
    const w1 = 14 + (38 * geom.a) / max;
    const w2 = 14 + (38 * geom.b) / max;
    out.push(
      T(`${geom.a} см`, x + w1 / 2, y + 2, 4.0),
      lin(x, y + 4.5, x + w1, y + 4.5, 0.6, INK),
      lin(x, y + 2.5, x, y + 6.5, 0.4, INK),
      lin(x + w1, y + 2.5, x + w1, y + 6.5, 0.4, INK),
      lin(x, y + 12.5, x + w2, y + 12.5, 0.6, OTV),
      lin(x, y + 10.5, x, y + 14.5, 0.4, OTV),
      lin(x + w2, y + 10.5, x + w2, y + 14.5, 0.4, OTV),
      levo('?', x + w2 + 3, y + 14, 4.2, { zhirno: true }),
    );
    return { chasti: out, niz: y + 17 };
  }
  return { chasti: [], niz: y };
}

function buildHeader(rabota, otvety, pageIdx, totalPages) {
  const chMap = {
    q1: '1 четверть', q2: '2 четверть', h1: '1 полугодие',
    q3: '3 четверть', q4: '4 четверть', god: 'за год',
  };
  const prNazv = rabota.predmet === 'math' ? 'Математика' : 'Русский язык';
  const chNazv = chMap[rabota.chetvert] || '1 четверть';
  const suffix = totalPages > 1 ? `, лист ${pageIdx + 1}` : '';
  const zag = otvety
    ? `1 класс · ${prNazv} · ${chNazv}: ответы${suffix}`
    : `1 класс · ${prNazv} · ${chNazv}${suffix}`;
  const zagSize = shirina(zag, 6.4, true) > 176 ? 5.4 : 6.4;
  const pod = otvety
    ? `Вариант ${rabota.variant}. В 1 классе отметок не ставят: «получилось» или «повторить»`
    : (rabota.diktant && pageIdx === 0
      ? `Диктант и задания. Вариант ${rabota.variant}. Сначала пиши диктант`
      : `Вариант ${rabota.variant}. Не торопись, проверь каждый свой ответ`);

  const out = [
    T(zag, 105, 17, zagSize, { zhirno: true }),
    T(pod, 105, 23.5, 4.2, { c: MUTED }),
  ];

  let y = 31;
  if (!otvety && pageIdx === 0) {
    out.push(
      levo('Имя', 14, y, 4.6),
      lin(26, y + 1, 118, y + 1, 0.3, '#444444'),
      levo('Дата', 126, y, 4.6),
      lin(140, y + 1, 194, y + 1, 0.3, '#444444'),
    );
    y = 39;
  } else {
    y = 33;
  }
  return { chasti: out, y };
}

function buildFooter(rabota, otvety) {
  if (!otvety) {
    return [
      rectEl(14, 266, 182, 13, '#fffdf3', '#222222', 0.25),
      levo('После работы поставь галочку:   [  ] всё получилось     [  ] нужно повторить', 18, 274.2, 4.3, { c: '#333333' }),
    ];
  }
  return [
    rectEl(14, 264, 182, 16, '#fffdf3', '#222222', 0.3),
    levo('Как оценивать в 1 классе:', 18, 270.5, 4.4, { zhirno: true, c: OTV }),
    levo('Отметок не ставят. Похвалите за старание и спокойно повторите сложные темы.', 18, 276.8, 4.0, { c: '#333333' }),
  ];
}

/**
 * Раскладывает работу на 1 или 2+ листа А4 (ни одно задание не теряется).
 * Кегль условий для ученика 1 класса: 5.5 мм.
 */
export function rabotaVListy(rabota, otvety = false) {
  const zadSize = otvety ? 4.4 : 5.5;
  const optSize = 5.5;
  const variant1 = (v, vx, vy) => [rectEl(vx, vy - 4.3, 4.6, 4.6), levo(cleanText(v), vx + 7, vy, optSize)];

  // Диктант (только в 4 четв. и за год по русскому языку)
  let diktH = 0;
  let diktAbz = null;
  let diktStrok = 0;
  if (rabota.diktant) {
    if (otvety) {
      diktAbz = abzac(
        `Текст диктанта «${rabota.diktant.nazv}» (${rabota.diktant.slov} слов), читает взрослый:\n${rabota.diktant.tekst}`,
        18,
        0,
        SHIR_TEXT - 6,
        4.3,
        { shag: 5.7 },
      );
      diktH = diktAbz.niz + 6;
    } else {
      diktStrok = 6;
      diktH = 6 + diktStrok * 9.5;
    }
  }

  // Короткие варианты ставим в один ряд по четыре, длинные – в два столбца.
  const stolbcov = (z) => (!z.geom && z.varianty.every((v) => String(v).length <= 9) ? 4 : 2);

  const measureBlock = (z, idx, maxKletkiRows = 2) => {
    const qAbz = abzac(`${idx + 1}. ${z.vopros}`, 14, 0, SHIR_TEXT, zadSize, { zhirno: true, shag: zadSize * 1.24 });
    const aAbz = otvety ? abzac(`Ответ: ${cleanText(z.otvet)}`, 18, 0, SHIR_TEXT - 6, 4.4, { zhirno: true, c: OTV, shag: 5.5 }) : null;
    const rAbz = otvety ? abzac(z.razbor, 18, 0, SHIR_TEXT - 6, 4.2, { c: '#333333', shag: 5.3 }) : null;

    let h = qAbz.niz;
    if (otvety) {
      h += aAbz.niz + rAbz.niz + 4.5;
      return { z, qAbz, aAbz, rAbz, h };
    }
    if (z.varianty && z.varianty.length) {
      const rows = Math.ceil(z.varianty.length / stolbcov(z));
      h += rows * 8 + 2.5;
      if (z.geom) h = Math.max(h, qAbz.niz + 19);
    } else if (z.kletki) {
      h += maxKletkiRows * 5.0 + 3.5;
      if (z.geom) h = Math.max(h, qAbz.niz + 19);
    } else {
      const nStrok = Math.max(1, Math.min(2, z.strok || 1));
      h += 3.5 + nStrok * 8.5;
    }
    return { z, qAbz, aAbz, rAbz, h: h + 4 };
  };

  const limitY = otvety ? 258 : 260;
  const nachalo = (pIdx) => (pIdx || otvety ? 34 : 40) + (!pIdx && diktH ? diktH + 8 : 0);

  let kletkiRows = 2;
  let blocks = rabota.zadaniya.map((z, i) => measureBlock(z, i, kletkiRows));
  const totalH = () => nachalo(0) + blocks.reduce((s, b) => s + b.h, 0);
  if (!otvety && totalH() > limitY) {
    kletkiRows = 1;
    blocks = rabota.zadaniya.map((z, i) => measureBlock(z, i, kletkiRows));
  }

  // Делим по страницам, если на 1 лист всё не влезает
  const pages = [[]];
  let curY = nachalo(0);
  for (const b of blocks) {
    if (pages[pages.length - 1].length > 0 && curY + b.h > limitY) {
      pages.push([]);
      curY = nachalo(pages.length - 1);
    }
    pages[pages.length - 1].push(b);
    curY += b.h;
  }

  return pages.map((group, pIdx) => {
    const out = [...buildHeader(rabota, otvety, pIdx, pages.length).chasti];
    const startY = nachalo(pIdx);

    if (pIdx === 0 && diktAbz) {
      const boxY = startY - diktH - 7;
      out.push(rectEl(14, boxY, 182, diktH, '#fffdf3', '#222222', 0.35));
      diktAbz.chasti.forEach((el) => out.push({ ...el, y: el.y + boxY + 5.2 }));
    } else if (pIdx === 0 && diktStrok) {
      const dTop = startY - diktH - 5;
      out.push(levo('Диктант', 14, dTop + 3, 4.8, { zhirno: true }));
      for (let k = 1; k <= diktStrok; k += 1) {
        out.push(lin(14, dTop + 3 + k * 9.5, 196, dTop + 3 + k * 9.5, 0.25, '#888888'));
      }
    }

    const usedH = group.reduce((s, b) => s + b.h, 0);
    const extraPer = group.length > 1 ? Math.max(0, (limitY - startY - usedH) / group.length) : 0;
    let y = startY;

    group.forEach((b) => {
      b.qAbz.chasti.forEach((el) => out.push({ ...el, y: el.y + y }));
      let yy = y + b.qAbz.niz;

      if (otvety) {
        b.aAbz.chasti.forEach((el) => out.push({ ...el, y: el.y + yy }));
        yy += b.aAbz.niz;
        b.rAbz.chasti.forEach((el) => out.push({ ...el, y: el.y + yy }));
        yy += b.rAbz.niz + 3.5;
        out.push(lin(14, yy + 0.8, 196, yy + 0.8, 0.16, '#dddddd'));
        y = yy + 3.5 + extraPer;
        return;
      }

      if (b.z.geom) {
        const gX = b.z.varianty ? 128 : 132;
        const g = drawGeomOnSheet(b.z.geom, gX, yy - 0.5);
        out.push(...g.chasti);
        if (b.z.varianty) {
          b.z.varianty.forEach((v, vi) => {
            const col = vi % 2;
            const row = Math.floor(vi / 2);
            const vx = 18 + col * 52;
            const vy = yy + 5.5 + row * 8;
            out.push(...variant1(v, vx, vy));
          });
          y = Math.max(g.niz + 3, yy + Math.ceil(b.z.varianty.length / 2) * 8 + 4) + extraPer;
        } else {
          const kl = drawKletki(18, yy + 0.5, 20, kletkiRows, 5.0);
          out.push(...kl.chasti);
          y = Math.max(g.niz + 3, kl.niz + 4) + extraPer;
        }
      } else if (b.z.varianty && b.z.varianty.length) {
        const n = stolbcov(b.z);
        b.z.varianty.forEach((v, vi) => {
          const col = vi % n;
          const row = Math.floor(vi / n);
          const vx = 18 + col * (172 / n);
          const vy = yy + 5.5 + row * 8;
          out.push(...variant1(v, vx, vy));
        });
        y = yy + Math.ceil(b.z.varianty.length / n) * 8 + 5 + extraPer;
      } else if (b.z.kletki) {
        const kl = drawKletki(18, yy + 0.5, 24, kletkiRows, 5.0);
        out.push(...kl.chasti);
        y = kl.niz + 5 + extraPer;
      } else {
        const nStrok = Math.max(1, Math.min(2, b.z.strok || 1));
        for (let k = 0; k < nStrok; k += 1) {
          out.push(lin(18, yy + 5 + k * 8.5, 196, yy + 5 + k * 8.5, 0.25, '#888888'));
        }
        y = yy + 5 + nStrok * 8.5 + 3 + extraPer;
      }
    });

    out.push(...buildFooter(rabota, otvety));
    return out;
  });
}

/**
 * Собирает и (если передан savePdf) сохраняет PDF контрольной работы 1 класса.
 */
export async function skachatRabotuPdf(rabota, otvety, { listyPdf, shrift, savePdf } = {}) {
  if (!listyPdf) throw new Error('Не передана функция listyPdf');
  const pages = rabotaVListy(rabota, otvety);
  const bytes = await listyPdf(pages, shrift, rabota.nazv);
  const name = `konr1-${rabota.predmet}-${rabota.chetvert}-v${rabota.variant}${otvety ? '-otvety' : ''}.pdf`;
  if (typeof savePdf === 'function') {
    await savePdf(bytes, name);
  }
  return { bytes, name, pagesCount: pages.length };
}

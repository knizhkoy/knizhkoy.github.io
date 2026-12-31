// Движок страницы «Тонкая линза»: точные расчёты по формуле 1/F = 1/d + 1/f,
// оптическая сила D, линейное увеличение Г, словесное описание и чертёж SVG в масштабе.
import { abs, chislo, chislom, delit, drob, esc, minus, okrugl, plus, ravno, sravnit, tochno, umn } from './schet.js';

export const EDINICY = [
  ['cm', 'см', 100n],
  ['m', 'м', 1n],
  ['mm', 'мм', 1000n],
];

const ED_MAP = Object.fromEntries(EDINICY.map(([k, n, v]) => [k, { n, v }]));

export const fmt = (x, k = 2) => {
  const s = ravno(x, k);
  return s.replace(/^= /, '= ').replace(/^≈ /, '≈ ');
};

export const fmtVal = (x, k = 2) => ravno(x, k).replace(/^[=≈]\s*/, '');
export const isExact = (x, k = 2) => ravno(x, k).startsWith('= ');

/** Запись числа с запятой, без лишних нулей. */
export const numStr = (n, k = 2) => okrugl(n, k);

/** Число в подстановке: отрицательное – в скобках. */
const sk = (x) => (sravnit(x, drob(0n)) < 0 ? `(${tochno(x)})` : tochno(x));

/** Переводит величину в метры (точная дробь). */
export const vMetry = (x, ed = 'cm') => delit(x, drob(ED_MAP[ed]?.v ?? 100n));

/** Разбор строки в точную дробь с учётом единиц (только числовая часть). */
export function parseLinzaVal(s) {
  const clean = String(s ?? '').trim().replace(/\s*(?:дптр|мм|см|м)\.?$/i, '');
  if (!clean) return null;
  return chislo(clean);
}

/** Определение случая для собирающей и рассеивающей линзы. */
export function opisanieIzobrazheniya(F, d, f) {
  const Fnum = chislom(F);
  const dnum = chislom(d);
  if (Fnum > 0) {
    if (f === null || Math.abs(dnum - Fnum) < 1e-12) {
      return {
        sluchay: 'd = F',
        tip: 'изображения нет',
        orientaciya: 'лучи идут параллельно',
        razmer: 'уходит в бесконечность',
        kratko: 'изображения нет (лучи идут параллельно)',
        deystv: null,
        pryamoe: null,
        uvel: null,
      };
    }
    const fnum = chislom(f);
    const ratio = Math.abs(fnum / dnum);
    if (sravnit(d, umn(F, drob(2n))) > 0) {
      return {
        sluchay: 'd > 2F',
        tip: 'действительное',
        orientaciya: 'перевёрнутое',
        razmer: 'уменьшенное',
        kratko: 'действительное, перевёрнутое, уменьшенное',
        deystv: true,
        pryamoe: false,
        uvel: -1,
        ratio,
      };
    }
    if (sravnit(d, umn(F, drob(2n))) === 0) {
      return {
        sluchay: 'd = 2F',
        tip: 'действительное',
        orientaciya: 'перевёрнутое',
        razmer: 'в натуральную величину',
        kratko: 'действительное, перевёрнутое, в натуральную величину',
        deystv: true,
        pryamoe: false,
        uvel: 0,
        ratio,
      };
    }
    if (sravnit(d, F) > 0) {
      return {
        sluchay: 'F < d < 2F',
        tip: 'действительное',
        orientaciya: 'перевёрнутое',
        razmer: 'увеличенное',
        kratko: 'действительное, перевёрнутое, увеличенное',
        deystv: true,
        pryamoe: false,
        uvel: 1,
        ratio,
      };
    }
    return {
      sluchay: 'd < F',
      tip: 'мнимое',
      orientaciya: 'прямое',
      razmer: 'увеличенное',
      kratko: 'мнимое, прямое, увеличенное',
      deystv: false,
      pryamoe: true,
      uvel: 1,
      ratio,
    };
  }
  // Рассеивающая линза (F < 0)
  return {
    sluchay: 'рассеивающая',
    tip: 'мнимое',
    orientaciya: 'прямое',
    razmer: 'уменьшенное',
    kratko: 'мнимое, прямое, уменьшенное',
    deystv: false,
    pryamoe: true,
    uvel: -1,
    ratio: f ? Math.abs(chislom(f) / dnum) : 0,
  };
}

/**
 * Основной расчёт по двум известным величинам.
 * chto: 'f' (даны F, d), 'd' (даны F, f), 'F' (даны d, f).
 * ed: 'cm' | 'm' | 'mm'.
 * hOpt: высота предмета (опционально, дробь).
 */
export function reshitLinzu(chto, a, b, ed = 'cm', hOpt = null) {
  const edN = ED_MAP[ed]?.n ?? 'см';
  if (!a || !b) return { oshibka: 'Впишите оба числа. Дробную часть пишите через запятую или косую черту.' };
  const one = drob(1n);
  const zero = drob(0n);

  let F; let d; let f = null;
  const shagi = [];

  if (chto === 'f') {
    F = a; d = b;
    if (sravnit(F, zero) === 0) return { oshibka: 'Фокусное расстояние F не может быть нулём.' };
    if (sravnit(d, zero) <= 0) return { oshibka: 'Расстояние d от предмета до линзы должно быть больше нуля.' };
    const invF = delit(one, F);
    const invD = delit(one, d);
    const invf = minus(invF, invD);
    shagi.push(`Формула тонкой линзы: 1/F = 1/d + 1/f → 1/f = 1/F − 1/d.`);
    shagi.push(`Подставляем: 1/f = 1/${sk(F)} − 1/${sk(d)} = ${tochno(invf)}.`);
    if (sravnit(invf, zero) === 0) {
      f = null;
      shagi.push(`Получили 1/f = 0, значит изображение не образуется: лучи выходят из линзы параллельным пучком.`);
    } else {
      f = delit(one, invf);
      shagi.push(`Находим f: f ${ravno(f)} ${edN}.`);
    }
  } else if (chto === 'd') {
    F = a; f = b;
    if (sravnit(F, zero) === 0) return { oshibka: 'Фокусное расстояние F не может быть нулём.' };
    if (sravnit(f, zero) === 0) return { oshibka: 'Расстояние f не может быть нулём.' };
    const invF = delit(one, F);
    const invf = delit(one, f);
    const invd = minus(invF, invf);
    shagi.push(`Формула тонкой линзы: 1/d = 1/F − 1/f.`);
    shagi.push(`Подставляем: 1/d = 1/${sk(F)} − 1/${sk(f)} = ${tochno(invd)}.`);
    if (sravnit(invd, zero) <= 0) {
      return { oshibka: 'При таких F и f действительный предмет не даёт это изображение (1/d ≤ 0). Проверьте знаки: для мнимого изображения f < 0, для рассеивающей линзы F < 0.' };
    }
    d = delit(one, invd);
    shagi.push(`Находим d: d ${ravno(d)} ${edN}.`);
  } else if (chto === 'F') {
    d = a; f = b;
    if (sravnit(d, zero) <= 0) return { oshibka: 'Расстояние d от предмета до линзы должно быть больше нуля.' };
    if (sravnit(f, zero) === 0) return { oshibka: 'Расстояние f не может быть нулём.' };
    const invD = delit(one, d);
    const invf = delit(one, f);
    const invF = plus(invD, invf);
    shagi.push(`Формула тонкой линзы: 1/F = 1/d + 1/f.`);
    shagi.push(`Подставляем: 1/F = 1/${sk(d)} + 1/${sk(f)} = ${tochno(invF)}.`);
    if (sravnit(invF, zero) === 0) {
      return { oshibka: '1/F = 0 – это плоская пластина, а не линза (d и f равны по модулю и противоположны по знаку).' };
    }
    F = delit(one, invF);
    shagi.push(`Находим F: F ${ravno(F)} ${edN}.`);
  } else {
    return { oshibka: 'Выберите, какую величину нужно найти.' };
  }

  const F_m = vMetry(F, ed);
  const D = delit(one, F_m);
  const vidLinzy = sravnit(F, zero) > 0 ? 'собирающая' : 'рассеивающая';
  const G = f ? delit([abs(f[0]), abs(f[1])], d) : null;
  const H = f && hOpt && sravnit(hOpt, zero) > 0 ? umn(G, hOpt) : null;
  const opis = opisanieIzobrazheniya(F, d, f);

  shagi.push(`Оптическая сила: F ${ravno(F_m, 4)} м, D = 1/F ${ravno(D)} дптр (${vidLinzy} линза).`);
  if (G) {
    shagi.push(`Увеличение: Г = |f| : d = |${fmtVal(f)}| : ${fmtVal(d)} ${ravno(G)}.`);
    if (H) shagi.push(`Высота изображения: H = Г · h ${ravno(H)} ${edN}.`);
  }
  shagi.push(`Изображение: ${opis.kratko}.`);

  const otvetD = chislom(D);
  const otvetG = G ? chislom(G) : null;
  const glavnyy = chto === 'f' ? f : chto === 'd' ? d : F;

  return {
    chto, ed, edN,
    F, d, f, D, G, H, h: hOpt,
    vidLinzy,
    opis,
    shagi,
    glavnyy,
    otvetD, otvetG,
  };
}

/** Расчёт оптической силы D и фокусного расстояния F в метрах. */
export function silaLinzy(F, ed = 'cm') {
  if (!F || sravnit(F, drob(0n)) === 0) return null;
  const Fm = vMetry(F, ed);
  return delit(drob(1n), Fm);
}

/** Генератор SVG-чертежа тонкой линзы в строгом масштабе. */
export function svgLinza({ F, d, f, h = 1, shiroko = false, bezPodpisey = false, bezLuchey = false, setka = false }) {
  const W = shiroko ? 460 : 400;
  const H = shiroko ? 270 : 240;
  const padX = 24;
  const padY = 30;
  const Fnum = Number(F);
  const dnum = Number(d);
  const fnum = f === null || f === undefined ? null : Number(f);
  const Fabs = Math.abs(Fnum);
  const isConv = Fnum > 0;
  const maxShowF = fnum !== null && Math.abs(fnum) <= Math.max(Fabs * 5, dnum * 4) ? fnum : null;
  const virtFar = fnum !== null && maxShowF === null;

  // Определяем реальные границы по оси X в единицах линзы
  const xs = [-2 * Fabs, 2 * Fabs, -dnum];
  if (maxShowF !== null) xs.push(maxShowF);
  if (fnum === null) xs.push(Fabs * 2.5);
  const minX = Math.min(...xs) - Fabs * 0.45;
  const maxX = Math.max(...xs) + Fabs * 0.45;
  const spanX = Math.max(1e-6, maxX - minX);

  // Высота предмета и изображения в координатах
  const hObj = Number(h) > 0 ? Number(h) : Fabs * 0.55;
  const hImgReal = maxShowF !== null ? -hObj * (maxShowF / dnum) : 0;
  const maxY = Math.max(Math.abs(hObj), Math.abs(hImgReal), Fabs * 0.85) * 1.25;

  const kx = (W - 2 * padX) / spanX;
  const ky = (H / 2 - padY) / maxY;
  // Сохраняем одинаковый масштаб по X и Y, если это не делает чертёж слишком плоским
  const scaleX = kx;
  const scaleY = Math.min(ky, kx * 1.35);

  const ox = padX + (-minX) * scaleX;
  const oy = H / 2;
  const px = (x) => (ox + x * scaleX);
  const py = (y) => (oy - y * scaleY);
  const r2 = (n) => Math.round(n * 10) / 10;

  const L_TOP = 18;
  const L_BOT = H - 18;
  const objX = px(-dnum);
  const objY = py(hObj);
  const imgX = maxShowF !== null ? px(maxShowF) : null;
  const imgY = maxShowF !== null ? py(hImgReal) : null;

  const parts = [];
  // Фон и при необходимости сетка
  parts.push(`<rect width="${W}" height="${H}" rx="4" fill="#fff"/>`);
  if (setka) {
    const step = Fabs / 2;
    for (let gx = Math.floor(minX / step) * step; gx <= maxX; gx += step) {
      const xx = r2(px(gx));
      if (xx > 10 && xx < W - 10) parts.push(`<line x1="${xx}" y1="10" x2="${xx}" y2="${H - 10}" stroke="#d6e4f2" stroke-width="1"/>`);
    }
    for (let gy = -Math.ceil(maxY / step) * step; gy <= maxY; gy += step) {
      const yy = r2(py(gy));
      if (yy > 10 && yy < H - 10) parts.push(`<line x1="10" y1="${yy}" x2="${W - 10}" y2="${yy}" stroke="#d6e4f2" stroke-width="1"/>`);
    }
  }

  // Главная оптическая ось
  parts.push(`<line x1="12" y1="${r2(oy)}" x2="${W - 12}" y2="${r2(oy)}" stroke="#555" stroke-width="1.3" stroke-dasharray="6 4"/>`);

  // Линза
  parts.push(`<line x1="${r2(ox)}" y1="${L_TOP}" x2="${r2(ox)}" y2="${L_BOT}" stroke="#121212" stroke-width="2.4"/>`);
  const aw = 6; const ah = 9;
  if (isConv) {
    parts.push(`<path d="M${r2(ox - aw)} ${L_TOP + ah} L${r2(ox)} ${L_TOP} L${r2(ox + aw)} ${L_TOP + ah}" fill="none" stroke="#121212" stroke-width="2.2" stroke-linejoin="round"/>`);
    parts.push(`<path d="M${r2(ox - aw)} ${L_BOT - ah} L${r2(ox)} ${L_BOT} L${r2(ox + aw)} ${L_BOT - ah}" fill="none" stroke="#121212" stroke-width="2.2" stroke-linejoin="round"/>`);
  } else {
    parts.push(`<path d="M${r2(ox - aw)} ${L_TOP} L${r2(ox)} ${L_TOP + ah} L${r2(ox + aw)} ${L_TOP}" fill="none" stroke="#121212" stroke-width="2.2" stroke-linejoin="round"/>`);
    parts.push(`<path d="M${r2(ox - aw)} ${L_BOT} L${r2(ox)} ${L_BOT - ah} L${r2(ox + aw)} ${L_BOT}" fill="none" stroke="#121212" stroke-width="2.2" stroke-linejoin="round"/>`);
  }

  // Точки фокусов F и 2F
  const ticks = [
    [-2 * Fabs, '2F'], [-Fabs, 'F'], [Fabs, 'F'], [2 * Fabs, '2F'],
  ];
  for (const [tx, lbl] of ticks) {
    const xx = px(tx);
    if (xx < 18 || xx > W - 18) continue;
    parts.push(`<circle cx="${r2(xx)}" cy="${r2(oy)}" r="2.8" fill="#121212"/>`);
    if (!bezPodpisey) {
      // Подпись фокуса немного ниже оси, но если близко к объекту — проверяем
      const yLbl = oy + (maxShowF > 0 && Math.abs(px(maxShowF) - xx) < 16 ? -8 : 20);
      parts.push(`<text x="${r2(xx)}" y="${r2(yLbl)}" font-size="16" font-weight="700" text-anchor="middle" fill="#121212">${lbl}</text>`);
    }
  }
  if (!bezPodpisey) {
    parts.push(`<text x="${r2(ox + 8)}" y="${r2(oy + 20)}" font-size="16" font-weight="700" text-anchor="start" fill="#121212">O</text>`);
  }

  // Лучи
  if (!bezLuchey) {
    const c1 = '#2a5db0'; // синий: параллельно оси → через фокус
    const c2 = '#1d7a37'; // зелёный: через центр O
    const c3 = '#c47b00'; // оранжевый: через ближний фокус → параллельно оси

    // Луч 1: от верхушки предмета параллельно оси до линзы
    parts.push(`<line x1="${r2(objX)}" y1="${r2(objY)}" x2="${r2(ox)}" y2="${r2(objY)}" stroke="${c1}" stroke-width="1.6"/>`);
    // Продолжение луча 1 после линзы
    const edgeRightX = W - 12;
    const edgeRightCoordX = (edgeRightX - ox) / scaleX;
    if (isConv) {
      // через правый фокус (Fabs, 0)
      const slope1 = -hObj / Fabs;
      const yEnd = hObj + slope1 * edgeRightCoordX;
      parts.push(`<line x1="${r2(ox)}" y1="${r2(objY)}" x2="${r2(edgeRightX)}" y2="${r2(py(yEnd))}" stroke="${c1}" stroke-width="1.6"/>`);
      if (maxShowF !== null && maxShowF < 0) {
        parts.push(`<line x1="${r2(ox)}" y1="${r2(objY)}" x2="${r2(imgX)}" y2="${r2(imgY)}" stroke="${c1}" stroke-width="1.4" stroke-dasharray="4 3"/>`);
      }
    } else {
      // рассеивающая: идёт от левого фокуса (-Fabs, 0)
      const slope1 = hObj / Fabs;
      const yEnd = hObj + slope1 * edgeRightCoordX;
      parts.push(`<line x1="${r2(ox)}" y1="${r2(objY)}" x2="${r2(edgeRightX)}" y2="${r2(py(yEnd))}" stroke="${c1}" stroke-width="1.6"/>`);
      parts.push(`<line x1="${r2(ox)}" y1="${r2(objY)}" x2="${r2(px(-Fabs))}" y2="${r2(oy)}" stroke="${c1}" stroke-width="1.3" stroke-dasharray="4 3"/>`);
    }

    // Луч 2: через оптический центр O без преломления
    const slope2 = -hObj / dnum;
    const y2End = slope2 * edgeRightCoordX;
    parts.push(`<line x1="${r2(objX)}" y1="${r2(objY)}" x2="${r2(edgeRightX)}" y2="${r2(py(y2End))}" stroke="${c2}" stroke-width="1.6"/>`);
    if (maxShowF !== null && maxShowF < 0) {
      parts.push(`<line x1="${r2(objX)}" y1="${r2(objY)}" x2="${r2(imgX)}" y2="${r2(imgY)}" stroke="${c2}" stroke-width="1.4" stroke-dasharray="4 3"/>`);
    }

    // Луч 3: через фокус -> параллельно оси
    if (isConv && Math.abs(dnum - Fabs) > 1e-6) {
      const yHit = (hObj * Fabs) / (Fabs - dnum);
      const yHitPx = py(yHit);
      if (yHitPx > 4 && yHitPx < H - 4) {
        parts.push(`<line x1="${r2(objX)}" y1="${r2(objY)}" x2="${r2(ox)}" y2="${r2(yHitPx)}" stroke="${c3}" stroke-width="1.5"/>`);
        parts.push(`<line x1="${r2(ox)}" y1="${r2(yHitPx)}" x2="${r2(edgeRightX)}" y2="${r2(yHitPx)}" stroke="${c3}" stroke-width="1.5"/>`);
        if (maxShowF !== null && maxShowF < 0) {
          parts.push(`<line x1="${r2(ox)}" y1="${r2(yHitPx)}" x2="${r2(imgX)}" y2="${r2(imgY)}" stroke="${c3}" stroke-width="1.3" stroke-dasharray="4 3"/>`);
        }
      }
    } else if (!isConv) {
      // рассеивающая: идёт в правый фокус (Fabs, 0) -> выходит параллельно
      const yHit = hObj * (Fabs / (dnum + Fabs));
      parts.push(`<line x1="${r2(objX)}" y1="${r2(objY)}" x2="${r2(ox)}" y2="${r2(py(yHit))}" stroke="${c3}" stroke-width="1.5"/>`);
      parts.push(`<line x1="${r2(ox)}" y1="${r2(py(yHit))}" x2="${r2(edgeRightX)}" y2="${r2(py(yHit))}" stroke="${c3}" stroke-width="1.5"/>`);
      parts.push(`<line x1="${r2(ox)}" y1="${r2(py(yHit))}" x2="${r2(px(Fabs))}" y2="${r2(oy)}" stroke="${c3}" stroke-width="1.2" stroke-dasharray="4 3"/>`);
      if (maxShowF !== null && maxShowF < 0) {
        parts.push(`<line x1="${r2(ox)}" y1="${r2(py(yHit))}" x2="${r2(imgX)}" y2="${r2(imgY)}" stroke="${c3}" stroke-width="1.2" stroke-dasharray="4 3"/>`);
      }
    }
  }

  // Предмет AB (стоит на главной оптической оси)
  const drawArrow = (x, y1, y2, color, dash = false) => {
    const dir = y2 < y1 ? -1 : 1;
    const head = Math.min(8, Math.abs(y2 - y1) * 0.45);
    return `<line x1="${r2(x)}" y1="${r2(y1)}" x2="${r2(x)}" y2="${r2(y2)}" stroke="${color}" stroke-width="2.6"${dash ? ' stroke-dasharray="5 3"' : ''}/>` +
      `<path d="M${r2(x - 4.5)} ${r2(y2 - dir * head)} L${r2(x)} ${r2(y2)} L${r2(x + 4.5)} ${r2(y2 - dir * head)}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round"/>`;
  };
  parts.push(drawArrow(objX, oy, objY, '#121212', false));
  if (!bezPodpisey) {
    parts.push(`<text x="${r2(objX)}" y="${r2(objY - 8)}" font-size="16" font-weight="700" text-anchor="middle" fill="#121212">B</text>`);
    parts.push(`<text x="${r2(objX - 10)}" y="${r2(oy - 5)}" font-size="15" font-weight="700" text-anchor="end" fill="#121212">A</text>`);
  }

  // Изображение A'B'
  if (!bezLuchey && maxShowF !== null) {
    const isVirt = maxShowF < 0;
    parts.push(drawArrow(imgX, oy, imgY, '#b30062', isVirt));
    if (!bezPodpisey) {
      const lblY = hImgReal >= 0 ? imgY - 8 : imgY + 18;
      parts.push(`<text x="${r2(imgX)}" y="${r2(lblY)}" font-size="16" font-weight="700" text-anchor="middle" fill="#b30062">B′</text>`);
    }
  } else if (!bezLuchey && fnum === null && !bezPodpisey) {
    parts.push(`<text x="${r2(W - 18)}" y="${r2(oy - 10)}" font-size="15" font-weight="700" text-anchor="end" fill="#b30062">лучи параллельны</text>`);
  } else if (!bezLuchey && virtFar && !bezPodpisey) {
    parts.push(`<text x="${r2(W - 18)}" y="${r2(oy - 10)}" font-size="15" font-weight="700" text-anchor="end" fill="#b30062">изображение далеко за краем</text>`);
  }

  return `<svg class="ln-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(`Схема хода лучей: ${isConv ? 'собирающая' : 'рассеивающая'} линза`)}">${parts.join('')}</svg>`;
}

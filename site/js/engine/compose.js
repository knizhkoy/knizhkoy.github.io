// Книжкой — сборка PDF для печати по плану раскладки (библиотека pdf-lib).
// Работает и в браузере, и в Node. Страницы исходника переносятся как есть:
// текст остаётся текстом, картинки — в исходном качестве (ничего не растрируется).

import {
  PDFDocument,
  PDFName,
  PDFDict,
  PDFArray,
  PDFNumber,
  PDFRef,
  PDFStream,
  degrees,
  rgb,
  pushGraphicsState,
  popGraphicsState,
  concatTransformationMatrix,
  drawObject,
  rectangle,
  clip,
  endPath,
} from 'pdf-lib';
import { sidesOf, POSTER, posterPlans } from './layouts.js';

/** Пунктов (pt) в миллиметре. */
export const MM = 72 / 25.4;

/** Листы бумаги, альбомно, мм. */
export const PAPER_MM = Object.freeze({ A4: [297, 210], A3: [420, 297] });

/** Размер листа в пунктах (альбомно). */
export function paperPt(paper = 'A4') {
  const mm = PAPER_MM[paper];
  if (!mm) throw new Error(`Неизвестный формат листа: ${paper}. Есть: ${Object.keys(PAPER_MM).join(', ')}.`);
  return [mm[0] * MM, mm[1] * MM];
}

/**
 * Сохранить файл без мусора. pdf-lib, вставляя страницу в лист, оставляет в файле и её исходную копию:
 * на неё никто не ссылается, а вес удваивается. Обходим всё, до чего можно дойти от корня, остальное выбрасываем.
 */
async function saveClean(doc) {
  await doc.flush();
  const { context } = doc;
  const seen = new Set();
  const queue = Object.values(context.trailerInfo);
  while (queue.length) {
    const o = queue.pop();
    if (o instanceof PDFRef) {
      if (seen.has(o)) continue;
      seen.add(o);
      queue.push(context.lookup(o));
    } else if (o instanceof PDFStream) queue.push(o.dict);
    else if (o instanceof PDFDict) for (const v of o.values()) queue.push(v);
    else if (o instanceof PDFArray) for (const v of o.asArray()) queue.push(v);
  }
  for (const [ref] of context.enumerateIndirectObjects()) if (!seen.has(ref)) context.delete(ref);
  return doc.save();
}

/** Открыть PDF исходника с понятной ошибкой. */
export async function loadSource(bytes) {
  let doc;
  try {
    doc = await PDFDocument.load(bytes, { updateMetadata: false });
    doc.getPages(); // у повреждённого файла ломается именно здесь
  } catch (e) {
    if (/encrypt/i.test(String(e && e.message))) {
      throw new Error(
        'Этот PDF защищён от изменений (так часто бывает с методичками из интернета). Как обойти за минуту: откройте файл ' +
          'в браузере или программе для PDF → «Печать» → принтер «Сохранить как PDF» → сохраните и загрузите сюда новый файл.',
      );
    }
    throw new Error(
      'Не получилось открыть PDF: файл повреждён, недокачан или это не PDF. ' +
        'Откройте его на компьютере и сохраните заново («Печать → Сохранить как PDF»), потом загрузите снова.',
    );
  }
  if (!doc.getPageCount()) throw new Error('В файле PDF нет ни одной страницы.');
  // Недокачанный файл: в оглавлении PDF заявлено больше страниц, чем нашлось, и у файла нет конца (%%EOF).
  // Иначе человек молча получил бы книжку без последних страниц.
  const declared = doc.catalog.lookup(PDFName.of('Pages'))?.lookup(PDFName.of('Count'));
  const total = doc.getPageCount();
  if (declared instanceof PDFNumber && declared.asNumber() > total && !hasEof(bytes)) {
    throw new Error(
      `Файл, похоже, скачан не до конца: в нём должно быть ${declared.asNumber()} стр., а открылось только ${total}. ` +
        'Скачайте его заново и загрузите снова.',
    );
  }
  // Пустые страницы некоторые программы сохраняют совсем без содержимого (/Contents нет),
  // а pdf-lib такие страницы встраивать отказывается — даём им пустое содержимое.
  for (const page of doc.getPages()) {
    if (!page.node.Contents()) {
      page.node.set(PDFName.of('Contents'), doc.context.register(doc.context.stream('')));
    }
  }
  flattenAnnotations(doc);
  return doc;
}

/** Есть ли в последних 2 КБ файла метка конца PDF (%%EOF): у недокачанного файла её нет. */
function hasEof(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const tail = u8.subarray(Math.max(0, u8.length - 2048));
  return String.fromCharCode.apply(null, tail).includes('%%EOF');
}

/** Массив чисел PDF (например, /Rect) — или null, если там не числа. */
function numbersOf(ctx, obj) {
  const arr = ctx.lookup(obj);
  if (!(arr instanceof PDFArray)) return null;
  const v = arr.asArray().map((x) => {
    const n = ctx.lookup(x);
    return n instanceof PDFNumber ? n.asNumber() : NaN;
  });
  return v.every(Number.isFinite) ? v : null;
}

/**
 * Пометки поверх страницы — заполненные поля формы, текст и подпись из «Заполнить и подписать»,
 * выделения, штампы — хранятся отдельно от содержимого страницы, а при раскладке переносится
 * только содержимое. Поэтому то, что видно при печати, впечатываем в страницу заранее
 * (как при печати: только пометки с флагом «печатать» и не скрытые; ссылки не нужны).
 */
function flattenAnnotations(doc) {
  const ctx = doc.context;
  const N = PDFName.of;
  for (const page of doc.getPages()) {
    const annots = ctx.lookup(page.node.get(N('Annots')));
    if (!(annots instanceof PDFArray)) continue;
    for (const ref of annots.asArray()) {
      try {
        const a = ctx.lookup(ref);
        if (!(a instanceof PDFDict)) continue;
        const subtype = a.lookup(N('Subtype'));
        if (subtype === N('Link') || subtype === N('Popup')) continue;
        const f = a.lookup(N('F'));
        const flags = f instanceof PDFNumber ? f.asNumber() : 0;
        if (!(flags & 4) || flags & 2) continue; // 4 — «печатать», 2 — «скрыта»
        const ap = a.lookup(N('AP'));
        if (!(ap instanceof PDFDict)) continue;
        let apRef = ap.get(N('N'));
        let stream = ctx.lookup(apRef);
        if (stream instanceof PDFDict) {
          // флажок или переключатель: внешний вид по текущему состоянию /AS
          const state = a.lookup(N('AS'));
          apRef = state ? stream.get(state) : undefined;
          stream = apRef && ctx.lookup(apRef);
        }
        if (!(stream instanceof PDFStream)) continue;
        const rect = numbersOf(ctx, a.get(N('Rect')));
        const bbox = numbersOf(ctx, stream.dict.get(N('BBox')));
        if (!rect || !bbox) continue;
        const m = numbersOf(ctx, stream.dict.get(N('Matrix'))) || [1, 0, 0, 1, 0, 0];
        // Углы BBox после Matrix дают прямоугольник, который вписываем в /Rect пометки.
        const pts = [
          [bbox[0], bbox[1]],
          [bbox[2], bbox[1]],
          [bbox[0], bbox[3]],
          [bbox[2], bbox[3]],
        ].map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]);
        const xs = pts.map((p) => p[0]);
        const ys = pts.map((p) => p[1]);
        const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
        if (maxX - minX < 1e-6 || maxY - minY < 1e-6) continue;
        const [x1, y1, x2, y2] = [
          Math.min(rect[0], rect[2]),
          Math.min(rect[1], rect[3]),
          Math.max(rect[0], rect[2]),
          Math.max(rect[1], rect[3]),
        ];
        const sx = (x2 - x1) / (maxX - minX);
        const sy = (y2 - y1) / (maxY - minY);
        if (!stream.dict.has(N('Subtype'))) {
          stream.dict.set(N('Type'), N('XObject'));
          stream.dict.set(N('Subtype'), N('Form'));
        }
        const xObject = apRef instanceof PDFRef ? apRef : ctx.register(stream);
        const name = page.node.newXObject('Annot', xObject);
        page.pushOperators(
          pushGraphicsState(),
          concatTransformationMatrix(sx, 0, 0, sy, x1 - minX * sx, y1 - minY * sy),
          drawObject(name),
          popGraphicsState(),
        );
      } catch {
        /* необычная пометка — пропускаем, остальное важнее */
      }
    }
  }
}

/**
 * Видимый размер страницы исходника: по обрезному формату (TrimBox, если его нет — CropBox/MediaBox)
 * и с учётом поворота страницы (/Rotate).
 */
function pageGeometry(page) {
  const b = page.getTrimBox();
  const rot = (((page.getRotation().angle || 0) % 360) + 360) % 360;
  const swap = rot === 90 || rot === 270;
  // /UserUnit (PDF 1.6, бывает в чертежах): единица страницы крупнее пункта, например 2 — вдвое.
  const uu = page.node.lookup(PDFName.of('UserUnit'));
  const unit = uu instanceof PDFNumber && uu.asNumber() > 0 ? uu.asNumber() : 1;
  const W = b.width * unit; // настоящий размер в пунктах
  const H = b.height * unit;
  return {
    bbox: { left: b.x, bottom: b.y, right: b.x + b.width, top: b.y + b.height }, // в единицах страницы
    srcW: W,
    srcH: H,
    unit,
    rot,
    w: swap ? H : W, // видимая ширина
    h: swap ? W : H, // видимая высота
  };
}

/** Видимый размер страницы в мм (обрезной формат, поворот, /UserUnit) — для предупреждений на сайте. */
export function pageSizeMm(page) {
  const g = pageGeometry(page);
  return [Math.round(g.w / MM), Math.round(g.h / MM)];
}

/** Номера страниц для сообщения: «7, 8, 12 и ещё 3». */
export function pagesList(nums, max = 8) {
  return nums.length > max ? `${nums.slice(0, max).join(', ')} и ещё ${nums.length - max}` : nums.join(', ');
}

/**
 * Как уложить страницы разного размера и положения на половинки листа (без PDF —
 * её зовёт и сборка, и страница сайта для предупреждений до сборки).
 * sizes — видимые [ширина, высота] страниц; halfW, H — половина листа; всё в одних единицах.
 *
 * Как делает принтер: страницы «не того» положения — альбомные среди книжных (или книжные
 * среди альбомных) — поворачиваются набок, верхом влево, чтобы из-за пары широких таблиц
 * не уменьшать всю книгу. Основной размер — самый частый (если он хотя бы у половины страниц),
 * иначе — самый большой. Все страницы печатаются в масштабе основного, а те, что крупнее
 * и не помещаются, — уменьшаются каждая отдельно.
 */
export function spreadLayout(sizes, halfW, H, fit = 'shrink') {
  const same = (a, b) => Math.abs(a - b) <= Math.max(a, b) * 0.01; // 1% — округления
  const portrait = sizes.filter(([w, h]) => h >= w).length;
  const landscapeBook = portrait * 2 < sizes.length;
  const turns = sizes.map(([w, h]) => (same(w, h) || w > h === landscapeBook ? 0 : 270));
  const eff = sizes.map(([w, h], i) => (turns[i] ? [h, w] : [w, h]));
  const groups = [];
  for (const s of eff) {
    const g = groups.find((x) => same(x.s[0], s[0]) && same(x.s[1], s[1]));
    if (g) g.n++;
    else groups.push({ s, n: 1 });
  }
  groups.sort((a, b) => b.n - a.n);
  const base =
    groups[0].n * 2 >= sizes.length ? groups[0].s : [Math.max(...eff.map((s) => s[0])), Math.max(...eff.map((s) => s[1]))];
  const round = (k) => (k > 0.998 && k < 1.002 ? 1 : k); // доли миллиметра — печатаем 1:1
  let scale = Math.min(halfW / base[0], H / base[1]);
  if (fit === 'shrink') scale = Math.min(1, scale);
  scale = round(scale);
  const pageScale = eff.map(([w, h]) => round(Math.min(scale, halfW / w, H / h)));
  return {
    turns,
    eff,
    base,
    scale,
    pageScale,
    landscapeBook,
    rotated: turns.flatMap((t, i) => (t ? [i + 1] : [])),
    shrunk: pageScale.flatMap((k, i) => (k < scale - 0.001 ? [i + 1] : [])),
    smaller: eff.some(([w, h]) => w < base[0] * 0.99 || h < base[1] * 0.99),
  };
}

/** Предупреждения о повёрнутых, уменьшенных отдельно и разных по размеру страницах. */
export function layoutNotes(lay) {
  const notes = [];
  if (lay.rotated.length) {
    notes.push(
      `${lay.landscapeBook ? 'Книжные' : 'Альбомные'} страницы (${pagesList(lay.rotated)}) повёрнуты набок, ` +
        'чтобы из-за них не уменьшать всю книгу: верх страницы — слева.',
    );
  }
  if (lay.shrunk.length) notes.push(`Страницы ${pagesList(lay.shrunk)} больше остальных — уменьшены отдельно, чтобы поместиться на лист.`);
  if (lay.smaller) notes.push('Часть страниц меньше остальных — они напечатаются в своём размере, проверьте превью.');
  return notes;
}

/**
 * Нарисовать встроенную страницу так, чтобы её видимая часть заняла прямоугольник
 * с левым нижним углом (x, y); turn — поворот по часовой стрелке (0/90/180/270)
 * с учётом поворота самой страницы.
 */
function drawTurned(out, emb, g, x, y, scale, turn) {
  const t = ((turn % 360) + 360) % 360;
  const w = g.srcW * scale;
  const h = g.srcH * scale;
  let ox = x;
  let oy = y;
  let ccw = 0;
  if (t === 90) { oy = y + w; ccw = -90; }
  else if (t === 180) { ox = x + w; oy = y + h; ccw = 180; }
  else if (t === 270) { ox = x + h; ccw = 90; }
  const k = scale * g.unit; // встроенная страница — в своих единицах (/UserUnit), лист — в пунктах
  out.drawPage(emb, { x: ox, y: oy, xScale: k, yScale: k, rotate: degrees(ccw) });
}

/**
 * Собрать файл для печати книги из тетрадей или брошюры:
 * каждая сторона листа — две страницы книги рядом, прижатые к линии сгиба посередине,
 * по вертикали — по центру.
 *
 * options:
 *   paper — 'A4' | 'A3' (лист печати, альбомно);
 *   flip  — 'short' (переворот по короткой стороне, обороты как есть) |
 *           'long'  (переворот по длинной стороне — обороты поворачиваются на 180°);
 *   fit   — 'shrink' (в натуральную величину, уменьшать только если не влезает) |
 *           'fit'    (растянуть/сжать до половины листа);
 *   faces — 'all' | 'front' | 'back' (только лица или только обороты — для принтера без двусторонней печати);
 *   reverseBacks — обороты в обратном порядке (для ручной двусторонней печати на некоторых принтерах).
 *
 * Возвращает { bytes, info }.
 */
export async function composeSpreads(srcBytes, plan, options = {}) {
  const { paper = 'A4', flip = 'short', fit = 'shrink', faces = 'all', reverseBacks = false } = options;
  if (plan.kind !== 'signatures' && plan.kind !== 'booklet') throw new Error('Нужен план книги или брошюры.');
  const src = await loadSource(srcBytes);
  const srcPages = src.getPages();
  if (srcPages.length !== plan.pageCount) {
    throw new Error(`В файле ${srcPages.length} стр., а план рассчитан на ${plan.pageCount}.`);
  }
  const [W, H] = paperPt(paper);
  const halfW = W / 2;
  const geo = srcPages.map(pageGeometry);
  const lay = spreadLayout(
    geo.map((g) => [g.w, g.h]),
    halfW,
    H,
    fit,
  );
  const [baseW, baseH] = lay.base;
  const { scale } = lay;

  const warnings = [];
  if (scale < 0.999) {
    warnings.push(
      `Страницы книги (${Math.round(baseW / MM)}×${Math.round(baseH / MM)} мм) больше половины листа ${paper} — уменьшены до ${Math.round(scale * 100)}%. ` +
        `Без уменьшения — печать на листе ${paper === 'A4' ? 'A3' : 'большего формата'}.`,
    );
  }
  warnings.push(...layoutNotes(lay));

  const out = await PDFDocument.create();
  out.setTitle('Книжкой — файл для печати');
  out.setCreator('Книжкой');
  out.setProducer('Книжкой (pdf-lib)');
  let sides = sidesOf(plan);
  if (faces === 'front') sides = sides.filter((s) => s.face === 'front');
  if (faces === 'back') {
    sides = sides.filter((s) => s.face === 'back');
    if (reverseBacks) sides.reverse();
  }

  // Встраиваем все нужные страницы одним вызовом: тогда общие шрифты и картинки
  // исходника попадают в файл один раз, а не для каждой страницы заново.
  const used = [...new Set(sides.flatMap((s) => s.pages).filter((p) => p !== null))].sort((a, b) => a - b);
  const embeddedList = await out.embedPages(
    used.map((p) => srcPages[p - 1]),
    used.map((p) => geo[p - 1].bbox),
  );
  const embedded = new Map(used.map((p, i) => [p, embeddedList[i]]));

  for (const side of sides) {
    const page = out.addPage([W, H]);
    const turnSide = side.face === 'back' && flip === 'long' ? 180 : 0;
    for (let i = 0; i < 2; i++) {
      const pageNo = side.pages[i];
      if (pageNo === null) continue;
      const g = geo[pageNo - 1];
      const k = lay.pageScale[pageNo - 1];
      const [ew, eh] = lay.eff[pageNo - 1]; // видимый размер с учётом поворота набок
      const w = ew * k;
      const h = eh * k;
      // левая страница прижата правым краем к сгибу, правая — левым
      let x = i === 0 ? halfW - w : halfW;
      let y = (H - h) / 2;
      if (turnSide === 180) {
        x = W - x - w;
        y = H - y - h;
      }
      drawTurned(page, embedded.get(pageNo), g, x, y, k, g.rot + lay.turns[pageNo - 1] + turnSide);
    }
  }

  const bytes = await saveClean(out);
  return {
    bytes,
    info: {
      sides: sides.length,
      sheets: plan.sheetCount,
      paper,
      flip,
      scale,
      pageSizeMm: [Math.round(baseW / MM), Math.round(baseH / MM)],
      rotatedPages: lay.rotated,
      shrunkPages: lay.shrunk,
      warnings: [...plan.warnings, ...warnings],
    },
  };
}

/** Линия пунктиром. */
function dashed(page, x1, y1, x2, y2, color, dash = [3, 3], thickness = 0.5) {
  page.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, thickness, color, dashArray: dash });
}

/**
 * Книжка из одного листа: 8 страниц на одной стороне листа (печать с одной стороны).
 * Каждая страница вписывается в свою клетку целиком, с полем margin (мм) — офисный
 * принтер не печатает самый край листа.
 *
 * options: { paper: 'A4', margin: 4, guides: true }
 * guides — линии сгиба (серые точки) и разреза (красный пунктир).
 */
export async function composeMiniBook8(srcBytes, plan, options = {}) {
  const { paper = 'A4', margin = 4, guides = true } = options;
  if (plan.kind !== 'minibook8') throw new Error('Нужен план книжки из одного листа.');
  const src = await loadSource(srcBytes);
  const srcPages = src.getPages();
  if (srcPages.length !== plan.pageCount) {
    throw new Error(`В файле ${srcPages.length} стр., а план рассчитан на ${plan.pageCount}.`);
  }
  const [W, H] = paperPt(paper);
  const cw = W / plan.cols;
  const ch = H / plan.rows;
  const m = margin * MM;

  const out = await PDFDocument.create();
  out.setTitle('Книжкой — книжка из одного листа');
  out.setCreator('Книжкой');
  out.setProducer('Книжкой (pdf-lib)');
  const page = out.addPage([W, H]);
  const cells = plan.cells.filter((c) => c.page !== null);
  const geos = cells.map((c) => pageGeometry(srcPages[c.page - 1]));
  const embs = await out.embedPages(
    cells.map((c) => srcPages[c.page - 1]),
    geos.map((g) => g.bbox),
  );

  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    const g = geos[i];
    const emb = embs[i];
    const scale = Math.min((cw - 2 * m) / g.w, (ch - 2 * m) / g.h);
    const w = g.w * scale;
    const h = g.h * scale;
    const cellX = cell.col * cw;
    const cellY = H - (cell.row + 1) * ch; // ряд 0 — верхний
    const x = cellX + (cw - w) / 2;
    const y = cellY + (ch - h) / 2;
    drawTurned(page, emb, g, x, y, scale, g.rot + cell.rotate);
  }

  if (guides) {
    const grey = rgb(0.75, 0.75, 0.75);
    const red = rgb(0.85, 0.1, 0.1);
    for (let c = 1; c < plan.cols; c++) dashed(page, c * cw, 0, c * cw, H, grey, [1, 3]);
    const yc = H * plan.cut.y;
    dashed(page, 0, yc, W * plan.cut.x1, yc, grey, [1, 3]);
    dashed(page, W * plan.cut.x2, yc, W, yc, grey, [1, 3]);
    dashed(page, W * plan.cut.x1, yc, W * plan.cut.x2, yc, red, [6, 3], 1);
  }

  const bytes = await saveClean(out);
  return { bytes, info: { sides: 1, sheets: 1, paper, cellMm: [cw / MM, ch / MM], warnings: [...plan.warnings] } };
}

/**
 * Плакат из листов А4 по плану posterPlans: первая страница файла во всю сетку, на каждом листе — свой кусок.
 * Справа и снизу, где есть сосед, картинка заходит на 3 мм дальше стыка — щели не будет. Слева и сверху —
 * серый пунктир: по нему отрезают поле и кладут лист на белое поле соседа. Картинка в файле одна на все листы.
 */
export async function composePoster(srcBytes, plan, pageIndex = 0) {
  const src = await loadSource(srcBytes);
  const g = pageGeometry(src.getPage(pageIndex));
  const out = await PDFDocument.create();
  out.setTitle('Книжкой — плакат из листов А4');
  out.setCreator('Книжкой');
  out.setProducer('Книжкой (pdf-lib)');
  const font = await out.embedFont('Helvetica');
  const emb = await out.embedPage(src.getPage(pageIndex), g.bbox);
  const { cols, rows } = plan;
  const [W, H] = plan.sheetMm.map((s) => s * MM);
  const [cw, ch] = plan.cell.map((s) => s * MM);
  const m = POSTER.margin * MM;
  const bleed = POSTER.bleed * MM;
  // По точному размеру страницы: в плане он округлён до миллиметра, на метровом плакате это заметный сдвиг.
  const scale = Math.min((cols * cw) / g.w, (rows * ch) / g.h);
  const left = (cols * cw - g.w * scale) / 2;
  const bottom = (rows * ch + g.h * scale) / 2; // от верха сетки до низа картинки
  const grey = rgb(0.6, 0.6, 0.6);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const page = out.addPage([W, H]);
      const toRight = c < cols - 1;
      const toBottom = r < rows - 1;
      const under = toBottom ? bleed : 0;
      page.pushOperators(pushGraphicsState(), rectangle(m, m - under, cw + (toRight ? bleed : 0), ch + under), clip(), endPath());
      // Левый нижний угол всей картинки — в координатах этого листа (PDF считает снизу вверх).
      drawTurned(page, emb, g, m + left - c * cw, H - m + r * ch - bottom, scale, g.rot);
      page.pushOperators(popGraphicsState());
      if (c > 0) dashed(page, m, 0, m, H, grey, [4, 4]);
      if (r > 0) dashed(page, 0, H - m, W, H - m, grey, [4, 4]);
      // Номер — на поле, которое окажется под соседом; у последнего листа — на поле, которое отрежут.
      // На боковых полях номер лежит на боку: поле узкое, а у самого края принтер не печатает.
      const side = toRight || (!toBottom && c > 0);
      const at = toRight ? [W - m + bleed + 9, H / 2] : toBottom ? [W / 2, m - bleed - 9] : c > 0 ? [m - 4, H / 2] : [W / 2, H - m + 4];
      page.drawText(String(r * cols + c + 1), { x: at[0], y: at[1], size: 10, font, color: rgb(0.2, 0.2, 0.2), rotate: degrees(side ? 90 : 0) });
    }
  }
  return { bytes: await saveClean(out), info: { sides: plan.sheetCount, sheets: plan.sheetCount } };
}

/**
 * Несколько листов на одном А4 (per: 2 или 4) с линиями для разрезания. copies — каждая страница повторяется
 * per раз, иначе страницы идут подряд. Лист стоит так, как удобнее большинству страниц.
 */
export async function composePerSheet(srcBytes, per, copies = false) {
  const src = await loadSource(srcBytes);
  const pages = src.getPages();
  const geos = pages.map(pageGeometry);
  const tall = geos.filter((g) => g.h >= g.w).length * 2 >= geos.length;
  const [W, H] = (tall === (per === 4) ? [210, 297] : [297, 210]).map((s) => s * MM);
  const [cols, rows] = per === 4 ? [2, 2] : W > H ? [2, 1] : [1, 2];
  const [cw, ch] = [W / cols, H / rows];
  const m = 3 * MM;
  const out = await PDFDocument.create();
  out.setTitle(`Книжкой — ${per} на листе`);
  out.setCreator('Книжкой');
  out.setProducer('Книжкой (pdf-lib)');
  const embs = await out.embedPages(pages, geos.map((g) => g.bbox));
  const order = pages.flatMap((_, i) => (copies || pages.length === 1 ? Array(per).fill(i) : [i]));
  let page;
  order.forEach((n, i) => {
    const at = i % per;
    if (!at) {
      page = out.addPage([W, H]);
      if (cols > 1) dashed(page, cw, 0, cw, H, rgb(0.6, 0.6, 0.6), [4, 4]);
      if (rows > 1) dashed(page, 0, ch, W, ch, rgb(0.6, 0.6, 0.6), [4, 4]);
    }
    const g = geos[n];
    const turn = g.w > g.h !== cw > ch ? 90 : 0; // альбомный рисунок среди книжных — набок
    const [w, h] = turn ? [g.h, g.w] : [g.w, g.h];
    const k = Math.min((cw - 2 * m) / w, (ch - 2 * m) / h);
    drawTurned(page, embs[n], g, (at % cols) * cw + (cw - w * k) / 2, H - (Math.floor(at / cols) + 1) * ch + (ch - h * k) / 2, k, g.rot + turn);
  });
  return saveClean(out);
}

/** Каждая страница — большой, на четырёх листах А4; onlyFirst — только первая (ответ или образец плакатом не нужен).
 * Больше четырёх страниц сразу не делаем: это уже пачка бумаги. */
export async function composeBig(srcBytes, onlyFirst = false) {
  const src = await loadSource(srcBytes);
  const pages = onlyFirst ? src.getPages().slice(0, 1) : src.getPages();
  if (pages.length > 4) throw Object.assign(new Error('Большими скачивайте по одному: каждый рисунок занимает четыре листа. Нажмите на нужную картинку.'), { many: true });
  const out = await PDFDocument.create();
  out.setTitle('Книжкой — большой рисунок из 4 листов А4');
  for (let i = 0; i < pages.length; i++) {
    const g = pageGeometry(pages[i]);
    const { bytes } = await composePoster(srcBytes, posterPlans(g.w / MM, g.h / MM).find((p) => p.sheetCount === 4), i);
    const part = await PDFDocument.load(bytes);
    for (const p of await out.copyPages(part, part.getPageIndices())) out.addPage(p);
  }
  return out.save();
}

/**
 * Фото и PDF — в один файл, по порядку. items: [{ bytes (JPG) } | { pdf (байты PDF) }].
 * page: 'a4' — фото на лист А4 (альбомное — на альбомный) с полем 6 мм, для печати;
 *       'photo' — страница по размеру фото (150 точек на дюйм). Страницы PDF переносятся как есть.
 */
export async function mergeToPdf(items, { page = 'a4' } = {}) {
  const out = await PDFDocument.create();
  out.setTitle('Книжкой — фото в PDF');
  out.setCreator('Книжкой');
  out.setProducer('Книжкой (pdf-lib)');
  const m = 6 * MM;
  for (const it of items) {
    if (it.pdf) {
      const src = await loadSource(it.pdf);
      for (const p of await out.copyPages(src, src.getPageIndices())) out.addPage(p);
      continue;
    }
    const img = await out.embedJpg(it.bytes);
    const [W, H] =
      page === 'photo'
        ? [img.width * 0.48, img.height * 0.48] // 72 / 150
        : img.width > img.height ? [297 * MM, 210 * MM] : [210 * MM, 297 * MM];
    const k = page === 'photo' ? 0.48 : Math.min((W - 2 * m) / img.width, (H - 2 * m) / img.height);
    const [w, h] = [img.width * k, img.height * k];
    out.addPage([W, H]).drawImage(img, { x: (W - w) / 2, y: (H - h) / 2, width: w, height: h });
  }
  return out.save();
}

/**
 * PDF из картинок (JPG или PNG): по странице на картинку, пропорции сохраняются.
 * images: [{ bytes, type: 'jpg' | 'png' }]
 */
export async function imagesToPdf(images) {
  const doc = await PDFDocument.create();
  for (const im of images) {
    const img = im.type === 'png' ? await doc.embedPng(im.bytes) : await doc.embedJpg(im.bytes);
    const k = 1000 / Math.max(img.width, img.height); // размер страницы не важен — потом вписываем
    const w = img.width * k;
    const h = img.height * k;
    const p = doc.addPage([w, h]);
    p.drawImage(img, { x: 0, y: 0, width: w, height: h });
  }
  return doc.save();
}

/**
 * Документ со встроенным шрифтом (кириллица есть только во встроенных шрифтах).
 * fontkit (≈0,7 МБ) загружается только здесь, когда нужен шрифт, — сайт открывается быстрее.
 */
export async function createDocWithFont(fontBytes, boldBytes) {
  const { default: fontkit } = await import('@pdf-lib/fontkit');
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const font = await doc.embedFont(fontBytes, { subset: true });
  const bold = boldBytes ? await doc.embedFont(boldBytes, { subset: true }) : font;
  return { doc, font, bold };
}

/** Текст по центру. */
function centered(page, text, font, size, cx, y, color = rgb(0, 0, 0)) {
  const w = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: cx - w / 2, y, size, font, color });
}

/** Стрелка вверх (рисуем линиями — не зависит от шрифта). */
function arrowUp(page, cx, y, len, color) {
  page.drawLine({ start: { x: cx, y }, end: { x: cx, y: y + len }, thickness: 3, color });
  page.drawLine({ start: { x: cx, y: y + len }, end: { x: cx - len * 0.25, y: y + len * 0.7 }, thickness: 3, color });
  page.drawLine({ start: { x: cx, y: y + len }, end: { x: cx + len * 0.25, y: y + len * 0.7 }, thickness: 3, color });
}

/**
 * Пробный лист для двусторонней печати: печатается первым, чтобы проверить,
 * правильно ли принтер переворачивает бумагу.
 */
export async function composeDuplexTestSheet({ fontBytes, paper = 'A4', flip = 'short' }) {
  const edge = flip === 'long' ? 'ДЛИННОЙ' : 'КОРОТКОЙ';
  const other = flip === 'long' ? 'короткой' : 'длинной';
  const { doc, font } = await createDocWithFont(fontBytes);
  doc.setTitle('Книжкой — пробный лист');
  const [W, H] = paperPt(paper);
  const blue = rgb(0.1, 0.3, 0.75);
  const orange = rgb(0.85, 0.4, 0.05);
  const grey = rgb(0.4, 0.4, 0.4);

  const sides = [
    { face: 'ЛИЦО', color: blue, halves: ['лицо — ЛЕВАЯ половина', 'лицо — ПРАВАЯ половина'] },
    { face: 'ОБОРОТ', color: orange, halves: ['оборот — ЛЕВАЯ половина', 'оборот — ПРАВАЯ половина'] },
  ];
  for (const s of sides) {
    const page = doc.addPage([W, H]);
    dashed(page, W / 2, 0, W / 2, H, rgb(0.7, 0.7, 0.7), [4, 4]);
    for (let i = 0; i < 2; i++) {
      const cx = W / 4 + (i * W) / 2;
      centered(page, s.face, font, 44, cx, H * 0.62, s.color);
      centered(page, s.halves[i], font, 13, cx, H * 0.54, s.color);
      arrowUp(page, cx, H * 0.7, 40, s.color);
      centered(page, 'ВЕРХ', font, 12, cx, H * 0.7 + 46, s.color);
    }
    if (s.face === 'ЛИЦО') {
      const lines = [
        `Напечатайте этот лист с двух сторон: «двусторонняя печать», «переворот по ${edge} стороне», масштаб 100%.`,
        'Правильно, если: 1) на обороте стрелки тоже смотрят вверх (как на лице);',
        '2) за «лицо — ПРАВАЯ половина» (на просвет) оказалась «оборот — ЛЕВАЯ половина».',
        `Если оборот вверх ногами — поменяйте в настройках переворот на «по ${other} стороне» и на сайте тоже, потом напечатайте пробу ещё раз.`,
      ];
      lines.forEach((t, k) => centered(page, t, font, 9.5, W / 2, H * 0.3 - k * 14, grey));
    } else if (flip === 'long') {
      // При перевороте по длинной стороне оборот приходит повёрнутым на 180° — как и обороты в файле книги.
      page.setRotation(degrees(180));
    }
  }
  return doc.save();
}

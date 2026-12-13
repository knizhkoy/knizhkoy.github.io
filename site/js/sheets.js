// Предпросмотр по своему файлу: как лягут страницы на листы для печати и как будет выглядеть
// готовая книжка. Место каждой страницы считается так же, как при сборке файла (spreadLayout для
// брошюры и книги, клетки листа для книжки-малышки), — что видно здесь, то и напечатается.
// Миниатюры страниц даёт thumbs.js; пока они рисуются (или если не получилось) — на их месте
// светлые прямоугольники, а номера страниц видны всегда.

export const PAPER_MM = { A4: [297, 210], A3: [420, 297] };
const MARGIN_MM = 4; // поле в клетке книжки-малышки — как в сборке (composeMiniBook8)

const r2 = (n) => Math.round(n * 100) / 100;

/** Позиция в книге (1…) → страница файла (null — пустая). */
export function positionsOf(plan) {
  const pos = [];
  if (plan.kind === 'minibook8') {
    for (const c of plan.cells) pos[c.position] = c.page;
  } else {
    for (const sig of plan.signatures) {
      for (const sh of sig.sheets) {
        sh.frontPos.forEach((p, i) => (pos[p] = sh.front[i]));
        sh.backPos.forEach((p, i) => (pos[p] = sh.back[i]));
      }
    }
  }
  return pos;
}

/** Развороты готовой книжки по порядку: обложка (справа), пары, последняя (слева). Позиции в книге; undefined — с этой стороны ничего нет. */
export function spreadsOf(plan) {
  const total = plan.totalPages;
  const out = [{ left: undefined, right: 1 }];
  for (let p = 2; p < total; p += 2) out.push({ left: p, right: p + 1 });
  out.push({ left: total, right: undefined });
  return out;
}

/** Стороны листов по порядку печати: [{ sheet, signature, inSignature, face, pages }]. */
export function sidesList(plan) {
  const sides = [];
  for (const sig of plan.signatures) {
    for (const sh of sig.sheets) {
      sides.push({ sheet: sh.number, signature: sig.number, inSignature: sh.inSignature, face: 'front', pages: sh.front });
      sides.push({ sheet: sh.number, signature: sig.number, inSignature: sh.inSignature, face: 'back', pages: sh.back });
    }
  }
  return sides;
}

/**
 * Где на стороне листа две страницы — как в composeSpreads: левая прижата к сгибу правым краем,
 * правая — левым, по высоте — по центру; повёрнутые набок — с поворотом 270°. В мм листа.
 */
export function sideBoxes(pages, lay, [W, H]) {
  const halfW = W / 2;
  return pages.map((p, i) => {
    if (p === null || p === undefined) return null;
    const k = lay.pageScale[p - 1];
    const [ew, eh] = lay.eff[p - 1];
    const w = ew * k;
    const h = eh * k;
    return { page: p, x: i === 0 ? halfW - w : halfW, y: (H - h) / 2, w, h, rotate: lay.turns[p - 1] };
  });
}

/** Страница, вписанная в клетку книжки-малышки (с полем), — относительно угла клетки. */
export function fitInCell([pw, ph], cw, ch, margin = MARGIN_MM) {
  const k = Math.min((cw - 2 * margin) / pw, (ch - 2 * margin) / ph);
  const w = pw * k;
  const h = ph * k;
  return { x: (cw - w) / 2, y: (ch - h) / 2, w, h };
}

/* ---------- SVG ---------- */

function badge(cx, cy, size, text) {
  const r = size * 0.85;
  return (
    `<g class="lp-badge"><circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(r)}"/>` +
    `<text x="${r2(cx)}" y="${r2(cy)}" font-size="${r2(r * (String(text).length > 2 ? 0.95 : 1.15))}">${text}</text></g>`
  );
}

/** Место страницы: светлый прямоугольник, поверх — миниатюра (появится, когда нарисуется). */
function pageSlot(b, rotate = b.rotate || 0) {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const turned = rotate === 90 || rotate === 270;
  const iw = turned ? b.h : b.w;
  const ih = turned ? b.w : b.h;
  const t = rotate ? ` transform="rotate(${rotate} ${r2(cx)} ${r2(cy)})"` : '';
  return (
    `<rect class="lp-ph" x="${r2(b.x)}" y="${r2(b.y)}" width="${r2(b.w)}" height="${r2(b.h)}"/>` +
    `<image data-page="${b.page}" x="${r2(cx - iw / 2)}" y="${r2(cy - ih / 2)}" width="${r2(iw)}" height="${r2(ih)}" preserveAspectRatio="xMidYMid meet"${t}/>`
  );
}

const pagesText = (pages) =>
  pages
    .map((p, i) => (p === undefined ? '' : `${i ? 'справа' : 'слева'} ${p === null ? 'пустая' : `страница ${p}`}`))
    .filter(Boolean)
    .join(', ');

/** Сторона листа брошюры или книги (или разворот готовой книжки — book: true). */
function spreadSvg(pages, lay, paperMm, { book = false, label = '' } = {}) {
  const [W, H] = paperMm;
  const halfW = W / 2;
  const fs = W * 0.034;
  const boxes = sideBoxes(pages, lay, paperMm);
  let s = `<svg class="lp-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">`;
  pages.forEach((p, i) => {
    if (p === undefined) return; // обложка или задняя обложка: с другой стороны разворота ничего нет
    const x0 = i ? halfW : 0;
    s += `<rect class="${book ? 'lp-leaf' : 'lp-half'}${p === null ? ' lp-empty' : ''}" x="${r2(x0)}" y="0" width="${r2(halfW)}" height="${H}"/>`;
    if (p === null) s += `<text class="lp-blank" x="${r2(x0 + halfW / 2)}" y="${r2(H / 2)}" font-size="${r2(fs)}">пустая</text>`;
    else s += pageSlot(boxes[i]);
  });
  if (pages[0] !== undefined && pages[1] !== undefined) {
    s += book
      ? `<line class="lp-gutter" x1="${halfW}" y1="0" x2="${halfW}" y2="${H}"/>`
      : `<line class="lp-fold" x1="${halfW}" y1="${r2(-2)}" x2="${halfW}" y2="${r2(H + 2)}"/>`;
  }
  pages.forEach((p, i) => {
    if (p === undefined || p === null) return;
    s += badge(i ? W - fs * 1.4 : fs * 1.4, fs * 1.4, fs, p);
  });
  return s + '</svg>';
}

/** Лист книжки-малышки целиком: 8 клеток, верхний ряд вверх ногами, линии сгиба и разреза. */
function miniSheetSvg(plan, sizes) {
  const [W, H] = PAPER_MM.A4;
  const cw = W / plan.cols;
  const ch = H / plan.rows;
  const fs = W * 0.034;
  let s = `<svg class="lp-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Лист книжки-малышки: верхний ряд — страницы ${plan.cells
    .filter((c) => c.row === 0)
    .map((c) => c.page ?? 'пустая')
    .join(', ')} вверх ногами; нижний — ${plan.cells
    .filter((c) => c.row === 1)
    .map((c) => c.page ?? 'пустая')
    .join(', ')}">`;
  s += `<rect class="lp-half" x="0" y="0" width="${W}" height="${H}"/>`;
  for (const c of plan.cells) {
    const x0 = c.col * cw;
    const y0 = c.row * ch;
    if (c.page === null) {
      s += `<rect class="lp-empty" x="${r2(x0)}" y="${r2(y0)}" width="${r2(cw)}" height="${r2(ch)}"/>`;
      s += `<text class="lp-blank" x="${r2(x0 + cw / 2)}" y="${r2(y0 + ch / 2)}" font-size="${r2(fs)}">пустая</text>`;
      continue;
    }
    const b = fitInCell(sizes[c.page - 1], cw, ch);
    s += pageSlot({ page: c.page, x: x0 + b.x, y: y0 + b.y, w: b.w, h: b.h }, c.rotate);
  }
  const yc = H * (1 - plan.cut.y);
  for (let k = 1; k < plan.cols; k++) s += `<line class="lp-guide" x1="${r2(k * cw)}" y1="0" x2="${r2(k * cw)}" y2="${H}"/>`;
  s += `<line class="lp-guide" x1="0" y1="${r2(yc)}" x2="${r2(W * plan.cut.x1)}" y2="${r2(yc)}"/>`;
  s += `<line class="lp-guide" x1="${r2(W * plan.cut.x2)}" y1="${r2(yc)}" x2="${W}" y2="${r2(yc)}"/>`;
  s += `<line class="lp-cut" x1="${r2(W * plan.cut.x1)}" y1="${r2(yc)}" x2="${r2(W * plan.cut.x2)}" y2="${r2(yc)}"/>`;
  for (const c of plan.cells) {
    if (c.page === null) continue;
    s += badge(c.col * cw + fs * 1.4, c.row * ch + fs * 1.4, fs, c.page);
    if (c.position === 1) s += `<text class="lp-cap" x="${r2(c.col * cw + cw / 2)}" y="${r2(c.row * ch + ch - fs * 0.8)}" font-size="${r2(fs * 0.9)}">обложка</text>`;
  }
  return s + '</svg>';
}

/** Разворот готовой книжки-малышки: страницы — в своих клетках, все прямо. */
function miniSpreadSvg(pages, sizes, label) {
  const [W, H] = PAPER_MM.A4;
  const cw = W / 4;
  const ch = H / 2;
  const fs = cw * 0.13;
  let s = `<svg class="lp-svg" viewBox="0 0 ${r2(2 * cw)} ${r2(ch)}" role="img" aria-label="${label}">`;
  pages.forEach((p, i) => {
    if (p === undefined) return;
    const x0 = i * cw;
    s += `<rect class="lp-leaf${p === null ? ' lp-empty' : ''}" x="${r2(x0)}" y="0" width="${r2(cw)}" height="${r2(ch)}"/>`;
    if (p === null) {
      s += `<text class="lp-blank" x="${r2(x0 + cw / 2)}" y="${r2(ch / 2)}" font-size="${r2(fs)}">пустая</text>`;
      return;
    }
    const b = fitInCell(sizes[p - 1], cw, ch);
    s += pageSlot({ page: p, x: x0 + b.x, y: b.y, w: b.w, h: b.h }, 0);
  });
  if (pages[0] !== undefined && pages[1] !== undefined) s += `<line class="lp-gutter" x1="${r2(cw)}" y1="0" x2="${r2(cw)}" y2="${r2(ch)}"/>`;
  pages.forEach((p, i) => {
    if (p === undefined || p === null) return;
    s += badge(i ? 2 * cw - fs * 1.4 : fs * 1.4, fs * 1.4, fs, p);
  });
  return s + '</svg>';
}

/* ---------- показ ---------- */

const faceName = { front: 'лицо', back: 'оборот' };

function spreadTitle(sp) {
  if (sp.left === undefined) return 'Обложка';
  if (sp.right === undefined) return 'Задняя обложка';
  return 'Разворот';
}

/**
 * Предпросмотр в box. update(ctx) — показать (или обновить после смены настроек):
 *   ctx = { mode, plan, paper, sizes, lay, thumbs }
 *   sizes — видимые размеры страниц (важны пропорции), lay — spreadLayout (брошюра и книга),
 *   thumbs — { get(n, urgent) → Promise<адрес | null> } или null.
 */
export function mountLivePreview(box) {
  let ctx = null;
  let view = 'sheets';
  let sideIdx = 0; // номер листа (брошюра, книга)
  let spreadIdx = 0;

  box.innerHTML =
    '<div class="lp">' +
    '<div class="lp-tabs" role="group" aria-label="Что показать">' +
    '<button type="button" class="pill lp-tab" data-view="sheets" aria-pressed="true">Листы для печати</button>' +
    '<button type="button" class="pill lp-tab" data-view="book" aria-pressed="false">Готовая книжка</button>' +
    '</div>' +
    '<div class="lp-stage"></div>' +
    '<div class="lp-nav">' +
    '<button type="button" class="btn lp-go" data-go="-1" aria-label="Назад">‹</button>' +
    '<span class="lp-pos" aria-live="polite"></span>' +
    '<button type="button" class="btn lp-go" data-go="1" aria-label="Дальше">›</button>' +
    '</div>' +
    '<p class="lp-note"></p>' +
    '</div>';
  const $ = (sel) => box.querySelector(sel);

  box.querySelectorAll('.lp-tab').forEach((b) =>
    b.addEventListener('click', () => {
      view = b.dataset.view;
      draw();
    }),
  );
  box.querySelectorAll('.lp-go').forEach((b) =>
    b.addEventListener('click', () => {
      const d = Number(b.dataset.go);
      if (view === 'book') spreadIdx += d;
      else sideIdx += d;
      draw();
    }),
  );

  function fillImages(prefetch) {
    if (!ctx.thumbs) return;
    const stage = $('.lp-stage');
    for (const im of stage.querySelectorAll('image[data-page]')) {
      const n = Number(im.dataset.page);
      ctx.thumbs.get(n, true).then((url) => {
        if (url && im.isConnected) {
          im.setAttribute('href', url);
          im.classList.add('on');
        }
      });
    }
    for (const n of prefetch) if (n) ctx.thumbs.get(n, false);
  }

  function draw() {
    if (!ctx) return;
    const { mode, plan } = ctx;
    box.querySelectorAll('.lp-tab').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    const stage = $('.lp-stage');
    let pos = '';
    let note = '';
    let navCount = 1;
    let prefetch = [];

    if (view === 'book') {
      const spreads = spreadsOf(plan);
      const where = positionsOf(plan);
      navCount = spreads.length;
      spreadIdx = Math.max(0, Math.min(spreads.length - 1, spreadIdx));
      const sp = spreads[spreadIdx];
      const pages = [sp.left === undefined ? undefined : where[sp.left], sp.right === undefined ? undefined : where[sp.right]];
      const title = spreadTitle(sp);
      const label = `${title}: ${pagesText(pages)}`;
      stage.innerHTML =
        `<figure class="lp-fig lp-book"><figcaption>${title}</figcaption>` +
        (mode === 'minibook' ? miniSpreadSvg(pages, ctx.sizes, label) : spreadSvg(pages, ctx.lay, PAPER_MM[ctx.paper], { book: true, label })) +
        '</figure>';
      pos = `${spreadIdx + 1} из ${spreads.length}`;
      note =
        'Так страницы будут идти в готовой книжке, после сгиба. Цифры в кружках — номера страниц вашего файла.' +
        (ctx.lay && ctx.lay.rotated.length ? ' Повёрнутые набок страницы читают, повернув книжку.' : '');
      const next = spreads[spreadIdx + 1];
      if (next) prefetch = [where[next.left], where[next.right]];
    } else if (mode === 'minibook') {
      stage.innerHTML = `<figure class="lp-fig"><figcaption>Лист А4 — печать с одной стороны</figcaption>${miniSheetSvg(plan, ctx.sizes)}</figure>`;
      note = 'Красный пунктир — разрезать. Верхний ряд печатается вверх ногами — так и нужно: после сгиба он встанет прямо.';
    } else {
      const sides = sidesList(plan);
      const sheets = sides.length / 2;
      navCount = sheets;
      sideIdx = Math.max(0, Math.min(sheets - 1, sideIdx));
      const pair = [sides[sideIdx * 2], sides[sideIdx * 2 + 1]];
      const head = (sd) =>
        (mode === 'signatures' ? `Тетрадь ${sd.signature}, лист ${sd.inSignature}` : `Лист ${sd.sheet}`) + ` — ${faceName[sd.face]}`;
      stage.innerHTML =
        '<div class="lp-sides">' +
        pair
          .map(
            (sd) =>
              `<figure class="lp-fig"><figcaption>${head(sd)}</figcaption>` +
              spreadSvg(sd.pages, ctx.lay, PAPER_MM[ctx.paper], { label: `${head(sd)}: ${pagesText(sd.pages)}` }) +
              '</figure>',
          )
          .join('') +
        '</div>';
      pos = `Лист ${sideIdx + 1} из ${sheets}`;
      note = 'Лицо и оборот — две стороны одного и того же листа. Красный пунктир — сгиб. Цифры в кружках — номера страниц вашего файла.';
      const next = sides[sideIdx * 2 + 2];
      if (next) prefetch = [...next.pages, ...sides[sideIdx * 2 + 3].pages];
    }

    $('.lp-nav').hidden = navCount < 2;
    $('.lp-pos').textContent = pos;
    const cur = view === 'book' ? spreadIdx : sideIdx;
    $('[data-go="-1"]').disabled = cur <= 0;
    $('[data-go="1"]').disabled = cur >= navCount - 1;
    $('.lp-note').textContent = note;
    fillImages(prefetch);
  }

  return {
    update(next) {
      ctx = next;
      draw();
    },
    reset() {
      view = 'sheets';
      sideIdx = 0;
      spreadIdx = 0;
    },
  };
}

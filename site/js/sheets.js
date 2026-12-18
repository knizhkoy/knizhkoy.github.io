// Предпросмотр по своему файлу: как лягут страницы на листы для печати и как будет выглядеть
// готовая книжка. Место каждой страницы считается так же, как при сборке файла (spreadLayout для
// брошюры и книги, клетки листа для книжки-малышки), — что видно здесь, то и напечатается.
// Миниатюры страниц даёт thumbs.js; пока они рисуются (или если не получилось) — на их месте
// светлые прямоугольники, а номера страниц видны всегда.

import { mountFlipbook } from './flipbook.js';
import { POSTER } from './engine/layouts.js';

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

/** Сторона листа брошюры или книги для печати: две страницы и линия сгиба. */
function spreadSvg(pages, lay, paperMm, label = '') {
  const [W, H] = paperMm;
  const halfW = W / 2;
  const fs = W * 0.034;
  const boxes = sideBoxes(pages, lay, paperMm);
  let s = `<svg class="lp-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">`;
  pages.forEach((p, i) => {
    const x0 = i ? halfW : 0;
    s += `<rect class="lp-half${p === null ? ' lp-empty' : ''}" x="${r2(x0)}" y="0" width="${r2(halfW)}" height="${H}"/>`;
    if (p === null) s += `<text class="lp-blank" x="${r2(x0 + halfW / 2)}" y="${r2(H / 2)}" font-size="${r2(fs)}">пустая</text>`;
    else s += pageSlot(boxes[i]);
  });
  s += `<line class="lp-fold" x1="${halfW}" y1="${r2(-2)}" x2="${halfW}" y2="${r2(H + 2)}"/>`;
  pages.forEach((p, i) => {
    if (p === null) return;
    s += badge(i ? W - fs * 1.4 : fs * 1.4, fs * 1.4, fs, p);
  });
  return s + '</svg>';
}

/** Размер страницы готовой книжки, мм: половина листа (брошюра, книга) или клетка (книжка-малышка). */
export function leafSize(mode, paper) {
  if (mode === 'minibook') return [PAPER_MM.A4[0] / 4, PAPER_MM.A4[1] / 2];
  return [PAPER_MM[paper][0] / 2, PAPER_MM[paper][1]];
}

/**
 * Одна страница готовой книжки (для листания): где стоит страница файла — как при печати:
 * в брошюре и книге прижата к корешку (повёрнутые набок — набок), в книжке-малышке — по центру клетки.
 * p — страница файла (null — пустая); side — 'left' | 'right'.
 */
function leafSvg(p, side, ctx) {
  const [W, H] = leafSize(ctx.mode, ctx.paper);
  const fs = W * 0.068;
  let s = `<svg class="lp-svg" viewBox="0 0 ${r2(W)} ${r2(H)}" role="img" aria-label="${p === null ? 'пустая страница' : `страница ${p}`}">`;
  s += `<rect class="lp-leaf${p === null ? ' lp-empty' : ''}" x="0" y="0" width="${r2(W)}" height="${r2(H)}"/>`;
  if (p === null) return s + `<text class="lp-blank" x="${r2(W / 2)}" y="${r2(H / 2)}" font-size="${r2(fs)}">пустая</text></svg>`;
  let b;
  if (ctx.mode === 'minibook') {
    b = { page: p, ...fitInCell(ctx.sizes[p - 1], W, H), rotate: 0 };
  } else {
    const paper = PAPER_MM[ctx.paper];
    const box = side === 'left' ? sideBoxes([p, null], ctx.lay, paper)[0] : sideBoxes([null, p], ctx.lay, paper)[1];
    b = { ...box, x: side === 'left' ? box.x : box.x - W };
  }
  s += pageSlot(b);
  s += badge(side === 'left' ? fs * 1.4 : W - fs * 1.4, fs * 1.4, fs, p);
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
 * Сначала показана готовая книжка (листается как настоящая), рядом — листы для печати.
 */
export function mountLivePreview(box) {
  let ctx = null;
  let view = 'book';
  let sideIdx = 0; // номер листа (брошюра, книга)
  let spreadIdx = 0;
  let flip = null; // листаемая книжка

  box.innerHTML =
    '<div class="lp">' +
    '<div class="lp-tabs" role="group" aria-label="Что показать">' +
    '<button type="button" class="pill lp-tab" data-view="book" aria-pressed="true">Готовая книжка</button>' +
    '<button type="button" class="pill lp-tab" data-view="sheets" aria-pressed="false">Листы для печати</button>' +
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
      if (view === 'book' && flip) flip.turn(d);
      else {
        sideIdx += d;
        draw();
      }
    }),
  );

  function fillImages(root, prefetch = []) {
    if (!ctx.thumbs) return;
    for (const im of root.querySelectorAll('image[data-page]:not([href])')) {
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

  function setNav(cur, count, pos) {
    $('.lp-nav').hidden = count < 2;
    $('.lp-pos').textContent = pos;
    $('[data-go="-1"]').disabled = cur <= 0;
    $('[data-go="1"]').disabled = cur >= count - 1;
  }

  /** Готовая книжка: страницы переворачиваются в объёме (flipbook.js). */
  function drawBook() {
    const spreads = spreadsOf(ctx.plan);
    const where = positionsOf(ctx.plan);
    spreadIdx = Math.max(0, Math.min(spreads.length - 1, spreadIdx));
    const stage = $('.lp-stage');
    stage.innerHTML = '<figure class="lp-fig lp-book"><figcaption></figcaption><div class="fb-host"></div></figure>';
    const page = (i, side) => {
      const pos = side === 'left' ? spreads[i].left : spreads[i].right;
      return pos === undefined ? '' : leafSvg(where[pos], side, ctx);
    };
    const show = () => {
      $('.lp-book figcaption').textContent = spreadTitle(spreads[spreadIdx]);
      setNav(spreadIdx, spreads.length, `${spreadIdx + 1} из ${spreads.length}`);
      // следующие два разворота — заранее, чтобы при перелистывании страницы были уже нарисованы
      const ahead = spreads.slice(spreadIdx + 1, spreadIdx + 3).flatMap((sp) => [where[sp.left], where[sp.right]]);
      fillImages(stage, ahead);
    };
    const [lw, lh] = leafSize(ctx.mode, ctx.paper);
    flip = mountFlipbook(stage.querySelector('.fb-host'), {
      count: spreads.length,
      face: page,
      ratio: lw / lh,
      start: spreadIdx,
      onChange: (i) => {
        spreadIdx = i;
        show();
      },
      onFaces: (el) => fillImages(el),
    });
    show();
    $('.lp-note').textContent = '';
  }

  function draw() {
    if (!ctx) return;
    const { mode, plan } = ctx;
    box.querySelectorAll('.lp-tab').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    flip = null;
    if (view === 'book') {
      drawBook();
      return;
    }
    const stage = $('.lp-stage');
    let prefetch = [];
    if (mode === 'minibook') {
      stage.innerHTML = `<figure class="lp-fig"><figcaption>Лист А4 — печать с одной стороны</figcaption>${miniSheetSvg(plan, ctx.sizes)}</figure>`;
      setNav(0, 1, '');
      $('.lp-note').textContent = 'Красный пунктир — разрезать. Верхний ряд печатается вверх ногами — так и нужно: после сгиба он встанет прямо.';
    } else {
      const sides = sidesList(plan);
      const sheets = sides.length / 2;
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
              spreadSvg(sd.pages, ctx.lay, PAPER_MM[ctx.paper], `${head(sd)}: ${pagesText(sd.pages)}`) +
              '</figure>',
          )
          .join('') +
        '</div>';
      setNav(sideIdx, sheets, `Лист ${sideIdx + 1} из ${sheets}`);
      $('.lp-note').textContent = 'Лицо и оборот — две стороны одного и того же листа. Красный пунктир — сгиб. Цифры в кружках — номера страниц вашего файла.';
      const next = sides[sideIdx * 2 + 2];
      if (next) prefetch = [...next.pages, ...sides[sideIdx * 2 + 3].pages];
    }
    fillImages(stage, prefetch);
  }

  return {
    update(next) {
      ctx = next;
      draw();
    },
    reset() {
      view = 'book';
      sideIdx = 0;
      spreadIdx = 0;
    },
  };
}

/** Предпросмотр плаката: картинка целиком, красный пунктир — стыки, цифры — номера листов. */
export function mountPosterPreview(box) {
  return {
    update({ plan, thumbs }) {
      const m = POSTER.margin;
      const [cw, ch] = plan.cell;
      const [W, H] = [plan.cols * cw, plan.rows * ch];
      const fs = Math.max(W, H) * 0.028;
      let s = `<svg class="lp-svg" viewBox="${-m} ${-m} ${r2(W + 2 * m)} ${r2(H + 2 * m)}" role="img" aria-label="Плакат из листов А4: ${plan.cols} в ширину, ${plan.rows} в высоту">`;
      s += pageSlot({ page: 1, x: plan.x, y: plan.y, w: plan.w, h: plan.h });
      for (let c = 1; c < plan.cols; c++) s += `<line class="lp-join" x1="${r2(c * cw)}" y1="${-m}" x2="${r2(c * cw)}" y2="${r2(H + m)}"/>`;
      for (let r = 1; r < plan.rows; r++) s += `<line class="lp-join" x1="${-m}" y1="${r2(r * ch)}" x2="${r2(W + m)}" y2="${r2(r * ch)}"/>`;
      for (let i = 0; i < plan.sheetCount; i++) {
        s += badge((i % plan.cols) * cw + fs * 1.3, Math.floor(i / plan.cols) * ch + fs * 1.3, fs, i + 1);
      }
      box.innerHTML = `<div class="lp-stage"><div class="lp-poster" style="--ratio:${r2((W + 2 * m) / (H + 2 * m))}">${s}</svg></div></div>`;
      const im = box.querySelector('image');
      thumbs.get(1).then((url) => {
        if (!url || !im.isConnected) return;
        im.setAttribute('href', url);
        im.classList.add('on');
      });
    },
    reset() {},
  };
}

/** Готовый PDF по листам (календарь): картинка листа и «‹ ›». update({ count, thumbs }). */
export function mountPagesPreview(box) {
  let i = 0;
  let ctx = null;
  box.innerHTML =
    '<div class="lp-stage"><div class="lp-page"><img alt="Лист календаря"></div></div>' +
    '<div class="lp-nav"><button type="button" class="btn lp-go" data-go="-1" aria-label="Назад">‹</button>' +
    '<span class="lp-pos" aria-live="polite"></span><button type="button" class="btn lp-go" data-go="1" aria-label="Дальше">›</button></div>';
  const img = box.querySelector('img');
  const draw = () => {
    const { count, thumbs } = ctx;
    i = Math.max(0, Math.min(count - 1, i));
    box.querySelector('.lp-nav').hidden = count < 2;
    box.querySelector('.lp-pos').textContent = `Лист ${i + 1} из ${count}`;
    box.querySelector('[data-go="-1"]').disabled = i === 0;
    box.querySelector('[data-go="1"]').disabled = i === count - 1;
    const want = i;
    img.classList.remove('on');
    thumbs.get(i + 1).then((url) => url && want === i && ctx.thumbs === thumbs && (img.src = url, img.classList.add('on')));
    if (i + 2 <= count) thumbs.get(i + 2, false);
  };
  box.querySelectorAll('.lp-go').forEach((b) => b.addEventListener('click', () => ((i += Number(b.dataset.go)), draw())));
  return {
    update(next) {
      ctx = next;
      draw();
    },
    reset() {
      i = 0;
    },
  };
}

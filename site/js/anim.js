// «Как это работает» — короткая анимация на условном примере: страницы файла ложатся на листы,
// листы печатаются и складываются — получается книжка. Раскладка в сценах берётся у тех же
// функций, что раскладывают настоящие файлы (planBooklet, planMiniBook8, planSignatures), —
// поэтому пример всегда показывает то, что сайт сделает на самом деле.
//
// Каждая страница — отдельный элемент SVG; в каждой сцене у него своё место (x, y, поворот,
// масштаб, прозрачность). Перелёт между сценами делает CSS (transform и opacity) — анимация
// лёгкая и не нагружает телефон. Тот, кто попросил в системе «меньше движения», видит те же
// шаги без перелётов и без автопрокрутки.

import { planBooklet, planMiniBook8, planSignatures } from './engine/layouts.js';

export const VIEW_W = 360;
export const VIEW_H = 220;
const PW = 40; // страница — в единицах сцены, до масштаба
const PH = 56;
const HOLD = 3200; // сколько показывать сцену после её последнего движения, мс

const P = (n) => `p${n}`;

/** Ряд страниц по порядку чтения: обложка, развороты, последняя (как листают готовую книжку). */
function readingRow(count, y = 118) {
  const groups = [[1]];
  for (let p = 2; p < count; p += 2) groups.push([p, p + 1]);
  groups.push([count]);
  const w = PW * 0.85;
  const gap = 12;
  const width = count * w + (groups.length - 1) * gap;
  let x = (VIEW_W - width) / 2;
  const set = {};
  for (const g of groups) {
    for (const p of g) {
      set[P(p)] = { x: x + w / 2, y, s: 0.85 };
      x += w;
    }
    x += gap;
  }
  set['cap-cover'] = { x: set[P(1)].x, y: y - 40 };
  set['cap-back'] = { x: set[P(count)].x, y: y - 40 };
  return set;
}

/** Ряд страниц файла: 1, 2, 3… */
function fileRow(count, y = 110) {
  const set = {};
  for (let n = 1; n <= count; n++) set[P(n)] = { x: (VIEW_W / (count + 1)) * n, y, s: 0.85 };
  return set;
}

/* ---------- брошюра: 8 страниц, 2 листа ---------- */

function booklet() {
  const sheets = planBooklet(8).signatures[0].sheets; // лист 1: лицо 8|1, оборот 2|7; лист 2: 6|3, 4|5
  const els = [];
  // Порядок в SVG — кто кого закрывает: обороты под лицами, второй лист под первым.
  for (const i of [1, 0]) for (const p of sheets[i].back) els.push({ id: P(p), type: 'page', n: p });
  for (const i of [1, 0]) for (const p of sheets[i].front) els.push({ id: P(p), type: 'page', n: p, cover: p === 1 });
  sheets.forEach((sh, i) => {
    for (const face of ['front', 'back']) {
      els.push({ id: `fold-${i}-${face}`, type: 'fold', len: 82, dir: 'v' });
      els.push({ id: `lab-${i}-${face}`, type: 'label', text: `лист ${i + 1} — ${face === 'front' ? 'лицо' : 'оборот'}` });
    }
    els.push({ id: `sheet-${i}`, type: 'label', text: `лист ${i + 1}` });
    els.push({ id: `backnote-${i}`, type: 'label', text: `на обороте — ${sh.back[0]} и ${sh.back[1]}` });
  });
  els.push({ id: 'staple-1', type: 'staple' }, { id: 'staple-2', type: 'staple' });
  els.push({ id: 'cap-cover', type: 'label', text: 'обложка' }, { id: 'cap-back', type: 'label', text: 'задняя' });

  const half = (k) => (k ? 26 : -26); // левая и правая страница стороны листа (масштаб 1,3)

  const grid = {};
  sheets.forEach((sh, i) => {
    [['front', 108], ['back', 252]].forEach(([face, cx]) => {
      const cy = [74, 177][i];
      sh[face].forEach((p, k) => (grid[P(p)] = { x: cx + half(k), y: cy, s: 1.3 }));
      grid[`fold-${i}-${face}`] = { x: cx, y: cy };
      grid[`lab-${i}-${face}`] = { x: cx, y: cy - 46 };
    });
  });

  const printed = {};
  sheets.forEach((sh, i) => {
    const cx = [100, 260][i];
    const cy = 112;
    sh.front.forEach((p, k) => (printed[P(p)] = { x: cx + half(k), y: cy, s: 1.3 }));
    sh.back.forEach((p, k) => (printed[P(p)] = { x: cx + half(k), y: cy, s: 1.3, o: 0 }));
    printed[`fold-${i}-front`] = { x: cx, y: cy };
    printed[`fold-${i}-back`] = { x: cx, y: cy, o: 0 };
    printed[`sheet-${i}`] = { x: cx, y: cy - 50 };
    printed[`backnote-${i}`] = { x: cx, y: cy + 50 };
  });

  const stack = {};
  const fold = {};
  const done = {};
  sheets.forEach((sh, i) => {
    const cx = 180 + 5 * i;
    const cy = 112 + 5 * i;
    sh.front.forEach((p, k) => (stack[P(p)] = { x: cx + half(k), y: cy, s: 1.3 }));
    sh.back.forEach((p, k) => (stack[P(p)] = { x: cx + half(k), y: cy, s: 1.3, o: 0 }));
    fold[P(sh.front[0])] = { x: cx, y: cy, sx: 0, sy: 1.3 }; // левая половина уходит назад по сгибу
    const bx = 180 + 4 * i;
    const by = 110 + 4 * i;
    done[P(sh.front[1])] = { x: bx, y: by, s: 1.7 };
    done[P(sh.front[0])] = { x: bx - PW * 0.85, y: by, sx: 0, sy: 1.7 };
  });
  stack['fold-0-front'] = { x: 180, y: 112 };
  fold['fold-0-front'] = { x: 180, y: 112, o: 0 };
  done['staple-1'] = { x: 180 - PW * 0.85, y: 88 };
  done['staple-2'] = { x: 180 - PW * 0.85, y: 132 };

  const [s1] = sheets;
  return {
    els,
    scenes: [
      { title: 'Ваш файл', text: 'Например, дневник практики: 8 страниц по порядку.', frames: [{ at: 0, set: fileRow(8) }] },
      {
        title: 'Сайт раскладывает страницы по листам',
        text: 'На каждой стороне листа А4 — две страницы. Порядок кажется странным — так и нужно.',
        frames: [{ at: 0, set: grid }],
      },
      {
        title: 'Принтер печатает с двух сторон',
        text: `Получается 2 листа. На лице первого — страницы ${s1.front[0]} и ${s1.front[1]}, на обороте — ${s1.back[0]} и ${s1.back[1]}.`,
        frames: [{ at: 0, set: printed }],
      },
      {
        title: 'Складываете стопкой пополам',
        text: 'Второй лист — внутрь первого. Сгибаете и скрепляете двумя скобами по сгибу.',
        frames: [
          { at: 0, set: stack },
          { at: 1100, set: fold },
          { at: 2000, set: done },
        ],
      },
      {
        title: 'Готово: всё по порядку',
        text: `Обложка — страница 1, дальше развороты 2–3, 4–5, 6–7, сзади — ${s1.front[0]}.`,
        frames: [{ at: 0, set: readingRow(8) }],
      },
    ],
  };
}

/* ---------- книжка-малышка: 8 страниц на одном листе ---------- */

function minibook() {
  const plan = planMiniBook8(8);
  const cells = plan.cells; // верхний ряд: 5 4 3 2 вверх ногами, нижний: 6 7 8 1
  const x = (col) => 102 + 52 * col;
  const y = (row) => (row ? 146.4 : 73.6);
  const els = [];
  // Обложка — последней: при складывании она сверху.
  const order = [...cells.filter((c) => c.row === 0), ...cells.filter((c) => c.row === 1 && c.page !== 1), ...cells.filter((c) => c.page === 1)];
  for (const c of order) els.push({ id: P(c.page), type: 'page', n: c.page, cover: c.page === 1 });
  const W = 52 * plan.cols; // лист в сцене: 208 × 145,6
  const H = 72.8 * plan.rows;
  const left = 180 - W / 2;
  for (let k = 1; k < plan.cols; k++) els.push({ id: `gv${k}`, type: 'guide', len: H, dir: 'v' });
  // Линия сгиба посередине — слева и справа от надреза (как на листе для печати).
  els.push({ id: 'gh1', type: 'guide', len: W * plan.cut.x1, dir: 'h' }, { id: 'gh2', type: 'guide', len: W * (1 - plan.cut.x2), dir: 'h' });
  els.push({ id: 'cut', type: 'cut', len: W * (plan.cut.x2 - plan.cut.x1), dir: 'h' });
  els.push({ id: 'scissors', type: 'scissors' });
  els.push({ id: 'cap-cover', type: 'label', text: 'обложка' }, { id: 'cap-back', type: 'label', text: 'задняя' });

  const cutX1 = left + W * plan.cut.x1;
  const cutX2 = left + W * plan.cut.x2;
  const sheet = {};
  for (const c of cells) sheet[P(c.page)] = { x: x(c.col), y: y(c.row), r: c.rotate, s: 1.3 };
  for (let k = 1; k < plan.cols; k++) sheet[`gv${k}`] = { x: left + 52 * k, y: 110 };
  sheet.gh1 = { x: (left + cutX1) / 2, y: 110 };
  sheet.gh2 = { x: (cutX2 + left + W) / 2, y: 110 };
  sheet.cut = { x: (cutX1 + cutX2) / 2, y: 110 };

  const cutStart = { ...sheet, scissors: { x: cutX1 - 8, y: 101 } };
  const cutRun = { scissors: { x: cutX2, y: 101 } };
  const slit = { cut: { x: (cutX1 + cutX2) / 2, y: 110, o: 0 }, scissors: { x: cutX2 + 10, y: 101, o: 0 } };
  for (const c of cells) {
    const mid = c.col > 0 && c.col < plan.cols - 1; // средние столбики — по ним прошёл надрез
    if (mid) slit[P(c.page)] = { x: x(c.col), y: y(c.row) + (c.row ? 4 : -4), r: c.rotate, s: 1.3 };
  }

  const folded = {};
  for (const c of cells) {
    folded[P(c.page)] = c.row === 0 ? { x: x(c.col), y: 110, r: c.rotate, sx: 1.3, sy: 0 } : { x: x(c.col), y: y(1), s: 1.3 };
  }

  const cover = cells.find((c) => c.page === 1);
  const pushIn = {};
  const book = {};
  for (const c of cells) {
    if (c.page === 1) continue;
    pushIn[P(c.page)] = c.row === 0 ? { x: x(cover.col), y: 110, r: c.rotate, sx: 1.3, sy: 0, o: 0 } : { x: x(cover.col), y: y(1), s: 1.3, o: 0 };
    book[P(c.page)] = { x: 180, y: 108, r: c.rotate, s: 1.8, o: 0 };
  }
  // Из-под обложки видны края страниц — книжка «толстая».
  for (const [k, c] of cells.filter((c) => c.row === 1 && c.page !== 1).slice(-2).entries()) {
    book[P(c.page)] = { x: 186 - 3 * k, y: 114 - 3 * k, s: 1.8 };
  }
  pushIn[P(1)] = { x: x(cover.col), y: y(1), s: 1.3 };
  book[P(1)] = { x: 180, y: 108, s: 1.8 };

  return {
    els,
    scenes: [
      { title: 'Ваши 8 картинок или страниц', text: 'Фото рисунков или PDF на 8 страниц. Первая станет обложкой.', frames: [{ at: 0, set: fileRow(8) }] },
      {
        title: 'Сайт ставит все 8 на один лист А4',
        text: 'Верхний ряд — вверх ногами, так и нужно. Красный пунктир — где резать.',
        frames: [{ at: 0, set: sheet }],
      },
      {
        title: 'Печатаете с одной стороны и делаете надрез',
        text: 'Только по красной линии — между двумя средними картинками.',
        frames: [
          { at: 0, set: cutStart },
          { at: 300, set: cutRun },
          { at: 1700, set: slit },
        ],
      },
      { title: 'Сгибаете лист пополам', text: 'Картинками наружу: верхний ряд уходит назад.', frames: [{ at: 0, set: folded }] },
      {
        title: 'Сдвигаете края к середине',
        text: 'Надрез раскрывается, страницы складываются в книжку — обложка сверху.',
        frames: [
          { at: 0, set: pushIn },
          { at: 900, set: book },
        ],
      },
      { title: 'Готово: листайте по порядку', text: 'Обложка 1, дальше развороты 2–3, 4–5, 6–7 и последняя страница 8.', frames: [{ at: 0, set: readingRow(8) }] },
    ],
  };
}

/* ---------- книга из тетрадей: 24 страницы, 3 тетради ---------- */

function book() {
  const plan = planSignatures(24, { maxPages: 8 }); // 3 тетради по 8 страниц
  const sigs = plan.signatures.map((s) => Array.from({ length: s.size }, (_, i) => s.firstPos + i));
  const els = [];
  // Тетрадь 1 — сверху стопки, первая страница тетради — сверху тетради.
  for (let j = sigs.length - 1; j >= 0; j--) {
    const [first, ...rest] = sigs[j];
    for (const p of [...rest, first]) els.push({ id: P(p), type: 'page', n: p, big: true });
  }
  sigs.forEach((_, j) => els.push({ id: `sig-${j}`, type: 'label', text: `тетрадь ${j + 1}` }));
  els.push({ id: 'sew', type: 'sew', len: 96, dir: 'v' }, { id: 'spine', type: 'spine' });

  const all = sigs.flat();
  const file = {};
  for (const p of all) file[P(p)] = { x: 31.5 + 27 * ((p - 1) % 12), y: p <= 12 ? 88 : 128, s: 0.5, t: 0 };

  const CX = [60, 180, 300];
  const groups = {};
  const folded = {};
  const stack = {};
  const bookSet = {};
  sigs.forEach((pages, j) => {
    const cx = CX[j];
    pages.forEach((p, i) => {
      groups[P(p)] = { x: cx - 36 + 24 * (i % 4), y: 104 + 32 * Math.floor(i / 4), s: 0.5, t: j + 1 };
      const top = i === 0;
      folded[P(p)] = { x: cx, y: 120, s: 0.9, t: j + 1, o: top ? 1 : 0 };
      stack[P(p)] = { x: 180, y: 120 - 10 * j, s: 1.4, t: j + 1, o: top ? 1 : 0 }; // видны края всех трёх тетрадей
      bookSet[P(p)] = { x: 182 + 3 * j, y: 108 + 3 * j, s: 1.6, t: j + 1, o: top ? 1 : 0 };
    });
    groups[`sig-${j}`] = { x: cx, y: 74 };
    folded[`sig-${j}`] = { x: cx, y: 76 };
  });
  const sewOn = { sew: { x: 180 - PW * 0.7 + 3, y: 110 } }; // по корешку — левому краю тетрадей
  bookSet.spine = { x: 182 - PW * 0.8 - 3, y: 111 };

  return {
    els,
    scenes: [
      {
        title: 'Ваш файл — например, 24 страницы',
        text: 'Толстую книгу не складывают одной стопкой — её собирают из тетрадей.',
        frames: [{ at: 0, set: file }],
      },
      {
        title: 'Сайт делит книгу на тетради',
        text: 'Здесь — 3 тетради по 8 страниц. В настоящей книге обычно по 12–16.',
        frames: [{ at: 0, set: groups }],
      },
      {
        title: 'Каждую тетрадь печатаете и складываете',
        text: 'Листы тетради — стопкой пополам, как маленькая брошюра.',
        frames: [{ at: 0, set: folded }],
      },
      {
        title: 'Тетради — по порядку, и сшиваете',
        text: 'Нитью по сгибам или клеем по корешку.',
        frames: [
          { at: 0, set: stack },
          { at: 1000, set: sewOn },
        ],
      },
      { title: 'Готово: книга', text: 'Страницы 1–24 идут по порядку, корешок держится крепко.', frames: [{ at: 0, set: bookSet }] },
    ],
  };
}

export const STORIES = { minibook, booklet, book };

/* ---------- показ ---------- */

const NS = 'http://www.w3.org/2000/svg';

function mk(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v);
  if (parent) parent.append(e);
  return e;
}

function makeNode(e) {
  const g = mk('g', { class: `a-el a-${e.type}${e.cover ? ' a-cover' : ''}` });
  if (e.type === 'page') {
    mk('rect', { class: 'a-bg', x: -PW / 2, y: -PH / 2, width: PW, height: PH, rx: 1.5 }, g);
    if (e.cover) mk('rect', { class: 'a-bar', x: -PW / 2 + 6, y: -PH / 2 + 8, width: PW - 12, height: 6, rx: 1 }, g);
    else if (!e.big) {
      for (let i = 0; i < 3; i++) {
        mk('rect', { class: 'a-line', x: -PW / 2 + 6, y: -PH / 2 + 7 + i * 5.5, width: i === 2 ? PW - 20 : PW - 12, height: 2.2, rx: 1.1 }, g);
      }
    }
    const t = mk('text', { class: e.big ? 'a-num a-big' : 'a-num', x: 0, y: e.big ? 0 : 11 }, g);
    t.textContent = String(e.n);
  } else if (e.type === 'label') {
    mk('text', { class: 'a-label', x: 0, y: 0 }, g).textContent = e.text;
  } else if (e.type === 'staple') {
    mk('rect', { x: -2, y: -7, width: 4, height: 14, rx: 1 }, g);
  } else if (e.type === 'spine') {
    mk('rect', { x: -4, y: -48, width: 8, height: 96, rx: 2 }, g);
  } else if (e.type === 'scissors') {
    mk('text', { x: 0, y: 0 }, g).textContent = '✂';
  } else {
    const l = e.len / 2;
    mk('line', e.dir === 'v' ? { x1: 0, y1: -l, x2: 0, y2: l } : { x1: -l, y1: 0, x2: l, y2: 0 }, g);
  }
  return g;
}

function writeState(node, s) {
  const sx = s.sx ?? s.s ?? 1;
  const sy = s.sy ?? s.s ?? 1;
  node.style.transform = `translate(${s.x}px, ${s.y}px) rotate(${s.r || 0}deg) scale(${sx}, ${sy})`;
  node.style.opacity = String(s.o ?? 1);
  if (s.t !== undefined) node.dataset.t = String(s.t);
}

const reduceMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Показать анимацию в box. key — 'minibook' | 'booklet' | 'book'.
 * Возвращает { pause(), resume(), destroy() }.
 */
export function mountHowAnim(box, key) {
  const story = STORIES[key]();
  const n = story.scenes.length;
  box.classList.add('anim');
  box.innerHTML =
    '<div class="anim-stage"></div>' +
    '<div class="anim-side" aria-hidden="true">' +
    '<p class="anim-count"></p><p class="anim-title"></p><p class="anim-text"></p>' +
    '<div class="anim-nav">' +
    '<button type="button" class="anim-btn" data-go="-1" aria-label="Предыдущий шаг">‹</button>' +
    '<span class="anim-dots"></span>' +
    '<button type="button" class="anim-btn" data-go="1" aria-label="Следующий шаг">›</button>' +
    '<button type="button" class="anim-btn anim-play"></button>' +
    '</div></div>' +
    '<ol class="sr-only"></ol>';
  const $ = (sel) => box.querySelector(sel);
  // Для чтения с экрана — все шаги списком; картинка и подписи шагов — только для глаз.
  for (const sc of story.scenes) {
    const li = document.createElement('li');
    li.textContent = `${sc.title}. ${sc.text}`;
    $('ol').append(li);
  }
  $('.anim-side').removeAttribute('aria-hidden');
  $('.anim-count').setAttribute('aria-hidden', 'true');
  $('.anim-title').setAttribute('aria-hidden', 'true');
  $('.anim-text').setAttribute('aria-hidden', 'true');

  const svg = mk('svg', { viewBox: `0 0 ${VIEW_W} ${VIEW_H}`, 'aria-hidden': 'true', class: 'a-instant' });
  $('.anim-stage').append(svg);
  const nodes = new Map();
  const states = new Map();
  for (const e of story.els) {
    const node = makeNode(e);
    svg.append(node);
    nodes.set(e.id, node);
    const s = { x: VIEW_W / 2, y: VIEW_H / 2, o: 0 };
    states.set(e.id, s);
    writeState(node, s);
  }

  const dots = story.scenes.map((sc, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'anim-dot';
    b.setAttribute('aria-label', `Шаг ${i + 1}: ${sc.title}`);
    b.addEventListener('click', () => {
      stopAuto();
      show(i);
    });
    $('.anim-dots').append(b);
    return b;
  });

  let idx = 0;
  let frameTimers = [];
  let nextTimer = null;
  let auto = !reduceMotion(); // прокручивать шаги самим
  let visible = true;
  let alive = true;

  function apply(set) {
    for (const [id, part] of Object.entries(set)) {
      const node = nodes.get(id);
      if (!node) continue;
      const prev = states.get(id);
      const s = { r: 0, s: 1, o: 1, ...part };
      states.set(id, s);
      // Подписи, скобы, линии появляются сразу на своём месте (не прилетают невидимками);
      // страницы — летят: так видно, откуда они взялись.
      if (!node.classList.contains('a-page') && prev.o === 0 && s.o !== 0) {
        node.style.transition = 'none';
        writeState(node, { ...s, o: 0 });
        node.getBoundingClientRect();
        node.style.transition = '';
      }
      writeState(node, s);
    }
  }

  function show(i) {
    frameTimers.forEach(clearTimeout);
    frameTimers = [];
    idx = (i + n) % n;
    const sc = story.scenes[idx];
    const first = sc.frames[0].set;
    // Чего нет в сцене — гаснет там, где стояло.
    for (const [id, node] of nodes) {
      if (id in first) continue;
      const s = { ...states.get(id), o: 0 };
      states.set(id, s);
      writeState(node, s);
    }
    apply(first);
    for (const f of sc.frames.slice(1)) frameTimers.push(setTimeout(() => apply(f.set), reduceMotion() ? 0 : f.at));
    $('.anim-count').textContent = `Шаг ${idx + 1} из ${n}`;
    $('.anim-title').textContent = sc.title;
    $('.anim-text').textContent = sc.text.replace(/(\d)–(\d)/g, '$1–⁠$2'); // «2–3» не рвётся на две строки
    dots.forEach((d, k) => d.classList.toggle('on', k === idx));
    schedule();
  }

  function schedule() {
    clearTimeout(nextTimer);
    nextTimer = null;
    if (!auto || !visible || !alive || (typeof document !== 'undefined' && document.hidden)) return;
    const sc = story.scenes[idx];
    const last = sc.frames[sc.frames.length - 1].at;
    nextTimer = setTimeout(() => show(idx + 1), last + HOLD);
  }

  function setPlayButton() {
    const b = $('.anim-play');
    b.textContent = auto ? '❚❚' : '▶';
    b.setAttribute('aria-label', auto ? 'Остановить показ' : 'Показать по шагам сами');
    b.title = auto ? 'Остановить' : 'Показывать по шагам';
  }
  function stopAuto() {
    auto = false;
    setPlayButton();
    schedule();
  }

  box.querySelectorAll('[data-go]').forEach((b) =>
    b.addEventListener('click', () => {
      stopAuto();
      show(idx + Number(b.dataset.go));
    }),
  );
  $('.anim-play').addEventListener('click', () => {
    auto = !auto;
    setPlayButton();
    if (auto) show(idx + 1);
    else schedule();
  });
  setPlayButton();

  // Не крутим, пока анимацию не видно (экономим батарею телефона).
  let io = null;
  if (typeof IntersectionObserver === 'function') {
    io = new IntersectionObserver((entries) => {
      visible = entries.some((en) => en.isIntersecting);
      schedule();
    });
    io.observe(box);
  }
  const onVis = () => schedule();
  document.addEventListener('visibilitychange', onVis);

  show(0);
  // Первая сцена — сразу на местах, без перелёта.
  requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.remove('a-instant')));

  return {
    pause() {
      visible = false;
      schedule();
    },
    resume() {
      visible = true;
      schedule();
    },
    destroy() {
      alive = false;
      frameTimers.forEach(clearTimeout);
      clearTimeout(nextTimer);
      if (io) io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      box.innerHTML = '';
      box.classList.remove('anim');
    },
  };
}

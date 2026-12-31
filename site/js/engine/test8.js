// Движок страницы «Тесты 8 класс»: загрузка предметов, выборка, отметка, контрольная в PDF.
import { PREDMETY, BUKVY, VSEGO_VOPROSOV } from './test8-slova.js';
import { shirina } from './shirina.js';

export { PREDMETY, BUKVY, VSEGO_VOPROSOV };

const cache = new Map();
const LOADERS = {
  fiz: () => import('./test8-fiz.js').then((m) => m.FIZ),
  him: () => import('./test8-him.js').then((m) => m.HIM),
  ist: () => import('./test8-ist.js').then((m) => m.IST),
  bio: () => import('./test8-bio.js').then((m) => m.BIO),
  geo: () => import('./test8-geo.js').then((m) => m.GEO),
  alg: () => import('./test8-alg.js').then((m) => m.ALG),
  geom: () => import('./test8-geom.js').then((m) => m.GEOM),
  rus: () => import('./test8-rus.js').then((m) => m.RUS),
  obsh: () => import('./test8-obsh.js').then((m) => m.OBSH),
};

export async function zagrPredmet(id) {
  if (!LOADERS[id]) throw new Error('Неизвестный предмет.');
  if (!cache.has(id)) cache.set(id, await LOADERS[id]());
  return cache.get(id);
}

export function peremeshat(arr, rand = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function otmetka(verno, vsego) {
  if (!vsego || vsego <= 0) return { ocenka: 0, tekst: 'Нет ответов', dolya: 0 };
  const dolya = verno / vsego;
  if (dolya >= 0.85) return { ocenka: 5, tekst: 'Отлично', dolya };
  if (dolya >= 0.7) return { ocenka: 4, tekst: 'Хорошо', dolya };
  if (dolya >= 0.5) return { ocenka: 3, tekst: 'Удовлетворительно', dolya };
  return { ocenka: 2, tekst: 'Нужно повторить тему', dolya };
}

export function sklonenieVoprosov(n) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return `${n} вопросов`;
  if (b === 1) return `${n} вопрос`;
  if (b >= 2 && b <= 4) return `${n} вопроса`;
  return `${n} вопросов`;
}

export function peremeshatVarianty(q, rand = Math.random) {
  const idx = peremeshat(q.v.map((_, i) => i), rand);
  return { ...q, v: idx.map((i) => q.v[i]), p: idx.indexOf(q.p) };
}

export function vybratVoprosy(bank, tema = 'vse', skolko = 10, rand = Math.random) {
  const pool = tema === 'vse' ? bank : bank.filter((q) => q.t === tema);
  const k = Math.max(1, Math.min(Number(skolko) || 10, pool.length));
  return peremeshat(pool, rand).slice(0, k).map((q) => peremeshatVarianty(q, rand));
}

export function variantyKontrolnoy(bank, tema = 'vse', skolko = 10, kolVar = 2, rand = Math.random) {
  const n = Math.max(1, Math.min(4, Number(kolVar) || 1));
  const varianty = [];
  // Вопросы в вариантах не повторяются, пока их хватает в теме.
  const pool = tema === 'vse' ? bank : bank.filter((q) => q.t === tema);
  const k = Math.max(1, Math.min(Number(skolko) || 10, pool.length));
  let zapas = [];
  for (let i = 0; i < n; i++) {
    if (zapas.length < k) zapas = peremeshat(pool, rand);
    varianty.push(zapas.splice(0, k).map((q) => peremeshatVarianty(q, rand)));
  }
  return varianty;
}

const perenos = (t, w, size, zhirno = false) => {
  const st = [''];
  for (const s of String(t).split(' ')) {
    const p = `${st.at(-1)} ${s}`.trim();
    if (st.at(-1) && shirina(p, size, zhirno) > w) st.push(s);
    else st[st.length - 1] = p;
  }
  return st;
};

const txt = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, sleva: true, ...o });
const lin = (x1, y1, x2, y2, lw = 0.25, c = '#888') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });

/** Собирает листы PDF для контрольной: варианты, бланк ответов и лист ответов учителя. */
export function listyKontrolnoy(predmetNazv, temaNazv, varianty) {
  const pages = [];
  const pod = temaNazv && temaNazv !== 'Всё вместе' ? `${predmetNazv}. ${temaNazv}` : predmetNazv;

  varianty.forEach((vop, vi) => {
    let cur = [
      { t: `${pod}: вариант ${vi + 1}`, x: 105, y: 17, size: 6.2, zhirno: true },
      txt('Фамилия, имя: ____________________________________   Класс: 8_____', 12, 26, 4),
      lin(12, 29, 198, 29, 0.3, '#222'),
    ];
    let y = 37;
    vop.forEach((q, qi) => {
      const qLines = perenos(`${qi + 1}. ${q.q}`, 176, 4.1, false);
      const needH = qLines.length * 5.6 + 14;
      if (y + needH > 280) {
        pages.push(cur);
        cur = [{ t: `${pod}: вариант ${vi + 1} (продолжение)`, x: 105, y: 17, size: 5.6, zhirno: true }];
        y = 28;
      }
      qLines.forEach((s, li) => cur.push(txt(s, 12, y + li * 5.5, 4.1)));
      y += qLines.length * 5.5 + 1.2;
      const colW = 86;
      const leftLines = [perenos(`${BUKVY[0]}) ${q.v[0]}`, colW, 3.8), perenos(`${BUKVY[2]}) ${q.v[2]}`, colW, 3.8)];
      const rightLines = [perenos(`${BUKVY[1]}) ${q.v[1]}`, colW, 3.8), perenos(`${BUKVY[3]}) ${q.v[3]}`, colW, 3.8)];
      const row1 = Math.max(leftLines[0].length, rightLines[0].length);
      leftLines[0].forEach((s, li) => cur.push(txt(s, 16, y + li * 5, 3.8)));
      rightLines[0].forEach((s, li) => cur.push(txt(s, 106, y + li * 5, 3.8)));
      y += row1 * 5 + 0.5;
      const row2 = Math.max(leftLines[1].length, rightLines[1].length);
      leftLines[1].forEach((s, li) => cur.push(txt(s, 16, y + li * 5, 3.8)));
      rightLines[1].forEach((s, li) => cur.push(txt(s, 106, y + li * 5, 3.8)));
      y += row2 * 5 + 3.2;
    });
    pages.push(cur);
  });

  // Лист с бланком ответов
  const blank = [
    { t: `${pod}: бланк ответов`, x: 105, y: 17, size: 6.2, zhirno: true },
    txt('Фамилия, имя: ____________________________________   Вариант: ____', 12, 27, 4),
    txt('Запиши букву верного ответа (А, Б, В или Г) в нужную клетку.', 12, 35, 4, { c: '#444' }),
  ];
  const maxN = Math.max(...varianty.map((x) => x.length));
  const cols = maxN > 12 ? 2 : 1;
  const rows = Math.ceil(maxN / cols);
  for (let c = 0; c < cols; c++) {
    const x0 = c === 0 ? 20 : 112;
    for (let r = 0; r < rows; r++) {
      const idx = c * rows + r;
      if (idx >= maxN) break;
      const ry = 46 + r * 11;
      blank.push({ d: `M${x0} ${ry}h20v9h-20Z`, m: [0, 0, 1], fill: '#f6f3e8', stroke: '#222', lw: 0.3 });
      blank.push({ d: `M${x0 + 20} ${ry}h44v9h-44Z`, m: [0, 0, 1], fill: 'none', stroke: '#222', lw: 0.3 });
      blank.push({ t: String(idx + 1), x: x0 + 10, y: ry + 6.2, size: 4.4, zhirno: true });
    }
  }
  pages.push(blank);

  // Лист ответов для учителя
  const otv = [
    { t: `${pod}: ответы`, x: 105, y: 17, size: 6.2, zhirno: true },
    txt('Верные ответы по вариантам:', 12, 28, 4.2, { c: '#444' }),
  ];
  let oy = 38;
  varianty.forEach((vop, vi) => {
    otv.push(txt(`Вариант ${vi + 1}`, 12, oy, 4.8, { zhirno: true, c: '#b30062' }));
    oy += 7;
    const str = vop.map((q, qi) => `${qi + 1}–${BUKVY[q.p]}`).join('   ');
    const lines = perenos(str, 180, 4.2, true);
    lines.forEach((s, li) => otv.push(txt(s, 12, oy + li * 6, 4.2, { zhirno: true })));
    oy += lines.length * 6 + 6;
  });
  pages.push(otv);

  return pages;
}

/** Проверка расчётных вопросов и баланса химических уравнений. */
export function proveritRaschet(c) {
  if (!c) return true;
  if (c.k === 'Qheat') return Math.abs((c.c * c.m * c.dt) / 1000 - c.ans) < 1e-6;
  if (c.k === 'mul') return Math.abs(c.a * c.b - c.ans) < 1e-6;
  if (c.k === 'div') return Math.abs(c.a / c.b - c.ans) < 1e-6;
  if (c.k === 'sum') return Math.abs(c.a + c.b - c.ans) < 1e-6;
  if (c.k === 'sub') return Math.abs(c.a - c.b - c.ans) < 1e-6;
  if (c.k === 'sum3') return Math.abs(c.a + c.b + c.c - c.ans) < 1e-6;
  if (c.k === 'avg') return Math.abs((c.a + c.b) / 2 - c.ans) < 1e-6;
  if (c.k === 'par') return Math.abs((c.a * c.b) / (c.a + c.b) - c.ans) < 1e-6;
  if (c.k === 'kpd') return Math.abs((c.a / c.q1) * 100 - c.ans) < 1e-6;
  if (c.k === 'jl') return Math.abs(c.i * c.i * c.r * c.t - c.ans) < 1e-6;
  if (c.k === 'eq') return Math.abs(c.a - c.ans) < 1e-6;
  if (c.k === 'w') return Math.abs((c.ms / (c.ms + c.mw)) * 100 - c.ans) < 1e-6;
  if (c.k === 'mr') return Math.abs(c.atoms.reduce((s, [ar, cnt]) => s + ar * cnt, 0) - c.ans) < 1e-6;
  if (c.k === 'pct') return Math.abs((c.a / c.b) * 100 - c.ans) < 0.1;
  if (c.k === 'eqbal') {
    const lk = Object.keys(c.left).sort();
    const rk = Object.keys(c.right).sort();
    return JSON.stringify(lk) === JSON.stringify(rk) && lk.every((el) => c.left[el] === c.right[el]);
  }
  if (c.k === 'ox') return c.h * 1 + c.ans + c.o * -2 === 0;
  if (c.k === 'sqrt') return Math.abs(Math.sqrt(c.a) - c.ans) < 1e-6;
  if (c.k === 'disc') return Math.abs(c.b * c.b - 4 * c.a * c.c - c.ans) < 1e-6;
  if (c.k === 'vietaSum') return Math.abs(-c.p - c.ans) < 1e-6;
  if (c.k === 'pow') return Math.abs(Math.pow(c.a, c.b) - c.ans) < 1e-6;
  if (c.k === 'perim') return Math.abs(2 * (c.a + c.b) - c.ans) < 1e-6;
  if (c.k === 'hyp') return Math.abs(Math.hypot(c.a, c.b) - c.ans) < 1e-6;
  if (c.k === 'tri') return Math.abs((c.a * c.h) / 2 - c.ans) < 1e-6;
  if (c.k === 'trap') return Math.abs(((c.a + c.b) / 2) * c.h - c.ans) < 1e-6;
  return false;
}

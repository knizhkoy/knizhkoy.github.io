// Движок страницы «Проект «Семья слов»»: рисунки, разбор, рассказ и листы А4.
import { shirina } from './shirina.js';
import { SEMI, LISHNEE_ZADANIYA } from './semslo-slova.js';

export const VIDY_RISUNKA = [
  ['derevo', 'Дерево'],
  ['cvetok', 'Цветок'],
  ['solnce', 'Солнышко'],
  ['domik', 'Домик'],
];

const NAZV_MORF = {
  p: 'приставка',
  k: 'корень',
  s: 'суффикс',
  v: 'соед. гласная',
  f: 'постфикс',
  o: 'окончание',
};

export const naytiSemju = (id) => SEMI.find((s) => s.id === id) ?? SEMI[0];

export function razobratMorf(morfStr) {
  return String(morfStr || '')
    .split('|')
    .filter(Boolean)
    .map((part) => {
      const idx = part.indexOf(':');
      return { t: part.slice(0, idx), v: part.slice(idx + 1) };
    });
}

export const slozhitMorf = (morfStr) => razobratMorf(morfStr).map((p) => p.v).join('');

export function formatMorfTekst(morfStr) {
  return razobratMorf(morfStr)
    .map((p) => {
      if (p.t === 'o' && !p.v) return 'нулевое оконч.';
      const lbl = NAZV_MORF[p.t] ?? p.t;
      return `${p.v} (${lbl})`;
    })
    .join(' + ');
}

const escHtml = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function formatMorfHtml(morfStr) {
  const parts = razobratMorf(morfStr);
  const body = parts
    .map((p) => {
      const v = escHtml(p.v);
      if (p.t === 'p') return `<b class="pr">${v}</b>`;
      if (p.t === 'k') return `<b class="ko">${v}</b>`;
      if (p.t === 's') return `<b class="su">${v}</b>`;
      if (p.t === 'o') return `<span class="ok">${v}</span>`;
      return `<span>${v}</span>`;
    })
    .join('');
  return `<span class="mz">${body}</span>`;
}

export function svoyaSemya(koren, rawText) {
  const cleanRoot = String(koren || '').trim().toLowerCase().replace(/[^а-яё-]/g, '');
  const tokens = String(rawText || '')
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const seen = new Set();
  const slova = [];
  for (const t of tokens) {
    const k = t.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    slova.push(t.slice(0, 26));
    if (slova.length >= 16) break;
  }
  const bezKornya = cleanRoot
    ? slova.filter((w) => !w.toLowerCase().includes(cleanRoot.replace(/-/g, '')))
    : [];
  return { koren: cleanRoot, slova, bezKornya };
}

export function proveritLishnee(zadanie, otvet) {
  const ok = String(otvet || '').trim().toLowerCase() === String(zadanie.otvet || '').trim().toLowerCase();
  return {
    ok,
    otvet: zadanie.otvet,
    obyas: zadanie.obyas,
  };
}

export const vseLishnie = () => LISHNEE_ZADANIYA;

// ---------- Геометрия рисунков семьи слов (в координатах mm: ширина 186, высота 156) ----------
const pathEl = (d, o = {}) => ({ d, m: [0, 0, 1], ...o });
const txtEl = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });

function fitSize(text, maxW, maxSize, minSize = 3.2) {
  let s = maxSize;
  while (s > minSize && shirina(text, s, true) > maxW) s -= 0.15;
  return Math.max(minSize, Math.round(s * 100) / 100);
}

/**
 * Построить примитивы рисунка семьи слов внутри прямоугольника (ox, oy, 186, 156).
 * cvetno = false делает контурный вариант для раскрашивания.
 */
export function risunokElem({ vid = 'derevo', koren = 'лес', slova = [], ox = 0, oy = 0, cvetno = true }) {
  const list = [];
  const words = slova.slice(0, 14).map((w) => (Array.isArray(w) ? w[0] : String(w)));
  const fill = (c) => (cvetno ? c : '#ffffff');
  const stroke = '#222222';
  const cx = ox + 93;

  // Рамка рисунка
  list.push(pathEl(`M${ox} ${oy}h186v156h-186Z`, { fill: cvetno ? '#fffdf3' : '#ffffff', stroke: '#c9c5b8', lw: 0.4 }));

  if (vid === 'derevo') {
    // Крона, ствол, табличка с корнем и облачка слов
    list.push(pathEl(`M${cx - 10} ${oy + 148}L${cx - 7} ${oy + 96}L${cx + 7} ${oy + 96}L${cx + 10} ${oy + 148}Z`, { fill: fill('#c79a6b'), stroke, lw: 0.6 }));
    // Корни дерева
    list.push(pathEl(`M${cx - 9} ${oy + 148}Q${cx - 22} ${oy + 152} ${cx - 32} ${oy + 153}`, { stroke, lw: 0.5 }));
    list.push(pathEl(`M${cx + 9} ${oy + 148}Q${cx + 22} ${oy + 152} ${cx + 32} ${oy + 153}`, { stroke, lw: 0.5 }));
    // Облако кроны
    list.push(pathEl(
      `M${cx - 78} ${oy + 64}C${cx - 86} ${oy + 30} ${cx - 48} ${oy + 8} ${cx} ${oy + 10}C${cx + 48} ${oy + 8} ${cx + 86} ${oy + 30} ${cx + 78} ${oy + 64}C${cx + 84} ${oy + 92} ${cx + 52} ${oy + 110} ${cx} ${oy + 104}C${cx - 52} ${oy + 110} ${cx - 84} ${oy + 92} ${cx - 78} ${oy + 64}Z`,
      { fill: fill('#dff3e4'), stroke, lw: 0.7 },
    ));
    // Овал с корнем внизу ствола
    list.push(pathEl(`M${cx - 24} ${oy + 132}h48v13h-48Z`, { fill: fill('#ffe27a'), stroke, lw: 0.6 }));
    const rText = `-${koren}-`;
    list.push(txtEl(rText, cx, oy + 140.5, fitSize(rText, 42, 5.4, 3.4), { c: '#222222' }));

    // Плашки со словами по 2 колонки внутри кроны + центр
    const slots = [
      [cx - 44, oy + 30], [cx + 44, oy + 30],
      [cx - 50, oy + 46], [cx, oy + 46], [cx + 50, oy + 46],
      [cx - 52, oy + 62], [cx, oy + 62], [cx + 52, oy + 62],
      [cx - 48, oy + 78], [cx, oy + 78], [cx + 48, oy + 78],
      [cx - 32, oy + 93], [cx + 32, oy + 93],
      [cx, oy + 20],
    ];
    words.forEach((w, i) => {
      const [sx, sy] = slots[i % slots.length];
      const maxW = i === 13 || i === 3 || i === 6 || i === 9 ? 40 : 42;
      const bw = Math.min(maxW, Math.max(24, shirina(w, 3.8, true) + 6));
      list.push(pathEl(`M${sx - bw / 2} ${sy - 5.2}h${bw}v9.6h${-bw}Z`, { fill: '#ffffff', stroke: '#1d7a37', lw: 0.35 }));
      list.push(txtEl(w, sx, sy + 1.1, fitSize(w, bw - 3, 3.9, 3.2), { c: '#222222' }));
    });
  } else if (vid === 'cvetok') {
    const fy = oy + 68;
    // Стебель и листья
    list.push(pathEl(`M${cx} ${fy + 22}L${cx} ${oy + 148}`, { stroke: cvetno ? '#1d7a37' : stroke, lw: 2.2 }));
    list.push(pathEl(`M${cx} ${oy + 132}Q${cx - 28} ${oy + 124} ${cx - 34} ${oy + 140}Q${cx - 14} ${oy + 144} ${cx} ${oy + 134}Z`, { fill: fill('#dff3e4'), stroke, lw: 0.5 }));
    list.push(pathEl(`M${cx} ${oy + 126}Q${cx + 28} ${oy + 118} ${cx + 34} ${oy + 134}Q${cx + 14} ${oy + 138} ${cx} ${oy + 128}Z`, { fill: fill('#dff3e4'), stroke, lw: 0.5 }));

    const n = Math.max(1, words.length);
    const rx = 58;
    const ry = 44;
    words.forEach((w, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      const px = cx + Math.cos(ang) * rx;
      const py = fy + Math.sin(ang) * ry;
      // Лепесток-линия к центру
      list.push(pathEl(`M${cx} ${fy}L${px} ${py}`, { stroke: cvetno ? '#e6a800' : stroke, lw: 0.45 }));
      const bw = Math.min(44, Math.max(26, shirina(w, 3.6, true) + 6));
      list.push(pathEl(`M${px - bw / 2} ${py - 5.2}h${bw}v9.6h${-bw}Z`, { fill: fill('#fff3c9'), stroke: '#b30062', lw: 0.35 }));
      list.push(txtEl(w, px, py + 1.1, fitSize(w, bw - 3, 3.7, 3.2), { c: '#222222' }));
    });
    // Сердцевина
    list.push(pathEl(`M${cx + 22} ${fy}A22 22 0 1 0 ${cx - 22} ${fy}A22 22 0 1 0 ${cx + 22} ${fy}Z`, { fill: fill('#ffe27a'), stroke, lw: 0.7 }));
    const rText = `-${koren}-`;
    list.push(txtEl(rText, cx, fy + 2, fitSize(rText, 36, 5.4, 3.4), { c: '#222222' }));
  } else if (vid === 'solnce') {
    const sy = oy + 76;
    const n = Math.max(1, words.length);
    words.forEach((w, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      const x1 = cx + Math.cos(ang) * 24;
      const y1 = sy + Math.sin(ang) * 22;
      const px = cx + Math.cos(ang) * 60;
      const py = sy + Math.sin(ang) * 52;
      list.push(pathEl(`M${x1} ${y1}L${px} ${py}`, { stroke: cvetno ? '#e6a800' : stroke, lw: 1.1 }));
      const bw = Math.min(44, Math.max(26, shirina(w, 3.6, true) + 6));
      list.push(pathEl(`M${px - bw / 2} ${py - 5.2}h${bw}v9.6h${-bw}Z`, { fill: fill('#fff3c9'), stroke: '#b36b00', lw: 0.35 }));
      list.push(txtEl(w, px, py + 1.1, fitSize(w, bw - 3, 3.7, 3.2), { c: '#222222' }));
    });
    list.push(pathEl(`M${cx + 23} ${sy}A23 23 0 1 0 ${cx - 23} ${sy}A23 23 0 1 0 ${cx + 23} ${sy}Z`, { fill: fill('#ffd200'), stroke, lw: 0.8 }));
    const rText = `-${koren}-`;
    list.push(txtEl(rText, cx, sy + 2, fitSize(rText, 38, 5.6, 3.4), { c: '#222222' }));
  } else {
    // Домик: крыша с корнем, стены с ровными ячейками слов
    list.push(pathEl(`M${ox + 16} ${oy + 48}L${cx} ${oy + 10}L${ox + 170} ${oy + 48}Z`, { fill: fill('#ffd9e6'), stroke, lw: 0.7 }));
    list.push(pathEl(`M${ox + 22} ${oy + 48}h142v98h-142Z`, { fill: fill('#fffdf3'), stroke, lw: 0.7 }));
    const rText = `-${koren}-`;
    list.push(txtEl(rText, cx, oy + 38, fitSize(rText, 48, 6.2, 3.6), { c: '#222222' }));
    const cols = 2;
    const rows = Math.max(1, Math.ceil(words.length / cols));
    const cellW = 62;
    const gapX = 8;
    const startX = cx - cellW - gapX / 2;
    const availH = 84;
    const stepY = Math.min(13.5, availH / rows);
    words.forEach((w, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const bx = startX + col * (cellW + gapX);
      const by = oy + 54 + row * stepY;
      const bh = Math.max(9.2, stepY - 2.4);
      list.push(pathEl(`M${bx} ${by}h${cellW}v${bh}h${-cellW}Z`, { fill: fill('#cfe3ff'), stroke: '#2a5db0', lw: 0.35 }));
      list.push(txtEl(w, bx + cellW / 2, by + bh / 2 + 1.4, fitSize(w, cellW - 5, 4.0, 3.2), { c: '#222222' }));
    });
  }

  return list;
}

const fNum = (n) => String(Math.round(n * 100) / 100);
const escXml = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function risunokSvg(opts) {
  const elems = risunokElem({ ...opts, ox: 0, oy: 0 });
  const body = elems
    .map((q) => {
      if (q.t !== undefined) {
        return `<text x="${fNum(q.x)}" y="${fNum(q.y)}" font-size="${fNum(q.size)}" text-anchor="middle" font-weight="700" fill="${q.c ?? '#222222'}">${escXml(q.t)}</text>`;
      }
      return `<path d="${q.d}" fill="${q.fill ?? 'none'}"${q.stroke ? ` stroke="${q.stroke}" stroke-width="${fNum(q.lw ?? 0.4)}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`;
    })
    .join('');
  return `<svg class="semslo-svg" viewBox="0 0 186 156" role="img" aria-label="Семья слов для корня ${escXml(opts.koren || '')}">${body}</svg>`;
}

const CHASTI = { 'сущ': 'существительные', 'прил': 'прилагательные', 'глаг': 'глаголы', 'гл': 'глаголы', 'нареч': 'наречия' };
function chastiRechi(s) {
  const est = [...new Set(s.slova.map((w) => CHASTI[String(w[1]).replace('.', '')]).filter(Boolean))];
  return est.length > 1 ? `В моей семье слов есть ${est.slice(0, -1).join(', ')} и ${est.at(-1)}.` : `Все слова моей семьи – ${est[0]}.`;
}

export function sobratRasskaz({ imya = 'Коля', klass = '3 «А»', gorod = '', semya, vid = 'derevo', slova = null, dlin = 8 }) {
  const s = semya ?? SEMI[0];
  const spisok = (slova ?? s.slova.map((w) => w[0])).slice(0, 6);
  const nazvVid = { derevo: 'дереве слов', cvetok: 'цветке', solnce: 'солнышке', domik: 'домике' }[vid] ?? 'рисунке';
  const avtor = imya.trim() || 'Я';
  const mesto = gorod.trim() ? ` из города ${gorod.trim()}` : '';
  const primery = spisok.slice(0, 4).join(', ');
  const vse = [
    `Меня зовут ${avtor}${mesto}, я учусь в классе ${klass.trim() || '3'}.`,
    `Мой проект называется «Семья слова „${s.slova[0][0]}“».`,
    `Корень -${s.koren}- означает: ${s.opisan.toLowerCase()}`,
    `На ${nazvVid} собраны родные слова: ${primery}.`,
    s.chered
      ? `В этой семье есть интересное чередование в корне: ${s.chered}.`
      : `В этой семье корень -${s.koren}- во всех словах пишется одинаково.`,
    chastiRechi(s),
    `Если запомнить этот корень, легче проверять безударные гласные в похожих словах.`,
    `Вот предложение с моей семьёй слов: ${s.predl[0]}`,
    `Важно проверить, чтобы в семью не попали лишние слова, похожие только по звучанию.`,
    `Например, слово «${s.lishnee.otvet}» сюда не подходит: ${s.lishnee.obyas.toLowerCase()}`,
    `Работать над проектом мне понравилось, потому что слова оказалось интересно сравнивать по смыслу.`,
    `Спасибо за внимание! С удовольствием отвечу на вопросы о корне -${s.koren}-.`,
  ];
  const n = [5, 8, 12].includes(Number(dlin)) ? Number(dlin) : 8;
  return vse.slice(0, n);
}

/** Проверить ширину текста в mm для заданного размера шрифта (с запасом 8%). */
export const pomeshaetsya = (tekst, size, maxW = 172) => shirina(String(tekst), size, true) * 1.08 <= maxW;

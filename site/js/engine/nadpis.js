// Буквы и цифры для вырезания: сколько выйдет листов и что на них (мм). Один расчёт для страницы, PDF и готовых наборов.
// Буква из bukvy-*.js: [ширина, контур, перемычки трафарета [x, y1, y2], верх, низ] при высоте заглавной 100.

export const NACHERTANIYA = { kruglye: 'Округлые', pechatnye: 'Печатные', shirokie: 'Широкие' };
export const VIDY = { kontur: 'Контур', cvet: 'Цветные', uzor: 'С узором', trafaret: 'Трафарет', flazhki: 'На флажках' };
/** Светлый и тёмный тон каждого цвета. */
const KRASKI = { krasnyy: ['#f0544f', '#b3262b'], oranzhevyy: ['#ff9f43', '#c96a10'], zheltyy: ['#ffd23f', '#c79500'], zelenyy: ['#5cb85c', '#2f7d32'], goluboy: ['#4aa8e0', '#1f6fa5'], siniy: ['#3f6fd1', '#22458f'], fioletovyy: ['#9b6bd3', '#643a9c'], rozovyy: ['#ff8fb8', '#cf4680'], belyy: ['#ffffff', '#2f5bb7'], zoloto: ['#e8b84a', '#a87912'], bez: ['#ffffff', '#222222'] };
export const CVETA = {
  raznye: ['Разноцветные', ['krasnyy', 'oranzhevyy', 'zheltyy', 'zelenyy', 'goluboy', 'fioletovyy', 'rozovyy']], krasnyy: ['Красные', ['krasnyy']], siniy: ['Синие', ['siniy']], goluboy: ['Голубые', ['goluboy']], zelenyy: ['Зелёные', ['zelenyy']],
  rozovyy: ['Розовые', ['rozovyy']], fioletovyy: ['Фиолетовые', ['fioletovyy']], zheltyy: ['Жёлтые', ['zheltyy']], zoloto: ['Золотые', ['zoloto']], novyygod: ['Новогодние', ['krasnyy', 'zelenyy', 'zoloto']], trikolor: ['Триколор', ['belyy', 'siniy', 'krasnyy']], bez: ['Без цвета', ['bez']],
};
export const UZORY = { raznye: 'Все подряд', goroh: 'Горошек', poloski: 'Полоски', kletka: 'Клетка', serdechki: 'Сердечки', zvyozdy: 'Звёздочки', snezhinki: 'Снежинки', konfetti: 'Конфетти' };

const f = (n) => Math.round(n * 100) / 100;
const mezhdu = (a, b) => `#${[1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('')}`;
/** Латинские буквы, которые не отличить от русских, и похожие знаки: рисунок у них общий. */
const ZAMENA = { ...Object.fromEntries([...'ABCEHKMOPTXaceopxy'].map((c, i) => [c, 'АВСЕНКМОРТХасеорху'[i]])), '–': '-', '—': '-', '−': '-', '❤': '♥', '⭐': '★', '☆': '★' };
/** Оставить знаки, которые есть в наборе: [строка, всё ли вошло]. */
export function ochistit(text, bukvy) {
  let vse = true;
  const t = [...text.replace(/\ufe0f/g, '')].map((ch) => {
    if (/\s/.test(ch)) return ' ';
    const v = ch.toUpperCase(); // строчных в наборе нет — берём заглавную
    const c = [ch, ZAMENA[ch], v, ZAMENA[v]].find((q) => bukvy[q]);
    if (!c) vse = false;
    return c ?? '';
  }).join('').replace(/ +/g, ' ').trim();
  return [t, vse];
}

const POLE = 9;
const [A, B] = [210, 297];
/** Флажки: сколько в ряд, рядов, лист лежит. */
const FLAGI = [[180, 1, 1, false], [110, 2, 1, true], [75, 2, 2, false], [0, 4, 2, true]];

/** Разложить буквы по листам. vysota — высота заглавной в мм; буква шире листа — уменьшаются все сразу. poOdnoy — каждая на своём листе. */
export function raskladka(stroka, bukvy, { vysota = 120, vid = 'kontur', poOdnoy = false } = {}) {
  if (vid === 'flazhki') {
    const [, kol, ryadov, lezha] = FLAGI.find(([ot]) => vysota >= ot);
    const [W, H] = lezha ? [B, A] : [A, B];
    const [w, h] = [(W - 2 * POLE - (kol - 1) * 4) / kol, (H - 2 * POLE - (ryadov - 1) * 4) / ryadov];
    const zagib = Math.min(15, h * 0.11);
    const z = [...stroka].map((ch) => (ch === ' ' ? '★' : ch));
    const [verh, niz] = [Math.min(0, ...z.map((ch) => bukvy[ch][3])), Math.max(100, ...z.map((ch) => bukvy[ch][4]))];
    const k = Math.min((w * 0.8) / Math.max(1, ...z.map((ch) => bukvy[ch][0])), (h * 0.8 - zagib) / (niz - verh));
    const listy = [];
    z.forEach((ch, i) => {
      const n = i % (kol * ryadov);
      if (!n) listy.push({ W, H, bukvy: [] });
      const [x, y] = [POLE + (n % kol) * (w + 4), POLE + Math.floor(n / kol) * (h + 4)];
      const seredina = y + zagib + (h * 0.88 - zagib) / 2;
      listy.at(-1).bukvy.push({ ch, n: i, k, x: x + (w - bukvy[ch][0] * k) / 2, y: seredina - ((bukvy[ch][3] + bukvy[ch][4]) / 2) * k, flag: { x, y, w, h, zagib } });
    });
    return { listy, vysota: k * 100 };
  }
  const z = [...stroka].filter((ch) => ch !== ' ');
  if (!z.length) return { listy: [], vysota: 0 };
  const shirina = Math.max(...z.map((ch) => bukvy[ch][0]));
  const [verh, niz] = [Math.min(...z.map((ch) => bukvy[ch][3])), Math.max(...z.map((ch) => bukvy[ch][4]))];
  const razlozhit = (W, H, k) => {
    const listy = [];
    const ZAZOR = Math.max(3.5, 5 * k);
    let [x, y, ryad] = [POLE, POLE, null];
    for (const [n, ch] of z.entries()) {
      const w = bukvy[ch][0] * k;
      if (!ryad || poOdnoy || x + w > W - POLE + 0.01) {
        const vysotaRyada = (niz - verh) * k;
        if (ryad) y += vysotaRyada + ZAZOR;
        if (!ryad || poOdnoy || y + vysotaRyada > H - POLE - 2 + 0.01) { listy.push({ W, H, bukvy: [] }); y = POLE; }
        [x, ryad] = [POLE, true];
      }
      listy.at(-1).bukvy.push({ ch, n, k, x, y: y - verh * k });
      x += w + ZAZOR;
    }
    // Каждый лист — по середине: поля с обеих сторон одинаковые
    for (const l of listy) {
      const ryady = Map.groupBy ? Map.groupBy(l.bukvy, (q) => q.y) : l.bukvy.reduce((m, q) => m.set(q.y, [...(m.get(q.y) ?? []), q]), new Map());
      for (const r of ryady.values()) { const kraj = r.at(-1).x + bukvy[r.at(-1).ch][0] * k; const sdvig = (W - POLE - kraj) / 2; for (const q of r) q.x += sdvig; }
      const dno = Math.max(...l.bukvy.map((q) => q.y + bukvy[q.ch][4] * k));
      const verhushka = Math.min(...l.bukvy.map((q) => q.y + bukvy[q.ch][3] * k));
      const sdvig = (H - dno - verhushka) / 2;
      for (const q of l.bukvy) q.y += sdvig;
    }
    return listy;
  };
  const masshtab = (W, H) => Math.min(vysota / 100, (W - 2 * POLE) / shirina, (H - 2 * POLE - 2) / (niz - verh));
  // Лист стоя или лёжа: буквы покрупнее, а при равном размере — где меньше листов
  const varianty = [[A, B], [B, A]].map(([W, H]) => ({ listy: razlozhit(W, H, masshtab(W, H)), vysota: masshtab(W, H) * 100 }));
  const [a, b] = varianty;
  return b.vysota > a.vysota + 1 || (b.vysota > a.vysota - 1 && b.listy.length < a.listy.length) ? b : a;
}

/* ---------- Узоры: мелкие фигуры по всей букве, лишнее срезает её край ---------- */
const SERDCE = 'M0 .9C-1 .2 -1.3 -.2 -1.300 -.5C-1.300 -.9 -1 -1.200 -.65 -1.200C-.35 -1.200 -.1 -1 0 -.7C.1 -1 .35 -1.200 .65 -1.200C1 -1.200 1.300 -.9 1.300 -.5C1.300 -.2 1 .2 0 .9Z';
const ZVEZDA = `M${Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.58 : 1.4; return `${f(r * Math.sin((i * Math.PI) / 5))} ${f(-r * Math.cos((i * Math.PI) / 5))}`; }).join('L')}Z`;
const SNEG = [0, 1, 2].map((i) => { const a = (i * Math.PI) / 3; const [c, s] = [Math.cos(a), Math.sin(a)]; const t = (x, y) => `${f(x * c - y * s)} ${f(x * s + y * c)}`; return `M${t(-1.5, 0)}L${t(1.5, 0)}M${t(1.3, 0.5)}L${t(0.8, 0)}L${t(1.3, -0.5)}M${t(-1.3, 0.5)}L${t(-0.8, 0)}L${t(-1.3, -0.5)}`; }).join('');
const VSE_UZORY = Object.keys(UZORY).slice(1);
const [BEZ, CHERN] = KRASKI.bez;
/** Рисунок поверх заливки: по цвету белый, по белому — цветной. */
const poverh = ([svet, tem]) => (svet === BEZ && tem !== CHERN ? tem : BEZ);
const KRUG = 'M-1 0C-1 -.55 -.55 -1 0 -1C.55 -1 1 -.55 1 0C1 .55 .55 1 0 1C-.55 1 -1 .55 -1 0Z';
function uzor(vid, x, y, w, h, [svet, tem], m) {
  const chto = [];
  const bel = poverh([svet, tem]);
  const setka = (sh, kak) => { for (let r = 0; r * sh * 0.86 < h + sh; r++) for (let s = 0; s * sh < w + sh * 2; s++) kak(x + s * sh - (r % 2 ? sh / 2 : 0), y + r * sh * 0.86, r * 31 + s); };
  if (vid === 'poloski') for (let s = -h; s < w; s += 8 * m) chto.push({ d: `M${f(x + s)} ${f(y + h)}L${f(x + s + h)} ${f(y)}h${f(3.6 * m)}L${f(x + s + 3.6 * m)} ${f(y + h)}Z`, fill: tem });
  else if (vid === 'kletka') {
    const [sh, t] = [9 * m, 4.5 * m];
    const pol = mezhdu(svet, tem);
    for (let s = 0; s < w; s += sh) chto.push({ d: `M${f(x + s)} ${f(y)}h${f(t)}v${f(h)}h${f(-t)}Z`, fill: pol });
    for (let s = 0; s < h; s += sh) chto.push({ d: `M${f(x)} ${f(y + s)}h${f(w)}v${f(t)}h${f(-w)}Z`, fill: pol }, { d: Array.from({ length: Math.ceil(w / sh) }, (_, i) => `M${f(x + i * sh)} ${f(y + s)}h${f(t)}v${f(t)}h${f(-t)}Z`).join(''), fill: tem });
  } else if (vid === 'goroh') setka(8.6 * m, (u, v) => chto.push({ d: KRUG, x: u, y: v, k: 2 * m, fill: bel }));
  else if (vid === 'serdechki') setka(10.5 * m, (u, v) => chto.push({ d: SERDCE, x: u, y: v, k: 2.3 * m, fill: bel }));
  else if (vid === 'zvyozdy') setka(10.5 * m, (u, v) => chto.push({ d: ZVEZDA, x: u, y: v, k: 2.1 * m, fill: bel }));
  else if (vid === 'snezhinki') setka(12.5 * m, (u, v) => chto.push({ d: SNEG, x: u, y: v, k: 2.9 * m, stroke: bel, lw: 0.75 * m }));
  else setka((tem === CHERN ? 9.5 : 7.4) * m, (u, v, i) => { const c = Object.values(KRASKI)[(i * 7 + 3) % 8][0]; if (c !== svet) chto.push(i % 3 ? { d: 'M-1 -.45H1V.45H-1Z', x: u + ((i * 13) % 5) - 2, y: v + ((i * 17) % 5) - 2, k: 1.7 * m, fill: c, a: (i * 47) % 180 } : { d: KRUG, x: u, y: v, k: 1.2 * m, fill: c }); });
  if (tem === CHERN) return vid === 'kletka' ? chto.filter((q) => q.fill !== tem).map((q) => ({ ...q, fill: undefined, stroke: tem, lw: 0.3 })) : chto.map((q) => ({ ...q, fill: q.fill && BEZ, stroke: tem, lw: 0.3 }));
  return chto;
}

/** Адрес сайта мелко в углу листа. */
export const adres = (bukvy, W, H) => { let x = W - 32; return [...'КНИЖКОЙ.РФ'].map((ch) => { const q = { d: bukvy[ch][1], x, y: H - 7.5, k: 0.02, fill: '#888888' }; x += (bukvy[ch][0] + 14) * 0.02; return q; }); };

/**
 * Что нарисовать на листе: { d, x, y, k, a, fill, stroke, lw, dash } — путь со сдвигом, размером и поворотом, { klip, vnutri } — фигуры, обрезанные по букве.
 */
export function figury({ W, H, bukvy: list }, bukvy, { vid = 'kontur', cvet = 'raznye', uzor: risunok = 'goroh', podpis = true } = {}) {
  const chto = [];
  const nabor = CVETA[cvet][1].map((c) => KRASKI[c]);
  for (const { ch, n, k, x, y, flag } of list) {
    const [w, d, m, y1, y2] = bukvy[ch];
    const [svet, tem] = nabor[n % nabor.length];
    const b = { d, x, y, k };
    if (vid === 'flazhki') {
      const { x: u, y: v, w: s, h, zagib } = flag;
      const put = `M${f(u)} ${f(v)}h${f(s)}v${f(h)}l${f(-s / 2)} ${f(-h * 0.1)}l${f(-s / 2)} ${f(h * 0.1)}Z`;
      chto.push({ d: put, fill: svet, stroke: tem, lw: 0.5 }, { d: `M${f(u)} ${f(v + zagib)}h${f(s)}`, stroke: svet === BEZ ? '#999999' : '#ffffff', lw: svet === BEZ ? 0.4 : 0.7, dash: [3, 2.2] }, { ...b, fill: poverh([svet, tem]), stroke: tem, lw: 0.5 });
    } else if (vid === 'kontur') chto.push({ ...b, fill: '#ffffff', stroke: '#222222', lw: Math.min(0.9, 0.35 + k * 0.35) });
    else if (vid === 'cvet') chto.push({ ...b, fill: svet, stroke: tem, lw: Math.min(0.8, 0.3 + k * 0.3) });
    else if (vid === 'uzor') chto.push({ ...b, fill: svet }, { klip: b, vnutri: uzor(risunok === 'raznye' ? VSE_UZORY[n % VSE_UZORY.length] : risunok, x, y + y1 * k, w * k, (y2 - y1) * k, [svet, tem], Math.max(0.42, Math.min(1.5, k / 1.1))) }, { ...b, stroke: tem, lw: Math.min(0.9, 0.35 + k * 0.35) });
    else { chto.push({ ...b, fill: '#c9c9c9', stroke: '#222222', lw: Math.min(0.7, 0.3 + k * 0.25) }); for (const [cx, a, e] of m) { const s = Math.max(5 / k, 7.5); chto.push({ d: `M${f(x + (cx - s / 2) * k)} ${f(y + a * k)}V${f(y + e * k)}M${f(x + (cx + s / 2) * k)} ${f(y + a * k)}V${f(y + e * k)}`, stroke: '#222222', lw: Math.min(0.7, 0.3 + k * 0.25), klip: b }, { d: `M${f(x + (cx - s / 2) * k)} ${f(y + a * k)}h${f(s * k)}V${f(y + e * k)}h${f(-s * k)}Z`, fill: '#ffffff' }); } }
  }
  return podpis ? [...chto, ...adres(bukvy, W, H)] : chto;
}

let nomer = 0;
/** Те же фигуры разметкой SVG. */
export const vSvg = (chto) => chto.map((q) => {
  const mesto = ({ x, y, k, a }) => (x === undefined ? '' : ` transform="translate(${f(x)} ${f(y)})${a ? ` rotate(${a})` : ''} scale(${Math.round(k * 1e4) / 1e4})"`);
  const put = (p) => `<path d="${p.d}"${mesto(p)} fill="${p.fill ?? 'none'}"${p.stroke ? ` stroke="${p.stroke}" stroke-width="${f(p.lw / (p.k ?? 1))}" stroke-linejoin="round" stroke-linecap="round"${p.dash ? ` stroke-dasharray="${p.dash.join(' ')}"` : ''}` : ''}/>`;
  if (!q.klip) return put(q);
  const id = `klip-${nomer++}`;
  return `<clipPath id="${id}"><path d="${q.klip.d}"${mesto(q.klip)}/></clipPath><g clip-path="url(#${id})">${(q.vnutri ?? [q]).map(put).join('')}</g>`;
}).join('');

/** Ряды слов, вписанные в прямоугольник: для картинок. */
export function stolbik(ryady, bukvy, w, h) {
  const shir = (s) => [...s].reduce((n, ch) => n + (ch === ' ' ? 45 : bukvy[ch][0] + 9), -9);
  const vys = ryady.map((s) => { const z = [...s].filter((c) => c !== ' ').map((c) => bukvy[c]); return [Math.min(...z.map((q) => q[3])), Math.max(...z.map((q) => q[4]))]; });
  const k = Math.min(w / Math.max(...ryady.map(shir)), h / vys.reduce((n, [a, b]) => n + b - a + 14, -14));
  let y = (h - vys.reduce((n, [a, b]) => n + b - a + 14, -14) * k) / 2;
  let n = 0;
  const out = [];
  ryady.forEach((s, i) => {
    let x = (w - shir(s) * k) / 2;
    for (const ch of s) { if (ch === ' ') { x += 45 * k; continue; } out.push({ ch, n: n++, k, x, y: y - vys[i][0] * k }); x += (bukvy[ch][0] + 9) * k; }
    y += (vys[i][1] - vys[i][0] + 14) * k;
  });
  return out;
}

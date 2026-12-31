// Движок страницы «Правила баскетбола»: без DOM, чистые функции и разборы для тренажёра.
import { SLUCHAI, TIPY_SLUCHAEV, VOPROSY_TRENAZHER, ZHESTY, ZONY } from './basket-slova.js';

export { ZONY, SLUCHAI, TIPY_SLUCHAEV, ZHESTY, VOPROSY_TRENAZHER };

export const PLOSHCHADKA = {
  dlina: 28,
  shirina: 15,
  kolcoVysota: 3.05,
  kolcoDiametr: 450,
  dugaRadius: 6.75,
  dugaUgol: 6.60,
  shtrafLiniya: 5.80,
  kraskaShirina: 4.90,
  centrRadius: 1.80,
  shchitShirina: 1.80,
  shchitVysota: 1.05,
  liniyaShirina: 0.05,
  polukrugRadius: 1.25,
};

export const naytiZonu = (id) => ZONY.find((z) => z.id === id) ?? ZONY[0];

export const filtrSluchaev = (tip = 'vse') => (tip === 'vse' ? SLUCHAI : SLUCHAI.filter((x) => x.tip === tip));

export const naytiSluchay = (id) => SLUCHAI.find((x) => x.id === Number(id)) ?? SLUCHAI[0];

// Табло игры 4 × 10 мин (овертайм 5 мин)
export const novoeTablo = () => ({
  a: 0,
  b: 0,
  folA: 0,
  folB: 0,
  chetvert: 1,
  vremya: 600,
  istoriya: [],
});

const kopiya = (s) => ({
  a: s.a,
  b: s.b,
  folA: s.folA,
  folB: s.folB,
  chetvert: s.chetvert,
  vremya: s.vremya,
});

export const izmenitOchki = (s, komanda, delta) => {
  const d = Number(delta);
  if (![1, 2, 3].includes(d)) return s;
  const k = komanda === 'b' ? 'b' : 'a';
  const nov = { ...s, istoriya: [...s.istoriya, kopiya(s)] };
  nov[k] += d;
  return nov;
};

export const izmenitFol = (s, komanda) => {
  const k = komanda === 'b' ? 'folB' : 'folA';
  const nov = { ...s, istoriya: [...s.istoriya, kopiya(s)] };
  nov[k] += 1;
  return nov;
};

export const sleduyushchayaChetvert = (s) => {
  const ch = s.chetvert + 1;
  return {
    ...s,
    chetvert: ch,
    folA: 0,
    folB: 0,
    vremya: ch > 4 ? 300 : 600,
    istoriya: [...s.istoriya, kopiya(s)],
  };
};

export const otmenit = (s) => {
  if (!s.istoriya.length) return s;
  const last = s.istoriya[s.istoriya.length - 1];
  return { ...last, istoriya: s.istoriya.slice(0, -1) };
};

export const formatVremya = (sec) => {
  const t = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(t / 60);
  const c = t % 60;
  return `${String(m).padStart(2, '0')}:${String(c).padStart(2, '0')}`;
};

export const nazvanieChetverti = (ch) => (ch <= 4 ? `${ch}-я четверть` : `Овертайм ${ch - 4}`);

export const statusFolov = (fol) => (fol >= 5 ? 'бонус: 2 штрафных' : fol === 4 ? 'лимит (след. – штрафные)' : `до бонуса ещё ${5 - fol}`);

// Тренажёр (trenazher.js)
const escHtml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const peremeshat = (items, rand = Math.random) => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const vzyatVoprosy = (tema = 'vse', kolvo = 10, rand = Math.random) => {
  const baza = tema === 'vse' ? VOPROSY_TRENAZHER : VOPROSY_TRENAZHER.filter((q) => q[0] === tema);
  const n = Math.min(Math.max(1, Number(kolvo) || 10), baza.length);
  return peremeshat(baza, rand).slice(0, n);
};

// Выделяем ключевое слово для фразы тренажёра в <p class="mr-fraza">
const vydelitVopros = (t) => {
  const s = escHtml(t);
  const slova = ['FIBA', '28', '3,05', '6,75', '5,80', '1,80', '24', '14', '8', '5', '3', '1', '2', '3 × 3', 'пробежка', 'двойное ведение', 'фол', 'овертайм', 'четверть', 'аутом', 'пронос', 'центральная', 'Джеймс Нейсмит'];
  for (const w of slova) {
    const idx = s.indexOf(w);
    if (idx >= 0) {
      return `${s.slice(0, idx)}<mark>${w}</mark>${s.slice(idx + w.length)}`;
    }
  }
  return s;
};

export const shagTrenazhera = (d, rand = Math.random) => {
  if (d.k) return null;
  const [, vopros, varianty, poyasnenie] = d.q;
  const v = peremeshat(
    varianty.map((t, i) => ({
      t: escHtml(t),
      verno: i === 0,
      h: i === 0 ? '' : poyasnenie,
    })),
    rand,
  );
  return {
    pole: `<p class="mr-fraza">${vydelitVopros(vopros)}</p>`,
    vopros: 'Выберите верный ответ:',
    v,
  };
};

export const kartaTrenazhera = (q) => {
  const [, , varianty, poyasnenie] = q;
  return `<p class="sk-itogo"><b>${escHtml(varianty[0])}</b></p><p>${escHtml(poyasnenie)}</p>`;
};

export const imyaTrenazhera = (q) => `${escHtml(q[1])} <b>${escHtml(q[2][0])}</b>`;

// Простые SVG-фигурки для 12 жестов судьи (viewBox 0 0 80 96)
export function risunokZhesta(kod) {
  const head = '<circle cx="40" cy="20" r="7" fill="#fff" stroke="#121212" stroke-width="2.5"/>';
  const body = '<line x1="40" y1="27" x2="40" y2="57" stroke="#121212" stroke-width="3" stroke-linecap="round"/><line x1="40" y1="57" x2="31" y2="82" stroke="#121212" stroke-width="2.8" stroke-linecap="round"/><line x1="40" y1="57" x2="49" y2="82" stroke="#121212" stroke-width="2.8" stroke-linecap="round"/>';
  const ruki = {
    stop: '<line x1="40" y1="33" x2="26" y2="49" stroke="#121212" stroke-width="2.6" stroke-linecap="round"/><line x1="40" y1="33" x2="54" y2="12" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/><path d="M51 11 L51 5 M54 11 L54 4 M57 11 L57 5 M49 12 L47 8 M59 12 L61 8" stroke="#b30062" stroke-width="1.6" stroke-linecap="round"/>',
    fol: '<line x1="40" y1="33" x2="26" y2="49" stroke="#121212" stroke-width="2.6" stroke-linecap="round"/><line x1="40" y1="33" x2="54" y2="13" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/><circle cx="54" cy="10" r="4" fill="#b30062"/>',
    start: '<line x1="40" y1="33" x2="26" y2="49" stroke="#121212" stroke-width="2.6" stroke-linecap="round"/><line x1="40" y1="33" x2="62" y2="26" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/><path d="M63 31 L63 45 M59 41 L63 45 L67 41" fill="none" stroke="#b30062" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    ochko1: '<line x1="40" y1="33" x2="26" y2="49" stroke="#121212" stroke-width="2.6" stroke-linecap="round"/><line x1="40" y1="33" x2="56" y2="18" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/><line x1="56" y1="18" x2="56" y2="8" stroke="#b30062" stroke-width="2.2" stroke-linecap="round"/>',
    ochko2: '<line x1="40" y1="33" x2="26" y2="49" stroke="#121212" stroke-width="2.6" stroke-linecap="round"/><line x1="40" y1="33" x2="56" y2="18" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/><path d="M54 18 L52 8 M58 18 L60 8" stroke="#b30062" stroke-width="2.1" stroke-linecap="round"/>',
    ochko3: '<line x1="40" y1="33" x2="22" y2="14" stroke="#b30062" stroke-width="2.6" stroke-linecap="round"/><line x1="40" y1="33" x2="58" y2="14" stroke="#b30062" stroke-width="2.6" stroke-linecap="round"/><path d="M19 13 L17 6 M22 13 L22 5 M25 13 L27 6 M55 13 L53 6 M58 13 L58 5 M61 13 L63 6" stroke="#b30062" stroke-width="1.6" stroke-linecap="round"/>',
    otmena: '<line x1="40" y1="33" x2="56" y2="47" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/><line x1="40" y1="33" x2="24" y2="47" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/><path d="M22 44 L16 40 M58 44 L64 40" stroke="#b30062" stroke-width="1.8" stroke-linecap="round"/><line x1="25" y1="42" x2="55" y2="38" stroke="#b30062" stroke-width="1.5" stroke-dasharray="3 2"/>',
    probezhka: '<line x1="40" y1="33" x2="28" y2="41" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/><line x1="40" y1="33" x2="52" y2="41" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/><circle cx="34" cy="41" r="3" fill="#b30062"/><circle cx="46" cy="41" r="3" fill="#b30062"/><path d="M29 36 A12 8 0 0 1 51 36" fill="none" stroke="#b30062" stroke-width="1.8" stroke-linecap="round"/><path d="M51 46 A12 8 0 0 1 29 46" fill="none" stroke="#b30062" stroke-width="1.8" stroke-linecap="round"/>',
    dvoynoe: '<line x1="40" y1="33" x2="24" y2="42" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/><line x1="40" y1="33" x2="56" y2="42" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/><path d="M24 45 L24 55 M21 52 L24 55 L27 52 M56 54 L56 44 M53 47 L56 44 L59 47" fill="none" stroke="#b30062" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    tri: '<line x1="40" y1="33" x2="26" y2="49" stroke="#121212" stroke-width="2.6" stroke-linecap="round"/><line x1="40" y1="33" x2="62" y2="33" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/><path d="M64 31 L71 27 M64 33 L73 33 M64 35 L71 39" stroke="#b30062" stroke-width="1.8" stroke-linecap="round"/>',
    pyat: '<line x1="40" y1="33" x2="26" y2="49" stroke="#121212" stroke-width="2.6" stroke-linecap="round"/><line x1="40" y1="33" x2="60" y2="27" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/><path d="M61 24 L65 18 M62 25 L69 22 M62 27 L70 27 M62 29 L69 32 M61 30 L65 36" stroke="#b30062" stroke-width="1.6" stroke-linecap="round"/>',
    smena: '<line x1="40" y1="33" x2="49" y2="45" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/><line x1="40" y1="33" x2="31" y2="45" stroke="#b30062" stroke-width="2.8" stroke-linecap="round"/><line x1="30" y1="38" x2="50" y2="46" stroke="#b30062" stroke-width="2.2" stroke-linecap="round"/><line x1="50" y1="38" x2="30" y2="46" stroke="#b30062" stroke-width="2.2" stroke-linecap="round"/>',
  };
  return `<svg viewBox="0 0 80 90" width="80" height="90" aria-hidden="true">${head}${body}${ruki[kod] ?? ruki.stop}</svg>`;
}

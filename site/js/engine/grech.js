// Движок страницы «Греческий алфавит»: поиск, справка по букве и банк заданий (больше 90 вопросов).
import { BUKVY, KONEC_SIGMA, POHOZHIE } from './grech-slova.js';

export const VSE_ZNAKI = [...BUKVY, KONEC_SIGMA];
export const PREDMETY = ['все', 'математика', 'физика', 'химия', 'астрономия'];

const norm = (s) => String(s ?? '').trim().toLowerCase().replace(/ё/g, 'е');

export function naytiBukvu(k) {
  if (!k) return BUKVY[0];
  const s = String(k);
  return (
    VSE_ZNAKI.find((b) => b.key === s || b.small === s) ||
    VSE_ZNAKI.find((b) => b.big === s || (b.final && b.final === s) || norm(b.name) === norm(s)) ||
    null
  );
}

export function poiskBukv(zapros = '', predmet = 'все') {
  const q = norm(zapros);
  const p = norm(predmet);
  return BUKVY.filter((b) => {
    const okP = !p || p === 'все' || b.predmety.includes(p);
    if (!okP) return false;
    if (!q) return true;
    const hay = norm(`${b.name} ${b.alt} ${b.big} ${b.small} ${b.final || ''} ${b.short} ${b.science} ${b.sound}`);
    return hay.includes(q);
  });
}

export function chislomGrech(n) {
  const x = Number(n);
  if (!Number.isInteger(x) || x < 1 || x > 999) return '';
  const sot = ['', 'Ρ', 'Σ', 'Τ', 'Υ', 'Φ', 'Χ', 'Ψ', 'Ω', 'Ϡ'];
  const des = ['', 'Ι', 'Κ', 'Λ', 'Μ', 'Ν', 'Ξ', 'Ο', 'Π', 'Ϙ'];
  const ed = ['', 'Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ϛ', 'Ζ', 'Η', 'Θ'];
  return `${sot[Math.floor(x / 100)]}${des[Math.floor((x % 100) / 10)]}${ed[x % 10]}ʹ`;
}

const pickOthers = (correct, pool, count, seed) => {
  const out = [];
  let i = seed % pool.length;
  let guard = 0;
  while (out.length < count && guard < pool.length * 3) {
    const item = pool[i % pool.length];
    if (item !== correct && !out.includes(item)) out.push(item);
    i += 3;
    guard++;
  }
  return out;
};

const putOptions = (verno, wrongs, hint, seed) => {
  const list = [
    { t: verno, verno: true, h: '' },
    ...wrongs.map((t) => ({ t, verno: false, h: hint })),
  ];
  const shift = seed % list.length;
  return list.slice(shift).concat(list.slice(0, shift));
};

// Собираем >= 90 разных вопросов:
// 24 (название) + 24 (строчная -> заглавная) + 20 (обозначение) + 18 (порядок) + 10 (похожие) = 96 вопросов.
export function sobratVoprosy() {
  const Q = [];
  const names = BUKVY.map((b) => b.name);
  const bigs = BUKVY.map((b) => b.big);
  const shorts = BUKVY.map((b) => b.short);

  // 1. Название буквы (24 вопроса)
  BUKVY.forEach((b, i) => {
    const wrongs = pickOthers(b.name, names, 3, i * 5 + 2);
    Q.push({
      id: `name-${b.key}`,
      tip: 'название',
      bukva: `${b.big} ${b.small}`,
      vopros: 'Как называется эта греческая буква?',
      verno: b.name,
      v: putOptions(b.name, wrongs, `Эта буква называется «${b.name}» (${b.n}-я в алфавите).`, i),
      poyasnenie: `${b.big} ${b.small} – ${b.name}, звук [${b.sound}], ${b.n}-я буква алфавита.`,
    });
  });

  // 2. Строчная к заглавной (24 вопроса)
  BUKVY.forEach((b, i) => {
    const wrongs = pickOthers(b.big, bigs, 3, i * 7 + 1);
    Q.push({
      id: `pair-${b.key}`,
      tip: 'пара',
      bukva: b.small,
      vopros: 'Выберите заглавную пару для этой строчной буквы.',
      verno: b.big,
      v: putOptions(b.big, wrongs, `Строчная «${b.small}» (${b.name}) относится к заглавной «${b.big}».`, i + 1),
      poyasnenie: `Пара: ${b.big} ${b.small} (${b.name}).`,
    });
  });

  // 3. Что обозначает в школе и науке (20 вопросов)
  const scienceList = BUKVY.filter((b) => !['omicron', 'iota', 'upsilon', 'zeta'].includes(b.key));
  scienceList.forEach((b, i) => {
    const wrongs = pickOthers(b.short, shorts, 3, i * 4 + 3);
    Q.push({
      id: `sci-${b.key}`,
      tip: 'обозначение',
      bukva: `${b.big} ${b.small}`,
      vopros: 'Что чаще всего обозначает эта буква в школе и науке?',
      verno: b.short,
      v: putOptions(b.short, wrongs, `«${b.big} ${b.small}» (${b.name}) – это «${b.short}».`, i + 2),
      poyasnenie: `${b.name}: ${b.science}.`,
    });
  });

  // 4. Порядок в алфавите (18 вопросов)
  for (let i = 0; i < 18; i++) {
    const b = BUKVY[i];
    const next = BUKVY[i + 1];
    const wrongs = pickOthers(next.name, names.filter((x) => x !== b.name), 3, i * 5 + 4);
    Q.push({
      id: `ord-${b.key}`,
      tip: 'порядок',
      bukva: `${b.big} ${b.small}`,
      vopros: `Какая буква идёт сразу после «${b.name}» (${b.n}-й)?`,
      verno: next.name,
      v: putOptions(next.name, wrongs, `После «${b.name}» идёт «${next.name}» (${next.n}-я).`, i + 3),
      poyasnenie: `Порядок: ${b.n}) ${b.big} ${b.small} (${b.name}) → ${next.n}) ${next.big} ${next.small} (${next.name}).`,
    });
  }

  // 5. Похожие буквы (10 вопросов)
  const lookChoices = [
    ['ν', 'v', 'υ', 'у'],
    ['ρ', 'р', 'p', 'b'],
    ['ω', 'w', 'ш', 'м'],
    ['η', 'n', 'п', 'h'],
    ['μ', 'u', 'и', 'м'],
    ['κ', 'k', 'к', 'х'],
    ['χ', 'x', 'х', 'у'],
    ['Β', 'В', 'B', 'Б'],
    ['Ρ', 'Р', 'P', 'Ь'],
    ['Η', 'Н', 'H', 'И'],
  ];
  POHOZHIE.forEach(([gr, lat, desc], i) => {
    const pool = lookChoices[i] || [gr, lat, 'α', 'β'];
    const wrongs = pool.filter((x) => x !== gr).slice(0, 3);
    while (wrongs.length < 3) wrongs.push(['α', 'δ', 'λ'][wrongs.length]);
    Q.push({
      id: `look-${i + 1}`,
      tip: 'похожие',
      bukva: `${gr} / ${lat}`,
      vopros: 'Какой из этих двух знаков – греческая буква из пары?',
      verno: gr,
      v: putOptions(gr, wrongs, desc, i),
      poyasnenie: desc,
    });
  });

  return Q;
}

export const VOPROSY = sobratVoprosy();

export function vzyatGrech(tip = 'все', skolko = 10, rand = Math.random) {
  const base = tip === 'все' ? [...VOPROSY] : VOPROSY.filter((q) => q.tip === tip);
  const a = [...base];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, Math.min(skolko, a.length));
}

export { BUKVY, KONEC_SIGMA, POHOZHIE };

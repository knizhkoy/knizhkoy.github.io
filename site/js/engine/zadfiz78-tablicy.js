// Таблицы физических величин для 7–8 классов, имена и общие помощники.
// В школьных задачах принято g = 10 Н/кг.

export const G = 10;
export const KLASSY = [7, 8];
export const IMENA = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];

export const EDINICY = [
  ['м/с', 'м/с'],
  ['км/ч', 'км/ч'],
  ['м', 'м'],
  ['см', 'см'],
  ['км', 'км'],
  ['с', 'с'],
  ['ч', 'ч'],
  ['кг', 'кг'],
  ['г', 'г'],
  ['кг/м³', 'кг/м³'],
  ['г/см³', 'г/см³'],
  ['Н', 'Н'],
  ['кН', 'кН'],
  ['Н/м', 'Н/м'],
  ['Па', 'Па'],
  ['кПа', 'кПа'],
  ['Дж', 'Дж'],
  ['кДж', 'кДж'],
  ['МДж', 'МДж'],
  ['Вт', 'Вт'],
  ['кВт', 'кВт'],
  ['%', '%'],
  ['Н·м', 'Н·м'],
  ['°C', '°C'],
  ['А', 'А'],
  ['В', 'В'],
  ['Ом', 'Ом'],
  ['Кл', 'Кл'],
  ['дптр', 'дптр'],
  ['м²', 'м²'],
  ['см²', 'см²'],
  ['м³', 'м³'],
  ['л', 'л'],
  ['мм²', 'мм²'],
  ['г/м³', 'г/м³'],
  ['мл', 'мл'],
  ['°', '°'],
  ['Дж/(кг·°C)', 'Дж/(кг·°C)'],
  ['кДж/кг', 'кДж/кг'],
  ['МДж/кг', 'МДж/кг'],
  ['Ом·мм²/м', 'Ом·мм²/м'],
  ['', 'без единицы'],
];

// Плотности твёрдых тел и жидкостей (кг/м³) – школьные округлённые значения
export const PLOTNOSTI_TVERD = [
  { name: 'золото', ro: 19300 },
  { name: 'свинец', ro: 11300 },
  { name: 'серебро', ro: 10500 },
  { name: 'медь', ro: 8900 },
  { name: 'латунь', ro: 8500 },
  { name: 'сталь', ro: 7800 },
  { name: 'железо', ro: 7800 },
  { name: 'чугун', ro: 7000 },
  { name: 'алюминий', ro: 2700 },
  { name: 'стекло', ro: 2500 },
  { name: 'бетон', ro: 2300 },
  { name: 'гранит', ro: 2600 },
  { name: 'мрамор', ro: 2700 },
  { name: 'лёд', ro: 900 },
  { name: 'дуб (сухой)', ro: 700 },
  { name: 'сосна (сухая)', ro: 400 },
  { name: 'пробка', ro: 240 },
];

export const PLOTNOSTI_ZHIDK = [
  { name: 'ртуть', ro: 13600 },
  { name: 'мёд', ro: 1350 },
  { name: 'глицерин', ro: 1260 },
  { name: 'морская вода', ro: 1030 },
  { name: 'молоко', ro: 1030 },
  { name: 'вода', ro: 1000 },
  { name: 'масло подсолнечное', ro: 930 },
  { name: 'керосин', ro: 800 },
  { name: 'спирт', ro: 800 },
  { name: 'бензин', ro: 710 },
];

// Удельная теплоёмкость c, Дж/(кг·°C)
export const TEPLOEMKOST = [
  { name: 'вода', c: 4200 },
  { name: 'спирт', c: 2500 },
  { name: 'лёд', c: 2100 },
  { name: 'керосин', c: 2100 },
  { name: 'масло подсолнечное', c: 1700 },
  { name: 'алюминий', c: 920 },
  { name: 'кирпич', c: 880 },
  { name: 'стекло', c: 840 },
  { name: 'чугун', c: 540 },
  { name: 'сталь', c: 500 },
  { name: 'железо', c: 460 },
  { name: 'медь', c: 400 },
  { name: 'латунь', c: 400 },
  { name: 'олово', c: 230 },
  { name: 'свинец', c: 140 },
];

// Удельная теплота плавления λ, Дж/кг и температура плавления tпл, °C
export const PLAVLENIE = [
  { name: 'алюминий', lam: 390000, t: 660 },
  { name: 'лёд', lam: 340000, t: 0 },
  { name: 'железо', lam: 270000, t: 1539 },
  { name: 'медь', lam: 210000, t: 1085 },
  { name: 'серебро', lam: 87000, t: 962 },
  { name: 'олово', lam: 59000, t: 232 },
  { name: 'свинец', lam: 25000, t: 327 },
];

// Удельная теплота парообразования L, Дж/кг и температура кипения tкип, °C
export const PAROOBRAZ = [
  { name: 'вода', L: 2300000, t: 100 },
  { name: 'спирт', L: 900000, t: 78 },
  { name: 'эфир', L: 400000, t: 35 },
  { name: 'ртуть', L: 300000, t: 357 },
];

// Удельная теплота сгорания топлива q, Дж/кг
export const SGORANIE = [
  { name: 'бензин', q: 46000000 },
  { name: 'природный газ', q: 44000000 },
  { name: 'керосин', q: 46000000 },
  { name: 'нефть', q: 44000000 },
  { name: 'спирт', q: 27000000 },
  { name: 'каменный уголь', q: 27000000 },
  { name: 'торф', q: 14000000 },
  { name: 'сухие дрова', q: 10000000 },
];

// Плотность насыщенного водяного пара (г/м³) при заданной температуре (°C)
export const NAS_PAR = [
  { t: 0, ro: 4.8 },
  { t: 5, ro: 6.8 },
  { t: 10, ro: 9.4 },
  { t: 12, ro: 10.7 },
  { t: 15, ro: 12.8 },
  { t: 18, ro: 15.4 },
  { t: 20, ro: 17.3 },
  { t: 22, ro: 19.4 },
  { t: 25, ro: 23.0 },
  { t: 28, ro: 27.2 },
  { t: 30, ro: 30.3 },
];

// Удельное электрическое сопротивление ρ, Ом·мм²/м
export const UDEL_SOPR = [
  { name: 'серебро', ro: 0.016 },
  { name: 'медь', ro: 0.017 },
  { name: 'золото', ro: 0.024 },
  { name: 'алюминий', ro: 0.028 },
  { name: 'вольфрам', ro: 0.055 },
  { name: 'железо', ro: 0.1 },
  { name: 'свинец', ro: 0.21 },
  { name: 'никелин', ro: 0.4 },
  { name: 'манганин', ro: 0.43 },
  { name: 'константан', ro: 0.5 },
  { name: 'нихром', ro: 1.1 },
];

export const TABLICY = {
  plotnostiTverd: PLOTNOSTI_TVERD,
  plotnostiZhidk: PLOTNOSTI_ZHIDK,
  teploemkost: TEPLOEMKOST,
  plavlenie: PLAVLENIE,
  paroobraz: PAROOBRAZ,
  sgoranie: SGORANIE,
  nasPar: NAS_PAR,
  udelSopr: UDEL_SOPR,
};

/** Детерминированный генератор псевдослучайных чисел (mulberry32). */
export function prng(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const vybrat = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];
export const cel = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));

/** Форматирует число по-русски: неразрывный пробел для тысяч, запятая для дроби. */
export function fmt(val, maxDec = 2) {
  if (!Number.isFinite(val)) return '0';
  const r = Number(val.toFixed(maxDec));
  const neg = r < 0;
  const abs = Math.abs(r);
  const [intPart, decPart] = String(abs).split('.');
  const withSpaces = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const s = decPart ? `${withSpaces},${decPart}` : withSpaces;
  return neg ? `−${s}` : s;
}

/** Проверяет, является ли число точным до maxDec знаков. */
export function tochnoe(val, maxDec = 3) {
  return Math.abs(val - Number(val.toFixed(maxDec))) < 1e-9;
}

/** Формат знака равенства: = для точного, ≈ для округлённого. */
export function znakRavno(val, maxDec = 2) {
  return tochnoe(val, maxDec) ? '=' : '≈';
}

/** Склонение существительного для целого числа n. */
export function skl(n, one, two, five) {
  const k = Math.abs(Math.trunc(n)) % 100;
  if (k >= 11 && k <= 19) return five;
  const m = k % 10;
  if (m === 1) return one;
  if (m >= 2 && m <= 4) return two;
  return five;
}

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/** Неразрывный пробел между числом и единицей и в разрядах тысяч. */
export const nerazryv = (s) => String(s ?? '')
  .replace(/(^|[\s(])([gρqcλLμ]) = (?=\d)/g, '$1$2\u00a0=\u00a0') // «ρ = 930» не разрывать
  .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0')
  .replace(/(\d) (?=(?:кг|г|м|см|мм|км|с|ч|мин|Н|кН|Па|кПа|Дж|кДж|МДж|Вт|кВт|А|мА|В|Ом|Кл|дптр|л|мл)(?![а-яёА-ЯЁ])|%|°|м²|м³|см²|см³|мм²)/g, '$1\u00a0');

const DO = ['целых', 'десятых', 'сотых', 'тысячных'];

/** Общая сборка задачи: оговорки про g и округление, знак ≈, неразрывные пробелы. */
export function sobratZadachu(klass, meta) {
  const dec = meta.dec ?? 2;
  const tochno = tochnoe(meta.otvetChislo, dec);
  let uslovie = meta.uslovie;
  if (meta.dano.includes('g = 10 Н/кг') && !uslovie.includes('g = 10')) uslovie += ' Примите g = 10 Н/кг.';
  if (!tochno) uslovie += ` Ответ округлите до ${DO[dec]}.`;
  // Если ответ округлён, в расчёте перед ним тоже стоит ≈.
  let { podstanovka } = meta;
  const chislo = fmt(meta.otvetChislo, dec);
  const i = podstanovka.lastIndexOf(`= ${chislo}`);
  if (!tochno && i >= 0) podstanovka = `${podstanovka.slice(0, i)}≈${podstanovka.slice(i + 1)}`;
  const probel = ['%', '°'].includes(meta.otvetEd) ? '' : ' ';
  return {
    klass,
    tema: meta.tema,
    temaNazv: meta.temaNazv,
    syuzhetId: meta.syuzhetId,
    uroven: meta.uroven,
    uslovie: nerazryv(uslovie),
    dano: meta.dano.map(nerazryv),
    nayti: meta.nayti,
    si: nerazryv(meta.si || 'перевод не требуется'),
    formula: meta.formula,
    podstanovka: nerazryv(podstanovka),
    otvetChislo: Number(meta.otvetChislo.toFixed(9)),
    dec,
    tochno,
    otvetEd: meta.otvetEd,
    otvetZnak: tochno ? '' : '≈',
    otvetTekst: nerazryv(`${chislo}${probel}${meta.otvetEd}`.trim()),
    podskazka: nerazryv(meta.podskazka),
    svg: meta.svg || '',
  };
}

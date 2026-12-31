// Движок «Калькулятор калорий»: обмен покоя (Миффлин – Сан-Жеор и Харрис – Бенедикт 1984), суточный расход, БЖУ по МР 2.3.1.0253-21, сложение блюда и расход по МЕТ.
import { AKTIVNOST, PRODUKTY, ZANYATIYA } from './kalor-slova.js';

export const K_DZH = 4.184;
export const KKAL_B = 4;
export const KKAL_J = 9;
export const KKAL_U = 4;

// Ориентир долей по МР 2.3.1.0253-21: белки 12–14 %, жиры 30 %, углеводы 56–58 % (14 + 30 + 56 = 100)
export const DOLYA_B = 0.14;
export const DOLYA_J = 0.30;
export const DOLYA_U = 0.56;

const PRODUKT_MAP = new Map(PRODUKTY.map((p) => [p[0], p]));
const ZANYATIE_MAP = new Map(ZANYATIYA.map((z) => [z[0], z]));

/** Безопасное экранирование HTML. */
export const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Разбор числа из поля ввода: понимает запятую, точку, пробелы и разные виды минуса. */
export function ch(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const s = String(v ?? '')
    .trim()
    .replace(/[\u00a0\s]+/g, '')
    .replace(/[−–\u2014‑]/g, '-')
    .replace(',', '.');
  if (!s) return null;
  if (!/^[+-]?\d*(?:\.\d+)?$/.test(s)) return null;
  if (s === '.' || s === '-' || s === '+') return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Форматирование числа по-русски: запятая и неразрывный пробел между разрядами. */
export function fmt(n, znakov = 0) {
  if (!Number.isFinite(n)) return '0';
  const r = Number(n.toFixed(znakov));
  const ob = Object.is(r, -0) ? 0 : r;
  const [cel, drob] = Math.abs(ob).toFixed(znakov).split('.');
  const c = cel.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const znak = ob < 0 ? '−' : '';
  return drob ? `${znak}${c},${drob}` : `${znak}${c}`;
}

/** Знак равенства: «=» для точного значения, «≈» для округлённого. */
export const fmtRavno = (n, znakov = 0) => {
  const f = Math.pow(10, znakov);
  const tochno = Math.abs(n * f - Math.round(n * f)) < 1e-9;
  return `${tochno ? '=' : '≈'}\u00a0${fmt(n, znakov)}`;
};

/** Перевод килокалорий в килоджоули. */
export const kkalVDzh = (kkal) => kkal * K_DZH;

/** Перевод килоджоулей в килокалории. */
export const dzhVKkal = (kdzh) => kdzh / K_DZH;

/** Обмен покоя по формуле Миффлина – Сан-Жеора (1990), ккал/сут. */
export function mifflin(pol, ves, rost, vozrast) {
  const baza = 10 * ves + 6.25 * rost - 5 * vozrast;
  return pol === 'm' ? baza + 5 : baza - 161;
}

/** Обмен покоя по пересмотренной формуле Харриса – Бенедикта (Роза и Шизгал, 1984), ккал/сут. */
export function harris(pol, ves, rost, vozrast) {
  if (pol === 'm') return 88.362 + 13.397 * ves + 4.799 * rost - 5.677 * vozrast;
  return 447.593 + 9.247 * ves + 3.098 * rost - 4.330 * vozrast;
}

/** Расчёт БЖУ в граммах из суточных ккал так, чтобы сумма калорий Б+Ж+У сходилась с итогом. */
export function bjuIzKkal(kkal, dolyaB = DOLYA_B, dolyaJ = DOLYA_J, dolyaU = DOLYA_U) {
  const k = Math.max(0, Number(kkal) || 0);
  const b = Math.round((k * dolyaB) / KKAL_B);
  const j = Math.round((k * dolyaJ) / KKAL_J);
  const kkalB = b * KKAL_B;
  const kkalJ = j * KKAL_J;
  // Углеводы подбираем так, чтобы сумма 4·Б + 9·Ж + 4·У максимально точно сходилась с k
  const ost = Math.max(0, k - kkalB - kkalJ);
  const u = Math.round(ost / KKAL_U);
  const kkalU = u * KKAL_U;
  const summa = kkalB + kkalJ + kkalU;
  return {
    b,
    j,
    u,
    kkalB,
    kkalJ,
    kkalU,
    summa,
    dolyaB: summa ? (kkalB / summa) * 100 : 0,
    dolyaJ: summa ? (kkalJ / summa) * 100 : 0,
    dolyaU: summa ? (kkalU / summa) * 100 : 0,
    // Диапазоны граммов по МР 2.3.1.0253-21 (белки 12–14 %, жиры до 30 %, углеводы 56–58 %)
    bMin: Math.round((k * 0.12) / KKAL_B),
    bMax: Math.round((k * 0.14) / KKAL_B),
    jMax: Math.round((k * 0.30) / KKAL_J),
    uMin: Math.round((k * 0.56) / KKAL_U),
    uMax: Math.round((k * 0.58) / KKAL_U),
  };
}

/**
 * Основной расчёт суточной потребности в энергии для взрослых (18–90 лет).
 * Ничего не предлагает ниже обмена покоя; детям, беременным и кормящим отказывает.
 */
export function raschetSutochnyy({ pol = 'zh', vozrast, rost, ves, aktivnost = '1.375', beremenna = false, kormit = false }) {
  if (beremenna || kormit) {
    return {
      ok: false,
      kod: 'osoboe',
      soobshchenie: 'Во время беременности и кормления грудью потребность в энергии и нутриентах выше и меняется по срокам. Попросите врача рассчитать личную норму.',
    };
  }

  const v = ch(vozrast);
  const r = ch(rost);
  const m = ch(ves);
  const p = pol === 'm' ? 'm' : 'zh';
  const akt = AKTIVNOST.find((a) => a.id === String(aktivnost)) ?? AKTIVNOST[1];

  if (v === null || r === null || m === null) {
    return {
      ok: false,
      kod: 'vvod',
      soobshchenie: 'Заполните возраст, рост и вес числами (можно через запятую или точку).',
    };
  }
  if (v < 18) {
    return {
      ok: false,
      kod: 'deti',
      soobshchenie: 'Взрослые формулы не подходят детям и подросткам до 18 лет: организм ещё растёт. Попросите педиатра или врача оценить питание.',
    };
  }
  if (v > 90) {
    return {
      ok: false,
      kod: 'vozrast',
      soobshchenie: 'Укажите возраст от 18 до 90 лет.',
    };
  }
  if (r < 120 || r > 230) {
    return {
      ok: false,
      kod: 'rost',
      soobshchenie: 'Укажите рост в сантиметрах от 120 до 230 см.',
    };
  }
  if (m < 30 || m > 250) {
    return {
      ok: false,
      kod: 'ves',
      soobshchenie: 'Укажите вес в килограммах от 30 до 250 кг.',
    };
  }

  const bm = mifflin(p, m, r, v);
  const bh = harris(p, m, r, v);
  const tm = bm * akt.k;
  const th = bh * akt.k;
  const okrTm = Math.round(tm);
  const bju = bjuIzKkal(okrTm);

  const shagi = [
    [
      '1',
      'Обмен покоя (Миффлин – Сан-Жеор)',
      `10 · ${fmt(m, 1)} + 6,25 · ${fmt(r, 1)} − 5 · ${fmt(v, 0)} ${p === 'm' ? '+ 5' : '− 161'} ${fmtRavno(bm, 0)} ккал/сут`,
    ],
    [
      '2',
      'Суточный расход (с учётом движения)',
      `${fmt(bm, 0)} · ${fmt(akt.k, akt.k === 1.2 || akt.k === 1.9 ? 1 : akt.k === 1.55 ? 2 : 3)} ${fmtRavno(tm, 0)} ккал/сут (${fmtRavno(kkalVDzh(tm), 0)} кДж)`,
    ],
    [
      '3',
      'Проверка по Харрису – Бенедикту (1984)',
      p === 'm'
        ? `88,362 + 13,397 · ${fmt(m, 1)} + 4,799 · ${fmt(r, 1)} − 5,677 · ${fmt(v, 0)} ${fmtRavno(bh, 0)} ккал/сут; с движением ${fmtRavno(th, 0)} ккал/сут`
        : `447,593 + 9,247 · ${fmt(m, 1)} + 3,098 · ${fmt(r, 1)} − 4,330 · ${fmt(v, 0)} ${fmtRavno(bh, 0)} ккал/сут; с движением ${fmtRavno(th, 0)} ккал/сут`,
    ],
    [
      '4',
      'Белки, жиры и углеводы (14 / 30 / 56 %)',
      `Б: ${fmt(bju.b)} г (${fmt(bju.kkalB)} ккал); Ж: ${fmt(bju.j)} г (${fmt(bju.kkalJ)} ккал); У: ${fmt(bju.u)} г (${fmt(bju.kkalU)} ккал). Сумма ${fmt(bju.summa)} ккал`,
    ],
  ];

  return {
    ok: true,
    pol: p,
    vozrast: v,
    rost: r,
    ves: m,
    aktivnost: akt,
    bmrMifflin: bm,
    bmrHarris: bh,
    tdeeMifflin: tm,
    tdeeHarris: th,
    tdeeMifflinKj: kkalVDzh(tm),
    bju,
    shagi,
  };
}

/**
 * Сложить блюдо из списка позиций [{ id, grammy }].
 */
export function slozhitBlyudo(pozicii = [], porciy = 1) {
  const nPorc = ch(porciy);
  const p = nPorc !== null && nPorc >= 1 && nPorc <= 50 ? Math.round(nPorc) : 1;
  let kkal = 0;
  let b = 0;
  let j = 0;
  let u = 0;
  let ves = 0;
  const stroki = [];

  for (const item of pozicii) {
    const prod = PRODUKT_MAP.get(item.id);
    if (!prod) continue;
    const g = ch(item.grammy);
    if (g === null || g < 0) continue;
    const k = Math.min(g, 50000) / 100;
    const pk = prod[3] * k;
    const pb = prod[4] * k;
    const pj = prod[5] * k;
    const pu = prod[6] * k;
    kkal += pk;
    b += pb;
    j += pj;
    u += pu;
    ves += Math.min(g, 50000);
    stroki.push({
      id: prod[0],
      nazv: prod[1],
      grammy: Math.min(g, 50000),
      kkal: pk,
      b: pb,
      j: pj,
      u: pu,
    });
  }

  return {
    stroki,
    porciy: p,
    ves,
    kkal,
    kj: kkalVDzh(kkal),
    b,
    j,
    u,
    naPorciyu: {
      ves: ves / p,
      kkal: kkal / p,
      kj: kkalVDzh(kkal / p),
      b: b / p,
      j: j / p,
      u: u / p,
    },
    na100g: ves > 0
      ? {
          kkal: (kkal / ves) * 100,
          b: (b / ves) * 100,
          j: (j / ves) * 100,
          u: (u / ves) * 100,
        }
      : { kkal: 0, b: 0, j: 0, u: 0 },
  };
}

/**
 * Расход энергии на занятие по справочнику МЕТ: ккал = МЕТ · вес · (минуты / 60).
 */
export function raschetZanyatiya(zanyatieId, ves, minuty) {
  const z = ZANYATIE_MAP.get(zanyatieId);
  if (!z) return { ok: false, soobshchenie: 'Выберите занятие из списка.' };
  const m = ch(ves);
  const t = ch(minuty);
  if (m === null || t === null) {
    return { ok: false, soobshchenie: 'Укажите вес и длительность числами.' };
  }
  if (m < 30 || m > 250) {
    return { ok: false, soobshchenie: 'Укажите вес от 30 до 250 кг.' };
  }
  if (t < 1 || t > 1440) {
    return { ok: false, soobshchenie: 'Укажите время от 1 до 1 440 минут (до суток).' };
  }
  const met = z[3];
  const chasy = t / 60;
  const kkal = met * m * chasy;
  return {
    ok: true,
    nazv: z[1],
    gruppa: z[2],
    met,
    ves: m,
    minuty: t,
    kkal,
    kj: kkalVDzh(kkal),
    formula: `${fmt(met, met % 1 ? (met * 10) % 1 ? 2 : 1 : 0)} · ${fmt(m, 1)} · (${fmt(t, 0)} : 60) ${fmtRavno(kkal, 0)} ккал`,
  };
}

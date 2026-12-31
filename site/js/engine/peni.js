// Движок расчёта пеней: ст. 155 ч. 14 ЖК РФ, ст. 75 НК РФ, ст. 236 ТК РФ, ст. 395 ГК РФ, договорная неустойка.
// Деньги считаются в копейках (BigInt), ставки – в сотых долях процента (bp: 14,00% = 1400n).
import {
  DATA_OBNOVLENIYA,
  DATA_OBNOVLENIYA_RU,
  NALOG_PORYADOK,
  PRIMECHANIE_ZAKONA,
  STAVKI_CB,
  VIDY_DOLGA,
  ZHKH_POTOLOK_BP,
  ZHKH_POTOLOK_DO,
} from './peni-slova.js';

export {
  DATA_OBNOVLENIYA,
  DATA_OBNOVLENIYA_RU,
  NALOG_PORYADOK,
  PRIMECHANIE_ZAKONA,
  STAVKI_CB,
  VIDY_DOLGA,
};

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const MS_DAY = 86400000;

/** Проверка високосного года. */
export const visokosnyy = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/** Количество дней в году. */
export const dneyVGodu = (y) => (visokosnyy(y) ? 366 : 365);

/** Разобрать дату ДД.ММ.ГГГГ или ГГГГ-ММ-ДД в номер дня UTC (или null). */
export function razborDaty(str) {
  const t = String(str ?? '').trim();
  if (!t) return null;
  let y;
  let m;
  let d;
  let match = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) {
    y = Number(match[1]);
    m = Number(match[2]);
    d = Number(match[3]);
  } else {
    match = t.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (!match) return null;
    d = Number(match[1]);
    m = Number(match[2]);
    y = Number(match[3]);
  }
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return Math.floor(dt.getTime() / MS_DAY);
}

/** Номер дня UTC -> объект { y, m, d, iso, ru }. */
export function izDnya(dayNum) {
  const dt = new Date(dayNum * MS_DAY);
  const y = dt.getUTCFullYear();
  const m = dt.getUTCMonth() + 1;
  const d = dt.getUTCDate();
  const p2 = (n) => (n < 10 ? `0${n}` : `${n}`);
  return { y, m, d, iso: `${y}-${p2(m)}-${p2(d)}`, ru: `${p2(d)}.${p2(m)}.${y}` };
}

export const fmtData = (dayNum) => izDnya(dayNum).ru;
export const fmtIso = (dayNum) => izDnya(dayNum).iso;

const STAVKI_DN = STAVKI_CB.map(([iso, bp, resh]) => ({
  dn: razborDaty(iso),
  bp: BigInt(bp),
  iso,
  resh,
}));
const DN_OBNOVLENIYA = razborDaty(DATA_OBNOVLENIYA);
const DN_ZHKH_POTOLOK_DO = razborDaty(ZHKH_POTOLOK_DO);

/** Парсинг положительного или нулевого числа в копейки BigInt (2 знака после запятой). */
export function razborDeneg(str) {
  const raw = String(str ?? '').trim().replace(/\s+/g, '').replace(/\u00a0/g, '').replace(/,/g, '.');
  if (!raw) return null;
  if (!/^\d+(?:\.\d{1,2})?$/.test(raw)) return null;
  const parts = raw.split('.');
  const rub = BigInt(parts[0]);
  const kopStr = (parts[1] ?? '').padEnd(2, '0');
  return rub * 100n + BigInt(kopStr);
}

/** Парсинг десятичного числа в точную дробь [num, den] (BigInt), допускает запятую и обыкновенную дробь a/b. */
export function razborDrobnogo(str) {
  const raw = String(str ?? '').trim().replace(/\s+/g, '').replace(/\u00a0/g, '').replace(/,/g, '.');
  if (!raw) return null;
  if (/^\d+\/\d+$/.test(raw)) {
    const [a, b] = raw.split('/').map(BigInt);
    if (b === 0n) return null;
    return [a, b];
  }
  if (!/^\d+(?:\.\d{1,6})?$/.test(raw)) return null;
  const parts = raw.split('.');
  const dec = parts[1] ?? '';
  const den = 10n ** BigInt(dec.length);
  const num = BigInt(parts[0]) * den + BigInt(dec || '0');
  return [num, den];
}

/** Парсинг ставки в % в сотые доли процента (bp BigInt). */
export function razborStavkiBp(str) {
  const f = razborDrobnogo(str);
  if (!f) return null;
  const [n, d] = f;
  // округляем до сотых долей процента (bp)
  return (n * 100n * 2n + d) / (2n * d);
}

/** Округление дроби BigInt num/den (num >= 0, den > 0) до ближайшего целого (0,5 вверх). */
export function okrugDiv(num, den) {
  if (den <= 0n) throw new Error('Делитель должен быть больше 0');
  return (num * 2n + den) / (2n * den);
}

const gcd = (a, b) => {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1n;
};

const addFrac = (a, b) => {
  if (a[0] === 0n) return b;
  if (b[0] === 0n) return a;
  const g = gcd(a[1], b[1]);
  const num = a[0] * (b[1] / g) + b[0] * (a[1] / g);
  const den = (a[1] / g) * b[1];
  const g2 = gcd(num, den);
  return [num / g2, den / g2];
};

/** Форматирование копеек BigInt: 123456n -> "1 234,56" */
export function fmtKop(kop) {
  const neg = kop < 0n;
  const abs = neg ? -kop : kop;
  const rub = abs / 100n;
  const k = abs % 100n;
  const rubStr = rub.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const kStr = k < 10n ? `0${k}` : `${k}`;
  return `${neg ? '−' : ''}${rubStr},${kStr}`;
}

export const fmtRub = (kop) => `${fmtKop(kop)}\u00a0₽`;

/** Форматирование bp (1400n -> "14%", 1425n -> "14,25%", 950n -> "9,5%"). */
export function fmtProc(bp) {
  const neg = bp < 0n;
  const abs = neg ? -bp : bp;
  const cel = abs / 100n;
  const dr = abs % 100n;
  if (dr === 0n) return `${neg ? '−' : ''}${cel}%`;
  const drStr = dr.toString().padStart(2, '0').replace(/0+$/, '');
  return `${neg ? '−' : ''}${cel},${drStr}%`;
}

/** Форматирование десятичного коэффициента/процента из дроби [num, den] до 4 знаков. */
export function fmtDrob(f) {
  const [n, d] = f;
  const scaled = okrugDiv(n * 10000n, d);
  const cel = scaled / 10000n;
  const dr = (scaled % 10000n).toString().padStart(4, '0').replace(/0+$/, '');
  return dr ? `${cel},${dr}` : `${cel}`;
}

/** Получить ключевую ставку ЦБ в bp на день dayNum. Если день после DATA_OBNOVLENIYA и задана novayaBp – вернуть её. */
export function stavkaNaDatu(dayNum, novayaBp = null) {
  if (novayaBp !== null && dayNum > DN_OBNOVLENIYA) {
    return { bp: novayaBp, izPolzovatelya: true };
  }
  let res = STAVKI_DN[0].bp;
  for (const s of STAVKI_DN) {
    if (s.dn <= dayNum) res = s.bp;
    else break;
  }
  return { bp: res, izPolzovatelya: dayNum > DN_OBNOVLENIYA };
}

/**
 * Помощник 2: сколько дней просрочки с даты s по дату po включительно.
 * Если нужно исключить первый день (день срока оплаты), передайте s = срок оплаты, vklSrok = false.
 */
export function dneyMezhdu(sStr, poStr, vklPervyy = true) {
  const s = razborDaty(sStr);
  const po = razborDaty(poStr);
  if (s === null || po === null) {
    return { ok: false, error: 'Укажите обе даты в формате ДД.ММ.ГГГГ.' };
  }
  if (po < s) {
    return { ok: false, error: 'Дата окончания не может быть раньше даты начала.' };
  }
  const razn = po - s;
  const dney = vklPervyy ? razn + 1 : razn;
  let visok = 0;
  const yStart = izDnya(s).y;
  const yEnd = izDnya(po).y;
  for (let y = yStart; y <= yEnd; y++) {
    if (visokosnyy(y)) {
      const feb29 = razborDaty(`${y}-02-29`);
      if (feb29 >= (vklPervyy ? s : s + 1) && feb29 <= po) visok++;
    }
  }
  return {
    ok: true,
    s,
    po,
    dney,
    visokosnyh: visok,
    opisanie: vklPervyy
      ? `С ${fmtData(s)} по ${fmtData(po)} включительно: ${dney} дн.`
      : `Со следующего дня после ${fmtData(s)} по ${fmtData(po)}: ${dney} дн.`,
  };
}

/** Параметры дня для выбранного вида долга. */
function praviloDnya(vid, dayNum, denProsrochki, cfg) {
  if (vid === 'dogovor') {
    return {
      stavkaLabel: `${fmtDrob(cfg.dogovorFrac)}%\u00a0в\u00a0день`,
      bp: 0n,
      delitel: 1n,
      fracNum: cfg.dogovorFrac[0],
      fracDen: cfg.dogovorFrac[1] * 100n,
      drobLabel: `${fmtDrob(cfg.dogovorFrac)}%`,
      key: `dog:${cfg.dogovorFrac[0]}/${cfg.dogovorFrac[1]}`,
    };
  }
  // по ЖКХ (ч. 14 ст. 155 ЖК РФ) берут ставку на день оплаты, по остальным – ставку каждого дня
  const st = stavkaNaDatu(vid === 'zhkh' ? cfg.denOplaty : dayNum, cfg.novayaBp);
  let bp = st.bp;
  let delitel = 300n;
  let drobLabel = '1/300';
  let potolok = false;

  if (vid === 'zhkh') {
    if (cfg.zhkhLimit && dayNum <= DN_ZHKH_POTOLOK_DO && bp > BigInt(ZHKH_POTOLOK_BP)) {
      bp = BigInt(ZHKH_POTOLOK_BP);
      potolok = true;
    }
    if (denProsrochki <= 30) {
      delitel = 0n;
      drobLabel = '0 (1–30 день)';
    } else if (denProsrochki <= 90) {
      delitel = 300n;
      drobLabel = '1/300';
    } else {
      delitel = 130n;
      drobLabel = '1/130';
    }
  } else if (vid === 'nalog') {
    const por = cfg.nalogPoryadok || '2025_2026';
    if (por === '1300') {
      delitel = 300n;
      drobLabel = '1/300';
    } else if (por === 'std') {
      if (denProsrochki <= 30) {
        delitel = 300n;
        drobLabel = '1/300';
      } else {
        delitel = 150n;
        drobLabel = '1/150';
      }
    } else {
      // 2025–2027 (п. 5.1 ст. 75 НК РФ)
      if (denProsrochki <= 30) {
        delitel = 300n;
        drobLabel = '1/300';
      } else if (denProsrochki <= 90) {
        delitel = 150n;
        drobLabel = '1/150';
      } else {
        delitel = 300n;
        drobLabel = '1/300';
      }
    }
  } else if (vid === 'zp') {
    delitel = 150n;
    drobLabel = '1/150';
  } else if (vid === 'gk395') {
    const y = izDnya(dayNum).y;
    const vg = BigInt(dneyVGodu(y));
    delitel = vg;
    drobLabel = `1/${vg}`;
  }

  return {
    stavkaLabel: fmtProc(bp) + (potolok ? ' (предел)' : ''),
    bp,
    delitel,
    fracNum: delitel === 0n ? 0n : bp,
    fracDen: delitel === 0n ? 1n : 10000n * delitel,
    drobLabel,
    potolok,
    posleObnovleniya: st.izPolzovatelya,
    key: `${vid}:${bp}:${delitel}:${potolok ? 1 : 0}`,
  };
}

function podgotovitParams(params) {
  const vid = params.vid || 'zhkh';
  const summaKop = typeof params.summaKop === 'bigint' ? params.summaKop : razborDeneg(params.summa);
  if (summaKop === null || summaKop <= 0n) {
    return { ok: false, error: 'Впишите сумму долга больше нуля (например, 10 000 или 10000,50).' };
  }
  const s = typeof params.sDn === 'number' ? params.sDn : razborDaty(params.s);
  const po = typeof params.poDn === 'number' ? params.poDn : razborDaty(params.po);
  if (s === null || po === null) {
    return { ok: false, error: 'Укажите даты начала и окончания просрочки в формате ДД.ММ.ГГГГ.' };
  }
  if (po < s) {
    return { ok: false, error: 'Дата окончания не может быть раньше даты начала.' };
  }
  if (po - s > 4500) {
    return { ok: false, error: 'Период больше 12 лет. Разбейте его на два расчёта.' };
  }

  let dogovorFrac = [1n, 10n]; // 0,1%
  let dogovorPredelFrac = null;
  if (vid === 'dogovor') {
    const df = razborDrobnogo(params.dogovorProcent ?? '0,1');
    if (!df || df[0] <= 0n) {
      return { ok: false, error: 'Впишите процент пени в день больше нуля (например, 0,1).' };
    }
    dogovorFrac = df;
    const prRaw = String(params.dogovorPredel ?? '').trim();
    if (prRaw && prRaw !== '0') {
      const pf = razborDrobnogo(prRaw);
      if (!pf || pf[0] < 0n) {
        return { ok: false, error: 'Предел неустойки должен быть числом в процентах от долга.' };
      }
      dogovorPredelFrac = pf;
    }
  }

  let novayaBp = null;
  const nRaw = String(params.novayaStavka ?? '').trim();
  if (nRaw) {
    novayaBp = razborStavkiBp(nRaw);
    if (novayaBp === null || novayaBp <= 0n) {
      return { ok: false, error: 'Ставка после даты обновления должна быть положительным числом.' };
    }
  }

  const platezhiMap = new Map();
  const platezhiList = [];
  const rawPlat = Array.isArray(params.platezhi) ? params.platezhi.slice(0, 12) : [];
  for (const pl of rawPlat) {
    if (!pl) continue;
    const pStr = String(pl.data ?? '').trim();
    const sStr = String(pl.summa ?? '').trim();
    if (!pStr && !sStr) continue;
    const pd = typeof pl.dn === 'number' ? pl.dn : razborDaty(pStr);
    const pk = typeof pl.kop === 'bigint' ? pl.kop : razborDeneg(sStr);
    if (pd === null || pk === null || pk <= 0n) {
      return { ok: false, error: 'Проверьте дату и сумму частичной оплаты.' };
    }
    platezhiList.push({ dn: pd, kop: pk });
    platezhiMap.set(pd, (platezhiMap.get(pd) ?? 0n) + pk);
  }

  // день, когда долг закрыт полностью (или конец периода)
  let denOplaty = po;
  let ostalos = summaKop;
  for (const pl of [...platezhiList].sort((a, b) => a.dn - b.dn)) {
    ostalos -= pl.kop;
    if (ostalos <= 0n && pl.dn >= s) { denOplaty = Math.min(po, pl.dn); break; }
  }

  return {
    ok: true,
    denOplaty,
    vid,
    summaKop,
    s,
    po,
    dogovorFrac,
    dogovorPredelFrac,
    novayaBp,
    zhkhLimit: params.zhkhLimit !== false,
    nalogPoryadok: params.nalogPoryadok || '2025_2026',
    platezhiMap,
    platezhiList,
  };
}

/**
 * Основной расчёт пеней: группирует дни по периодам (одинаковые долг, ставка и доля).
 * Возвращает точную сумму (itogKop) и разбивку по периодам.
 */
export function raschetPeney(params) {
  const cfg = podgotovitParams(params);
  if (!cfg.ok) return cfg;

  const { vid, summaKop, s, po, platezhiMap } = cfg;
  let dolg = summaKop;
  const periodov = [];
  let cur = null;
  let dneyVsego = 0;
  let posleObnovleniya = false;
  let exactSum = [0n, 1n];

  for (let dn = s; dn <= po; dn++) {
    const denProsrochki = dn - s + 1;
    // Если долг погасили ранее, дальнейшие дни не начисляются
    if (dolg <= 0n) break;
    dneyVsego++;
    const pr = praviloDnya(vid, dn, denProsrochki, cfg);
    if (pr.posleObnovleniya) posleObnovleniya = true;

    const k = `${pr.key}|${dolg}`;
    if (cur && cur.key === k && cur.poDn === dn - 1) {
      cur.poDn = dn;
      cur.dney++;
    } else {
      cur = {
        key: k,
        sDn: dn,
        poDn: dn,
        dney: 1,
        dolgKop: dolg,
        bp: pr.bp,
        delitel: pr.delitel,
        fracNum: pr.fracNum,
        fracDen: pr.fracDen,
        stavkaLabel: pr.stavkaLabel,
        drobLabel: pr.drobLabel,
      };
      periodov.push(cur);
    }

    // Частичная оплата уменьшает долг со следующего дня (в день оплаты долг ещё входит в расчёт)
    const pay = platezhiMap.get(dn);
    if (pay) {
      dolg = dolg > pay ? dolg - pay : 0n;
    }
  }

  let summaOkrPeriodov = 0n;
  for (const p of periodov) {
    const num = p.dolgKop * p.fracNum * BigInt(p.dney);
    const den = p.fracDen;
    p.tochno = num % den === 0n;
    p.penyaKop = den === 0n ? 0n : okrugDiv(num, den);
    p.sData = fmtData(p.sDn);
    p.poData = fmtData(p.poDn);
    summaOkrPeriodov += p.penyaKop;
    exactSum = addFrac(exactSum, [num, den]);
  }

  const itogTochno = exactSum[0] % exactSum[1] === 0n;
  let itogKop = okrugDiv(exactSum[0], exactSum[1]);
  let predelKop = null;
  let predelSrabo = false;

  if (vid === 'dogovor' && cfg.dogovorPredelFrac) {
    const [pn, pd] = cfg.dogovorPredelFrac;
    predelKop = okrugDiv(summaKop * pn, pd * 100n);
    if (itogKop > predelKop) {
      itogKop = predelKop;
      predelSrabo = true;
    }
  }

  return {
    ok: true,
    vid,
    summaKop,
    dolgOstatokKop: dolg,
    sDn: s,
    poDn: po,
    sData: fmtData(s),
    poData: fmtData(po),
    dneyVsego,
    periodov,
    exactNum: exactSum[0],
    exactDen: exactSum[1],
    itogTochno,
    itogKop,
    summaOkrPeriodov,
    predelKop,
    predelSrabo,
    posleObnovleniya,
    dataObnovleniya: DATA_OBNOVLENIYA_RU,
    vsegoOplataKop: dolg + itogKop,
    vsegoSDolgomKop: summaKop + itogKop,
  };
}

/**
 * Второй независимый способ расчёта (день за днём без группировки периодов) для тестов.
 */
export function raschetPoDnyam(params) {
  const cfg = podgotovitParams(params);
  if (!cfg.ok) return cfg;
  const { vid, summaKop, s, po, platezhiMap } = cfg;
  let dolg = summaKop;
  let sum = [0n, 1n];
  let dneyVsego = 0;

  for (let dn = s; dn <= po; dn++) {
    if (dolg <= 0n) break;
    dneyVsego++;
    const pr = praviloDnya(vid, dn, dn - s + 1, cfg);
    const num = dolg * pr.fracNum;
    const den = pr.fracDen;
    if (num !== 0n) sum = addFrac(sum, [num, den]);
    const pay = platezhiMap.get(dn);
    if (pay) dolg = dolg > pay ? dolg - pay : 0n;
  }

  let itogKop = okrugDiv(sum[0], sum[1]);
  if (vid === 'dogovor' && cfg.dogovorPredelFrac) {
    const [pn, pd] = cfg.dogovorPredelFrac;
    const predelKop = okrugDiv(summaKop * pn, pd * 100n);
    if (itogKop > predelKop) itogKop = predelKop;
  }
  return { ok: true, dneyVsego, dolgOstatokKop: dolg, exactNum: sum[0], exactDen: sum[1], itogKop };
}

/**
 * Помощник 3: таблица ключевой ставки по годам и поиск по дате.
 */
export function tablicaStavok(god = 'all', poiskData = '') {
  const rows = STAVKI_CB.map(([iso, bp, resh], i) => {
    const nextIso = i + 1 < STAVKI_CB.length ? izDnya(razborDaty(STAVKI_CB[i + 1][0]) - 1).ru : 'по н.в.';
    const dn = razborDaty(iso);
    const { y, ru } = izDnya(dn);
    return {
      sIso: iso,
      sRu: ru,
      poRu: nextIso,
      y,
      bp: BigInt(bp),
      stavka: fmtProc(BigInt(bp)),
      reshRu: izDnya(razborDaty(resh)).ru,
    };
  }).reverse();

  let naidena = null;
  const p = String(poiskData ?? '').trim();
  if (p) {
    const dn = razborDaty(p);
    if (dn !== null) {
      const st = stavkaNaDatu(dn);
      naidena = {
        ok: true,
        dataRu: fmtData(dn),
        stavka: fmtProc(st.bp),
        posleObnovleniya: st.izPolzovatelya,
      };
    } else {
      naidena = { ok: false, error: 'Введите дату в формате ДД.ММ.ГГГГ.' };
    }
  }

  const g = String(god || 'all');
  const filtered = g === 'all' ? rows : rows.filter((r) => String(r.y) === g);
  const gody = [...new Set(rows.map((r) => String(r.y)))];
  return { rows: filtered, gody, naidena };
}

/** Построить массив примитивов листа А4 для PDF (совместимо с listyPdf). */
export function vPechat(res) {
  const nazvVidy = Object.fromEntries(VIDY_DOLGA);
  const list = [];
  const T = (t, x, y, size, o = {}) => list.push({ t: String(t), x, y, size, ...o });
  const L = (x1, y1, x2, y2, lw = 0.25, c = '#444444') =>
    list.push({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });

  T('Расчёт пеней', 105, 18, 7.2);
  T(`${nazvVidy[res.vid] ?? res.vid}`, 105, 25, 4.2, { c: '#444444' });
  T(`Долг: ${fmtRub(res.summaKop)}  ·  Период: ${res.sData} – ${res.poData} (${res.dneyVsego} дн.)`, 12, 35, 4.4, { sleva: true });
  T(`Итого пени: ${res.itogTochno ? '=' : '≈'} ${fmtRub(res.itogKop)}`, 12, 43, 5.4, { sleva: true, zhirno: true, c: '#b30062' });
  if (res.predelSrabo) {
    T(`Применён предел по договору: ${fmtRub(res.predelKop)}`, 12, 50, 4, { sleva: true, c: '#b30062' });
  }

  let y = res.predelSrabo ? 58 : 52;
  const cols = [
    ['Период', 52],
    ['Дн.', 14],
    ['Долг, ₽', 34],
    ['Ставка', 28],
    ['Доля', 26],
    ['Пени, ₽', 32],
  ];
  const pages = [list];
  let curList = list;

  const drawHeader = (arr, topY) => {
    arr.push({ d: `M12 ${topY}h186v8h-186Z`, m: [0, 0, 1], fill: '#ffe27a', stroke: '#222222', lw: 0.35 });
    let x = 12;
    for (const [label, w] of cols) {
      arr.push({ t: label, x: x + 2, y: topY + 5.5, size: 3.6, sleva: true, zhirno: true });
      x += w;
    }
    return topY + 8;
  };

  y = drawHeader(curList, y);
  for (let i = 0; i < res.periodov.length; i++) {
    if (y > 270) {
      curList = [];
      pages.push(curList);
      curList.push({ t: 'Расчёт пеней (продолжение)', x: 105, y: 16, size: 6 });
      y = drawHeader(curList, 24);
    }
    const p = res.periodov[i];
    if (i % 2 === 1) curList.push({ d: `M12 ${y}h186v7.2h-186Z`, m: [0, 0, 1], fill: '#f6f3e8' });
    const vals = [
      `${p.sData} – ${p.poData}`,
      String(p.dney),
      fmtKop(p.dolgKop),
      p.stavkaLabel.replace(' (предел)', '*'),
      p.drobLabel.replace(' (1–30 день)', ''),
      fmtKop(p.penyaKop),
    ];
    let x = 12;
    vals.forEach((v, j) => {
      curList.push({ t: v, x: x + 2, y: y + 4.9, size: 3.4, sleva: true, ...(j === 5 ? { zhirno: true } : {}) });
      x += cols[j][1];
    });
    curList.push({ d: `M12 ${y + 7.2}L198 ${y + 7.2}`, m: [0, 0, 1], stroke: '#bbbbbb', lw: 0.2 });
    y += 7.2;
  }

  if (y < 278) {
    curList.push({
      t: `Ключевая ставка проверена на ${res.dataObnovleniya}. Расчёт примерный: точный делает тот, кто начислил, или суд.`,
      x: 12,
      y: Math.min(284, y + 10),
      size: 3.3,
      sleva: true,
      c: '#555555',
    });
  }
  return pages;
}

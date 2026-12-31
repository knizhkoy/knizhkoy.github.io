// Движок калькулятора госпошлины в суд. Все деньги считаются в копейках (BigInt).
import {
  DATA_OBNOVLENIYA,
  FIKS_ARB,
  FIKS_SOYU,
  MAKS_ARB,
  MAKS_SOYU,
  MIN_PRIKAZ_ARB,
  POROG_LGOTY,
  SHKALA_ARB,
  SHKALA_SOYU,
  VOZVRAT_DOLI,
  VYCHET_LGOTY_SOYU,
} from './gospo-slova.js';

export { DATA_OBNOVLENIYA };

const NBSP = '\u00a0';
const MAX_KOP = 100_000_000_000_000n * 100n; // 100 трлн руб.

/** Разбор суммы в рублях в копейки (BigInt). Возвращает null при ошибке. */
export function vKopeiki(raw) {
  if (typeof raw === 'bigint') return raw >= 0n && raw <= MAX_KOP ? raw * 100n : null;
  let s = String(raw ?? '').trim();
  if (!s) return null;
  s = s.replace(/[\s\u00a0\u202f]/g, '').replace(/[−–\u2014]/g, '-');
  if (s.startsWith('-')) return null;
  if (s.startsWith('+')) s = s.slice(1);
  // Убираем хвост «руб» или «₽»
  s = s.replace(/(руб\.?|р\.?|₽)$/i, '');
  if (!/^\d{1,15}(?:[.,]\d{1,2})?$/.test(s)) return null;
  const [c, d = ''] = s.replace(',', '.').split('.');
  const kop = BigInt(c) * 100n + BigInt(d.padEnd(2, '0'));
  return kop <= MAX_KOP ? kop : null;
}

/** Разряды числа с неразрывным пробелом. */
export function gruppirovat(n) {
  const s = (n < 0n ? -n : n).toString();
  const r = s.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return n < 0n ? `−${r}` : r;
}

/** Форматирование копеек в строку «12 345 руб.» или «12 345,50 руб.». */
export function rubli(kop, bezKopeekEsliNol = true) {
  const neg = kop < 0n;
  const a = neg ? -kop : kop;
  const r = a / 100n;
  const k = a % 100n;
  const znak = neg ? '−' : '';
  if (k === 0n && bezKopeekEsliNol) return `${znak}${gruppirovat(r)}${NBSP}руб.`;
  return `${znak}${gruppirovat(r)},${k.toString().padStart(2, '0')}${NBSP}руб.`;
}

/** Форматирование процента из базисных пунктов (350 → «3,5%»). */
export function procentIzBp(bp) {
  const c = bp / 100n;
  const d = bp % 100n;
  if (d === 0n) return `${c}%`;
  const ds = d.toString().padStart(2, '0').replace(/0+$/, '');
  return `${c},${ds}%`;
}

/** Округление копеек до полного рубля по п. 6 ст. 52 НК РФ (< 50 коп. вниз, >= 50 коп. вверх). */
export function okruglitRubl(kop) {
  if (kop <= 0n) return 0n;
  return ((kop + 50n) / 100n) * 100n;
}

/**
 * Расчёт имущественной пошлины по шкале.
 * Возвращает { kop, tochnoKop, stupen, shag, okrugleno }.
 * Округление до полного рубля делается из точной дроби, без двойного округления.
 */
export function poShkale(cenaKop, shkala, maksRub) {
  let vybrana = shkala[shkala.length - 1];
  for (const st of shkala) {
    if (st[0] === null || cenaKop <= st[0] * 100n) {
      vybrana = st;
      break;
    }
  }
  const [, bazaRub, bp, porogRub] = vybrana;
  const bazaKop = bazaRub * 100n;
  const porogKop = porogRub * 100n;
  const maksKop = maksRub * 100n;
  let tochnoKop = bazaKop;
  let okrKop = bazaKop;
  let okrugleno = false;
  let shag = '';

  if (bp === 0n) {
    shag = `Цена иска до ${gruppirovat(vybrana[0])}${NBSP}руб.: фиксированная часть ${rubli(bazaKop)}`;
  } else {
    const sverhKop = cenaKop > porogKop ? cenaKop - porogKop : 0n;
    // точная величина доп. части = sverhKop * bp / 10_000 (в копейках)
    const chisl = sverhKop * bp;
    const dopKop = (chisl + 5_000n) / 10_000n;
    tochnoKop = bazaKop + dopKop;
    const dopExact = chisl % 10_000n === 0n;
    // прямое округление до полного рубля без промежуточного округления до копеек:
    // полные рубли = (bazaKop * 10_000 + chisl + 500_000) / 1_000_000
    const rawRubli = (bazaKop * 10_000n + chisl + 500_000n) / 1_000_000n;
    okrKop = rawRubli * 100n;
    okrugleno = (bazaKop * 10_000n + chisl) % 1_000_000n !== 0n;
    shag = `${rubli(bazaKop)} + ${procentIzBp(bp)} от ${rubli(sverhKop)} (${dopExact ? '=' : '≈'} ${rubli(dopKop, false)})`;
    if (bazaKop * 10_000n + chisl > maksKop * 10_000n) {
      tochnoKop = maksKop;
      okrKop = maksKop;
      okrugleno = false;
      shag += `; ограничение максимумом ${rubli(maksKop)}`;
    }
  }
  return {
    kop: okrKop,
    tochnoKop,
    okrugleno,
    stupen: vybrana,
    shag,
  };
}

/**
 * Основной расчёт госпошлины.
 * opts: { sud: 'soyu'|'arb', kto: 'fiz'|'org', vid, cena: string|bigint, lgota, dvoynyeAlimenty }
 */
export function raschetGosposhliny(opts = {}) {
  const sud = opts.sud === 'arb' ? 'arb' : 'soyu';
  const kto = opts.kto === 'org' ? 'org' : 'fiz';
  const vid = opts.vid || 'imush';
  const lgota = opts.lgota || 'net';
  const nuzhnaCena = vid === 'imush' || vid === 'prikaz' || vid === 'razdel';
  const cenaKop = nuzhnaCena ? vKopeiki(opts.cena) : 0n;

  if (nuzhnaCena && cenaKop === null) {
    return { oshibka: 'Впишите цену иска: неотрицательное число в рублях (например, 250000 или 150000,50).' };
  }
  if (nuzhnaCena && cenaKop === 0n) {
    return { oshibka: 'Цена иска должна быть больше нуля.' };
  }

  const shagi = [];
  let itogKop = 0n;
  let tochnoKop = 0n;
  let okrugleno = false;
  let norma = '';

  const fiksTab = sud === 'arb' ? FIKS_ARB : FIKS_SOYU;

  // Проверка полных льгот до расчёта
  if (sud === 'soyu' && lgota === 'trud') {
    norma = 'пп. 1 п. 1 ст. 333.36 НК РФ';
    shagi.push(['Льгота', 'Работник по трудовому спору освобождён от уплаты госпошлины.']);
    return { itogKop: 0n, tochnoKop: 0n, okrugleno: false, norma, shagi, znak: '=' };
  }
  if (sud === 'soyu' && lgota === 'alimenty_istec' && (vid === 'alimenty' || vid === 'imush' || vid === 'prikaz')) {
    norma = 'пп. 2 п. 1 ст. 333.36 НК РФ';
    shagi.push(['Льгота', 'Истец по иску о взыскании алиментов освобождён от уплаты госпошлины (её взыскивают с ответчика).']);
    return { itogKop: 0n, tochnoKop: 0n, okrugleno: false, norma, shagi, znak: '=' };
  }

  if (nuzhnaCena) {
    const shkala = sud === 'arb' ? SHKALA_ARB : SHKALA_SOYU;
    const maks = sud === 'arb' ? MAKS_ARB : MAKS_SOYU;
    norma = sud === 'arb' ? 'пп. 1 п. 1 ст. 333.21 НК РФ' : 'пп. 1 п. 1 ст. 333.19 НК РФ';
    const base = poShkale(cenaKop, shkala, maks);
    shagi.push(['Цена иска', rubli(cenaKop, true)]);
    shagi.push(['По шкале', base.shag]);
    tochnoKop = base.tochnoKop;
    itogKop = base.kop;
    okrugleno = base.okrugleno;

    if (vid === 'prikaz') {
      norma = sud === 'arb' ? 'пп. 3 п. 1 ст. 333.21 НК РФ' : 'пп. 2 п. 1 ст. 333.19 НК РФ';
      const polovina = (base.tochnoKop + 1n) / 2n;
      tochnoKop = polovina;
      let kopPrikaz = okruglitRubl(polovina);
      let sPrikaz = `50% от ${rubli(base.tochnoKop, false)} = ${rubli(polovina, false)}`;
      if (sud === 'arb' && kopPrikaz < MIN_PRIKAZ_ARB * 100n) {
        kopPrikaz = MIN_PRIKAZ_ARB * 100n;
        tochnoKop = kopPrikaz;
        sPrikaz += `; но не менее ${rubli(kopPrikaz)}`;
        okrugleno = false;
      } else {
        okrugleno = kopPrikaz !== polovina;
      }
      itogKop = kopPrikaz;
      shagi.push(['Судебный приказ', sPrikaz]);
    }

    // Частичные льготы СОЮ (потребители, инвалиды I и II группы)
    if (sud === 'soyu' && (lgota === 'potreb' || lgota === 'invalid')) {
      const porogKop = POROG_LGOTY * 100n;
      const vychetKop = VYCHET_LGOTY_SOYU * 100n;
      norma += '; п. 2–3 ст. 333.36 НК РФ';
      if (cenaKop <= porogKop) {
        itogKop = 0n;
        tochnoKop = 0n;
        okrugleno = false;
        shagi.push(['Льгота', `Цена иска не выше ${rubli(porogKop)}: госпошлина = 0${NBSP}руб.`]);
      } else {
        const posle = itogKop > vychetKop ? itogKop - vychetKop : 0n;
        shagi.push(['Льгота', `Вычитаем пошлину с 1${NBSP}000${NBSP}000${NBSP}руб. (${rubli(vychetKop)}): ${rubli(itogKop)} − ${rubli(vychetKop)} = ${rubli(posle)}`]);
        itogKop = posle;
        tochnoKop = posle;
      }
    }
  } else {
    const f = fiksTab[vid];
    if (!f) return { oshibka: 'Выберите вид обращения для этого суда.' };
    norma = f.norma;
    let sumRub = kto === 'org' ? f.org : f.fiz;
    if (sud === 'soyu' && vid === 'alimenty' && opts.dvoynyeAlimenty) {
      sumRub = sumRub * 2n;
      shagi.push(['Двойной размер', 'Алименты на детей и на истца: 150 × 2 = 300 руб.']);
    }
    itogKop = sumRub * 100n;
    tochnoKop = itogKop;
    shagi.push(['Фиксированная ставка', `${norma}: ${rubli(itogKop)}`]);
  }

  if (okrugleno) {
    shagi.push(['Округление', `До полного рубля (п. 6 ст. 52 НК РФ): ≈ ${rubli(itogKop)}`]);
  }

  return {
    itogKop,
    tochnoKop,
    okrugleno,
    znak: okrugleno ? '≈' : '=',
    norma,
    shagi,
    data: DATA_OBNOVLENIYA,
  };
}

/** Помощник 2 «Цена иска»: сложить долг, проценты, неустойку, убытки. */
export function summaCenyIska(polya = {}) {
  const sp = [
    ['Основной долг', polya.dolg],
    ['Проценты', polya.procenty],
    ['Неустойка (пени, штрафы)', polya.neustoyka],
    ['Убытки', polya.ubytki],
  ];
  let summaKop = 0n;
  const stroki = [];
  for (const [nazv, val] of sp) {
    const s = String(val ?? '').trim();
    if (!s) continue;
    const kop = vKopeiki(s);
    if (kop === null) {
      return { oshibka: `Проверьте поле «${nazv}»: нужно неотрицательное число в рублях.` };
    }
    summaKop += kop;
    if (kop > 0n) stroki.push([nazv, kop]);
  }
  return { summaKop, stroki };
}

/** Помощник 3 «Сколько вернут» (ст. 333.40 НК РФ). */
export function raschetVozvrata(osnovanie, uplachenoRaw, polozhenoRaw = '0') {
  const upKop = vKopeiki(uplachenoRaw);
  if (upKop === null || upKop === 0n) {
    return { oshibka: 'Укажите уплаченную сумму больше нуля.' };
  }
  if (osnovanie === 'izlishne') {
    const polKop = vKopeiki(polozhenoRaw);
    if (polKop === null) {
      return { oshibka: 'Укажите сумму, которую нужно было заплатить.' };
    }
    if (polKop >= upKop) {
      return {
        vozvratKop: 0n,
        ostatokKop: upKop,
        dolya: 0,
        norma: 'пп. 1 п. 1 ст. 333.40 НК РФ',
        shag: 'Переплаты нет: уплачено не больше, чем положено.',
        znak: '=',
      };
    }
    const diff = upKop - polKop;
    return {
      vozvratKop: diff,
      ostatokKop: polKop,
      dolya: 100,
      norma: 'пп. 1 п. 1 ст. 333.40 НК РФ',
      shag: `${rubli(upKop, false)} − ${rubli(polKop, false)} = ${rubli(diff, false)}`,
      znak: '=',
    };
  }
  const dolya = VOZVRAT_DOLI[osnovanie];
  if (!dolya) return { oshibka: 'Выберите основание возврата.' };
  const exact = (upKop * dolya) % 100n === 0n;
  const rawKop = (upKop * dolya + 50n) / 100n;
  const okr = okruglitRubl(rawKop);
  const ostatok = upKop > okr ? upKop - okr : 0n;
  return {
    vozvratKop: okr,
    tochnoKop: rawKop,
    ostatokKop: ostatok,
    dolya: Number(dolya),
    norma: 'пп. 3 п. 1 ст. 333.40 НК РФ',
    shag: `${dolya}% от ${rubli(upKop, false)} ${exact ? '=' : '≈'} ${rubli(rawKop, false)}${okr !== rawKop ? `; до полного рубля ≈ ${rubli(okr)}` : ''}`,
    znak: okr === rawKop && exact ? '=' : '≈',
  };
}

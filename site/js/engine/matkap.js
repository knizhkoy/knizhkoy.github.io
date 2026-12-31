// Движок калькулятора материнского капитала: суммы, индексация остатка, ипотека, 30 случаев, проверка банка вопросов.
import {
  DATA_PROVERKI,
  INDEKSACIYA,
  POROG_OSTATKA_KOP,
  SLUCHAI_30,
  SOOBSHENIE_2027,
  SUMMA_2026,
  SUMMY_PO_GODAM,
  TEKUSHIY_GOD,
  VOPROSY_BANK,
} from './matkap-slova.js';

export {
  DATA_PROVERKI,
  INDEKSACIYA,
  POROG_OSTATKA_KOP,
  SLUCHAI_30,
  SOOBSHENIE_2027,
  SUMMA_2026,
  SUMMY_PO_GODAM,
  TEKUSHIY_GOD,
  VOPROSY_BANK,
};

/** Форма слова по числу: sklonenie(3, 'месяц', 'месяца', 'месяцев') -> 'месяца'. */
export function sklonenie(n, f1, f2, f5) {
  const a = Math.abs(Math.floor(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return f5;
  if (b === 1) return f1;
  if (b >= 2 && b <= 4) return f2;
  return f5;
}

/** Разряды числа разделяются неразрывным пробелом, дробная часть через запятую. */
export function formatRub(kop, { kopVsegda = false, ed = true } = {}) {
  const znak = kop < 0 ? '−' : '';
  const abs = Math.abs(Math.round(kop));
  const rub = Math.floor(abs / 100);
  const k = abs % 100;
  const rStr = String(rub).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
  const kStr = k || kopVsegda ? `,${String(k).padStart(2, '0')}` : '';
  return `${znak}${rStr}${kStr}${ed ? '\u00a0руб.' : ''}`;
}

/** Перевод строки вроде «728 921,90» или «150000» в целые копейки. Непонятное или минус -> null. */
export function parseRub(text, { allowZero = true, maxRub = 100000000 } = {}) {
  const raw = String(text ?? '')
    .trim()
    .replace(/[\s\u00a0]+/g, '')
    .replace(/руб\.?$/i, '')
    .replace(',', '.');
  if (!raw) return null;
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(raw)) return null;
  const [rPart, kPart = ''] = raw.split('.');
  const rub = Number(rPart);
  if (!Number.isFinite(rub) || rub > maxRub) return null;
  const kop = rub * 100 + Number(kPart.padEnd(2, '0'));
  if (!allowZero && kop <= 0) return null;
  return kop;
}

/** Разбор ставки или обычного десятичного числа. */
export function parseChislo(text) {
  const raw = String(text ?? '')
    .trim()
    .replace(/[\s\u00a0]+/g, '')
    .replace('%', '')
    .replace(',', '.');
  if (!raw || !/^[+-]?\d{1,9}(\.\d{1,4})?$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

/** Помощник 1: сколько положено семье по году рождения/усыновления, номеру ребёнка и прошлому сертификату. */
export function polozheno({ god = TEKUSHIY_GOD, nomer = 1, poluchali = false } = {}) {
  const g = Math.floor(Number(god));
  const n = Math.floor(Number(nomer));
  if (!Number.isFinite(g) || g < 2000 || g > 2035) {
    return { ok: false, oshibka: 'Укажите год от 2000 до 2035.' };
  }
  if (![1, 2, 3].includes(n)) {
    return { ok: false, oshibka: 'Выберите, какой ребёнок по счёту: 1, 2 или 3 и следующий.' };
  }
  if (g < 2007) {
    return {
      ok: true,
      summaKop: 0,
      status: 'net',
      zagolovok: '0\u00a0руб.',
      obyasnenie: 'Программа материнского капитала заработала с 1 января 2007 года. За детей, рождённых до этой даты, сертификат не выдаётся.',
      norma: 'ст. 3 и ст. 13 256-ФЗ',
    };
  }
  if (g >= 2027) {
    return {
      ok: true,
      summaKop: null,
      status: 'budet',
      zagolovok: 'После 1 февраля 2027 года',
      obyasnenie: `С 1 января до 1 февраля 2027 года действуют суммы 2026 года: на первого ребёнка ${formatRub(SUMMA_2026.pervyy)}, на второго ${formatRub(SUMMA_2026.vtoroy)} (если сертификат раньше не получали) или доплата ${formatRub(SUMMA_2026.doplata).replace(/\.$/, '')}. ${SOOBSHENIE_2027}`,
      norma: 'ч. 2 ст. 6 256-ФЗ',
    };
  }
  if (g <= 2019) {
    if (n === 1) {
      return {
        ok: true,
        summaKop: 0,
        status: 'net',
        zagolovok: '0\u00a0руб.',
        obyasnenie: 'За первого ребёнка, рождённого с 2007 по 2019 год, сертификат не выдавали. Программа распространилась на первенцев с 1 января 2020 года.',
        norma: 'ч. 1 ст. 3 256-ФЗ',
      };
    }
    if (poluchali) {
      return {
        ok: true,
        summaKop: 0,
        status: 'net',
        zagolovok: '0\u00a0руб.',
        obyasnenie: 'До 2020 года сертификат выдавался один раз на семью (за второго или последующего ребёнка). Повторно капитал за третьего не начисляют.',
        norma: 'ч. 1 ст. 3 256-ФЗ',
      };
    }
    return {
      ok: true,
      summaKop: SUMMA_2026.pervyy,
      status: 'da',
      zagolovok: `= ${formatRub(SUMMA_2026.pervyy)}`,
      obyasnenie: `Право возникло в ${g} году. Если сертификат не тратили, к 2026 году сумма проиндексирована до ${formatRub(SUMMA_2026.pervyy)}`,
      norma: 'ч. 1 ст. 6 256-ФЗ',
    };
  }
  // 2020–2026 годы
  const row = SUMMY_PO_GODAM.find((x) => x.god === g) ?? SUMMA_2026;
  if (n === 1) {
    return {
      ok: true,
      summaKop: SUMMA_2026.pervyy,
      summaVGodeRozhdeniyaKop: row.pervyy,
      status: 'da',
      zagolovok: `= ${formatRub(SUMMA_2026.pervyy)}`,
      obyasnenie: `В 2026 году за первого ребёнка положено ${formatRub(SUMMA_2026.pervyy)}${Number(g) === 2026 ? '' : ` (в ${g} году при выдаче было ${formatRub(row.pervyy)})`}. При рождении второго добавят ещё ${formatRub(SUMMA_2026.doplata)}`,
      norma: 'ч. 1 ст. 6 256-ФЗ',
    };
  }
  if (poluchali) {
    if (n === 3) {
      return {
        ok: true,
        summaKop: 0,
        status: 'net',
        zagolovok: '0\u00a0руб.',
        obyasnenie: 'Если семья уже получала федеральный материнский капитал раньше, за третьего и следующих детей новая федеральная выплата не назначается.',
        norma: 'ч. 1 ст. 3 256-ФЗ',
      };
    }
    return {
      ok: true,
      summaKop: SUMMA_2026.doplata,
      summaVGodeRozhdeniyaKop: row.doplata,
      status: 'doplata',
      zagolovok: `= ${formatRub(SUMMA_2026.doplata)}`,
      obyasnenie: `Это доплата за второго ребёнка к уже полученному сертификату на первенца. Вместе за двоих детей получается ${formatRub(SUMMA_2026.vtoroy)}`,
      norma: 'ч. 1 ст. 6 256-ФЗ',
    };
  }
  return {
    ok: true,
    summaKop: SUMMA_2026.vtoroy,
    summaVGodeRozhdeniyaKop: row.vtoroy,
    status: 'da',
    zagolovok: `= ${formatRub(SUMMA_2026.vtoroy)}`,
    obyasnenie: `Если раньше семья сертификат не получала, в 2026 году положена полная сумма ${formatRub(SUMMA_2026.vtoroy)}${Number(g) === 2026 ? '' : ` (в ${g} году было ${formatRub(row.vtoroy)}).`}`,
    norma: 'ч. 1 ст. 6 256-ФЗ',
  };
}

/** Применение индексации с 1 февраля указанного года с округлением до копейки. */
export function proindeksirovatKop(kop, god) {
  const row = INDEKSACIYA.find((x) => x.god === god);
  if (!row) return { kop, procent: null };
  const novyy = Math.round((kop * row.koef) / row.del);
  return { kop: novyy, procent: row.procent, akt: row.akt };
}

/**
 * Помощник 2: расчёт остатка сертификата с учётом ежегодной индексации 1 февраля.
 * traty: массив объектов { god, mesyac (1..12), summaKop }
 */
export function ostatok({ startKop, startGod, traty = [], konecGod = TEKUSHIY_GOD }) {
  if (!Number.isFinite(startKop) || startKop <= 0) {
    return { ok: false, oshibka: 'Укажите сумму сертификата больше нуля.' };
  }
  const g0 = Math.floor(Number(startGod));
  const g1 = Math.floor(Number(konecGod));
  if (!Number.isFinite(g0) || g0 < 2007 || g0 > g1 || g1 > TEKUSHIY_GOD) {
    return { ok: false, oshibka: `Укажите год выдачи от 2007 до ${TEKUSHIY_GOD}.` };
  }

  let balans = Math.round(startKop);
  const shagi = [{ data: `01.01.${g0}`, opisanie: 'Начальная сумма сертификата', izmenenieKop: balans, ostatokKop: balans, tip: 'start' }];

  const validTraty = traty
    .map((t) => ({
      god: Math.floor(Number(t.god)),
      mesyac: Math.floor(Number(t.mesyac ?? 6)),
      summaKop: Math.round(Number(t.summaKop)),
    }))
    .filter((t) => Number.isFinite(t.god) && Number.isFinite(t.summaKop) && t.summaKop > 0 && t.god >= g0 && t.god <= g1)
    .sort((a, b) => a.god - b.god || a.mesyac - b.mesyac);

  for (let god = g0; god <= g1; god++) {
    // 1. Траты в январе (до индексации 1 февраля)
    for (const t of validTraty.filter((x) => x.god === god && x.mesyac < 2)) {
      const spis = Math.min(balans, t.summaKop);
      balans -= spis;
      shagi.push({
        data: `01.${String(t.mesyac).padStart(2, '0')}.${god}`,
        opisanie: t.summaKop > spis ? 'Списание (ограничено остатком)' : 'Списание средств',
        izmenenieKop: -spis,
        ostatokKop: balans,
        tip: 'trata',
      });
    }
    // 2. Индексация 1 февраля (если год > g0 и коэффициент официально опубликован)
    if (god > g0 && balans > 0) {
      const idx = INDEKSACIYA.find((x) => x.god === god);
      if (idx) {
        const doIdx = balans;
        balans = Math.round((balans * idx.koef) / idx.del);
        const pribavka = balans - doIdx;
        shagi.push({
          data: `01.02.${god}`,
          opisanie: `Индексация +${idx.procent}\u00a0%`,
          izmenenieKop: pribavka,
          ostatokKop: balans,
          tip: 'indeks',
        });
      }
    }
    // 3. Траты с февраля по декабрь (после индексации 1 февраля)
    for (const t of validTraty.filter((x) => x.god === god && x.mesyac >= 2)) {
      const spis = Math.min(balans, t.summaKop);
      balans -= spis;
      shagi.push({
        data: `01.${String(t.mesyac).padStart(2, '0')}.${god}`,
        opisanie: t.summaKop > spis ? 'Списание (ограничено остатком)' : 'Списание средств',
        izmenenieKop: -spis,
        ostatokKop: balans,
        tip: 'trata',
      });
    }
  }

  return {
    ok: true,
    ostatokKop: balans,
    mozhnoNalichnymi: balans > 0 && balans <= POROG_OSTATKA_KOP,
    shagi,
    soobshenie2027: SOOBSHENIE_2027,
  };
}

/** Аннуитетный платёж по кредиту. Возвращает платёж в копейках (округление до копейки). */
export function annuitetKop(dolgKop, godStavka, mesyacev) {
  if (mesyacev <= 0 || dolgKop <= 0) return 0;
  const r = godStavka / 100 / 12;
  if (r === 0) return Math.round(dolgKop / mesyacev);
  const k = Math.pow(1 + r, mesyacev);
  return Math.round((dolgKop * r * k) / (k - 1));
}

/**
 * Помощник 3: ипотека с материнским капиталом (уменьшение платежа или срока).
 * без советов, что лучше выбрать – только точный расчёт.
 */
export function ipoteka({ dolgKop, stavka, srokMes, kapitalKop, rezhim = 'platezh' }) {
  if (!Number.isFinite(dolgKop) || dolgKop <= 0) return { ok: false, oshibka: 'Укажите остаток долга больше нуля.' };
  if (!Number.isFinite(stavka) || stavka < 0 || stavka > 100) return { ok: false, oshibka: 'Укажите ставку от 0 до 100 % годовых.' };
  const n = Math.floor(Number(srokMes));
  if (!Number.isFinite(n) || n < 1 || n > 600) return { ok: false, oshibka: 'Укажите срок от 1 до 600 месяцев.' };
  if (!Number.isFinite(kapitalKop) || kapitalKop < 0) return { ok: false, oshibka: 'Укажите сумму капитала не меньше нуля.' };

  const staryyPlatezhKop = annuitetKop(dolgKop, stavka, n);
  const staryyVsegoKop = staryyPlatezhKop * n;
  const staryeProcentyKop = Math.max(0, staryyVsegoKop - dolgKop);

  const novyyDolgKop = Math.max(0, dolgKop - kapitalKop);
  if (novyyDolgKop === 0) {
    return {
      ok: true,
      zakryto: true,
      staryyPlatezhKop,
      novyyPlatezhKop: 0,
      staryySrokMes: n,
      novyySrokMes: 0,
      ekonomiyaKop: staryeProcentyKop,
      ostatokKapitalaKop: Math.max(0, kapitalKop - dolgKop),
      rezhim,
    };
  }

  const r = stavka / 100 / 12;
  if (rezhim === 'srok') {
    let novyySrokMes = n;
    let novyyVsegoKop = 0;
    if (r === 0) {
      novyySrokMes = Math.ceil(novyyDolgKop / staryyPlatezhKop);
      novyyVsegoKop = novyyDolgKop;
    } else if (staryyPlatezhKop <= novyyDolgKop * r) {
      novyySrokMes = n;
      novyyVsegoKop = staryyPlatezhKop * n;
    } else {
      const mFloat = -Math.log(1 - (novyyDolgKop * r) / staryyPlatezhKop) / Math.log(1 + r);
      novyySrokMes = Math.max(1, Math.ceil(mFloat));
      // Помесячный точный расчёт последнего платежа
      let ost = novyyDolgKop;
      for (let i = 1; i <= novyySrokMes; i++) {
        const proc = Math.round(ost * r);
        const pl = i === novyySrokMes ? ost + proc : Math.min(staryyPlatezhKop, ost + proc);
        novyyVsegoKop += pl;
        ost = Math.max(0, ost + proc - pl);
        if (ost === 0) {
          novyySrokMes = i;
          break;
        }
      }
    }
    const novyeProcentyKop = Math.max(0, novyyVsegoKop - novyyDolgKop);
    const ekonomiyaKop = Math.max(0, staryeProcentyKop - novyeProcentyKop);
    return {
      ok: true,
      zakryto: false,
      rezhim: 'srok',
      novyyDolgKop,
      staryyPlatezhKop,
      novyyPlatezhKop: staryyPlatezhKop,
      staryySrokMes: n,
      novyySrokMes,
      sokrashchenieMes: Math.max(0, n - novyySrokMes),
      ekonomiyaKop,
      staryeProcentyKop,
      novyeProcentyKop,
    };
  }

  // По умолчанию: уменьшение ежемесячного платежа
  const novyyPlatezhKop = annuitetKop(novyyDolgKop, stavka, n);
  const novyyVsegoKop = novyyPlatezhKop * n;
  const novyeProcentyKop = Math.max(0, novyyVsegoKop - novyyDolgKop);
  const ekonomiyaKop = Math.max(0, staryeProcentyKop - novyeProcentyKop);
  return {
    ok: true,
    zakryto: false,
    rezhim: 'platezh',
    novyyDolgKop,
    staryyPlatezhKop,
    novyyPlatezhKop,
    snizheniePlatezhaKop: Math.max(0, staryyPlatezhKop - novyyPlatezhKop),
    staryySrokMes: n,
    novyySrokMes: n,
    ekonomiyaKop,
    staryeProcentyKop,
    novyeProcentyKop,
  };
}

/** Помощник 4: фильтрация 30 случаев по статусу и группе. */
export function filtrSluchaev({ status = 'vse', gruppa = 'vse', poisk = '' } = {}) {
  const p = String(poisk ?? '').trim().toLowerCase();
  const stem = p.length >= 5 ? p.replace(/[аяоеиыуеюьй]+$/i, '') : p;
  return SLUCHAI_30.filter((item) => {
    if (status !== 'vse' && item.status !== status) return false;
    if (gruppa !== 'vse' && item.gruppa !== gruppa) return false;
    if (p) {
      const hay = `${item.nazv} ${item.poyasn} ${item.gruppa}`.toLowerCase();
      if (!hay.includes(p) && !(stem.length >= 4 && hay.includes(stem))) return false;
    }
    return true;
  });
}

/** Автопроверка банка вопросов: 4 уникальных варианта, нет мусорных приписок в скобках, корректный индекс ответа. */
export function proveritBank(bank = VOPROSY_BANK) {
  const oshibki = [];
  const MUSOR = /\((?:неверно|неправильно|ложно|выдумано|ошибка|для длины|подсказка|лишн|пример|вариант)/i;
  bank.forEach((item, i) => {
    if (!item.q || !item.q.trim()) oshibki.push(`Вопрос ${i + 1}: пустой текст`);
    if (!Array.isArray(item.v) || item.v.length !== 4) {
      oshibki.push(`Вопрос ${i + 1}: должно быть ровно 4 варианта`);
      return;
    }
    const norm = item.v.map((x) => String(x).trim().toLowerCase().replace(/\s+/g, ' '));
    if (new Set(norm).size !== 4) oshibki.push(`Вопрос ${i + 1}: есть повторяющиеся варианты`);
    for (const varText of item.v) {
      if (MUSOR.test(varText)) oshibki.push(`Вопрос ${i + 1}: найдена мусорная приписка в варианте «${varText}»`);
    }
    if (!Number.isInteger(item.ok) || item.ok < 0 || item.ok >= 4) {
      oshibki.push(`Вопрос ${i + 1}: неверный индекс правильного ответа`);
    }
    if (!item.h || !item.h.trim()) oshibki.push(`Вопрос ${i + 1}: пустое пояснение`);
  });
  return { ok: oshibki.length === 0, oshibki };
}

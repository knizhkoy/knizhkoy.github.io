// Движок калькулятора «Сколько грамм в ложке и стакане».
import { chislo, chislom } from './schet.js';
import { GRUPPA_NAZV, MERY, PO_ID, PRODUKTY } from './lozhka-slova.js';

const UNICODE_DROBI = {
  '½': [1, 2],
  '¼': [1, 4],
  '¾': [3, 4],
  '⅓': [1, 3],
  '⅔': [2, 3],
  '⅕': [1, 5],
  '⅖': [2, 5],
  '⅗': [3, 5],
  '⅘': [4, 5],
  '⅙': [1, 6],
  '⅚': [5, 6],
  '⅛': [1, 8],
  '⅜': [3, 8],
  '⅝': [5, 8],
  '⅞': [7, 8],
};

/** Безопасное округление с запятой (не срезает нули у целых чисел ≥ 10). */
export function okr(n, k = 1) {
  const znak = n < 0 ? '−' : '';
  const abs = Math.abs(n);
  if (k <= 0) {
    const c = String(Math.round(abs + 1e-12));
    return znak + (c.length > 4 ? c.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : c);
  }
  let t = (Math.round((abs + 1e-12) * 10 ** k) / 10 ** k).toFixed(k);
  if (t.includes('.')) t = t.replace(/0+$/, '').replace(/\.$/, '');
  const [c, d] = t.split('.');
  const cFmt = c.length > 4 ? c.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : c;
  return `${znak}${cFmt}${d ? `,${d}` : ''}`;
}

/** Разобрать количество: «½», «1½», «1 1/2», «1/3», «1,5», «2.5». */
export function razborKol(t) {
  let s = String(t ?? '').trim().replace(/[−–—]/g, '-');
  if (!s) return null;
  for (const [sim, [a, b]] of Object.entries(UNICODE_DROBI)) {
    if (s.includes(sim)) {
      s = s.replace(new RegExp(`(\\d)${sim}`, 'g'), `$1 ${a}/${b}`);
      s = s.replace(new RegExp(sim, 'g'), `${a}/${b}`);
    }
  }
  const d = chislo(s);
  if (!d) return null;
  const val = chislom(d);
  if (!Number.isFinite(val)) return null;
  return val;
}

/** Красивое округление для кухонных мер. */
export const formatGramm = (n) => {
  if (Math.abs(n) >= 100) return okr(n, 0);
  if (Math.abs(n) >= 10) return okr(n, 1);
  return okr(n, 1);
};

export const formatMera = (n) => {
  if (Math.abs(n) < 0.05) return '0';
  if (Math.abs(n - Math.round(n)) < 0.04) return okr(Math.round(n), 0);
  if (Math.abs(n) >= 10) return okr(n, 1);
  return okr(n, 2);
};

/** Масса одной меры (в граммах) для продукта p. */
export function massaMery(p, mera, sGorkoy = false) {
  const m = MERY[mera];
  if (!p || !m) return null;
  if (mera === 'g') return 1;
  if (mera === 'ml') return p.ro;
  const koef = sGorkoy && m.gorka && !p.zhidkoe ? p.gorka : 1;
  return m.ml * p.ro * koef;
}

/** Поиск и фильтрация продуктов по строке запроса и группе. */
export function poiskProduktov(zapros = '', gruppa = 'vse') {
  const q = String(zapros).trim().toLowerCase().replace(/ё/g, 'е');
  return PRODUKTY.filter((p) => {
    if (gruppa && gruppa !== 'vse' && p.g !== gruppa) return false;
    if (!q) return true;
    const imya = p.n.toLowerCase().replace(/ё/g, 'е');
    const gr = (GRUPPA_NAZV[p.g] ?? '').toLowerCase().replace(/ё/g, 'е');
    return imya.includes(q) || gr.includes(q);
  });
}

/** Главный пересчёт: из выбранной меры → граммы, миллилитры и все меры сразу. */
export function pereschet(idProdukta, kolStr, mera = 'st', sGorkoy = false) {
  const p = PO_ID[idProdukta];
  if (!p) return { oshibka: 'Выберите продукт из списка.' };
  const m = MERY[mera];
  if (!m) return { oshibka: 'Выберите меру.' };

  const raw = String(kolStr ?? '').trim();
  if (!raw) return { oshibka: 'Впишите количество, например 1, ½ или 1,5.' };

  const kol = razborKol(raw);
  if (kol === null) return { oshibka: 'Не удалось понять число. Пишите как 2, 1,5, 1/3 или ½.' };
  if (kol < 0) return { oshibka: 'Количество не может быть отрицательным.' };
  if (kol === 0) return { oshibka: 'Впишите число больше нуля.' };
  if (kol > 100000) return { oshibka: 'Слишком большое число. Проверьте, не лишние ли нули.' };

  const gorkaPrim = Boolean(sGorkoy && m.gorka && !p.zhidkoe);
  const odna = massaMery(p, mera, gorkaPrim);
  const gramm = kol * odna;
  const ml = mera === 'ml' ? kol : gramm / p.ro;

  const vse = ['ch', 'ds', 'st', 's200', 's250', 'ml'].map((k) => {
    const info = MERY[k];
    const g = k === 'ml' ? p.ro : massaMery(p, k, sGorkoy && info.gorka && !p.zhidkoe);
    const val = gramm / g;
    return {
      k,
      n: info.n,
      kor: info.kor,
      znach: val,
      t: formatMera(val),
      gorka: Boolean(sGorkoy && info.gorka && !p.zhidkoe),
    };
  });

  const gorkaTekst = p.zhidkoe
    ? 'для жидкости горка не бывает'
    : m.gorka
      ? gorkaPrim ? 'с горкой' : 'без горки'
      : 'ровно до отметки';

  return {
    produkt: p,
    kol,
    mera: m,
    sGorkoy: gorkaPrim,
    gorkaTekst,
    gramm,
    grammT: formatGramm(gramm),
    ml,
    mlT: formatGramm(ml),
    vse,
    podskazka: p.zhidkoe && sGorkoy ? 'Жидкости и жидкие масла наливают без горки – учтён обычный объём.' : '',
  };
}

/** Склонение русских существительных по числу. */
function sklon(n, odin, dva, pyat) {
  const k = Math.abs(Math.round(n)) % 100;
  const e = k % 10;
  if (k >= 11 && k <= 19) return pyat;
  if (e === 1) return odin;
  if (e >= 2 && e <= 4) return dva;
  return pyat;
}

/** Помощник «Отмерить без весов»: сколько стаканов, столовых и чайных ложек нужно для N г. */
export function otmerit(idProdukta, grammStr, sGorkoy = false, stakanKey = 's200') {
  const p = PO_ID[idProdukta];
  if (!p) return { oshibka: 'Выберите продукт из списка.' };
  const raw = String(grammStr ?? '').trim();
  if (!raw) return { oshibka: 'Впишите массу в граммах, например 100.' };

  const gramm = razborKol(raw);
  if (gramm === null) return { oshibka: 'Не удалось понять массу. Пишите число: 100, 75 или 25,5.' };
  if (gramm < 0) return { oshibka: 'Масса не может быть отрицательной.' };
  if (gramm === 0) return { oshibka: 'Впишите массу больше нуля.' };
  if (gramm > 50000) return { oshibka: 'Слишком большая масса. Для больших порций нужны весы.' };

  const stKey = stakanKey === 's250' ? 's250' : 's200';
  const gStakan = massaMery(p, stKey, false);
  const gSt = massaMery(p, 'st', sGorkoy && !p.zhidkoe);
  const gCh = massaMery(p, 'ch', sGorkoy && !p.zhidkoe);

  let ost = gramm;
  const stakanov = Math.floor(ost / gStakan + 1e-9);
  ost -= stakanov * gStakan;

  let okrSt = stakanov;
  let stLozhek = 0;
  let chLozhek = 0;

  if (ost >= gStakan * 0.94) {
    okrSt += 1;
    ost = 0;
  } else {
    stLozhek = Math.floor(ost / gSt + 1e-9);
    ost -= stLozhek * gSt;
    if (ost > 0) {
      chLozhek = Math.round(ost / gCh);
      if (chLozhek >= 3 && Math.abs(chLozhek * gCh - gSt) < gCh * 0.6) {
        stLozhek += 1;
        chLozhek = 0;
      }
    }
  }

  const chasti = [];
  if (okrSt > 0) {
    const nazvSt = stKey === 's250'
      ? sklon(okrSt, 'гранёный стакан 250 мл', 'гранёных стакана 250 мл', 'гранёных стаканов 250 мл')
      : sklon(okrSt, 'стакан 200 мл', 'стакана 200 мл', 'стаканов 200 мл');
    chasti.push(`${okrSt} ${nazvSt}`);
  }
  if (stLozhek > 0) chasti.push(`${stLozhek} ст. л.`);
  if (chLozhek > 0) chasti.push(`${chLozhek} ч. л.`);

  if (!chasti.length) {
    const dolya = gramm / gCh;
    const fraza = dolya < 0.3 ? 'на кончике ножа (меньше трети ч. л.)' : `≈ ${formatMera(dolya)} ч. л.`;
    return {
      produkt: p,
      gramm,
      grammT: formatGramm(gramm),
      stakanov: 0,
      stLozhek: 0,
      chLozhek: 0,
      polucheno: gramm,
      poluchenoT: formatGramm(gramm),
      fraza,
    };
  }

  const polucheno = okrSt * gStakan + stLozhek * gSt + chLozhek * gCh;
  return {
    produkt: p,
    gramm,
    grammT: formatGramm(gramm),
    stakanov: okrSt,
    stLozhek,
    chLozhek,
    polucheno,
    poluchenoT: formatGramm(polucheno),
    fraza: `≈ ${chasti.join(' + ')}`,
  };
}

/** Пересчёт рецепта: до 12 строк. */
export function pereschetRecepta(byloStr, staloStr, stroki = []) {
  const bylo = razborKol(byloStr);
  const stalo = razborKol(staloStr);
  if (bylo === null || bylo <= 0) return { oshibka: 'Укажите исходное число порций больше нуля.' };
  if (stalo === null || stalo <= 0) return { oshibka: 'Укажите новое число порций больше нуля.' };
  if (bylo > 1000 || stalo > 1000) return { oshibka: 'Число порций должно быть не больше 1000.' };

  const koef = stalo / bylo;
  const rez = [];
  for (const s of stroki.slice(0, 12)) {
    const imya = String(s.n ?? '').trim();
    const kolRaw = String(s.kol ?? '').trim();
    const ed = String(s.ed ?? 'г').trim();
    if (!imya && !kolRaw) continue;
    const kol = razborKol(kolRaw);
    if (kol === null || kol < 0) {
      rez.push({ n: imya || 'Без названия', staloT: '–', ed, oshibka: true });
    } else {
      const novoe = kol * koef;
      rez.push({
        n: imya || 'Ингредиент',
        bylo: kol,
        byloT: formatMera(kol),
        stalo: novoe,
        staloT: formatMera(novoe),
        ed,
        oshibka: false,
      });
    }
  }
  return {
    bylo,
    stalo,
    koef,
    koefT: okr(koef, 2),
    stroki: rez,
  };
}

/** Основные продукты для главной таблицы. */
export const GLAVNAYA_TAB = [
  'sahar', 'sahar-pudra', 'sol', 'soda', 'muka', 'krahmal-kart',
  'voda', 'moloko', 'smetana', 'maslo-rast', 'maslo-sliv', 'med',
  'ris', 'grechka', 'manka', 'gerkules', 'kakao', 'razryhlitel',
].map((id) => PO_ID[id]).filter(Boolean);

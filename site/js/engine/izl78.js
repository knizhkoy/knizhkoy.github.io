// Движок набора страниц «Изложения, 7 и 8 класс: подробные и сжатые».
// Чистая логика без обращения к DOM: фильтрация, подсчёт слов, проверка опорных слов, имён, чисел и трудных слов, сборка страниц PDF.

import { TEKSTY_7 } from './izl78-7.js';
import { TEKSTY_8 } from './izl78-8.js';
import { shirina } from './shirina.js';
import {
  FAQ_7,
  FAQ_8,
  KAK_PISAT,
  OCENKA_OGOVORKA,
  OCENKA_TABL,
  OGE9_RAZD,
  PRIEMY_SZHATIYA,
  TEMY_7,
  TEMY_8,
  VIDY,
  VIDY_PODPIS,
} from './izl78-pravila.js';

export {
  FAQ_7,
  FAQ_8,
  KAK_PISAT,
  OCENKA_OGOVORKA,
  OCENKA_TABL,
  OGE9_RAZD,
  PRIEMY_SZHATIYA,
  TEMY_7,
  TEMY_8,
  TEKSTY_7,
  TEKSTY_8,
  VIDY,
  VIDY_PODPIS,
};

export const KLASSY = [7, 8];

/** Неразрывный пробел после чисел и перед тире: строка не начнётся с тире, число не оторвётся от слова. */
export const tipografika = (s) => String(s).replace(/(\d) (?=[а-яё])/gi, '$1\u00a0').replace(/(\S) – /g, '$1\u00a0– ');

/** Опорное слово «трещин|а»: до черты – основа для поиска, целиком – слово для показа; [её] – чередование в основе. */
const razobratOpornoe = (s) => ({ slovo: s.replace('[её]', 'ё').replace('|', ''), osnova: s.split('|')[0].replace('[её]', 'е').toLowerCase().replace(/ё/g, 'е') });

const podgotovit = (klass) => (x) => ({
  ...x,
  klass,
  abzacy: x.abzacy.map(tipografika),
  plan: x.plan.map(([mysl, op]) => ({ mysl: tipografika(mysl), opornye: op.split(' ').map(razobratOpornoe) })),
  trudnye: x.trudnye.map(([s, o]) => [s, tipografika(o)]),
  voprosy: x.voprosy.map(([vopros, otvet, abzac]) => ({ vopros: tipografika(vopros), otvet: tipografika(otvet), abzac })),
  tvorcheskoe: tipografika(x.tvorcheskoe),
  obrazec: x.obrazec ? x.obrazec.map(tipografika) : null,
  obrazecSzhat: tipografika(x.obrazecSzhat),
});

const BANK_PO_KLASSAM = { 7: TEKSTY_7.map(podgotovit(7)), 8: TEKSTY_8.map(podgotovit(8)) };

export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Склонение существительного после числа. */
export function skl(n, odin, dva, pyat) {
  const m = Math.abs(n) % 100;
  const k = m % 10;
  if (m > 10 && m < 20) return `${n} ${pyat}`;
  if (k === 1) return `${n} ${odin}`;
  if (k >= 2 && k <= 4) return `${n} ${dva}`;
  return `${n} ${pyat}`;
}

export const slovaSkl = (n) => skl(n, 'слово', 'слова', 'слов');

export function tekstyKlassa(klass) {
  return BANK_PO_KLASSAM[Number(klass)] || BANK_PO_KLASSAM[7];
}

export function temyKlassa(klass) {
  return Number(klass) === 8 ? TEMY_8 : TEMY_7;
}

export function podpisTemy(klass, kod) {
  const hit = temyKlassa(klass).find(([k]) => k === kod);
  return hit ? hit[1] : kod;
}

export function podpisVida(vid) {
  return VIDY_PODPIS[vid] || vid;
}

const NAZVANIYA_OBRAZCOV = {
  podrobnoe: 'Образец подробного изложения',
  vyborochnoe: 'Образец выборочного изложения',
  sochinenie: 'Образец изложения с собственным абзацем',
};
/** Образцы к тексту: [заголовок, абзацы]. Для сжатого изложения образец один. */
export const obrazcy = (item) => [
  ...(item.obrazec ? [[NAZVANIYA_OBRAZCOV[item.vid], item.obrazec]] : []),
  ['Образец сжатого изложения', [item.obrazecSzhat]],
];

/** Трудное слово с пояснением. Если пояснение само начинается со слова и тире, ставим двоеточие, а не второе тире. */
export const trudnoeHtml = ([w, o]) => `<b>${esc(w)}</b>${/^[А-Яа-яё ]+\u00a0– /.test(o) ? ':' : '\u00a0–'} ${esc(o)}`;

/** Строка под названием текста: вид, объём, тип и стиль речи, пометки. */
export function opisanieTeksta(item) {
  return [
    slovaSkl(schitatSlova(item.abzacy.join(' '))),
    `изложение ${podpisVida(item.vid)}`,
    `тип речи: ${item.tip}`,
    `стиль: ${item.stil}`,
    ...(item.kontrolnyy === 'polugodie' ? ['контрольное за полугодие'] : item.kontrolnyy === 'god' ? ['итоговое за год'] : []),
    ...(item.vymyslennyy ? ['герой вымышленный'] : []),
  ].join(' · ');
}

export function faqKlassa(klass) {
  return Number(klass) === 8 ? FAQ_8 : FAQ_7;
}

export function vybratTeksty(klass, { vid = 'vse', tema = 'vse', tolkoKontrol = false } = {}) {
  return tekstyKlassa(klass).filter((x) => {
    if (tolkoKontrol && !x.kontrolnyy) return false;
    if (vid && vid !== 'vse' && x.vid !== vid) return false;
    if (tema && tema !== 'vse' && x.tema !== tema) return false;
    return true;
  });
}

export function naytiTekst(klass, id) {
  return tekstyKlassa(klass).find((x) => x.id === id) || null;
}

/** Извлечение только слов (без знаков препинания). Дефисные слова считаются одним словом. */
export function izvechSlova(tekst) {
  if (!tekst) return [];
  const chisto = String(tekst).replace(/[.,!?:;«»„“"()–\u2014\n\r\t]/g, ' ');
  return chisto
    .split(/\s+/)
    .map((s) => s.trim())
    .filter((s) => s && s !== '-' && /[А-Яа-яЁёA-Za-z0-9]/.test(s));
}

export const schitatSlova = (tekst) => izvechSlova(tekst).length;

/** Нормализация слова для нечёткого поиска (ё -> е, нижний регистр). */
export const normSlovo = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^а-яa-z0-9-]/g, '')
    .trim();

/** Расстояние Левенштейна для поиска опечаток в именах и трудных словах. */
export function levenstein(a, b) {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const prev = Array.from({ length: n + 1 }, (_, i) => i);
  const curr = new Array(n + 1);
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

/** Разбивка текста на предложения для чтения вслух. Кусок, который начинается с тире, запятой или строчной буквы, остаётся с предыдущим. */
export function razbitPredlozheniya(tekst) {
  const kuski = String(tekst || '').replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]*»?/g) || [];
  const out = [];
  for (const k of kuski) {
    if (out.length && /^\s*[,–:;а-яё]/.test(k)) out[out.length - 1] += k;
    else out.push(k.trim());
  }
  return out.filter(Boolean);
}

/* ---------- Проверка текста ученика ---------- */

const FORMY_IMEN = {
  Коля: ['коля', 'коли', 'коле', 'колю', 'колей', 'колею'],
  Лена: ['лена', 'лены', 'лене', 'лену', 'леной', 'леною'],
  Петя: ['петя', 'пети', 'пете', 'петю', 'петей', 'петею'],
  Оля: ['оля', 'оли', 'оле', 'олю', 'олей', 'олею'],
  Миша: ['миша', 'миши', 'мише', 'мишу', 'мишей', 'мишею'],
  Катя: ['катя', 'кати', 'кате', 'катю', 'катей', 'катею'],
  Света: ['света', 'светы', 'свете', 'свету', 'светой', 'светою'],
  Игорь: ['игорь', 'игоря', 'игорю', 'игорем', 'игоре'],
};
const PRITYAZHATELNYE = /^((кол|лен|пет|ол|миш|кат|свет)ин|игорев)(а|о|ы|у|ой|ою|ого|ому|ым|ом|ых|ыми)?$/;

/** Опорное слово нашлось: слово начинается с основы, а окончание не длиннее пяти букв (у коротких основ – трёх). */
export const estOpornoe = (osnova, slova) =>
  slova.some((w) => w.startsWith(osnova) && w.length - osnova.length <= (osnova.length <= 3 ? 3 : 5));

/** Слова с заглавной буквы не в начале предложения: среди них ищем имена. */
const slovaSZaglavnoy = (tekst) => [...String(tekst).matchAll(/([а-яёa-z0-9,;)»]\s+)([А-ЯЁ][а-яё]+)/g)].map((m) => m[2]);

function proveritImena(item, tekst) {
  const out = [];
  const vIshodnom = new Set(izvechSlova(item.abzacy.join(' ')).map(normSlovo));
  const dobavit = (vvod, verno) => { if (!out.some((x) => x.vvod === vvod)) out.push({ vvod, verno }); };
  for (const w of slovaSZaglavnoy(tekst)) {
    const n = normSlovo(w);
    if (vIshodnom.has(n) || PRITYAZHATELNYE.test(n)) continue;
    const chyo = Object.keys(FORMY_IMEN).find((i) => FORMY_IMEN[i].includes(n));
    if (chyo) {
      if (!item.imena.includes(chyo) && item.vid !== 'sochinenie') dobavit(w, null);
      continue;
    }
    if (n.length < 3) continue;
    const pohozhe = item.imena.find((i) => FORMY_IMEN[i].some((f) => levenstein(f, n) === 1));
    if (pohozhe) dobavit(w, pohozhe);
  }
  for (const imya of item.imena) {
    if (imya !== 'Света' && izvechSlova(tekst).includes(imya.toLowerCase())) dobavit(imya.toLowerCase(), imya);
  }
  return out;
}

/** Похоже ли слово ученика на трудное слово с ошибкой в основе. Другая форма того же слова ошибкой не считается. */
export function pohozheNaOpechatku(slovo, trudnoe) {
  const [s, t] = [normSlovo(slovo), normSlovo(trudnoe)];
  if (s === t || t.length < 6 || s.length < 5) return false;
  const osn = t.slice(0, -2);
  if (s.startsWith(t.slice(0, Math.max(4, t.length - 4)))) return false;
  if (t.length < 8) return levenstein(s, t) === 1;
  return [osn.length - 1, osn.length, osn.length + 1].some((n) => s.length >= n && s.length - n <= 4 && levenstein(s.slice(0, n), osn) === 1);
}

function sovetObiem(item, n, slovIshod) {
  const dolya = n / slovIshod;
  if (item.vid === 'szhatoe') {
    if (dolya < 0.22) return 'Для сжатого изложения маловато: проверьте, все ли микротемы переданы.';
    if (dolya > 0.5) return 'Для сжатого изложения многовато: попробуйте исключить подробности, обобщить, упростить фразы.';
    return 'Для сжатого изложения объём подходящий.';
  }
  if (item.vid === 'vyborochnoe') {
    const obr = schitatSlova(item.obrazec.join(' '));
    if (n < obr * 0.5) return 'Для выборочного изложения коротко: возможно, взяты не все подробности по теме.';
    if (n > obr * 1.7) return 'Похоже, пересказан почти весь текст. Для выборочного изложения оставьте только нужную тему.';
    return 'Для выборочного изложения объём подходящий.';
  }
  if (dolya < 0.6) return 'Коротко для подробного пересказа: похоже, часть подробностей пропущена.';
  if (item.vid === 'sochinenie') return 'Не забудьте после пересказа добавить собственный абзац.';
  return 'Для подробного изложения объём подходящий.';
}

/** Проверка текста ученика: объём, опорные слова по пунктам плана, имена, числа и трудные слова. Смысл программа не оценивает. */
export function proveritIzlozhenie(item, vvod) {
  const ishodnyy = item.abzacy.join(' ');
  const slovIshod = schitatSlova(ishodnyy);
  const raw = String(vvod || '').trim();
  const pusto = { pusto: true, slovNapisano: 0, slovIshod, punkty: [], imena: [], trudnye: [], chisla: [], sovet: 'Сначала напишите изложение, потом нажмите «Проверить».' };
  const slova = izvechSlova(raw);
  if (!slova.length) return pusto;
  const norm = slova.map(normSlovo);
  const punkty = item.plan.map(({ mysl, opornye }) => ({
    mysl,
    est: opornye.filter((o) => estOpornoe(o.osnova, norm)).map((o) => o.slovo),
    net: opornye.filter((o) => !estOpornoe(o.osnova, norm)).map((o) => o.slovo),
  }));

  const ishodnye = new Set(izvechSlova(ishodnyy).map(normSlovo));
  const trudnye = [];
  for (const [t] of item.trudnye) {
    const i = norm.findIndex((w) => !ishodnye.has(w) && pohozheNaOpechatku(w, t));
    if (i >= 0) trudnye.push({ vvod: slova[i], verno: t });
  }

  const chislaTeksta = [...ishodnye].filter((w) => /^\d+$/.test(w));
  const chisla = item.vid === 'sochinenie' ? [] : [...new Set(norm.filter((w) => /^\d{2,}$/.test(w) && !ishodnye.has(w)))]
    .map((w) => ({ vvod: w, verno: chislaTeksta.filter((c) => c.length === w.length) }))
    .filter((x) => x.verno.length);

  return {
    pusto: false,
    slovNapisano: slova.length,
    slovIshod,
    punkty,
    imena: proveritImena(item, raw),
    trudnye,
    chisla,
    sovet: `Написано ${slovaSkl(slova.length)}, в исходном тексте ${slovaSkl(slovIshod)}. ${sovetObiem(item, slova.length, slovIshod)}`,
  };
}

/* ---------- Сборка страниц PDF прямо в браузере (для engine/list-pdf.js) ---------- */

// Делим только по обычному пробелу: неразрывный остаётся внутри строки.
const razbitPdf = (t, w, size, zhirno = false) => {
  const st = [''];
  for (const s of String(t).replace(/[\t\n\r]+/g, ' ').split(' ').filter(Boolean)) {
    const p = `${st[st.length - 1]} ${s}`.trim();
    if (st[st.length - 1] && shirina(p, size, zhirno) > w) st.push(s);
    else st[st.length - 1] = p;
  }
  // Очень длинное «слово» без пробелов режем, чтобы не ушло за край листа.
  return st.flatMap((s) => {
    const out = [];
    let k = s;
    while (shirina(k, size, zhirno) > w) {
      let n = k.length - 1;
      while (n > 1 && shirina(k.slice(0, n), size, zhirno) > w) n -= 1;
      out.push(k.slice(0, n));
      k = k.slice(n);
    }
    return [...out, k];
  });
};

const NIZ_PDF = 280;
const OTV = '#b30062';

/** Листы А4 для кнопки «Скачать PDF»: план и текст ученика (сколько страниц понадобится), затем образцы. */
export function stranicyIzlozheniya(klass, item, uchenikText = '') {
  const listy = [];
  let list;
  let y;
  const novyy = (podzag) => {
    list = [
      { t: item.nazv, x: 105, y: 18, size: item.nazv.length > 34 ? 6.2 : 7, zhirno: true },
      { t: `Изложение ${podpisVida(item.vid)}, ${klass}\u00a0класс · ${podzag}`, x: 105, y: 25.5, size: 4.2, c: '#444' },
      { t: 'книжкой.рф', x: 105, y: 291, size: 3.4, c: '#777' },
    ];
    listy.push(list);
    y = 37;
  };
  const stroki = (t, podzag, o = {}) => {
    const size = o.size ?? 4.4;
    const shag = size * 1.4;
    for (const s of razbitPdf(t, 182, size, o.zhirno)) {
      if (y > NIZ_PDF) novyy(podzag);
      list.push({ t: s, x: 14, y, size, sleva: true, c: o.c ?? '#121212', ...(o.zhirno ? { zhirno: true } : {}) });
      y += shag;
    }
    y += o.posle ?? 1.2;
  };
  const razdel = (t, podzag) => {
    if (list.length > 3) y += 3;
    if (y > NIZ_PDF - 16) novyy(podzag);
    stroki(t, podzag, { size: 4.8, zhirno: true, c: OTV, posle: 1 });
  };

  const moy = 'твоя работа';
  novyy(moy);
  razdel('План текста', moy);
  item.plan.forEach((q, i) => stroki(`${i + 1}. ${q.mysl}`, moy, { posle: 0 }));
  razdel('Трудные слова', moy);
  stroki(`${item.trudnye.map(([s]) => s).join(', ')}.`, moy, { posle: 0 });
  razdel('Твоё изложение', moy);
  const abzacyUch = String(uchenikText || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
  for (const a of abzacyUch) stroki(a, moy);
  if (!abzacyUch.length) {
    for (let ly = y + 5; ly <= NIZ_PDF + 1; ly += 9) list.push({ d: `M14 ${ly.toFixed(1)}L196 ${ly.toFixed(1)}`, m: [0, 0, 1], stroke: '#99a8b8', lw: 0.22 });
  }

  const svereno = 'образцы для сравнения';
  novyy(svereno);
  for (const [nazv, abzacy] of obrazcy(item)) {
    razdel(`${nazv} (${slovaSkl(schitatSlova(abzacy.join(' ')))})`, svereno);
    for (const a of abzacy) stroki(a, svereno);
  }
  razdel('Ответы на вопросы к тексту', svereno);
  item.voprosy.forEach((v, i) => stroki(`${i + 1}. ${v.vopros} ${v.otvet}`, svereno));
  return listy;
}

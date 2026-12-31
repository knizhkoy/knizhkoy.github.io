// Движок страницы «Итоговое сочинение 2026/27»: подсчёт слов по правилам ФИПИ, проверка требований и критериев, подбор книг и страницы PDF.
import { shirina } from './shirina.js';
import { RAZDELY, TEMY } from './itogsoch-temy.js';
import { KNIGI } from './itogsoch-knigi.js';
import {
  DATY_PRAVILA,
  FAQ,
  KRITERII,
  PLAN_TRI_NEDELI,
  POSLE_NEZACHETA,
  STRUKTURA,
  SVYAZKI,
  TEMY_DEKABR,
  TEMY_ISTORIYA,
  TREBOVANIYA,
  TRENAZHER_DOVOD,
  TRENAZHER_LOGIKA,
  TRENAZHER_SHTAMP,
  VSTUPLENIYA,
  ZAKLYUCHENIYA,
} from './itogsoch-materialy.js';
import { OBRAZCY_1 } from './itogsoch-obrazcy-1.js';
import { OBRAZCY_2 } from './itogsoch-obrazcy-2.js';

export const OBRAZCY = [...OBRAZCY_1, ...OBRAZCY_2];
export {
  DATY_PRAVILA,
  FAQ,
  KNIGI,
  KRITERII,
  PLAN_TRI_NEDELI,
  POSLE_NEZACHETA,
  RAZDELY,
  STRUKTURA,
  SVYAZKI,
  TEMY,
  TEMY_DEKABR,
  TEMY_ISTORIYA,
  TREBOVANIYA,
  TRENAZHER_DOVOD,
  TRENAZHER_LOGIKA,
  TRENAZHER_SHTAMP,
  VSTUPLENIYA,
  ZAKLYUCHENIYA,
};

export const MIN_SLOV = 250;
export const REK_SLOV = 350;

const skl = (n, odin, dva, mnogo) => {
  const k = Math.abs(Number(n) || 0) % 100;
  const e = k % 10;
  return `${n}\u00a0${k > 10 && k < 20 ? mnogo : e === 1 ? odin : e >= 2 && e <= 4 ? dva : mnogo}`;
};
export const slovTekst = (n) => skl(n, 'слово', 'слова', 'слов');
export const abzacyTekst = (n) => skl(n, 'абзац', 'абзаца', 'абзацев');
export const knigTekst = (n) => skl(n, 'книга', 'книги', 'книг');

/**
 * Подсчёт слов по правилам ФИПИ для итогового сочинения:
 * – считаются все слова, включая служебные;
 * – последовательность без пробела – одно слово («всё-таки» – 1, «всё же» – 2);
 * – инициалы с фамилией – одно слово («М.Ю. Лермонтов» – 1);
 * – цифры и прочие символы не учитываются («5 лет» – 1, «пять лет» – 2).
 */
export function schitatSlova(tekst) {
  return String(tekst || '')
    .replace(/(^|[\s«„"(])[А-ЯЁ]\.\s?(?:[А-ЯЁ]\.\s?)?(?=[А-ЯЁ][а-яё])/gu, '$1')
    .split(/\s+/)
    .filter((s) => {
      const chistoe = s.replace(/^[«„"'([]+|[»“"')\],;:!?…]+$/g, '');
      return /[А-Яа-яЁёA-Za-z]/.test(chistoe) && !/^[IVXLC]+[.,]?$/.test(chistoe);
    }).length;
}

const abzacy = (tekst) => String(tekst || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
export const schitatAbzacy = (tekst) => abzacy(tekst).length;

const NE_POVTOR = new Set([
  'только', 'если', 'чтобы', 'потому', 'поэтому', 'также', 'тоже', 'очень', 'этот', 'этого', 'этой', 'этом', 'этому',
  'быть', 'была', 'были', 'было', 'будет', 'есть', 'когда', 'себе', 'себя', 'свой', 'своя', 'свои', 'свою', 'своей',
  'своих', 'который', 'которая', 'которое', 'которые', 'даже', 'через', 'перед', 'после', 'теперь', 'него', 'неё', 'ними',
  'человек', 'человека', 'людей', 'люди', 'жизни', 'жизнь', 'герой', 'героя',
]);

export function naytiPovtory(tekst) {
  const karta = new Map();
  for (const w of String(tekst || '').toLowerCase().match(/[а-яё]{4,}/g) || []) {
    if (!NE_POVTOR.has(w)) karta.set(w, (karta.get(w) || 0) + 1);
  }
  return [...karta].filter(([, n]) => n >= 5).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([slovo, skolko]) => ({ slovo, skolko }));
}

export const poluchitRazdel = (id) => RAZDELY.find((r) => r.id === String(id)) || RAZDELY[0];
export const temyPoRazdelu = (razdelId) => TEMY.filter((t) => !razdelId || t.razdel === String(razdelId));

export function podobratKnigi({ razdel = '', podrazdel = '', poisk = '' } = {}) {
  const q = String(poisk || '').trim().toLowerCase().replaceAll('ё', 'е');
  return KNIGI.filter((k) => {
    if (razdel && !k.razdely.includes(String(razdel))) return false;
    if (podrazdel && !k.podrazdely.includes(String(podrazdel))) return false;
    if (!q) return true;
    const telo = `${k.avtor} ${k.nazvanie} ${k.oChem} ${k.epizody.join(' ')}`.toLowerCase().replaceAll('ё', 'е');
    return telo.includes(q);
  });
}

export function proveritSochinenie({
  slov = 0,
  samostoyat = false,
  k1 = false,
  k2 = false,
  k3 = false,
  k4 = false,
  k5 = false,
}) {
  const t1 = slov >= MIN_SLOV;
  const t2 = Boolean(samostoyat);
  if (!t1) {
    return {
      zachet: false,
      t1,
      t2,
      dop: 0,
      prichina: `Не выполнено требование № 1: нужно минимум ${MIN_SLOV} слов (сейчас ${slovTekst(slov)}). Работу не проверяют по критериям.`,
    };
  }
  if (!t2) {
    return {
      zachet: false,
      t1,
      t2,
      dop: 0,
      prichina: 'Требование № 2 не отмечено. Текст должен быть вашим: без списанных и заученных чужих фрагментов.',
    };
  }
  const dop = [k3, k4, k5].filter(Boolean).length;
  if (!k1) return { zachet: false, t1, t2, dop, prichina: 'Не отмечен К1 «Соответствие теме». Без него за всю работу ставят «незачёт».' };
  if (!k2) return { zachet: false, t1, t2, dop, prichina: 'Не отмечен К2 «Аргументация»: нужен хотя бы один разобранный литературный эпизод. Без К2 за всю работу ставят «незачёт».' };
  if (dop < 1) return { zachet: false, t1, t2, dop, prichina: 'Кроме К1 и К2, нужен зачёт хотя бы по одному из критериев К3, К4 или К5.' };
  return { zachet: true, t1, t2, dop, prichina: 'По вашим отметкам выполнены оба требования, К1, К2 и хотя бы один из критериев К3–К5.' };
}

export function razobratChernovik({ razdel = '1', tema = '', chernovik = '', proverka = {} }) {
  const tekst = String(chernovik || '').trim();
  const slov = schitatSlova(tekst);
  const res = proveritSochinenie({ ...proverka, slov });
  const [status, sovet] = slov === 0
    ? ['malo', 'Начните со вступления и ясного ответа на вопрос темы (50–70 слов).']
    : slov < MIN_SLOV
      ? ['malo', `До минимума не хватает: ${slovTekst(MIN_SLOV - slov)}. Добавьте детали эпизода или второй литературный пример.`]
      : slov < REK_SLOV
        ? ['norm', `Минимум 250 слов набран. До рекомендуемых ${REK_SLOV} слов осталось ${slovTekst(REK_SLOV - slov)}.`]
        : ['ok', 'Рекомендуемый объём достигнут. Проверьте оба требования и критерии К1–К5.'];
  return {
    razdel: poluchitRazdel(razdel),
    tema: String(tema || '').trim(),
    tekst,
    slov,
    abzacy: schitatAbzacy(tekst),
    povtory: naytiPovtory(tekst),
    rezultat: res,
    status,
    sovet,
  };
}

export function obrazecPoTeme(tema) {
  const t = String(tema || '').trim();
  return OBRAZCY.find((o) => o.tema === t) || null;
}

/** Страницы PDF для кнопки «Скачать PDF» (рисует listyPdf из engine/list-pdf.js). */
export function stranicyPdf(dannye) {
  const r = razobratChernovik(dannye);
  const NIZ = 278;
  const clean = (s) => String(s || '').replace(/\u2014/g, '–');
  const pages = [[
    { t: 'Итоговое сочинение 2026/27: черновик', x: 105, y: 18, size: 7 },
    { t: r.tekst ? `${slovTekst(r.slov)}, ${abzacyTekst(r.abzacy)}` : 'не меньше 250 слов, рекомендуется от 350', x: 105, y: 26, size: 4.8, c: '#444444' },
  ]];
  let y = 38;
  const mesto = (h) => { if (y + h > NIZ) { pages.push([]); y = 20; } };
  const abzac = (txt, o = {}) => {
    const size = o.size ?? 4.8;
    let st = '';
    const pechat = () => { mesto(0); pages.at(-1).push({ t: st, x: 14, y, size, sleva: true, ...o }); y += size * 1.38; };
    for (const s of clean(txt).split(/\s+/).filter(Boolean)) {
      const p = st ? `${st} ${s}` : s;
      if (st && shirina(p, size, o.zhirno) > 172) { pechat(); st = s; } else st = p;
    }
    if (st) pechat();
  };
  const zag = (t) => { mesto(16); y += 3; abzac(t, { size: 5.2, zhirno: true, c: '#b30062' }); y += 0.8; };

  zag(`Раздел ${r.razdel.id}. ${r.razdel.nazvanie}`);
  abzac(r.tema || 'Запишите тему сочинения: _________________________________');
  zag('План');
  STRUKTURA.forEach(([ch, v]) => { abzac(`${ch} (${v})`); y += 0.6; });
  zag('Черновик');
  if (r.tekst) {
    for (const a of abzacy(r.tekst)) { abzac(a); y += 2; }
  } else {
    for (y += 4; y <= 232; y += 9) pages.at(-1).push({ d: `M14 ${y}L196 ${y}`, m: [0, 0, 1], stroke: '#888888', lw: 0.25 });
  }
  mesto(28);
  zag('Самопроверка по вашим отметкам');
  abzac(`Итог проверки: ${r.rezultat.zachet ? 'зачёт' : 'незачёт'}. ${r.rezultat.prichina}`);
  return pages;
}

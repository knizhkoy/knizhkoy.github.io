// Движок страницы «Проекты по английскому языку»: 80 тем, правила грамматики (a/an, he/she/it, множественное число),
// подбор тем, сборка проекта и раскладка листа А4 для PDF и экрана.
import { FRAZY_VYSTUPLENIYA, INTERESY, KLASSY, NEISCHISL, NEPRAV_MNOZH, OSHIBKI, QUIZ_BANK } from './proeng-slova.js';
import { TEMY_1 } from './proeng-temy-1.js';
import { TEMY_2 } from './proeng-temy-2.js';
import { shirina } from './shirina.js';
import { translit } from './translit.js';

const GORODA_EN = { москва: 'Moscow', 'санкт-петербург': 'Saint Petersburg', 'нижний новгород': 'Nizhny Novgorod', 'великий новгород': 'Veliky Novgorod', 'ростов-на-дону': 'Rostov-on-Don', казань: 'Kazan', тверь: 'Tver', пермь: 'Perm', рязань: 'Ryazan', ярославль: 'Yaroslavl', ставрополь: 'Stavropol', севастополь: 'Sevastopol', симферополь: 'Simferopol', астрахань: 'Astrakhan', тюмень: 'Tyumen', сочи: 'Sochi', екатеринбург: 'Yekaterinburg' };
const IMENA_EN = { катя: 'Kate', коля: 'Nick', лена: 'Lena', миша: 'Misha', игорь: 'Igor' };
/** Русское имя или город латиницей: в английском тексте кириллице не место. */
export function poAngliyski(s, slovar = {}) {
  const t = String(s ?? '').trim();
  if (!/[а-яё]/i.test(t)) return t;
  return slovar[t.toLowerCase()] ?? translit(t.replace(/[ьъ]/gi, ''));
}

export { KLASSY, INTERESY, FRAZY_VYSTUPLENIYA, OSHIBKI, QUIZ_BANK };
export const TEMY = [...TEMY_1, ...TEMY_2];

export const PET_SLOVAR = [
  ['cat', 'кошка'],
  ['dog', 'собака'],
  ['hamster', 'хомяк'],
  ['parrot', 'попугай'],
  ['owl', 'сова'],
  ['iguana', 'игуана'],
  ['rabbit', 'кролик'],
  ['fish', 'рыбка'],
  ['turtle', 'черепаха'],
  ['guinea pig', 'морская свинка'],
];

export const SEASON_SLOVAR = [
  ['spring', 'весна'],
  ['summer', 'лето'],
  ['autumn', 'осень'],
  ['winter', 'зима'],
];

export const HOBBY_SLOVAR = [
  ['drawing', 'рисование'],
  ['reading', 'чтение'],
  ['swimming', 'плавание'],
  ['cycling', 'катание на велосипеде'],
  ['playing chess', 'игра в шахматы'],
  ['music', 'музыка'],
  ['gardening', 'уход за растениями'],
  ['photography', 'фотография'],
];

export const OFORMLENIYA = {
  solnce: { imya: 'Солнечное', ramka: '#e59a00', zalivka: '#fff7d6', akcent: '#b36b00' },
  nebo: { imya: 'Небесное', ramka: '#2a5db0', zalivka: '#eef5ff', akcent: '#1e4280' },
  list: { imya: 'Лиственное', ramka: '#2e7d32', zalivka: '#edf7ee', akcent: '#1b5e20' },
  malina: { imya: 'Ягодное', ramka: '#b30062', zalivka: '#fdebf3', akcent: '#8c004d' },
};

const AN_ISKLYUCH = /^(hour|honest|honour|heir|herb)/i;
const A_ISKLYUCH = /^(uni|use|eur|one[- ]|ufo|utensil|ukulele|once)/i;

/** Выбор артикля a / an по первому звуку слова (британский английский). */
export function artikl(fraza) {
  const s = String(fraza ?? '').trim().toLowerCase().replace(/^[^a-z]+/, '');
  if (!s) return 'a';
  const pervoe = s.split(/\s+/)[0];
  if (NEISCHISL.has(s)) return '';
  if (AN_ISKLYUCH.test(pervoe)) return 'an';
  if (A_ISKLYUCH.test(pervoe)) return 'a';
  return /^[aeiou]/.test(pervoe) ? 'an' : 'a';
}

/** Слово с артиклем a/an, если оно исчисляемое. */
export function sArtiklem(fraza) {
  const s = String(fraza ?? '').trim();
  if (!s) return 'a pet';
  const art = artikl(s);
  return art ? `${art} ${s}` : s;
}

/** Множественное число существительного. */
export function mnozh(slovo) {
  const s = String(slovo ?? '').trim().toLowerCase();
  if (!s) return '';
  if (NEPRAV_MNOZH[s]) return NEPRAV_MNOZH[s];
  if (NEISCHISL.has(s)) return s;
  if (s.endsWith('f') && s.length > 2 && !/^(roof|cliff|chief|belief|chef)$/.test(s)) return `${s.slice(0, -1)}ves`;
  if (s.endsWith('fe') && s.length > 2) return `${s.slice(0, -2)}ves`;
  if (/[^aeiou]y$/.test(s)) return `${s.slice(0, -1)}ies`;
  if (/(s|ss|sh|ch|x|z)$/.test(s)) return `${s}es`;
  if (/[^aeiou]o$/.test(s) && /^(hero|echo|tomato|potato|veto)$/.test(s)) return `${s}es`;
  return `${s}s`;
}

/** Форма глагола Present Simple для he/she/it. */
export function glagolHeSheIt(glagol) {
  const s = String(glagol ?? '').trim().toLowerCase();
  if (!s) return '';
  if (s === 'be') return 'is';
  if (s === 'have') return 'has';
  if (s === 'do') return 'does';
  if (s === 'go') return 'goes';
  if (s === 'can' || s === 'must' || s === 'should' || s === 'will') return s;
  if (/[^aeiou]y$/.test(s)) return `${s.slice(0, -1)}ies`;
  if (/(s|ss|sh|ch|x|z|o)$/.test(s)) return `${s}es`;
  return `${s}s`;
}

/** Убирает двойные точки, лишние пробелы и висячие знаки. */
export function ochistitTekst(t) {
  return String(t ?? '')
    .replace(/\s+/g, ' ')
    .replace(/\.{2,}/g, '.')
    .replace(/,\s*\./g, '.')
    .replace(/\s+([,.!?:;])/g, '$1')
    .trim();
}

export function naytiTemu(id) {
  return TEMY.find((t) => t.id === id) ?? TEMY[0];
}

/** Помощник 1: подбор 3 тем по классу и интересу. */
export function podborTem(klass = 0, interes = 'vse') {
  const k = Number(klass) || 0;
  let spisok = TEMY.filter((t) => !k || t.klass === k);
  if (interes && interes !== 'vse') {
    const tochno = spisok.filter((t) => t.interes.includes(interes));
    if (tochno.length >= 3) return tochno.slice(0, 3);
    const dopoln = spisok.filter((t) => !t.interes.includes(interes));
    return [...tochno, ...dopoln].slice(0, 3);
  }
  return spisok.slice(0, 3);
}

const naytiRu = (slovar, en, def) => {
  const hit = slovar.find(([e]) => e.toLowerCase() === String(en ?? '').trim().toLowerCase());
  return hit ? hit[1] : (def || en);
};

/** Замена подстановок в строке текста проекта. */
function podstavit(str, p, en = false) {
  return ochistitTekst(
    String(str)
      .replace(/\{city\}/g, en ? p.cityEn : p.city)
      .replace(/\{season\}/g, p.seasonEn)
      .replace(/\{pet\}/g, p.petEn)
      .replace(/\{pet_ru\}/g, p.petRu)
      .replace(/\{a_pet\}/g, sArtiklem(p.petEn))
      .replace(/\{hobby\}/g, p.hobbyEn)
      .replace(/\{hobby_ru\}/g, p.hobbyRu),
  );
}

/** Помощник 2: сборка проекта с подставленными словами и переводом. */
export function sobratProekt(temaId, opt = {}) {
  const tema = naytiTemu(temaId);
  const imya = String(opt.imya ?? 'Катя').trim() || 'Катя';
  const klassStr = String(opt.klassStr ?? `${tema.klass} «А»`).trim() || `${tema.klass} «А»`;
  const city = String(opt.city ?? 'Казань').trim() || 'Казань';
  const petEn = String(opt.pet ?? 'cat').trim().toLowerCase() || 'cat';
  const petRu = naytiRu(PET_SLOVAR, petEn, opt.petRu ?? petEn);
  const seasonEn = String(opt.season ?? 'summer').trim().toLowerCase() || 'summer';
  const seasonRu = naytiRu(SEASON_SLOVAR, seasonEn, seasonEn);
  const hobbyEn = String(opt.hobby ?? 'drawing').trim().toLowerCase() || 'drawing';
  const hobbyRu = naytiRu(HOBBY_SLOVAR, hobbyEn, opt.hobbyRu ?? hobbyEn);

  const cityEn = poAngliyski(city, GORODA_EN);
  const imyaEn = poAngliyski(imya, IMENA_EN);
  const p = { imya, klassStr, city, cityEn, petEn, petRu, seasonEn, seasonRu, hobbyEn, hobbyRu };

  const predlozheniya = tema.tekst.map(([en, ru], idx) => {
    let e = podstavit(en, p, true);
    let r = podstavit(ru, p);
    if (idx === 0 && /My name is (Kate|Nick|Misha)/i.test(e) && opt.imya) {
      e = e.replace(/My name is (Kate|Nick|Misha)/i, `My name is ${imyaEn}`);
      r = r.replace(/Меня зовут (Катя|Коля|Миша)/i, `Меня зовут ${imya}`);
    }
    r = r.replace(/\b(spring|summer|autumn|winter)\b/gi, (m) => naytiRu(SEASON_SLOVAR, m, m));
    return [e, r];
  });

  const voprosy = tema.voprosy.map(([enQ, ruQ, enA, ruA]) => [
    podstavit(enQ, p, true),
    podstavit(ruQ, p),
    podstavit(enA, p, true),
    podstavit(ruA, p).replace(/\b(spring|summer|autumn|winter)\b/gi, (m) => naytiRu(SEASON_SLOVAR, m, m)),
  ]);

  return {
    tema,
    imya,
    klassStr,
    city,
    petEn,
    petRu,
    seasonEn,
    seasonRu,
    hobbyEn,
    hobbyRu,
    predlozheniya,
    voprosy,
    slova: tema.slova,
  };
}

const razbitStr = (t, w, size, zhirno = false) => {
  const st = [''];
  for (const s of String(t).split(/\s+/)) {
    if (!s) continue;
    const p = `${st.at(-1)} ${s}`.trim();
    if (st.at(-1) && shirina(p, size, zhirno) > w) st.push(s);
    else st[st.length - 1] = p;
  }
  return st;
};

/** Построение одного листа А4 (210 × 297 мм) в формате list-pdf.js / vSvg. */
export function proektNaList(proekt, oformKey = 'nebo') {
  const c = OFORMLENIYA[oformKey] ?? OFORMLENIYA.nebo;
  const out = [];
  const ramka = (x, y, w, h, fill = 'none', stroke = c.ramka, lw = 0.5) => out.push({
    d: `M${x} ${y}h${w}v${h}h${-w}Z`,
    m: [0, 0, 1],
    fill,
    stroke,
    lw,
  });
  const tekst = (t, x, y, size, o = {}) => out.push({ t: String(t), x, y, size, ...o });

  // Внешняя рамка (6..280 мм, строго внутри безопасной зоны)
  ramka(10, 8, 190, 272, '#ffffff', c.ramka, 0.8);
  ramka(12, 10, 186, 268, 'none', c.ramka, 0.25);

  // Шапка
  ramka(16, 15, 178, 24, c.zalivka, c.ramka, 0.35);
  tekst(proekt.tema.nazvEn, 105, 25, proekt.tema.nazvEn.length > 30 ? 6 : 7.2, { c: c.akcent });
  tekst(`${proekt.tema.nazvRu}  |  ${proekt.imya}, ${proekt.klassStr}, г. ${proekt.city}`, 105, 34, 4.1, { c: '#333333' });

  // Поле для рисунка
  const picH = 62;
  ramka(16, 44, 178, picH, '#fafafa', c.ramka, 0.4);
  tekst('My picture (место для рисунка)', 105, 52, 3.8, { c: '#666666' });
  const pod = razbitStr(`Идея: ${proekt.tema.risunok}`, 156, 4.2, false);
  pod.slice(0, 2).forEach((s, i) => tekst(s, 105, 96 + i * 6, 4.2, { c: '#555555' }));

  // Текст проекта
  let y = 114;
  tekst('My Project Text', 16, y, 5.6, { sleva: true, zhirno: true, c: c.akcent });
  y += 8.5;
  const maxTextY = 216;
  // самый крупный шрифт, при котором весь текст помещается
  const vysota = (sz) => proekt.predlozheniya.reduce((a, [en]) => a + razbitStr(en, 164, sz, false).length * sz * 1.42 + 1.2, 0);
  let lineSize = 6.4;
  while (lineSize > 3.6 && y + vysota(lineSize) > maxTextY + 2) lineSize = Math.round((lineSize - 0.2) * 10) / 10;
  const lineStep = lineSize * 1.42;
  for (const [en] of proekt.predlozheniya) {
    const stroki = razbitStr(en, 164, lineSize, false);
    for (const s of stroki) {
      if (y > maxTextY) break;
      tekst(s, 16, y, lineSize, { sleva: true, c: '#222222' });
      y += lineStep;
    }
    y += 1.2;
    if (y > maxTextY) break;
  }

  // Словарь (8 слов в 2 колонки)
  const dictY = 224;
  ramka(16, dictY, 178, 49, c.zalivka, c.ramka, 0.35);
  tekst('Key Words (8 слов)', 20, dictY + 7, 5, { sleva: true, zhirno: true, c: c.akcent });
  proekt.slova.slice(0, 8).forEach(([en, ru], i) => {
    const col = i < 4 ? 0 : 1;
    const row = i % 4;
    const x = col === 0 ? 20 : 107;
    const ly = dictY + 15 + row * 8;
    const line = `${en} – ${ru}`;
    const k = Math.min(1, 78 / Math.max(1, shirina(line, 4.8, false)));
    tekst(line, x, ly, 4.8 * k, { sleva: true, c: '#222222' });
  });

  return out;
}

export function formatTimer(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function peremeshat(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

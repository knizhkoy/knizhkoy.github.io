// Движок карточек по русскому языку для 2–4 классов.
// Без привязки к странице: работает и в браузере, и в тестах Node.
import { TEMY_2A } from './karrus-slova-2.js';
import { TEMY_2B } from './karrus-slova-2b.js';
import { TEMY_3A } from './karrus-slova-3.js';
import { TEMY_3B } from './karrus-slova-3b.js';
import { TEMY_4A } from './karrus-slova-4.js';
import { TEMY_4B } from './karrus-slova-4b.js';
import { shirina } from './shirina.js';

export const KLASSY = [2, 3, 4];

const BANK = {
  2: [...TEMY_2A, ...TEMY_2B],
  3: [...TEMY_3A, ...TEMY_3B],
  4: [...TEMY_4A, ...TEMY_4B],
};

export const TEMY_VS = BANK;

export const OTV_CVET = '#b30062';

/** Склонение существительного при числе: skl(3, 'буква', 'буквы', 'букв') -> 'буквы'. */
export function skl(n, one, few, many) {
  const m = Math.abs(Math.trunc(Number(n) || 0)) % 100;
  const k = m % 10;
  if (m >= 11 && m <= 19) return many;
  if (k === 1) return one;
  if (k >= 2 && k <= 4) return few;
  return many;
}

/** Псевдослучайный генератор от номера партии (mulberry32). */
function gen(partiya) {
  let a = (Number(partiya) || 1) >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function peremeshat(arr, rnd) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

export function temyKlassa(klass) {
  const k = Number(klass);
  return BANK[k] ? BANK[k] : BANK[3];
}

export function temaPoId(klass, temaId) {
  const list = temyKlassa(klass);
  if (temaId === 'smesh' || temaId === 'chetvert') return null;
  return list.find((t) => t.id === temaId) || list[0];
}

/** Нормализация ответа ученика для мягкого сравнения. */
export function normalizovat(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»"'.,!?;:()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Деление слова дефисами: «дос-ка» и «до-ска» верны оба, но часть без гласной, одну букву и отрыв ь, ъ, й не принимаем. */
function deleniyeVerno(obrazec, vvod) {
  if (obrazec.replace(/-/g, '') !== vvod.replace(/-/g, '')) return false;
  const ch = vvod.split('-');
  if (ch.length !== obrazec.split('-').length) return false;
  return ch.every((c, i) => c.length > 1 && /[аеиоуыэюя]/.test(c) && (!i || (!/^[ьъй]/.test(c) && !/^([^аеиоуыэюя])\1/.test(c) && !(/[^аеиоуыэюяьъй]$/.test(ch[i - 1]) && /^[аеиоуыэюя]/.test(c)))));
}

export function proveritOtvet(zadanie, vvod) {
  const nv = normalizovat(vvod);
  const no = normalizovat(zadanie.otvet);
  if (!nv) return { verno: false, pusto: true, normaVvod: nv, normaOtvet: no };
  const bezKraev = (s) => s.replace(/(^|\s)-+|-+(?=\s|$)/g, '$1');
  let verno = nv === no || bezKraev(nv) === bezKraev(no) || (/\d/.test(no) && nv.replace(/-/g, '') === no.replace(/-/g, ''));
  if (!verno && /^[а-я]+(-[а-я]+)+$/.test(no)) verno = deleniyeVerno(no, nv);
  if (verno && /^[А-ЯЁ]$/.test(zadanie.otvet)) verno = String(vvod).trim() === zadanie.otvet; // большая буква – и есть ответ
  return { verno, pusto: false, normaVvod: nv, normaOtvet: no };
}

/** Собрать пул заданий для темы (или смешанного набора). */
function pulZadaniy(klass, temaId, rnd) {
  const list = temyKlassa(klass);
  if (temaId === 'smesh' || temaId === 'chetvert') {
    const vs = [];
    for (const t of list) {
      const s = peremeshat(t.slova, rnd).slice(0, 6).map((x) => ({ ...x, temaNazv: t.nazv, pravilo: t.pravilo }));
      const p = peremeshat(t.predl, rnd).slice(0, 2).map((x) => ({ ...x, temaNazv: t.nazv, pravilo: t.pravilo }));
      vs.push(...s, ...p);
    }
    return peremeshat(vs, rnd);
  }
  const t = temaPoId(klass, temaId);
  const sl = peremeshat(t.slova, rnd).map((x) => ({ ...x, temaNazv: t.nazv, pravilo: t.pravilo }));
  const pr = peremeshat(t.predl, rnd).map((x) => ({ ...x, temaNazv: t.nazv, pravilo: t.pravilo }));
  return [...sl, ...pr];
}

/**
 * Собрать карточки для экрана и печати.
 * vid: '4' (4 карточки на листе), '2' (2 на листе), '1' (1 большая).
 * variantov: 2, 4, 6.
 */
export function sobratKartochki(klass, temaId = 'bezudarnye', vid = '4', variantov = 4, partiya = 1) {
  const k = KLASSY.includes(Number(klass)) ? Number(klass) : 3;
  const v = ['1', '2', '4'].includes(String(vid)) ? String(vid) : '4';
  const nVar = Math.max(1, Math.min(8, Number(variantov) || 4));
  const rnd = gen((Number(partiya) || 1) * 997 + k * 31);
  const t = temaPoId(k, temaId);
  const temaNazv = t ? t.nazv : temaId === 'chetvert' ? `Повторение за четверть, ${k} класс` : `Смешанные задания, ${k} класс`;
  const pravilo = t ? t.pravilo : 'Выполняй задания разных тем, вспоминая правило для каждого слова и предложения.';
  const naKartochke = v === '4' ? 6 : v === '2' ? 8 : 10;

  const pul = pulZadaniy(k, temaId, rnd);
  const kartochki = [];
  let cursor = 0;

  for (let i = 0; i < nVar; i++) {
    const zadaniya = [];
    const seen = new Set();
    let guard = 0;
    while (zadaniya.length < naKartochke && guard < pul.length * 2) {
      const item = pul[cursor % pul.length];
      cursor++;
      guard++;
      if (seen.has(item.q)) continue;
      seen.add(item.q);
      zadaniya.push(item);
    }
    kartochki.push({
      nomer: i + 1,
      variant: i + 1,
      klass: k,
      vid: v,
      temaId: t ? t.id : temaId,
      temaNazv,
      pravilo,
      zadaniya,
    });
  }
  return { klass: k, temaId: t ? t.id : temaId, temaNazv, vid: v, variantov: nVar, partiya: Number(partiya) || 1, kartochki };
}

/** 8 заданий для режима «Решать на экране». */
export function novyyTrenazher(klass, temaId, partiya = 1) {
  const k = KLASSY.includes(Number(klass)) ? Number(klass) : 3;
  const rnd = gen((Number(partiya) || 1) * 1301 + k * 17);
  const pul = pulZadaniy(k, temaId, rnd);
  const t = temaPoId(k, temaId);
  const out = [];
  const seen = new Set();
  for (const item of pul) {
    if (seen.has(item.q)) continue;
    seen.add(item.q);
    out.push({
      n: out.length + 1,
      temaNazv: item.temaNazv || (t ? t.nazv : `Русский язык, ${k} класс`),
      pravilo: item.pravilo || (t ? t.pravilo : ''),
      q: item.q,
      otvet: item.otvet,
      prov: item.prov,
      podskazka: item.podskazka,
      celoe: item.celoe,
      vid: item.vid,
    });
    if (out.length === 8) break;
  }
  return out;
}

/** Итоги тренажёра (без процентов). */
export function analizTrenazhera(zapisi) {
  let verno = 0;
  const povtorit = new Set();
  for (const z of zapisi) {
    if (z.verno) verno++;
    else if (z.temaNazv) povtorit.add(z.temaNazv);
  }
  const vsego = zapisi.length;
  return {
    verno,
    vsego,
    povtorit: [...povtorit],
    soobshchenie: vsego === 0
      ? 'Вы ещё не ответили на вопросы.'
      : `Верно ${verno} из ${vsego}.`,
  };
}

// --- Примитивы для листов А4 (совместимы с vSvg и list-pdf.js) ---
const primT = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const primLevo = (t, x, y, size, o = {}) => primT(t, x, y, size, { sleva: true, ...o });
const primLin = (x1, y1, x2, y2, lw = 0.3, c = '#222') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const primRamka = (x, y, w, h, fill = 'none', lw = 0.4, c = '#222') => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, ...(lw ? { stroke: c, lw } : {}) });

function razbitStroki(t, w, size, zhirno = false) {
  const st = [''];
  for (const s of String(t).split(' ')) {
    const p = `${st.at(-1)} ${s}`.trim();
    if (st.at(-1) && shirina(p, size, zhirno) > w) st.push(s);
    else st[st.length - 1] = p;
  }
  return st;
}

function narisovatKartochku(k, x, y, w, h, otvetMode, podskazkaRazrez) {
  const out = [];
  // Рамка карточки (линия разреза)
  out.push(primRamka(x, y, w, h, otvetMode ? '#fffdf7' : '#fff', 0.45, podskazkaRazrez ? '#666' : '#222'));
  // Шапка карточки
  out.push(primRamka(x, y, w, 10, '#ffe27a', 0.3, '#222'));
  const zagol = `№ ${k.variant}. ${k.temaNazv}`;
  const zagolSize = shirina(zagol, 4.4, true) > w - 8 ? 3.8 : 4.4;
  out.push(primLevo(zagol, x + 3, y + 6.8, zagolSize, { zhirno: true }));

  if (!otvetMode) {
    out.push(primLevo('Имя:', x + 3, y + 16, 4.2));
    out.push(primLin(x + 15, y + 16.8, x + w - 4, y + 16.8, 0.25, '#666'));
  } else {
    out.push(primLevo('Ответы к карточке', x + 3, y + 16, 4.2, { zhirno: true, c: OTV_CVET }));
  }

  let cy = y + 24;
  const maxTextW = w - 10;
  const maxY = y + h - 6;
  const kol = k.zadaniya.length;
  const dostupno = maxY - cy;
  const baseSize = k.vid === '1' ? 5.2 : 4.4;
  const shagItem = Math.max(9.5, dostupno / Math.max(1, kol));

  k.zadaniya.forEach((z, idx) => {
    if (cy > maxY - 4) return;
    const textQ = `${idx + 1}. ${z.q}`;
    const stroki = razbitStroki(textQ, maxTextW, baseSize, false);
    const lineStep = baseSize * 1.25;
    stroki.slice(0, 2).forEach((s, si) => {
      out.push(primLevo(s, x + 3.5, cy + si * lineStep, baseSize));
    });
    const afterQ = cy + Math.min(2, stroki.length) * lineStep;
    if (otvetMode) {
      const otvStr = `${z.otvet}${z.prov ? ` (${z.prov})` : ''}`;
      const ost = razbitStroki(otvStr, maxTextW - 2, 4.2, true);
      out.push(primLevo(ost[0], x + 5.5, Math.min(maxY, afterQ + 0.8), 4.2, { zhirno: true, c: OTV_CVET }));
    } else {
      const lineY = Math.min(maxY, afterQ + 2.2);
      out.push(primLin(x + 6, lineY, x + w - 5, lineY, 0.22, '#888'));
    }
    cy += shagItem;
  });

  // Нижний угол – класс
  out.push(primLevo(`${k.klass} класс`, x + 3, y + h - 2.5, 3.6, { c: '#666' }));
  return out;
}

/** Собрать листы А4 для pdf/предпросмотра из набора карточек. */
export function sobratListy(klass, temaId, vid = '4', variantov = 4, partiya = 1, sOtvety = false) {
  const nabor = sobratKartochki(klass, temaId, vid, variantov, partiya);
  const perList = vid === '4' ? 4 : vid === '2' ? 2 : 1;
  const vse = [];

  for (let i = 0; i < nabor.kartochki.length; i += perList) {
    const chunk = nabor.kartochki.slice(i, i + perList);
    const page = [];
    page.push(primT(sOtvety ? `Карточки, ${nabor.klass} класс: ответы` : `Карточки по русскому языку, ${nabor.klass} класс`, 105, 16, 6.2));
    page.push(primT(nabor.temaNazv, 105, 23, 4.4, { c: '#444' }));

    if (perList === 4) {
      const w = 90;
      const h = 122;
      const coords = [[12, 30], [108, 30], [12, 156], [108, 156]];
      chunk.forEach((k, idx) => {
        page.push(...narisovatKartochku(k, coords[idx][0], coords[idx][1], w, h, sOtvety, true));
      });
    } else if (perList === 2) {
      const w = 186;
      const h = 120;
      chunk.forEach((k, idx) => {
        page.push(...narisovatKartochku(k, 12, 31 + idx * 127, w, h, sOtvety, true));
      });
    } else {
      page.push(...narisovatKartochku(chunk[0], 12, 31, 186, 246, sOtvety, false));
    }

    vse.push(page);
  }
  return vse;
}

export function tablicaTem(klass) {
  return temyKlassa(klass).map((t) => [t.nazv, t.obrazec]);
}

export function oshibkiKlassa(klass) {
  return temyKlassa(klass).map((t) => [t.nazv, t.chasto]);
}

export function sposobZanyatiy(klass) {
  const obshch = [
    'Распечатайте лист и разрежьте карточки по рамкам.',
    'Возьмите одну карточку на день – в ней от 6 до 10 коротких заданий.',
    'Сначала ребёнок читает задание вслух и объясняет правило, потом вписывает ответ.',
    'Сверьте результат по листу ответов. Ошибочные слова выпишите на отдельный листок.',
    'Через два дня вернитесь к трудным словам: повторение закрепляет правило лучше долгой зубрёжки.',
  ];
  if (Number(klass) === 2) {
    obshch.push('Для 2 класса держите ритм 10 минут: лучше одна карточка утром, чем три сразу вечером.');
  } else if (Number(klass) === 3) {
    obshch.push('В 3 классе просите ребёнка сначала назвать проверочное слово или часть слова, а уже потом писать букву.');
  } else {
    obshch.push('В 4 классе после каждого предложения просите найти основу и объяснить знак препинания или окончание.');
  }
  return obshch;
}

export function chastyeVoprosy(klass) {
  const k = Number(klass);
  const v2 = [
    ['Сколько времени уходит на одну карточку?', 'Обычно 7–10 минут, если ребёнок не торопится и проговаривает проверочное слово вслух.'],
    ['Как выбрать вид карточек для печати?', 'Для раздачи всему классу удобнее 4 карточки на листе. Для работы дома с крупным почерком подойдут 2 на листе или одна большая.'],
    ['Можно ли распечатать ответы отдельно?', 'Да. Нажмите кнопку «Скачать ответы» – в PDF появятся те же номера карточек с проверочными словами.'],
    ['Повторяются ли слова в разных вариантах?', 'При выборе 2, 4 или 6 вариантов слова распределяются по карточкам без повторов внутри одной карточки.'],
    ['Нужно ли запоминать словарные слова сразу все?', 'Нет. Берите по 4–5 слов из карточки и возвращайтесь к ним через пару дней.'],
    ['Зачем на карточках короткие предложения?', 'В предложении ребёнок учится замечать орфограмму в обычном тексте, а не только в столбике слов.'],
    ['Подойдут ли карточки, если ребёнок пропускает буквы?', 'Да, карточки с пропусками помогают сосредоточиться именно на опасном месте в слове.'],
    ['Сохраняются ли ответы на сайте?', 'Нет. Всё считается прямо в браузере, ничего не отправляется и не запоминается.'],
  ];
  const v3 = [
    ['Как работать с карточками по составу слова?', 'Сначала ребёнок меняет форму слова и находит окончание, затем выделяет основу, корень, приставку и суффикс.'],
    ['Чем отличаются разные варианты на одном листе?', 'У каждого варианта свой номер и своя подборка слов. Соседи по парте получают разные карточки по одной теме.'],
    ['Как проверять непроизносимые согласные?', 'Попросите подобрать родственное слово, где согласный звук слышится ясно, например «радостный – радость».'],
    ['Сколько карточек брать для подготовки к контрольной?', 'Достаточно по одной карточке в день на слабую тему и одной смешанной карточки в конце недели.'],
    ['Можно ли печатать карточки чёрно-белыми?', 'Да. Рамки и текст остаются чёткими на любом принтере, а жёлтая шапка печатается светло-серым фоном.'],
    ['Зачем в банке и слова, и предложения?', 'Одиночные слова тренируют правило, а предложения помогают отличать приставку от предлога и определять падеж.'],
    ['Как узнать, какие темы нужно повторить?', 'Пройдите «Решать на экране» из 8 заданий: в конце появится список тем, где были ошибки.'],
    ['Работает ли кнопка PDF без интернета?', 'Да, лист собирается прямо на странице после загрузки шрифта.'],
  ];
  const v4 = [
    ['Как отрабатывать окончания существительных?', 'Просите сначала определить склонение по начальной форме, потом падеж, а затем подставить слово-помощник: лиса, стол или степь.'],
    ['Зачем отличать спряжение от времени глагола?', 'В 4 классе личное окончание глагола зависит от спряжения: в I спряжении пишутся е, у, ю, во II – и, а, я.'],
    ['Как быстро проверять -тся и -ться?', 'Пусть ребёнок задаст вопрос к глаголу. Если в вопросе есть мягкий знак («что делать?»), пишем -ться.'],
    ['Можно ли получить 6 разных вариантов сразу?', 'Да. Выберите число вариантов «6» и нажмите «Новые карточки» – все варианты соберутся по выбранной теме.'],
    ['Подходят ли карточки для повторения перед ВПР?', 'Да, смешанный набор и лист «на четверть» охватывают все основные темы 4 класса.'],
    ['Как учить однородные члены и сложные предложения?', 'Сначала находите грамматическую основу. Одна основа – простое предложение, две и более – сложное.'],
    ['Как правильно разбирать наречие?', 'Напомните, что наречие не изменяется, значит окончания у него нет и не бывает.'],
    ['Отображаются ли ответы на экране сразу?', 'Нет, правильный ответ и пояснение открываются после того, как вы ответите на задание.'],
  ];
  if (k === 2) return v2;
  if (k === 3) return v3;
  return v4;
}

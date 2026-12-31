// Движок проекта «Международная Красная книга», 4 класс.
// Чистая логика без DOM: работает и в браузере, и в тестах node --test.
import { shirina } from './shirina.js';
import {
  KATEGORII,
  CVETA_LISTA,
  CVETA_STRANIC,
  MATERIKI,
  VIDY_2_KLASSA,
  ZHIVOTNYE,
  RASTENIYA,
  VIDY,
  VYVODY,
  VOPROSY_KLASSA,
  VIKTORINA,
} from './kkmira-slova.js';

export {
  KATEGORII,
  CVETA_LISTA,
  CVETA_STRANIC,
  MATERIKI,
  VIDY_2_KLASSA,
  ZHIVOTNYE,
  RASTENIYA,
  VIDY,
  VYVODY,
  VOPROSY_KLASSA,
  VIKTORINA,
};

export const ULUCHSHILOS = VIDY.filter((v) => v.uluchshilos);
export const BY_ID = Object.fromEntries(VIDY.map((v) => [v.id, v]));
export const MATERIK_BY_ID = Object.fromEntries(MATERIKI.map((m) => [m.id, m]));

const TUSH = '#222222';
const SER = '#555555';
const LINE = '#888888';

// Простой детерминированный генератор для воспроизводимых наборов и тестов
function prng(seed) {
  let s = (Number(seed) || 1) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function peremeshat(arr, seed = 42) {
  const out = [...arr];
  const r = prng(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const poluchitVid = (id) => BY_ID[id] ?? null;
export const poluchitCvet = (id) => CVETA_LISTA.find((c) => c.id === id) ?? CVETA_LISTA[0];
export const vidyPoMateriku = (materikId) => VIDY.filter((v) => v.materik === materikId);

export function poOdnomuSMaterika(nomer = 1) {
  return MATERIKI.map((m, i) => {
    const sp = vidyPoMateriku(m.id);
    return sp[(nomer - 1 + i) % sp.length].id;
  });
}

export function sluchaynyyNabor(n = 6, nomer = 1) {
  const k = Math.max(4, Math.min(8, Number(n) || 6));
  const vse = peremeshat(VIDY, nomer * 97 + 13);
  return vse.slice(0, k).map((v) => v.id);
}

/** Собрать викторину из n вопросов с перемешанными уникальными вариантами. */
export function sobratViktorinu(n = 10, nomer = 1) {
  const k = Math.max(1, Math.min(VIKTORINA.length, Number(n) || 10));
  const chosen = peremeshat(VIKTORINA, nomer * 31 + 7).slice(0, k);
  return chosen.map((q, idx) => {
    const vernyyText = q.varianty[q.vernyy];
    const vars = peremeshat(q.varianty, nomer * 101 + idx * 17 + 3);
    return {
      id: q.id,
      vopros: q.vopros,
      varianty: vars,
      vernyyIndex: vars.indexOf(vernyyText),
      vernyyText,
      poyasnenie: q.poyasnenie,
    };
  });
}

/** Рассказ для класса на 5, 8 или 12 предложений из выбранных видов. */
export function sobratRasskaz(vybrannyeIds, kolvo = 8, imya = 'Коля') {
  const vidy = (vybrannyeIds ?? []).map(poluchitVid).filter(Boolean);
  const spisok = vidy.length ? vidy : poOdnomuSMaterika(1).map(poluchitVid);
  const k = [5, 8, 12].includes(Number(kolvo)) ? Number(kolvo) : 8;
  const v0 = spisok[0];
  const v1 = spisok[1] ?? spisok[0];
  const v2 = spisok[2] ?? spisok[0];
  const m0 = MATERIK_BY_ID[v0.materik]?.imya ?? 'планете';
  const m1 = MATERIK_BY_ID[v1.materik]?.imya ?? 'планете';
  const nazvVseh = spisok.slice(0, 4).map((v) => v.imya.toLowerCase()).join(', ');

  const baza = [
    `Меня зовут ${imya || 'Коля'}, и я подготовил проект про Международную Красную книгу.`,
    `В эту книгу учёные записывают редких животных и растения со всего мира.`,
    `Видов в моём проекте: ${spisok.length}. Вот некоторые из них: ${nazvVseh}.`,
    `${v0.imya} ${v0.tip === 'rastenie' ? 'растёт' : 'живёт'} на материке ${m0}, и этот вид сейчас имеет статус ${v0.status} (${KATEGORII[v0.status].imya.toLowerCase()}).`,
    `Учёные считают, что беречь редкие виды важно, потому что каждый из них нужен природе.`,
  ];

  const dop8 = [
    `Вот что меня удивило. ${v0.neobychnoe}`,
    `На материке ${m1} ${v1.tip === 'rastenie' ? 'растёт' : 'живёт'} ${v1.imya.toLowerCase()}. ${v1.ugroza}`,
    `Хорошая новость в том, что заповедники и законы помогают многим видам снова расти в числе.`,
  ];

  const dop12 = [
    `Ещё один редкий вид – ${v2.imya.toLowerCase()}. ${v2.ugroza}`,
    `Чтобы защитить природу, люди строят охраняемые парки и изучают животных по фотоловушкам.`,
    `В Красной книге есть и добрые истории: например, пиренейской рыси и большой панде стало лучше.`,
    `Мы тоже можем помочь природе: не мусорить, беречь деревья и не пугать диких животных.`,
  ];

  if (k === 5) return baza;
  const vyd = baza.slice(0, 4);
  if (k === 8) return [...vyd, dop8[0], dop8[1], baza[4], dop8[2]];
  return [...vyd, dop8[0], dop8[1], dop12[0], dop12[1], baza[4], dop8[2], dop12[2], dop12[3]];
}

// ---------- Векторные примитивы для листов А4 (210 × 297 мм) ----------
const put = (d, o = {}) => ({ d, m: [0, 0, 1], ...o });
const rect = (x, y, w, h, fill = 'none', stroke = null, lw = 0.35) =>
  put(`M${x} ${y}h${w}v${h}h${-w}Z`, { ...(fill ? { fill } : {}), ...(stroke ? { stroke, lw } : {}) });
const line = (x1, y1, x2, y2, lw = 0.25, c = LINE) =>
  put(`M${x1} ${y1}L${x2} ${y2}`, { stroke: c, lw });
const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const L = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });

/** Перенос по словам с запасом 8 % (для PT Sans в PDF). */
export function perenesti(tekst, w, size, zhirno = false) {
  const maxW = w * 0.92;
  const slova = String(tekst ?? '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (!slova.length) return [];
  const stroki = [''];
  for (const s of slova) {
    const proba = stroki[stroki.length - 1] ? `${stroki[stroki.length - 1]} ${s}` : s;
    if (stroki[stroki.length - 1] && shirina(proba, size, zhirno) > maxW) stroki.push(s);
    else stroki[stroki.length - 1] = proba;
  }
  return stroki;
}

function abzacPdf(tekst, x, y, w, size, o = {}) {
  const stroki = perenesti(tekst, w, size, o.zhirno);
  const shag = o.shag ?? size * 1.42;
  return {
    chasti: stroki.map((s, i) => L(s, x, y + i * shag, size, o)),
    niz: y + stroki.length * shag,
    strok: stroki.length,
  };
}

/** Одна строка не шире w: длинная печатается чуть мельче. */
const vStroku = (t, x, y, w, size, o = {}) => L(t, x, y, size * Math.min(1, (w * 0.9) / Math.max(1, shirina(String(t), size, !!o.zhirno))), o);

function ramkaLista(cvet) {
  return [
    rect(8, 8, 194, 275, '#ffffff', cvet.osnovnoy, 0.7),
    rect(8, 8, 194, 4, cvet.osnovnoy),
  ];
}

/** Простая карта-схема материков в прямоугольнике (x, y), размер 168 × 92 мм. */
export function kartaMaterikovChasti(x, y, metki = [], cvet = CVETA_LISTA[0]) {
  const out = [
    rect(x, y, 168, 92, '#eef5fb', '#7a9ab8', 0.35),
  ];
  // Лёгкие линии параллелей
  out.push(line(x, y + 46, x + 168, y + 46, 0.18, '#b8cfe3'));
  // Силуэты материков
  for (const m of MATERIKI) {
    out.push({ d: m.kontur, m: [x, y, 1], fill: '#d6ead2', stroke: '#3a6b35', lw: 0.35 });
    const lSize = 3.2;
    out.push(T(m.kratko, x + m.cx, y + m.cy + (m.id === 'antarktida' ? 1.2 : 10), lSize, { c: '#234a1f', zhirno: true }));
  }
  // Метки выбранных видов по материкам
  const poMat = {};
  metki.forEach((item, idx) => {
    (poMat[item.materik] ??= []).push({ ...item, nomer: idx + 1 });
  });
  for (const [matId, list] of Object.entries(poMat)) {
    const m = MATERIK_BY_ID[matId];
    if (!m) continue;
    list.forEach((item, k) => {
      const dx = (k - (list.length - 1) / 2) * 8;
      const dy = m.id === 'antarktida' ? -5 : -1;
      const px = x + m.metka[0] + dx;
      const py = y + m.metka[1] + dy;
      const r = 3.2;
      out.push(put(`M${px - r} ${py}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`, {
        fill: cvet.osnovnoy,
        stroke: '#ffffff',
        lw: 0.4,
      }));
      out.push(T(String(item.nomer), px, py + 1.2, 3.6, { c: '#ffffff', zhirno: true }));
    });
  }
  return out;
}

/**
 * Сборка всех страниц проекта А4 в векторном формате (для vSvg и listyPdf).
 * Не оставляет пустых страниц, нижний край рамки не ниже 283 мм.
 */
export function sobratProektListy({
  imya = 'Коля Смирнов',
  klass = '4 «А»',
  shkola = 'Школа № 5',
  gorod = 'Воронеж',
  god = '2027',
  cvet = 'krasnyy',
  vidy = [],
  pravki = {},
  vyvod = VYVODY[0],
  vklyuchitKartu = true,
  vklyuchitVyvod = true,
  vklyuchitIstochniki = true,
} = {}) {
  const cv = poluchitCvet(cvet);
  const vybrannye = (vidy.length ? vidy : poOdnomuSMaterika(1))
    .map((x) => (typeof x === 'string' ? poluchitVid(x) : x))
    .filter(Boolean)
    .slice(0, 8);

  const stranicy = [];

  // 1. Обложка
  const oblozhka = [
    ...ramkaLista(cv),
    rect(20, 26, 170, 86, cv.fon, cv.osnovnoy, 0.5),
    T('ПРОЕКТ ПО ОКРУЖАЮЩЕМУ МИРУ', 105, 42, 4.8, { c: cv.osnovnoy, zhirno: true }),
    T('МЕЖДУНАРОДНАЯ', 105, 62, 10.5, { c: TUSH, zhirno: true }),
    T('КРАСНАЯ КНИГА', 105, 76, 10.5, { c: cv.osnovnoy, zhirno: true }),
    T('Редкие животные и растения мира', 105, 92, 5.4, { c: SER }),
    T('4 класс', 105, 104, 5.0, { c: TUSH, zhirno: true }),
    // Красивая рамка для эмблемы или рисунка
    rect(45, 126, 120, 56, '#ffffff', cv.osnovnoy, 0.45),
    T('Место для твоего рисунка', 105, 152, 4.8, { c: SER }),
    T('или эмблемы охраны природы', 105, 160, 4.2, { c: SER }),
    // Подписи автора
    rect(26, 198, 158, 62, '#fafafa', '#cccccc', 0.3),
    L('Выполнил(а):', 36, 212, 4.8, { c: SER }),
    L(imya || '____________________________', 74, 212, 5.0, { c: TUSH, zhirno: true }),
    L('Класс:', 36, 224, 4.8, { c: SER }),
    L(klass || '__________', 74, 224, 5.0, { c: TUSH, zhirno: true }),
    L('Школа:', 36, 236, 4.8, { c: SER }),
    L(shkola || '____________________________', 74, 236, 4.8, { c: TUSH }),
    L('Город:', 36, 248, 4.8, { c: SER }),
    L(gorod || '__________________', 74, 248, 4.8, { c: TUSH }),
    T(`${god || '2027'} год`, 105, 274, 4.8, { c: SER, zhirno: true }),
  ];
  stranicy.push(oblozhka);

  // 2. Карта-схема материков с метками
  if (vklyuchitKartu) {
    const karta = [
      ...ramkaLista(cv),
      T('Карта-схема: где живут наши виды', 105, 24, 6.8, { c: cv.osnovnoy, zhirno: true }),
      T('Цифра на карте показывает номер вида в списке ниже', 105, 32, 4.0, { c: SER }),
      ...kartaMaterikovChasti(21, 38, vybrannye, cv),
      L('Список видов на карте:', 21, 142, 4.8, { c: TUSH, zhirno: true }),
    ];
    let y = 152;
    vybrannye.forEach((v, i) => {
      const m = MATERIK_BY_ID[v.materik]?.imya ?? '';
      const kat = KATEGORII[v.status];
      karta.push(rect(21, y - 4.5, 7, 6.5, cv.osnovnoy));
      karta.push(T(String(i + 1), 24.5, y, 4.2, { c: '#ffffff', zhirno: true }));
      karta.push(L(`${v.imya} (${v.status})`, 32, y, 4.4, { c: TUSH, zhirno: true }));
      karta.push(vStroku(`${m} – ${v.strana}`, 106, y, 83, 3.8, { c: kat.cvet }));
      karta.push(line(21, y + 4, 189, y + 4, 0.18, '#dddddd'));
      y += 12.5;
    });
    karta.push(rect(21, 254, 168, 22, cv.fon, cv.osnovnoy, 0.3));
    karta.push(...abzacPdf('Международная Красная книга делит виды по категориям: CR – на грани исчезновения, EN – вымирающий, VU – уязвимый, NT – близкий к уязвимому, LC – угрозы сейчас нет.', 25, 261, 162, 3.8, { c: TUSH }).chasti);
    stranicy.push(karta);
  }

  // 3. Страницы видов
  vybrannye.forEach((v, idx) => {
    const kat = KATEGORII[v.status];
    const p = pravki[v.id] ?? {};
    const rasskaz = p.rasskaz ?? v.rasskaz;
    const neobychnoe = p.neobychnoe ?? v.neobychnoe;
    const mName = MATERIK_BY_ID[v.materik]?.imya ?? v.materik;
    const list = [
      ...ramkaLista(cv),
      L(`${idx + 1}. ${v.tip === 'rastenie' ? 'РАСТЕНИЕ' : 'ЖИВОТНОЕ'}`, 20, 22, 4.0, { c: SER, zhirno: true }),
      rect(144, 15, 46, 11, kat.fond, kat.cvet, 0.4),
      T(`${v.status}: ${v.god} г.`, 167, 22, 4.2, { c: kat.cvet, zhirno: true }),
      L(v.imya, 20, 34, 7.6, { c: cv.osnovnoy, zhirno: true }),
      L(v.lat, 20, 41, 4.4, { c: SER }),
      // Рамка под фото или рисунок
      rect(20, 48, 170, 74, '#fafafa', cv.osnovnoy, 0.45),
      T('Нарисуй или наклей фото', 105, 83, 5.2, { c: SER }),
      T(v.imya, 105, 91, 4.2, { c: '#888888' }),
      // Паспорт вида
      rect(20, 128, 170, 22, cv.fon, '#cccccc', 0.25),
      L(`Материк: ${mName}`, 24, 136, 4.3, { c: TUSH, zhirno: true }),
      vStroku(`Страна: ${v.strana}`, 104, 136, 84, 4.3, { c: TUSH }),
      vStroku(`Статус: ${kat.imya.toLowerCase()} (${v.status})`, 24, 144, 78, 4.2, { c: kat.cvet, zhirno: true }),
      ...(v.chislennost ? [vStroku(`Численность: ${v.chislennost}`, 104, 144, 84, 4.1, { c: TUSH })] : []),
    ];

    let y = 162;
    list.push(L('О виде:', 20, y, 4.6, { c: cv.osnovnoy, zhirno: true }));
    const a1 = abzacPdf(rasskaz, 20, y + 6, 170, 4.3, { c: TUSH });
    list.push(...a1.chasti);
    y = a1.niz + 6;

    list.push(L('Почему стало мало:', 20, y, 4.6, { c: cv.osnovnoy, zhirno: true }));
    const a2 = abzacPdf(v.ugroza, 20, y + 6, 170, 4.3, { c: TUSH });
    list.push(...a2.chasti);
    y = a2.niz + 6;

    list.push(L('Как его берегут:', 20, y, 4.6, { c: cv.osnovnoy, zhirno: true }));
    const a3 = abzacPdf(v.ohrana, 20, y + 6, 170, 4.3, { c: TUSH });
    list.push(...a3.chasti);
    y = a3.niz + 7;

    const factBoxH = Math.min(28, Math.max(16, 276 - y));
    if (factBoxH >= 14) {
      list.push(rect(20, y - 3, 170, factBoxH, '#fff9db', '#c9a227', 0.35));
      list.push(...abzacPdf(`Интересный факт: ${neobychnoe}`, 25, y + 4, 160, 4.1, { c: TUSH }).chasti);
    }
    stranicy.push(list);
  });

  // 4. Вывод
  if (vklyuchitVyvod) {
    const list = [
      ...ramkaLista(cv),
      T('Вывод', 105, 28, 7.6, { c: cv.osnovnoy, zhirno: true }),
      rect(20, 40, 170, 66, cv.fon, cv.osnovnoy, 0.35),
    ];
    const vyv = abzacPdf(vyvod || VYVODY[0], 26, 52, 158, 5.0, { c: TUSH });
    list.push(...vyv.chasti);
    list.push(L('Правила друга природы:', 20, 124, 5.2, { c: cv.osnovnoy, zhirno: true }));
    const pravila = [
      '1. Не оставляй мусор в лесу, у реки и на пляже.',
      '2. Не рви редкие цветы и не ломай ветки деревьев.',
      '3. Не пугай диких животных и не трогай гнёзда.',
      '4. Береги воду и бумагу: так ты спасаешь леса и реки.',
      '5. Рассказывай друзьям, почему важно охранять природу.',
    ];
    pravila.forEach((s, i) => {
      list.push(L(s, 24, 136 + i * 11, 4.6, { c: TUSH }));
    });
    list.push(rect(20, 200, 170, 64, '#ffffff', '#bbbbbb', 0.3));
    list.push(L('Что я ещё хочу узнать или сделать:', 26, 212, 4.6, { c: SER, zhirno: true }));
    for (let k = 0; k < 4; k++) list.push(line(26, 224 + k * 10, 184, 224 + k * 10, 0.2, '#999999'));
    list.push(T('Проект готов к выступлению в классе!', 105, 273, 4.4, { c: cv.osnovnoy, zhirno: true }));
    stranicy.push(list);
  }

  // 5. Источники
  if (vklyuchitIstochniki) {
    const list = [
      ...ramkaLista(cv),
      T('Источники', 105, 28, 7.6, { c: cv.osnovnoy, zhirno: true }),
      L('Откуда взяты сведения для проекта:', 20, 44, 4.8, { c: TUSH, zhirno: true }),
    ];
    const ist = [
      '1. Красный список МСОП (IUCN Red List of Threatened Species) – iucnredlist.org.',
      '2. Официальный сайт Международного союза охраны природы – iucn.org.',
      '3. Энциклопедия Британника (раздел о редких животных и растениях) – britannica.com.',
      '4. Страница «Международная Красная книга, 4 класс» – книжкой.рф.',
    ];
    let y = 58;
    ist.forEach((s) => {
      const a = abzacPdf(s, 22, y, 166, 4.6, { c: TUSH });
      list.push(...a.chasti);
      y = a.niz + 6;
    });
    list.push(rect(20, 152, 170, 56, cv.fon, cv.osnovnoy, 0.35));
    list.push(L('Подсказка для выступления:', 26, 164, 4.8, { c: cv.osnovnoy, zhirno: true }));
    list.push(...abzacPdf('Начни с названия проекта и объясни, зачем нужна Красная книга. Расскажи о двух самых ярких видах и закончи выводом, чем может помочь каждый человек.', 26, 174, 158, 4.4, { c: TUSH }).chasti);
    list.push(T(`Проект подготовил(а): ${imya || '__________________'}`, 105, 240, 4.8, { c: TUSH, zhirno: true }));
    list.push(T(`${klass || ''}  ${shkola || ''}`.trim(), 105, 250, 4.4, { c: SER }));
    stranicy.push(list);
  }

  return stranicy;
}

/** Самопроверка целостности данных (используется и в тестах). */
export function proveritDannye() {
  const oshibki = [];
  const dozvolStatusy = new Set(Object.keys(KATEGORII));
  const ids = new Set();
  const poMaterikam = {};

  for (const v of VIDY) {
    if (ids.has(v.id)) oshibki.push(`Повтор id: ${v.id}`);
    ids.add(v.id);
    for (const k of ['id', 'tip', 'imya', 'lat', 'materik', 'strana', 'status', 'god', 'ugroza', 'ohrana', 'rasskaz', 'neobychnoe']) {
      if (!v[k]) oshibki.push(`${v.id}: пустое поле ${k}`);
    }
    if (!dozvolStatusy.has(v.status)) oshibki.push(`${v.id}: неизвестный статус ${v.status}`);
    const m = MATERIK_BY_ID[v.materik];
    if (!m) {
      oshibki.push(`${v.id}: неизвестный материк ${v.materik}`);
    } else {
      const estStrana = m.strany.some((st) => v.strana.includes(st));
      if (!estStrana) oshibki.push(`${v.id}: страна «${v.strana}» не совпадает с материком ${m.imya}`);
      poMaterikam[m.id] = (poMaterikam[m.id] ?? 0) + 1;
    }
    if (VIDY_2_KLASSA.includes(v.id)) oshibki.push(`${v.id}: повторяет вид из 2 класса`);
  }

  for (const m of MATERIKI) {
    if ((poMaterikam[m.id] ?? 0) < 4) oshibki.push(`На материке ${m.imya} меньше 4 видов`);
  }
  if (ULUCHSHILOS.length !== 6) oshibki.push(`Видов с улучшением: ${ULUCHSHILOS.length}, нужно 6`);

  return { ok: oshibki.length === 0, oshibki, poMaterikam };
}

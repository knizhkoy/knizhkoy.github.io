// Движок страницы «Как помочь птицам зимой»: сборщик рассказа, фильтр продуктов,
// расчёт кормушки, викторина и разметка 7 страниц проекта А4 (без DOM).
import { KORMUSHKI, MESTA, PRODUKTY, PTICY } from './ptizim-slova.js';
import { shirina } from './shirina.js';

export const NACHALO = {
  imya: 'Коля',
  klass: '2 класс',
  mesto: 'dvor',
  kormushka: 'korobka',
  korm: 'сырые семечки подсолнечника и несолёное сало',
  pticy: ['sinica', 'polevoy-vorobey', 'snegir'],
  zametil: 'В морозные дни синицы прилетают утром раньше всех и по очереди берут семечки.',
  helper: 'Лена',
};

const MESTA_MAP = Object.fromEntries(MESTA);
const PTICY_MAP = Object.fromEntries(PTICY.map((p) => [p.id, p]));
const KORM_MAP = Object.fromEntries(KORMUSHKI.map((k) => [k.id, k]));

export function normOptions(raw = {}) {
  const imya = String(raw.imya ?? '').trim() || NACHALO.imya;
  const klass = String(raw.klass ?? '').trim() || NACHALO.klass;
  const mestoKey = MESTA_MAP[raw.mesto] ? raw.mesto : NACHALO.mesto;
  const kormKey = KORM_MAP[raw.kormushka] ? raw.kormushka : NACHALO.kormushka;
  const korm = String(raw.korm ?? '').trim() || NACHALO.korm;
  const validPticy = Array.isArray(raw.pticy)
    ? [...new Set(raw.pticy.filter((id) => PTICY_MAP[id]))]
    : [...NACHALO.pticy];
  const pticy = validPticy.length ? validPticy : [...NACHALO.pticy];
  const zametil = String(raw.zametil ?? '').trim() || NACHALO.zametil;
  const helper = String(raw.helper ?? '').trim();
  return {
    imya: imya.slice(0, 30),
    klass: klass.slice(0, 20),
    mesto: mestoKey,
    mestoTekst: MESTA_MAP[mestoKey],
    kormushka: kormKey,
    kormushkaInfo: KORM_MAP[kormKey],
    korm: korm.slice(0, 120),
    pticy,
    pticyImena: pticy.map((id) => PTICY_MAP[id].name.toLowerCase()),
    zametil: zametil.slice(0, 200),
    helper: helper.slice(0, 30),
  };
}

function korotkoSpisok(arr, max = 3) {
  const list = arr.slice(0, max);
  if (list.length === 1) return list[0];
  return `${list.slice(0, -1).join(', ')} и ${list.at(-1)}`;
}

/** 12 слотов предложений, по 3 варианта в каждом, чтобы ученик мог менять любую фразу. */
export function pulyPredlozheniy(raw = {}) {
  const o = normOptions(raw);
  const s = o.helper ? `вместе с ${o.helper === 'Лена' ? 'Леной' : o.helper}` : 'со старшими';
  const kormNazv = {
    korobka: 'из чистой молочной коробки',
    butylka: 'из прозрачной пластиковой бутылки',
    doshchechki: 'из деревянных дощечек',
  }[o.kormushka];
  const pSpisok = korotkoSpisok(o.pticyImena, 3);
  const pCount = o.pticy.length;
  const zam = /[.!?]$/.test(o.zametil) ? o.zametil : `${o.zametil}.`;

  return [
    [
      'Зимой птицам очень трудно находить еду под снегом.',
      'Когда приходят морозы, маленьким птицам не хватает корма.',
      'В холодные зимние дни птицы тратят много сил на поиск пищи.',
    ],
    [
      `Я, ${o.imya} (${o.klass}), решил помочь птицам пережить зиму.`,
      `Меня зовут ${o.imya}, я учусь в ${o.klass.replace(' класс', '-м классе')} и делаю проект о птицах.`,
      `В этом году я (${o.imya}, ${o.klass}) открыл маленькую птичью столовую.`,
    ],
    [
      `Мы ${s} повесили кормушку ${o.mestoTekst}.`,
      `Наша кормушка висит ${o.mestoTekst}, в тихом месте без ветра.`,
      `Я выбрал для кормушки безопасное место ${o.mestoTekst}.`,
    ],
    [
      `Я сделал кормушку ${kormNazv} с невысоким бортиком.`,
      `Кормушка собрана ${kormNazv}, а края аккуратно закреплены.`,
      `Для работы я взял материалы и смастерил кормушку ${kormNazv}.`,
    ],
    [
      `Каждый день я насыпаю ${o.korm}.`,
      `Утром я кладу в кормушку полезный корм: ${o.korm}.`,
      `В моей кормушке всегда есть свежая еда – ${o.korm}.`,
    ],
    [
      `Чаще всего ко мне прилетают ${pSpisok}.`,
      `За время наблюдений я встретил ${pCount} вида птиц, среди них ${pSpisok}.`,
      `Мои главные зимние гости – это ${pSpisok}.`,
    ],
    [
      zam,
      `Вот что я заметил: ${zam[0].toLowerCase()}${zam.slice(1)}`,
      `Самое интересное наблюдение: ${zam[0].toLowerCase()}${zam.slice(1)}`,
    ],
    [
      'Я никогда не кладу ржаной хлеб, жареные семечки и солёную еду.',
      'В кормушке нет места хлебу, сладостям и очищенному пшену.',
      'Я знаю, что соль и плесень опасны для здоровья птиц.',
    ],
    [
      'Птицы быстро привыкают к кормушке, поэтому её нельзя бросать до весны.',
      'Я подсыпаю корм каждое утро, чтобы гости не тратили силы зря.',
      'Важно кормить птиц постоянно, особенно в сильные морозы и снегопад.',
    ],
    [
      'Раз в неделю я вытряхиваю шелуху, мою кормушку и хорошо её сушу.',
      'Чистая кормушка помогает птицам не болеть зимой.',
      'Я слежу, чтобы корм внутри всегда оставался сухим.',
    ],
    [
      'Я записываю всех прилетающих птиц в свою тетрадь наблюдений.',
      'Свои наблюдения я отмечаю в таблице по дням недели.',
      'Наблюдать за птицами интересно и спокойно.',
    ],
    [
      'Помогать зимующим птицам просто, и весной они отблагодарят нас песней.',
      'Даже маленькая кормушка спасает птиц в холодное время года.',
      'Берегите птиц зимой – вместе мы сделаем холодную пору добрее.',
    ],
  ];
}

const SLOTS_BY_LEN = {
  5: [0, 2, 4, 5, 11],
  8: [0, 1, 2, 3, 4, 5, 6, 11],
  12: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
};

/** Возвращает массив из 5, 8 или 12 предложений. */
export function sobratRasskaz(raw = {}, dlina = 8, zameny = {}) {
  const n = SLOTS_BY_LEN[dlina] ? dlina : 8;
  const puly = pulyPredlozheniy(raw);
  return SLOTS_BY_LEN[n].map((slotIdx, i) => {
    const vars = puly[slotIdx];
    const vIdx = Math.abs(Number(zameny[i] ?? 0)) % vars.length;
    return vars[vIdx];
  });
}

export function rasskazTekst(raw = {}, dlina = 8, zameny = {}) {
  const o = normOptions(raw);
  const predl = sobratRasskaz(o, dlina, zameny);
  return `Проект «Как помочь птицам зимой»\nАвтор: ${o.imya}, ${o.klass}\nМесто: ${o.mestoTekst}\n\n${predl.join(' ')}\n`;
}

export function filtrProduktov(tip = 'vse', poisk = '') {
  const q = String(poisk ?? '').trim().toLowerCase();
  return PRODUKTY.filter((p) => {
    const okTip = tip === 'vse' || p.tip === tip;
    if (!okTip) return false;
    if (!q) return true;
    return p.name.toLowerCase().includes(q) || p.komu.toLowerCase().includes(q) || p.pochemu.toLowerCase().includes(q);
  });
}

export function proveritProdukt(id) {
  return PRODUKTY.find((p) => p.id === id) ?? null;
}

export function raschetKormushki(id = 'korobka') {
  return KORM_MAP[id] ?? KORMUSHKI[0];
}

/** Детерминированная перестановка 4 вариантов ответа, чтобы верный был на разных местах. */
export function peremeshatVarianty(vopros, nomer = 0) {
  const sdvig = ((nomer * 3) + 1) % 4;
  const order = [0, 1, 2, 3].map((i) => (i + sdvig) % 4);
  return order.map((origIdx) => ({
    t: vopros.v[origIdx],
    verno: origIdx === vopros.verno,
    h: vopros.h,
  }));
}

/** Утилита переноса строк под ширину в мм для листов А4. */
export function razbitStroki(text, maxW, size, zhirno = false) {
  const out = [''];
  for (const slovo of String(text).split(/\s+/)) {
    if (!slovo) continue;
    const proba = out.at(-1) ? `${out.at(-1)} ${slovo}` : slovo;
    if (out.at(-1) && shirina(proba, size, zhirno) > maxW) out.push(slovo);
    else out[out.length - 1] = proba;
  }
  return out;
}

const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
const lin = (x1, y1, x2, y2, lw = 0.3, c = '#222222') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const box = (x, y, w, h, fill = 'none', stroke = '#222222', lw = 0.4) => ({
  d: `M${x} ${y}h${w}v${h}h${-w}Z`,
  m: [0, 0, 1],
  fill,
  ...(lw ? { stroke, lw } : {}),
});

function abzacList(t, x, y, w, size, o = {}) {
  const st = razbitStroki(t, w, size, o.zhirno);
  const shag = o.shag ?? size * 1.48;
  return {
    chasti: st.map((s, i) => levo(s, x, y + i * shag, size, o)),
    niz: y + st.length * shag,
  };
}

/** Генерирует 7 страниц проекта А4 в виде списков команд для vSvg и listyPdf. */
export function stranicyProekta(raw = {}, hasFoto = false) {
  const o = normOptions(raw);
  const pages = [];

  // 1. Обложка
  const p1 = [
    box(12, 12, 186, 273, '#fffdf3', '#1f5e3b', 0.8),
    box(18, 18, 174, 24, '#e6f2eb', '#1f5e3b', 0.4),
    T('ШКОЛЬНЫЙ ПРОЕКТ', 105, 32, 6, { c: '#1f5e3b' }),
    T('Как помочь птицам зимой', 105, 62, 10, { c: '#222222' }),
    T('наблюдения, кормушка и забота о пернатых', 105, 74, 4.8, { c: '#555555' }),
    // Рамка под фото или рисунок
    box(35, 92, 140, 102, '#ffffff', '#1f5e3b', 0.5),
    ...(hasFoto ? [] : [
      T('Место для фото или рисунка', 105, 138, 4.6, { c: '#777777' }),
      T('вклей снимок кормушки или нарисуй птиц', 105, 148, 3.8, { c: '#888888' }),
    ]),
    // Рамка для герба/значка
    box(35, 206, 40, 32, '#f8faf8', '#888888', 0.35),
    T('Вклей герб', 55, 224, 3.6, { c: '#777777' }),
    levo(`Выполнил(а): ${o.imya}`, 84, 218, 5.2, { zhirno: true }),
    levo(`Класс: ${o.klass}`, 84, 229, 4.8),
    levo(`Место: ${o.mestoTekst}`, 84, 240, 4.6),
    lin(35, 260, 175, 260, 0.3, '#aaaaaa'),
    T('Учебный проект по окружающему миру', 105, 270, 4, { c: '#666666' }),
  ];
  pages.push(p1);

  // 2. Кто остаётся зимовать
  const p2 = [
    T('Кто остаётся зимовать', 105, 22, 7.6, { c: '#1f5e3b' }),
    T('Птицы, которых я встречаю у кормушки', 105, 30, 4.2, { c: '#555555' }),
  ];
  let y = 44;
  const vybr = o.pticy.map((id) => PTICY_MAP[id]).slice(0, 8);
  // Птиц мало – карточки крупнее, рядом место для рисунка.
  const krupno = vybr.length <= 4;
  const vys = vybr.length === 4 ? 58 : 76;
  if (krupno) vybr.forEach((pt, idx) => {
    p2.push(box(12, y - 5, 186, vys - 5, idx % 2 === 0 ? '#f6faf7' : '#ffffff', '#c5d8cc', 0.3));
    p2.push(levo(`${idx + 1}. ${pt.name}`, 18, y + 6, 6, { zhirno: true, c: '#1f5e3b' }));
    const u = abzacList(`Как узнать: ${pt.uznat}.`, 18, y + 16, 104, 4.8);
    const e = abzacList(`Что ест: ${pt.est}.`, 18, u.niz + 4, 104, 4.8, { c: '#444444' });
    p2.push(...u.chasti, ...e.chasti, box(134, y, 58, vys - 15, '#ffffff', '#888888', 0.35), T('Нарисуй или наклей', 163, y + (vys - 15) / 2 + 1, 4, { c: '#777777' }));
    y += vys;
  });
  else vybr.forEach((pt, idx) => {
    p2.push(box(12, y - 5, 186, 26, idx % 2 === 0 ? '#f6faf7' : '#ffffff', '#c5d8cc', 0.3));
    p2.push(levo(`${idx + 1}. ${pt.name}`, 16, y + 2, 4.8, { zhirno: true, c: '#1f5e3b' }));
    const u = abzacList(`Как узнать: ${pt.uznat}.`, 16, y + 9, 176, 4.0);
    p2.push(...u.chasti);
    const e = abzacList(`Что ест: ${pt.est}.`, 16, y + 16, 176, 4.0, { c: '#444444' });
    p2.push(...e.chasti);
    y += 29;
  });
  pages.push(p2);

  // 3. Почему птицам трудно зимой
  const p3 = [
    T('Почему птицам трудно зимой', 105, 22, 7.6, { c: '#1f5e3b' }),
    box(12, 34, 186, 44, '#fff8e1', '#d6a400', 0.4),
  ];
  const why1 = abzacList('Зимой главным врагом птиц становится не мороз, а голод. Короткий световой день оставляет мало времени на поиск корма, а снег и ледяная корка прячут семена и ягоды.', 18, 44, 174, 4.5);
  p3.push(...why1.chasti);
  const items = [
    ['1. Короткий день', 'Зимой быстро темнеет, а большинство мелких птиц ищут еду только при свете.'],
    ['2. Снег и наледь', 'После оттепели и заморозков на снегу образуется корка, через которую не добраться до семян.'],
    ['3. Быстрый обмен веществ', 'Чтобы не замёрзнуть, синица или воробей должны есть часто и сытно.'],
    ['4. Как мы можем помочь', 'Сделать простую кормушку, сыпать правильный корм и не бросать её до весны.'],
  ];
  let y3 = 92;
  for (const [h, txt] of items) {
    p3.push(box(12, y3 - 5, 186, 36, '#f6faf7', '#1f5e3b', 0.35));
    p3.push(levo(h, 18, y3 + 4, 5.2, { zhirno: true, c: '#1f5e3b' }));
    const a = abzacList(txt, 18, y3 + 13, 174, 4.4);
    p3.push(...a.chasti);
    y3 += 44;
  }
  pages.push(p3);

  // 4. Моя кормушка
  const km = o.kormushkaInfo;
  const p4 = [
    T('Моя кормушка', 105, 22, 7.6, { c: '#1f5e3b' }),
    T(km.name, 105, 31, 4.8, { c: '#444444' }),
    box(12, 39, 186, 18, '#fdecea', '#c4183c', 0.4),
    T(`Важно: ${km.bezopasnost}`, 105, 50, 4.2, { c: '#a11230' }),
  ];
  let y4 = 68;
  p4.push(levo('Размеры деталей:', 12, y4, 5, { zhirno: true, c: '#1f5e3b' }));
  y4 += 8;
  for (const [n, val] of km.detali) {
    p4.push(box(12, y4 - 5, 106, 10, '#f6faf7', '#888888', 0.25));
    p4.push(box(118, y4 - 5, 80, 10, '#ffffff', '#888888', 0.25));
    p4.push(levo(n, 15, y4 + 1.5, 4.2));
    p4.push(levo(val, 121, y4 + 1.5, 4.2, { zhirno: true }));
    y4 += 10;
  }
  y4 += 10;
  p4.push(levo('Как мы её делали:', 12, y4, 5, { zhirno: true, c: '#1f5e3b' }));
  y4 += 9;
  km.shagi.forEach((sh, i) => {
    const a = abzacList(`${i + 1}. ${sh}`, 14, y4, 180, 4.3);
    p4.push(...a.chasti);
    y4 = a.niz + 3;
  });
  p4.push(box(12, 232, 186, 46, '#ffffff', '#1f5e3b', 0.35));
  p4.push(levo('Место размещения:', 18, 244, 4.6, { zhirno: true }));
  p4.push(levo(o.mestoTekst, 64, 244, 4.6));
  p4.push(levo('Что я кладу в кормушку:', 18, 257, 4.6, { zhirno: true }));
  const kmText = abzacList(o.korm, 18, 265, 172, 4.2);
  p4.push(...kmText.chasti);
  pages.push(p4);

  // 5. Что можно и нельзя птицам
  const p5 = [
    T('Что можно и что нельзя птицам', 105, 22, 7.6, { c: '#1f5e3b' }),
    box(12, 34, 90, 240, '#f2faf4', '#1f5e3b', 0.45),
    box(108, 34, 90, 240, '#fdf2f2', '#c4183c', 0.45),
    T('МОЖНО', 57, 44, 5.6, { c: '#1f5e3b' }),
    T('НЕЛЬЗЯ', 153, 44, 5.6, { c: '#c4183c' }),
  ];
  const mozhno = PRODUKTY.filter((p) => p.tip === 'mozhno').slice(0, 12);
  const nelzya = PRODUKTY.filter((p) => p.tip === 'nelzya').slice(0, 12);
  let y5 = 56;
  mozhno.forEach((p) => {
    const a = abzacList(`• ${p.name}`, 16, y5, 82, 4.0);
    p5.push(...a.chasti);
    y5 = a.niz + 4.5;
  });
  let y5b = 56;
  nelzya.forEach((p) => {
    const a = abzacList(`• ${p.name}`, 112, y5b, 82, 4.0);
    p5.push(...a.chasti);
    y5b = a.niz + 4.5;
  });
  pages.push(p5);

  // 6. Мои наблюдения (таблица на 7 дней)
  const p6 = [
    T('Мои наблюдения у кормушки', 105, 22, 7.6, { c: '#1f5e3b' }),
    T(`Место: ${o.mestoTekst}`, 105, 30, 4.4, { c: '#555555' }),
  ];
  const cols = [24, 30, 62, 70];
  const heads = ['День', 'Погода', 'Какие птицы прилетели', 'Что я заметил'];
  let cx = 12;
  heads.forEach((h, i) => {
    p6.push(box(cx, 38, cols[i], 12, '#ffe27a', '#222222', 0.35));
    p6.push(T(h, cx + cols[i] / 2, 46, 3.8));
    cx += cols[i];
  });
  for (let r = 0; r < 10; r++) {
    const ry = 50 + r * 18;
    let rx = 12;
    cols.forEach((cw, ci) => {
      p6.push(box(rx, ry, cw, 18, r % 2 === 1 ? '#f8faf8' : '#ffffff', '#666666', 0.25));
      if (ci === 0) p6.push(T(`${r + 1}`, rx + cw / 2, ry + 11, 4.4, { c: '#666666' }));
      rx += cw;
    });
  }
  const zNote = abzacList(`Моё наблюдение: ${o.zametil}`, 14, 244, 180, 4.4);
  p6.push(box(12, 236, 186, 36, '#fffdf3', '#1f5e3b', 0.35), ...zNote.chasti);
  pages.push(p6);

  // 7. Вывод (мой рассказ)
  const p7 = [
    T('Мой рассказ и вывод', 105, 22, 7.6, { c: '#1f5e3b' }),
    box(12, 34, 186, 180, '#f6faf7', '#1f5e3b', 0.45),
  ];
  const rasskaz = sobratRasskaz(o, 8);
  let y7 = 48;
  rasskaz.forEach((s) => {
    const a = abzacList(s, 18, y7, 174, 4.6);
    p7.push(...a.chasti);
    y7 = a.niz + 5;
  });
  p7.push(box(12, 226, 186, 46, '#fff8e1', '#d6a400', 0.4));
  p7.push(T('Главный вывод', 105, 238, 5.2, { c: '#1f5e3b' }));
  p7.push(T('Помогать птицам зимой легко, если кормить их правильно', 105, 250, 4.4));
  p7.push(T('и не забывать про кормушку до самой весны.', 105, 259, 4.4));
  pages.push(p7);

  return pages;
}

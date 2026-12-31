// Движок страницы «Проект Заповедники и национальные парки»: отбор, сборка проекта, рассказ для класса, викторина и листы PDF.
import { ZONY, zona } from './zony.js';
import { CHASTI, MESTA, TIPY } from './zapov-mesta.js';
import { KVIZ, OBRAZEC, RAZL, RAZL_TIPY, VOPROSY_KLASSA } from './zapov-slova.js';
import { shirina } from './shirina.js';

export { CHASTI, KVIZ, MESTA, OBRAZEC, RAZL, RAZL_TIPY, TIPY, VOPROSY_KLASSA, ZONY };

/** Неразрывный пробел между разрядами числа. */
export function formatChislo(n) {
  const s = String(Math.round(Number(n) || 0));
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
}

/** Округлённая площадь с «≈». */
export const formatPloshchad = (km2) => `≈\u00a0${formatChislo(km2)}\u00a0км²`;

/** Склонение единиц после числа: 1 место, 2 места, 5 мест. */
export function sklon(n, [f1, f2, f5]) {
  const x = Math.abs(Math.trunc(Number(n) || 0)) % 100;
  const y = x % 10;
  if (x >= 11 && x <= 19) return f5;
  if (y === 1) return f1;
  if (y >= 2 && y <= 4) return f2;
  return f5;
}

export const mestoPoId = (id) => MESTA.find((m) => m.id === id) || null;
export const zonaNazv = (id) => zona(id)?.n || id;
export const chastNazv = (id) => CHASTI.find((c) => c.id === id)?.n || id;
export const tipNazv = (id) => TIPY.find((t) => t.id === id)?.n || id;

/** Фильтр мест по зоне, части света, типу и строке поиска. */
export function filtrMest({ z = '', c = '', t = '', q = '' } = {}) {
  const s = String(q || '').trim().toLowerCase();
  return MESTA.filter((m) => {
    if (z && m.zona !== z) return false;
    if (c && m.chast !== c) return false;
    if (t && m.tip !== t) return false;
    if (s) {
      const vse = `${m.nazvanie} ${m.kratko} ${m.region} ${m.ohranyayut.join(' ')}`.toLowerCase();
      if (!vse.includes(s)) return false;
    }
    return true;
  });
}

/** Самые старые, самые большие и самые новые территории (для таблиц на странице). */
export function poyasTablicy() {
  const poGodu = [...MESTA].sort((a, b) => a.god - b.god);
  const poPloshch = [...MESTA].sort((a, b) => b.ploshchadKm2 - a.ploshchadKm2);
  return {
    starye: poGodu.slice(0, 5),
    bolshie: poPloshch.slice(0, 5),
    novye: [...poGodu].reverse().slice(0, 5),
  };
}

/** Сборка проекта: обложка, оглавление, страницы мест, таблица сравнения, вывод и источники. */
export function sostavitProekt({
  imya = OBRAZEC.imya,
  klass = OBRAZEC.klass,
  mestoIds = OBRAZEC.mesta,
  pravki = {},
  kusochki = {},
  ramki = {},
} = {}) {
  const unikal = [...new Set(mestoIds)].slice(0, 6);
  const vybrano = unikal.map(mestoPoId).filter(Boolean);
  const spisok = vybrano.length ? vybrano : OBRAZEC.mesta.map(mestoPoId).filter(Boolean);
  const chistoImya = String(imya || '').trim() || OBRAZEC.imya;
  const chistoKlass = String(klass || '').trim() || OBRAZEC.klass;

  const stranicy = [];
  const oglavlenie = [];

  // Стр. 1: обложка (не в оглавлении как отдельная строка, но нумерация идёт с 1)
  stranicy.push({ tip: 'titul', nomer: 1, zagolovok: 'Заповедники и национальные парки' });

  // Стр. 2: оглавление
  const oglNomer = 2;
  stranicy.push({ tip: 'oglavlenie', nomer: oglNomer, zagolovok: 'Содержание' });

  // Страницы выбранных мест
  spisok.forEach((m) => {
    const n = stranicy.length + 1;
    const ispravleno = typeof pravki[m.id] === 'string' && pravki[m.id].trim()
      ? pravki[m.id].trim()
      : m.soobshchenie.join(' ');
    const rezhimRamki = ramki[m.id] === 'foto' ? 'foto' : ramki[m.id] === 'nakley' ? 'nakley' : 'narisuy';
    const pokazFakt = kusochki.fakt !== false;
    const pokazOhrana = kusochki.ohrana !== false;
    const pokazVizit = kusochki.vizit !== false;
    stranicy.push({
      tip: 'mesto',
      nomer: n,
      zagolovok: m.kratko,
      mesto: m,
      tekst: ispravleno,
      ramka: rezhimRamki,
      pokazFakt,
      pokazOhrana,
      pokazVizit,
    });
    oglavlenie.push({ nomer: n, nazvanie: m.kratko });
  });

  // Страница сравнения (если выбрано 2 и более мест)
  let sravnenie = null;
  if (spisok.length >= 2) {
    const n = stranicy.length + 1;
    sravnenie = spisok.map((m) => ({
      id: m.id,
      kratko: m.kratko,
      god: m.god,
      ploshchad: formatPloshchad(m.ploshchadKm2),
      zona: zonaNazv(m.zona),
      tip: tipNazv(m.tip),
    }));
    stranicy.push({ tip: 'sravnenie', nomer: n, zagolovok: 'Сравнение выбранных мест', stroki: sravnenie });
    oglavlenie.push({ nomer: n, nazvanie: 'Сравнение выбранных мест' });
  }

  // Вывод и источники
  const vyvodNomer = stranicy.length + 1;
  const vyvodTekst = typeof pravki._vyvod === 'string' && pravki._vyvod.trim()
    ? pravki._vyvod.trim()
    : `В проекте ${spisok.length} ${sklon(spisok.length, ['охраняемое место', 'охраняемых места', 'охраняемых мест'])}. Заповедники и национальные парки помогают сохранить редкие виды и чистую природу для будущих поколений.`;
  const istochniki = spisok.map((m) => ({ kratko: m.kratko, url: m.url }));
  stranicy.push({
    tip: 'vyvod',
    nomer: vyvodNomer,
    zagolovok: 'Вывод и источники',
    vyvod: vyvodTekst,
    istochniki,
  });
  oglavlenie.push({ nomer: vyvodNomer, nazvanie: 'Вывод и источники' });

  return {
    imya: chistoImya,
    klass: chistoKlass,
    tema: 'Заповедники и национальные парки',
    mesta: spisok,
    oglavlenie,
    stranicy,
    sravnenie,
    vyvod: vyvodTekst,
    istochniki,
  };
}

/** Рассказ для класса на 5, 8 или 12 простых предложений; каждое предложение имеет запасные варианты. */
export function sostavitRasskaz({
  imya = OBRAZEC.imya,
  mestoIds = OBRAZEC.mesta,
  kolvo = 8,
  zameny = {},
} = {}) {
  const n = [5, 8, 12].includes(Number(kolvo)) ? Number(kolvo) : 8;
  const vybrano = [...new Set(mestoIds)].map(mestoPoId).filter(Boolean);
  const m1 = vybrano[0] || mestoPoId(OBRAZEC.mesta[0]);
  const m2 = vybrano[1] || null;
  const im = String(imya || '').trim() || OBRAZEC.imya;

  const base = [
    [
      `Я подготовил сообщение про ${m1.kratko}.`,
      `Сегодня я расскажу, как берегут природу в месте «${m1.kratko}».`,
      `Мой проект (${im}) посвящён охраняемой природе: ${m1.kratko}.`,
    ],
    [
      `Оно находится здесь: ${m1.region}.`,
      `На карте это место нужно искать в регионе ${m1.region}.`,
      `Расположена эта территория в краю ${m1.region}.`,
    ],
    [
      `Его создали в ${m1.god} году.`,
      `Охранять природу здесь начали ещё в ${m1.god} году.`,
      `Год основания этой территории – ${m1.god}.`,
    ],
    [
      `Здесь охраняют такие виды: ${m1.ohranyayut.slice(0, 3).join(', ')}.`,
      `Под защитой тут живут и растут ${m1.ohranyayut.slice(0, 4).join(', ')}.`,
      `Особенно берегут здесь следующие виды: ${m1.ohranyayut.slice(0, 3).join(', ')}.`,
    ],
    [
      `Заповедники и парки помогают сохранить дикую природу живой и чистой.`,
      `Я считаю, что беречь такие места должен каждый человек.`,
      `Такие территории защищают редких животных, чтобы они не исчезли.`,
    ],
    [
      `Площадь этой территории составляет ${formatPloshchad(m1.ploshchadKm2)}.`,
      `Заповедное место занимает ${formatPloshchad(m1.ploshchadKm2)}.`,
      `На карте это довольно большой участок: ${formatPloshchad(m1.ploshchadKm2)}.`,
    ],
    [
      `Главная природная зона здесь – ${zonaNazv(m1.zona).toLowerCase()}.`,
      `Природа этого места относится к зоне «${zonaNazv(m1.zona)}».`,
      `Условия жизни здесь характерны для зоны «${zonaNazv(m1.zona)}».`,
    ],
    [
      m1.fakt,
      `Самый интересный факт: ${m1.fakt}`,
      `Меня особенно удивило вот что: ${m1.fakt}`,
    ],
    [
      m1.mozhnoLi,
      `О правилах визита: ${m1.mozhnoLi}`,
      `Приезжать сюда просто так нельзя: ${m1.mozhnoLi}`,
    ],
    [
      m2 ? `Ещё я сравнил это место с территорией «${m2.kratko}» (${m2.god} год).` : `В России и мире есть много других охраняемых территорий.`,
      m2 ? `Для сравнения я взял ${m2.kratko}, где тоже берегут природу.` : `Каждая охраняемая зона решает свою задачу по защите природы.`,
      m2 ? `Второе место в моём проекте – ${m2.kratko} (${m2.region}).` : `Охраняемые земли есть во всех природных зонах нашей страны.`,
    ],
    [
      `На тропе важно соблюдать тишину, не мусорить и не рвать растения.`,
      `Правила поведения просты: не шуметь, не разводить огонь и беречь животных.`,
      `Люди приходят в природу в гости, поэтому не должны оставлять следы.`,
    ],
    [
      `Спасибо за внимание! Я готов ответить на ваши вопросы.`,
      `На этом мой рассказ окончен. Буду рад вашим вопросам!`,
      `Вот всё самое главное о моём проекте. Спрашивайте, если интересно!`,
    ],
  ];

  const vybrannye = base.slice(0, n).map((varianty, i) => {
    const idx = Number.isInteger(zameny[i]) ? ((zameny[i] % varianty.length) + varianty.length) % varianty.length : 0;
    return { index: i, vybran: idx, tekst: varianty[idx], varianty };
  });

  return {
    kolvo: n,
    predlozheniya: vybrannye,
    tekst: vybrannye.map((x) => x.tekst).join(' '),
  };
}

/** Текстовый вариант проекта для скачивания .txt. */
export function proektVTekst(proekt) {
  const out = [
    proekt.tema.toUpperCase(),
    `${/ и |,/.test(proekt.imya) ? 'Выполнили' : 'Автор'}: ${proekt.imya}`,
    `Класс: ${proekt.klass}`,
    '',
    'СОДЕРЖАНИЕ',
    ...proekt.oglavlenie.map((x) => `${x.nomer}. ${x.nazvanie}`),
    '',
  ];
  for (const s of proekt.stranicy) {
    if (s.tip === 'mesto') {
      out.push(`--- ${s.mesto.kratko} (стр. ${s.nomer}) ---`);
      out.push(`Полное название: ${s.mesto.nazvanie}`);
      out.push(`Регион / страна: ${s.mesto.region}`);
      out.push(`Год создания: ${s.mesto.god}`);
      out.push(`Площадь: ${formatPloshchad(s.mesto.ploshchadKm2)}`);
      out.push(`Природная зона: ${zonaNazv(s.mesto.zona)}`);
      out.push('');
      out.push(s.tekst);
      if (s.pokazOhrana) out.push(`Охраняют: ${s.mesto.ohranyayut.join(', ')}.`);
      if (s.pokazFakt) out.push(`Удивительный факт: ${s.mesto.fakt}`);
      if (s.pokazVizit) out.push(`Можно ли приехать: ${s.mesto.mozhnoLi}`);
      out.push('');
    }
  }
  out.push('ВЫВОД');
  out.push(proekt.vyvod);
  out.push('');
  out.push('ИСТОЧНИКИ');
  for (const i of proekt.istochniki) out.push(`– ${i.kratko}: ${i.url}`);
  return out.join('\n');
}

export function proveritKviz(idx, otvetIdx) {
  const v = KVIZ[idx];
  if (!v) return null;
  const da = Number(otvetIdx) === v.verno;
  return { da, vernoIdx: v.verno, vernoTekst: v.otvety[v.verno], poyasn: v.poyasn };
}

export function proveritSluchay(idx, otvetBool) {
  const s = RAZL[idx];
  if (!s) return null;
  const da = Boolean(otvetBool) === s.mozhno;
  return { da, mozhno: s.mozhno, poyasn: s.poyasn };
}

/* ---------- Построение страниц А4 для listyPdf ---------- */
const razbitPDF = (t, w, size, zhirno = false) => {
  const st = [''];
  for (const s of String(t).split(/\s+/).filter(Boolean)) {
    const p = `${st[st.length - 1]} ${s}`.trim();
    if (st[st.length - 1] && shirina(p, size, zhirno) > w) st.push(s);
    else st[st.length - 1] = p;
  }
  return st;
};
const abzacPDF = (t, x, y, w, size, { zhirno = false, c = '#222222', shag } = {}) => {
  const st = razbitPDF(t, w, size, zhirno);
  const step = shag ?? size * 1.48;
  return {
    chasti: st.map((s, i) => ({ t: s, x, y: y + i * step, size, sleva: true, zhirno, c })),
    niz: y + st.length * step,
  };
};
const linPDF = (x1, y1, x2, y2, stroke = '#222222', lw = 0.3) => ({
  d: `M${x1} ${y1}L${x2} ${y2}`,
  m: [0, 0, 1],
  stroke,
  lw,
});
const rectPDF = (x, y, w, h, fill = '', stroke = '#222222', lw = 0.35) => ({
  d: `M${x} ${y}h${w}v${h}h${-w}Z`,
  m: [0, 0, 1],
  ...(fill ? { fill } : {}),
  ...(stroke ? { stroke, lw } : {}),
});

/** Преобразует объект проекта в массив страниц для listyPdf (и карту фоновых фото { index: { jpg, x, y, w, h } }). */
export function proektVListy(proekt, fotoMap = {}) {
  const vse = [];
  const fony = {};

  proekt.stranicy.forEach((s, idx) => {
    const list = [];
    if (s.tip === 'titul') {
      list.push(
        rectPDF(14, 16, 182, 265, '', '#2d7a3b', 1.1),
        rectPDF(18, 20, 174, 257, '', '#ffe27a', 0.6),
        { t: 'ШКОЛЬНЫЙ ПРОЕКТ', x: 105, y: 54, size: 5.5, c: '#2d7a3b', zhirno: true },
        { t: 'ЗАПОВЕДНИКИ И', x: 105, y: 78, size: 9.5, c: '#222222', zhirno: true },
        { t: 'НАЦИОНАЛЬНЫЕ ПАРКИ', x: 105, y: 92, size: 9.5, c: '#222222', zhirno: true },
        rectPDF(45, 112, 120, 74, '#f6f3e8', '#2d7a3b', 0.5),
        { t: 'Место для рисунка', x: 105, y: 146, size: 5, c: '#666666', zhirno: true },
        { t: 'или герба', x: 105, y: 155, size: 4.5, c: '#666666' },
        { t: `${/ и |,/.test(proekt.imya) ? 'Выполнили' : 'Автор'}: ${proekt.imya}`, x: 105, y: 222, size: 6, c: '#222222', zhirno: true },
        { t: `Класс: ${proekt.klass}`, x: 105, y: 234, size: 5.5, c: '#222222' },
        { t: 'Окружающий мир', x: 105, y: 256, size: 4.4, c: '#555555' },
      );
    } else if (s.tip === 'oglavlenie') {
      list.push(
        { t: 'СОДЕРЖАНИЕ', x: 105, y: 26, size: 7.5, c: '#2d7a3b', zhirno: true },
        linPDF(14, 32, 196, 32, '#2d7a3b', 0.6),
      );
      let y = 48;
      proekt.oglavlenie.forEach((row) => {
        const a = abzacPDF(row.nazvanie, 18, y, 152, 5.2, { zhirno: false });
        list.push(...a.chasti, { t: String(row.nomer), x: 190, y, size: 5.2, zhirno: true, c: '#2d7a3b' });
        list.push(linPDF(18, a.niz + 1.5, 194, a.niz + 1.5, '#cccccc', 0.25));
        y = a.niz + 8;
      });
    } else if (s.tip === 'mesto') {
      const m = s.mesto;
      const zag = abzacPDF(m.kratko, 14, 22, 172, 6.8, { zhirno: true, c: '#2d7a3b' });
      list.push(...zag.chasti);
      let y = zag.niz + 2;
      const info = [
        `Регион / страна: ${m.region}`,
        `Год основания: ${m.god}  |  Площадь: ${formatPloshchad(m.ploshchadKm2).replace(/²/g, '2')}`,
        `Природная зона: ${zonaNazv(m.zona)}`,
      ];
      list.push(rectPDF(14, y, 182, 24, '#f6f3e8', '#2d7a3b', 0.35));
      let iy = y + 6.5;
      info.forEach((line) => {
        const b = abzacPDF(line, 19, iy, 172, 4.2, { zhirno: false });
        list.push(...b.chasti);
        iy = b.niz + 0.5;
      });
      y += 30;

      // Рамка под фото или рисунок
      const fw = 120;
      const fh = 76;
      const fx = 45;
      if (fotoMap[m.id]) {
        fony[idx] = { jpg: fotoMap[m.id], x: fx, y, w: fw, h: fh };
        list.push(rectPDF(fx, y, fw, fh, '', '#222222', 0.4));
      } else {
        list.push(
          rectPDF(fx, y, fw, fh, '#faf9f5', '#888888', 0.45),
          { t: s.ramka === 'nakley' ? 'Наклей фото здесь' : 'Нарисуй это место здесь', x: 105, y: y + fh / 2 + 1.5, size: 4.5, c: '#777777' },
        );
      }
      y += fh + 9;

      const body = abzacPDF(s.tekst, 14, y, 172, 4.4, { shag: 6.4 });
      list.push(...body.chasti);
      y = body.niz + 5;

      if (s.pokazOhrana && y < 252) {
        const oh = abzacPDF(`Охраняют: ${m.ohranyayut.join(', ')}.`, 14, y, 172, 4.2, { zhirno: true, c: '#2d7a3b' });
        list.push(...oh.chasti);
        y = oh.niz + 3;
      }
      if (s.pokazFakt && y < 260) {
        const fk = abzacPDF(`Удивительный факт: ${m.fakt}`, 14, y, 172, 4.2);
        list.push(...fk.chasti);
        y = fk.niz + 3;
      }
      if (s.pokazVizit && y < 270) {
        const vz = abzacPDF(`Можно ли приехать: ${m.mozhnoLi}`, 14, y, 172, 4.2);
        list.push(...vz.chasti);
      }
      list.push({ t: String(s.nomer), x: 105, y: 288, size: 4, c: '#666666' });
    } else if (s.tip === 'sravnenie') {
      list.push(
        { t: 'СРАВНЕНИЕ ВЫБРАННЫХ МЕСТ', x: 105, y: 24, size: 7, c: '#2d7a3b', zhirno: true },
        linPDF(14, 30, 196, 30, '#2d7a3b', 0.6),
      );
      const colX = [14, 78, 102, 138, 196];
      let y = 40;
      const head = ['Название', 'Год', 'Площадь', 'Зона'];
      list.push(rectPDF(14, y, 182, 10, '#ffe27a', '#222222', 0.35));
      head.forEach((h, i) => {
        list.push({ t: h, x: (colX[i] + colX[i + 1]) / 2, y: y + 6.5, size: 4.2, zhirno: true });
      });
      y += 10;
      s.stroki.forEach((r) => {
        const h = 16;
        list.push(rectPDF(14, y, 182, h, '', '#222222', 0.25));
        const z1 = abzacPDF(r.kratko, colX[0] + 2, y + 6, colX[1] - colX[0] - 4, 4);
        const z4 = abzacPDF(r.zona, colX[3] + 2, y + 6, colX[4] - colX[3] - 4, 3.8);
        list.push(...z1.chasti, ...z4.chasti);
        list.push({ t: String(r.god), x: (colX[1] + colX[2]) / 2, y: y + 9, size: 4.2, zhirno: true });
        list.push({ t: r.ploshchad.replace(/²/g, '2'), x: (colX[2] + colX[3]) / 2, y: y + 9, size: 3.8 });
        y += h;
      });
      list.push({ t: String(s.nomer), x: 105, y: 288, size: 4, c: '#666666' });
    } else if (s.tip === 'vyvod') {
      list.push(
        { t: 'ВЫВОД И ИСТОЧНИКИ', x: 105, y: 24, size: 7.2, c: '#2d7a3b', zhirno: true },
        linPDF(14, 30, 196, 30, '#2d7a3b', 0.6),
      );
      const vy = abzacPDF(s.vyvod, 14, 44, 172, 4.8, { shag: 7.2 });
      list.push(...vy.chasti);
      let y = vy.niz + 12;
      list.push({ t: 'Источники фактов:', x: 14, y, size: 5.2, sleva: true, zhirno: true, c: '#2d7a3b' });
      y += 9;
      s.istochniki.forEach((it) => {
        const line = abzacPDF(`${it.kratko}: ${it.url}`, 14, y, 172, 3.8, { shag: 5.4 });
        list.push(...line.chasti);
        y = line.niz + 3;
      });
      list.push({ t: String(s.nomer), x: 105, y: 288, size: 4, c: '#666666' });
    }
    vse.push(list);
  });

  return { vse, fony };
}

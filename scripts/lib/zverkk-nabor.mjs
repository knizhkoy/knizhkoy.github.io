// Листы А4 для страниц о животных Красной книги (zverkk): пять наборов по десять листов.
import { KATEGORII_KK, SLUGS, ZVERI, abzacy } from '../../site/js/engine/zverkk.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { abzac, levo, liniya, listy, OTV, pole, T } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const [X, W, NIZ] = [16, 178, 280];
const SER = '#444444';
const kat = (z) => KATEGORII_KK[z.kategoriya];

const zag = (z, t, pod = '') => [
  T(t, 105, 18, Math.min(7.6, (7.6 * 176) / shirina(t, 7.6, true)), { zhirno: true, c: kat(z).cvetHex }),
  ...(pod ? [T(pod, 105, 26, 4.8, { c: SER })] : []),
  liniya(X, 30, X + W, 30, 0.6, kat(z).cvetHex)
];
/** Абзацы один под другим. */
const tekst = (abz, y, size, { x = X, w = W, shag = size * 1.46, zazor = 2.4 } = {}) => {
  const out = [];
  for (const t of abz) { const a = abzac(t, x, y, w, size, { shag }); out.push(...a.chasti); y = a.niz + zazor; }
  return { chasti: out, niz: y - zazor - shag };
};
/** Рамка для рисунка: внутри пусто, подпись сверху. */
const ramka = (y, h, podpis, x = X, w = W) => [levo(podpis, x, y, 4.8, { c: SER }), pole(x, y + 3, w, h - 3, '#ffffff', 0.45)];
/** Строчки для письма до самого низа листа. */
const strochki = (podpis, y, niz = NIZ) => {
  const out = [levo(podpis, X, y, 5, { zhirno: true })];
  for (let q = y + 11; q <= niz; q += 10) out.push(liniya(X, q, X + W, q, 0.25, '#888888'));
  return out;
};
/** Самый крупный кегль, при котором f(size) помещается до низа. */
const podobrat = (nazv, ot, doK, niz, f) => {
  for (let size = ot; size >= doK - 0.001; size -= 0.1) { const r = f(size); if (r.niz <= niz) return r; }
  throw new Error(`${nazv}: не помещается`);
};
/** Таблица с переносом слов; строки растягиваются, чтобы занять высоту do niz (не больше zapasMax на строку). */
const tabl = (y0, cols, shapka, stroki, size, niz, zapasMax = 9) => {
  const x = cols.map((_, j) => X + cols.slice(0, j).reduce((s, q) => s + q, 0));
  const shag = size * 1.36;
  const kl = stroki.map((r) => r.map((c, j) => abzac(c, x[j] + 3, 0, cols[j] - 6, size, { shag, zhirno: j === 0 }).chasti));
  const strok = kl.map((r) => Math.max(...r.map((c) => c.length)));
  const pusto = (niz - y0 - 11 - strok.reduce((s, n) => s + n * shag, 0)) / stroki.length;
  if (pusto < 2.6) throw new Error('таблица не помещается');
  const zapas = Math.min(pusto, zapasMax);
  const out = [pole(X, y0, W, 11, '#ffe27a')];
  shapka.forEach((h, j) => out.push(T(h, x[j] + cols[j] / 2, y0 + 7.4, 5, { zhirno: true })));
  const lin = [y0];
  let y = y0 + 11;
  kl.forEach((r, i) => {
    const h = strok[i] * shag + zapas;
    if (i % 2) out.push(pole(X, y, W, h, '#f6f3e8'));
    lin.push(y);
    r.forEach((c) => { const sdvig = (h - c.length * shag) / 2 + size * 1.02; out.push(...c.map((q) => ({ ...q, y: q.y + y + sdvig }))); });
    y += h;
  });
  lin.push(y);
  out.push(...lin.map((q) => liniya(X, q, X + W, q, 0.35)), ...[...x, X + W].map((q) => liniya(q, y0, q, y, 0.35)));
  return { chasti: out, niz: y };
};

// ---------- Листы ----------
const KEGL = { 2: 6.6, 3: 5.8, 4: 5.3 };
const soobshchenie = (z, k) => () => {
  const abz = abzacy(z.soobshcheniya[k]);
  const opora = `Слова-подсказки: ${z.opory[k].map((t) => t.replace(/ /g, '\u00a0')).join('\u00a0• ')}`;
  const size = KEGL[k];
  const { chasti, niz } = podobrat(`${z.slug} ${k} класс`, size, k === 2 ? 6 : 4.9, k === 4 ? 256 : 210, (s) => tekst(abz, 41, s));
  const o = abzac(opora, X + 4, niz + 13, W - 8, 5, { shag: 7, zhirno: true });
  const vysOp = o.niz - (niz + 13) + 5;
  const y = niz + 6 + vysOp + 9;
  return [
    ...zag(z, `${z.imya}. Сообщение, ${k} класс`, 'Прочитай вслух, потом закрой лист и расскажи по словам-подсказкам'),
    ...chasti, pole(X, niz + 6, W, vysOp, '#fff7d6', 0.3), ...o.chasti,
    ...(NIZ - y > 34 ? ramka(y, NIZ - y, 'Мой рисунок:') : [])
  ];
};

const stranicaKK = (z) => () => {
  const c = kat(z).cvetHex;
  const p = z.pomoshchnik;
  const bloki = [['Описание', p.opisanie.slice(0, 3)], ['Где живёт', p.gde.slice(0, 2)], ['Почему стал редким', p.pochemu.slice(0, 3)], ['Охрана', p.ohrana.slice(0, 3)]];
  const { chasti } = podobrat(`${z.slug} страница`, 6, 4.8, 262, (size) => {
    const out = [];
    let y = 134;
    for (const [t, s] of bloki) {
      out.push(levo(t, 22, y, size * 1.06, { zhirno: true, c }));
      const a = abzac(s.join(' '), 22, y + size * 1.4, 166, size, { shag: size * 1.38 });
      out.push(...a.chasti);
      y = a.niz + size * 0.55;
    }
    return { chasti: out, niz: y - size * 1.9 };
  });
  return [
    { ...pole(10, 10, 190, 274, 'none', 1.2), stroke: c }, { ...pole(13, 13, 184, 268, 'none', 0.3), stroke: '#888888' },
    T(z.imya, 105, 27, 9, { zhirno: true, c }), T('Красная книга России', 105, 35, 5, { c: SER }), T(`${kat(z).korotko}, ${kat(z).cvet}`, 105, 42, 4.8, { c }),
    pole(22, 47, 166, 78, '#ffffff', 0.5), ...chasti,
    liniya(22, 268, 188, 268, 0.3, '#aaaaaa'), levo('Имя:', 22, 276, 5), liniya(35, 277, 126, 277, 0.3, SER), levo('Класс:', 134, 276, 5), liniya(151, 277, 188, 277, 0.3, SER)
  ];
};

const pasport = (z) => () => {
  const t = tabl(35, [52, 126], ['Что узнаём', z.imya], z.pasport, 5, 206, 7);
  return [...zag(z, `${z.imya}: паспорт животного`, `Учёные называют его ${z.lat}`), ...t.chasti,
    ...strochki('Закрой таблицу и запиши по памяти четыре факта:', t.niz + 13)];
};

const gdeZhivet = (z) => () => {
  const a = tekst([z.gde], 41, 5.3);
  const y = a.niz + 13;
  const k = z.naKarte.map((m, i) => [pole(X + (i % 2) * 90, y + 5 + Math.floor(i / 2) * 10, 5, 5, '#ffffff', 0.4), levo(m, X + 8 + (i % 2) * 90, y + 9.4 + Math.floor(i / 2) * 10, 5)]).flat();
  const yR = y + 44;
  return [...zag(z, `Где живёт ${z.imya.toLowerCase()}`, 'Прочитай и найди эти места на карте'), ...a.chasti,
    levo('Найди на карте и поставь галочку:', X, y, 5, { zhirno: true }), ...k,
    ...ramka(yR, 100, 'Нарисуй здесь карту или место, где живёт зверь:'),
    ...strochki('Кто ещё живёт рядом с ним?', yR + 110)];
};

const otlichiya = (z) => () => {
  const t = tabl(35, [36, 71, 71], z.putayut.shapka, z.putayut.stroki, 5, 150, 9);
  const s = abzac(z.putayut.sovet, X + 4, t.niz + 13, W - 8, 5, { shag: 7, zhirno: true });
  const vys = s.niz - (t.niz + 13) + 5;
  const y = t.niz + 6 + vys + 10;
  const w = (W - 6) / 2;
  return [...zag(z, z.putayut.nazv), ...t.chasti, pole(X, t.niz + 6, W, vys, '#fff7d6', 0.3), ...s.chasti,
    ...ramka(y, NIZ - y, `Нарисуй: ${z.putayut.shapka[1].toLowerCase()}`, X, w), ...ramka(y, NIZ - y, `Нарисуй: ${z.putayut.shapka[2].toLowerCase()}`, X + w + 6, w)];
};

const fakty = (z) => () => {
  const { chasti } = podobrat(`${z.slug} факты`, 5.6, 4.6, NIZ, (size) => {
    const bl = z.fakty.map(([t, f, ist], i) => ({ t: `${i + 1}. ${t}`, a: abzac(f, X, 0, W, size, { shag: size * 1.38 }), ist }));
    const visota = bl.reduce((s, b) => s + b.a.niz + size * 1.45 + 5.6, 0);
    const zazor = (NIZ - 40 - visota) / 7;
    const out = [];
    let y = 40;
    for (const b of bl) {
      out.push(levo(b.t, X, y, size * 1.06, { zhirno: true, c: kat(z).cvetHex }), ...b.a.chasti.map((q) => ({ ...q, y: q.y + y + size * 1.45 })));
      y += size * 1.45 + b.a.niz;
      out.push(levo(`Откуда: ${b.ist}`, X, y, 4.4, { c: '#666666' }));
      y += 5.6 + zazor;
    }
    return { chasti: out, niz: zazor >= 2.6 ? NIZ : 999 };
  });
  return [...zag(z, `${z.imya}: 8 интересных фактов`), ...chasti];
};

const voprosy = (z, ot, otvety) => () => {
  const size = otvety ? 5 : 5.6;
  const bl = z.viktorina.slice(ot, ot + (otvety ? 12 : 6)).map((q, i) => {
    const v = otvety ? abzac(`${i + 1}. ${'АБВГ'[q.a]}) ${q.o[q.a]}`, X, 0, W, size, { zhirno: true, c: OTV, shag: 6.6 }) : abzac(`${ot + i + 1}. ${q.v}`, X, 0, W, 5.8, { zhirno: true, shag: 7.6 });
    if (otvety) { const e = abzac(q.e, X + 6, v.niz, W - 6, 4.6, { shag: 6 }); return { chasti: [...v.chasti, ...e.chasti], h: e.niz }; }
    const o = q.o.map((t, k) => `${'АБВГ'[k]}) ${t}`);
    const dva = o.every((t) => shirina(t, size) < 82);
    return { chasti: [...v.chasti, ...o.map((t, k) => levo(t, X + 6 + (dva ? (k % 2) * 88 : 0), v.niz + 1.8 + (dva ? Math.floor(k / 2) : k) * 8.6, size))], h: v.niz + 1.8 + (dva ? 2 : 4) * 8.6 };
  });
  const verh = otvety ? 39 : 50;
  const zazor = Math.min(17, (NIZ + 4 - verh - bl.reduce((s, b) => s + b.h, 0)) / (bl.length - 1));
  if (zazor < 1.5) throw new Error(`${z.slug}: вопросы не помещаются`);
  const out = otvety
    ? zag(z, `${z.imya}: ответы на 12 вопросов`, 'Сверь буквы и прочитай пояснения')
    : [...zag(z, `${z.imya}: вопросы ${ot + 1}–${ot + 6}`, 'Обведи букву верного ответа'), levo('Имя:', X, 39, 5), liniya(30, 40, 120, 40, 0.3, SER), levo('Класс:', 130, 39, 5), liniya(147, 40, X + W, 40, 0.3, SER)];
  let y = verh;
  for (const b of bl) { out.push(...b.chasti.map((q) => ({ ...q, y: q.y + y }))); y += b.h + zazor; }
  return out;
};

const pamyatka = (z) => () => {
  const { chasti } = podobrat(`${z.slug} памятка`, 5.8, 4.7, NIZ, (size) => {
    const out = [];
    let y = 41;
    for (const [t, st, nomera] of [['Рассказ на 1 минуту', z.plan1, 1], ['Рассказ на 3 минуты', z.plan3, 1], ['Перед выступлением', z.pamyatka, 0], ['Чем можем помочь мы', z.chtoMyMozhem, 0]]) {
      out.push(levo(t, X, y, size * 1.12, { zhirno: true, c: kat(z).cvetHex }));
      y += size * 1.55;
      st.forEach((s, i) => { const a = abzac(s, X + 8, y, W - 8, size, { shag: size * 1.36 }); out.push(levo(nomera ? `${i + 1}.` : '•', X + 1, y, size, { zhirno: true }), ...a.chasti); y = a.niz + size * 0.16; });
      y += size * 0.75;
    }
    return { chasti: out, niz: y - size * 2.2 };
  });
  return [...zag(z, `Как рассказать ${z.imyaPred}`, 'Отмечай галочкой пункты, о которых уже можешь рассказать'), ...chasti];
};

const sobrat = (slug) => {
  const z = ZVERI[slug];
  const i = z.imya;
  const l = i.toLowerCase();
  const L = [
    { id: 'soob-2', n: `${i}: сообщение для 2 класса`, alt: `Короткий рассказ ${z.imyaPred} крупными буквами и рамка для рисунка`, t: `${i}, 2 класс`, listy: listy(soobshchenie(z, 2)) },
    { id: 'soob-3', n: `${i}: сообщение для 3 класса`, alt: `Рассказ ${z.imyaPred} для 3 класса со словами-подсказками`, t: `${i}, 3 класс`, listy: listy(soobshchenie(z, 3)) },
    { id: 'soob-4', n: `${i}: сообщение для 4 класса`, alt: `Подробный рассказ ${z.imyaPred} для 4 класса`, t: `${i}, 4 класс`, listy: listy(soobshchenie(z, 4)) },
    { id: 'stranica-kk', n: `${i}: страница Красной книги`, alt: `Готовая страница Красной книги ${z.imyaPred} с пустой рамкой для рисунка`, t: 'Страница Красной книги', listy: listy(stranicaKK(z)) },
    { id: 'pasport', n: `${i}: паспорт животного`, alt: `Таблица: размер, вес, еда, детёныши и категория ${z.imyaRod}`, t: 'Паспорт животного', listy: listy(pasport(z)) },
    { id: 'gde-zhivet', n: `Где живёт ${l}`, alt: `Описание мест, где живёт ${l}, и рамка для карты`, t: 'Где живёт', listy: listy(gdeZhivet(z)) },
    { id: 'otlichiya', n: z.putayut.nazv, alt: `Таблица отличий: ${z.putayut.shapka[1].toLowerCase()} и ${z.putayut.shapka[2].toLowerCase()}`, t: 'С кем путают', listy: listy(otlichiya(z)) },
    { id: 'fakty', n: `${i}: 8 интересных фактов`, alt: `Восемь фактов ${z.imyaPred} с источниками`, t: '8 фактов', listy: listy(fakty(z)) },
    { id: 'voprosy', n: `${i}: 12 вопросов с ответами`, alt: `Двенадцать вопросов ${z.imyaPred} и отдельный лист ответов`, t: '12 вопросов и ответы', listy: listy(voprosy(z, 0), voprosy(z, 6), voprosy(z, 0, true)) },
    { id: 'pamyatka', n: `Как рассказать ${z.imyaPred}: план и советы`, alt: `План рассказа ${z.imyaPred} на 1 и 3 минуты`, t: 'План рассказа', listy: listy(pamyatka(z)) }
  ];
  return nabor(slug, L, [4, 6, 3, kat(z).cvetHex], [i, 'Красная книга', z.svgKartinka]);
};

export const NABORY = Object.fromEntries(SLUGS.map((s) => [s, sobrat(s)]));
// Для проверки листов по ключу: node proverka-listov.mjs zverkk.
NABORY.zverkk = NABORY[SLUGS[0]];

// Картинки и карточки по теме недели: крупная картинка, карточки на стол, лото, «Кому что нужно», «Найди тень», загадки, разрезные картинки, книжка-малышка.
// K — модуль темы (karty-<имя>.mjs): KARTY, CHELOVEK, risunok(), TEMA, VOPROS, SHEMA, KONEC; GOSTI — те, у кого есть только маленькая карточка. m — цветной лист (true) или раскраска (false).
import { L, P, minibook, rule, sheet, text } from './listy.mjs';
import { gotovo, kontur, zvezda } from './poetapno.mjs';
import { odinochkoj, predmet, PREDMETY } from './predmety.mjs';
import { shirina } from '../../site/js/engine/shirina.js';

const f = (n) => Number(n.toFixed(2));
const bukvami = (s) => s.toUpperCase();
/** Кегль, при котором слова помещаются в строку. */
const vlezet = (t, max, w, b = true) => f(Math.min(max, (max * w) / shirina(t, max, b)));
export const slova = (t, x, y, max, w, cls = 'b', extra = '') => text(t, f(x), f(y), vlezet(t, max, w, cls.includes('b')), cls, extra);
/** Лист с сеткой почти до края: адрес под нижней линией. */
const list = (o, inner) => sheet(o, inner + text('книжкой.рф', o.w - 20, f(o.h - 4.6), 3, 's'), false);
const po = (K, id) => K.KARTY.find((q) => q.id === id) ?? K.GOSTI.find((q) => q.id === id);
/** Квадратный рисунок 100 × 100 на листе. */
export const kvadrat = (r, x, y, w) => `<svg x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w)}" viewBox="0 0 100 100" overflow="visible">${r}</svg>`;
export const chelovek = (K, id, m, lw = 1.5) => (m ? gotovo : kontur)(odinochkoj(K.CHELOVEK[id]), lw);
/** Картинка с рабочим местом шириной w. */
export const mesto = (K, id, m, x, y, w) => { const [a, b, r] = K.risunok(id, m); return `<svg x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f((w * b) / a)}" viewBox="0 0 ${a} ${b}">${r}</svg>`; };
const linii = (xs, ys, o) => `<path class="cut" style="stroke:#8a8a8a;stroke-width:.35" d="${xs.map((x) => `M${f(x)} ${o.y1}V${o.y2}`).join('')}${ys.map((y) => `M${o.x1} ${f(y)}H${o.x2}`).join('')}"/>`;
const setka = (kol, ryad, x, y, w, h) => linii(Array.from({ length: kol + 1 }, (_, i) => x + i * w), Array.from({ length: ryad + 1 }, (_, i) => y + i * h), { x1: x, x2: f(x + kol * w), y1: y, y2: f(y + ryad * h) });

/** Картинка на весь лист и крупное слово. */
export const krupno = (K, id, m) => sheet(L, mesto(K, id, m, 8, 7, 281) + slova(bukvami(po(K, id).name), 148.5, 199, 19, 200));

/** Четыре карточки на листе: разрезать по пунктиру. Лишние места — пустые карточки. */
export const chetyre = (K, ids, m) => {
  const [w, h] = [141.5, 98];
  return list(L, setka(2, 2, 7, 7, w, h) + [0, 1, 2, 3].map((i) => {
    const [x, y] = [7 + (i % 2) * w, 7 + Math.floor(i / 2) * h];
    if (!ids[i]) return `<rect x="${x + 8.75}" y="${y + 4.5}" width="124" height="75.6" rx="4" fill="none" stroke="#999" stroke-width=".5" stroke-dasharray="3 2"/>` + text('Нарисуй свою', x + 70.75, y + 44, 6, 's') + rule(x + 30, x + 111, y + 92);
    return mesto(K, ids[i], m, x + 8.75, y + 4.5, 124) + slova(bukvami(po(K, ids[i]).name), x + 70.75, y + 92.6, 10.5, 110);
  }).join(''));
};

const malenkaya = (r, name, x, y, w, h) => kvadrat(r, x + w * 0.05, y + h * 0.045, w * 0.9) + slova(bukvami(name), x + w / 2, y + h * 0.885, 7.2, w * 0.88);
const pustaya = (x, y, w, h) => `<rect x="${f(x + w * 0.08)}" y="${f(y + h * 0.07)}" width="${f(w * 0.84)}" height="${f(h * 0.62)}" rx="4" fill="none" stroke="#999" stroke-width=".5" stroke-dasharray="3 2"/>` + rule(f(x + w * 0.12), f(x + w * 0.88), f(y + h * 0.88));
/** Девять маленьких карточек; chto — «lyudi» или «veshchi», а плюс перед именем значит «его предмет». */
export const devyat = (K, ids, m, chto = 'lyudi') => {
  const [w, h] = [194 / 3, 281 / 3];
  return list(P, setka(3, 3, 8, 8, w, h) + Array.from({ length: 9 }, (_, i) => {
    const [x, y] = [8 + (i % 3) * w, 8 + Math.floor(i / 3) * h];
    if (!ids[i]) return pustaya(x, y, w, h);
    const q = po(K, ids[i].replace('+', ''));
    return chto === 'lyudi' && !ids[i].startsWith('+') ? malenkaya(chelovek(K, q.id, m), q.name, x, y, w, h) : `<g transform="translate(${f(x)} ${f(y)})">${kvadrat(predmet(q.veshch, m), 7, 9, w - 14)}${slova(bukvami(PREDMETY[q.veshch].name), w / 2, h * 0.885, 7.2, w * 0.88)}</g>`;
  }).join(''));
};
/** Поле лото: восемь клеток, маленькие карточки ложатся сверху. */
export const loto = (K, ids, m) => {
  const [w, h] = [70.25, 97];
  return list(L, `<path d="${[0, 1, 2, 3, 4].map((i) => `M${f(8 + i * w)} 8V202`).join('')}${[0, 1, 2].map((i) => `M8 ${8 + i * h}H289`).join('')}" fill="none" stroke="#222" stroke-width=".9" stroke-linecap="square"/>` + ids.map((id, i) => malenkaya(chelovek(K, id, m), po(K, id).name, 8 + (i % 4) * w, 8 + Math.floor(i / 4) * h, w, h)).join(''));
};

/** Порядок справа, при котором никто не стоит напротив своего. */
const VRAZNOBOJ = { 4: [2, 0, 3, 1], 5: [2, 4, 1, 0, 3] };
const zagolovok = (t, sub) => text(t, 105, 21, 9.5) + text(sub, 105, 30, 5.2, '');
const tochka = (x, y) => `<circle cx="${f(x)}" cy="${f(y)}" r="1.7" fill="#222"/>`;
/** Соедини человека и его вещь. */
export const pary = (K, ids, m) => {
  const n = ids.length; const shag = 248 / n; const w = Math.min(50, shag - 7); const por = VRAZNOBOJ[n];
  return sheet(P, zagolovok(K.VOPROS, 'Соедини линией') + ids.map((id, i) => {
    const y = 36 + i * shag; const v = po(K, ids[por[i]]).veshch; const wv = w * 0.8;
    return kvadrat(chelovek(K, id, m), 16, y, w) + tochka(16 + w + 9, y + w / 2) + tochka(194 - w - 9, y + w / 2) + kvadrat(predmet(v, m), 194 - w + (w - wv) / 2, y + (w - wv) / 2, wv);
  }).join(''));
};
/** Соедини картинку и её тень. */
const ten = (svg) => svg.replace(/(fill|stroke)="(?!none)[^"]*"/g, '$1="#565c69"').replace(/(fill|stroke):#[0-9a-f]+/gi, '$1:#565c69');
export const teni = (K, ids, m) => {
  const shag = 62; const w = 56; const por = VRAZNOBOJ[4];
  return sheet(P, zagolovok('Найди тень', 'Соедини каждого с его тенью') + ids.map((id, i) => {
    const y = 36 + i * shag;
    return kvadrat(chelovek(K, id, m), 14, y, w) + tochka(14 + w + 9, y + w / 2) + tochka(196 - w - 9, y + w / 2) + kvadrat(ten(chelovek(K, ids[por[i]], true)), 196 - w, y, w);
  }).join(''));
};

/** Шесть загадок домиком: сгибают по пунктиру, спереди загадка, сзади отгадка вверх ногами. */
export const zagadki = (K, ids, m) => {
  const [w, h] = [97, 281 / 3];
  return list(P, setka(2, 3, 8, 8, w, h) + Array.from({ length: 6 }, (_, i) => {
    const [x, y] = [8 + (i % 2) * w, 8 + Math.floor(i / 2) * h]; const q = ids[i] && po(K, ids[i]); const s = f(y + h / 2);
    const sgib = `<path d="M${x + 3} ${s}H${x + w - 3}" fill="none" stroke="#b9b9b9" stroke-width=".4" stroke-dasharray=".5 1.6" stroke-linecap="round"/>`;
    if (!q) return sgib + text('Придумай свою', x + w / 2, y + h * 0.75, 5, 's') + [0.62, 0.86, 0.96].map((k) => rule(x + 10, x + w - 10, f(y + h * k))).join('');
    const kegl = Math.min(...q.zagadka.map((t) => vlezet(t, 5.8, w - 14, false)));
    return sgib + `<g transform="rotate(180 ${f(x + w / 2)} ${f(y + h / 4)})">${kvadrat(chelovek(K, q.id, m), x + 8, y + 3.5, h / 2 - 7)}${slova(q.name, x + 71, y + h / 4 + 2.4, 7.4, 44)}</g>` + q.zagadka.map((t, k) => text(t, f(x + w / 2), f(s + 11 + k * 9.4), kegl, '')).join('');
  }).join(''));
};

/** Разрезная картинка: kol × ryad частей. */
export const pazl = (K, id, kol, ryad, m) => {
  const [W, H] = [281, (281 * 181) / 297]; const [x, y] = [8, 8]; const [w, h] = [W / kol, H / ryad];
  const rez = Array.from({ length: kol - 1 }, (_, i) => `M${f(x + (i + 1) * w)} ${y}V${f(y + H)}`).join('') + Array.from({ length: ryad - 1 }, (_, i) => `M${x} ${f(y + (i + 1) * h)}H${f(x + W)}`).join('');
  return sheet(L, mesto(K, id, m, x, y, W) + `<path d="${rez}" fill="none" stroke="#fff" stroke-width="1.6"/><path d="${rez}" fill="none" stroke="#222" stroke-width=".6" stroke-dasharray="4 2.4"/>` + text(`${po(K, id).name}: ${kol * ryad} ${kol * ryad < 5 ? 'части' : 'частей'}`, 148.5, 195, 8));
};

/** Расскажи по схеме: шесть вопросов с картинками. */
export const shema = (K, m) => {
  const [w, h] = [93, 84];
  return sheet(P, zagolovok(K.SHEMA.zag, 'Отвечай по картинкам, получится рассказ') + K.SHEMA.kletki.map(([t, r], i) => {
    const [x, y] = [12 + (i % 2) * w, 36 + Math.floor(i / 2) * h];
    return `<rect class="box" x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" rx="5"/><circle cx="${x + 9}" cy="${y + 9}" r="5.4" fill="#e0354a"/><text class="b" x="${x + 9}" y="${y + 11.6}" font-size="7.4" style="fill:#fff">${i + 1}</text><g transform="translate(${x + 20} ${y + 7})">${kvadrat(/:/.test(r) ? chelovek(K, r.split(':')[1], m) : predmet(r, m), 0, 0, 50)}</g>` + slova(t, x + (w - 4) / 2, y + 72, 7.6, w - 14);
  }).join(''));
};

/** Книжка-малышка на одном листе: обложка, шесть картинок, последняя страница для рисунка. */
export const knizhka = (K, m) => {
  const [w, c] = [74.25, 37.125];
  const oblozhka = slova(K.TEMA, c, 24, 12, 62) + kvadrat(chelovek(K, K.KNIZHKA[0], m), 4, 32, 34) + kvadrat(chelovek(K, K.KNIZHKA[1], m), 36, 32, 34) + kvadrat(chelovek(K, K.KNIZHKA[5], m), 18, 64, 38);
  const lico = K.KNIZHKA.map((id) => { const q = po(K, id); return kvadrat(chelovek(K, id, m), 6, 8, 62) + slova(bukvami(q.name), c, 83, 10, 64) + slova(q.delo, c, 94, 6, 64, ''); });
  const konec = slova(K.KONEC, c, 14, 7.4, 64) + `<rect x="8" y="21" width="${w - 16}" height="62" rx="4" fill="none" stroke="#777" stroke-width=".6" stroke-dasharray="3 2"/>` + (m ? `<path d="${zvezda(14, 27, 3.4)}" fill="#ffcf3d" stroke="#222" stroke-width=".5"/>` : '') + rule(10, w - 10, 95);
  return minibook([oblozhka, ...lico, konec]);
};

const po_ = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));
/** Наборы темы: файл, подпись, описание, листы, цвет под картинкой, вторые ссылки [конец имени, подпись, листы], какие листы показать.
 *  Обычные листы собраны здесь, список складывает сама тема (K.nabory). Листы стоя и лёжа в одном файле — двумя списками. */
export const nabory = (K) => {
  const ids = K.KARTY.map((q) => q.id);
  const vperemeshku = (list, m) => po_(list, 9).map((q) => devyat(K, q, m));
  const lyudi = (m) => vperemeshku(K.VSE ?? ids, m);
  return K.nabory({
    K, lyudi, vperemeshku,
    veshchi: (m) => po_(ids, 9).map((q) => devyat(K, q, m, 'veshchi')),
    kartochki: (m) => [po_(ids, 4).map((q) => chetyre(K, q, m))],
    loto: (m) => [K.LOTO.map((q) => loto(K, q, m)), lyudi(m)],
    komu: (m) => [K.PARY.map((q) => pary(K, q, m))],
    teni: (m) => [K.TENI.map((q) => teni(K, q, m))],
    pazly: (m) => [[[2, 2], [3, 3]].flatMap(([a, b]) => K.PAZLY.map((id) => pazl(K, id, a, b, m)))],
    domiki: (m) => [po_(ids, 6).map((q) => zagadki(K, q, m))],
    shema: (m) => [[shema(K, m)]],
    chb: (sdelat, podpis = 'Раскраска') => [['-raskraska', podpis, () => sdelat(false)]],
  });
};

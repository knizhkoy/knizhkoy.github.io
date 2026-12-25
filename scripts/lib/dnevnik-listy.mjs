// Листы пяти страниц «Читательский дневник»: бланки, обложки, списки книг и пересказы по классам.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { KNIGI } from '../../site/js/engine/dnevnik-knigi.js';
import { izKnigi, OBLOZHKI, oblozhka, spisok, stranica } from '../../site/js/engine/dnevnik-list.js';
import { vSvg } from '../../site/js/engine/list.js';
import { list } from './fonetika-listy.mjs';
import { P, rule, sheet, text } from './listy.mjs';
import { abzac, f1, kartinka, naStole, razbit, tablica, vpisat, zagolovok, zagruzit } from './listy-teksta.mjs';
import { tekst } from './rebusy-listy.mjs';
import { karandash, stol } from './stol.mjs';

const PAPKA = 'site/shablony/chitatelskiy-dnevnik/';
const poKlassu = (k) => KNIGI.filter((q) => q.k === k);
const kn = (id) => KNIGI.find((q) => q.id === id) ?? (() => { throw new Error(`нет книги ${id}`); })();

/* ---------- Большие картинки: обложки и рамки, в PDF они уходят как JPEG ---------- */
const bolshie = {};
export async function gotovit() {
  await zagruzit('chitatelskiy-dnevnik', KNIGI.map((q) => q.r));
  const { chromium } = createRequire(import.meta.url)('@playwright/test');
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage();
  for (const n of [...Object.keys(OBLOZHKI).map((q) => `${PAPKA}obl-${q}.webp`), 'scripts/risunki/dnevnik/fon1.webp', 'scripts/risunki/dnevnik/fon2.webp']) {
    bolshie[n.match(/(?:obl-)?([\w]+)\.webp$/)[1]] = await p.evaluate(async (src) => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0); return c.toDataURL('image/jpeg', 0.82); }, `data:image/webp;base64,${readFileSync(n).toString('base64')}`);
  }
  await b.close();
}
const risunok = (n, [x, y, w, h]) => `<image href="${bolshie[n]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
const bezPodvala = (l) => tekst(vSvg(l.filter((q) => q.t !== 'книжкой.рф')));
const obl = (n, chto = {}) => sheet(P, risunok(n, OBLOZHKI[n].r) + bezPodvala(oblozhka(n, chto)), false);
const vRamke = (n, mesto) => sheet(P, risunok(n, [0, 0, 210, 297]) + bezPodvala(stranica({}, 'm', mesto).filter((q) => q.t !== 'Мой рисунок')), false);

/* ---------- Бланки ---------- */
const korotko = () => sheet(P, `${[0, 1].map((i) => { const y = 14 + i * 142; const pole = (t, yy, strok, sh = 8.4) => `${text(`${t}:`, 15, y + yy, 4.8, 'b l', ' style="fill:#1f5fae"')}${Array.from({ length: strok }, (_, j) => rule(j ? 15 : 17 + t.length * 2.9, 195, f1(y + yy + 1 + j * sh))).join('')}`; return `${text('Прочитано', 15, y + 2, 6.4, 'b l')}${text('Дата', 142, y + 2, 4.8, 's l')}${rule(154, 195, y + 2.6)}<path d="M15 ${y + 6}H195v1H15Z" fill="#ffd200"/>${pole('Автор', 17, 1)}${pole('Название', 27, 1)}${pole('Главные герои', 37, 2)}${pole('О чём', 55, 4)}${pole('Главная мысль', 90, 2)}${pole('Моё мнение', 108, 2)}`; }).join('')}<path class="cut" d="M8 148.5H202"/>`);
const shkaf = () => {
  const sh = [15, 18, 16, 20, 15, 17, 19, 16, 18, 15]; const vy = [58, 64, 52, 61, 66, 55, 63, 57, 65, 53];
  return sheet(P, `${zagolovok('Мой книжный шкаф', 'Напиши название прочитанной книги на корешке и раскрась его')}${[0, 1, 2].map((r) => { const niz = 108 + r * 80; let x = 17; return `${Array.from({ length: 10 }, (_, i) => { const [w, h] = [sh[(i + r * 3) % 10], vy[(i + r * 7) % 10]]; const s = `<rect x="${x}" y="${niz - h}" width="${w}" height="${h}" rx="1.6" fill="#fff" stroke="#333" stroke-width=".6"/><path d="M${x} ${niz - h + 5}h${w}M${x} ${niz - 9}h${w}" stroke="#333" stroke-width=".4" fill="none"/>${text(r * 10 + i + 1, f1(x + w / 2), niz - 2.8, 4, 's')}`; x += w + 0.7; return s; }).join('')}<rect x="12" y="${niz}" width="186" height="5" rx="1" fill="#e0ad72" stroke="#333" stroke-width=".5"/>`; }).join('')}`);
};
const geroy = () => {
  const stroka = (t, y, n = 1) => `${text(t, 15, y, 5.4, 'b l', ' style="fill:#1f5fae"')}${Array.from({ length: n }, (_, i) => rule(15, 195, f1(y + 10 + i * 10))).join('')}`;
  return sheet(P, `${zagolovok('Мой любимый герой', 'Нарисуй героя и расскажи о нём')}<rect x="15" y="34" width="86" height="104" rx="2" fill="none" stroke="#8a8a8a" stroke-width=".5"/>${text('Портрет', 18, 41, 4.4, 's l')}${[['Как его зовут', 42], ['Из какой книги', 66], ['Кто написал', 90], ['Какой он', 114]].map(([t, y]) => `${text(t, 108, y, 5.4, 'b l', ' style="fill:#1f5fae"')}${rule(108, 195, y + 11)}`).join('')}${rule(108, 195, 136)}${stroka('Какой поступок он совершил', 152, 4)}${stroka('Чем он мне нравится', 206, 3)}${stroka('О чём я спрошу его, если мы встретимся', 250, 3)}`);
};
const FRAZY = [
  ['Как начать', ['Книга называется…, её автор…', 'Эта история о…', 'Действие происходит…']],
  ['О герое', ['Больше всего мне понравился…, потому что…', 'Его поступок показался мне смелым, странным, добрым…', 'На его месте я бы…']],
  ['О самом интересном', ['Особенно запомнилось место, где…', 'Меня удивило, что…', 'Мне было смешно, грустно, тревожно, когда…']],
  ['Чему учит книга', ['Автор хотел сказать, что…', 'После этой книги мне захотелось…', 'Советую её тем, кто любит…']],
];
const pamyatka = () => sheet(P, `${zagolovok('Как написать, что думаешь о книге', 'Выбери по одной фразе из каждой рамки и закончи её: получится отзыв')}${FRAZY.map(([t, f], i) => { const y = 33 + i * 60; return `<rect x="12" y="${y}" width="186" height="54" rx="3" fill="${['#fff6d6', '#e6f1fb', '#e9f6e6', '#fdecef'][i]}"/><circle cx="24" cy="${y + 12}" r="7" fill="#ffd200" stroke="#222" stroke-width=".5"/>${text(i + 1, 24, f1(y + 14.8), 8)}${text(t, 36, f1(y + 14.4), 7.4, 'b l')}${f.map((s, j) => vpisat(s, 36, f1(y + 26 + j * 10), 5.8, 156, 'l')).join('')}`; }).join('')}`);
const slovarik = () => tablica('Словарик новых слов', 'Непонятное слово выпиши и узнай, что оно значит', [['Слово', 48], ['Что оно значит', 94], ['Из какой книги', 44]], 22, 10.8);
/** Дневник целиком: 24 страницы, чтобы печатался книжкой. */
const celikom = (vid, o) => () => [obl(o), list(spisok([])[0]), ...Array.from({ length: 19 }, (_, i) => list(stranica({}, vid, { nomer: i + 1 }))), slovarik(), geroy(), pamyatka()];

/* ---------- По классам ---------- */
const spisokKlassa = (k) => list(spisok(poKlassu(k).map((q) => ({ avtor: q.a, nazvanie: q.n })), { zagolovok: `Читательский дневник, ${k} класс: список книг` })[0]);
/** Пересказы подряд, сколько поместится. */
function pereskazy(k) {
  const listy = []; let telo = ''; let y = 0;
  const novyy = () => { if (telo) listy.push(sheet(P, telo)); telo = `${vpisat(`Краткое содержание для дневника, ${k} класс`, 105, 16, 7, 184)}<path d="M12 20H198v1H12Z" fill="#ffd200"/>`; y = 29; };
  novyy();
  for (const q of poKlassu(k)) {
    const chasti = [['Герои', q.g], ['О чём', q.o], ['Главная мысль', q.m], ['Пословица', q.p]];
    const vys = 15 + chasti.reduce((s, [a, b]) => s + razbit(`${a}: ${b}`, 142, 4.3).length * 5.2, 0) + 4;
    const h = Math.max(vys, 46);
    if (y + h > 284) novyy();
    let yy = y + 15; let t = '';
    for (const [a, b] of chasti) { const [s, niz] = abzac(`${a}: ${b}`, 54, yy, 142, 4.3, 5.2); t += s.replace(new RegExp(`>${a.replace(' ', '\\s')}:`), `><tspan font-weight="700">${a}:</tspan>`); yy = niz; }
    telo += `${kartinka(q.r, 13, y - 1, 36)}${vpisat(q.n, 54, y + 3.6, 6, 142, 'b l')}${vpisat(`${q.a}, ${q.z}`, 54, f1(y + 8.8), 4, 142, 's l')}${t}`;
    y += h + 3;
  }
  listy.push(sheet(P, telo));
  return listy;
}
const OBRAZEC = { 1: 'pod-gribom', 2: 'zaplatka', 3: 'lyagushka-puteshestvennica', 4: 'serebryanoe-kopytce' };
const obrazec = (k) => list(stranica({ ...izKnigi(kn(OBRAZEC[k])), data: '12 января' }, k < 3 ? 'm' : 's'));

const BLANKI = [
  { id: 'dnevnik-blank-1-2', r: 'blanki', n: 'Бланк читательского дневника, 1–2 класс', alt: 'автор, название, герои, о чём книга и большое место для рисунка', t: 'Страница для 1–2 класса: мало строк, большой рисунок', listy: () => [list(stranica({}, 'm'))] },
  { id: 'dnevnik-blank-3-4', r: 'blanki', n: 'Бланк читательского дневника, 3–4 класс', alt: 'жанр, герои, план, краткое содержание, главная мысль, новые слова и отзыв', t: 'Страница для 3–4 класса: план, главная мысль, отзыв', listy: () => [list(stranica({}, 's'))] },
  { id: 'dnevnik-blank-korotko', r: 'blanki', n: 'Короткий бланк читательского дневника', alt: 'две записи на одном листе, между ними линия разреза', t: 'Короткий: две записи на листе', listy: () => [korotko()] },
  { id: 'dnevnik-ramka-kot', r: 'blanki', n: 'Бланк дневника с рамкой: кот и книги', alt: 'веточки по краям, внизу спит рыжий кот на книгах', t: 'С рамкой: кот и книги', listy: () => [vRamke('fon1', { x1: 34, x2: 176, verh: 46, niz: 250 })] },
  { id: 'dnevnik-ramka-kniga', r: 'blanki', n: 'Бланк дневника с рамкой: книга-море', alt: 'облака, парусник и воздушный шар над раскрытой книгой', t: 'С рамкой: книга, море и облака', listy: () => [vRamke('fon2', { x1: 38, x2: 172, verh: 58, niz: 238 })] },
  { id: 'dnevnik-spisok', r: 'blanki', n: 'Список прочитанных книг', alt: 'таблица на двадцать книг: дата, автор, название и пять звёзд для оценки', t: 'Список прочитанного на 20 книг', listy: () => [list(spisok([])[0])] },
  { id: 'dnevnik-shkaf', r: 'blanki', n: 'Книжный шкаф для раскрашивания', alt: 'три полки, тридцать корешков с номерами', t: 'Книжный шкаф: 30 корешков раскрасить', listy: () => [shkaf()] },
  { id: 'dnevnik-geroy', r: 'blanki', n: 'Мой любимый герой', alt: 'место для портрета и вопросы о герое', t: 'Страница «Мой любимый герой»', listy: () => [geroy()] },
  { id: 'dnevnik-slovarik', r: 'blanki', n: 'Словарик новых слов', alt: 'таблица: слово, значение, из какой книги', t: 'Словарик новых слов', listy: () => [slovarik()] },
  { id: 'dnevnik-pamyatka', r: 'blanki', n: 'Памятка: как написать отзыв о книге', alt: 'двенадцать начал фраз в четырёх рамках', t: 'Памятка с началами фраз для отзыва', listy: () => [pamyatka()] },
  ...Object.entries(OBLOZHKI).map(([o, { n }]) => ({ id: `dnevnik-oblozhka-${o}`, r: 'oblozhki', n: `Обложка читательского дневника: ${n.toLowerCase()}`, alt: 'название, строки для имени и класса', t: n, listy: () => [obl(o)] })),
  { id: 'dnevnik-celikom-1-2', r: 'celikom', n: 'Читательский дневник целиком, 1–2 класс', alt: 'обложка с совой и внутри девятнадцать страниц для записей', t: '1–2 класс: 24 страницы, обложка с совой', listy: celikom('m', 'sova') },
  { id: 'dnevnik-celikom-3-4', r: 'celikom', n: 'Читательский дневник целиком, 3–4 класс', alt: 'обложка с книгой-замком и внутри девятнадцать страниц для записей', t: '3–4 класс: 24 страницы, обложка с замком', listy: celikom('s', 'zamok') },
];
const dlyaKlassa = (k) => [
  { id: `dnevnik-spisok-${k}`, r: 'listy', n: `Список книг для дневника, ${k} класс`, alt: `${poKlassu(k).length} произведений с авторами, место для даты и оценки`, t: `Список книг, ${k} класс: отметить прочитанное`, listy: () => [spisokKlassa(k)] },
  { id: `dnevnik-pereskazy-${k}`, r: 'listy', n: `Краткое содержание для дневника, ${k} класс`, alt: `герои, содержание и главная мысль ${poKlassu(k).length} произведений`, t: `Краткое содержание всех книг, ${k} класс`, listy: () => pereskazy(k) },
  { id: `dnevnik-obrazec-${k}`, r: 'listy', n: `Образец страницы дневника, ${k} класс`, alt: `заполненная страница: «${kn(OBRAZEC[k]).n}»`, t: `Образец: «${kn(OBRAZEC[k]).n}»`, listy: () => [obrazec(k)] },
];

const glavnaya = (a, b, c) => () => stol(`${naStole(438, 190, 188, 6, b())}${naStole(104, 192, 188, -6, a())}${naStole(272, 186, 222, 1, c())}${karandash(18, 330, -14, '#1f5fae')}`);
const karta = (r, podpis) => () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${kartinka(r, 26, 13, 68)}${vpisat(podpis, 60, 100, 15, 90)}</svg>`;
/** Пять страниц: папка → листы и картинки. */
export const STRANICY = {
  'chitatelskiy-dnevnik': { LISTY: BLANKI, svgGlavnaya: glavnaya(() => list(stranica(izKnigi(kn('kot-v-sapogah')), 'm')), () => list(stranica(izKnigi(kn('kashtanka')), 's')), () => obl('sova', { klass: '2 класс' })), svgKarty: () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${risunok('kot', [27, 12, 66, 66])}${vpisat('Читательский', 60, 88, 13, 90)}${vpisat('дневник', 60, 101, 13, 90)}</svg>` },
  ...Object.fromEntries([1, 2, 3, 4].map((k) => [`chitatelskiy-dnevnik-${k}-klass`, { LISTY: dlyaKlassa(k), svgGlavnaya: glavnaya(() => spisokKlassa(k), () => pereskazy(k)[0], () => obrazec(k)), svgKarty: karta({ 1: 'kolobok', 2: 'kot-sapogi', 3: 'lyagushka-utki', 4: 'kozlik' }[k], `${k} класс`) }])),
};
export const LISTY = Object.values(STRANICY).flatMap((q) => q.LISTY);

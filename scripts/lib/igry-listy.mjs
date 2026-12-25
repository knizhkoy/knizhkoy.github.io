// Листы страниц «Физминутки» и «Пальчиковая гимнастика»: игры с картинками по темам, плакаты с движениями, картотека.
import { VSE as FIZM, TEMY as TF, VOZRAST as VF } from '../../site/js/engine/fizminutki.js';
import { VSE as PALC, TEMY as TP, VOZRAST as VP } from '../../site/js/engine/palchikovaya.js';
import { bol } from '../../site/js/engine/sbornik.js';
import { P, sheet, text } from './listy.mjs';
import { karandash, stol } from './stol.mjs';
import { f1, kartinka, naStole, razbit, vpisat, zagolovok, zagruzit } from './listy-teksta.mjs';
import { ramka, setka } from './zony-listy.mjs';

const FONY = ['#eaf2fb', '#e9f6e6', '#fff6d6', '#fdecef', '#ebe6f5', '#fdeccf'];
const porcii = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, (i + 1) * n));

const ZARYADKA = [['ruki-vverh', 'Руки вверх'], ['naklon-vbok', 'Наклон в сторону'], ['prised', 'Приседаем'], ['ruki-v-storony', 'Руки в стороны'], ['shag', 'Шаг на месте'], ['hlopok', 'Хлопаем'], ['na-odnoy-noge', 'Стоим на одной ноге'], ['na-noskah', 'Тянемся на носочках'], ['sidit', 'Отдыхаем']];
const ZVERI = [['zaychik', 'Прыгаем, как зайчик'], ['lisyonok', 'Наклоняемся, как лисёнок'], ['yozhik', 'Приседаем, как ёжик'], ['lyagushonok', 'Скачем, как лягушонок'], ['aist', 'Стоим на одной ноге, как аист'], ['belochka', 'Тянемся за орехом, как белочка'], ['kotyonok', 'Выгибаем спинку, как котёнок'], ['pingvin', 'Шагаем, как пингвинёнок'], ['slonyonok', 'Машем рукой, как слонёнок хоботом']];
const POZY = [['kulachok', 'Кулачок'], ['ladoshka', 'Ладошка'], ['dva-palca', 'Зайчик'], ['kolechko', 'Колечко'], ['domik', 'Домик'], ['zamok', 'Замок'], ['ptichka', 'Птичка'], ['vorota', 'Ворота'], ['shchepotka', 'Щепотка']];
const POZY2 = [['palec-vverh', 'Один пальчик'], ['sredniy', 'Встретились со средним'], ['mizinec', 'Встретились с мизинцем'], ['chetyre', 'Четыре пальчика'], ['krug-na-ladoni', 'Круг на ладошке'], ['dve-ladoni', 'Две ладошки'], ['kulachki-bashnya', 'Башня из кулачков'], ['po-stolu', 'Пальчики бегут'], ['kist-vniz', 'Ручка отдыхает']];

export async function gotovit(papka) {
  if (!papka || papka === 'fizminutki') await zagruzit('fizminutki', [...new Set([...FIZM.flatMap((q) => q.z.map((z) => z[2])), ...ZARYADKA.map((q) => q[0]), ...ZVERI.map((q) => q[0])])]);
  if (!papka || papka === 'palchikovaya-gimnastika') await zagruzit('palchikovaya-gimnastika', [...new Set([...PALC.flatMap((q) => q.z.map((z) => z[2])), ...POZY.map((q) => q[0]), ...POZY2.map((q) => q[0])])]);
}
/** Две игры на листе: слева картинка-подсказка, справа строка и движение. */
const igry = (vse, nazv, V) => () => porcii(vse, 2).map((c, l, a) => sheet(P, `${zagolovok(a.length > 1 ? `${nazv}, лист ${l + 1}` : nazv, 'Крупно – слова, мелко – что делаем')}${c.map((q, n) => { const y = 31 + n * 127; const h = 26.4; return `${ramka(12, y, 186, 123, FONY[(l * 2 + n) % FONY.length])}${vpisat(q.n, 18, f1(y + 10), 7.4, 120, 'b l')}${text(V[q.k - 1], 192, f1(y + 10), 4.6, 's').replace('<text ', '<text style="text-anchor:end" ')}${q.z.map(([s, d, r], i) => { const yy = y + 15 + i * h; return `<rect x="18" y="${f1(yy)}" width="24.400" height="24.400" rx="2" fill="#fff"/>${kartinka(r, 18.7, f1(yy + 0.7), 23)}${vpisat(s, 48, f1(yy + 9.6), 7, 144, 'b l')}${(() => { let m = 4.8; let t = razbit(`${bol(d)}.`, 144, m); while (t.length > 2) { m -= 0.1; t = razbit(`${bol(d)}.`, 144, m); } return t.map((x, j) => text(x, 48, f1(yy + 16.8 + j * 5.6), f1(m), 'l')).join(''); })()}`; }).join('')}`; }).join('')}`));
const plakat = (vse, nazv, chto) => () => [sheet(P, `${zagolovok(nazv, chto)}${vse.map(([r, t], i) => { const [x, y] = [12 + (i % 3) * 62.6, 32 + Math.floor(i / 3) * 84]; return `${ramka(x, y, 60.6, 81, FONY[i % FONY.length])}<rect x="${f1(x + 4)}" y="${f1(y + 4)}" width="52.600" height="52.600" rx="2.5" fill="#fff"/>${kartinka(r, f1(x + 5), f1(y + 5), 50.6)}${razbit(t, 55, 5.4).map((s, j, b) => text(s, f1(x + 30.3), f1(y + (b.length > 1 ? 66 : 69) + j * 6.6), 5.4)).join('')}`; }).join('')}`)];
/** Карточки картотеки: без картинок, четыре на листе, чтобы разрезать и сложить в коробку. */
const kartoteka = (vse, T, V) => () => porcii([...vse].sort((a, b) => a.t - b.t || a.k - b.k), 6).map((c) => sheet(P, setka(c.length, 2, [96, 93], 9, (i, x, y) => { const q = c[i]; let yy = y + 17; return `${vpisat(q.n, x + 5, f1(y + 8), 5.6, 58, 'b l')}${vpisat(`${T[q.t][1]}, ${V[q.k - 1]}`, f1(x + 91), f1(y + 8), 3.8, 30, 's').replace('<text ', '<text style="text-anchor:end" ')}${q.z.map(([s, d]) => { let m = 3.9; let t = razbit(`${bol(d)}.`, 86, m); while (t.length > 2) { m -= 0.1; t = razbit(`${bol(d)}.`, 86, m); } const out = `${vpisat(s, x + 5, f1(yy), 5, 86, 'b l')}${t.map((z, j) => text(z, x + 5, f1(yy + 5 + j * 4.4), f1(m), 'l')).join('')}`; yy += 18; return out; }).join('')}`; })));

const nabor = (papka, slovo, vse, T, V, plakaty) => [
  ...plakaty,
  ...T.map(([k, n], i) => { const c = vse.filter((q) => q.t === i); return { id: `${papka}-${k}`, r: 'listy', n: `${slovo}: ${n[0].toLowerCase()}${n.slice(1)}`, alt: `слова, движения и картинки, ${c[0].n.toLowerCase()}`, t: `${n}: ${c.length} ${c.length < 5 ? 'игры' : 'игр'}`, listy: igry(c, `${slovo}: ${n[0].toLowerCase()}${n.slice(1)}`, V) }; }),
  { id: `${papka}-kartoteka`, r: 'listy', n: `Картотека: ${slovo.toLowerCase()}`, alt: 'карточки, шесть на листе, чтобы разрезать', t: `Картотека: все ${vse.length} карточек`, listy: kartoteka(vse, T, V) },
];
const LISTY = {
  fizminutki: nabor('fizminutki', 'Физминутки', FIZM, TF, VF, [
    { id: 'fizminutki-zaryadka', r: 'plakaty', n: 'Плакат «Зарядка»', alt: 'медвежонок показывает девять движений', t: 'Плакат: зарядка с медвежонком', listy: plakat(ZARYADKA, 'Зарядка', 'Повторяй за медвежонком, каждое движение 4–6 раз') },
    { id: 'fizminutki-zveryata', r: 'plakaty', n: 'Плакат «Зарядка зверят»', alt: 'зайчик, лисёнок, ёжик, лягушонок, аист и другие', t: 'Плакат: зарядка зверят', listy: plakat(ZVERI, 'Зарядка зверят', 'Кто как двигается? Покажи') },
  ]),
  'palchikovaya-gimnastika': nabor('palchikovaya-gimnastika', 'Пальчиковая гимнастика', PALC, TP, VP, [
    { id: 'palchikovaya-gimnastika-pozy', r: 'plakaty', n: 'Плакат «Пальчики играют»', alt: 'кулачок, ладошка, зайчик, колечко, домик и другие', t: 'Плакат: девять простых фигур', listy: plakat(POZY, 'Пальчики играют', 'Покажи одной рукой, потом другой') },
    { id: 'palchikovaya-gimnastika-pozy-2', r: 'plakaty', n: 'Плакат «Пальчики играют, посложнее»', alt: 'пальчики здороваются, башня из кулачков, круг на ладошке', t: 'Плакат: ещё девять фигур', listy: plakat(POZY2, 'Пальчики играют: посложнее', 'Не спеши, помогай другой рукой') },
  ]),
};
for (const [papka, vse] of Object.entries(LISTY)) if (new Set(vse.map((q) => q.id)).size !== vse.length) throw new Error(`повтор в ${papka}`);
const naKarte = (r, nazvanie) => () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${kartinka(r, 27, 13, 66)}${nazvanie.map((t, i) => vpisat(t, 60, 92 + i * 12 - (nazvanie.length - 1) * 2, 12, 92)).join('')}</svg>`;
const VIT = {
  fizminutki: ['fizminutki-zveryata', 'fizminutki-zhivotnye', 'fizminutki-zaryadka', naKarte('ruki-vverh', ['Физминутки'])],
  'palchikovaya-gimnastika': ['palchikovaya-gimnastika-pozy-2', 'palchikovaya-gimnastika-ovoshchi-i-frukty', 'palchikovaya-gimnastika-pozy', naKarte('dva-palca', ['Пальчиковая', 'гимнастика'])],
};
export const NABORY_LISTOV = Object.fromEntries(Object.entries(LISTY).map(([papka, vse]) => {
  const [sleva, sprava, seredina, svgKarty] = VIT[papka]; const p1 = (id) => vse.find((q) => q.id === id).listy()[0];
  return [papka, { LISTY: vse, svgKarty, svgGlavnaya: () => stol(`${naStole(438, 190, 188, 6, p1(sprava))}${naStole(104, 192, 188, -6, p1(sleva))}${naStole(272, 186, 222, 1, p1(seredina))}${karandash(18, 330, -14, '#2f7d4f')}`) }];
}));

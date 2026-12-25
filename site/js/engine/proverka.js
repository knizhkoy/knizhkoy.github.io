// Проверочное слово: какие буквы в слове проверяют и чем. Запись словаря: «вОд'а|в'оды, в'одный|подсказка», большая буква — орфограмма, апостроф — перед ударной, «!» — словарная буква, «*» — корень с чередованием.
import { GLASNYE, mestaGlasnyh, razbor, samoUdarenie } from './fonetika.js';

const gl = (b) => !!b && GLASNYE.includes(b);
export const PARA = Object.fromEntries([...'бпвфгкдтжшзс'].map((b, i, a) => [b, a[i ^ 1]]));
const ZNAK = '\u0301';

/** «вОд'а» → { s: 'вода', u: 3, m: [1] }; u — ударная гласная, m — места больших букв. */
export function razobrat(t) {
  let [s, u] = ['', -1]; const m = [];
  for (const b of t.trim()) {
    if (b === "'") { u = s.length; continue; }
    if (b !== b.toLowerCase()) m.push(s.length);
    s += b.toLowerCase();
  }
  return { s, u: u < 0 ? samoUdarenie(s) : u, m };
}
/** Слово со знаком ударения; над Ё и единственной гласной он не нужен. */
export const znak = ({ s, u }) => (u < 0 || s[u] === 'ё' || mestaGlasnyh(s).length < 2 ? s : `${s.slice(0, u + 1)}${ZNAK}${s.slice(u + 1)}`);

/** Непроизносимая: только сочетания СТН, ЗДН, СТЛ, НТСК, НДСК, РДЦ, ЛНЦ, ВСТВ. В «блюдце» и «лётчик» буква парная. */
const nemaya = (s, i) => 'тдлв'.includes(s[i]) && /^(стн|здн|стл|нтск|ндск|рдц|лнц|вств)/.test(s.slice(Math.max(0, i - 1), i + 4).replace(/^[^снрлвз]/, ''));
/** Вид орфограммы: g — безударная гласная, p — парная согласная, n — непроизносимая, y — Ё после шипящей. */
export function vid(q, i) {
  if (gl(q.s[i])) return q.s[i] === 'ё' ? 'y' : 'g';
  return nemaya(q.s, i) ? 'n' : 'p';
}
/** Строка словаря → { s, u, h, b: [{ i, vid, v: [проверочные слова], slovar }] }. */
export function zapis(stroka) {
  const [slovo, proverki = '', h = ''] = stroka.split('|');
  const q = razobrat(slovo); const chasti = proverki.split(';');
  return { s: q.s, u: q.u, h, b: q.m.map((i, k) => { const v = (chasti[k] ?? '').split(',').map((t) => t.trim()).filter(Boolean); const slovar = '!*'.includes(v[0] ?? '-'); return { i, vid: vid(q, i), slovar, chered: v[0] === '*', v: slovar ? [] : v.map(razobrat) }; }) };
}

/** Из чего выбирают букву. Пустая строка: «ничего не писать». */
export function bukvy(b, vidB, L = '') {
  if (vidB === 'n') return [b, ''];
  if (vidB === 'p') return [b, PARA[b]];
  if (b === 'я') return ['я', 'е', 'и'];
  if (b === 'а' && 'чщ'.includes(L || '-')) return ['а', 'я'];
  if ('ое'.includes(b) && 'жшц'.includes(L || '-')) return ['е', 'о', 'и'];
  return { о: ['о', 'а'], а: ['а', 'о'], е: ['е', 'и'], и: ['и', 'е'], э: ['э', 'и'], ы: ['ы', 'и'] }[b] ?? [b];
}
export const propusk = '_';
/** Слово с пропусками на местах mesta: «в_да». */
export const sPropuskom = (s, mesta) => [...s].map((b, i) => (mesta.includes(i) ? propusk : b)).join('');

const OKONCHANIYA = /(ый|ий|ой|ая|яя|ое|ее|ые|ие|ого|его|ому|ему|ым|им|ом|ем|ами|ями|ах|ях|ам|ям|ов|ев|ей|ою|ею|ую|юю|ешь|ет|ете|ют|ут|ят|ат|ит|ишь|ите|а|я|о|е|и|ы|у|ю)$/;
const PRISTAVKI = ['пере', 'под', 'про', 'при', 'пре', 'раз', 'рас', 'без', 'бес', 'над', 'от', 'об', 'из', 'ис', 'за', 'на', 'по', 'до', 'вы', 'со', 'о', 'с', 'в', 'у'];
/** Слово не из словаря: слабые места по правилам. znayu(s) — знакомо ли слово без приставки. */
export function slabye(s, u, znayu = () => false) {
  const r = razbor(s, u); const ok = s.match(OKONCHANIYA);
  const oi = ok && u < ok.index ? ok.index : s.length;
  const pr = s.match(/^[^ъ]+(?=ъ)/)?.[0] ?? PRISTAVKI.find((p) => s.startsWith(p) && s.length - p.length > 2 && znayu(s.slice(p.length)));
  const ost = s.match(/ость$/); // суффикс -ость, как и -ся, словом не проверяют
  const bezSya = ost && u < ost.index ? ost.index : /[тчшмей]ь?ся$|[иеёуюя]сь$/.test(s) ? s.length - 2 : s.length;
  const out = [];
  [...s].forEach((b, i) => {
    if (i >= bezSya || (b === 'т' && /^ь?ся$/.test(s.slice(i + 1)))) return;
    const gde = pr && i < pr.length ? 'pristavka' : i >= oi ? 'okonchanie' : 'koren';
    if (gl(b)) {
      if (i === u || !'оаеияэ'.includes(b)) return;
      if ('жшчщ'.includes(s[i - 1] ?? '-') && 'иа'.includes(b)) { out.push({ i, vid: 'j', gde }); return; }
      out.push({ i, vid: 'g', gde });
      return;
    }
    if (r.nemye.has(i) && nemaya(s, i)) { out.push({ i, vid: 'n', gde }); return; }
    if (!PARA[b]) return;
    const d = [...s].find((x, j) => j > i && !'ьъ'.includes(x) && !(r.nemye.has(j) && nemaya(s, j)));
    if (!d || (PARA[d] || 'хцчщ'.includes(d)) && d !== b && d !== 'в') out.push({ i, vid: 'p', gde });
  });
  return out;
}

/** Поиск по словарю: точное слово, слово с пропуском («в_да», «в..да»), похожие слова. */
export function poiskSlova(slova) {
  const norm = (t) => t.toLowerCase().replace(/ё/g, 'е');
  const est = new Map(slova.map((q) => [norm(q.s), q]));
  return {
    tochno: (t) => est.get(norm(t)) ?? null,
    propuski(t) {
      if (!/[_.…*?–—-]/.test(t)) return null;
      const re = new RegExp(`^${norm(t).split(/[_.…*?–—-]+/).map((k) => k.replace(/[^а-я]/g, '')).join('[а-я]?')}$`);
      return slova.filter((q) => re.test(norm(q.s)));
    },
    pohozhie(t) {
      const n = norm(t); if (n.length < 4) return [];
      for (let k = Math.min(n.length, 7); k >= Math.max(4, Math.min(n.length - 3, 5)); k--) { const v = slova.filter((q) => norm(q.s).startsWith(n.slice(0, k)) && norm(q.s) !== n); if (v.length) return v.slice(0, 6); }
      return [];
    },
  };
}

/* ---------- Наборы и тренажёр ---------- */
const glasnyh = (q) => mestaGlasnyh(q.s).length;
const samo = (q, v) => q.b.some((x) => x.vid === v && !x.slovar);
const odna = (q) => q.b.length === 1;
const vKonce = (q, i) => !/[а-яё]/.test(q.s.slice(i + 1).replace(/ь/g, ''));
export const NABORY = {
  g2: ['Безударная гласная: короткие слова', (q) => odna(q) && samo(q, 'g') && glasnyh(q) === 2 && q.s.length < 7],
  g3: ['Безударная гласная: слова длиннее', (q) => odna(q) && samo(q, 'g') && (glasnyh(q) > 2 || q.s.length > 6)],
  g4: ['Две безударные гласные', (q) => q.b.filter((x) => x.vid === 'g').length > 1],
  p2: ['Парная согласная на конце', (q) => odna(q) && q.b[0].vid === 'p' && vKonce(q, q.b[0].i)],
  p3: ['Парная согласная в середине', (q) => odna(q) && q.b[0].vid === 'p' && !vKonce(q, q.b[0].i)],
  n3: ['Непроизносимая согласная', (q) => samo(q, 'n')],
  raz: ['В слове разные орфограммы', (q) => new Set(q.b.map((x) => x.vid)).size > 1],
  vse: ['Все вперемешку', () => true],
};
/** Слова набора: только те, где каждую букву можно проверить словом. */
export const nabor = (slova, k) => slova.filter((q) => q.b.length && q.b.every((x) => x.vid !== 'y' && x.v.length) && NABORY[k][1](q));
/** С пропуском читаются двояко: «л_са» это лиса и леса. На листе без подсказки такие слова не годятся. */
const DVOYAKO = new Set('киты коты переводчик перевозчик редкий резкий бобы веду висит вести несу груз запевать запивать зализать залезать кора кот код леса лиса лёд лодка луг лук ношу обежать обижать освятить осветить отварить отворить пила плод плот повезти повести полоскать поласкать пора посвятить посветить поседеть посидеть поседел посидел посты примерять примирять пруд прут работа развеваться развиваться рог род рот рок роса рад рады слова увядать увядал умолять болеть белеть лес лез ряды стоит солить молоть'.split(' '));
export const dlyaLista = (slova, k) => nabor(slova, k).filter((q) => !DVOYAKO.has(q.s));

/** Три слова на выбор: проверочное и два лишних. r — случайное число 0…1. */
export function vybor(slova, q, x, r = Math.random) {
  const vernye = new Set(x.v.map((v) => v.s)); const svoi = new Set([q.s, ...q.b.flatMap((y) => y.v.map((v) => v.s))]);
  const verno = x.v[Math.floor(r() * Math.min(2, x.v.length))];
  const n = (t) => t.slice(0, 3);
  // родственное, где буква всё так же слабая: у него те же проверочные слова
  const rodnya = slova.filter((y) => y !== q && !svoi.has(y.s) && !y.s.includes(q.s) && y.b.some((z) => z.vid === x.vid && z.v.some((v) => vernye.has(v.s))));
  const chuzhie = slova.filter((y) => y !== q && n(y.s) !== n(q.s)).flatMap((y) => y.b.filter((z) => z.vid === x.vid && z.v.length).map((z) => z.v[0])).filter((v) => !svoi.has(v.s) && n(v.s) !== n(verno.s));
  const pohozhe = chuzhie.filter((v) => v.s[0] === verno.s[0]);
  const vzyat = (a) => a[Math.floor(r() * a.length)];
  const out = [{ ...verno, verno: true }];
  if (rodnya.length) { const y = vzyat(rodnya); out.push({ s: y.s, u: y.u, rodnya: true }); }
  for (let k = 0; out.length < 3 && k < 40; k++) { const v = vzyat(pohozhe.length > 3 && k < 20 ? pohozhe : chuzhie); if (v && !out.some((o) => o.s === v.s || n(o.s) === n(v.s))) out.push({ s: v.s, u: v.u }); }
  return out;
}

const SOVET = {
  g: 'Измените слово или подберите родственное так, чтобы ударение упало на эту букву: один и много, назовите ласково, что делает.',
  p: 'Измените слово или подберите родственное так, чтобы после этой согласной стояла гласная: один и много, нет чего.',
  n: 'Подберите родственное слово, где этот звук ясно слышен.',
};
export const sovet = (v) => SOVET[v];
export const NAZVANIE = { y: 'Ё после шипящей', g: 'безударная гласная', p: 'парная согласная', n: 'непроизносимая согласная' };

/* ---------- Карточка слова на страницу ---------- */
const B = (b) => b.toUpperCase();
/** Слово с ударением и выделенными буквами. */
export const slovoHtml = ({ s, u }, mesta = []) => [...s].map((b, i) => { const t = `${b}${i === u && b !== 'ё' && mestaGlasnyh(s).length > 1 ? ZNAK : ''}`; return mesta.includes(i) ? `<mark>${t}</mark>` : t; }).join('');
const proverit = (x, s) => (x.chered ? 'проверочного слова нет, пишем по правилу' : x.slovar ? 'проверочного слова нет, написание запоминают' : x.v.length ? `проверяем словом <span class="fon-udar">${x.v.map(znak).join(', ')}</span>${x.vid === 'g' && s[x.i] === 'е' && x.v.every((v) => v.s[v.u] === 'ё') ? ' (Ё подсказывает Е)' : x.vid === 'y' ? ' (там Е, значит, под ударением пишем Ё)' : ''}` : `пишем ${bukvy(s[x.i], x.vid, s[x.i - 1]).map((b) => (b ? B(b) : 'ничего')).join(' или ')}?`);
/** Остальные орфограммы слова, которые решает правило, а не проверочное слово. */
export function poPravilam(s) {
  const out = []; const dob = (b, t) => { if (!out.some((x) => x.b === b)) out.push({ b, t }); };
  for (const [m] of s.matchAll(/жи|ши/g)) dob(B(m), 'сочетание по правилу: пишем с буквой И');
  for (const [m] of s.matchAll(/ча|ща/g)) dob(B(m), 'сочетание по правилу: пишем с буквой А');
  for (const [m] of s.matchAll(/чу|щу/g)) dob(B(m), 'сочетание по правилу: пишем с буквой У');
  for (const [m] of s.matchAll(/ч[кн]|н[чщ]|щн|рщ/g)) dob(B(m), 'сочетание по правилу: пишем без мягкого знака');
  for (const [, m] of s.matchAll(/[^аеёиоуыэюяйьъ]ь([еёюяи])/g)) dob('Ь', `разделительный мягкий знак: стоит перед ${B(m)}, не после приставки`);
  for (const [, m] of s.matchAll(/ъ([еёюя])/g)) dob('Ъ', `разделительный твёрдый знак: стоит после приставки перед ${B(m)}`);
  for (const [m] of s.matchAll(/([бвгджзклмнпрстфц])\1/g)) dob(B(m), 'двойная согласная: её запоминают или находят, разобрав слово по составу');
  if (/тся$/.test(s)) dob('ТСЯ', 'глагол отвечает на вопрос «что делает?» или «что делают?», мягкий знак не нужен');
  if (/ться$/.test(s)) dob('ТЬСЯ', 'глагол отвечает на вопрос «что делать?», мягкий знак нужен');
  if (/[жшчщ]ь$/.test(s)) dob('Ь', 'мягкий знак после шипящей: пишем в словах женского рода (ночь) и в глаголах (пишешь)');
  if (/[чщшж]$/.test(s)) dob(B(s.at(-1)), 'шипящая на конце: в мужском роде (мяч) и во множественном числе (много туч) мягкий знак не пишем');
  return out;
}
const pravilaLi = (s) => poPravilam(s).map((x) => `<li><b>${x.b}</b> – ${x.t}.</li>`).join('');
export const kartaHtml = (q) => `<p class="fon-slovo"><b>${slovoHtml(q, q.b.map((x) => x.i))}</b></p>
${q.b.length ? '' : '<p>Проверять словом здесь нечего: гласная в корне под ударением, согласные слышны ясно.</p>'}${q.b.length || poPravilam(q.s).length ? `<ul class="pv-mesta">${q.b.map((x) => `<li><b>${B(q.s[x.i])}</b> – ${NAZVANIE[x.vid]}: ${proverit(x, q.s)}.</li>`).join('')}${pravilaLi(q.s)}</ul>` : ''}${q.h ? `\n<p>${q.h}</p>` : ''}`;
/** Карточка слова, которого нет в словарике: слабые места и как искать проверку. */
export function novoeHtml(s, u, znayu) {
  const m = slabye(s, u, znayu); const koren = m.filter((x) => x.gde === 'koren' && x.vid !== 'j'); const pravila = pravilaLi(s);
  const spisok = (gde) => [...new Set(m.filter((x) => x.gde === gde && x.vid === 'g').map((x) => B(s[x.i])))].join(', ');
  const [ok, pr] = [spisok('okonchanie'), spisok('pristavka')];
  return `<p class="fon-slovo"><b>${slovoHtml({ s, u }, koren.map((x) => x.i))}</b></p>
${koren.length ? `<ul class="pv-mesta">${koren.map((x) => `<li><b>${B(s[x.i])}</b> – ${NAZVANIE[x.vid]}: ${proverit({ ...x, v: [] }, s)}</li>`).join('')}${pravila}</ul>${[...new Set(koren.map((x) => x.vid))].map((v) => `<p>${SOVET[v]}</p>`).join('')}` : `<p>Безударных гласных и парных согласных, которые нужно проверять словом, в корне нет.</p>${pravila ? `<ul class="pv-mesta">${pravila}</ul>` : ''}`}${pr ? `<p>${pr} стоит в приставке. Приставки не проверяют, их запоминают.</p>` : ''}${ok ? `<p>${ok} в конце похоже на окончание. Его проверяют не словом, а склонением или спряжением.</p>` : ''}`;
}
/** Как слово слышится: «вада» и «вода» дают один ключ. */
const naSluh = (t) => t.toLowerCase().replace(/[оё]/g, (b) => (b === 'о' ? 'а' : 'и')).replace(/[еэя]/g, 'и').replace(/[бвгджз]/g, (b) => PARA[b]).replace(/ь/g, '').replace(/стн/g, 'сн').replace(/лнц/g, 'нц').replace(/ртц/g, 'рц');
export const pohozheNaSluh = (slova, t) => { const k = naSluh(t); return slova.filter((q) => naSluh(q.s) === k).slice(0, 5); };
// Листы А4 для страниц «Сценарий на 23 февраля» и «Конкурсы на 23 февраля»: по 14 наборов.
import { gotovyyPlan, GRUPPY, KONKURSY, PODPISI, STIHI, VIKTORINA, ZAGADKI, listyScenariya, SCENARII } from '../../site/js/engine/scfevr.js';
import { abzac, levo, liniya, listy, OTV, pole, razbit, T, tablica } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const X0 = 14; const SH = 182; const SER = '#444444'; const FON = ['#fffdf3', '#f7f9fc'];
/** Печать выходит чуть шире расчёта, поэтому ширину берём с запасом. */
const shir = (w) => w / 1.06;
const zag = (t, pod) => [T(t, 105, 18, t.length > 34 ? 6.4 : 7.4), ...(pod ? [T(pod, 105, 26, 4.6, { c: SER })] : [])];
const ab = (t, x, y, w, size, o = {}) => abzac(t, x, y, shir(w), size, { shag: size * 1.34, ...o });
const pero = (x1, y, x2) => liniya(x1, y, x2, y, 0.25, '#888888');

/** Карточки сеткой: [надпись сверху, текст]. Не поместилось – ошибка, а не обрезанный текст. */
const kartochki = (nazv, pod, spisok, { cols = 2, rows = 5, size = 5.2 } = {}) => () => {
  const out = zag(nazv, pod); const w = SH / cols; const h = 246 / rows;
  spisok.forEach(([verh, tekst], i) => {
    const ryad = Math.floor(i / cols); const x = X0 + (i % cols) * w; const y = 33 + ryad * h;
    out.push(pole(x, y, w, h, FON[((i % cols) + ryad) % 2], 0.35));
    if (verh) out.push(levo(verh, x + 5, y + 8, 4.4, { c: SER }));
    const st = razbit(tekst, shir(w - 10), size); const shag = size * 1.34; const verhT = y + (verh ? 10 : 4);
    if (st.length * shag > y + h - verhT - 3 || st.some((s) => razbit(s, shir(w - 10), size).length > 1)) throw new Error(`Не помещается: ${tekst}`);
    const y0 = verhT + (y + h - verhT - st.length * shag) / 2 + size * 0.8;
    st.forEach((s, k) => out.push(levo(s, x + 5, y0 + k * shag, size)));
  });
  return out;
};

// ---------- Роли, стихи, грамоты ----------
const ROLI = SCENARII.flatMap((sc) => sc.roli.map(([r, chto]) => [`«${sc.nazv}»`, `${r}: ${chto}`]));
const roli = [0, 12].map((ot, i) => kartochki(`Карточки ролей, лист ${i + 1}`, 'разрежь и раздай тем, кто помогает вести праздник', ROLI.slice(ot, ot + 12), { rows: 6, size: 5 }));
const NA_LISTE = 5;
const stihi = (nomer) => () => {
  const out = zag(`Стихи для открытки, лист ${nomer}`, 'прочитай вслух или перепиши от руки'); const h = 246 / NA_LISTE;
  STIHI.slice((nomer - 1) * NA_LISTE, nomer * NA_LISTE).forEach((q, i) => {
    const y = 33 + i * h;
    out.push(pole(X0, y, SH, h - 3, FON[i % 2], 0.35), levo(q.komu, X0 + 6, y + (h - 3) / 2 + 1.5, 5));
    q.tekst.split('\n').forEach((s, k) => out.push(levo(s, X0 + 66, y + (h - 3) / 2 - 9 + k * 7.4, 5.4)));
  });
  return out;
};
const zvezda = (x, y, r, c) => ({ d: `M${Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? r * 0.42 : r; const u = ((-90 + i * 36) * Math.PI) / 180; return `${(q * Math.cos(u)).toFixed(2)} ${(q * Math.sin(u)).toFixed(2)}`; }).join('L')}Z`, m: [x, y, 1], fill: c, stroke: '#222222', lw: 0.3 });
/** Цветок из шести лепестков-кругов. */
const krug = (x, y, r) => `M${(x - r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const cvetok = (x, y, r, c) => [...Array.from({ length: 6 }, (_, i) => { const u = (i * Math.PI) / 3; return { d: krug(r * 0.62 * Math.cos(u), r * 0.62 * Math.sin(u), +(r * 0.36).toFixed(2)), m: [x, y, 1], fill: c, stroke: '#222222', lw: 0.3 }; }), { d: krug(0, 0, +(r * 0.32).toFixed(2)), m: [x, y, 1], fill: '#ffd200', stroke: '#222222', lw: 0.3 }];
const gramota = (vid, komu, zaChto, dop) => () => {
  const out = [pole(14, 14, 182, 266, FON[0], 1.4), pole(19, 19, 172, 256, 'none', 0.5)];
  for (const [x, r, c] of [[34, 7, '#ffd200'], [58, 5, '#8fd3ff'], [82, 7, '#9fe0b0'], [105, 11, '#ffd200'], [128, 7, '#9fe0b0'], [152, 5, '#8fd3ff'], [176, 7, '#ffd200']]) out.push(zvezda(x, 42, r, c));
  out.push(T(vid, 105, 80, 17, { c: OTV }), T(komu, 105, 98, 8.4), pero(36, 130, 174), T('имя', 105, 137, 4.6, { c: SER }));
  razbit(zaChto, shir(142), 8.4, true).forEach((s, i) => out.push(T(s, 105, 160 + i * 12, 8.4)));
  razbit(dop, shir(150), 6, true).forEach((s, i) => out.push(T(s, 105, 212 + i * 8.4, 6, { c: SER })));
  out.push(levo('Дата', 32, 254, 5), pero(46, 255, 92), levo('Подпись', 104, 254, 5), pero(126, 255, 178));
  return out;
};
/** Бланк: вопросы со строчками и место для рисунка. */
const blank = (nazv, pod, voprosy) => () => {
  const out = zag(nazv, pod);
  voprosy.forEach((q, i) => { const y = 40 + i * 17; out.push(levo(q, X0, y, 5.2), pero(X0, y + 9.5, X0 + SH)); });
  const y = 40 + voprosy.length * 17 + 2;
  out.push(levo('Портрет или любимое место', X0, y, 5.2), pole(X0, y + 4, SH, 276 - y - 4, FON[0], 0.5));
  return out;
};

// ---------- Конкурсы: по пять на лист, правила целиком ----------
const pamyatkaKonkursov = (nazv, vybor, nomer) => () => {
  const bloki = (size) => vybor.map((g) => {
    const out = []; let y = 0; const dob = (t, o) => { const a = ab(t, X0 + 4, y, SH - 8, size, o); out.push(...a.chasti); y = a.niz; };
    dob(`${g.nazv}${/[?!]$/.test(g.nazv) ? '' : '.'} ${g.min} мин., играют ${g.ot}–${g.do}. Нужно: ${g.nuzhno}.`, { zhirno: true, c: OTV });
    dob(g.pravila.join(' ')); dob(`Итог: ${g.itog}`, { c: SER }); dob(`Взрослому: ${g.vzroslomu}`, { c: SER });
    return { out, h: y };
  });
  const [Y0, Y1] = [29, 279]; let size = 5.4; let b; const vsego = () => b.reduce((a, q) => a + q.h, 0);
  do { size -= 0.05; b = bloki(size); } while (vsego() + b.length * 5 > Y1 - Y0 && size > 4.42);
  const prosvet = (Y1 - Y0 - vsego()) / b.length;
  if (prosvet < 4) throw new Error(`${nazv}, лист ${nomer}: правила не помещаются (${prosvet.toFixed(1)})`);
  const out = zag(`${nazv}, лист ${nomer}`); let y = Y0;
  b.forEach((q, i) => { out.push(pole(X0, y, SH, q.h + prosvet - 2, FON[i % 2], 0.3), ...q.out.map((s) => ({ ...s, y: s.y + y + (prosvet - 2) / 2 + size * 0.95 }))); y += q.h + prosvet; });
  return out;
};

// ---------- Загадки и викторина: лист вопросов и лист ответов ----------
const zagadki = (ot) => listy(() => {
  const out = zag(`Загадки ${ot + 1}–${ot + 10}`, 'разрежь по рамкам и загадывай по очереди');
  ZAGADKI.slice(ot, ot + 10).forEach((q, i) => {
    const [x, y] = [X0 + (i % 2) * 91, 33 + Math.floor(i / 2) * 49];
    out.push(pole(x, y, 91, 49, FON[(i + Math.floor(i / 2)) % 2], 0.35), levo(`${ot + i + 1}`, x + 5, y + 8, 4.8, { zhirno: true, c: OTV }));
    q.stroki.forEach((t, k) => out.push(levo(t, x + 5, y + 16 + k * 7, 5)));
    out.push(levo('Ответ', x + 5, y + 45, 4.4, { c: SER }), pero(x + 19, y + 45.6, x + 85));
  });
  return out;
}, () => otvety(`Загадки ${ot + 1}–${ot + 10}: ответы`, ZAGADKI.slice(ot, ot + 10).map((q) => [q.stroki[0].replace(/[ –,:]+$/, ''), q.otvet]), ot));
const otvety = (nazv, pary, ot) => {
  const out = zag(nazv, 'лист для ведущего'); let y = 40;
  pary.forEach(([a, b, c], i) => {
    let r = ab(`${ot + i + 1}. ${a}`, X0, y, SH, 5); out.push(...r.chasti);
    r = ab(b, X0 + 7, r.niz + 0.8, SH - 7, 5.6, { zhirno: true, c: OTV }); out.push(...r.chasti);
    if (c) out.push(...ab(c, X0 + 7, r.niz - 0.4, SH - 7, 4.4, { c: SER }).chasti);
    y += 24.4; if (i < pary.length - 1) out.push(pero(X0, y - 6, X0 + SH));
  });
  return out;
};
const viktorina = (ot) => listy(() => {
  const out = zag(`Викторина, вопросы ${ot + 1}–${ot + 10}`, 'запиши ответы и сверь с ведущим');
  VIKTORINA.slice(ot, ot + 10).forEach((q, i) => { const y = 40 + i * 24.4; const r = ab(`${ot + i + 1}. ${q.vopros}`, X0, y, SH, 5.4); out.push(...r.chasti, pero(X0 + 7, y + 17, X0 + SH)); });
  return out;
}, () => otvety(`Викторина ${ot + 1}–${ot + 10}: ответы`, VIKTORINA.slice(ot, ot + 10).map((q) => [q.vopros, `${q.otvet}.`, `Источник: ${q.istochnik}.`]), ot));
const ochki = (nazv, pod, shapka, shirina, posledniy) => () => [...zag(nazv, pod), ...tablica(X0, 33, shirina, 17.4, [shapka, ...Array.from({ length: 13 }, (_, i) => shapka.map((_s, k) => (i === 12 && !k ? posledniy : '')))], { size: 5, shapka: 14, shs: 4.8 }).chasti];

const list = (id, n, t, alt, f) => ({ id, n, t, alt, listy: f });
// ---------- Жетоны ----------
const ZHETONY = ['За зоркий глаз', 'За тихую помощь', 'За шутку вовремя', 'За терпение', 'За умную подсказку', 'За честную игру', 'За смелый вопрос', 'За поддержку команды', 'За громкое «ура»', 'За ловкие руки', 'За отличную память', 'За идею'];
const zhetony = () => {
  const out = zag('Жетоны за дела', 'вырежи по кругу и вручай сразу, как заметишь');
  ZHETONY.forEach((q, i) => {
    const [x, y] = [X0 + 30.3 + (i % 3) * 60.6, 63.5 + Math.floor(i / 3) * 61];
    out.push({ d: krug(0, 0, 28), m: [x, y, 1], fill: FON[i % 2], stroke: '#222222', lw: 0.5 }, zvezda(x, y - 12, 8.5, ['#ffd200', '#8fd3ff', '#9fe0b0'][i % 3]));
    const st = razbit(q, 42, 5.4, true); st.forEach((s, k) => out.push(T(s, x, y + 6 + k * 7.4, 5.4)));
  });
  return out;
};

// ---------- Карточки к конкурсам ----------
const ALFAVIT = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
const SHIFR = ['МАЯК', 'ДРУГ', 'СПОРТ', 'ПАРУС', 'ЯКОРЬ', 'КОМПАС', 'ЛЕДОКОЛ', 'СПАСИБО'];
export const zashifrovat = (s) => [...s].map((b) => ALFAVIT[(ALFAVIT.indexOf(b) + 1) % ALFAVIT.length]).join('');
const shifr = (otv) => () => {
  const out = zag(otv ? 'Шифр соседней буквы: ответы' : 'Шифр соседней буквы', otv ? 'лист для ведущего' : 'вместо каждой буквы стоит следующая по алфавиту, вместо Я – А');
  [ALFAVIT.slice(0, 17), ALFAVIT.slice(17)].forEach((r, k) => [...r].forEach((b, i) => out.push(pole(X0 + 6 + i * 10, 34 + k * 12, 10, 12, FON[k], 0.3), T(b, X0 + 11 + i * 10, 42.4 + k * 12, 6))));
  SHIFR.forEach((s, i) => {
    const y = 78 + i * 22; out.push(levo(`${i + 1}. ${zashifrovat(s)}`, X0, y, 7.4, { zhirno: true }));
    if (otv) out.push(levo(s, X0 + 92, y, 7.4, { zhirno: true, c: OTV })); else out.push(pero(X0 + 92, y + 1, X0 + SH));
  });
  out.push(levo(otv ? 'Своё слово проверьте по алфавиту вместе с автором.' : 'Зашифруй своё слово:', X0, 258, 5.4)); if (!otv) out.push(pero(X0 + 62, 259, X0 + SH));
  return out;
};
const POLETY = [['вверх', 'вверх', 'вправо', 'вниз', 'влево', 'влево'], ['вправо', 'вниз', 'вниз', 'влево', 'влево', 'вверх'], ['влево', 'вверх', 'вправо', 'вправо', 'вправо', 'вниз', 'вниз'], ['вниз', 'влево', 'влево', 'вверх', 'вверх', 'вправо', 'вверх', 'вправо']];
const HOD = { вверх: [0, -1], вниз: [0, 1], влево: [-1, 0], вправо: [1, 0] };
export const posadka = (put) => put.reduce(([x, y], h) => { const q = [x + HOD[h][0], y + HOD[h][1]]; if (q.some((n) => n < 0 || n > 4)) throw new Error('Самолёт вылетел за край'); return q; }, [2, 2]);
const polety = (otv) => () => {
  const out = zag(otv ? 'Самолёт по клеткам: ответы' : 'Самолёт по клеткам', otv ? 'звёздочка стоит там, где сел самолёт' : 'читай путь, веди самолёт глазами и поставь точку на посадке');
  POLETY.forEach((put, i) => {
    const [x, y] = [X0 + 8 + (i % 2) * 95, 47 + Math.floor(i / 2) * 124];
    out.push(levo(`Полёт ${i + 1}`, x, y - 5, 5.6, { zhirno: true, c: OTV }));
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) out.push(pole(x + c * 14, y + r * 14, 14, 14, FON[(r + c) % 2], 0.35));
    out.push({ d: 'M0 -5L1.4 -1L5.5 1.4L5.5 2.8L1.3 1.9L1 4.2L2.4 5.4L2.4 6.2L0 5.6L-2.4 6.2L-2.4 5.4L-1 4.2L-1.3 1.9L-5.5 2.8L-5.5 1.4L-1.4 -1Z', m: [x + 35, y + 34.6, 1], fill: '#8fd3ff', stroke: '#222222', lw: 0.3 });
    out.push(...ab(`${put.join(', ')}.`, x, y + 79, 78, 5.2).chasti);
    if (otv) { const [a, b] = posadka(put); out.push(zvezda(x + a * 14 + 7, y + b * 14 + 7.4, 5, '#ffd200'), levo(`${b + 1}-я строка сверху, ${a + 1}-й столбец слева`, x, y + 104, 4.6, { zhirno: true, c: OTV })); }
  });
  return out;
};
const VESHCHI = ['Вода', 'Карта', 'Фен', 'Свисток', 'Дождевик', 'Подушка', 'Бутерброды', 'Настольная лампа', 'Аптечка', 'Коньки', 'Фонарик', 'Верёвка', 'Аквариум', 'Запасные носки', 'Барабан'];
const plan = () => {
  const out = zag('План праздника на одном листе', 'впишите конкурсы, время и того, кто отвечает');
  out.push(...tablica(X0, 33, [20, 66, 44, 52], 15.6, [['Время', 'Что делаем', 'Кто ведёт', 'Что нужно'], ...Array.from({ length: 10 }, () => ['', '', '', ''])], { size: 5, shapka: 12, shs: 4.8 }).chasti);
  for (const [t, y] of [['Два запасных конкурса', 212], ['Кому вручить жетон и за что', 236], ['Кто сегодня без гостя и с кем он в паре', 260]]) out.push(levo(t, X0, y, 5.2), pero(X0, y + 11, X0 + SH));
  return out;
};

const KOROTKO = { 'sad-4-5': 'Кораблик, 4–5 лет', 'sad-6-7': 'Маяк, 6–7 лет', 'klass-1-2': 'Кот на дереве, 1–2 класс', 'klass-3-4': 'Гора, 3–4 класс', 'klass-5-7': 'Конверты, 5–7 класс', peremena: 'На одну перемену', semya: 'Дома, всей семьёй' };
const PODPISI_GRUPP = { sad: 'Для детей 4–7 лет', party: 'Сидя, без беготни', zal: 'В движении', um: 'На смекалку и память' };
const SC_OSOBYE = [
  list('zhetony', 'Жетоны за дела: 12 штук', 'Жетоны для всех', 'двенадцать круглых жетонов для вырезания', listy(zhetony)),
  list('gramoty', 'Грамоты к 23 февраля', 'Две грамоты', 'грамота за надёжность и грамота команде', listy(
    gramota('ГРАМОТА', 'Самому надёжному человеку', 'за то, что всегда приходит на помощь', 'Действует круглый год, без выходных'),
    gramota('ГРАМОТА', 'Дружной команде', 'за то, что выручали друг друга, а не только считали очки', 'Хранить на видном месте'))),
  list('blank', 'Бланк «Папа, дедушка или старший друг»', 'Рассказ о близком', 'вопросы и рамка для портрета', listy(blank('Папа, дедушка или старший друг', 'выбери, о ком расскажешь, и заполни вместе со взрослым или сам', ['Я расскажу про', 'Он умеет лучше всех', 'В моём возрасте он мечтал', 'Он всегда смеётся, когда', 'Однажды он меня выручил:', 'Мы вместе любим', 'Я хочу сказать ему', 'А ещё я научу его']))),
];
const KONK_OSOBYE = [
  list('plan', 'План праздника на одном листе', 'План на одном листе', 'таблица: время, дело, ведущий, вещи', listy(plan)),
  list('diplomy', 'Дипломы за конкурсы', 'Два диплома', 'диплом за смекалку и диплом за идею', listy(
    gramota('ДИПЛОМ', 'Мастеру разгадок', 'за шифры, которые больше не шифры', 'Просим не разгадывать сюрпризы раньше времени'),
    gramota('ДИПЛОМ', 'Капитану хорошего настроения', 'за команду, в которой смеялись все', 'Курс прежний: вперёд и с шутками'))),
  list('shifr', 'Шифр соседней буквы: 8 слов', 'Шифр с ответами', 'восемь слов, алфавит и ответы', listy(shifr(false), shifr(true))),
  list('polety', 'Самолёт по клеткам: 4 полёта', 'Полёты с ответами', 'четыре маршрута по клеткам и ответы', listy(polety(false), polety(true))),
  list('ryukzak', 'Рюкзак на пять вещей: 15 карточек', 'Карточки для рюкзака', 'пятнадцать вещей для разрезания', listy(kartochki('Рюкзак на пять вещей', 'разрежь; команда берёт только пять карточек', VESHCHI.map((q) => ['', q]), { cols: 3, size: 6.6 }))),
];

const SC = [
  ...SCENARII.map((sc) => list(sc.id, `Сценарий «${sc.nazv}», ${sc.vozrast.toLowerCase()}`, KOROTKO[sc.id], `слова ведущего, роли и список вещей, ${sc.vozrast.toLowerCase()}`, () => listy(...listyScenariya(gotovyyPlan(sc)).map((l) => () => l))())),
  list('roli', 'Карточки ролей к сценариям', 'Кто что делает', 'роли всех семи сценариев для разрезания', listy(...roli)),
  ...SC_OSOBYE,
  list('stihi', `Стихи для открытки: ${STIHI.length} штук`, 'Стихи: 4 листа', 'короткие стихи с пометкой, кому они', listy(stihi(1), stihi(2), stihi(3), stihi(4))),
  list('podpisi', 'Подписи к открытке: 12 карточек', 'Что написать в открытке', 'двенадцать коротких подписей', listy(kartochki('Подписи к открытке', 'разрежь и приклей или перепиши', PODPISI.map((q) => ['', q]), { rows: 6, size: 5.6 }))),
  list('ochki-komandy', 'Таблица очков для команд', 'Очки команд', 'конкурсы и четыре команды', listy(ochki('Очки команд', 'впишите названия команд и заданий', ['Задание', '1', '2', '3', '4'], [66, 29, 29, 29, 29], 'Итого'))),
];
const KONK = [
  ...GRUPPY.map(([k, n]) => { const a = KONKURSY.filter((g) => g.gruppa === k); return list(`konkursy-${k}`, `${n}: 10 штук`, PODPISI_GRUPP[k], `${n.toLowerCase()}, правила целиком`, listy(pamyatkaKonkursov(n, a.slice(0, 5), 1), pamyatkaKonkursov(n, a.slice(5), 2))); }),
  list('zagadki-1', 'Загадки к празднику, 1–10', 'Загадки 1–10 с ответами', 'десять карточек и лист ответов', zagadki(0)),
  list('zagadki-2', 'Загадки к празднику, 11–20', 'Загадки 11–20 с ответами', 'ещё десять карточек и лист ответов', zagadki(10)),
  list('viktorina-1', 'Викторина к празднику, 1–10', 'Викторина 1–10 с ответами', 'десять вопросов и лист ответов', viktorina(0)),
  list('viktorina-2', 'Викторина к празднику, 11–20', 'Викторина 11–20 с ответами', 'ещё десять вопросов и лист ответов', viktorina(10)),
  list('ochki-lichnye', 'Личный счёт игроков', 'Личный счёт', 'имена и пять заданий', listy(ochki('Личный счёт', 'в конце сложите очки и найдите, за что похвалить каждого', ['Имя', '1', '2', '3', '4', '5', 'Всего'], [58, 20, 20, 20, 20, 20, 24], 'Ведущий'))),
  ...KONK_OSOBYE,
];

const znakSc = `<path d="M26 56h68l-12 20h-44Z" fill="#8fd3ff" stroke="#222" stroke-width="2"/><path d="M58 16v40" stroke="#222" stroke-width="2.4"/><path d="M61 18l24 34h-24Z" fill="#fff" stroke="#222" stroke-width="2"/><path d="M55 26v26h-18Z" fill="#ffe27a" stroke="#222" stroke-width="2"/>`;
const znakKonk = `<path d="M0.0 -27.0L6.7 -9.2L25.7 -8.3L10.8 3.5L15.9 21.8L0.0 11.3L-15.9 21.8L-10.8 3.5L-25.7 -8.3L-6.7 -9.2Z" transform="translate(60 46)" fill="#ffd200" stroke="#222" stroke-width="1.6"/><path d="M0.0 -9.0L2.2 -3.1L8.6 -2.8L3.6 1.2L5.3 7.3L0.0 3.8L-5.3 7.3L-3.6 1.2L-8.6 -2.8L-2.2 -3.1Z" transform="translate(30 26)" fill="#8fd3ff" stroke="#222" stroke-width="1.6"/><path d="M0.0 -9.0L2.2 -3.1L8.6 -2.8L3.6 1.2L5.3 7.3L0.0 3.8L-5.3 7.3L-3.6 1.2L-8.6 -2.8L-2.2 -3.1Z" transform="translate(91 27)" fill="#9fe0b0" stroke="#222" stroke-width="1.6"/>`;

export const NABORY = {
  scfevr: nabor('scenariy-23-fevralya', SC, [9, 2, 8, '#1f5fa8'], ['23 февраля', 'сценарии по минутам', znakSc]),
  scfevrKonk: nabor('konkursy-na-23-fevralya', KONK, [11, 4, 2, '#1d7a37'], ['Конкурсы', 'к 23 февраля', znakKonk]),
};

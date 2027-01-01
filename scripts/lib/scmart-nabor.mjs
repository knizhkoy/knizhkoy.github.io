// Листы А4 для страниц «Сценарий на 8 Марта» и «Конкурсы на 8 Марта»: по 14 наборов.
import { gotovyyPlan, GRUPPY, KONKURSY, KUPONY, PODPISI, STIHI, VIKTORINA, ZAGADKI, listyScenariya, SCENARII } from '../../site/js/engine/scmart.js';
import { abzac, levo, liniya, listy, OTV, pole, razbit, T, tablica } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const X0 = 14; const SH = 182; const SER = '#444444'; const FON = ['#fffdf3', '#fdf6fa'];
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
const NA_LISTE = 6;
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
  for (const [x, r, c] of [[34, 7, '#ff9db5'], [58, 5, '#c9b6ff'], [82, 7, '#ffb46b'], [105, 11, '#ff9db5'], [128, 7, '#ffb46b'], [152, 5, '#c9b6ff'], [176, 7, '#ff9db5']]) out.push(...cvetok(x, 42, r, c));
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
// ---------- Купоны ----------
const kupony = (nomer) => () => {
  const out = zag(`Купоны добрых дел, лист ${nomer}`, 'вырежи, подпиши и не забудь выполнить');
  KUPONY.slice((nomer - 1) * 6, nomer * 6).forEach(([n, t], i) => {
    const [x, y] = [X0 + (i % 2) * 91, 33 + Math.floor(i / 2) * 82];
    out.push(pole(x, y, 91, 82, FON[(i + Math.floor(i / 2)) % 2], 0.35), pole(x + 3.5, y + 3.5, 84, 75, 'none', 0.5), ...cvetok(x + 77, y + 14, 7, ['#ff9db5', '#c9b6ff', '#ffb46b'][i % 3]));
    razbit(n, 60, 6, true).forEach((s, k) => out.push(levo(s, x + 8, y + 14 + k * 7.6, 6, { zhirno: true, c: OTV })));
    out.push(...ab(t, x + 8, y + 32, 76, 5).chasti);
    ['Кому', 'От кого'].forEach((p, k) => out.push(levo(p, x + 8, y + 60 + k * 12, 4.6), pero(x + 28, y + 61 + k * 12, x + 82)));
  });
  return out;
};

// ---------- Карточки к играм ----------
export const FRAZY = [['Дома клён растёт у окна.', 'мак'], ['Хитро затаился кот.', 'роза'], ['Пуста страница в альбоме.', 'астра'], ['Мы лили янтарный сок.', 'лилия'], ['Спи, он придёт утром.', 'пион'], ['Дети шли мимо забора.', 'мимоза'], ['Мы играли в лото с дедушкой.', 'лотос'], ['Гири стоят у двери.', 'ирис']];
const spryatano = (otv) => () => {
  const out = zag(otv ? 'Спрятанный цветок: ответы' : 'Спрятанный цветок', otv ? 'лист для ведущего' : 'буквы цветка стоят подряд, но в соседних словах');
  FRAZY.forEach(([f, o], i) => { const y = 42 + i * 29; out.push(levo(`${i + 1}. ${f}`, X0, y, 7), ...(otv ? [levo(o, X0 + 9, y + 12, 7, { zhirno: true, c: OTV })] : [pero(X0 + 9, y + 12, X0 + SH)])); });
  if (!otv) out.push(levo('Спрячь свой цветок:', X0, 275, 5.4), pero(X0 + 58, 276, X0 + SH));
  return out;
};
const TANCY = ['Снеговик тает', 'Капель торопится', 'Почка лопается', 'Кот греется на солнце', 'Лёд трещит', 'Скворец ищет дом', 'Ботинок застрял в луже', 'Ветер несёт шарф', 'Шмель проснулся', 'Кораблик попал в водоворот', 'Подснежник пробивает снег', 'Лыжник ищет снег', 'Зонт вывернулся', 'Воробьи делят крошку', 'Сосулька боится упасть'];
const SLOVAR = [['взрослые', 'Авоська'], ['взрослые', 'Промокашка'], ['взрослые', 'Дискета'], ['взрослые', 'Таксофон'], ['взрослые', 'Диафильм'], ['взрослые', 'Кассета'], ['взрослые', 'Телеграмма'], ['взрослые', 'Чернильница'], ['дети', 'Стрим'], ['дети', 'Скин'], ['дети', 'Донат'], ['дети', 'Подкаст'], ['дети', 'Хештег'], ['дети', 'Эмодзи'], ['дети', 'Геймпад']];
const plan = () => {
  const out = zag('Программа праздника', 'впишите, что за чем идёт и кто помогает');
  out.push(...tablica(X0, 33, [20, 66, 44, 52], 15.6, [['Время', 'Что будет', 'Кто помогает', 'Что взять'], ...Array.from({ length: 10 }, () => ['', '', '', ''])], { size: 5, shapka: 12, shs: 4.8 }).chasti);
  for (const [t, y] of [['Две запасные игры', 212], ['Какую песню включаем', 236], ['С кем в паре тот, к кому не пришли гости', 260]]) out.push(levo(t, X0, y, 5.2), pero(X0, y + 11, X0 + SH));
  return out;
};

const KOROTKO = { 'sad-3-4': 'Солнышко, 3–4 года', 'sad-5-7': 'Чемодан, 5–7 лет', 'klass-1-2': 'Лавка, 1–2 класс', 'klass-3-4': 'Радио, 3–4 класс', 'klass-5-7': 'Музей, 5–7 класс', peremena: 'На одну перемену', doma: 'Поздравляем маму дома' };
const PODPISI_GRUPP = { sad: 'Для детей 3–7 лет', party: 'Сидя и рядом с партой', zal: 'В движении', vmeste: 'Ребёнок и взрослый' };
const SC_OSOBYE = [
  list('kupony', 'Купоны добрых дел: 12 штук', 'Купоны маме и бабушке', 'двенадцать купонов с местом для подписи', listy(kupony(1), kupony(2))),
  list('gramoty', 'Грамоты к 8 Марта', 'Две грамоты', 'грамота за доброту и грамота за терпение', listy(
    gramota('ГРАМОТА', 'Человеку, с которым тепло', 'за умение слушать, смеяться и находить потерянное', 'Срок действия: всегда'),
    gramota('ГРАМОТА', 'Чемпионке по терпению', 'за тысячу ответов на тысячу «почему»', 'Просим подготовиться к следующей тысяче'))),
  list('blank', 'Бланк «Мама, бабушка или тётя»', 'Рассказ о близкой', 'вопросы и рамка для портрета', listy(blank('Мама, бабушка или тётя', 'выбери, о ком расскажешь: можно о любой, кто о тебе заботится', ['Я расскажу про', 'Она умеет лучше всех', 'В детстве она любила играть', 'Она смеётся, когда', 'Её любимый звук или запах', 'Однажды мы вместе', 'Я говорю ей спасибо за', 'Я хочу показать ей']))),
];
const KONK_OSOBYE = [
  list('plan', 'Программа праздника на одном листе', 'Программа на одном листе', 'таблица: время, игра, помощник, вещи', listy(plan)),
  list('diplomy', 'Дипломы за игры', 'Два диплома', 'диплом за выдумку и диплом паре', listy(
    gramota('ДИПЛОМ', 'Автору лучшей выдумки', 'за историю, в которую почти все поверили', 'Правду просим рассказать после праздника'),
    gramota('ДИПЛОМ', 'Неразлучной паре', 'за четыре ноги, два характера и одну победу', 'Вручается сразу двоим'))),
  list('spryatannyy-cvetok', 'Спрятанный цветок: 8 фраз', 'Фразы с ответами', 'восемь фраз и ответы', listy(spryatano(false), spryatano(true))),
  list('stancuy', 'Станцуй снеговика: 15 карточек', 'Что станцевать', 'пятнадцать карточек для показа', listy(kartochki('Станцуй снеговика', 'разрежь, вытяни карточку и танцуй молча', TANCY.map((q) => ['', q]), { cols: 3, size: 6.4 }))),
  list('slovar', 'Словарь двух поколений: 15 слов', 'Слова детям и взрослым', 'пятнадцать слов для объяснения', listy(kartochki('Словарь двух поколений', 'разрежь; сверху написано, кто знает слово', SLOVAR.map(([k, s]) => [k === 'дети' ? 'знают дети' : 'знают взрослые', s]), { cols: 3, size: 7 }))),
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

const znakSc = `<path d="M60 44v36M60 66q-14 0 -18 -12q14 0 18 12M60 72q14 0 18 -12q-14 0 -18 12" fill="#9fe0b0" stroke="#222" stroke-width="2"/><g transform="translate(60 32)" stroke="#222" stroke-width="1.6"><circle cx="13.6" cy="0.0" r="7.9" fill="#ff9db5"/><circle cx="6.8" cy="11.8" r="7.9" fill="#ff9db5"/><circle cx="-6.8" cy="11.8" r="7.9" fill="#ff9db5"/><circle cx="-13.6" cy="0.0" r="7.9" fill="#ff9db5"/><circle cx="-6.8" cy="-11.8" r="7.9" fill="#ff9db5"/><circle cx="6.8" cy="-11.8" r="7.9" fill="#ff9db5"/><circle cx="0" cy="0" r="7.0" fill="#ffd200"/></g>`;
const znakKonk = `<g transform="translate(60 46)" stroke="#222" stroke-width="1.6"><circle cx="15.5" cy="0.0" r="9.0" fill="#ffb46b"/><circle cx="7.8" cy="13.4" r="9.0" fill="#ffb46b"/><circle cx="-7.7" cy="13.4" r="9.0" fill="#ffb46b"/><circle cx="-15.5" cy="0.0" r="9.0" fill="#ffb46b"/><circle cx="-7.8" cy="-13.4" r="9.0" fill="#ffb46b"/><circle cx="7.8" cy="-13.4" r="9.0" fill="#ffb46b"/><circle cx="0" cy="0" r="8.0" fill="#ffd200"/></g><g transform="translate(28 30)" stroke="#222" stroke-width="1.6"><circle cx="6.8" cy="0.0" r="4.0" fill="#c9b6ff"/><circle cx="3.4" cy="5.9" r="4.0" fill="#c9b6ff"/><circle cx="-3.4" cy="5.9" r="4.0" fill="#c9b6ff"/><circle cx="-6.8" cy="0.0" r="4.0" fill="#c9b6ff"/><circle cx="-3.4" cy="-5.9" r="4.0" fill="#c9b6ff"/><circle cx="3.4" cy="-5.9" r="4.0" fill="#c9b6ff"/><circle cx="0" cy="0" r="3.5" fill="#ffd200"/></g><g transform="translate(93 30)" stroke="#222" stroke-width="1.6"><circle cx="6.8" cy="0.0" r="4.0" fill="#ff9db5"/><circle cx="3.4" cy="5.9" r="4.0" fill="#ff9db5"/><circle cx="-3.4" cy="5.9" r="4.0" fill="#ff9db5"/><circle cx="-6.8" cy="0.0" r="4.0" fill="#ff9db5"/><circle cx="-3.4" cy="-5.9" r="4.0" fill="#ff9db5"/><circle cx="3.4" cy="-5.9" r="4.0" fill="#ff9db5"/><circle cx="0" cy="0" r="3.5" fill="#ffd200"/></g>`;

export const NABORY = {
  scmart: nabor('scenariy-8-marta', SC, [9, 1, 8, '#b30062'], ['8 Марта', 'сценарии по минутам', znakSc]),
  scmartKonk: nabor('konkursy-na-8-marta', KONK, [11, 4, 3, '#7a3fa0'], ['Весенние игры', 'конкурсы к 8 Марта', znakKonk]),
};

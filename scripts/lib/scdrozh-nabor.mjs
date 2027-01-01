// Листы А4: 16 наборов для «Сценария дня рождения» и 16 для «Игр на день рождения».
import { FANTY, gotovyyPlan, GRUPPY_IGR, IGRY, KARTY_POISKA, listyScenariya, PREDSKAZANIYA, SCENARII, SLOVA_POKAZAT, STIHI, VOPROSY_OB_IMENINNIKE, ZAGADKI } from '../../site/js/engine/scdrozh.js';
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

// ---------- Стихи ----------
const stihi = (ot, nomer) => () => {
  const out = zag(`Стихи-поздравления, лист ${nomer}`, 'прочитай имениннику или перепиши в открытку');
  STIHI.slice(ot, ot + 6).forEach((q, i) => {
    const y = 33 + i * 41;
    out.push(pole(X0, y, SH, 38, FON[i % 2], 0.35), levo(q.vozrast, X0 + 6, y + 9, 4.4, { c: SER }));
    q.tekst.split('\n').forEach((s, k) => out.push(levo(s, X0 + 56, y + 9.5 + k * 7.4, 5.4)));
  });
  return out;
};

// ---------- Поиск сюрприза ----------
const poisk = (k) => (vzroslomu) => {
  if (!vzroslomu) {
    const out = zag(k.nazv, 'разрежьте по рамкам; записку 1 отдайте имениннику');
    k.zapiski.forEach((q, i) => {
      const y = 33 + i * 49; let ny = y + 20;
      out.push(pole(X0, y, SH, 49, FON[i % 2], 0.35), levo(`Записка ${i + 1}`, X0 + 7, y + 9, 4.8, { zhirno: true, c: OTV }));
      for (const s of q.zagadka.split('\n')) { const a = ab(s, X0 + 7, ny, SH - 14, 6.2); out.push(...a.chasti); ny = a.niz + 0.6; }
      out.push(levo(i < 4 ? 'Там тебя ждёт следующая записка.' : 'Там тебя ждёт сюрприз!', X0 + 7, y + 43, 4.6, { c: SER }));
    });
    return out;
  }
  const out = zag(`${k.nazv}: взрослому`, 'что куда спрятать; этот лист детям не показывайте');
  out.push(...ab('Записку 1 отдайте имениннику в руки. Остальные спрячьте по этому списку, лучше до прихода гостей.', X0, 40, SH, 5).chasti);
  let y = 60;
  k.zapiski.forEach((q, i) => {
    out.push(pole(X0, y - 5.5, 6, 6, '#ffffff', 0.35));
    let r = ab(i < 4 ? `Записку ${i + 2} спрячьте ${q.mesto}.` : `Сюрприз спрячьте ${q.mesto}.`, X0 + 11, y, SH - 11, 5.2, { zhirno: true }); out.push(...r.chasti);
    r = ab(`Об этом говорит записка ${i + 1}: ${q.zagadka.replace('\n', q.shifr ? ' ' : ' / ')}${q.shifr ? ` Ответ: ${q.shifr[2]}.` : ''}`, X0 + 11, r.niz + 0.5, SH - 11, 4.6, { c: SER }); out.push(...r.chasti);
    y += 29; if (i < 4) out.push(pero(X0, y - 11, X0 + SH));
  });
  out.push(pole(X0, 206, SH, 72, FON[0], 0.35), levo('Проверьте перед началом', X0 + 6, 217, 5.2, { zhirno: true, c: OTV }));
  y = 227;
  for (const s of ['Все места не выше плеч ребёнка: никаких верхних полок, плиты и розеток.', 'Нет такого места? Возьмите другое и загадайте его своими словами.', 'Не получается отгадать – подсказывайте «холодно» и «горячо».', 'Гостей много? Записки читают по очереди, а ищут все вместе.']) { const a = ab(`– ${s}`, X0 + 6, y, SH - 12, 4.8); out.push(...a.chasti); y = a.niz + 4.5; }
  return out;
};

// ---------- Приглашения, список дел, грамоты ----------
const priglasheniya = () => {
  const out = zag('Приглашения на день рождения', 'разрежь по рамкам, впиши имя, день и время');
  ['Торт уже согласен, дело за тобой.', 'Обещаем игры, чай и ни одной контрольной.', 'Наряд любой, хорошее настроение обязательно.', 'Захвати смех, остальное найдётся.'].forEach((s, i) => {
    const [x, y] = [X0 + (i % 2) * 91, 33 + Math.floor(i / 2) * 123];
    out.push(pole(x, y, 91, 123, FON[(i + Math.floor(i / 2)) % 2], 0.35), pole(x + 4, y + 4, 83, 115, 'none', 0.6), T('Приглашение', x + 45.5, y + 19, 8.6, { c: OTV }));
    ['Кому', 'День', 'Время', 'Адрес'].forEach((p, k) => out.push(levo(p, x + 10, y + 35 + k * 13, 4.8), pero(x + 26, y + 36 + k * 13, x + 81)));
    out.push(...ab(s, x + 10, y + 88, 71, 5.2).chasti, levo('Жду!', x + 10, y + 110, 4.8), pero(x + 26, y + 111, x + 81));
  });
  return out;
};
const podgotovka = () => {
  const out = zag('Подготовка ко дню рождения', 'ставьте галочки, и ничего не потеряется');
  const DELA = [['Выбрать сценарий и две запасные игры', 'за 3 дня'], ['Позвать гостей, спросить про аллергию', 'за 3 дня'], ['Проверить, что из списка есть дома', 'за 2 дня'], ['Напечатать и разрезать карточки', 'за день'], ['Купить продукты и заказать торт', 'за день'], ['Убрать с пола провода и хрупкое', 'утром'], ['Спрятать записки и сюрприз', 'за час'], ['Поставить воду и стаканы на видное место', 'за час'], ['Договориться, кто во сколько уходит', 'при встрече']];
  const t = tablica(X0, 33, [118, 38, 26], 12.6, [['Дело', 'Когда', 'Готово'], ...DELA.map((q) => [...q, ''])], { size: 5, shapka: 11, shs: 4.8, levyy: [0, 1] });
  out.push(...t.chasti, ...DELA.map((_, i) => pole(X0 + 165.7, 44 + i * 12.6 + 3, 6.6, 6.6, '#ffffff', 0.35)));
  for (const [z, x] of [['Кто придёт', X0], ['Что купить', X0 + 94]]) { out.push(levo(z, x, 170, 5.4, { zhirno: true, c: OTV })); for (let y = 182; y <= 277; y += 10.4) out.push(pero(x, y, x + 88)); }
  return out;
};
const zvezda = (x, y, r, c) => ({ d: `M${Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? r * 0.42 : r; const u = ((-90 + i * 36) * Math.PI) / 180; return `${(q * Math.cos(u)).toFixed(2)} ${(q * Math.sin(u)).toFixed(2)}`; }).join('L')}Z`, m: [x, y, 1], fill: c, stroke: '#222222', lw: 0.3 });
const gramota = (vid, komu, zaChto, dop) => () => {
  const out = [pole(14, 14, 182, 266, '#fffdf3', 1.4), pole(19, 19, 172, 256, 'none', 0.5)];
  for (const [x, r, c] of [[34, 7, '#ffd200'], [58, 5, '#8fd3ff'], [82, 7, '#ff9db5'], [105, 11, '#ffd200'], [128, 7, '#9fe0b0'], [152, 5, '#ffb46b'], [176, 7, '#ffd200']]) out.push(zvezda(x, 42, r, c));
  out.push(T(vid, 105, 80, 17, { c: OTV }), T(komu, 105, 98, 8.4), pero(36, 130, 174), T('имя', 105, 137, 4.6, { c: SER }));
  razbit(zaChto, shir(142), 8.4, true).forEach((s, i) => out.push(T(s, 105, 160 + i * 12, 8.4)));
  if (dop === 'zvanie') out.push(levo('Звание', 36, 212, 6), pero(60, 213, 174)); else razbit(dop, shir(150), 6, true).forEach((s, i) => out.push(T(s, 105, 212 + i * 8.4, 6, { c: SER })));
  out.push(levo('Дата', 32, 254, 5), pero(46, 255, 92), levo('Подпись', 104, 254, 5), pero(126, 255, 178));
  return out;
};

// ---------- Игры: по пять на лист, правила целиком ----------
const pamyatkaIgr = (nazv, vybor, nomer) => () => {
  const bloki = (size) => vybor.map((g) => {
    const out = []; let y = 0; const dob = (t, o) => { const a = ab(t, X0 + 4, y, SH - 8, size, o); out.push(...a.chasti); y = a.niz; };
    dob(`${g.nazv}${g.nazv.endsWith('?') ? '' : '.'} ${g.minut} мин., играют ${g.minLyudey}–${g.maxLyudey}. Нужно: ${g.nuzhno}.`, { zhirno: true, c: OTV });
    dob(g.pravila.join(' ')); dob(`Чтобы никто не обиделся: ${g.neObidet}`, { c: SER }); dob(`Взрослому: ${g.vzroslomu}`, { c: SER });
    return { out, h: y };
  });
  const [Y0, Y1] = [29, 279]; let size = 5.2; let b; const vsego = () => b.reduce((a, q) => a + q.h, 0);
  do { size -= 0.05; b = bloki(size); } while (vsego() + b.length * 5 > Y1 - Y0 && size > 4.42);
  const prosvet = (Y1 - Y0 - vsego()) / b.length;
  if (prosvet < 4) throw new Error(`${nazv}, лист ${nomer}: правила не помещаются (${prosvet.toFixed(1)})`);
  const out = zag(`${nazv}, лист ${nomer}`); let y = Y0;
  b.forEach((q, i) => { out.push(pole(X0, y, SH, q.h + prosvet - 2, FON[i % 2], 0.3), ...q.out.map((s) => ({ ...s, y: s.y + y + (prosvet - 2) / 2 + size * 0.95 }))); y += q.h + prosvet; });
  return out;
};

// ---------- Загадки: два листа карточек и лист ответов ----------
const zagadki = (ot, nomer) => {
  const kart = (s) => () => {
    const out = zag(`Загадки на праздник, лист ${nomer * 2 - 1 + s}`, 'разрежь по рамкам и загадывай по очереди');
    ZAGADKI.slice(ot + s * 10, ot + s * 10 + 10).forEach((q, i) => {
      const [x, y] = [X0 + (i % 2) * 91, 33 + Math.floor(i / 2) * 49];
      out.push(pole(x, y, 91, 49, FON[(i + Math.floor(i / 2)) % 2], 0.35), levo(`${ot + s * 10 + i + 1}`, x + 5, y + 8, 4.8, { zhirno: true, c: OTV }));
      q.stroki.forEach((t, k) => out.push(levo(t, x + 5, y + 16 + k * 7, 5)));
      out.push(levo('Ответ', x + 5, y + 45, 4.4, { c: SER }), pero(x + 19, y + 45.6, x + 85));
    });
    return out;
  };
  const otvety = () => {
    const out = zag(`Загадки ${ot + 1}–${ot + 20}: ответы`, 'лист для ведущего');
    ZAGADKI.slice(ot, ot + 20).forEach((q, i) => {
      const [x, y] = [X0 + Math.floor(i / 10) * 94, 40 + (i % 10) * 24.4];
      out.push(levo(`${ot + i + 1}. ${q.stroki[0].replace(/[ –,:]+$/, '')}`, x, y, 4.6), levo(q.otvet, x + 7, y + 9, 6, { zhirno: true, c: OTV }), pero(x, y + 14.5, x + 88));
    });
    return out;
  };
  return listy(kart(0), kart(1), otvety);
};

// ---------- Вопросы и очки ----------
const voprosy = (ot, nomer) => () => {
  const out = zag(`Знаешь ли ты именинника? Лист ${nomer}`, 'запиши ответы, а потом сверь с именинником');
  VOPROSY_OB_IMENINNIKE.slice(ot, ot + 15).forEach((q, i) => { const y = 37 + i * 16.3; out.push(levo(`${ot + i + 1}. ${q}`, X0, y, 4.8), pero(X0 + 8, y + 8.8, X0 + SH)); });
  return out;
};
const ochki = (nazv, pod, shapka, shirina, posledniy) => () => [...zag(nazv, pod), ...tablica(X0, 33, shirina, 17.4, [shapka, ...Array.from({ length: 13 }, (_, i) => shapka.map((_s, k) => (i === 12 && !k ? posledniy : '')))], { size: 5, shapka: 14, shs: 4.8 }).chasti];

const list = (id, n, t, alt, f) => ({ id, n, t, alt, listy: f });
const SC = [
  ...SCENARII.map((sc) => list(sc.id, `Сценарий «${sc.nazv}», ${sc.vozrast.toLowerCase()}`, `${sc.vozrast}: по минутам`, `слова ведущего, список вещей и советы, ${sc.vozrast.toLowerCase()}`, () => listy(...listyScenariya(gotovyyPlan(sc)).map((l) => () => l))())),
  list('stihi', 'Стихи-поздравления: 12 штук', 'Стихи для открытки', 'двенадцать коротких стихов для разного возраста', listy(stihi(0, 1), stihi(6, 2))),
  ...KARTY_POISKA.map((k) => list(k.id, `${k.nazv}: записки`, `Поиск: ${k.vozrast}`, `${k.kratko}, лист для взрослого`, listy(() => poisk(k)(false), () => poisk(k)(true)))),
  list('predskazaniya', 'Шуточные предсказания: 20 карточек', 'Предсказания на год', 'двадцать карточек для разрезания', listy(...[0, 10].map((ot, i) => kartochki(`Предсказания на год, лист ${i + 1}`, 'разрежь, сложи пополам и перемешай в миске', PREDSKAZANIYA.slice(ot, ot + 10).map((q) => ['', q]), { size: 6.4 })))),
  list('priglasheniya', 'Приглашения на день рождения', 'Приглашения гостям', 'четыре приглашения на листе', listy(priglasheniya)),
  list('podgotovka', 'Подготовка ко дню рождения: список дел', 'Список дел и покупок', 'дела по дням, гости и покупки', listy(podgotovka)),
  list('gramoty', 'Грамоты имениннику и гостю', 'Грамоты: 2 листа', 'грамота имениннику и грамота гостю со званием', listy(
    gramota('ГРАМОТА', 'Главному человеку этого дня', 'за повод собраться и щедро нарезанный торт', 'Действует до следующего дня рождения'),
    gramota('ГРАМОТА', 'Незаменимому гостю', 'за храбрость, смекалку и второй кусок торта', 'zvanie'))),
];
const PODPISI = { deti: 'Дети 3–6 лет', shkola: 'Дети 7–10 лет', starshie: 'От 11 лет', stol: 'За столом', bez: 'Ничего не нужно', dvizhenie: 'Подвижные' };
const karty = (a, ot) => a.map((q, i) => [`${ot + i}. ${q.vozrast === '5+' ? 'от 5 лет' : 'от 9 лет'}`, q.tekst]);
const IG = [
  ...GRUPPY_IGR.map(([k, n]) => { const a = IGRY.filter((g) => g.gruppa === k); return list(`igry-${k}`, `${n}: 10 игр`, PODPISI[k], `${n.toLowerCase()}, правила целиком`, listy(pamyatkaIgr(n, a.slice(0, 5), 1), pamyatkaIgr(n, a.slice(5), 2))); }),
  list('fanty-1', 'Фанты для детей: 15 карточек', 'Фанты от 5 лет', 'пятнадцать смешных заданий для детей', listy(kartochki('Фанты для детей', 'разрежь и тяни не глядя', karty(FANTY.slice(0, 15), 1), { cols: 3 }))),
  list('fanty-2', 'Фанты для школьников и взрослых: 15 карточек', 'Фанты от 9 лет', 'пятнадцать заданий посложнее', listy(kartochki('Фанты для школьников и взрослых', 'разрежь и тяни не глядя', karty(FANTY.slice(15), 16), { cols: 3 }))),
  list('zagadki-1', 'Загадки на день рождения, 1–20', 'Загадки 1–20 с ответами', 'двадцать карточек и лист ответов', zagadki(0, 1)),
  list('zagadki-2', 'Загадки на день рождения, 21–40', 'Загадки 21–40 с ответами', 'ещё двадцать карточек и лист ответов', zagadki(20, 2)),
  list('pokazhi', 'Покажи без слов: 30 карточек', 'Слова для показа', 'пятнадцать простых слов и пятнадцать трудных', listy(...[0, 15].map((ot) => kartochki(ot ? 'Покажи без слов: трудные' : 'Покажи без слов: простые', 'разрежь, вытяни карточку и молчи', SLOVA_POKAZAT.slice(ot, ot + 15).map((q) => ['', q]), { cols: 3, size: 7.4 })))),
  list('voprosy', 'Знаешь ли ты именинника: 30 вопросов', 'Вопросы об имениннике', 'бланк с местом для ответов', listy(voprosy(0, 1), voprosy(15, 2))),
  list('ochki-komandy', 'Таблица очков для команд', 'Очки команд', 'конкурсы и четыре команды', listy(ochki('Очки команд', 'впиши названия команд и конкурсов', ['Конкурс', '1', '2', '3', '4'], [66, 29, 29, 29, 29], 'Итого'))),
  list('ochki-igroki', 'Таблица очков для гостей', 'Личный счёт', 'имена гостей и пять конкурсов', listy(ochki('Очки гостей', 'в конце сложи очки и найди награду каждому', ['Имя', '1', '2', '3', '4', '5', 'Всего'], [58, 20, 20, 20, 20, 20, 24], 'Ведущий'))),
  list('gramoty-igry', 'Грамоты за конкурсы', 'За смех и за идею', 'две грамоты для участников', listy(
    gramota('ГРАМОТА', 'Самому смешливому игроку', 'за смех, который слышали даже соседи', 'Просим не останавливаться'),
    gramota('ГРАМОТА', 'Автору самой странной идеи', 'за ответ, до которого никто бы не додумался', 'Наука пока не готова, а мы – да'))),
  list('diplomy', 'Дипломы мастера загадок и знатока', 'Загадки и вопросы', 'диплом мастера загадок и диплом знатока именинника', listy(
    gramota('ДИПЛОМ', 'Мастеру загадок', 'за ответы, которые были быстрее вопросов', 'Разрешается загадывать загадки взрослым'),
    gramota('ДИПЛОМ', 'Знатоку именинника', 'за верные ответы про вкусы, привычки и тайник с печеньем', 'Тайник просим не выдавать'))),
];

const zvezdaSvg = (x, y, r, c) => `<path d="${zvezda(0, 0, r, c).d}" transform="translate(${x} ${y})" fill="${c}" stroke="#222" stroke-width="1.4"/>`;
const znakSc = `<path d="M30 50h60v24h-60Z" fill="#ff9db5" stroke="#222" stroke-width="2"/><path d="M40 32h40v18h-40Z" fill="#fff3c9" stroke="#222" stroke-width="2"/><path d="M30 58q7.5 8 15 0q7.5 8 15 0q7.5 8 15 0q7.5 8 15 0" fill="none" stroke="#222" stroke-width="2"/>${zvezdaSvg(60, 24, 8, '#ffd200')}`;
const znakIg = `${zvezdaSvg(60, 46, 28, '#ffd200')}<circle cx="53" cy="43" r="2.4" fill="#222"/><circle cx="67" cy="43" r="2.4" fill="#222"/><path d="M53 50q7 7 14 0" fill="none" stroke="#222" stroke-width="2.2" stroke-linecap="round"/>`;

export const NABORY = {
  scdrozh: nabor('scenariy-dnya-rozhdeniya', SC, [8, 15, 2, '#b30062'], ['День рождения дома', 'сценарии по минутам', znakSc]),
  scdrozhIgry: nabor('igry-na-den-rozhdeniya', IG, [6, 14, 8, '#1d7a37'], ['Игры на праздник', '60 игр, загадки, фанты', znakIg]),
};

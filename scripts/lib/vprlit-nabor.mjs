// Листы А4 для страницы «ВПР по литературе 5, 6, 7, 8 класс 2027».
import { EXPRESSIVE_MEANS, GENRES_TABLE, META, WEEKLY_PLAN } from '../../site/js/engine/vprlit-dannye.js';
import { gotovyyVariant, svgShemaSyuzheta } from '../../site/js/engine/vprlit.js';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, podval, shapkaVarianta, svgNaList } from './vpr-potok.mjs';
import { naTy as naTyObshch } from './vpru-listy.mjs';

const ESHCHE = [['Опирайтесь', 'Опирайся'], ['Свяжите', 'Свяжи'], ['прочитанные вами', 'прочитанные тобой'], ['вы бы поверили', 'поверить'], ['Кому из двух странников поверить', 'Кому из двух странников можно поверить'], ['вы оцениваете', 'ты оцениваешь']];
const naTy = (s) => ESHCHE.reduce((q, [a, b]) => q.split(a).join(b), naTyObshch(s));

const bally = (n) => `${n} ${n < 5 ? 'балла' : 'баллов'}`;

const SHIR = 172;
const SER = '#777';
const KLASSY = [5, 6, 7, 8];

// Вариант – три листа: стихотворение; фрагмент с заданиями 2 и 3; рассуждение и проверка себя.
const NIZ = 277;
const linejki = (y, niz = NIZ) => { const out = []; for (let q = y + 8; q <= niz; q += 8.5) out.push(liniya(14, q, 196, q, 0.2, '#999')); return out; };
function listyVarianta(klass, v) {
  const [t1, t2, t3, t4] = gotovyyVariant(klass, v);
  const ZAG = `ВПР по литературе · ${klass} класс · вариант ${v + 1}`;
  const chapka = (t, y) => abzacD(`Задание ${t.type} (${bally(t.maxPoints)})${t.minWords ? ` – не меньше ${t.minWords} слов` : ''}`, 14, y, 182, 5, { zhirno: true });
  const vopros = (t, y) => abzacD(naTy(t.prompt), 14, y, 182, 4.9);
  const l1 = () => {
    const sh = shapkaVarianta(ZAG, `На всю работу – ${META.minutes} минут. Учебниками и словарями пользоваться нельзя.`)(1, 3);
    const h = chapka(t1, sh.verh + 4); const out = [...sh.chasti, ...h.chasti]; let y = h.niz + 2;
    t1.text.split('\n').forEach((s) => { out.push(levo(s, 32, y, 5.2)); y += 8; });
    const q = vopros(t1, y + 5); return [...out, ...q.chasti, ...linejki(q.niz)];
  };
  const l2 = () => {
    const sh = shapkaVarianta(ZAG, '')(2, 3); const h = chapka(t2, sh.verh); const out = [...sh.chasti, ...h.chasti];
    const f = abzacD(t2.text.replace(/\n/g, ' '), 14, h.niz + 0.5, 182, 4.7, { shag: 6.4 }); out.push(...f.chasti);
    const p = vopros(t2, f.niz + 2.5); out.push(...p.chasti); let y = p.niz + 1;
    t2.sub.forEach((s) => { const q = abzacD(naTy(s.q), 16, y, 178, 4.6); out.push(...q.chasti, levo('Ответ:', 22, q.niz + 2, 4.3), liniya(36, q.niz + 2.8, 120, q.niz + 2.8, 0.25, '#555')); y = q.niz + 11; });
    const h3 = chapka(t3, y + 3); const q3 = vopros(t3, h3.niz + 0.5); const st = linejki(q3.niz);
    if (st.length < 5) throw new Error(`мало места: ${klass}-${v + 1}, строк ${st.length}`);
    return [...out, ...h3.chasti, ...q3.chasti, ...st];
  };
  const l3 = () => {
    const sh = shapkaVarianta(ZAG, '')(3, 3); const h = chapka(t4, sh.verh + 2); const q = vopros(t4, h.niz + 1);
    const p = abzacD('Отвечай по тому же фрагменту, что и в заданиях 2 и 3.', 14, q.niz + 0.5, 182, 4.2, { c: '#444' });
    const out = [...sh.chasti, ...h.chasti, ...q.chasti, ...p.chasti, ...linejki(p.niz, 208)];
    out.push(pole(12, 218, 186, 58, 'none', 0.35), levo('Проверь себя, прежде чем сдать работу', 18, 227, 4.8, { zhirno: true }));
    ['В первом предложении я прямо отвечаю на вопрос.', 'Я опираюсь на текст: есть цитата или точная деталь.', 'Слов хватает: число указано рядом с номером задания.', 'В задании 2 в каждой строке – ровно одно слово.'].forEach((s, i) => out.push(pole(18, 232.5 + i * 10, 5, 5, 'none', 0.35), levo(s, 27, 236.7 + i * 10, 4.4)));
    return out;
  };
  return [l1, l2, l3].map((l, i) => () => [...l(), podval(`${klass} класс · вариант ${v + 1} · лист ${i + 1} из 3`)]);
}

// Ответы и образцы: лист на вариант.
function listOtvetov(klass, v) {
  const out = zagolovok(`Ответы · ${klass} класс · вариант ${v + 1}`, 'Наибольшее – 20 баллов · 0–8: «2», 9–12: «3», 13–16: «4», 17–20: «5»');
  let y = 40;
  for (const t of gotovyyVariant(klass, v)) {
    out.push(levo(`Задание ${t.type} (${bally(t.maxPoints)})`, 14, y, 4.8, { zhirno: true, c: OTV })); y += 7;
    if (t.type === '2') { t.sub.forEach((s, i) => { const a = abzac(`${i + 1}) ${s.answer} – 1 балл`, 14, y, 182, 4.5, { c: OTV }); out.push(...a.chasti); y = a.niz; }); y += 5; continue; }
    const a = abzac(`Образец. ${t.sample}`, 14, y, 182, 4.2, { shag: 6 }); out.push(...a.chasti); y = a.niz + 1;
    for (const k of t.criteria) { const c = abzac(naTy(k), 18, y, 178, 3.8, { c: '#444', shag: 5.2 }); out.push(...c.chasti); y = c.niz; }
    y += 5;
  }
  if (y > 268) throw new Error(`ответы ${klass}-${v + 1} не влезают: ${y}`);
  const p = abzac('Ответы сверяй по смыслу: слова могут быть другими. Подробных критериев в описании ВПР нет, эти – примерные, для самопроверки.', 14, 269, 182, 3.9, { c: '#444', shag: 5.4 });
  return [...out, ...p.chasti, podval(`Ответы · ${klass} класс · вариант ${v + 1}`)];
}

// Бланк «Мои баллы по номерам»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы по номерам»',
    'Отмечай баллы после каждого пробного варианта ВПР по литературе'
  );
  const rows = [
    ['№', 'Что проверяет задание', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ['1', 'Лирика: развёрнутый ответ', '5', '', '', '', ''],
    ['2.1', 'Краткий ответ (1-е слово)', '1', '', '', '', ''],
    ['2.2', 'Краткий ответ (2-е слово)', '1', '', '', '', ''],
    ['2.3', 'Краткий ответ (3-е слово)', '1', '', '', '', ''],
    ['3', 'Эпос: развёрнутый ответ', '5', '', '', '', ''],
    ['4', 'Итоговое рассуждение', '7', '', '', '', ''],
    ['Итого', 'Всего первичных баллов', '20', '', '', '', ''],
  ];
  const tb = tablica(12, 34, [16, 86, 16, 17, 17, 17, 17], 11, rows, {
    size: 3.9,
    levyy: [1],
    shapka: 9.5,
  });
  out.push(...tb.chasti);

  const diagY = tb.niz + 10;
  out.push(levo('Стадии развития сюжета (подсказка для анализа прозы):', 14, diagY, 4.3, { zhirno: true, c: OTV }));
  const dg = svgNaList(svgShemaSyuzheta(), 18, diagY + 4, 174);
  out.push(...dg.chasti);

  const scaleY = Math.max(dg.niz + 8, 206);
  out.push(pole(12, scaleY, 186, 276 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов (5, 6, 7, 8 классы):', 16, scaleY + 9, 4.3, { zhirno: true, c: OTV }));
  out.push(levo('0–8: «2»     9–12: «3»     13–16: «4»     17–20: «5»', 16, scaleY + 19, 4.4, { zhirno: true }));
  const minTxt = abzac('Минимум слов: № 1 и № 3 – от 15 слов (5–6 кл.), от 20 слов (7–8 кл.). № 4 – от 20 (5 кл.), от 25 (6 кл.), от 30 (7 кл.), от 40 (8 кл.).', 16, scaleY + 29, SHIR, 3.9, { shag: 5.5 });
  out.push(...minTxt.chasti);
  out.push(levo('Моя цель: отметка ____ · дата пробы: ______________', 16, 266, 4.1, { zhirno: true }));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка по теории литературы
const listPamyatka = () => {
  const out = pamyatka('Памятка · ВПР по литературе', [
    ['Роды и жанры литературы', GENRES_TABLE.map(([r, g]) => `${r}: ${g}.`)],
    ['Средства выразительности', EXPRESSIVE_MEANS.slice(0, 7).map(([n, d, ex]) => `${n} – ${d} (${ex}).`)],
    ['Как строить развёрнутый ответ', [
      ['1. Тезис: прямой ответ на вопрос без пересказа.'],
      ['2. Опора: цитата или точная деталь из текста.'],
      ['3. Вывод: короткое подведение итога своей мысли.'],
    ]],
    ['Шкала отметок (2027, 5–8 классы)', [
      ['0–8: «2»;  9–12: «3»;  13–16: «4»;  17–20: «5»'],
    ]],
  ], { size: 4.5, verh: 33, niz: 278 });
  out.push(T('Памятка для подготовки к ВПР', 105, 286, 3.4, { c: SER }));
  return out;
};

// План подготовки на 8 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 8 недель',
    'Отмечай галочкой каждую выполненную неделю перед ВПР 2027'
  );
  const rows = [
    ['Неделя', 'Что повторить и потренировать', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, txt, '']),
  ];
  const tb = tablica(12, 34, [24, 144, 18], 19, rows, {
    size: 3.7,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(185.5, 34 + 10 + i * 19 + 6, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 206);
  out.push(pole(12, boxY, 186, 276 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как заниматься дома:', 16, boxY + 9, 4.3, { zhirno: true, c: OTV }));
  const tips = [
    '1. Тренируйся 3–4 раза в неделю по 20–30 минут без спешки.',
    '2. Сначала подчеркни главные слова в вопросе, потом ищи опору в тексте.',
    '3. В задании 2 пиши ровно по одному слову в каждом из трёх пунктов.',
    '4. На 8-й неделе реши полный вариант за 45 минут с самооценкой.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 16, ty, SHIR, 4.0);
    out.push(...a.chasti);
    ty = a.niz + 3.5;
  }
  out.push(levo('Дата моей ВПР: _______________________', 16, 268, 4.1, { zhirno: true }));
  out.push(T('План подготовки на 8 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="10" font-weight="700" text-anchor="middle" fill="#b30062">Литература</text>`;

export const NABORY = {
  vprlit: nabor(
    'vpr-po-literature',
    [
      ...KLASSY.map((k) => ({
        id: `klass-${k}`,
        n: `ВПР по литературе, ${k} класс: два варианта с ответами`,
        alt: `ВПР по литературе, ${k} класс: два варианта по три листа и ответы`,
        t: `${k} класс: 2 варианта и ответы`,
        listy: listy(...listyVarianta(k, 0), ...listyVarianta(k, 1), () => listOtvetov(k, 0), () => listOtvetov(k, 1)),
      })),
      {
        id: 'blank',
        n: 'ВПР по литературе: бланк «Мои баллы»',
        alt: 'таблица баллов, шкала и схема сюжета',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по литературе: памятка по теории',
        alt: 'роды, жанры, средства выразительности и план ответа',
        t: 'Памятка по теории (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по литературе: план подготовки на 8 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 8 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 2, 5, '#b30062'],
    ['ВПР 2027', 'литература', iconSvg]
  ),
};

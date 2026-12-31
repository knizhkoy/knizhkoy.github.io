// Листы А4 для страницы «ОГЭ по обществознанию 2027»: 5 наборов, строго через listy / nabor / vpr-potok.
import { META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/ogeobs-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya, tekstPoId } from '../../site/js/engine/ogeobs.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

function listyVarianta(vi, strok) {
  const tasks = gotovyyVariant(vi);
  const bloki = tasks.map((t) => (y0) => {
    const out = [];
    let y = y0;

    if (t.textId && t.type === '18') {
      const txt = tekstPoId(t.textId);
      if (txt) {
        const hdr = abzac(`Текст к заданиям 18–20: «${txt.title}»`, 14, y + 3.0, SHIR, 4.0, { zhirno: true });
        out.push(...hdr.chasti);
        y = hdr.niz - 1.2;
        for (const para of txt.body.split('\n\n')) {
          const pa = abzac(para, 14, y + 2.6, SHIR, 4.1, { shag: 5.5 });
          out.push(...pa.chasti);
          y = pa.niz - 1.4;
        }
        y += 2.0;
      }
    }

    const lines = t.prompt.split('\n');
    const a = abzacD(`${t.type}. ${lines[0]} (${ballySlovo(t.points)})`, 14, y + 3.4, SHIR, 4.4);
    out.push(...a.chasti);
    y = a.niz - 1.4;

    if (lines.length > 1) {
      for (const ln of lines.slice(1)) {
        const c = abzac(ln.trim(), 18, y + 2.8, SHIR - 4, 4.1, { shag: 5.5 });
        out.push(...c.chasti);
        y = c.niz - 1.5;
      }
      y += 0.8;
    }

    if (t.options) {
      for (let i = 0; i < 4; i += 2) {
        const r = [0, 1].map((j) => abzac(`${i + j + 1}) ${t.options[i + j]}`, 18 + j * 86, y + 2.9, 82, 4.1, { shag: 5.4 }));
        out.push(...r[0].chasti, ...r[1].chasti);
        y = Math.max(r[0].niz, r[1].niz) - 1.4;
      }
    }

    if (t.svgType) {
      const wSvg = t.svgType === 'chart' ? 128 : 100;
      const r = svgNaList(svgZadaniya(t), 18, y + 1.0, wSvg);
      out.push(...r.chasti);
      y = r.niz - 0.5;
    }

    const strokHere = t.auto ? 0 : Math.min(strok, t.type === '12' || t.type === '20' ? 4 : 3);
    const m = mestoOtveta(18, y, 192, strokHere);
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });

  return stranicy(
    shapkaVarianta(`ОГЭ · Обществознание 2027 · Вариант ${vi + 1}`, 'На всю работу даётся 3 часа (180 минут). Справочных материалов нет.'),
    bloki,
    { niz: 279, mezh: 5.5, bolshe: 18 }
  ).map((l) => [...l, T(`Вариант ${vi + 1}`, 105, 286, 3.4, { c: SER })]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 4, 2).map((l) => () => l));

// Ответы ко всем 4 вариантам: 1 вариант на 1 лист А4
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const shortItems = all.filter((t) => t.auto);
  const extItems = all.filter((t) => !t.auto);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} балла · 12 кратких ответов (13 б.) и 8 развёрнутых (19 б.)`
  );
  const half = Math.ceil(shortItems.length / 2);
  const rows = [['№', 'Ответ', 'Баллы', '№', 'Ответ', 'Баллы']];
  for (let i = 0; i < half; i++) {
    const a = shortItems[i];
    const b = shortItems[i + half];
    rows.push([
      a ? a.type : '',
      a ? a.answer.replace(/\s+/g, ' ').trim() : '',
      a ? String(a.points) : '',
      b ? b.type : '',
      b ? b.answer.replace(/\s+/g, ' ').trim() : '',
      b ? String(b.points) : '',
    ]);
  }
  const tb = tablica(12, 32, [14, 62, 17, 14, 62, 17], 9.4, rows, {
    size: 3.5,
    shapka: 9,
    cveta: (_, j) => (j === 1 || j === 4 ? OTV : null),
  });
  out.push(...tb.chasti);

  let y = tb.niz + 6;
  out.push(levo('Развёрнутые ответы (ориентиры для самопроверки):', 12, y + 3, 3.9, { zhirno: true }));
  y += 6.5;
  for (const t of extItems) {
    const ans = t.displayAnswer.replace(/\s+/g, ' ').trim();
    const blk = abzac(`№ ${t.type} (${ballySlovo(t.points)}). ${ans}`, 12, y + 2.2, 184, 3.7, { shag: 4.9, c: '#222' });
    out.push(...blk.chasti);
    y = blk.niz + 1.2;
  }

  const boxTop = Math.max(y + 4, 258);
  out.push(pole(12, boxTop, 186, Math.max(16, 278 - boxTop), 'none', 0.25));
  out.push(levo('Твой итог: ____ из 32 баллов · дата: ____________', 16, boxTop + 9, 4.0, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы по номерам»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ОГЭ 2027',
    'Записывай баллы за каждый пробный вариант и отмечай рост'
  );
  const rows = [
    ['№', 'Что проверяется', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, String(pts), '', '', '', '']),
    ['Σ', 'Всего за работу (20 заданий)', '32', '', '', '', ''],
  ];
  const tb = tablica(12, 32, [13, 97, 16, 15, 15, 15, 15], 9.4, rows, {
    size: 3.5,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 5, 244);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Ориентир 2026 г. (из 37 баллов, для 2027 не утверждено):', 16, scaleY + 8, 3.8, { zhirno: true, c: OTV }));
  out.push(levo('0–13: «2» · 14–23: «3» · 24–31: «4» · 32–37: «5» · профиль: 29', 16, scaleY + 16, 3.7, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: ______________________________', 16, scaleY + 26, 3.7));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами
const listPamyatka = () => pamyatka('Памятка · Обществознание ОГЭ 2027', [
  ['Структура работы (2027 год)', [
    '20 заданий: 12 с кратким ответом (13 баллов) и 8 с развёрнутым (19 баллов). Всего 32 балла, 180 минут.',
    ['№ 12 – 4 б. · № 20 – 3 б. · № 1, 7, 8, 14, 17, 18, 19 – по 2 б.'],
  ]],
  ['Четыре сферы и пять разделов', [
    'Сферы: экономическая, социальная, политическая, духовная.',
    'Разделы: человек и общество, духовная культура, экономика, политика, право.',
  ]],
  ['Важные статьи Конституции РФ', [
    'Ст. 1 – федеративное правовое государство. Ст. 10 – разделение властей.',
    'Ст. 14 – светское государство. Ст. 28 – свобода совести. Ст. 43 – образование.',
    'Ст. 49 – презумпция невиновности. Ст. 57–59 – налоги, природа, защита Отечества.',
  ]],
  ['Возраст в законах РФ', [
    ['Паспорт и тяжкие статьи УК: 14 лет'],
    ['КоАП, общий возраст по УК и ТК: 16 лет'],
    'С 14 до 18 лет можно распоряжаться стипендией и заработком (ст. 26 ГК РФ).',
    'Рабочая неделя по ст. 92 ТК РФ: 14–16 лет – до 24 ч, 16–18 лет – до 35 ч.',
  ]],
  ['Органы власти РФ', [
    'Госдума: законы, амнистия. Совет Федерации: границы регионов, назначает выборы Президента.',
    'Правительство: бюджет, федеральная собственность. Президент: помилование, подпись законов.',
  ]],
  ['Как писать развёрнутый ответ', [
    'Считай элементы в условии: в № 12 нужны 2 вывода с цифрами и 2 предположения, в № 20 – 3 примера с пояснениями.',
    'Переноси все ответы в бланки: черновик не проверяется.',
  ]],
  ['Шкала 2026 года (ориентир)', [
    'На 2027 год шкала перевода для 32 баллов ещё не утверждена.',
    ['Из 37 баллов: «3» 14–23 · «4» 24–31 · «5» 32–37'],
  ]],
], { size: 4.6, verh: 32, niz: 280 });

// План подготовки на 8 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 8 недель',
    'Отмечай галочкой каждую неделю перед ОГЭ по обществознанию 2027'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w]) => [w, '', '']),
  ];
  const tb = tablica(12, 34, [28, 134, 24], 20, rows, {
    size: 3.7,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach(([, txt], i) => {
    const ry = 34 + 9 + i * 20;
    const clean = txt.trim();
    const blk = abzac(clean, 43, ry + 5.8, 128, 3.55, { shag: 4.7 });
    out.push(...blk.chasti);
    out.push(pole(183, ry + 6.5, 7, 7, 'none', 0.35));
  });
  const boxY = Math.max(tb.niz + 8, 212);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как заниматься дома:', 18, boxY + 9, 4.3, { zhirno: true, c: OTV }));
  const tips = [
    '1. Тренируйся 2–3 раза в неделю по 45–60 минут.',
    '2. После каждого варианта выписывай номера с ошибками в бланк «Мои баллы».',
    '3. Развёрнутые ответы всегда пиши по пунктам и сверяй с критериями.',
    '4. Перед экзаменом реши один полный вариант с таймером на 180 минут.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 18, ty, SHIR, 3.8);
    out.push(...a.chasti);
    ty = a.niz + 2.8;
  }
  out.push(levo('Дата моей работы: ____________________', 18, 269, 4.0, { zhirno: true }));
  out.push(T('План подготовки на 8 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="20" y="18" width="80" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ОГЭ</text><text x="60" y="64" font-size="9.5" font-weight="700" text-anchor="middle" fill="#b30062">общество</text>`;

export const NABORY = {
  ogeobs: nabor(
    'oge-po-obshchestvoznaniyu',
    [
      {
        id: 'varianty',
        n: 'ОГЭ по обществознанию 2027: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ОГЭ по обществознанию 2027: ответы и баллы',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ОГЭ по обществознанию 2027: бланк «Мои баллы»',
        alt: 'таблица баллов по 20 заданиям и ориентир шкалы',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ОГЭ по обществознанию 2027: памятка с правилами',
        alt: 'краткие правила, статьи законов и органы власти на одном листе',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ОГЭ по обществознанию 2027: план на 8 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 8 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ОГЭ 2027', 'обществознание: варианты', iconSvg]
  ),
};

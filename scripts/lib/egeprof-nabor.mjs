// Листы А4 для страницы «ЕГЭ по математике (профильный уровень, 2027 год)»: 5 наборов через listy / nabor / vpr-potok.
import { META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/egeprof-dannye.js';
import { gotovyyVariant, svgZadaniya } from '../../site/js/engine/egeprof.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';
const SHIR_RIS = { rtri: 76, vec: 78, deriv: 100, graph: 100 };

function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const ptsLabel = t.maxPoints === 1 ? '1\u00a0балл' : `${t.maxPoints}\u00a0балла`;
    const stroki = t.prompt.split('\n');
    const out = [];
    let y = y0 + 3.4;
    stroki.forEach((st, i) => {
      const a = abzacD(`${i ? '' : `${t.type}. `}${st}${i === stroki.length - 1 ? ` (${ptsLabel})` : ''}`, i ? 18 : 14, y, i ? SHIR - 4 : SHIR, 4.8);
      out.push(...a.chasti);
      y = a.niz + 0.6;
    });
    y -= 2.1;
    if (t.svgType) {
      const r = svgNaList(svgZadaniya(t), 18, y, SHIR_RIS[t.svgType] ?? 80);
      out.push(...r.chasti);
      y = r.niz - 1;
    }
    const lineCount = t.part === 2 ? Math.max(strok, 3) : strok;
    const m = mestoOtveta(18, y, 196, lineCount);
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });
  return stranicy(
    shapkaVarianta(
      `ЕГЭ · Математика (профиль) · Вариант ${vi + 1}`,
      'Калькулятором не пользуйся. На всю работу – 235 минут (3 ч 55 мин).'
    ),
    bloki
  );
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 3, 1).map((l) => () => l));

function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} первичных балла · порог аттестата 27 тестовых (5 первичных)`
  );
  const p1 = all.filter((t) => t.part === 1);
  const rows = [
    ['№', 'Ответ', '№', 'Ответ'],
    ...p1.slice(0, 6).map((t, k) => [t.type, t.displayAnswer, p1[k + 6].type, p1[k + 6].displayAnswer]),
  ];
  const tb = tablica(12, 33, [16, 77, 16, 77], 9, rows, { size: 4, shapka: 9, cveta: (_, k) => (k % 2 ? OTV : null) });
  out.push(...tb.chasti);
  let y = tb.niz + 9;
  for (const t of all.filter((x) => x.part === 2)) {
    const a = abzacD(`№ ${t.type} (${t.maxPoints}\u00a0балла). ${t.displayAnswer}`, 12, y, 184, 5.2, { c: OTV });
    out.push(...a.chasti);
    y = a.niz + 5;
  }
  const noteY = Math.max(y, 236);
  out.push(pole(12, noteY, 186, 34, '#fffdf3', 0.3));
  const a = abzac('Задания 1–12 оцениваются по 1 баллу. Часть 2: по 2–4 балла по критериям, полные решения – на странице сайта.', 16, noteY + 7, 174, 3.8);
  out.push(...a.chasti);
  const b = abzac('Перевод в тестовые баллы указан по шкале 2026 года (на 2027 год ещё не утверждено).', 16, a.niz + 2, 174, 3.7);
  out.push(...b.chasti);
  out.push(levo('Итог: ____ из 32 первичных · тестовый: ____', 16, noteY + 28, 4.2, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return out;
}

function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы по номерам»',
    'Отмечай первичные баллы после каждого пробного варианта ЕГЭ (профиль)'
  );
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, , pts]) => [num, topic, String(pts), '', '', '', '']),
    ['Σ', 'Всего первичных баллов', '32', '', '', '', ''],
  ];
  const tb = tablica(12, 32, [12, 102, 14, 14.5, 14.5, 14.5, 14.5], 9.2, rows, {
    size: 3.6,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 6, 228);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода (по 2026 году):', 16, scaleY + 8, 4.1, { zhirno: true, c: OTV }));
  out.push(levo('5 перв. = 27 (аттестат);  7 = 40 (вузы Минобрнауки);  12 = 70;  17 = 80', 16, scaleY + 17, 3.8, { zhirno: true }));
  out.push(levo('22 перв. = 90;  25 = 95;  28 = 98;  30–32 = 100 тестовых баллов', 16, scaleY + 25, 3.8));
  out.push(levo('Моя цель: ______ тестовых баллов.   Дата: ____________________', 16, scaleY + 37, 3.9));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

const listPamyatka = () => pamyatka('Памятка · ЕГЭ по математике (профиль)', [
  ['Формулы в КИМ (выдаются на экзамене)', [
    ['sin²α + cos²α = 1;  sin 2α = 2 sin α cos α;  cos 2α = cos²α − sin²α'],
    ['sin(α + β) = sin α cos β + cos α sin β;  cos(α + β) = cos α cos β − sin α sin β'],
  ]],
  ['Степени и логарифмы', [
    ['aᵐ · aⁿ = aᵐ⁺ⁿ;  aᵐ : aⁿ = aᵐ⁻ⁿ;  (aᵐ)ⁿ = aᵐⁿ'],
    ['logₐ(xy) = logₐx + logₐy;  logₐ(x : y) = logₐx − logₐy;  a^(logₐb) = b'],
  ]],
  ['Производная и точки экстремума', [
    ['(xⁿ)′ = n · xⁿ⁻¹;  (sin x)′ = cos x;  (cos x)′ = −sin x;  (eˣ)′ = eˣ'],
    ['Максимум: f′ меняет знак с + на −. Минимум: с − на +.'],
  ]],
  ['Векторы и планиметрия', [
    ['|a| = √(x² + y²);  a · b = x₁x₂ + y₁y₂ = |a| · |b| · cos φ'],
    ['S треуг. = a · h : 2;  S трап. = (a + b) · h : 2;  S = p · r'],
  ]],
  ['Стереометрия и объёмы', [
    ['V призмы = S осн · h;  V пирамиды = S осн · h : 3;  V цилиндра = πR²h'],
    ['V конуса = πR²h : 3;  V шара = (4/3)πR³;  S сферы = 4πR²'],
  ]],
  ['Вероятность, проценты и пороги (235 мин, 32 балла)', [
    ['P = m : n;  P(A и B) = P(A) · P(B);  S = S₀ · (1 + r)ⁿ'],
    ['5 перв. = 27;  7 = 40;  12 = 70;  17 = 80;  30–32 = 100'],
  ]],
], { size: 3.9, verh: 30, niz: 280 });

function listPlan() {
  const out = zagolovok(
    'План подготовки на 8 недель',
    'Отмечай галочкой каждую выполненную неделю перед ЕГЭ 2027'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, txt, '']),
  ];
  const tb = tablica(12, 34, [28, 134, 24], 19, rows, {
    size: 3.9,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 34 + 10 + i * 19 + 6, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 206);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как готовиться дома:', 16, boxY + 9, 4.3, { zhirno: true, c: OTV }));
  const tips = [
    '1. Занимайся 4–5 раз в неделю по 45–60 минут без калькулятора.',
    '2. Сначала доведи до точности всю часть 1 (№ 1–12) – это уже 70 баллов.',
    '3. Затем добавляй № 13, 15 и 16: они дают +6 первичных баллов.',
    '4. На 8-й неделе реши полный вариант строго за 235 минут по таймеру.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 16, ty, SHIR, 3.9);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата моего экзамена: ____________________', 16, 270, 4.1, { zhirno: true }));
  out.push(T('План подготовки на 8 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ЕГЭ</text><text x="60" y="64" font-size="10" font-weight="700" text-anchor="middle" fill="#b30062">Профиль</text>`;

export const NABORY = {
  egeprof: nabor(
    'ege-po-matematike-profil',
    [
      {
        id: 'varianty',
        n: 'ЕГЭ по математике (профиль): 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для решения',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ЕГЭ по математике (профиль): ответы ко всем вариантам',
        alt: 'ответы и первичные баллы к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ЕГЭ по математике (профиль): бланк «Мои баллы»',
        alt: 'таблица первичных баллов и шкала перевода в тестовые',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ЕГЭ по математике (профиль): памятка со справочными формулами',
        alt: 'основные формулы алгебры, геометрии и производной',
        t: 'Памятка с формулами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ЕГЭ по математике (профиль): план подготовки на 8 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 8 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ЕГЭ 2027', 'профильная математика', iconSvg]
  ),
};

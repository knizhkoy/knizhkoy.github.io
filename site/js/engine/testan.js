// Движок страницы «Тесты по английскому языку»: подбор вопросов, адаптивный тест уровня,
// проверка неправильных глаголов, сборка контрольной работы для PDF.
import { ALT_FORMY, GLAGOLY, OSHIBKI_10, TEMY, UROVNI, VREMENA } from './testan-slova.js';
import { GRAM_1 } from './testan-gram-1.js';
import { GRAM_2 } from './testan-gram-2.js';
import { SLOVA_BANK, TEKSTY } from './testan-slova-bank.js';
import { shirina } from './shirina.js';

export { GLAGOLY, OSHIBKI_10, TEMY, UROVNI, VREMENA, TEKSTY };

/** Полный банк вопросов (424 вопроса). */
export const BANK = [...GRAM_1, ...GRAM_2, ...SLOVA_BANK];

/** Словарь текстов для чтения по id. */
export const TEKST_PO_ID = Object.fromEntries(TEKSTY.map((x) => [x.id, x]));

/** Найти текст чтения, к которому относится вопрос reading. */
export function tekstDlyaVoprosa(v) {
  if (!v || v.t !== 'reading' || !v.f) return null;
  const zag = v.f.replace(/^Text:\s*/i, '').trim();
  return TEKSTY.find((x) => x.zag === zag) ?? null;
}

/** Название темы по её id. */
export function nazvanieTemy(id) {
  return TEMY.find((t) => t.id === id)?.nazv ?? id;
}

/** Перемешать копию массива (Фишер–Йетс). */
export function peremeshat(arr, rand = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Загрузить вопросы выбранного раздела (gram, slova или vse). */
export async function zagruzitBank(razdel = 'vse') {
  if (razdel === 'gram') {
    const [a, b] = await Promise.all([import('./testan-gram-1.js'), import('./testan-gram-2.js')]);
    return [...a.GRAM_1, ...b.GRAM_2];
  }
  if (razdel === 'slova') {
    const s = await import('./testan-slova-bank.js');
    return [...s.SLOVA_BANK];
  }
  return [...BANK];
}

/** Выбрать вопросы для тренировки или контрольной. */
export function podborVoprosov(bank, { tema = 'vse', kol = 10, rand = Math.random } = {}) {
  const pool = tema === 'vse' ? bank : bank.filter((v) => v.t === tema);
  return peremeshat(pool, rand).slice(0, Math.min(kol, pool.length));
}

/** Адаптивный тест уровня: 30 вопросов, подбор сложности по ответу. */
export function nachatUroven(vsego = 30) {
  return {
    vsego,
    slozhnost: 2, // старт с A2
    otvety: [], // { id, t, u, verno }
    bylo: new Set(),
  };
}

/** Выбрать следующий вопрос для адаптивного теста. */
export function sledUrovenVopros(sost, bank = BANK, rand = Math.random) {
  if (sost.otvety.length >= sost.vsego) return null;
  const ostalos = bank.filter((v) => !sost.bylo.has(v.id));
  if (!ostalos.length) return null;
  let kandi = ostalos.filter((v) => v.u === sost.slozhnost);
  if (!kandi.length) {
    const raznica = (v) => Math.abs(v.u - sost.slozhnost);
    const minD = Math.min(...ostalos.map(raznica));
    kandi = ostalos.filter((v) => raznica(v) === minD);
  }
  return kandi[Math.floor(rand() * kandi.length)];
}

/** Записать ответ в адаптивном тесте и обновить сложность. */
export function otvetUroven(sost, vopros, vybranIndex) {
  const verno = Number(vybranIndex) === vopros.a;
  sost.bylo.add(vopros.id);
  sost.otvety.push({ id: vopros.id, t: vopros.t, u: vopros.u, verno });
  if (verno) sost.slozhnost = Math.min(4, sost.slozhnost + 1);
  else sost.slozhnost = Math.max(1, sost.slozhnost - 1);
  return { verno, pravilnyy: vopros.a, poyasnenie: vopros.e };
}

/** Оценить ориентировочный уровень A1–C1 по итогам адаптивного теста. */
export function ocenitUroven(sost) {
  const vsego = sost.otvety.length;
  const verno = sost.otvety.filter((x) => x.verno).length;
  const ball = sost.otvety.reduce((s, x) => s + (x.verno ? x.u : -0.35 * (5 - x.u) * 0.25), 0);
  const maksBall = vsego ? sost.otvety.reduce((s, x) => s + Math.max(1, x.u), 0) : 1;
  const sredSlozhn = verno ? sost.otvety.filter((x) => x.verno).reduce((s, x) => s + x.u, 0) / verno : 1;

  let kod = 'A1';
  if (vsego > 0) {
    const otn = verno / vsego;
    if (otn >= 0.87 && sredSlozhn >= 3.1) kod = 'C1';
    else if (otn >= 0.7 && sredSlozhn >= 2.55) kod = 'B2';
    else if (otn >= 0.55 && sredSlozhn >= 2.0) kod = 'B1';
    else if (otn >= 0.4 && ball >= 0) kod = 'A2';
    else kod = 'A1';
  }

  const oshibkiPoTemam = {};
  for (const x of sost.otvety) {
    if (!x.verno) oshibkiPoTemam[x.t] = (oshibkiPoTemam[x.t] ?? 0) + 1;
  }
  const povtorit = Object.entries(oshibkiPoTemam)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([t, k]) => ({ id: t, nazv: nazvanieTemy(t), oshibok: k }));

  const info = UROVNI.find((u) => u.kod === kod) ?? UROVNI[0];
  return {
    kod,
    imya: info.imya,
    opis: info.opis,
    verno,
    vsego,
    maksBall,
    povtorit,
    poyasnenie: 'Это ориентировочная оценка по 30 вопросам, а не официальный сертификат.',
  };
}

/** Текстовая оценка результата тренировки без процентов. */
export function ocenkaSlovom(verno, vsego) {
  if (!vsego) return { otmetka: '–', tekst: 'Ответов пока нет.' };
  const dolya = verno / vsego;
  if (dolya >= 0.9) return { otmetka: '5', tekst: 'Отличный результат: почти всё верно.' };
  if (dolya >= 0.75) return { otmetka: '4', tekst: 'Хороший результат: основа усвоена, разберите ошибки.' };
  if (dolya >= 0.55) return { otmetka: '3', tekst: 'Неплохо, но несколько тем стоит повторить.' };
  return { otmetka: '2', tekst: 'Нужна тренировка: прочитайте разбор и попробуйте ещё раз.' };
}

/** Проверка ввода второй и третьей формы неправильного глагола. */
export function proveritGlagol(v1, v2Input, v3Input) {
  const gl = GLAGOLY.find((g) => g[0] === v1);
  if (!gl) return { ok: false, v2Ok: false, v3Ok: false, v2: '', v3: '', perevod: '' };
  const norm = (s) => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  const alt = ALT_FORMY[v1] ?? {};
  const v2List = alt.v2 ?? [gl[1]];
  const v3List = alt.v3 ?? [gl[2]];
  const v2Ok = v2List.includes(norm(v2Input));
  const v3Ok = v3List.includes(norm(v3Input));
  return { ok: v2Ok && v3Ok, v2Ok, v3Ok, v2: gl[1], v3: gl[2], perevod: gl[3] };
}

/** Сформировать варианты контрольной работы. */
export function sobratKontrolnuyu(bank = BANK, { tema = 'vse', kol = 10, variantov = 2, rand = Math.random } = {}) {
  const nVar = Math.max(1, Math.min(4, Number(variantov) || 1));
  const pool = tema === 'vse' ? bank : bank.filter((v) => v.t === tema);
  const nKol = Math.max(1, Math.min(20, Number(kol) || 10, pool.length));
  const bukvy = ['A', 'B', 'C', 'D'];
  const varianty = [];
  for (let i = 0; i < nVar; i++) {
    const voprosy = peremeshat(pool, rand).slice(0, nKol);
    varianty.push({
      nomer: i + 1,
      voprosy: voprosy.map((v, idx) => ({
        n: idx + 1,
        q: v.f && v.t !== 'reading' ? `${v.q} ${v.f}` : v.q,
        o: v.o,
        otvet: bukvy[v.a],
        id: v.id,
      })),
    });
  }
  return { tema, nazvTemy: tema === 'vse' ? 'Все темы' : nazvanieTemy(tema), kol: nKol, varianty };
}

const razbitStroku = (t, w, size, zhirno = false) => {
  const out = [''];
  for (const s of String(t).split(/\s+/)) {
    if (!s) continue;
    const p = `${out.at(-1)} ${s}`.trim();
    if (out.at(-1) && shirina(p, size, zhirno) > w) out.push(s);
    else out[out.length - 1] = p;
  }
  return out;
};

/** Сформировать листы контрольной в формате для list-pdf.js (варианты, бланк, ответы отдельно). */
export function kontrolnayaListy(data) {
  const bukvy = ['A', 'B', 'C', 'D'];
  const pages = [];
  const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
  const L = (x1, y1, x2, y2, lw = 0.25, c = '#888') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });

  // Листы с вариантами (на русском для шапки)
  for (const vr of data.varianty) {
    let page = [];
    let y = 34;
    const addHeader = (cont = false) => {
      page.push(T(`Контрольная работа. Вариант ${vr.nomer}${cont ? ' (продолжение)' : ''}`, 105, 16, 6.2));
      page.push(T(`Тема: ${data.nazvTemy}. Фамилия, имя: ______________________`, 105, 24, 4.0, { c: '#444' }));
      page.push(L(12, 27, 198, 27, 0.35, '#222'));
      y = 34;
    };
    addHeader(false);
    for (const q of vr.voprosy) {
      const lines = razbitStroku(`${q.n}. ${q.q}`, 172, 4.2, false);
      const optRows = [
        [`${bukvy[0]}) ${q.o[0]}`, `${bukvy[1]}) ${q.o[1]}`],
        [`${bukvy[2]}) ${q.o[2]}`, `${bukvy[3]}) ${q.o[3]}`],
      ];
      const need = lines.length * 5.6 + 14;
      if (y + need > 282) {
        pages.push(page);
        page = [];
        addHeader(true);
      }
      for (const ln of lines) {
        page.push(T(ln, 14, y, 4.2, { sleva: true }));
        y += 5.6;
      }
      for (const [lOpt, rOpt] of optRows) {
        page.push(T(lOpt, 18, y + 1, 3.9, { sleva: true }));
        page.push(T(rOpt, 108, y + 1, 3.9, { sleva: true }));
        y += 5.6;
      }
      y += 4;
    }
    pages.push(page);
  }

  // Бланк ответов
  const blank = [
    T('Бланк ответов', 105, 16, 6.6),
    T(`Тема: ${data.nazvTemy}. Впиши букву A, B, C или D.`, 105, 24, 4.0, { c: '#444' }),
    L(12, 27, 198, 27, 0.35, '#222'),
  ];
  let by = 36;
  blank.push(T('Фамилия, имя: ______________________   Класс: ________   Вариант: ______', 14, by, 4.2, { sleva: true }));
  by += 12;
  for (let i = 0; i < data.kol; i++) {
    const col = i < 10 ? 0 : 1;
    const row = i % 10;
    const x = 14 + col * 92;
    const yy = by + row * 14;
    blank.push(T(`${i + 1}.`, x, yy, 4.6, { sleva: true, zhirno: true }));
    blank.push(L(x + 12, yy + 1, x + 52, yy + 1, 0.3, '#222'));
  }
  pages.push(blank);

  // Лист с ответами отдельно
  const otv = [
    T('Ключи ответов', 105, 16, 6.6),
    T(`Тема: ${data.nazvTemy}. Только для проверки.`, 105, 24, 4.0, { c: '#444' }),
    L(12, 27, 198, 27, 0.35, '#222'),
  ];
  let oy = 38;
  for (const vr of data.varianty) {
    otv.push(T(`Вариант ${vr.nomer}`, 14, oy, 5.2, { sleva: true, zhirno: true, c: '#b30062' }));
    oy += 8;
    const s = vr.voprosy.map((q) => `${q.n} – ${q.otvet}`).join('   ');
    for (const ln of razbitStroku(s, 172, 4.2, false)) {
      otv.push(T(ln, 14, oy, 4.2, { sleva: true }));
      oy += 6.5;
    }
    oy += 6;
  }
  pages.push(otv);

  return pages;
}

/** Экранирование HTML для безопасного вывода. */
export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

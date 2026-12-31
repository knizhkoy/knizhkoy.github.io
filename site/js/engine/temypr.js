// Движок страницы «Темы проектов»: подбор тем, сборщик введения, план по дням и лист PDF, тренажёр «Цель или задача».
import {
  IMENA_NAZVANIE,
  PREDMETY,
  TEMY,
  VID_NAZVANIE,
  VIDY,
  VOPROSY_CZ,
  VREMENA,
  VREMYA_NAZVANIE,
} from './temypr-slova.js';
import { shirina } from './shirina.js';

export {
  IMENA_NAZVANIE,
  PREDMETY,
  TEMY,
  VID_NAZVANIE,
  VIDY,
  VOPROSY_CZ,
  VREMENA,
  VREMYA_NAZVANIE,
};

/** Склонение существительных после числа: 1 день, 2 дня, 5 дней. */
export function sklon(n, f) {
  const m = Math.abs(Math.trunc(Number(n) || 0)) % 100;
  const k = m % 10;
  if (m >= 11 && m <= 19) return f[2];
  if (k === 1) return f[0];
  if (k >= 2 && k <= 4) return f[1];
  return f[2];
}

const pad2 = (x) => String(x).padStart(2, '0');

export function formatDateRu(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  return `${pad2(date.getDate())}.${pad2(date.getMonth() + 1)}.${date.getFullYear()}`;
}

export function parseDateInput(raw) {
  if (raw instanceof Date) return Number.isNaN(raw.getTime()) ? null : raw;
  const s = String(raw ?? '').trim();
  if (!s) return null;
  let d;
  let m;
  let y;
  const ru = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (ru) {
    d = Number(ru[1]);
    m = Number(ru[2]);
    y = Number(ru[3]);
  } else if (iso) {
    y = Number(iso[1]);
    m = Number(iso[2]);
    d = Number(iso[3]);
  } else {
    return null;
  }
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 2000 || y > 2100) return null;
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return dt;
}

const sTochkoy = (s) => {
  const t = String(s ?? '').trim().replace(/\s+/g, ' ').replace(/[.!?]+$/g, '');
  return t ? `${t}.` : '';
};

const sVoprosom = (s) => {
  const t = String(s ?? '').trim().replace(/\s+/g, ' ').replace(/[.!?]+$/g, '');
  return t ? `${t}?` : '';
};

const malBukva = (s) => {
  const t = String(s ?? '').trim();
  return t ? t.charAt(0).toLowerCase() + t.slice(1) : '';
};

/** Подбор тем по фильтрам. */
export function podborTem({ klass = '', predmet = '', vid = '', vremya = '', bezPokupok = false, poisk = '' } = {}) {
  const q = String(poisk ?? '').trim().toLowerCase();
  const k = klass ? Number(klass) : 0;
  return TEMY.filter((t) => {
    if (k && t.k !== k) return false;
    if (predmet && t.pr !== predmet) return false;
    if (vid && t.vid !== vid) return false;
    if (vremya && t.vremya !== vremya) return false;
    if (bezPokupok && t.kupit) return false;
    if (q) {
      const hay = `${t.n} ${t.vopros} ${t.cel} ${IMENA_NAZVANIE[t.pr] ?? ''} ${VID_NAZVANIE[t.vid] ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/** Вернуть другую тему из списка. */
export function druguyuTemu(spisok, tekId, seed = Math.random()) {
  if (!Array.isArray(spisok) || !spisok.length) return null;
  if (spisok.length === 1) return spisok[0];
  const drugie = spisok.filter((t) => t.id !== tekId);
  const idx = Math.abs(Math.floor(seed * drugie.length)) % drugie.length;
  return drugie[idx] ?? spisok[0];
}

export function temaPoId(id) {
  return TEMY.find((t) => t.id === id) ?? TEMY[0];
}

const DEF_POCHEMU = {
  rasskaz: 'мне давно хотелось узнать об этом подробнее и поделиться находками с классом',
  opyt: 'мне интересно проверить это своими руками и увидеть настоящий результат',
  nablyud: 'мне нравится замечать изменения вокруг и записывать их по дням',
  podelka: 'я люблю мастерить полезные вещи своими руками из простых материалов',
  opros: 'мне было интересно узнать мнение одноклассников и сравнить ответы',
  maket: 'мне хочется наглядно показать устройство этой вещи на готовом макете',
};

const DEF_GIPOTEZA = {
  rasskaz: 'если собрать факты из понятных книг и рисунков, рассказ станет интересным и лёгким',
  opyt: 'если аккуратно выполнить все шаги опыта, результат поможет ответить на вопрос проекта',
  nablyud: 'если наблюдать регулярно и записывать изменения, станет понятна главная закономерность',
  podelka: 'если заранее продумать план и сделать основу крепкой, работа выйдет аккуратной и полезной',
  opros: 'если задать короткий и понятный вопрос, ответы помогут увидеть общий выбор класса',
  maket: 'если разделить работу на простые детали и подписать их, макет будет понятен каждому',
};

const DEF_KAK = {
  rasskaz: 'изучил материалы в книгах, выбрал главные факты и подготовил наглядный плакат',
  opyt: 'подготовил безопасные материалы, провёл проверку и записал итоги в таблицу',
  nablyud: 'вёл регулярные записи и зарисовки, а затем сравнил начало и конец наблюдения',
  podelka: 'нарисовал набросок, собрал детали шаг за шагом и проверил готовую работу',
  opros: 'расспросил участников, аккуратно подсчитал ответы и оформил таблицу',
  maket: 'подготовил план на листе, вырезал главные части, закрепил их и сделал подписи',
};

/**
 * Сборщик введения в трёх длинах: korotko, obychno, podrobno.
 * Гарантирует отсутствие пустых мест, двойных точек и длинных тире.
 */
export function sobratVvedenie(tema, opts = {}) {
  const t = tema ?? TEMY[0];
  const dlina = opts.dlina === 'korotko' || opts.dlina === 'podrobno' ? opts.dlina : 'obychno';
  const pochemuRaw = String(opts.pochemu ?? '').trim();
  const gipRaw = String(opts.gipoteza ?? '').trim();
  const kakRaw = String(opts.kakProveril ?? '').trim();

  const pochemu = sTochkoy(malBukva(pochemuRaw || DEF_POCHEMU[t.vid] || DEF_POCHEMU.rasskaz));
  const gipoteza = sTochkoy(malBukva(gipRaw || DEF_GIPOTEZA[t.vid] || DEF_GIPOTEZA.rasskaz));
  const kak = sTochkoy(malBukva(kakRaw || DEF_KAK[t.vid] || DEF_KAK.rasskaz));

  const celText = sTochkoy(malBukva(t.cel));
  const voprosText = sVoprosom(t.vopros);
  const pokazatText = sTochkoy(malBukva(t.pokazat));
  const zadSpisok = (t.zadachi ?? []).map((z) => sTochkoy(z)).filter(Boolean);
  const chisloZadach = zadSpisok.length;
  const zadSlovo = sklon(chisloZadach, ['задача', 'задачи', 'задач']);
  const zadGla = chisloZadach === 1 ? 'стояла такая задача' : 'стояли такие задачи';

  if (dlina === 'korotko') {
    const tekst = [
      `Тема моего проекта – «${t.n}».`,
      `Я выбрал её, потому что ${pochemu}`,
      `Моя цель – ${celText}`,
      `Я ${kak}`,
    ].join(' ');
    return ochistitTekst(tekst);
  }

  if (dlina === 'obychno') {
    const perZad = zadSpisok.map((z) => malBukva(z).replace(/\.$/, '')).join('; ');
    const tekst = [
      `Тема моего проекта – «${t.n}».`,
      `Я выбрал эту тему, потому что ${pochemu}`,
      `Главный вопрос работы: ${voprosText}`,
      `Цель моей работы – ${celText}`,
      `Для её достижения ${zadGla}: ${sTochkoy(perZad)}`,
      `В начале работы я предположил, что ${gipoteza}`,
      `Чтобы проверить это, я ${kak}`,
    ].join(' ');
    return ochistitTekst(tekst);
  }

  // podrobno
  const ab1 = `Тема моего проекта – «${t.n}». Я выбрал её, потому что ${pochemu} Меня заинтересовал вопрос: ${voprosText}`;
  const ab2 = `Цель моего проекта – ${celText} Чтобы достичь этой цели, передо мной ${zadGla} (${chisloZadach} ${zadSlovo}):`;
  const ab3 = zadSpisok.map((z, i) => `${i + 1}. ${z}`).join('\n');
  const ab4 = `Перед началом работы я выдвинул предположение: ${gipoteza}`;
  const ab5 = `В ходе работы я ${kak} В конце я покажу классу готовый результат: ${pokazatText}`;
  return ochistitTekst([ab1, ab2, ab3, ab4, ab5].join('\n\n'));
}

function ochistitTekst(s) {
  return String(s)
    .replace(/\u2014/g, '–')
    .replace(/\.{2,}/g, '.')
    .replace(/\?{2,}/g, '?')
    .replace(/,\./g, '.')
    .replace(/\s+\./g, '.')
    .replace(/[ \t]+/g, ' ')
    .replace(/ \n/g, '\n')
    .replace(/\n /g, '\n')
    .trim();
}

/** План по дням от даты начала до даты сдачи. */
export function planPoDnyam(tema, startInput, endInput) {
  const t = tema ?? TEMY[0];
  const d1 = parseDateInput(startInput) ?? new Date();
  let d2 = parseDateInput(endInput);
  const shagov = Array.isArray(t.plan) && t.plan.length ? t.plan : ['Выбрать тему', 'Собрать материал', 'Сделать работу', 'Отрепетировать речь'];
  if (!d2 || d2 < d1) {
    d2 = new Date(d1.getTime());
    d2.setDate(d2.getDate() + Math.max(2, shagov.length - 1));
  }
  const msDay = 86400000;
  const startMid = new Date(d1.getFullYear(), d1.getMonth(), d1.getDate());
  const endMid = new Date(d2.getFullYear(), d2.getMonth(), d2.getDate());
  const vseDni = Math.max(1, Math.round((endMid - startMid) / msDay) + 1);

  const stroki = [];
  for (let i = 0; i < shagov.length; i++) {
    const sdvig = shagov.length === 1 || vseDni === 1
      ? 0
      : Math.round((i * (vseDni - 1)) / (shagov.length - 1));
    const dt = new Date(startMid.getTime());
    dt.setDate(dt.getDate() + sdvig);
    stroki.push({
      nomer: i + 1,
      data: formatDateRu(dt),
      shag: shagov[i],
    });
  }
  return {
    tema: t,
    start: formatDateRu(startMid),
    konec: formatDateRu(endMid),
    vseDni,
    dniSlovo: sklon(vseDni, ['день', 'дня', 'дней']),
    stroki,
  };
}

/** Перенос строки по ширине w в мм для PT Sans. */
function razbitPdf(t, w, size, zhirno = false) {
  const st = [''];
  for (const sl of String(t).replace(/\u2014/g, '–').split(/\s+/).filter(Boolean)) {
    const p = `${st[st.length - 1]} ${sl}`.trim();
    if (st[st.length - 1] && shirina(p, size, zhirno) > w) st.push(sl);
    else st[st.length - 1] = p;
  }
  return st;
}

/** Элементы листа А4 для передачи в listyPdf (engine/list-pdf.js). Только русские буквы и простые знаки. */
export function listPlanPdf(tema, startInput, endInput, imya = '') {
  const pl = planPoDnyam(tema, startInput, endInput);
  const T = (t, x, y, size, o = {}) => ({ t: String(t).replace(/\u2014/g, '–'), x, y, size, ...o });
  const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
  const liniya = (x1, y1, x2, y2, lw = 0.3, c = '#222222') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
  const pole = (x, y, w, h, fill = 'none', lw = 0) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, ...(lw ? { stroke: '#222222', lw } : {}) });

  const out = [];
  const W_TXT = 172;
  const X0 = 19;

  out.push(T('Мой план проекта', 105, 19, 7.6));
  const podp = `${pl.tema.k} класс, ${IMENA_NAZVANIE[pl.tema.pr] ?? ''}, срок: ${pl.start} – ${pl.konec} (${pl.vseDni} ${pl.dniSlovo})`;
  out.push(T(podp, 105, 27, 4.1, { c: '#444444' }));

  let y = 37;
  if (String(imya).trim()) {
    out.push(levo(`Выполнил: ${String(imya).trim().slice(0, 40)}`, X0, y, 4.4, { zhirno: true }));
    y += 9;
  } else {
    out.push(levo('Имя и класс:', X0, y, 4.4, { zhirno: true }));
    out.push(liniya(X0 + 29, y + 1, X0 + W_TXT, y + 1, 0.25, '#888888'));
    y += 10;
  }

  // Рамка с темой и целью
  const nazvSt = razbitPdf(`Тема: ${pl.tema.n}`, W_TXT - 10, 4.6, true);
  const celSt = razbitPdf(`Цель: ${pl.tema.cel}`, W_TXT - 10, 4.2, false);
  const hBox = Math.max(24, (nazvSt.length + celSt.length) * 6.2 + 8);
  out.push(pole(X0, y, W_TXT, hBox, '#fff3c9', 0.35));
  let ty = y + 7.5;
  nazvSt.forEach((s) => { out.push(levo(s, X0 + 5, ty, 4.6, { zhirno: true })); ty += 6.2; });
  celSt.forEach((s) => { out.push(levo(s, X0 + 5, ty, 4.2)); ty += 6; });
  y += hBox + 9;

  // Таблица шагов по дням
  out.push(levo('Шаги до даты сдачи', X0, y, 4.8, { zhirno: true, c: '#b30062' }));
  y += 5;
  const colW = [11, 28, 113, 20]; // сумма = 172 мм
  const shapka = ['№', 'Дата', 'Что сделать', 'Готово'];
  out.push(pole(X0, y, W_TXT, 9, '#ffe27a', 0.4));
  let cx = X0;
  shapka.forEach((h, i) => {
    out.push(T(h, cx + colW[i] / 2, y + 6, 3.8, { zhirno: true }));
    cx += colW[i];
  });
  let qy = y + 9;
  for (const r of pl.stroki) {
    const ls = razbitPdf(r.shag, colW[2] - 6, 4.2, false);
    const rh = Math.max(12, ls.length * 5.8 + 5);
    out.push(pole(X0, qy, W_TXT, rh, r.nomer % 2 === 0 ? '#f6f3e8' : '#ffffff', 0.25));
    out.push(T(String(r.nomer), X0 + colW[0] / 2, qy + rh / 2 + 1.5, 4.2));
    out.push(T(r.data, X0 + colW[0] + colW[1] / 2, qy + rh / 2 + 1.5, 4.1));
    ls.forEach((s, idx) => {
      out.push(levo(s, X0 + colW[0] + colW[1] + 3, qy + 6 + idx * 5.8, 4.2));
    });
    // Квадратик для галочки
    const bx = X0 + colW[0] + colW[1] + colW[2] + (colW[3] - 6) / 2;
    const by = qy + (rh - 6) / 2;
    out.push(pole(bx, by, 6, 6, '#ffffff', 0.35));
    qy += rh;
  }
  cx = X0;
  for (const w of [...colW, 0]) {
    out.push(liniya(cx, y, cx, qy, 0.3));
    cx += w;
  }
  y = qy + 9;

  // Заметки и результат
  const rezSt = razbitPdf(`Что показать в конце: ${pl.tema.pokazat}`, W_TXT, 4.2);
  if (y + rezSt.length * 6 + 34 <= 283) {
    rezSt.forEach((s) => { out.push(levo(s, X0, y, 4.2)); y += 6; });
    y += 3;
    const trudSt = razbitPdf(`Совет: ${pl.tema.trudnost}`, W_TXT, 4.2);
    trudSt.forEach((s) => { out.push(levo(s, X0, y, 4.2, { c: '#444444' })); y += 6; });
    y += 5;
    out.push(levo('Мои заметки и вопросы учителю:', X0, y, 4.4, { zhirno: true }));
    y += 6;
    while (y <= 278) {
      out.push(liniya(X0, y, X0 + W_TXT, y, 0.2, '#999999'));
      y += 9;
    }
  }

  return [out];
}

export function voprosyCeli() {
  return VOPROSY_CZ.map((q) => ({ ...q, varianty: [...q.varianty] }));
}

export function proveritOtvetyCeli(q, idx) {
  const verno = Number(idx) === q.verno;
  return {
    verno,
    otvet: q.varianty[q.verno],
    razbor: q.razbor,
  };
}

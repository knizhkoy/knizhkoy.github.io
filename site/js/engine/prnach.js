// Общий движок страниц «Проекты 2, 3 и 4 класс»: подбор тем, сборка проекта из 6 листов А4 и проверка текстов.
import { shirina } from './shirina.js';
import { FORMATY, IMENA, KLASSY, OFORMLENIYA, PREDMETY, SROKI, SSYLKI } from './prnach-slova.js';
import { OBRAZCY_2, TEMY_2, VOPROSY_2 } from './prnach-slova-2.js';
import { OBRAZCY_3, TEMY_3, VOPROSY_3 } from './prnach-slova-3.js';
import { OBRAZCY_4, TEMY_4, VOPROSY_4 } from './prnach-slova-4.js';

export { FORMATY, IMENA, KLASSY, OFORMLENIYA, PREDMETY, SROKI, SSYLKI };

const BANK = {
  2: { temy: TEMY_2, obrazcy: OBRAZCY_2, voprosy: VOPROSY_2 },
  3: { temy: TEMY_3, obrazcy: OBRAZCY_3, voprosy: VOPROSY_3 },
  4: { temy: TEMY_4, obrazcy: OBRAZCY_4, voprosy: VOPROSY_4 },
};

export const normKlass = (k) => (BANK[Number(k)] ? Number(k) : 2);
export const temyKlassa = (k) => BANK[normKlass(k)].temy;
export const obrazcyKlassa = (k) => BANK[normKlass(k)].obrazcy;
export const voprosyKlassa = (k) => BANK[normKlass(k)].voprosy;

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function tochka(s) {
  let t = String(s ?? '').trim().replace(/\s+/g, ' ').replace(/\u2014/g, '–');
  t = t.replace(/\.{2,}/g, '.').replace(/([!?])\./g, '$1').replace(/\.([!?])/g, '$1');
  if (!t) return '';
  if (!/[.!?]$/.test(t)) t += '.';
  return t;
}

export function chistoeImya(raw, fallback = 'Коля') {
  const s = String(raw ?? '').replace(/[<>[\]{}]/g, '').replace(/\u2014/g, '–').replace(/\s+/g, ' ').trim();
  if (!s) return fallback;
  return s.length > 36 ? s.slice(0, 36).trim() : s;
}

export function chistyyKlass(raw, klass = 2) {
  const k = normKlass(klass);
  const s = String(raw ?? '').replace(/[<>[\]{}]/g, '').replace(/\u2014/g, '–').replace(/\s+/g, ' ').trim();
  if (!s) return `${k} «А»`;
  return s.length > 16 ? s.slice(0, 16).trim() : s;
}

export function chistyyTekst(raw, fallback = '', max = 260) {
  const s = String(raw ?? '').replace(/[<>]/g, '').replace(/\u2014/g, '–').replace(/\s+/g, ' ').trim();
  if (!s) return fallback;
  return s.length > max ? s.slice(0, max).trim() : s;
}

export function okonchanie(n, one, two, five) {
  const k = Math.abs(Math.trunc(Number(n) || 0)) % 100;
  if (k >= 11 && k <= 19) return five;
  const d = k % 10;
  if (d === 1) return one;
  if (d >= 2 && d <= 4) return two;
  return five;
}

export const dneySlovom = (n) => `${n} ${okonchanie(n, 'день', 'дня', 'дней')}`;
export const predmetImya = (id) => PREDMETY.find((p) => p.id === id)?.n ?? 'Разное';
export const formatImya = (id) => FORMATY.find((f) => f.id === id)?.n ?? 'Плакат';
export const srokImya = (id) => SROKI.find((s) => s.id === id)?.n ?? 'Выходные (2–3 дня)';
export const oformleniePoId = (id) => OFORMLENIYA.find((o) => o.id === id) ?? OFORMLENIYA[0];
export const temaPoId = (klass, id) => {
  const list = temyKlassa(klass);
  return list.find((t) => t.id === id) ?? list[0];
};

/** Подбор трёх лучших тем по предмету, сроку и формату итога. */
export function podborTem(klass, { predmet = 'vse', srok = 'vse', format = 'vse' } = {}) {
  const list = temyKlassa(klass);
  const scored = list.map((t, idx) => {
    let score = 0;
    if (predmet === 'vse' || t.predmet === predmet) score += 10;
    if (srok === 'vse' || t.srok === srok) score += 6;
    if (format === 'vse' || t.format === format) score += 5;
    if (srok !== 'vse') {
      const maxD = SROKI.find((s) => s.id === srok)?.max ?? 14;
      if (t.dney <= maxD) score += 2;
    }
    return { t, score, idx };
  });
  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return scored.slice(0, 3).map((x) => x.t);
}

/** Сборка объекта проекта для 6 листов А4 и предпросмотра. */
export function sobratProekt(klass, {
  temaId = '',
  imya = '',
  bukvaKlassa = '',
  cel = '',
  uznal = '',
  vyvod = '',
  istochniki = '',
  oformlenie = 'nebo',
  vidIssled = 'tablica',
} = {}) {
  const k = normKlass(klass);
  const tema = temaPoId(k, temaId);
  const cleanName = chistoeImya(imya, 'Имя ученика');
  const cleanClass = chistyyKlass(bukvaKlassa, k);
  const cleanCel = tochka(chistyyTekst(cel, tema.cel, 260));
  const cleanUznal = tochka(chistyyTekst(uznal, 'Я проверил главные факты, записал наблюдения и сравнил результаты.', 360));
  const cleanVyvod = tochka(chistyyTekst(vyvod, 'Цель проекта выполнена. Полученные результаты помогли ответить на главный вопрос работы.', 320));
  const cleanIst = chistyyTekst(istochniki, tema.istochnik, 260);
  const st = oformleniePoId(oformlenie);
  return {
    klass: k,
    tema,
    imya: cleanName,
    bukvaKlassa: cleanClass,
    cel: cleanCel,
    uznal: cleanUznal,
    vyvod: cleanVyvod,
    istochniki: cleanIst,
    oformlenie: st,
    vidIssled: vidIssled === 'foto' ? 'foto' : 'tablica',
    rech: `${cleanName}, ${cleanClass} класс. Проект «${tema.nazv}». Цель: ${cleanCel} Что узнал: ${cleanUznal} Вывод: ${cleanVyvod}`,
  };
}

/** Перенос строки с запасом ширины 8 % для аккуратной вёрстки SVG/PDF. */
export function razbitStroki(t, w, size, zhirno = false) {
  const clean = String(t ?? '').replace(/\u2014/g, '–').replace(/\s+/g, ' ').trim();
  if (!clean) return [''];
  const maxW = w * 0.92;
  const out = [''];
  for (const slovo of clean.split(' ')) {
    const cur = out[out.length - 1];
    const next = cur ? `${cur} ${slovo}` : slovo;
    if (cur && shirina(next, size, zhirno) > maxW) out.push(slovo);
    else out[out.length - 1] = next;
  }
  return out;
}

const pr = (x, y, w, h, fill = 'none', stroke = '', lw = 0) => ({
  d: `M${x} ${y}h${w}v${h}h${-w}Z`,
  m: [0, 0, 1],
  ...(fill && fill !== 'none' ? { fill } : {}),
  ...(stroke ? { stroke, lw } : {}),
});

const lin = (x1, y1, x2, y2, lw = 0.25, stroke = '#777777') => ({
  d: `M${x1} ${y1}L${x2} ${y2}`,
  m: [0, 0, 1],
  stroke,
  lw,
});

const txt = (t, x, y, size, o = {}) => ({
  t: String(t ?? '').replace(/\u2014/g, '–'),
  x,
  y,
  size,
  ...o,
});

const abzacList = (t, x, y, w, size, o = {}) => {
  const st = razbitStroki(t, w, size, Boolean(o.zhirno));
  const shag = o.shag ?? size * 1.48;
  return {
    items: st.map((s, i) => txt(s, x, y + i * shag, size, { sleva: true, ...o })),
    niz: y + st.length * shag,
  };
};

const karkas = (st, nomer, vsego, zag) => [
  pr(0, 0, 210, 297, '#ffffff'),
  pr(10, 10, 190, 270, st.fon, st.ramka, 0.8),
  pr(14, 14, 182, 22, st.polosa, st.ramka, 0.35),
  txt(zag, 105, 27.6, zag.length > 26 ? 5.6 : 6.6, { c: '#121212', zhirno: true }),
  txt(`Лист ${nomer} из ${vsego}`, 105, 275, 3.6, { c: '#555555' }),
];

/** Сборка 6 листов А4 в формате list.js: титул, цель и план, что я узнал, моё исследование, вывод, источники. */
export function listyProekta(proekt) {
  const st = proekt.oformlenie ?? OFORMLENIYA[0];
  const t = proekt.tema;

  // 1. Титульный лист
  const l1 = [
    pr(0, 0, 210, 297, '#ffffff'),
    pr(10, 10, 190, 270, st.fon, st.ramka, 1.0),
    pr(15, 15, 180, 260, '#ffffff', st.ramka, 0.35),
    pr(22, 26, 166, 20, st.polosa, st.ramka, 0.4),
    txt(`УЧЕБНЫЙ ПРОЕКТ · ${proekt.klass} КЛАСС`, 105, 38.5, 5.4, { c: st.akcent, zhirno: true }),
    txt(`Предмет: ${predmetImya(t.predmet)}`, 105, 58, 4.8, { c: '#444444' }),
    ...abzacList(t.nazv, 28, 92, 154, 7.6, { c: '#121212', zhirno: true, shag: 11.2 }).items,
    lin(40, 128, 170, 128, 0.6, st.ramka),
    ...abzacList(t.vopros, 28, 146, 154, 4.8, { c: '#333333', shag: 7.4 }).items,
    pr(28, 192, 154, 52, st.fon, st.ramka, 0.35),
    txt(`Автор: ${proekt.imya}`, 36, 207, 4.8, { sleva: true, c: '#121212', zhirno: true }),
    txt(`Класс: ${proekt.bukvaKlassa}`, 36, 219, 4.8, { sleva: true, c: '#121212', zhirno: true }),
    txt(`Формат: ${formatImya(t.format)} · Срок: ${dneySlovom(t.dney)}`, 36, 231, 4.4, { sleva: true, c: '#444444' }),
    txt('Лист 1 из 6', 105, 268, 3.8, { c: '#666666' }),
  ];

  // 2. Цель и план
  const l2 = karkas(st, 2, 6, 'Цель и план проекта');
  let y = 46;
  l2.push(txt('Главный вопрос проекта', 18, y, 4.8, { sleva: true, c: st.akcent, zhirno: true }));
  y += 7;
  const aV = abzacList(t.vopros, 18, y, 172, 4.4, { c: '#222222' });
  l2.push(...aV.items); y = aV.niz + 5;
  l2.push(txt('Цель проекта', 18, y, 4.8, { sleva: true, c: st.akcent, zhirno: true }));
  y += 7;
  const aC = abzacList(proekt.cel, 18, y, 172, 4.4, { c: '#222222' });
  l2.push(...aC.items); y = aC.niz + 5;
  l2.push(txt('Задачи', 18, y, 4.8, { sleva: true, c: st.akcent, zhirno: true }));
  y += 7;
  t.zadachi.forEach((z, i) => {
    const aZ = abzacList(`${i + 1}. ${z}`, 18, y, 172, 4.2, { c: '#222222' });
    l2.push(...aZ.items); y = aZ.niz + 2.2;
  });
  y += 4;
  l2.push(txt('План по шагам', 18, y, 4.8, { sleva: true, c: st.akcent, zhirno: true }));
  y += 7;
  t.shagi.forEach((sh, i) => {
    if (y > 258) return;
    l2.push(pr(18, y - 4, 5, 5, '#ffffff', st.ramka, 0.35));
    const aS = abzacList(`${i + 1}) ${sh}`, 26, y, 164, 4.2, { c: '#222222' });
    l2.push(...aS.items); y = aS.niz + 3.2;
  });

  // 3. Что я узнал
  const l3 = karkas(st, 3, 6, 'Что я узнал');
  y = 48;
  l3.push(txt('Мои главные открытия по теме', 18, y, 4.8, { sleva: true, c: st.akcent, zhirno: true }));
  y += 8;
  const aU = abzacList(proekt.uznal, 18, y, 172, 4.5, { c: '#222222', shag: 7.4 });
  l3.push(...aU.items); y = Math.max(aU.niz + 8, 96);
  l3.push(txt('Дополнительные факты, которые меня удивили:', 18, y, 4.6, { sleva: true, c: st.akcent, zhirno: true }));
  y += 10;
  for (let i = 0; i < 12; i++) {
    if (y + i * 11 > 260) break;
    l3.push(lin(18, y + i * 11, 192, y + i * 11, 0.25, '#888888'));
  }

  // 4. Моё исследование
  const l4 = karkas(st, 4, 6, 'Моё исследование');
  if (proekt.vidIssled === 'foto') {
    l4.push(txt('Приклей фотографию, рисунок или схему своей работы', 105, 48, 4.4, { c: '#444444' }));
    l4.push(pr(18, 56, 174, 150, '#ffffff', st.ramka, 0.5));
    l4.push(txt('Рамка для снимка, рисунка или чертежа', 105, 132, 4.6, { c: '#888888' }));
    l4.push(txt('Подпись к рисунку или снимку:', 18, 222, 4.6, { sleva: true, c: st.akcent, zhirno: true }));
    l4.push(lin(18, 236, 192, 236, 0.25, '#888888'));
    l4.push(lin(18, 248, 192, 248, 0.25, '#888888'));
    l4.push(lin(18, 260, 192, 260, 0.25, '#888888'));
  } else {
    l4.push(txt('Таблица наблюдений, замеров или опроса', 105, 48, 4.4, { c: '#444444' }));
    const colX = [18, 44, 108, 156, 192];
    const head = ['Дата / №', 'Что проверял', 'Результат', 'Заметка'];
    l4.push(pr(18, 56, 174, 11, st.polosa, '#222222', 0.35));
    head.forEach((h, i) => {
      l4.push(txt(h, (colX[i] + colX[i + 1]) / 2, 63, 4.0, { c: '#121212', zhirno: true }));
    });
    const rows = 9;
    const rh = 18;
    for (let r = 0; r <= rows; r++) {
      l4.push(lin(18, 67 + r * rh, 192, 67 + r * rh, 0.28, '#444444'));
    }
    colX.forEach((cx) => l4.push(lin(cx, 56, cx, 67 + rows * rh, 0.28, '#444444')));
    l4.push(txt('Итоговые числа и сравнение:', 18, 244, 4.6, { sleva: true, c: st.akcent, zhirno: true }));
    l4.push(lin(18, 254, 192, 254, 0.25, '#888888'));
    l4.push(lin(18, 265, 192, 265, 0.25, '#888888'));
  }

  // 5. Вывод
  const l5 = karkas(st, 5, 6, 'Вывод проекта');
  y = 48;
  l5.push(txt('Ответ на главный вопрос и мой итог', 18, y, 4.8, { sleva: true, c: st.akcent, zhirno: true }));
  y += 8;
  const aVyd = abzacList(proekt.vyvod, 18, y, 172, 4.5, { c: '#222222', shag: 7.4 });
  l5.push(...aVyd.items); y = Math.max(aVyd.niz + 10, 98);
  l5.push(txt('Что у меня получилось лучше всего:', 18, y, 4.6, { sleva: true, c: st.akcent, zhirno: true }));
  y += 10;
  for (let i = 0; i < 4; i++) l5.push(lin(18, y + i * 11, 192, y + i * 11, 0.25, '#888888'));
  y += 54;
  l5.push(txt('Что было трудно и как я справился:', 18, y, 4.6, { sleva: true, c: st.akcent, zhirno: true }));
  y += 10;
  for (let i = 0; i < 4; i++) l5.push(lin(18, y + i * 11, 192, y + i * 11, 0.25, '#888888'));
  y += 54;
  l5.push(txt('Кому я покажу готовый проект:', 18, y, 4.6, { sleva: true, c: st.akcent, zhirno: true }));
  l5.push(lin(18, y + 10, 192, y + 10, 0.25, '#888888'));

  // 6. Источники
  const l6 = karkas(st, 6, 6, 'Источники и помощники');
  y = 48;
  l6.push(txt('Откуда я брал факты для проекта', 18, y, 4.8, { sleva: true, c: st.akcent, zhirno: true }));
  y += 8;
  const aIst = abzacList(proekt.istochniki, 18, y, 172, 4.4, { c: '#222222', shag: 7.2 });
  l6.push(...aIst.items); y = Math.max(aIst.niz + 10, 86);
  const bloki = ['1. Книга, словарь или энциклопедия (автор, название):', '2. Наблюдение, опыт или опрос:', '3. Экскурсия, музей или беседа со взрослыми:', '4. Проверенный сайт (запиши название вместе со взрослым):'];
  bloki.forEach((b) => {
    if (y > 246) return;
    l6.push(txt(b, 18, y, 4.4, { sleva: true, c: st.akcent, zhirno: true }));
    l6.push(lin(18, y + 11, 192, y + 11, 0.25, '#888888'));
    l6.push(lin(18, y + 22, 192, y + 22, 0.25, '#888888'));
    y += 33;
  });
  l6.push(txt('Сдавая проект, проверь, что все 6 листов собраны по порядку.', 105, 258, 4.2, { c: '#444444' }));

  return [l1, l2, l3, l4, l5, l6];
}

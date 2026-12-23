// Титульный лист: что написать и где. Один расчёт для просмотра, PDF и Word.
// Размер букв — в пунктах, как в Word; места на листе — в миллиметрах.
import { shirina } from './shirina-times.js';

export const PT = 25.4 / 72; // пункт в миллиметрах
const STROKA = 1.149; // высота строки Times New Roman при одинарном интервале
const VERH_BUKV = 0.891;

/** ruk — как подписать руководителя, если человек не выбрал сам. */
export const RABOTY = {
  referat: { imya: 'Реферат' },
  doklad: { imya: 'Доклад' },
  soobshchenie: { imya: 'Сообщение' },
  proekt: { imya: 'Проект', ruk: 'Руководитель проекта' },
  'ind-proekt': { imya: 'Индивидуальный проект', ruk: 'Руководитель проекта' },
  issledovanie: { imya: 'Исследовательская работа', ruk: 'Руководитель' },
  tvorcheskaya: { imya: 'Творческая работа' },
  kontrolnaya: { imya: 'Контрольная работа' },
  kursovaya: { imya: 'Курсовая работа', ruk: 'Научный руководитель' },
  praktika: { imya: 'Отчёт по практике', ruk: 'Руководитель практики' },
};

/** polya — левое, правое, верхнее, нижнее. linii — линии рамки: отступ от края листа и толщина, в пунктах; word — та же рамка в Word. */
export const OFORMLENIE = {
  strogiy: { polya: [30, 15, 20, 20], linii: [] },
  tonkaya: { polya: [25, 25, 22, 22], linii: [[28, 1.5]], word: ['single', 12] },
  dvoynaya: { polya: [25, 25, 22, 22], linii: [[26.25, 0.75], [28.5, 0.75]], word: ['double', 6] },
  tolstaya: { polya: [25, 25, 22, 22], linii: [[25.5, 3], [29.25, 0.75]], word: ['thickThinSmallGap', 24] },
};
export const CVETA = { chyornyy: '000000', siniy: '1F4E9E', zelyonyy: '1F6B45', bordovyy: '8C1C3A' };

const ROD = { m: ['Выполнил', 'ученик', 'студент'], zh: ['Выполнила', 'ученица', 'студентка'], mn: ['Выполнили', 'ученики', 'студенты'] };
const NBSP = '\u00a0';

/** Инициалы держим вместе и с фамилией, номер — со знаком №, короткие предлоги — со следующим словом. */
export const skleit = (s) => s.trim().replace(/[ \t]+/g, ' ')
  .replace(/(\p{Lu}\.) (?=\p{Lu})/gu, `$1${NBSP}`)
  .replace(/ (?=\p{Lu}\.(?:[ \u00a0]?\p{Lu}\.)?(?:$|[\s,]))/gu, NBSP)
  .replace(/(№|групп[аы]) (?=\S)/g, `$1${NBSP}`)
  .replace(/(^|[ \u00a0(«])(\p{L}{1,2}) (?=\S)/gu, `$1$2${NBSP}`);

/** «История» → «истории», «Окружающий мир» → «окружающему миру». Сложное название не склоняем: null. */
export function komuPredmet(nazvanie) {
  const slova = nazvanie.trim().split(/\s+/);
  if (!nazvanie.trim() || slova.length > 4 || /[,(«]|\sи\s/.test(nazvanie)) return null;
  if (/^[А-ЯЁ]{2,5}$/.test(slova[0])) return slova.join(' '); // ОБЖ, ИЗО, МХК
  const out = [];
  let bylo = false; // существительное уже просклоняли: «истории России»
  for (const s of slova) {
    if (bylo) { out.push(s); continue; }
    const w = s.toLowerCase();
    const p = [[/([жшщч])ий$/, '$1ему'], [/(ий|ый|ой)$/, 'ому'], [/ая$/, 'ой'], [/яя$/, 'ей'], [/ое$/, 'ому'], [/ее$/, 'ему']].find(([r]) => r.test(w));
    if (p && slova.length > 1) { out.push(w.replace(p[0], p[1]).replace(/([жшщч])ой$/, '$1ей')); continue; }
    const n = [[/ия$/, 'ии'], [/а$/, 'е'], [/ие$/, 'ию'], [/ье$/, 'ью'], [/о$/, 'у'], [/([бвгджзклмнпрстфхцчшщ])$/, '$1у']].find(([r]) => r.test(w));
    if (!n) return null;
    out.push(w.replace(n[0], n[1]));
    bylo = true;
  }
  return bylo ? out.join(' ') : null;
}

/** «8а», «8 А», «8 «А» класс» → «8 «А» класса»; непонятное оставляем как есть. */
export function vKlasse(s) {
  const m = s.trim().match(/^(\d{1,2})[\s-]*[«"„]?\s*([а-яё])?\s*[»"“]?(?:\s+класса?)?$/i);
  return m && Number(m[1]) <= 12 ? `${m[1]}${m[2] ? `${NBSP}«${m[2].toUpperCase()}»` : ''} класса` : s.trim();
}
const vGruppe = (s) => (/групп|курс|класс/i.test(s) ? s.trim() : `группы ${s.trim()}`);
const vKavychkah = (s) => { const t = s.trim().replace(/\s+/g, ' ').replace(/[.\s]+$/, ''); return !t || /^[«"„]/.test(t) ? t : `«${t.replace(/"([^"]+)"/g, '„$1“').replace(/«([^»]+)»/g, '„$1“')}»`; };
const strok = (s = '') => s.split('\n').map((x) => x.trim()).filter(Boolean);

/** Четыре места на листе: сверху, посередине, справа и внизу. Абзац: t — текст, r — размер, b — жирный, do — отступ сверху, пунктов. Пустое поле с листа исчезает. */
export function abzacy(d) {
  const rabota = RABOTY[d.vid] ?? RABOTY.referat;
  const vuz = d.gde === 'kolledzh';
  const imya = (d.svoyVid?.trim() || rabota.imya).toUpperCase();
  const predmet = (d.predmet ?? '').trim();
  const kakPredmet = !predmet ? '' : /^по /i.test(predmet) ? predmet : vuz ? `по дисциплине ${vKavychkah(predmet)}` : komuPredmet(predmet) ? `по ${komuPredmet(predmet)}` : `по предмету ${vKavychkah(predmet)}`;
  const tema = vKavychkah(d.tema ?? '');
  const [vypolnil, uchenik, student] = ROD[d.rod] ?? ROD.m;
  const kto = strok(d.kto);
  const klass = (d.klass ?? '').trim();
  const uchitel = strok(d.uchitel);
  const podpis = d.podpis || rabota.ruk || (vuz ? 'Преподаватель' : 'Учитель');
  const r14 = (t, sverhu = 0) => ({ t: skleit(t), r: 14, do: sverhu });
  return {
    verh: strok(d.shkola).map((t) => r14(t)),
    centr: [
      { t: imya, r: imya.length > 18 ? 22 : 26, b: true, do: 0 },
      ...(kakPredmet ? [{ t: skleit(kakPredmet), r: 16, do: 10 }] : []),
      ...(tema ? [{ t: 'на тему:', r: 16, do: 10 }, { t: skleit(tema), r: tema.length > 90 ? 18 : 20, b: true, do: 6 }] : []),
    ],
    sprava: [
      ...(kto.length ? [r14(`${vypolnil}:${klass ? ` ${vuz ? student : uchenik} ${vuz ? vGruppe(klass) : vKlasse(klass)}` : ''}`), ...kto.map((t) => r14(t))] : []),
      ...(uchitel.length ? [r14(`${podpis}:`, kto.length ? 14 : 0), ...uchitel.map((t) => r14(t))] : []),
    ],
    niz: [d.gorod, d.god].some((x) => x?.trim()) ? [r14([d.gorod, d.god].map((x) => (x ?? '').trim()).filter(Boolean).join(' '))] : [],
  };
}

/** Высота четырёх мест на листе (мм) и отступ правого столбика от левого поля. */
export function mesta(oform) {
  const [l, p, v, n] = OFORMLENIE[oform].polya;
  const vsego = 297 - v - n - 2; // 2 мм — запас под пустой абзац после таблицы в Word
  return { l, v, w: 210 - l - p, vysoty: [68, vsego - 68 - 74 - 28, 74, 28], sprava: 80 };
}

/** Строки абзаца не шире w (мм) — как их перенесёт Word. */
export function perenesti({ t, r, b }, w) {
  const out = [];
  for (const slovo of t.split(' ')) {
    const last = out.at(-1);
    if (last !== undefined && shirina(`${last} ${slovo}`, r * PT, b) <= w) out[out.length - 1] = `${last} ${slovo}`;
    else out.push(slovo);
  }
  return out;
}

/** Все строки листа: { t, x, y, size, b, w } в мм, x — левый край строки, y — нижняя линия букв. */
export function razlozhit(d, oform = 'strogiy') {
  const a = abzacy(d);
  const m = mesta(oform);
  const out = [];
  let y0 = m.v;
  for (const [i, k] of ['verh', 'centr', 'sprava', 'niz'].entries()) {
    const sdvig = k === 'sprava' ? m.sprava : 0;
    const w = m.w - sdvig;
    const stroki = a[k].flatMap((p) => perenesti(p, w).map((t, n) => ({ ...p, t, do: n ? 0 : p.do })));
    const h = stroki.reduce((s, p) => s + (p.do + p.r * STROKA) * PT, 0);
    let y = y0 + { verh: 0, centr: (m.vysoty[i] - h) / 2, sprava: (m.vysoty[i] - h) / 2, niz: m.vysoty[i] - h }[k];
    for (const p of stroki) {
      const size = p.r * PT;
      const dl = shirina(p.t, size, p.b);
      out.push({ t: p.t, x: k === 'sprava' ? m.l + sdvig : m.l + (w - dl) / 2, y: y + p.do * PT + size * VERH_BUKV, size, b: p.b, w: dl });
      y += p.do * PT + size * STROKA;
    }
    y0 += m.vysoty[i];
  }
  return out;
}

/** Линии рамки: прямоугольники { x, y, w, h, tolshchina } в мм. */
export const ramka = (oform) => OFORMLENIE[oform].linii.map(([otstup, t]) => ({ x: otstup * PT, y: otstup * PT, w: 210 - 2 * otstup * PT, h: 297 - 2 * otstup * PT, tolshchina: t * PT }));

// Общая раскладка печатных листов А4 и PDF для контрольных работ 5 и 6 классов.
// Используется и на странице (через list-pdf.js), и в scripts/lib/konr56-nabor.mjs.
import { shirina } from './shirina.js';
import { nerazryv } from './schet.js';

const OTV = '#b30062';
const INK = '#222222';
const MUTED = '#444444';
const SHIR_TEXT = 180;
const KEGL = 4.6; // мельче этого на листах ничего нет
const SHAG_REH = 7.4; // шаг линеек для решения
const NIZ_RABOTY = 275; // ниже – только строка самопроверки на 281 мм
const NIZ_OTVETOV = 258; // ниже – рамка с критериями до 278 мм

const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, c: INK, ...o });
const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
const lin = (x1, y1, x2, y2, lw = 0.25, c = '#888888') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const rectEl = (x, y, w, h, fill = 'none', stroke = INK, lw = 0.3) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, stroke, lw });

/** Перенос по словам с запасом 6 % к расчётной ширине PT Sans. */
export function razbit(text, w, size, zhirno = false) {
  const out = [];
  for (const para of String(text ?? '').split('\n')) {
    let cur = '';
    for (const word of para.split(/ +/).filter(Boolean)) {
      const next = cur ? `${cur} ${word}` : word;
      if (cur && shirina(next, size, zhirno) * 1.06 > w) { out.push(cur); cur = word; } else cur = next;
    }
    if (cur) out.push(cur);
  }
  return out;
}

const chistka = (s) => nerazryv(String(s ?? '').replace(/см²/g, 'кв.\u00a0см').replace(/см³/g, 'куб.\u00a0см'));

/** Абзац: { chasti, niz } – относительно строки y = 0. */
function abzac(text, x, w, size, o = {}) {
  const shag = o.shag ?? size * 1.25;
  const lines = razbit(chistka(text), w, size, Boolean(o.zhirno));
  return {
    chasti: lines.map((s, i) => levo(s, x, i * shag, size, { ...(o.zhirno ? { zhirno: true } : {}), ...(o.c ? { c: o.c } : {}) })),
    niz: lines.length * shag,
  };
}

const sdvig = (chasti, dy) => chasti.map((el) => ({ ...el, y: el.y + dy }));

/** Чертёж к заданию справа от линеек: { chasti, vys }. */
function chertezh(geom, y) {
  if (geom.tip === 'pryam') {
    const x = 148; const w = 30; const h = 16;
    return {
      chasti: [
        rectEl(x, y, w, h, '#fff3c9', INK, 0.35),
        T(`${geom.a} см`, x + w / 2, y + h + 5.5, KEGL),
        levo(`${geom.b} см`, x + w + 2, y + h / 2 + 1.6, KEGL),
      ],
      vys: h + 7,
    };
  }
  const cx = 170; const cy = y + 22; const s = 4;
  const chasti = [];
  for (let i = -5; i <= 5; i += 1) {
    chasti.push(lin(cx + i * s, cy - 20, cx + i * s, cy + 20, 0.15, '#cccccc'), lin(cx - 20, cy + i * s, cx + 20, cy + i * s, 0.15, '#cccccc'));
  }
  chasti.push(lin(cx - 22, cy, cx + 22, cy, 0.4, INK), lin(cx, cy - 22, cx, cy + 22, 0.4, INK));
  chasti.push(levo('x', cx + 23, cy + 1.4, KEGL), levo('y', cx + 1.5, cy - 19, KEGL), levo('1', cx + s - 1, cy + 4.6, KEGL), levo('0', cx - 3.4, cy + 4.6, KEGL));
  const px = cx + geom.x * s; const py = cy - geom.y * s;
  chasti.push({ d: `M${px - 1.1} ${py}a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0Z`, m: [0, 0, 1], fill: OTV });
  chasti.push(levo('A', px + 1.5, py - 1.5, KEGL, { zhirno: true, c: OTV }));
  return { chasti, vys: 45 };
}

const CHETV = { q1: '1 четверть', q2: '2 четверть', q3: '3 четверть', q4: '4 четверть', h1: '1 полугодие', god: 'за год' };

function shapka(rabota, otvety, nomer, vsego, podpis) {
  const pr = rabota.predmet === 'math' ? 'Математика' : 'Русский язык';
  const zag = `${rabota.klass} класс · ${pr} · ${CHETV[rabota.chetvert]}${otvety ? ': ответы' : ''}${vsego > 1 ? `, лист ${nomer}` : ''}`;
  return [
    T(zag, 105, 17, shirina(zag, 6.2, true) > 176 ? 5.4 : 6.2, { zhirno: true }),
    T(`Вариант ${rabota.variant}. ${podpis}`, 105, 24, KEGL, { c: MUTED }),
  ];
}

const imyaData = () => [
  levo('Имя', 14, 33, KEGL),
  lin(25, 34, 118, 34, 0.3, MUTED),
  levo('Дата', 126, 33, KEGL),
  lin(139, 34, 196, 34, 0.3, MUTED),
];

/** Разбить блоки по порядку на n листов так, чтобы самый полный лист был как можно ниже; null, если не входят. */
function podelit(vys, n, mesto) {
  const summa = (a, b) => vys.slice(a, b).reduce((s, v) => s + v, 0);
  if (n === 1) return summa(0, vys.length) <= mesto(0) ? [[0, vys.length]] : null;
  let luchshiy = null;
  const idti = (ot, k, chasti, hudshiy) => {
    if (k === n - 1) {
      const p = summa(ot, vys.length);
      if (p > mesto(k)) return;
      const h = Math.max(hudshiy, p);
      if (!luchshiy || h < luchshiy.h) luchshiy = { h, chasti: [...chasti, [ot, vys.length]] };
      return;
    }
    for (let b = ot + 1; b <= vys.length - (n - k - 1); b += 1) {
      const p = summa(ot, b);
      if (p > mesto(k)) break;
      idti(b, k + 1, [...chasti, [ot, b]], Math.max(hudshiy, p));
    }
  };
  idti(0, 0, [], 0);
  return luchshiy?.chasti ?? null;
}

function listyRaboty(rabota) {
  const d = rabota.diktant;
  const blocks = rabota.zadaniya.map((z, i) => ({
    z,
    q: abzac(`${i + 1}. ${z.vopros}`, 14, SHIR_TEXT, 4.7, { zhirno: true, shag: 6 }),
    strok: Math.max(1, Math.min(3, z.strok || 2)),
  }));

  const blok = (b, y, strok) => {
    const chasti = sdvig(b.q.chasti, y);
    let niz = b.q.niz + 2 + (strok - 1) * SHAG_REH + 9;
    let pravo = 196;
    if (b.z.geom) {
      const g = chertezh(b.z.geom, y + b.q.niz - 3);
      chasti.push(...g.chasti);
      niz = Math.max(niz, b.q.niz + g.vys + 2);
      pravo = 138;
    }
    for (let k = 0; k < strok; k += 1) {
      const ly = y + b.q.niz + 2 + k * SHAG_REH;
      chasti.push(lin(18, ly, pravo, ly, 0.22));
    }
    return { chasti, niz };
  };

  // с диктантом задания начинаются со второго листа, без него – сразу под именем
  const verh = (i) => (d || i ? 34 : 43);
  const mesto = (i) => NIZ_RABOTY - verh(i);
  const vysoty = (max) => blocks.map((b) => blok(b, 0, Math.min(max, b.strok)).niz);

  let max = 3;
  let plan = null;
  for (const m of [3, 2]) {
    plan = podelit(vysoty(m), 1, mesto);
    if (plan) { max = m; break; }
  }
  for (let n = 2; !plan; n += 1) plan = podelit(vysoty(3), n, mesto);

  const vsego = plan.length + (d ? 1 : 0);
  const out = [];
  if (d) {
    const list = [...shapka(rabota, false, 1, vsego, 'Сначала пиши диктант'), ...imyaData(), levo('Диктант', 14, 43, KEGL, { zhirno: true })];
    for (let y = 53; y <= NIZ_RABOTY; y += 9) list.push(lin(14, y, 196, y, 0.22));
    out.push(list);
  }
  plan.forEach(([a, b], i) => {
    const group = blocks.slice(a, b);
    const stroki = group.map((g) => Math.min(max, g.strok));
    const vys = () => group.reduce((s, g, k) => s + blok(g, 0, stroki[k]).niz, 0);
    // свободное место отдаём под решение: по строке каждому заданию по очереди
    for (let k = 0, mimo = 0; mimo < group.length; k = (k + 1) % group.length) {
      stroki[k] += 1;
      if (stroki[k] > 9 || vys() > mesto(i)) { stroki[k] -= 1; mimo += 1; } else mimo = 0;
    }
    const nomer = out.length + 1;
    const list = [...shapka(rabota, false, nomer, vsego, d ? 'Выполни задания по тексту' : 'Реши задания и запиши ответы')];
    if (!d && !i) list.push(...imyaData());
    let y = verh(i) + 2;
    group.forEach((g, k) => {
      const r = blok(g, y, stroki[k]);
      list.push(...r.chasti);
      y += r.niz;
    });
    out.push(list);
  });

  const proverka = rabota.predmet === 'math'
    ? 'Проверь: записаны ли действия и единицы, верны ли знаки.'
    : 'Проверь: нет ли пропущенных букв и знаков препинания.';
  out.forEach((list) => list.push(levo(proverka, 14, 281, KEGL, { c: MUTED })));
  return out;
}

function listyOtvetov(rabota) {
  const d = rabota.diktant;
  const dikt = d && abzac(`Текст диктанта «${d.nazv}» (${d.slov}\u00a0слов), читает взрослый. ${d.tekst}`, 18, 174, KEGL, { shag: 5.7 });
  const sobrat = (sVoprosami) => rabota.zadaniya.map((z, i) => {
    const chasti = [];
    let y = 0;
    const polozhit = (a, posle = 0) => { chasti.push(...sdvig(a.chasti, y)); y += a.niz + posle; };
    if (sVoprosami) polozhit(abzac(`${i + 1}. ${z.vopros}`, 14, SHIR_TEXT, KEGL, { zhirno: true, shag: 5.7 }));
    const b = z.bally;
    polozhit(abzac(`${sVoprosami ? '' : `${i + 1}. `}Ответ: ${z.otvet} (${b}\u00a0б.)`, sVoprosami ? 18 : 14, 176, KEGL, { zhirno: true, c: OTV, shag: 5.7 }));
    polozhit(abzac(z.razbor, 18, 176, KEGL, { c: '#333333', shag: 5.5 }), 1.5);
    return { chasti, vys: y };
  });

  const verh = (i) => 34 + (!i && dikt ? dikt.niz + 8 : 0);
  const mesto = (i) => NIZ_OTVETOV - verh(i);
  // сначала – с условиями на одном листе, затем без условий, и только потом на двух листах
  let blocks = sobrat(true);
  let plan = podelit(blocks.map((b) => b.vys), 1, mesto);
  if (!plan) {
    blocks = sobrat(false);
    for (let n = 1; !plan; n += 1) plan = podelit(blocks.map((b) => b.vys), n, mesto);
  }

  const n = rabota.maxBally;
  const ballov = n % 10 === 1 && n % 100 !== 11 ? 'балл' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'балла' : 'баллов');

  return plan.map(([a, b], i) => {
    const list = [...shapka(rabota, true, i + 1, plan.length, 'Примерно: от 90% – «5», от 70% – «4», от 50% – «3»')];
    if (!i && dikt) {
      list.push(rectEl(14, 30, 182, dikt.niz + 4, '#fffdf3', INK, 0.35), ...sdvig(dikt.chasti, 36));
    }
    const group = blocks.slice(a, b);
    const svob = mesto(i) - group.reduce((s, g) => s + g.vys, 0);
    const zazor = Math.min(9, svob / group.length);
    let y = verh(i) + 4;
    group.forEach((g) => {
      list.push(...sdvig(g.chasti, y));
      y += g.vys + zazor;
    });
    list.push(
      rectEl(14, 261, 182, 17, '#fffdf3'),
      levo('Критерии оценки (ориентир). Отметку ставит школа.', 18, 267.5, KEGL, { zhirno: true, c: OTV }),
      levo(`Всего заданий: ${rabota.zadaniya.length}. Максимум: ${n} ${ballov}.`, 18, 274, KEGL, { c: '#333333' }),
    );
    return list;
  });
}

/** Листы работы или ответов: массив страниц, каждая – массив элементов для list.js и list-pdf.js. */
export function rabotaVListy(rabota, otvety = false) {
  return otvety ? listyOtvetov(rabota) : listyRaboty(rabota);
}

/** Собирает и (если передан savePdf) сохраняет PDF контрольной работы. */
export async function skachatRabotuPdf(rabota, otvety, { listyPdf, shrift, savePdf } = {}) {
  if (!listyPdf) throw new Error('Не передана функция listyPdf');
  const pages = rabotaVListy(rabota, otvety);
  const bytes = await listyPdf(pages, shrift, rabota.nazv);
  const name = `konr56-${rabota.klass}kl-${rabota.predmet}-${rabota.chetvert}-v${rabota.variant}${otvety ? '-otvety' : ''}.pdf`;
  if (typeof savePdf === 'function') {
    await savePdf(bytes, name);
  }
  return { bytes, name, pagesCount: pages.length };
}

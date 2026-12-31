// Раскладка печатных листов А4 и сборка PDF для самостоятельных работ 2–4 классов.
// Два варианта на лист с линией разреза, если помещаются; иначе вариант на целый лист с местом для решения.
import { shirina } from './shirina.js';

const OTV = '#b30062';
const INK = '#222222';
const MUTED = '#444444';
const LINE = '#777777';
const GRID = '#bbbbbb';
/** Самый мелкий кегль на листе, мм. */
const MIN = 4.6;
const X = 14;
const W = 182; // ширина рамки: от 12 до 194
const PRAVO = 190;
const VERH = 12;
const NIZ = 281;
const PODVAL = 'Проверь вычисления и знаки перед тем, как сдать работу.';
const PODVAL_RUS = 'Перечитай ответы и проверь каждое слово.';
const CHETV = { q1: '1 четверть', q2: '2 четверть', q3: '3 четверть', q4: '4 четверть' };

const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, c: INK, ...o });
const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
const lin = (x1, y1, x2, y2, lw = 0.25, c = LINE) => ({
  d: `M${x1} ${y1}L${x2} ${y2}`,
  m: [0, 0, 1],
  stroke: c,
  lw,
});
const ramka = (y1, y2) => ({ d: `M12 ${y1}h${W}v${y2 - y1}h${-W}Z`, m: [0, 0, 1], fill: '#ffffff', stroke: INK, lw: 0.3 });

function razrez(y) {
  const out = [];
  for (let x = 10; x < 196; x += 5) out.push(lin(x, y, x + 2.8, y, 0.25, '#999999'));
  return out;
}

/** Перенос по словам с запасом 6 % к ширине PT Sans. */
export function razbit(text, w, size, zhirno = false) {
  const out = [];
  for (const para of String(text ?? '').split('\n')) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    let cur = '';
    for (const word of words) {
      const next = cur ? `${cur} ${word}` : word;
      if (cur && shirina(next, size, zhirno) * 1.06 > w) {
        out.push(cur);
        cur = word;
      } else {
        cur = next;
      }
    }
    if (cur) out.push(cur);
  }
  return out;
}

/** Абзац: yTop – верх блока, возвращает элементы и низ блока. */
function abzac(text, x, yTop, w, size, o = {}) {
  const shag = size * 1.22;
  const lines = razbit(text, w, size, Boolean(o.zhirno));
  return {
    chasti: lines.map((s, i) => levo(s, x, yTop + size * 0.95 + i * shag, size, o)),
    niz: yTop + lines.length * shag,
  };
}

/** Варианты ответа в строку, с переносом по ширине. */
function vybor(varianty, x, yTop, w, size) {
  const chasti = [];
  let cx = x;
  let y = yTop;
  varianty.forEach((v, i) => {
    const s = `${'абвгдежз'[i]}) ${v}`;
    const sh = shirina(s, size) * 1.06;
    if (cx > x && cx + sh > x + w) { cx = x; y += size * 1.25; }
    if (sh > w) {
      const a = abzac(s, x, y, w, size);
      chasti.push(...a.chasti);
      y = a.niz - size * 1.22;
      cx = x + w;
    } else {
      chasti.push(levo(s, cx, y + size * 0.95, size));
      cx += sh + 9;
    }
  });
  return { chasti, niz: y + size * 1.22 };
}

/** Шапка блока. Возвращает элементы и место, где начинаются задания. */
function shapka(rabota, nomer, y1, otvety, size) {
  const out = [levo(`${rabota.klass} класс · ${rabota.predmetNazv} · Вариант ${nomer}${otvety ? ' · ответы' : ''}`, X + 1, y1 + 6.6, 5.4, { zhirno: true })];
  const tema = abzac(`Тема: ${rabota.temaNazv} (${CHETV[rabota.chetvert] || ''})`, X + 1, y1 + 8.4, PRAVO - X - 2, size, { c: MUTED });
  out.push(...tema.chasti);
  let y = tema.niz + 1.2;
  if (!otvety) {
    out.push(
      levo('Имя', X + 1, y + 4.8, size),
      lin(X + 12, y + 5.6, X + 108, y + 5.6, 0.25, MUTED),
      levo('Дата', X + 114, y + 4.8, size),
      lin(X + 127, y + 5.6, PRAVO, y + 5.6, 0.25, MUTED),
    );
    y += 8.4;
  }
  return { out, y };
}

/** Задания варианта по блокам: каждый блок строится от нуля и потом сдвигается. */
function zadaniya(variant, otvety, size) {
  return variant.zadaniya.map((z, idx) => {
    const nom = `${idx + 1}${z.zvezdochka ? ' *' : ''}. `;
    const chasti = [];
    let y = 0;
    const q = abzac(`${nom}${z.vopros}`, X + 1, y, PRAVO - X - 2, size, { zhirno: !otvety });
    chasti.push(...q.chasti);
    y = q.niz;
    if (otvety) {
      const a = abzac(`Ответ: ${z.otvet} (${z.bally === 1 ? '1 балл' : `${z.bally} балла`}). ${z.razbor}`, X + 7, y, PRAVO - X - 8, size, { c: OTV });
      chasti.push(...a.chasti);
      y = a.niz + 0.8;
    } else {
      if (z.varianty?.length) {
        const v = vybor(z.varianty, X + 7, y + 0.4, PRAVO - X - 8, size);
        chasti.push(...v.chasti);
        y = v.niz;
      }
    }
    return { chasti, h: y };
  });
}

const sdvig = (els, dy) => els.map((e) => (e.d
  ? { ...e, m: [e.m[0], e.m[1] + dy, e.m[2]] }
  : { ...e, y: e.y + dy }));

/** Один вариант в прямоугольнике y1..y2. Возвращает null, если не помещается. */
function blok(rabota, variant, y1, y2, otvety, size) {
  const sh = shapka(rabota, variant.nomer, y1, otvety, size);
  const zad = zadaniya(variant, otvety, size);
  const otvetH = otvety ? 0.4 : 7.2; // строка «Ответ:»
  const podval = abzac(
    otvety
      ? `Всего ${variant.maxBally} баллов. Всё верно – «5», 4 задания – «4», 3 задания – «3».`
      : (rabota.predmet === 'rus' ? PODVAL_RUS : PODVAL),
    X + 1, 0, PRAVO - X - 2, size, { c: MUTED },
  );
  const yPod = y2 - podval.niz - 1.4;
  const nuzhno = zad.reduce((s, z) => s + z.h + otvetH, 0);
  const zapas = yPod - sh.y - nuzhno;
  if (zapas < 0) return null;
  const dobavka = Math.min(zapas / zad.length, 45);
  const out = [ramka(y1, y2), ...sh.out];
  let y = sh.y;
  for (const z of zad) {
    out.push(...sdvig(z.chasti, y));
    y += z.h;
    if (!otvety) {
      // Свободная высота уходит на линейки для решения.
      for (let dy = 8; dy <= dobavka; dy += 8) out.push(lin(X + 7, y + dy, PRAVO, y + dy, 0.2, GRID));
      y += dobavka;
      out.push(levo('Ответ:', X + 7, y + 5.4, size, { c: MUTED }), lin(X + 24, y + 6, PRAVO, y + 6, 0.22, '#888888'));
    } else {
      y += Math.min(dobavka, 4);
    }
    y += otvetH;
  }
  out.push(...sdvig(podval.chasti, yPod));
  return out;
}

/**
 * Раскладывает работу по листам А4: два варианта на лист с линией разреза,
 * а если не помещаются – по варианту на лист. Возвращает массив страниц для list.js / list-pdf.js.
 */
export function rabotaVListy(rabota, otvety = false) {
  const vars = rabota.varianti || [];
  const pages = [];
  const celyj = (v) => {
    for (const size of [5, MIN]) {
      const b = blok(rabota, v, VERH, NIZ, otvety, size);
      if (b) return b;
    }
    throw new Error(`Вариант не помещается на лист: ${rabota.tema}`);
  };
  for (let i = 0; i < vars.length; i += 2) {
    const [v1, v2] = [vars[i], vars[i + 1]];
    if (!v2) { pages.push(celyj(v1)); continue; }
    const top = blok(rabota, v1, VERH, 145.5, otvety, MIN);
    const bot = blok(rabota, v2, 151.5, NIZ, otvety, MIN);
    if (top && bot) pages.push([...top, ...razrez(148.5), ...bot]);
    else pages.push(celyj(v1), celyj(v2));
  }
  return pages;
}

/**
 * Собирает и сохраняет PDF самостоятельной работы прямо на странице (через list-pdf.js).
 * near – нажатая кнопка: на iPhone рядом с ней появляется ссылка на файл.
 */
export async function skachatRabotuPdf(rabota, otvety, { listyPdf, shrift, savePdf, near } = {}) {
  if (!listyPdf) throw new Error('Не передана функция listyPdf');
  const pages = rabotaVListy(rabota, otvety);
  const bytes = await listyPdf(pages, shrift, rabota.nazv);
  const name = `samkl-${rabota.klass}kl-${rabota.tema}-${rabota.varianti.length}v${otvety ? '-otvety' : ''}.pdf`;
  if (typeof savePdf === 'function') {
    await savePdf(bytes, name, near);
  }
  return { bytes, name, pagesCount: pages.length };
}

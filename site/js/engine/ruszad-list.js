// Листы А4 для страниц «Задания по русскому языку»: одни и те же для готовых листов и для PDF со страницы.
import { shirina } from './shirina.js';
import { BUKVY, temy, vybratNabor, zadaniya, otvetText } from './ruszad.js';

export const OTV = '#b30062';
const NIZ = 281;
const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
const lin = (x1, y1, x2, y2, lw = 0.25, c = '#888') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const ramka = (x, y, w, h, fill = '#fffdf3') => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, stroke: '#bbb', lw: 0.3 });
const shir = (t, size, zh) => shirina(t, size, zh) * 1.06;

const razbit = (t, w, size, zh) => {
  const st = [];
  for (const s of String(t).split(/ (?!–)/)) {
    const p = st.length ? `${st[st.length - 1]} ${s}` : s;
    if (st.length && shir(p, size, zh) <= w) st[st.length - 1] = p;
    else st.push(s);
  }
  return st;
};
/** Кусок листа: chasti(y) рисует его от верхнего края y, h – высота. */
const abzac = (t, x, w, size, o = {}) => {
  const st = razbit(t, w, size, o.zhirno);
  const shag = size * 1.32;
  return { h: st.length * shag, chasti: (y) => st.map((s, i) => levo(s, x, y + size * 0.95 + i * shag, size, o)) };
};
const stopka = (...a) => ({
  h: a.reduce((s, q) => s + (typeof q === 'number' ? q : q.h), 0),
  chasti: (y) => {
    let z = y;
    return a.flatMap((q) => { if (typeof q === 'number') { z += q; return []; } const c = q.chasti(z); z += q.h; return c; });
  },
});
const stroki = (n, shag, x = 18) => ({ h: n * shag, chasti: (y) => Array.from({ length: n }, (_, i) => lin(x, y + (i + 1) * shag, 194, y + (i + 1) * shag)) });

const varianty = (v, size) => {
  const t = v.map((x, k) => `${BUKVY[k]}) ${x}`);
  const max = Math.max(...t.map((x) => shir(x, size)));
  const stolb = max <= 40 ? 4 : max <= 85 ? 2 : 1;
  if (stolb === 1) return stopka(...t.flatMap((x, i) => [...(i ? [1.2] : []), abzac(x, 18, 176, size)]));
  const shag = size * 1.55;
  return { h: Math.ceil(4 / stolb) * shag, chasti: (y) => t.map((x, k) => levo(x, 18 + (k % stolb) * (stolb === 4 ? 44 : 89), y + size * 0.95 + Math.floor(k / stolb) * shag, size)) };
};

/** Одно задание: вопрос и место для ответа. */
function blokZadaniya(z, n, g) {
  const size = g === 1 ? 6 : 5;
  const vop = abzac(`${n}. ${z.q}`, 14, 180, size, { zhirno: true });
  const shag = g === 1 ? 12 : 9.5;
  if (z.v) return stopka(vop, 1.5, varianty(z.v, size), ...(g === 1 && z.v[z.a].length < 25 ? [stroki(1, shag)] : []));
  return stopka(vop, stroki(z.tip === 'svoy' || (g === 1 && z.tip === 'slova') ? 2 : 1, shag));
}
const blokOtveta = (z, n) => stopka(
  abzac(`${n}. ${z.tip === 'svoy' ? 'Образец: ' : ''}${otvetText(z)}`, 14, 180, 5, { zhirno: true, c: OTV }),
  0.6,
  abzac(`${z.tip === 'svoy' ? 'На что смотреть. ' : ''}${z.e}`, 20, 174, 4.6),
);

const shapka = (nazv, pod, imya) => {
  let s = 7.4;
  while (shir(nazv, s, true) > 180) s -= 0.2;
  return [T(nazv, 105, 17, s), T(pod, 105, 25, 4.2, { c: '#444' }),
    ...(imya ? [levo('Имя', 14, 35, 4.6), lin(25, 36, 122, 36, 0.3, '#222'), levo('Дата', 130, 35, 4.6), lin(143, 36, 194, 36, 0.3, '#222')] : [])];
};

/** Раскладывает куски по высоте листа ровно; null – если тесно. */
function razlozhit(bloki, verh, minZazor) {
  const h = bloki.reduce((s, b) => s + b.h, 0);
  const zazor = Math.min(bloki.length > 3 ? 99 : 36, (NIZ - verh - h) / Math.max(1, bloki.length - 0.6));
  if (zazor < minZazor) return null;
  let y = verh;
  const out = [];
  for (const [i, b] of bloki.entries()) {
    out.push(...b.chasti(y));
    y += b.h + zazor;
    if (i < bloki.length - 1) out.push(lin(14, y - zazor * 0.45, 194, y - zazor * 0.45, 0.15, '#ccc'));
  }
  return out;
}
/** Делит куски поровну на столько листов, сколько нужно. */
function poListam(bloki, naList, shapkaLista, minZazor = 4.5) {
  for (let n = Math.ceil(bloki.length / naList); n <= bloki.length; n += 1) {
    const listy = [];
    let i = 0;
    for (let k = 0; k < n; k += 1) {
      const m = Math.ceil((bloki.length - i) / (n - k));
      const s = shapkaLista(k, n);
      const telo = razlozhit(bloki.slice(i, i + m), s.verh, minZazor);
      if (!telo) break;
      listy.push([...s.chasti, ...telo]);
      i += m;
    }
    if (listy.length === n) return listy;
  }
  throw new Error('Задание не помещается на лист.');
}

/** Листы заданий или ответов. */
export function listyZadaniy(g, items, nazv, otvety = false) {
  if (otvety) return poListam(items.map((z, i) => blokOtveta(z, i + 1)), 8, () => ({ verh: 34, chasti: shapka(`${nazv}: ответы`, `Русский язык, ${g} класс. Сверь ответы и прочитай, почему так`) }), 3);
  return poListam(items.map((z, i) => blokZadaniya(z, i + 1, g)), g === 1 ? 4 : 8, (k, n) => ({ verh: k ? 32 : 43, chasti: shapka(nazv, `Русский язык, ${g} класс${n > 1 ? `, лист ${k + 1}` : ''}. ${g === 1 ? 'Обведи букву ответа и запиши ответ' : 'Обведи букву ответа или напиши ответ на строке'}`, !k) }), g === 1 ? 7 : 4);
}
export const temaListy = (g, temaId, otvety) => listyZadaniy(g, zadaniya(g, temaId), temy(g).find((t) => t.id === temaId).nazv, otvety);

/** Тексты с грамматическими заданиями, по два на лист. */
export function diktantListy(g, teksty, otvety = false) {
  const size = g === 1 ? 5.8 : 5;
  const bloki = teksty.map((d) => {
    const vnutri = stopka(
      abzac(d.nazv, 20, 168, 5.6, { zhirno: true, c: OTV }), 1.5, abzac(d.tekst, 20, 168, size), 3,
      ...d.zadaniya.flatMap(([q, a], i) => [abzac(`${i + 1}. ${q}`, 20, 168, 5, { zhirno: true }), otvety ? abzac(a, 26, 162, 5, { c: OTV, zhirno: true }) : stroki(1, 9.5, 20), 2]),
    );
    return { h: vnutri.h + 7, chasti: (y) => [ramka(12, y, 186, vnutri.h + 7), ...vnutri.chasti(y + 4)] };
  });
  return poListam(bloki, 2, (k) => ({ verh: k || otvety ? 32 : 42, chasti: shapka(`Задания к диктанту${otvety ? ': ответы' : ''}`, otvety ? `Русский язык, ${g} класс. Сверь ответы с текстом` : `Русский язык, ${g} класс. Прочитай текст и выполни задания`, !k && !otvety) }), 2)
    .map((l) => l.filter((q) => q.stroke !== '#ccc'));
}

/** Памятка: разделы [заголовок, [абзац или массив строк в рамке]]. */
export function pamyatkaList(g, razdely) {
  for (let size = 6; size >= 4.6; size -= 0.1) {
    const bloki = razdely.map(([zag, st]) => stopka(
      abzac(zag, 14, 180, size * 1.12, { zhirno: true, c: OTV }), 1,
      ...st.map((s) => {
        if (!Array.isArray(s)) return abzac(s, 14, 180, size);
        const v = stopka(...s.map((x) => abzac(x, 20, 168, size, { zhirno: true })));
        return { h: v.h + 5, chasti: (y) => [ramka(14, y + 0.5, 180, v.h + 4, '#fff3c9'), ...v.chasti(y + 2)] };
      }),
    ));
    const telo = razlozhit(bloki, 34, 5);
    if (telo) return [...shapka(`Памятка: правила за ${g} класс`, 'Положи лист рядом с тетрадью и заглядывай, когда сомневаешься'), ...telo];
  }
  throw new Error('Памятка не помещается.');
}

/** Листы для кнопки «Скачать PDF». */
export function sobratListy(g, temaId = 'vse', kol = 8, otvety = false, { peremesh = false, partiya = 1 } = {}) {
  const t = temy(g).find((x) => x.id === temaId);
  return listyZadaniy(g, vybratNabor(g, temaId, kol, peremesh, partiya), t ? t.nazv : 'Все темы', otvety);
}

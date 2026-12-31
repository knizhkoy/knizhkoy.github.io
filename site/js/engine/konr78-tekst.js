// Формулы в тексте: дроби с чертой {a|b}, степени ^{n}, индексы _{i}, корни √{a}. Одна запись – для страницы и для листа.
import { shirina } from './shirina.js';

/** Строка → дерево узлов. */
export function razobrat(s) {
  let i = 0;
  const str = String(s ?? '');
  const ryad = (stop) => {
    const out = [];
    let t = '';
    const sbros = () => { if (t) out.push({ v: 'text', t }); t = ''; };
    while (i < str.length && !stop.includes(str[i])) {
      const c = str[i];
      if (c === '{') {
        sbros(); i += 1; const a = ryad('|'); i += 1; const b = ryad('}'); i += 1;
        out.push({ v: 'drob', a, b });
      } else if (c === '√' && str[i + 1] === '{') {
        sbros(); i += 2; out.push({ v: 'koren', a: ryad('}') }); i += 1;
      } else if ((c === '^' || c === '_') && i + 1 < str.length) {
        sbros(); i += 1;
        let a;
        if (str[i] === '{') { i += 1; a = ryad('}'); i += 1; } else {
          const m = str.slice(i).match(/^(−?\d+|[а-яё]+|.)/i)[0];
          i += m.length; a = [{ v: 'text', t: m }];
        }
        out.push({ v: c === '^' ? 'verh' : 'niz', a });
      } else { t += c; i += 1; }
    }
    sbros();
    return out;
  };
  return ryad('');
}

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const uzelHtml = (u) => {
  if (u.v === 'text') return esc(u.t).replace(/\n/g, '<br>');
  const a = u.a.map(uzelHtml).join('');
  if (u.v === 'verh') return `<sup>${a}</sup>`;
  if (u.v === 'niz') return `<sub>${a}</sub>`;
  if (u.v === 'koren') return `<span class="knst-kor">√<span>${a}</span></span>`;
  return `<span class="knst-dr"><span>${a}</span><span class="knst-ch">/</span><span>${u.b.map(uzelHtml).join('')}</span></span>`;
};
export const html = (s) => razobrat(s).map(uzelHtml).join('');

/* ---------- лист ---------- */
const ok = (v) => Math.round(v * 100) / 100;
// Знаки, которых нет в PT Sans, рисуем линиями (в долях кегля).
const ZNAK = {
  'ρ': 'M.08 .2V-.24C.08 -.4 .18 -.49 .3 -.49C.43 -.49 .52 -.39 .52 -.24C.52 -.09 .43 .01 .3 .01C.2 .01 .12 -.05 .08 -.14',
  'λ': 'M.08 -.7H.16C.24 -.7 .27 -.6 .3 -.5L.44 -.06C.46 0 .5 0 .54 -.02M.32 -.44L.07 0',
  'Δ': 'M.04 0H.56L.3 -.66Z',
  'η': 'M.08 -.48V0M.08 -.34C.14 -.48 .28 -.52 .38 -.46C.46 -.4 .46 -.34 .46 -.24V.2',
  'φ': 'M.34 -.62L.24 .2M.22 -.46C.08 -.4 .04 -.26 .08 -.14C.14 .02 .4 .02 .5 -.16C.6 -.34 .5 -.5 .36 -.48',
  '∞': 'M.3 -.3C.4 -.46 .56 -.46 .56 -.3C.56 -.14 .4 -.14 .3 -.3C.2 -.46 .04 -.46 .04 -.3C.04 -.14 .2 -.14 .3 -.3Z',
};
const RAZREZ = /([ρλΔηφ∞])/;

/** Коробка: ширина, высота над и под базовой линией, рисование. */
function korobka(u, size, o) {
  const c = o.c ?? '#222222', zh = !!o.zhirno;
  if (u.v === 'text') {
    const kuski = u.t.split(RAZREZ).filter(Boolean).map((t) => ({ t, w: ZNAK[t] ? size * 0.6 : shirina(t, size, zh) }));
    return {
      w: kuski.reduce((a, k) => a + k.w, 0), up: size * 0.74, down: size * 0.24,
      put: (x, y, out) => {
        for (const k of kuski) {
          if (ZNAK[k.t]) out.push({ d: ZNAK[k.t], m: [ok(x), ok(y), size], stroke: c, lw: ok(size * (zh ? 0.1 : 0.075)) });
          else if (k.t.trim()) {
            const otstup = k.t.length - k.t.trimStart().length;
            out.push({ t: k.t.trim(), x: ok(x + shirina(k.t.slice(0, otstup), size, zh)), y: ok(y), size: ok(size), c, sleva: true, ...(zh ? { zhirno: true } : {}) });
          }
          x += k.w;
        }
      },
    };
  }
  if (u.v === 'verh' || u.v === 'niz') {
    const s = size * 0.66, r = ryadKorobka(u.a, s, o);
    const dy = u.v === 'verh' ? -size * 0.38 : size * 0.18;
    return { w: r.w + size * 0.05, up: Math.max(0, r.up - dy), down: Math.max(0, r.down + dy), put: (x, y, out) => r.put(x + size * 0.04, y + dy, out) };
  }
  if (u.v === 'koren') {
    const r = ryadKorobka(u.a, size, o);
    const verh = r.up + size * 0.14;
    return {
      w: r.w + size * 0.72, up: verh + size * 0.08, down: Math.max(r.down, size * 0.2),
      put: (x, y, out) => {
        const x1 = x + size * 0.6;
        out.push({ d: `M${ok(x + size * 0.04)} ${ok(y - size * 0.26)}L${ok(x + size * 0.18)} ${ok(y - size * 0.34)}L${ok(x + size * 0.34)} ${ok(y + size * 0.08)}L${ok(x1 - size * 0.04)} ${ok(y - verh)}H${ok(x1 + r.w + size * 0.08)}`, m: [0, 0, 1], stroke: c, lw: ok(size * 0.07) });
        r.put(x1, y, out);
      },
    };
  }
  const a = ryadKorobka(u.a, size, o), b = ryadKorobka(u.b, size, o);
  const w = Math.max(a.w, b.w) + size * 0.3;
  const cherta = -size * 0.3, ya = cherta - size * 0.12 - a.down, yb = cherta + size * 0.14 + b.up;
  return {
    w: w + size * 0.12, up: a.up - ya, down: yb + b.down,
    put: (x, y, out) => {
      const x0 = x + size * 0.06;
      a.put(x0 + (w - a.w) / 2, y + ya, out);
      b.put(x0 + (w - b.w) / 2, y + yb, out);
      out.push({ d: `M${ok(x0)} ${ok(y + cherta)}H${ok(x0 + w)}`, m: [0, 0, 1], stroke: c, lw: ok(Math.max(0.3, size * 0.065)) });
    },
  };
}
function sobrat(kor) {
  return {
    w: kor.reduce((a, k) => a + k.w, 0),
    up: Math.max(0, ...kor.map((k) => k.up)),
    down: Math.max(0, ...kor.map((k) => k.down)),
    put: (x, y, out) => { for (const k of kor) { k.put(x, y, out); x += k.w; } },
  };
}
const ryadKorobka = (uzly, size, o) => sobrat(uzly.map((u) => korobka(u, size, o)));

const OPERATOR = /^([+−=·:<>≤≥≈–→]|\.\.\.)$/;
/** Слова строки (формулы вокруг знаков действий не разрываются, пока это помещается). */
function slova(uzly) {
  const out = [[]];
  for (const u of uzly) {
    if (u.v !== 'text') { out.at(-1).push(u); continue; }
    u.t.split(' ').forEach((t, i) => { if (i) out.push([]); if (t) out.at(-1).push({ v: 'text', t }); });
  }
  return out.filter((s) => s.length);
}
/** Разбивает разметку на строки шириной w. */
export function stroki(razm, w, size, o = {}) {
  const probel = shirina(' ', size, !!o.zhirno);
  const res = [];
  // «угол AOB», «5 см» не разрываем между строками
  const celoe = String(razm).replace(/(уг(?:ол|ла|лы|лу|ле|лов)) (?=[A-Z])/gi, '$1\u00a0').replace(/(\d) (?=(?:см|мм|м|км|кг|г|мл|Н|Па|Дж|кДж|МДж|Ом|А|В|Вт|руб)(?![а-яё]))/g, '$1\u00a0');
  for (const abzats of celoe.split('\n')) {
    const sl = slova(razobrat(abzats)).map((s) => ({ kor: ryadKorobka(s, size, o), t: s.length === 1 && s[0].v === 'text' ? s[0].t : '' }));
    const gruppy = [];
    for (let i = 0; i < sl.length; i += 1) {
      if (i && OPERATOR.test(sl[i].t) && gruppy.length && i + 1 < sl.length) {
        const g = [...gruppy.at(-1), sl[i], sl[i + 1]];
        if (g.reduce((a, s) => a + s.kor.w + probel, 0) <= w) { gruppy[gruppy.length - 1] = g; i += 1; continue; }
      }
      gruppy.push([sl[i]]);
    }
    let tek = [], shir = 0;
    const zakryt = () => { if (tek.length) res.push(tek); tek = []; shir = 0; };
    for (const g of gruppy) {
      const gw = g.reduce((a, s) => a + s.kor.w, 0) + probel * (g.length - 1);
      if (tek.length && shir + probel + gw > w) zakryt();
      shir += (tek.length ? probel : 0) + gw;
      tek.push(...g);
    }
    zakryt();
  }
  return res.map((sl) => {
    const kor = [];
    sl.forEach((s, i) => { if (i) kor.push({ w: probel, up: 0, down: 0, put: () => {} }); kor.push(s.kor); });
    return sobrat(kor);
  });
}
/** Абзац от верхнего края y: { list, niz, w }. */
export function abzac(razm, x, y, w, size, o = {}) {
  const list = [];
  let niz = y, shir = 0;
  for (const s of stroki(razm, w, size, o)) {
    const up = Math.max(s.up, size * 0.82), down = Math.max(s.down, size * 0.3);
    s.put(x, niz + up, list);
    niz += up + down + size * (o.mezh ?? 0.14);
    shir = Math.max(shir, s.w);
  }
  return { list, niz, w: shir };
}

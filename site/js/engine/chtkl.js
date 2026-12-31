// Движок тестов по литературному чтению для 2–4 классов.
import { TEKSTY_2, VOPROSY_2 } from './chtkl-2.js';
import { TEKSTY_3, VOPROSY_3 } from './chtkl-3.js';
import { TEKSTY_4, VOPROSY_4 } from './chtkl-4.js';

export const KLASSY = [2, 3, 4];

export const RAZDELY = [
  { k: 'folklor', n: 'Устное народное творчество' },
  { k: 'skazki', n: 'Сказки' },
  { k: 'krylov', n: 'Басни Крылова' },
  { k: 'pushkin', n: 'Сказки и стихи Пушкина' },
  { k: 'tolstoy', n: 'Лев Толстой' },
  { k: 'priroda', n: 'Поэты о природе' },
  { k: 'chehov', n: 'Рассказы Чехова' },
  { k: 'mamin', n: 'Мамин-Сибиряк' },
  { k: 'kuprin', n: 'Куприн' },
  { k: 'zhivotnye', n: 'Рассказы о животных' },
  { k: 'deti', n: 'Рассказы о детях' },
  { k: 'zarubezh', n: 'Зарубежные сказки' },
  { k: 'terminy', n: 'Литературные термины' },
];

const VOPROSY_PO_KLASSU = { 2: VOPROSY_2, 3: VOPROSY_3, 4: VOPROSY_4 };
const TEKSTY_PO_KLASSU = { 2: TEKSTY_2, 3: TEKSTY_3, 4: TEKSTY_4 };

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const skl = (n, a, b, c) => {
  const m = Math.abs(n) % 100;
  const k = m % 10;
  if (m >= 11 && m <= 19) return c;
  if (k === 1) return a;
  if (k >= 2 && k <= 4) return b;
  return c;
};

export const schitatSlova = (t) => String(t).trim().split(/\s+/).filter(Boolean).length;

export const razdelInfo = (k) => RAZDELY.find((x) => x.k === k) ?? null;

// Позиции верного ответа: в каждых 12 вопросах по три раза А, Б, В, Г, без очевидного порядка.
// Сдвиг раздела (x 5) не даёт листам из нескольких разделов повторять одну и ту же пару букв.
const POZICII = [0, 2, 1, 3, 2, 0, 3, 1, 1, 3, 0, 2];
const nomerRazdela = (k) => RAZDELY.findIndex((x) => x.k === k);

/** Перестановка вариантов ответа так, чтобы верный ответ равномерно попадал на А, Б, В, Г. */
export const upakovkaVoprosa = (raw, idx, razdel, nomer) => {
  const [vopros, otvetyIsh, podskazka, poyasnenie] = raw;
  const sdvig = POZICII[idx % 12];
  // Сначала перемешиваем 3 неверных варианта, потом ставим верный на позицию sdvig
  const nevernye = [otvetyIsh[1], otvetyIsh[2], otvetyIsh[3]];
  const p = (idx * 3 + 1) % 3;
  const neg = [nevernye[p], nevernye[(p + 1) % 3], nevernye[(p + 2) % 3]];
  const otvety = [];
  let ni = 0;
  for (let i = 0; i < 4; i++) {
    if (i === sdvig) otvety.push(otvetyIsh[0]);
    else otvety.push(neg[ni++]);
  }
  return {
    n: nomer,
    razdel,
    razdelNazv: razdelInfo(razdel)?.n ?? 'Чтение',
    vopros,
    otvety,
    verno: sdvig,
    podskazka,
    poyasnenie,
  };
};

export const voprosyRazdela = (klass, razdel) => {
  const baza = VOPROSY_PO_KLASSU[Number(klass)];
  if (!baza || !baza[razdel]) return [];
  const sdvig = nomerRazdela(razdel) * 5;
  return baza[razdel].map((raw, i) => upakovkaVoprosa(raw, i + sdvig, razdel, i + 1));
};

export const vseVoprosy = (klass) => {
  const baza = VOPROSY_PO_KLASSU[Number(klass)];
  if (!baza) return [];
  const out = [];
  let n = 1;
  for (const r of RAZDELY) {
    const arr = baza[r.k] ?? [];
    arr.forEach((raw, i) => {
      out.push(upakovkaVoprosa(raw, i + nomerRazdela(r.k) * 5, r.k, n));
      n += 1;
    });
  }
  return out;
};

export const tekstyKlassa = (klass) => {
  const arr = TEKSTY_PO_KLASSU[Number(klass)] ?? [];
  return arr.map((t, ti) => ({
    id: t.id,
    nazv: t.nazv,
    tekst: t.tekst,
    slov: schitatSlova(t.tekst),
    voprosy: t.voprosy.map((raw, qi) => upakovkaVoprosa(raw, ti * 5 + qi + 3, 'tekst', qi + 1)),
  }));
};

const hashSeed = (seed) => {
  let x = (Number(seed) || 1) >>> 0;
  return () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
};

export const sobratTest = (klass, razdel = 'vse', dlina = 10, seed = 1) => {
  const k = Number(klass);
  const n = [10, 15, 20].includes(Number(dlina)) ? Number(dlina) : 10;
  const pull = razdel === 'vse' ? vseVoprosy(k) : voprosyRazdela(k, razdel);
  const rnd = hashSeed(seed + k * 97 + (razdel === 'vse' ? 13 : razdel.length * 31));
  const kopiya = [...pull];
  for (let i = kopiya.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [kopiya[i], kopiya[j]] = [kopiya[j], kopiya[i]];
  }
  const vybr = kopiya.slice(0, Math.min(n, kopiya.length));
  return vybr.map((q, i) => ({
    ...q,
    n: i + 1,
  }));
};

export const proveritTest = (voprosy, otvety) => {
  let itog = 0;
  const poMap = new Map();
  voprosy.forEach((q, i) => {
    const ok = otvety[i] === q.verno;
    if (ok) itog += 1;
    const prev = poMap.get(q.razdel) ?? { k: q.razdel, nazv: q.razdelNazv, verno: 0, vsego: 0 };
    prev.vsego += 1;
    if (ok) prev.verno += 1;
    poMap.set(q.razdel, prev);
  });
  const po = [...poMap.values()];
  const slabye = po.filter((x) => x.verno < x.vsego).sort((a, b) => (a.verno / a.vsego) - (b.verno / b.vsego));
  return { itog, vsego: voprosy.length, po, slabye };
};

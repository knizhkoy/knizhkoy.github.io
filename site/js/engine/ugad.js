// Чистый движок игры «Угадай слово»: без DOM, без глобального Math.random.
// Повторяемость партий обеспечивается зерном (seed). Ё и Е считаются одной буквой.
import { PROVERKA, PROVERKA_SPISOK, ZAGAD } from './ugad-slova.js';

export const ALFAVIT = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
export const MAKS_POPYTOK = 6;
export const DLINY = [4, 5, 6];

/** Приводит слово к верхнему регистру, заменяет Ё на Е, убирает пробелы. */
export function normSlovo(s) {
  return String(s ?? '')
    .trim()
    .toUpperCase()
    .replace(/Ё/g, 'Е');
}

/** Проверяет, что строка состоит только из русских букв (после замены Ё на Е). */
export function tolkoKirillica(s) {
  const n = normSlovo(s);
  return n.length > 0 && /^[А-Я]+$/.test(n);
}

/** Простой детерминированный генератор (Mulberry32) по целому зерну. */
export function genSluch(zerno) {
  let a = (Number(zerno) >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Хэш строки в положительное 32-битное число (FNV-1a). */
export function heshStroki(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/** Дата YYYY-MM-DD по локальному времени (если передан объект Date). */
export function segodnyaStroka(d = new Date()) {
  const g = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const ch = String(d.getDate()).padStart(2, '0');
  return `${g}-${m}-${ch}`;
}

/** Выбирает слово по длине, уровню и целому номеру партии (зерну). */
export function vybratSlovo(dlina = 5, uroven = 'osn', nomer = 1) {
  const d = DLINY.includes(Number(dlina)) ? Number(dlina) : 5;
  const u = uroven === 'slozh' ? 'slozh' : 'osn';
  const spisok = ZAGAD[d][u];
  const r = genSluch(heshStroki(`${d}:${u}:${nomer}`));
  const idx = Math.floor(r() * spisok.length);
  return spisok[idx];
}

/** «Слово дня»: одно и то же слово для одной даты и длины, вычисляется локально. */
export function slovoDnya(data = segodnyaStroka(), dlina = 5) {
  const d = DLINY.includes(Number(dlina)) ? Number(dlina) : 5;
  const spisok = ZAGAD[d].osn;
  const idx = heshStroki(`den:${d}:${String(data).trim()}`) % spisok.length;
  return spisok[idx];
}

/**
 * Оценка попытки относительно загаданного слова (двухпроходный алгоритм для повторов букв).
 * Возвращает массив статусов:
 *  - 'da'  – буква на своём месте (зелёная с точкой)
 *  - 'est' – буква есть в слове, но в другом месте (жёлтая с чертой)
 *  - 'net' – буквы нет в слове (или все её копии уже учтены)
 */
export function ocenka(popytka, otvet) {
  const p = normSlovo(popytka);
  const o = normSlovo(otvet);
  const n = o.length;
  const res = Array(n).fill('net');
  const ostatok = {};

  for (let i = 0; i < n; i++) {
    if (p[i] === o[i]) {
      res[i] = 'da';
    } else {
      const ch = o[i];
      ostatok[ch] = (ostatok[ch] || 0) + 1;
    }
  }

  for (let i = 0; i < n; i++) {
    if (res[i] === 'da') continue;
    const ch = p[i];
    if (ostatok[ch] > 0) {
      res[i] = 'est';
      ostatok[ch] -= 1;
    }
  }
  return res;
}

/**
 * Проверяет допустимость попытки.
 * Возвращает { ok: true, slovo } или { ok: false, oshibka }.
 */
export function proveritPopytku(s, dlina = 5, razreshitLyuboe = false) {
  const slovo = normSlovo(s);
  if (slovo.length === 0) return { ok: false, oshibka: 'Введите слово.' };
  if (!/^[А-Я]+$/.test(slovo)) return { ok: false, oshibka: 'Используйте только русские буквы.' };
  if (slovo.length !== dlina) return { ok: false, oshibka: `Нужно слово из ${dlina} букв.` };
  if (!razreshitLyuboe && !PROVERKA[dlina]?.has(slovo)) {
    return { ok: false, oshibka: 'Такого слова нет в списке. Попытка не списана.' };
  }
  return { ok: true, slovo };
}

/** Строит новое состояние партии. */
export function novayaPartiya({ dlina = 5, uroven = 'osn', rezhim = 'sluch', nomer = 1, data = segodnyaStroka(), otvet = null } = {}) {
  const d = DLINY.includes(Number(dlina)) ? Number(dlina) : 5;
  const u = uroven === 'slozh' ? 'slozh' : 'osn';
  const r = rezhim === 'den' || rezhim === 'drug' ? rezhim : 'sluch';
  let zag = otvet ? normSlovo(otvet) : (r === 'den' ? slovoDnya(data, d) : vybratSlovo(d, u, nomer));
  if (zag.length !== d) zag = slovoDnya(data, d);
  return {
    dlina: d,
    uroven: u,
    rezhim: r,
    nomer: Number(nomer) || 1,
    data: String(data),
    otvet: zag,
    hody: [],
    status: 'igra', // 'igra' | 'pobeda' | 'proigr'
    drug: r === 'drug',
  };
}

/** Выполняет один ход. Возвращает { sost, ok, oshibka, cvet }. */
export function sdelatHod(sost, syroeSlovo) {
  if (sost.status !== 'igra') return { sost, ok: false, oshibka: 'Партия уже закончена.' };
  const p = proveritPopytku(syroeSlovo, sost.dlina, sost.drug);
  if (!p.ok) return { sost, ok: false, oshibka: p.oshibka };
  const cvet = ocenka(p.slovo, sost.otvet);
  const hody = [...sost.hody, { slovo: p.slovo, cvet }];
  let status = 'igra';
  if (p.slovo === sost.otvet) status = 'pobeda';
  else if (hody.length >= MAKS_POPYTOK) status = 'proigr';
  return { sost: { ...sost, hody, status }, ok: true, cvet };
}

/** Считает лучший известный статус каждой буквы для экранной клавиатуры. */
export function statusyBukv(hody) {
  const rank = { net: 1, est: 2, da: 3 };
  const out = {};
  for (const h of hody || []) {
    for (let i = 0; i < h.slovo.length; i++) {
      const ch = h.slovo[i];
      const st = h.cvet[i];
      if (!out[ch] || rank[st] > rank[out[ch]]) out[ch] = st;
    }
  }
  return out;
}

/** Простой шифр для ссылки «Загадать другу» (только буквы А–Я, сдвиг + кодировка в латиницу). */
const KL_SDVIG = [7, 13, 5, 19, 11, 3];
const SHIFR_ALF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function shifr(slovo) {
  const n = normSlovo(slovo);
  if (!/^[А-Я]{4,6}$/.test(n)) return null;
  let kod = '';
  for (let i = 0; i < n.length; i++) {
    const idx = ALFAVIT.indexOf(n[i]);
    if (idx < 0) return null;
    const x = (idx + KL_SDVIG[i % KL_SDVIG.length] + i * 2) % 32;
    kod += SHIFR_ALF[x];
  }
  return kod;
}

export function deshifr(kod) {
  const s = String(kod ?? '').trim().toUpperCase();
  if (!/^[A-Z2-9]{4,6}$/.test(s)) return null;
  let slovo = '';
  for (let i = 0; i < s.length; i++) {
    const x = SHIFR_ALF.indexOf(s[i]);
    if (x < 0) return null;
    const idx = (x - KL_SDVIG[i % KL_SDVIG.length] - i * 2 + 64) % 32;
    slovo += ALFAVIT[idx];
  }
  return slovo;
}

/**
 * Помощник подбора слов.
 * toch: массив длины dlina (буква или ''),
 * est: строка букв, которые точно есть в слове,
 * net: строка букв, которых в слове нет (если буква также есть в toch/est, она не исключается полностью).
 */
export function pomoshchnik({ dlina = 5, toch = [], est = '', net = '' } = {}) {
  const d = DLINY.includes(Number(dlina)) ? Number(dlina) : 5;
  const t = Array.from({ length: d }, (_, i) => {
    const ch = normSlovo(toch[i] || '');
    return ch.length === 1 && /^[А-Я]$/.test(ch) ? ch : '';
  });
  const estSet = new Set([...normSlovo(est)].filter((c) => /^[А-Я]$/.test(c)));
  const zanyato = new Set([...t.filter(Boolean), ...estSet]);
  const netSet = new Set([...normSlovo(net)].filter((c) => /^[А-Я]$/.test(c) && !zanyato.has(c)));

  const spisok = PROVERKA_SPISOK[d] || [];
  const podhod = [];
  for (const w of spisok) {
    let ok = true;
    for (let i = 0; i < d; i++) {
      if (t[i] && w[i] !== t[i]) { ok = false; break; }
    }
    if (!ok) continue;
    for (const c of estSet) {
      if (!w.includes(c)) { ok = false; break; }
    }
    if (!ok) continue;
    for (const c of netSet) {
      if (w.includes(c)) { ok = false; break; }
    }
    if (ok) podhod.push(w);
  }
  return { vsego: podhod.length, slova: podhod.slice(0, 120) };
}

/** Частоты букв по собственному словарю загадываемых слов (в %). */
export function chastotyBukv(dlina = 5) {
  const d = DLINY.includes(Number(dlina)) ? Number(dlina) : 5;
  const spisok = ZAGAD[d].osn;
  const count = {};
  let total = 0;
  for (const w of spisok) {
    for (const ch of w) {
      count[ch] = (count[ch] || 0) + 1;
      total += 1;
    }
  }
  return Object.entries(count)
    .map(([bukva, skolko]) => ({ bukva, skolko, dolya: (skolko / total) * 100 }))
    .sort((a, b) => b.skolko - a.skolko || a.bukva.localeCompare(b.bukva, 'ru'));
}

/** SVG-рисунок трёх попыток для раздела «Правила». */
export function svgTriPopytki() {
  const ryady = [
    ['ОКЕАН', 'КАРТА'],
    ['МОТОР', 'КАРТА'],
    ['КАРТА', 'КАРТА'],
  ];
  const cw = 42, ch = 42, gap = 6, ox = 16, oy = 12;
  const cvetFill = { da: '#2e8b57', est: '#e0a800', net: '#7a7e82' };
  let s = `<svg viewBox="0 0 ${ox * 2 + 5 * cw + 4 * gap} ${oy * 2 + 3 * ch + 2 * gap + 22}" width="268" height="184" role="img" aria-label="Пример трёх попыток отгадывания слова КАРТА" class="ugad-svg-pravila">`;
  ryady.forEach(([p, o], r) => {
    const oc = ocenka(p, o);
    for (let c = 0; c < 5; c++) {
      const x = ox + c * (cw + gap);
      const y = oy + r * (ch + gap);
      const st = oc[c];
      s += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="5" fill="${cvetFill[st]}" stroke="#222" stroke-width="1.5"/>`;
      s += `<text x="${x + cw / 2}" y="${y + 27}" text-anchor="middle" font-size="20" font-weight="700" fill="#fff" font-family="PT Sans, Arial, sans-serif">${p[c]}</text>`;
      if (st === 'da') s += `<circle cx="${x + cw - 7}" cy="${y + 7}" r="2.6" fill="#fff"/>`;
      if (st === 'est') s += `<rect x="${x + cw - 12}" y="${y + 6}" width="8" height="2.4" rx="1" fill="#fff"/>`;
    }
  });
  const ly = oy + 3 * ch + 2 * gap + 14;
  s += `<circle cx="${ox + 5}" cy="${ly - 3}" r="4" fill="#2e8b57"/><text x="${ox + 13}" y="${ly}" font-size="11" fill="#222" font-family="PT Sans, Arial, sans-serif">на месте (●)</text>`;
  s += `<rect x="${ox + 88}" y="${ly - 7}" width="8" height="8" rx="1" fill="#e0a800"/><text x="${ox + 100}" y="${ly}" font-size="11" fill="#222" font-family="PT Sans, Arial, sans-serif">не там (–)</text>`;
  s += `<rect x="${ox + 165}" y="${ly - 7}" width="8" height="8" rx="1" fill="#7a7e82"/><text x="${ox + 177}" y="${ly}" font-size="11" fill="#222" font-family="PT Sans, Arial, sans-serif">нет в слове</text>`;
  s += `</svg>`;
  return s;
}

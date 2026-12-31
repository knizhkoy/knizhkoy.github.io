// Движок самостоятельных работ по математике для 5 и 6 классов: сборка вариантов и точная проверка ответов.
import { chislo, sravnit } from './schet.js';
import { kusochki } from './drob-pokaz.js';
import { IMENA, rng } from './smk56-obsh.js';
import { RAZDELY_5, TEMY_5 } from './smk56-temy-5.js';
import { RAZDELY_6, TEMY_6 } from './smk56-temy-6.js';

export const KLASSY = [5, 6];
export const VSE_IMENA = IMENA;
export const RAZDELY_PO_KLASSU = { 5: RAZDELY_5, 6: RAZDELY_6 };
export const TEMY_PO_KLASSU = { 5: TEMY_5, 6: TEMY_6 };

export const poluchitTemy = (klass) => TEMY_PO_KLASSU[Number(klass)] || TEMY_5;
export const naytiTemu = (klass, temaId) => poluchitTemy(klass).find((t) => t.id === temaId) || poluchitTemy(klass)[0];

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
const metka = (z) => `${z.vopros}|${z.ris ? JSON.stringify(z.ris) : ''}`;

/** Один вариант: пять заданий, пятое со звёздочкой. ne – варианты, с чьими заданиями нельзя совпадать. */
export function sobratVariant({ klass, temaId, variant = 1, partiya = 1, ne = [] }) {
  const tema = naytiTemu(klass, temaId);
  let syrye;
  for (let popytka = 0; popytka < 200; popytka += 1) {
    syrye = tema.gen(rng(hashStr(`${klass}|${tema.id}|${partiya}|${variant}|${popytka}`)));
    if (!syrye.some((z, i) => ne.some((v) => metka(v.zadaniya[i]) === metka(z)))) break;
  }
  const zadaniya = syrye.map((z, i) => ({ ...z, id: `${tema.id}-v${variant}-${i + 1}`, nomer: i + 1, bally: i === 4 ? 2 : 1, zvezdochka: i === 4 }));
  return {
    klass: Number(klass), temaId: tema.id, temaNazv: tema.nazv, razdel: tema.razdel, variant: Number(variant), partiya: Number(partiya),
    zadaniya, maxBally: zadaniya.reduce((s, z) => s + z.bally, 0),
  };
}

/** Работа из 1, 2 или 4 вариантов; задания с одним номером в разных вариантах не повторяются. */
export function sobratRabotu({ klass, temaId, variantov = 2, partiya = 1 }) {
  const n = [1, 2, 4].includes(Number(variantov)) ? Number(variantov) : 2;
  const varianty = [];
  for (let v = 1; v <= n; v += 1) varianty.push(sobratVariant({ klass, temaId, variant: v, partiya, ne: varianty }));
  const tema = naytiTemu(klass, temaId);
  return { klass: Number(klass), temaId: tema.id, temaNazv: tema.nazv, razdel: tema.razdel, partiya: Number(partiya), variantov: n, varianty };
}

const norm = (s) => String(s ?? '').toLowerCase().replace(/ё/g, 'е').replace(/\u00a0/g, ' ').replace(/[−–\u2014‑]/g, '-').replace(/\s+/g, ' ').trim()
  .replace(/^ответ\s*:?\s*/, '').replace(/^[xх]\s*=\s*/, '').replace(/\.$/, '').trim();

const EDINICY = new Set(['мм', 'см', 'дм', 'м', 'км', 'г', 'кг', 'т', 'ч', 'мин', 'с', 'л', 'квсм', 'квдм', 'квм', 'квкм', 'кубсм', 'кубдм', 'кубм', 'км/ч', 'м/с', 'руб', '°', '%']);
const SLOVAMI = [['сантиметр', 'см'], ['дециметр', 'дм'], ['километр', 'км'], ['миллиметр', 'мм'], ['метр', 'м'], ['килограмм', 'кг'], ['грамм', 'г'], ['литр', 'л'], ['час', 'ч'], ['минут', 'мин'], ['секунд', 'с'], ['рубл', 'руб'], ['градус', '°'], ['процент', '%']];
/** «кв. см», «см²», «часов» → одна запись. */
function edinica(t) {
  let s = String(t ?? '').replace(/[\s.]/g, '');
  const kv = /^(мм|см|дм|м|км)(²|2)$/.exec(s); if (kv) s = `кв${kv[1]}`;
  const kub = /^(мм|см|дм|м)(³|3)$/.exec(s); if (kub) s = `куб${kub[1]}`;
  return SLOVAMI.find(([nach]) => s.startsWith(nach))?.[1] ?? s;
}
const nodB = (a, b) => (b ? nodB(b, a % b) : a < 0n ? -a : a);

/** Проверка числа: значение сравнивается точно, при необходимости проверяется вид записи. */
function proveritChislo(z, s) {
  const m = /^(-?\s*\d[\d\s.,/]*?)\s*([а-я°%][а-я°%²³23./\s]*)?$/.exec(s);
  if (!m) return false;
  const ed = m[2] ? edinica(m[2]) : '';
  if (ed && z.ed && EDINICY.has(ed) && ed !== edinica(z.ed)) return false;
  const zapis = m[1].trim().replace(/^-\s+/, '-').replace(/(\d) (?=\d{3}(?![\d/]))/g, '$1').replace(/\s*\/\s*/, '/');
  const u = chislo(zapis);
  if (!u || sravnit(u, [BigInt(z.v[0]), BigInt(z.v[1])]) !== 0) return false;
  if (z.vid === 'des') return /^-?\d+([.,]\d+)?$/.test(zapis);
  if (z.vid === 'neprav') return /^\d+\/\d+$/.test(zapis);
  if (z.vid === 'smesh') { const q = /^\d+ (\d+)\/(\d+)$/.exec(zapis); return Boolean(q) && Number(q[1]) < Number(q[2]); }
  if (z.vid === 'nesokr') {
    if (/^-?\d+$/.test(zapis)) return true;
    const q = /^-?(\d+)\/(\d+)$/.exec(zapis);
    return Boolean(q) && nodB(BigInt(q[1]), BigInt(q[2])) === 1n;
  }
  return true;
}

export function proveritZadanie(z, userRaw) {
  const s = norm(userRaw);
  if (!s) return false;
  if (z.vid === 'slovo') return z.prinyat.some((a) => norm(a) === s);
  if (z.vid === 'para') {
    const ch = s.replace(/[()]/g, ' ').replace(/[xyху]\s*=\s*/g, '').replace(/-\s+/g, '-').replace(/,\s+/g, ';').split(/[;\s]+/).filter(Boolean);
    return ch.length === 2 && ch.every((c, i) => { const u = chislo(c); return Boolean(u) && sravnit(u, [BigInt(z.v[i]), 1n]) === 0; });
  }
  return proveritChislo(z, s);
}

/** Примерная отметка по 6 баллам. */
export function otmetkaPoBallam(nabrano, maxBally) {
  const dolya = maxBally ? nabrano / maxBally : 0;
  if (dolya >= 0.83) return { otmetka: '5', poyasnenie: 'Тема освоена уверенно.' };
  if (dolya >= 0.66) return { otmetka: '4', poyasnenie: 'Хороший результат, осталось закрепить детали.' };
  if (dolya >= 0.5) return { otmetka: '3', poyasnenie: 'Тема освоена частично: стоит повторить правило и решить ещё один вариант.' };
  return { otmetka: '2', poyasnenie: 'Тему нужно повторить: разберите правило и шаги решения.' };
}

export function proveritVariant(varObj, otvetyMap) {
  let nabrano = 0;
  const detali = varObj.zadaniya.map((z) => {
    const userOtvet = String(otvetyMap?.[z.id] ?? '').trim();
    const verno = proveritZadanie(z, userOtvet);
    const bally = verno ? z.bally : 0;
    nabrano += bally;
    return { id: z.id, nomer: z.nomer, userOtvet, verno, bally, maxBally: z.bally, otvet: z.otvet, razbor: z.razbor };
  });
  return { nabrano, maxBally: varObj.maxBally, ...otmetkaPoBallam(nabrano, varObj.maxBally), detali };
}

export const escHtml = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Текст в HTML: дроби с горизонтальной чертой (косая черта спрятана – для копирования и чтения вслух). */
export function htmlDrobi(s) {
  return kusochki(String(s ?? '')).map((q) => (typeof q === 'string' ? escHtml(q)
    : `${q.w ? `${escHtml(q.w)}\u00a0` : ''}<span class="smks-fr"><span>${escHtml(q.c)}</span><span class="smks-sl">/</span><span>${escHtml(q.z)}</span></span>`)).join('');
}

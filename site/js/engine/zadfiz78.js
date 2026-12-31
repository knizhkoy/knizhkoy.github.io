// Единый движок задач по физике для 7 и 8 классов.
import { EDINICY, esc, fmt, G, KLASSY, prng, TABLICY } from './zadfiz78-tablicy.js';
import { SYUZHETY_7, TEMY_7_LIST } from './zadfiz78-temy-7.js';
import { SYUZHETY_8, TEMY_8_LIST } from './zadfiz78-temy-8.js';

export { EDINICY, fmt, G, KLASSY, TABLICY };

export const TEMY = {
  7: TEMY_7_LIST,
  8: TEMY_8_LIST,
};

const SYUZHETY = {
  7: SYUZHETY_7,
  8: SYUZHETY_8,
};

const UROVNI = new Map();
const urovenSyuzheta = (f) => {
  if (!UROVNI.has(f)) UROVNI.set(f, f(prng(1)).uroven);
  return UROVNI.get(f);
};

const klassIli7 = (klass) => (KLASSY.includes(Number(klass)) ? Number(klass) : 7);

/** Генерирует одну задачу по классу, теме, уровню (1–3) и номеру партии. */
export function generirovat(klass, tema, uroven = 2, seed = 101) {
  const k = klassIli7(klass);
  const validTema = SYUZHETY[k][tema] ? tema : TEMY[k][0][0];
  const vse = SYUZHETY[k][validTema];
  const urovnya = vse.filter((f) => urovenSyuzheta(f) === Number(uroven));
  const pool = urovnya.length ? urovnya : vse;
  const rnd = prng(seed + k * 997);
  return pool[Math.floor(rnd() * pool.length)](rnd);
}

/** По одной задаче каждого сюжета темы, от простых к сложным. */
export function vseSyuzhety(klass, tema, seed = 1) {
  const k = klassIli7(klass);
  return SYUZHETY[k][tema].map((f, i) => f(prng(seed + i * 7919))).sort((a, b) => a.uroven - b.uroven);
}

/** Собирает набор из 4–8 задач по выбранным темам без повторения сюжетов, пока их хватает. */
export function sobratNabor(klass, temyIds, kol = 6, seed = 201) {
  const k = klassIli7(klass);
  const all = TEMY[k].map(([id]) => id);
  const chosen = Array.isArray(temyIds) ? temyIds.filter((id) => SYUZHETY[k][id]) : [];
  const active = chosen.length ? chosen : all;
  const count = Math.max(4, Math.min(8, Number(kol) || 6));
  const syuzhety = new Set();
  const usloviya = new Set();
  const out = [];
  let s = seed;
  for (let i = 0; i < count; i++) {
    const tema = active[i % active.length];
    let cand = null;
    for (let j = 0; j < 60; j++) {
      const t = generirovat(k, tema, ((i + Math.floor(j / 8)) % 3) + 1, s);
      s += 37;
      if (usloviya.has(t.uslovie)) continue;
      cand = t;
      if (!syuzhety.has(t.syuzhetId)) break;
    }
    syuzhety.add(cand.syuzhetId);
    usloviya.add(cand.uslovie);
    out.push(cand);
  }
  return out;
}

/** Разбирает строку числа: запятая, точка, пробелы, минус, простая дробь a/b. */
export function razobratChislo(raw) {
  if (raw === null || raw === undefined) return null;
  let s = String(raw)
    .replace(/\u00a0/g, '')
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(/,/g, '.')
    .replace(/%/g, '');
  if (!s) return null;
  const frac = s.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (frac) {
    const num = Number(frac[1]);
    const den = Number(frac[2]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
    return num / den;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Проверяет ответ ученика и единицу измерения. */
export function proveritOtvet(zadacha, vvod, ed = null) {
  const txt = String(vvod ?? '').trim();
  if (!txt) {
    return { ok: false, msg: 'Сначала впишите число в поле ответа.' };
  }
  const val = razobratChislo(txt);
  if (val === null) {
    return { ok: false, msg: 'Не удалось прочитать число. Используйте цифры, запятую или дробь вида 3/4.' };
  }
  const target = Number(zadacha.otvetChislo);
  // Точный ответ – без допуска; округлённый – в пределах последнего знака или 0,5 %.
  const tol = zadacha.tochno
    ? Math.abs(target) * 1e-6 + 1e-9
    : Math.max(0.6 * 10 ** -zadacha.dec, Math.abs(target) * 0.005);
  const numOk = Math.abs(val - target) <= tol;
  const edOk = ed === null || ed === undefined || String(ed) === zadacha.otvetEd;

  if (numOk && edOk) {
    return { ok: true, msg: `Верно! Ответ: ${otvetStrokoy(zadacha)}` };
  }
  if (numOk && !edOk) {
    return { ok: false, msg: 'Число верное, но проверьте единицу измерения.' };
  }
  return { ok: false, msg: 'Пока неверно. Проверьте перевод в СИ и вычисления или откройте подсказку.' };
}

/** «≈ 3,33 м/с» или «400 м». */
export const otvetStrokoy = (z) => `${z.otvetZnak ? `${z.otvetZnak}\u00a0` : ''}${z.otvetTekst}`;

/** Экранирует и превращает записи вида F_тр в нижний индекс. */
const fiz = (s) => esc(s)
  .replace(/_([а-яёА-Я]+)/g, '<sub>$1</sub>')
  .replace(/[^\s\u00a0]*°C\)*/g, '<span style="white-space:nowrap">$&</span>'); // единицу не рвём

/** Формирует HTML пошагового решения: Дано – Найти – СИ – Формула – Расчёт – Ответ. */
export function razborHTML(z) {
  return `<div class="zfsk-razbor-blok">
    <table class="sheets zfsk-dano-tab">
      <tbody>
        <tr><th>Дано</th><td>${z.dano.map(fiz).join('<br>')}</td></tr>
        <tr><th>Найти</th><td>${fiz(z.nayti)}</td></tr>
        <tr><th>СИ</th><td>${fiz(z.si)}</td></tr>
        <tr><th>Формула</th><td><b>${fiz(z.formula)}</b></td></tr>
        <tr><th>Расчёт</th><td>${fiz(z.podstanovka)}</td></tr>
      </tbody>
    </table>
    <p class="zfsk-otvet-itog"><b>Ответ:</b> ${esc(otvetStrokoy(z))}</p>
  </div>`;
}

/** 6 разобранных образцов на каждый класс (создаются детерминированно из движка). */
export const OBRAZCY = {
  7: [
    generirovat(7, 'skorost-put-vremya', 2, 701),
    generirovat(7, 'massa-plotnost', 2, 702),
    generirovat(7, 'davlenie-zhidkosti', 2, 703),
    generirovat(7, 'sila-arhimeda', 2, 704),
    generirovat(7, 'rychag', 2, 705),
    generirovat(7, 'energiya', 2, 706),
  ],
  8: [
    generirovat(8, 'kolichestvo-teploty', 2, 801),
    generirovat(8, 'teplovoy-balans', 2, 802),
    generirovat(8, 'plavlenie', 2, 803),
    generirovat(8, 'zakon-oma', 2, 804),
    generirovat(8, 'soedinenie-provodnikov', 2, 805),
    generirovat(8, 'prelomlenie-linza', 2, 806),
  ],
};

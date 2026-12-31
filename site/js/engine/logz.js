// Главный движок страницы «Логические задачи с ответами: 1–8 классы».
import {
  IMENA_DETEY,
  checkEyler,
  checkMinimum,
  checkPoryadok,
  checkPravda,
  checkTablica,
  createRng,
  genEyler,
  genMinimum,
  genPereliv,
  genPoryadok,
  genPravda,
  genTablica,
  shuffle,
  solvePereliv,
} from './logz-gen.js';
import { SYRYE_12, SYRYE_34 } from './logz-slova-1.js';
import { SOOBRAZITELNOST, SPOSOBY, SYRYE_56, SYRYE_78, VOPROSY } from './logz-slova-2.js';

export {
  IMENA_DETEY,
  SPOSOBY,
  SOOBRAZITELNOST,
  VOPROSY,
  checkTablica,
  checkPravda,
  solvePereliv,
  checkMinimum,
  checkPoryadok,
  checkEyler,
  genTablica,
  genPravda,
  genPereliv,
  genMinimum,
  genPoryadok,
  genEyler,
};

export const KLASSY = ['1-2', '3-4', '5-6', '7-8'];

export const KLASS_NAZV = {
  '1-2': '1–2 классы',
  '3-4': '3–4 классы',
  '5-6': '5–6 классы',
  '7-8': '7–8 классы',
};

export const VIDY = [
  ['vse', 'Все виды'],
  ['tablica', 'Таблица «кто где»'],
  ['pravda', 'Правда и ложь'],
  ['vzvesh', 'Взвешивания'],
  ['pereliv', 'Переливания'],
  ['pereprava', 'Переправы'],
  ['poryadok', 'Порядок и очередь'],
  ['dni', 'Дни, часы и возраст'],
  ['spichki', 'Спички'],
  ['zakon', 'Ряды и правила'],
  ['razrez', 'Фигуры и разрезания'],
  ['minimum', 'Сколько вытащить'],
  ['eyler', 'Круги Эйлера'],
];

export const VID_NAZV = Object.fromEntries(VIDY);

export const GEN_VIDY = ['tablica', 'pravda', 'pereliv', 'minimum', 'poryadok', 'eyler'];

// Место верного ответа меняется по кругу, чтобы он не стоял всегда первым.
const MESTA = [1, 2, 0, 2, 0, 1];

const sobrat = (klass, list) => list.map(([vid, condition, hint, [answer, ...drugie], steps, prinyat = [], svg = ''], i) => {
  const options = drugie.slice();
  const verno = MESTA[i % MESTA.length];
  options.splice(verno, 0, answer);
  return {
    id: `z${klass.replace('-', '')}-${String(i + 1).padStart(2, '0')}`,
    klass, vid, vidName: VID_NAZV[vid], condition, question: 'Выберите ответ или впишите его.', hint, options, verno, answer, steps, prinyat, svg,
  };
});

const GOTOVYE = {
  '1-2': sobrat('1-2', SYRYE_12),
  '3-4': sobrat('3-4', SYRYE_34),
  '5-6': sobrat('5-6', SYRYE_56),
  '7-8': sobrat('7-8', SYRYE_78),
};

export function vseZadachi() {
  return KLASSY.flatMap((k) => GOTOVYE[k]);
}

export function zadachiPoKlassu(klass, vid = 'vse') {
  const list = GOTOVYE[klass] || [];
  if (!vid || vid === 'vse') return list.slice();
  return list.filter((z) => z.vid === vid);
}

const GENERATORY = {
  tablica: genTablica,
  pravda: genPravda,
  pereliv: genPereliv,
  minimum: genMinimum,
  poryadok: genPoryadok,
  eyler: genEyler,
};

export function sozdatZadachu(vid, klass = '3-4', seed = 1) {
  const fn = GENERATORY[vid];
  if (!fn) throw new Error(`Неизвестный вид генератора: ${vid}`);
  return fn(klass, seed);
}

/** Задача номер seed (1, 2, 3 …): готовые и составленные заново идут вперемешку. */
export function novayaZadacha(klass = '3-4', vid = 'vse', seed = 1) {
  const k = KLASSY.includes(klass) ? klass : '3-4';
  const n = Math.max(1, Math.abs(Math.trunc(seed)) || 1);
  if (vid === 'vse') {
    if (n % 4 === 0) return GENERATORY[GEN_VIDY[(n / 4) % GEN_VIDY.length]](k, n);
    const pool = GOTOVYE[k];
    return pool[(n - 1 - Math.floor(n / 4)) % pool.length];
  }
  const pool = zadachiPoKlassu(k, vid);
  if (GENERATORY[vid] && (n % 2 === 0 || !pool.length)) return GENERATORY[vid](k, n);
  if (!pool.length) return GOTOVYE[k][0];
  return pool[(GENERATORY[vid] ? (n - 1) / 2 : n - 1) % pool.length];
}

/** Ответ без разницы в регистре, «ё», лишних пробелах и знаках; «2,5» и «2.5» равны. */
export function normText(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/(\d)\s*[,.]\s*(?=\d)/g, '$1d')
    .replace(/[.,;:!?«»"'°()]/g, ' ')
    .replace(/(\d)d(?=\d)/g, '$1.')
    .replace(/(\d)\s*[-–]\s*(?=(е|й|я|м)(\s|$))/g, '$1-')
    .replace(/\s+/g, ' ')
    .trim();
}

export function proveritOtvet(zadacha, otvetUser) {
  const a = normText(otvetUser);
  if (!a) return { pusto: true, verno: false };
  const celi = [zadacha.answer, ...(zadacha.prinyat || [])].map(normText);
  const bezPredloga = (t) => t.replace(/^(в|на|за|через|у) /, '').replace(/ /g, '');
  if (celi.some((t) => t === a || bezPredloga(t) === bezPredloga(a))) return { pusto: false, verno: true };
  // Числовой ответ можно ввести без единиц («2» вместо «2 кг») или с одним словом («3 шарика»).
  const t = bezPredloga(celi[0]);
  const cifry = /^\d+(\.\d+)?/.exec(t)?.[0];
  if (cifry) {
    const u = a.replace(/^(в|на|за|через) /, '');
    if (u === cifry) return { pusto: false, verno: true };
    if (t === cifry && new RegExp(`^${cifry.replace('.', '\\.')} ?[а-я]+$`).test(u)) return { pusto: false, verno: true };
  }
  return { pusto: false, verno: false };
}

export function sobratNaborDlyaPdf(klass = '3-4', vid = 'vse', count = 6, seed = 1) {
  const k = KLASSY.includes(klass) ? klass : '3-4';
  const n = Math.max(4, Math.min(8, Number(count) || 6));
  const rnd = createRng(seed);
  const out = [];
  const used = new Set();
  const vzyat = (z) => { if (out.length < n && !used.has(z.condition)) { used.add(z.condition); out.push(z); } };

  if (GENERATORY[vid]) {
    for (let i = 0; out.length < n && i < 200; i++) vzyat(GENERATORY[vid](k, seed + i * 17 + 1));
  } else {
    if (vid === 'vse') shuffle(GEN_VIDY, rnd).slice(0, 2).forEach((g, i) => vzyat(GENERATORY[g](k, seed + i * 29 + 3)));
    shuffle(zadachiPoKlassu(k, vid), rnd).forEach(vzyat);
  }
  return out;
}

// Движок страницы «Диктанты для 1 класса»: фильтрация, подсчёт слов, проверка диктанта и правила.
import {
  CHETVERTI,
  ORFOGRAMMY,
  PODPIS_CHETVERT,
  PODPIS_ORF,
  PREDL_BANK,
  SLOVA_BANK,
} from './dikt1-slova.js';
import { PRAVILA, TEKSTY_BANK, ZRITELNYE } from './dikt1-teksty.js';

export { CHETVERTI, ORFOGRAMMY, PODPIS_CHETVERT, PODPIS_ORF, PRAVILA, PREDL_BANK, SLOVA_BANK, TEKSTY_BANK, ZRITELNYE };

/** Единый список всех 120 диктантов с типом. */
export const VSE_DIKTANTY = [
  ...SLOVA_BANK.map((x) => ({ ...x, tip: 'slova' })),
  ...PREDL_BANK.map((x) => ({ ...x, tip: 'predl' })),
  ...TEKSTY_BANK.map((x) => ({ ...x, tip: 'tekst' })),
];

/** Склонение существительного после числа. */
export function skl(n, odin, dva, pyat) {
  const m = Math.abs(n) % 100;
  const k = m % 10;
  if (m > 10 && m < 20) return `${n} ${pyat}`;
  if (k === 1) return `${n} ${odin}`;
  if (k >= 2 && k <= 4) return `${n} ${dva}`;
  return `${n} ${pyat}`;
}

export const slovaSkl = (n) => skl(n, 'слово', 'слова', 'слов');
/** Объём диктанта: слоговой считаем слогами, остальные – словами. */
export const obyom = (d) => (/^(Гласные и слоги|Слоги с|Обратные)/.test(d.nazv) ? skl(schitatSlova(d.tekst), 'слог', 'слога', 'слогов') : slovaSkl(schitatSlova(d.tekst)));
export const bukvSkl = (n) => skl(n, 'буква', 'буквы', 'букв');
export const sekSkl = (n) => skl(n, 'секунда', 'секунды', 'секунд');
export const oshibokSkl = (n) => skl(n, 'ошибка', 'ошибки', 'ошибок');

/** Разбивка строки на слова (только буквы/цифры, без знаков препинания). */
export function izvechSlova(tekst) {
  if (!tekst) return [];
  const chisto = String(tekst).replace(/[.,!?:;«»„“"()–—\-]/g, ' ');
  return chisto.split(/\s+/).map((s) => s.trim()).filter(Boolean);
}

/** Точный подсчёт слов в диктанте. */
export const schitatSlova = (tekst) => izvechSlova(tekst).length;

/** Разбивка текста на предложения для диктовки голосом. */
export function razbitPredlozheniya(tekst) {
  const t = String(tekst || '').trim();
  if (!t) return [];
  const kuski = t.match(/[^.!?]+[.!?]*/g);
  return kuski ? kuski.map((s) => s.trim()).filter(Boolean) : [t];
}

/** Подпись орфограммы по ключу. */
export const podpisOrf = (orf) => PODPIS_ORF[orf] || orf;

/** Подпись четверти по ключу. */
export const podpisChetvert = (c) => PODPIS_CHETVERT[c] || `${c} четверть`;

/** Фильтрация диктантов по четверти и орфограмме. */
export function vybratDiktanty({ chetvert = 'vse', orf = 'vse' } = {}) {
  return VSE_DIKTANTY.filter((d) => {
    const okC = chetvert === 'vse' || !chetvert || d.chetvert === String(chetvert);
    const okO = orf === 'vse' || !orf || d.orf === orf;
    return okC && okO;
  });
}

/** Поиск диктанта по id. */
export const naytiDiktant = (id) => VSE_DIKTANTY.find((d) => d.id === id) || VSE_DIKTANTY[0];

/** Нормализация слова для сравнения (без регистра, ё и е сохраняем для точности, но убираем лишние знаки). */
const norm = (s) => String(s || '').toLowerCase().replace(/[.,!?:;«»„“"()–—\-]/g, '').trim();

/** Определяет вероятное правило по паре (эталонное слово, написанное слово). */
export function opredelitPravilo(etalon, vvod) {
  const e = String(etalon || '');
  const v = String(vvod || '');
  const el = e.toLowerCase();
  const vl = v.toLowerCase();
  if (!vl) return null;

  // жи–ши
  if (/(жи|ши)/.test(el) && /(жы|шы)/.test(vl)) return 'zhishi';
  // ча–ща
  if (/(ча|ща)/.test(el) && /(чя|щя)/.test(vl)) return 'chashcha';
  // чу–щу
  if (/(чу|щу)/.test(el) && /(чю|щю)/.test(vl)) return 'chushchu';
  // большая буква
  if (e && v && e[0] !== e[0].toLowerCase() && v[0] === v[0].toLowerCase() && el === vl) return 'bolshaya';
  // мягкий знак
  if (el.includes('ь') !== vl.includes('ь') && el.replace(/ь/g, '') === vl.replace(/ь/g, '')) return 'myagkiy';
  // парные согласные на конце
  const pary = [['б', 'п'], ['п', 'б'], ['в', 'ф'], ['ф', 'в'], ['г', 'к'], ['к', 'г'], ['д', 'т'], ['т', 'д'], ['ж', 'ш'], ['ш', 'ж'], ['з', 'с'], ['с', 'з']];
  if (el.length >= 2 && el.length === vl.length && el.slice(0, -1) === vl.slice(0, -1)) {
    const ec = el.at(-1);
    const vc = vl.at(-1);
    if (pary.some(([a, b]) => a === ec && b === vc)) return 'parnye';
  }
  return null;
}

/** Проверка текста ученика по эталонному диктанту (без процентов). */
export function proveritDiktant(etalon, vvod) {
  const eSlova = izvechSlova(etalon);
  const vSlova = izvechSlova(vvod);
  const pusto = vSlova.length === 0;
  if (pusto) {
    return {
      pusto: true,
      vsegoSlov: eSlova.length,
      oshibok: eSlova.length,
      verno: 0,
      razbor: [],
      pravila: [],
      itog: 'Введите текст диктанта, чтобы проверить его.',
    };
  }

  const razbor = [];
  const naydennyePravila = new Set();
  const maxLen = Math.max(eSlova.length, vSlova.length);
  let oshibok = 0;
  let verno = 0;

  for (let i = 0; i < maxLen; i += 1) {
    const es = eSlova[i];
    const vs = vSlova[i];
    if (es && !vs) {
      oshibok += 1;
      razbor.push({ tip: 'propusk', etalon: es, vvod: '', pravilo: null });
    } else if (!es && vs) {
      oshibok += 1;
      razbor.push({ tip: 'lishnee', etalon: '', vvod: vs, pravilo: null });
    } else if (es === vs) {
      verno += 1;
      razbor.push({ tip: 'ok', etalon: es, vvod: vs, pravilo: null });
    } else {
      const rule = opredelitPravilo(es, vs);
      if (rule) naydennyePravila.add(rule);
      const tolkoRegistr = norm(es) === norm(vs) && es[0] !== vs[0];
      oshibok += 1;
      razbor.push({
        tip: tolkoRegistr ? 'registr' : 'oshibka',
        etalon: es,
        vvod: vs,
        pravilo: rule || (tolkoRegistr ? 'bolshaya' : null),
      });
      if (tolkoRegistr) naydennyePravila.add('bolshaya');
    }
  }

  const pravila = [...naydennyePravila].map((k) => ({ key: k, ...PRAVILA[k] })).filter((x) => x.nazv);
  let itog;
  if (oshibok === 0) {
    itog = `Отлично! Все ${slovaSkl(eSlova.length)} написаны верно.`;
  } else {
    itog = `Верно ${slovaSkl(verno)} из ${eSlova.length}. Найдено ${oshibokSkl(oshibok)}.`;
  }

  return {
    pusto: false,
    vsegoSlov: eSlova.length,
    oshibok,
    verno,
    razbor,
    pravila,
    itog,
  };
}

/** Экранирование HTML. */
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

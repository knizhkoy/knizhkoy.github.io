// Движок контрольных работ по русскому языку для 7, 8 и 9 классов.
import {
  IMENA,
  OTMETKI_DIKT,
  OTMETKI_TEST,
  SLOV_GRANICY,
  TEMY,
  getOtmetka,
  normText,
  plural,
  slovVTekste,
} from './konrus79-data.js';
import { DIKT_7 } from './konrus79-7-dikt.js';
import { DIKT_8 } from './konrus79-8-dikt.js';
import { DIKT_9 } from './konrus79-9-dikt.js';
import { TEST_7 } from './konrus79-7-test.js';
import { TEST_8 } from './konrus79-8-test.js';
import { TEST_9 } from './konrus79-9-test.js';

export { IMENA, OTMETKI_DIKT, OTMETKI_TEST, SLOV_GRANICY, TEMY, plural, slovVTekste };

const DIKTY = { 7: DIKT_7, 8: DIKT_8, 9: DIKT_9 };
const TESTY = { 7: TEST_7, 8: TEST_8, 9: TEST_9 };

const normalizeKlass = (k) => (Number(k) === 8 ? 8 : Number(k) === 9 ? 9 : 7);

/** Возвращает готовую контрольную работу (диктант + 6 заданий или тест из 12 заданий). */
export function sobratRabotu({ klass = 7, tema = 'q1', variant = 1, bezTeksta = false } = {}) {
  const k = normalizeKlass(klass);
  const temy = TEMY[k];
  const tMeta = temy.find((t) => t.k === tema) || temy[0];
  const v = Number(variant) === 2 ? 2 : 1;

  if (tMeta.tip === 'dikt') {
    const arr = DIKTY[k][tMeta.k] || DIKTY[k].q1;
    const item = arr[(v - 1) % arr.length];
    const zadaniya = item.zadaniya.map((q) => ({ ...q, altOtvety: [...(q.altOtvety || [])] }));
    const maxBally = zadaniya.reduce((s, q) => s + q.bally, 0);
    return {
      klass: k,
      tema: tMeta.k,
      temaNazv: tMeta.n,
      temaKor: tMeta.kor,
      tip: 'dikt',
      variant: v,
      nazv: `Русский язык, ${k} класс: ${tMeta.n}`,
      diktant: bezTeksta ? null : { nazv: item.nazv, tekst: item.tekst, slov: slovVTekste(item.tekst) },
      zadaniya,
      maxBally,
    };
  }

  const arr = TESTY[k][tMeta.k];
  const item = arr[(v - 1) % arr.length];
  const zadaniya = item.zadaniya.map((q) => ({ ...q, altOtvety: [...(q.altOtvety || [])] }));
  const maxBally = zadaniya.reduce((s, q) => s + q.bally, 0);
  return {
    klass: k,
    tema: tMeta.k,
    temaNazv: tMeta.n,
    temaKor: tMeta.kor,
    tip: 'test',
    variant: v,
    nazv: `Русский язык, ${k} класс: ${item.nazv}`,
    diktant: null,
    zadaniya,
    maxBally,
  };
}

/** Проверяет ответы ученика по работе и возвращает баллы, примерную отметку и разбор. */
export function proveritRabotu(rabota, userAnswers = {}) {
  let nabrano = 0;
  const detali = rabota.zadaniya.map((q) => {
    const raw = String(userAnswers[q.id] ?? '').trim();
    let verno = false;
    if (raw) {
      const nRaw = normText(raw);
      const cands = [q.otvet, ...(q.altOtvety || [])].map(normText);
      verno = cands.includes(nRaw);
    }
    if (verno) nabrano += q.bally;
    return {
      id: q.id,
      verno,
      userOtvet: raw,
      otvet: q.otvet,
      bally: verno ? q.bally : 0,
      maxBally: q.bally,
      razbor: q.razbor,
    };
  });
  const { otmetka, poyasnenie } = getOtmetka(nabrano, rabota.maxBally);
  return {
    nabrano,
    maxBally: rabota.maxBally,
    otmetka,
    poyasnenie,
    detali,
  };
}

/** Список тем, для которых формируются печатные листы (по 16 на класс: 8 тем × 2 варианта). */
export function temyDlyaListov(klass = 7) {
  const k = normalizeKlass(klass);
  return TEMY[k].filter((t) => t.list);
}

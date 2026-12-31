// Движок страницы «Обращение»: сбор предложения со знаками, проверка промежутков, разбор роли и выборка вопросов для тренажёра.
import { PREDLOZHENIYA, RAZBOR_PRIMEROV, TIPY_VOPROSOV, VOPROSY } from './obrash-slova.js';

export const ZNAKI_CYCLE = ['', ',', '!'];

/** Собрать предложение из слов и выбранных знаков между ними. */
export function sborPredlozheniya(item, vybrano = {}) {
  let s = '';
  for (let i = 0; i < item.slova.length; i++) {
    s += item.slova[i];
    if (i < item.slova.length - 1) {
      const z = vybrano[i] || '';
      s += `${z} `;
    } else {
      s += item.konec;
    }
  }
  return s;
}

/** Следующий знак при нажатии на промежуток между словами. */
export function sleduyushchiyZnak(tekushchiy = '') {
  const idx = ZNAKI_CYCLE.indexOf(tekushchiy);
  return ZNAKI_CYCLE[(idx + 1) % ZNAKI_CYCLE.length];
}

/** Проверить расставленные знаки для предложения. */
export function proveritZnaki(item, vybrano = {}) {
  const maxGap = item.slova.length - 1;
  const propushcheny = [];
  const lishnie = [];
  const nevernyy = [];

  for (let i = 0; i < maxGap; i++) {
    const nado = item.znaki[i] || '';
    const est = vybrano[i] || '';
    if (nado && !est) propushcheny.push({ index: i, nado, slovo: item.slova[i] });
    else if (!nado && est) lishnie.push({ index: i, est, slovo: item.slova[i] });
    else if (nado && est && nado !== est) nevernyy.push({ index: i, nado, est, slovo: item.slova[i] });
  }

  const verno = !propushcheny.length && !lishnie.length && !nevernyy.length;
  const pravilno = sborPredlozheniya(item, item.znaki);
  let soobshchenie = '';
  if (verno) {
    soobshchenie = 'Верно!';
  } else {
    const chasti = [];
    if (propushcheny.length) {
      chasti.push(`Не хватает знака после: ${propushcheny.map((x) => `«${x.slovo}»`).join(', ')}.`);
    }
    if (lishnie.length) {
      chasti.push(`Лишний знак после: ${lishnie.map((x) => `«${x.slovo}»`).join(', ')}.`);
    }
    if (nevernyy.length) {
      chasti.push(`Другой знак нужен после: ${nevernyy.map((x) => `«${x.slovo}»`).join(', ')}.`);
    }
    soobshchenie = chasti.join(' ');
  }

  return {
    verno,
    propushcheny,
    lishnie,
    nevernyy,
    pravilno,
    soobshchenie,
    razbor: item.razbor,
    shema: item.shema,
  };
}

/** Проверить ответы в помощнике «Обращение или подлежащее?». */
export function proveritRol(item, otvety = {}) {
  const keys = ['ubrat', 'drugoePodl', 'adresat'];
  const oshibki = [];
  for (const k of keys) {
    if (typeof otvety[k] === 'boolean' && otvety[k] !== item[k]) {
      oshibki.push(k);
    }
  }
  const vseZapolneny = keys.every((k) => typeof otvety[k] === 'boolean');
  const verno = vseZapolneny && oshibki.length === 0;
  const rol = item.tip === 'obr' ? 'обращение' : 'подлежащее';

  let podskazka = '';
  if (!vseZapolneny) {
    podskazka = 'Ответьте на вопросы выше, чтобы сверить свой разбор.';
  } else if (oshibki.includes('ubrat')) {
    podskazka = item.ubrat
      ? `Попробуйте убрать «${item.slovo}»: смысл предложения сохранится.`
      : `Попробуйте убрать «${item.slovo}»: основа распадётся, непонятно, кто действует.`;
  } else if (oshibki.includes('drugoePodl')) {
    podskazka = item.drugoePodl
      ? 'Присмотритесь: в предложении уже есть другое слово-подлежащее (например, «ты» или «вы»).'
      : 'Другого подлежащего в этом предложении нет.';
  } else if (oshibki.includes('adresat')) {
    podskazka = item.adresat
      ? `Здесь к «${item.slovo}» обращаются напрямую.`
      : `Здесь о «${item.slovo}» рассказывают, а не зовут.`;
  }

  return {
    verno,
    vseZapolneny,
    tip: item.tip,
    rol,
    itog: `«${item.slovo}» – это ${rol}.`,
    podskazka,
    razbor: item.razbor,
  };
}

/** Перемешивание массива (Фишер–Йетс) с передаваемым генератором случайных чисел. */
export function peremeshat(arr, rand = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Выбрать вопросы тренажёра по виду и количеству. */
export function vzyatVoprosy(nabor = 'vse', skolko = 10, rand = Math.random) {
  const pool = nabor === 'vse' ? VOPROSY : VOPROSY.filter((x) => x.tip === nabor);
  const k = Math.max(1, Math.min(pool.length, Number(skolko) || 10));
  return peremeshat(pool, rand).slice(0, k).map((item) => ({
    ...item,
    varianty: peremeshat(item.varianty, rand),
  }));
}

export function spisokTipov() {
  return TIPY_VOPROSOV;
}

export function poluchitPredlozheniya() {
  return PREDLOZHENIYA;
}

export function poluchitPrimeryRoli() {
  return RAZBOR_PRIMEROV;
}

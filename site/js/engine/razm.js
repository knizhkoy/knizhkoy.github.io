// Движок подбора размеров детской одежды, обуви, шапок и варежек (без DOM).
import { GRUPPY_OBUVI, NOSKI_GOST, POPRAVKA_POL, SETKA_ROSTA, SHAPKI, VAREZHKI } from './razm-slova.js';

/** Разбор положительного числа из поля ввода (запятая или точка, пробелы). */
export function razobratChislo(s) {
  const t = String(s ?? '').trim().replace(/\s+/g, '').replace(/,/g, '.');
  if (!t || !/^\d+(?:\.\d+)?$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** Округлить обхват груди пополам к ближайшему чётному российскому размеру. */
export function ruIzGrudi(grud) {
  return Math.round(grud / 4) * 2;
}

/** Найти ближайшую строку по росту (50–176 см). */
export function strokaPoRostu(rost) {
  let luch = SETKA_ROSTA[0];
  let razn = Math.abs(rost - luch.rost);
  for (const r of SETKA_ROSTA) {
    const d = Math.abs(rost - r.rost);
    if (d < razn || (d === razn && rost > r.rost)) {
      luch = r;
      razn = d;
    }
  }
  return luch;
}

/** Найти ближайшую строку по одному обхвату (grud, taliya, bedra) с учётом пола. */
function strokaPoObhvatu(znach, pole, pol) {
  const pop = (rost) => (rost >= 128 && POPRAVKA_POL[pol] ? POPRAVKA_POL[pol][pole] : 0);
  let luch = SETKA_ROSTA[0];
  let luchDist = Infinity;
  for (const r of SETKA_ROSTA) {
    const [a, b] = r[pole];
    const p = pop(r.rost);
    const min = a + p;
    const max = b + p;
    const dist = znach < min ? min - znach : znach > max ? znach - max : 0;
    const midDist = Math.abs(znach - (min + max) / 2);
    if (dist < luchDist || (dist === luchDist && midDist < Math.abs(znach - ((luch[pole][0] + luch[pole][1]) / 2 + pop(luch.rost))))) {
      luch = r;
      luchDist = dist;
    }
  }
  return luch;
}

/**
 * Подбор размера одежды по росту (50–176 см) и по желанию обхватам груди, талии, бёдер.
 * pol: 'dev' (девочка) или 'mal' (мальчик).
 */
export function podborOdezhd({ rost, pol = 'mal', grud = null, taliya = null, bedra = null }) {
  if (rost === null || rost < 50 || rost > 176) {
    return { oshibka: 'Укажите рост от 50 до 176 см.' };
  }
  if (grud !== null && (grud < 32 || grud > 110)) {
    return { oshibka: 'Обхват груди обычно от 32 до 110 см.' };
  }
  if (taliya !== null && (taliya < 32 || taliya > 105)) {
    return { oshibka: 'Обхват талии обычно от 32 до 105 см.' };
  }
  if (bedra !== null && (bedra < 32 || bedra > 115)) {
    return { oshibka: 'Обхват бёдер обычно от 32 до 115 см.' };
  }

  const poRostu = strokaPoRostu(rost);
  // Если рост ровно между двумя сетками или выше порога более чем на 1 см — советуем следующий.
  const sleduyushchiy = SETKA_ROSTA.find((r) => r.rost >= rost) ?? SETKA_ROSTA.at(-1);
  const sRost = rost > poRostu.rost + 1 ? sleduyushchiy : poRostu;

  const poGrudi = grud !== null ? strokaPoObhvatu(grud, 'grud', pol) : null;
  const poTalii = taliya !== null ? strokaPoObhvatu(taliya, 'taliya', pol) : null;
  const poBedram = bedra !== null ? strokaPoObhvatu(bedra, 'bedra', pol) : null;

  const ruOsn = grud !== null ? ruIzGrudi(grud) : sRost.ru;
  const estRaznye = [poGrudi, poTalii, poBedram]
    .filter(Boolean)
    .some((x) => x.rost !== sRost.rost);

  // Рекомендации по видам одежды, если мерки попали в разные размеры.
  const dlyaKofti = poGrudi
    ? (poGrudi.rost > sRost.rost ? poGrudi : sRost)
    : sRost;
  const nizIzMerok = [poTalii, poBedram].filter(Boolean);
  const maxNiz = nizIzMerok.reduce((acc, x) => (x.rost > acc.rost ? x : acc), sRost);
  const dlyaBryuk = nizIzMerok.length ? maxNiz : sRost;
  const vseM = [sRost, poGrudi, poTalii, poBedram].filter(Boolean);
  const maxVse = vseM.reduce((acc, x) => (x.rost > acc.rost ? x : acc), sRost);
  const kurtkaIndex = Math.min(SETKA_ROSTA.length - 1, SETKA_ROSTA.indexOf(maxVse) + (rost > maxVse.rost - 2 ? 1 : 0));
  const dlyaKurtki = SETKA_ROSTA[kurtkaIndex];

  const sovety = [];
  if (estRaznye) {
    sovety.push({
      vid: 'Кофта, футболка, рубашка',
      razmer: dlyaKofti.rost,
      ru: grud !== null && dlyaKofti === poGrudi ? ruIzGrudi(grud) : dlyaKofti.ru,
      pochemu: poGrudi && poGrudi.rost > sRost.rost
        ? 'обхват груди больше типового для этого роста – лучше взять шире, чтобы не тянуло в плечах'
        : poGrudi && poGrudi.rost < sRost.rost
          ? 'обхват груди меньше типового, но длину рукава задаёт рост'
          : 'ориентируемся на рост, чтобы рукава и спинка не были короткими',
    });
    sovety.push({
      vid: 'Брюки, шорты, юбка',
      razmer: dlyaBryuk.rost,
      ru: dlyaBryuk.ru,
      pochemu: nizIzMerok.some((x) => x.rost > sRost.rost)
        ? 'обхват талии или бёдер больше типового – берите по большей мерке, а длину можно подвернуть'
        : 'ориентируемся на рост, чтобы штанины не оказались короткими',
    });
    sovety.push({
      vid: 'Куртка, комбинезон',
      razmer: dlyaKurtki.rost,
      ru: dlyaKurtki.ru,
      pochemu: 'верхнюю одежду берут на размер свободнее под свитер и с небольшим запасом на сезон',
    });
  }

  return {
    rost,
    pol,
    eu: sRost.rost,
    ru: ruOsn,
    vozrast: sRost.vozrast,
    bukva: sRost.bukva,
    poGrudi: poGrudi ? { rost: poGrudi.rost, ru: ruIzGrudi(grud) } : null,
    poTalii: poTalii ? { rost: poTalii.rost, ru: poTalii.ru } : null,
    poBedram: poBedram ? { rost: poBedram.rost, ru: poBedram.ru } : null,
    estRaznye,
    sovety,
    kurtka: dlyaKurtki.rost,
    kofta: dlyaKofti.rost,
    bryuki: dlyaBryuk.rost,
  };
}

/**
 * Перевод длины стопы (мм) в метрический размер (ГОСТ 11373-88) и штрихмассовый (европейский).
 * 1 штих = 2/3 см ≈ 6,667 мм.
 */
export function shithIzMm(mm) {
  return Math.round((mm * 1.5) / 10);
}

export function metrikaIzMm(mm) {
  return Math.ceil(mm / 5) * 5;
}

export function podborObuvi(stopaMm, zapasMm = 7) {
  if (stopaMm === null || stopaMm < 80 || stopaMm > 280) {
    return { oshibka: 'Укажите длину стопы от 80 до 280 мм (например, 155).' };
  }
  const zap = zapasMm === null ? 7 : Math.min(15, Math.max(0, zapasMm));
  const metrikaBez = metrikaIzMm(stopaMm);
  const euBez = shithIzMm(stopaMm);
  const sZapasomMm = stopaMm + zap;
  const metrikaS = metrikaIzMm(sZapasomMm);
  const euS = shithIzMm(sZapasomMm);

  const gruppa = GRUPPY_OBUVI.find((g) => metrikaS >= g.ot && metrikaS <= g.do_)?.nazv
    ?? (metrikaS < 95 ? 'пинетки' : 'взрослая');

  const stopaCm = stopaMm / 10;
  const nosok = NOSKI_GOST.find((n) => {
    const [a, b] = n.stopa.replace(' см', '').split('–').map(Number);
    return stopaCm >= a && stopaCm <= b;
  }) ?? NOSKI_GOST.at(stopaCm < 7 ? 0 : -1);

  return {
    stopaMm,
    zapasMm: zap,
    metrikaBez,
    euBez,
    sZapasomMm: Math.round(sZapasomMm),
    metrikaS,
    euS,
    gruppa,
    nosok: nosok.razmer,
  };
}

/** Подбор размера шапки по обхвату головы в см. */
export function podborShapki(cm) {
  if (cm === null || cm < 32 || cm > 62) {
    return { oshibka: 'Укажите обхват головы от 32 до 62 см.' };
  }
  const okr = Math.round(cm);
  const hit = SHAPKI.find((s) => okr >= s.ot && okr <= s.do_);
  const razmer = hit ? hit.razmer : okr;
  const vozrast = hit ? hit.vozrast : (okr < 34 ? 'новорождённый' : 'подросток');
  return { obhvat: cm, razmer, vozrast };
}

/** Подбор размера варежек по обхвату ладони в см. */
export function podborVarezhek(cm) {
  if (cm === null || cm < 9 || cm > 20) {
    return { oshibka: 'Укажите обхват ладони от 9 до 20 см.' };
  }
  const okr = Math.round(cm);
  let hit = VAREZHKI[0];
  let best = Math.abs(okr - hit.obhvat);
  for (const v of VAREZHKI) {
    const d = Math.abs(okr - v.obhvat);
    if (d < best) {
      hit = v;
      best = d;
    }
  }
  return {
    obhvat: cm,
    razmer: okr,
    mezhd: hit.mezhd,
    vozrast: hit.vozrast,
  };
}

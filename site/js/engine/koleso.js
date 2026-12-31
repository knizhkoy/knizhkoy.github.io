// Движок колеса фортуны: разбор списка, честная случайность, точный угол стрелки, команды, очерёдность.
import { izBrauzera, komandy, peremeshat } from './sluchay.js';
import { CVETA_SEKTOROV, NABORY_KOLESA } from './koleso-slova.js';

export { CVETA_SEKTOROV, NABORY_KOLESA };
export const MIN_VARIANTOV = 2;
export const MAX_VARIANTOV = 60;
const VES_MNOZH = 1000;

/**
 * Разобрать текст списка (по одному варианту в строке).
 * Необязательный вес задаётся после «|» или «*», например: «Коля | 2».
 */
export function razobratSpisok(text, uchetVesa = false) {
  const stroki = String(text ?? '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const obrezano = stroki.length > MAX_VARIANTOV;
  const vzyato = stroki.slice(0, MAX_VARIANTOV);
  const elementy = [];

  for (const s of vzyato) {
    let imya = s;
    let ves = 1;
    if (uchetVesa) {
      const m = s.match(/^(.*?)\s*[|*]\s*(\d+(?:[.,]\d+)?)\s*$/);
      if (m && m[1].trim()) {
        const v = Number(m[2].replace(',', '.'));
        if (Number.isFinite(v) && v > 0 && v <= 1000) {
          imya = m[1].trim();
          ves = Math.round(v * VES_MNOZH) / VES_MNOZH;
        }
      }
    }
    elementy.push({ imya, ves });
  }

  if (elementy.length < MIN_VARIANTOV) {
    return {
      elementy,
      obrezano,
      oshibka: `Впишите хотя бы ${MIN_VARIANTOV} варианта (каждый с новой строки).`,
    };
  }
  return { elementy, obrezano, oshibka: null };
}

/** Список целых чисел от a до b (не больше 60). */
export function spisokIzChisel(ot, doChisla) {
  if (!Number.isInteger(ot) || !Number.isInteger(doChisla)) {
    return { oshibka: 'Впишите целые числа.' };
  }
  let a = ot;
  let b = doChisla;
  if (a > b) [a, b] = [b, a];
  const n = b - a + 1;
  if (n < MIN_VARIANTOV) {
    return { oshibka: `Нужно минимум ${MIN_VARIANTOV} разных числа.` };
  }
  if (n > MAX_VARIANTOV) {
    return { oshibka: `На колесе помещается до ${MAX_VARIANTOV} вариантов. Сузьте диапазон.` };
  }
  return { chisla: Array.from({ length: n }, (_, i) => String(a + i)), oshibka: null };
}

/** Привести угол к диапазону [0, 360). */
export function normUgol(u) {
  const r = u % 360;
  return r < 0 ? r + 360 : r;
}

/** Построить секторы колеса в градусах по часовой стрелке от 12 часов (0°). */
export function sektory(elementy) {
  const summa = elementy.reduce((s, e) => s + e.ves, 0);
  if (!summa) return [];
  let ugol = 0;
  return elementy.map((e, i) => {
    const dolya = e.ves / summa;
    const shir = dolya * 360;
    const nach = ugol;
    const kon = i === elementy.length - 1 ? 360 : ugol + shir;
    ugol = kon;
    return {
      index: i,
      imya: e.imya,
      ves: e.ves,
      dolya,
      nach,
      kon,
      seredina: (nach + kon) / 2,
      cvet: CVETA_SEKTOROV[i % CVETA_SEKTOROV.length],
    };
  });
}

/** Выбрать индекс варианта без смещения, учитывая веса. */
export function vybratPoVesu(elementy, ist = izBrauzera) {
  if (!elementy.length) return -1;
  if (elementy.length === 1) return 0;

  const pervVes = elementy[0].ves;
  const ravnye = elementy.every((e) => e.ves === pervVes);
  if (ravnye) return ist(elementy.length);

  // Переводим веса в целые доли, чтобы выбор через ist(summa) был без смещения.
  const celye = elementy.map((e) => Math.max(1, Math.round(e.ves * VES_MNOZH)));
  const summa = celye.reduce((s, x) => s + x, 0);
  if (summa <= 2 ** 32) {
    let r = ist(summa);
    for (let i = 0; i < celye.length; i++) {
      if (r < celye[i]) return i;
      r -= celye[i];
    }
    return celye.length - 1;
  }

  // Запасной путь для очень больших сумм.
  const cel = (ist(2 ** 31) / 2 ** 31) * elementy.reduce((s, e) => s + e.ves, 0);
  let nak = 0;
  for (let i = 0; i < elementy.length; i++) {
    nak += elementy[i].ves;
    if (cel < nak) return i;
  }
  return elementy.length - 1;
}

/**
 * По углу поворота колеса (по часовой стрелке, в градусах) определить
 * индекс сектора под неподвижной стрелкой сверху (0°).
 */
export function sektorPodStrelkoy(povorot, seki) {
  if (!seki.length) return -1;
  const naStrelke = normUgol(-povorot);
  for (let i = 0; i < seki.length; i++) {
    if (naStrelke >= seki[i].nach && naStrelke < seki[i].kon) return i;
  }
  return seki.length - 1;
}

/**
 * Вычислить конечный угол поворота колеса так, чтобы после вращения
 * стрелка сверху точно указывала внутрь сектора index (с отступом от границ).
 */
export function celevoyUgol(seki, index, tekushchiy = 0, ist = izBrauzera, oborotov = 5) {
  const s = seki[index];
  if (!s) return tekushchiy;
  const shirina = s.kon - s.nach;
  // Случайное место внутри 15%..85% ширины сектора, чтобы стрелка не стояла на линии.
  const dolya = 0.15 + 0.7 * (ist(1000) / 1000);
  const tochka = s.nach + shirina * dolya;
  const nuzhnyyMod = normUgol(-tochka);
  const tekMod = normUgol(tekushchiy);
  const pribavka = normUgol(nuzhnyyMod - tekMod);
  return tekushchiy + oborotov * 360 + pribavka;
}

/** Укоротить подпись для отображения внутри узкого сектора живого колеса. */
export function podpisKolesa(t, max = 18) {
  const s = String(t ?? '').trim();
  if (s.length <= max) return s;
  return `${s.slice(0, max - 1).trimEnd()}…`;
}

/** Проверить честность: запустить колесо N раз и сравнить с ожидаемой долей. */
export function proverka1000(elementy, zapuskov = 1000, ist = izBrauzera) {
  const n = Math.max(1, Math.min(10000, Math.floor(zapuskov)));
  const summa = elementy.reduce((s, e) => s + e.ves, 0);
  const schet = new Array(elementy.length).fill(0);
  for (let i = 0; i < n; i++) {
    schet[vybratPoVesu(elementy, ist)]++;
  }
  const stroki = elementy.map((e, i) => {
    const ozh = (n * e.ves) / summa;
    const vypalo = schet[i];
    return {
      imya: e.imya,
      ves: e.ves,
      vypalo,
      ozhidaetsya: ozh,
      procent: (vypalo / n) * 100,
      ozhProcent: (e.ves / summa) * 100,
      otklonenie: vypalo - ozh,
    };
  });
  return { vsego: n, stroki };
}

/**
 * Разделить список на команды или пары.
 * rezhim: 'komand' (число команд) или 'razmer' (человек в команде).
 */
export function razdelitNaKomandy(elementy, rezhim, znachenie, ist = izBrauzera) {
  const imena = elementy.map((e) => (typeof e === 'string' ? e : e.imya)).filter(Boolean);
  const k = Math.floor(Number(znachenie));
  if (imena.length < 2) return { oshibka: 'Впишите хотя бы 2 участника.' };
  if (!Number.isInteger(k) || k < 1) return { oshibka: 'Укажите целое число больше нуля.' };

  let chisloKomand;
  if (rezhim === 'razmer') {
    if (k > imena.length) return { oshibka: `В списке только ${imena.length}. Уменьшите размер команды.` };
    chisloKomand = Math.max(1, Math.ceil(imena.length / k));
  } else {
    if (k > imena.length) return { oshibka: `В списке только ${imena.length}. Нельзя сделать ${k} команд.` };
    chisloKomand = k;
  }

  return { komandy: komandy(imena, chisloKomand, ist), oshibka: null };
}

/** Перемешать список для очерёдности. */
export function ocherednost(elementy, ist = izBrauzera) {
  const imena = elementy.map((e) => (typeof e === 'string' ? e : e.imya)).filter(Boolean);
  if (imena.length < 2) return { oshibka: 'Впишите хотя бы 2 пункта для перемешивания.' };
  return { spisok: peremeshat(imena, ist), oshibka: null };
}

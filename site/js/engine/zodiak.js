// Движок страницы «Знаки зодиака»: определение знака по дате, животного по году рождения (1950–2035),
// рисование символов SVG линиями без шрифта, схемы созвездий и генератор вопросов тренажёра (не менее 60).
import { CVET_STIHII, KNG, MESYACY, STIHII, ZHIVOTNYE, ZMEENOSEC, ZNAKI } from './zodiak-slova.js';

export { CVET_STIHII, KNG, MESYACY, STIHII, ZHIVOTNYE, ZMEENOSEC, ZNAKI };

const KNG_MAP = new Map(KNG.map(([god, m, d]) => [god, [m, d]]));

/** Проверить и разобрать день и месяц. Возвращает { ok, d, m, oshibka }. */
export function proveritDatu(den, mesyac) {
  const m = Number(String(mesyac ?? '').trim());
  const d = Number(String(den ?? '').trim());
  if (!Number.isInteger(m) || m < 1 || m > 12) return { ok: false, oshibka: 'Выберите месяц от 1 до 12.' };
  const maxD = MESYACY[m - 1][3];
  if (!Number.isInteger(d) || d < 1 || d > maxD) {
    return { ok: false, oshibka: `В месяце ${MESYACY[m - 1][2]} от 1 до ${maxD} дней.` };
  }
  return { ok: true, d, m };
}

/** Определить знак зодиака по дню и месяцу (год не нужен). */
export function znakPoDate(den, mesyac) {
  const p = proveritDatu(den, mesyac);
  if (!p.ok) return { ok: false, oshibka: p.oshibka };
  const { d, m } = p;
  const kod = m * 100 + d;
  for (const z of ZNAKI) {
    const start = z.s[1] * 100 + z.s[0];
    const end = z.po[1] * 100 + z.po[0];
    if (start <= end) {
      if (kod >= start && kod <= end) return { ok: true, znak: z, stihiya: STIHII[z.stihiya], d, m, data: `${d} ${MESYACY[m - 1][1]}` };
    } else if (kod >= start || kod <= end) {
      return { ok: true, znak: z, stihiya: STIHII[z.stihiya], d, m, data: `${d} ${MESYACY[m - 1][1]}` };
    }
  }
  return { ok: false, oshibka: 'Не удалось определить знак для этой даты.' };
}

/** Найти знак по id или порядковому номеру (1..12). */
export function znakPoId(idIliN) {
  if (typeof idIliN === 'number') return ZNAKI.find((z) => z.n === idIliN) ?? null;
  return ZNAKI.find((z) => z.id === String(idIliN)) ?? null;
}

/** Форматировать дату начала восточного Нового года: «10 февраля 2024». */
export function dataKng(god) {
  const k = KNG_MAP.get(Number(god));
  if (!k) return null;
  return `${k[1]} ${MESYACY[k[0] - 1][1]} ${god}`;
}

/** Определить животное и стихию года по восточному календарю. Для 1950–2035 учитывает точную дату Нового года в январе–феврале. */
export function vostochnyyPoGodu(godVvod, mesyacVvod = '', denVvod = '') {
  const s = String(godVvod ?? '').trim();
  if (!s) return { ok: false, oshibka: 'Введите год рождения четырьмя цифрами, например 2016.' };
  if (!/^\d{4}$/.test(s)) return { ok: false, oshibka: 'Введите год четырьмя цифрами, например 1995 или 2016.' };
  const god = Number(s);
  if (god < 1900 || god > 2100) return { ok: false, oshibka: 'Введите год от 1900 до 2100.' };

  const kng = KNG_MAP.get(god) ?? null;
  let kalendGod = god;
  let nuzhnaData = false;
  let utochneno = false;
  let doKng = false;

  if (kng) {
    const ms = String(mesyacVvod ?? '').trim();
    const ds = String(denVvod ?? '').trim();
    if (ms && ds) {
      const p = proveritDatu(ds, ms);
      if (!p.ok) return { ok: false, oshibka: p.oshibka };
      if (p.m < kng[0] || (p.m === kng[0] && p.d < kng[1])) {
        kalendGod = god - 1;
        doKng = true;
      }
      utochneno = true;
    } else if (ms === '1' || ms === '2') {
      nuzhnaData = true;
    }
  }

  const idx = ((kalendGod - 1900) % 12 + 12) % 12;
  const [stihiya, cvet] = CVET_STIHII[((kalendGod % 10) + 10) % 10];
  return {
    ok: true,
    god,
    kalendGod,
    zhivotnoe: ZHIVOTNYE[idx],
    nomer: idx + 1,
    stihiya,
    cvet,
    kngData: kng ? `${kng[1]} ${MESYACY[kng[0] - 1][1]}` : null,
    kng: kng ? { m: kng[0], d: kng[1] } : null,
    vTablice: Boolean(kng),
    nuzhnaData,
    utochneno,
    doKng,
  };
}

/** Вернуть HTML-строку SVG символа знака (рисуется линиями, без шрифта). */
export function simvolSvg(zIliId, razmer = 48, cvet = 'currentColor', tolshchina = 7) {
  const z = typeof zIliId === 'object' ? zIliId : znakPoId(zIliId);
  if (!z) return '';
  return `<svg class="zd-svg" width="${razmer}" height="${razmer}" viewBox="0 0 100 100" fill="none" stroke="${cvet}" stroke-width="${tolshchina}" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Символ знака ${z.imya}"><path d="${z.svg}"/></svg>`;
}

/** Вернуть HTML-строку SVG схемы созвездия. */
export function sozvezdieSvg(zIliId, w = 140, h = 110) {
  const z = typeof zIliId === 'object' ? zIliId : znakPoId(zIliId);
  if (!z) return '';
  const linii = z.rebra.map(([a, b]) => {
    const [x1, y1] = z.zvezdy[a];
    const [x2, y2] = z.zvezdy[b];
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2b6fa8" stroke-width="2.4"/>`;
  }).join('');
  const tochki = z.zvezdy.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="#ffd200" stroke="#121212" stroke-width="1.6"/>`).join('');
  return `<svg class="zd-sozv" width="${w}" height="${h}" viewBox="0 0 100 100" role="img" aria-label="Созвездие ${z.sozv}">${linii}${tochki}</svg>`;
}

/** Собрать таблицу восточного календаря для заданного диапазона лет. */
export function tablicaVostochnogo(ot, doGoda) {
  const out = [];
  for (let g = ot; g <= doGoda; g++) {
    const r = vostochnyyPoGodu(g);
    if (r.ok) out.push(r);
  }
  return out;
}

const sdvinut = (idx, n = 12, k = 3) => {
  const res = [];
  for (let i = 1; i <= k; i++) res.push((idx + i * 2) % n);
  return res;
};

/** Собрать банк уникальных вопросов тренажёра (не менее 60). */
export function voprosyZodiak() {
  const out = [];

  // 1. Знак по дате (24 вопроса: по 2 разные даты на каждый знак, не на границе)
  const datyPrimera = [
    [25, 3], [12, 4], [24, 4], [10, 5], [25, 5], [14, 6],
    [26, 6], [15, 7], [28, 7], [14, 8], [27, 8], [15, 9],
    [28, 9], [14, 10], [28, 10], [12, 11], [27, 11], [14, 12],
    [28, 12], [10, 1], [25, 1], [11, 2], [24, 2], [12, 3],
  ];
  datyPrimera.forEach(([d, m], i) => {
    const r = znakPoDate(d, m);
    const z = r.znak;
    const alt = sdvinut(z.n - 1, 12, 2).map((j) => ZNAKI[j]);
    out.push({
      id: `d-${i + 1}`,
      tip: 'data',
      vopros: `Какой знак зодиака соответствует дате ${d} ${MESYACY[m - 1][1]}?`,
      pokaz: `<p class="zd-q-big">${d} ${MESYACY[m - 1][1]}</p>`,
      verno: z.imya,
      varianty: [z.imya, alt[0].imya, alt[1].imya],
      podskazka: `Период знака ${z.imya}: ${z.daty}.`,
      razbor: `${d} ${MESYACY[m - 1][1]} относится к знаку <b>${z.imya}</b> (${z.daty}), стихия – ${STIHII[z.stihiya].nazv}.`,
    });
  });

  // 2. Порядок знаков (12 вопросов)
  ZNAKI.forEach((z, i) => {
    const sled = ZNAKI[(i + 1) % 12];
    const alt = [ZNAKI[(i + 3) % 12], ZNAKI[(i + 7) % 12]];
    out.push({
      id: `p-${i + 1}`,
      tip: 'poryadok',
      vopros: `Какой знак идёт сразу после знака ${z.imya}?`,
      pokaz: `<p class="zd-q-big">№ ${z.n}: ${z.imya} → ?</p>`,
      verno: sled.imya,
      varianty: [sled.imya, alt[0].imya, alt[1].imya],
      podskazka: `Знак ${z.imya} – № ${z.n}. За ним идёт знак № ${sled.n}.`,
      razbor: `После знака <b>${z.imya}</b> (№ ${z.n}) идёт <b>${sled.imya}</b> (№ ${sled.n}, ${sled.daty}).`,
    });
  });

  // 3. Символ знака (12 вопросов)
  ZNAKI.forEach((z, i) => {
    const alt = [ZNAKI[(i + 4) % 12], ZNAKI[(i + 8) % 12]];
    out.push({
      id: `s-${i + 1}`,
      tip: 'simvol',
      vopros: 'Какому знаку принадлежит этот символ?',
      pokaz: `<div class="zd-q-svg">${simvolSvg(z, 68, '#121212', 7)}</div>`,
      verno: z.imya,
      varianty: [z.imya, alt[0].imya, alt[1].imya],
      podskazka: `Посмотрите на форму линий. Подсказка по стихии: ${STIHII[z.stihiya].nazv}.`,
      razbor: `Это символ знака <b>${z.imya}</b> (${z.daty}, лат. ${z.lat}).`,
    });
  });

  // 4. Созвездие и стихия (12 вопросов)
  ZNAKI.forEach((z, i) => {
    const st = STIHII[z.stihiya];
    const vseSt = Object.values(STIHII).filter((x) => x.id !== z.stihiya);
    out.push({
      id: `c-${i + 1}`,
      tip: 'sozvezdie',
      vopros: `К какой стихии относится знак ${z.imya}?`,
      pokaz: `<p class="zd-q-big">${z.imya}</p>`,
      verno: st.nazv,
      varianty: [st.nazv, vseSt[i % 3].nazv, vseSt[(i + 1) % 3].nazv],
      podskazka: `К стихии ${st.nazv} относятся знаки: ${st.opis}.`,
      razbor: `<b>${z.imya}</b> относится к стихии <b>${st.nazv}</b> (${st.opis}). Созвездие лучше видно вечером: ${z.vidno}.`,
    });
  });

  // 5. Животное по году (12 вопросов: 2024–2035, после восточного Нового года)
  for (let g = 2024; g <= 2035; g++) {
    const r = vostochnyyPoGodu(g, 6, 15);
    const j = r.nomer - 1;
    const alt = [ZHIVOTNYE[(j + 3) % 12], ZHIVOTNYE[(j + 7) % 12]];
    out.push({
      id: `v-${g}`,
      tip: 'vostok',
      vopros: `Какое животное соответствует ${g} году (после восточного Нового года)?`,
      pokaz: `<p class="zd-q-big">${g} год</p>`,
      verno: r.zhivotnoe,
      varianty: [r.zhivotnoe, alt[0], alt[1]],
      podskazka: `В ${g} году восточный Новый год наступает ${r.kngData}.`,
      razbor: `${g} год (с ${r.kngData}) – год <b>${r.zhivotnoe}</b> (${r.stihiya}, ${r.cvet.toLowerCase()} цвет).`,
    });
  }

  return out;
}

/** Перемешать массив (для вариантов ответа). */
export function peremeshat(arr, rand = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Стороны горизонта: направления, азимут, повороты, положение солнца и тренажёр.

export const STORONY = [
  { kod: 'N', sokr: 'С', imya: 'Север', imyaP: 'север', rod: 'севера', na: 'на север', ugol: 0, osnovnaya: true, protiv: 4 },
  { kod: 'NE', sokr: 'СВ', imya: 'Северо-восток', imyaP: 'северо-восток', rod: 'северо-востока', na: 'на северо-восток', ugol: 45, osnovnaya: false, protiv: 5 },
  { kod: 'E', sokr: 'В', imya: 'Восток', imyaP: 'восток', rod: 'востока', na: 'на восток', ugol: 90, osnovnaya: true, protiv: 6 },
  { kod: 'SE', sokr: 'ЮВ', imya: 'Юго-восток', imyaP: 'юго-восток', rod: 'юго-востока', na: 'на юго-восток', ugol: 135, osnovnaya: false, protiv: 7 },
  { kod: 'S', sokr: 'Ю', imya: 'Юг', imyaP: 'юг', rod: 'юга', na: 'на юг', ugol: 180, osnovnaya: true, protiv: 0 },
  { kod: 'SW', sokr: 'ЮЗ', imya: 'Юго-запад', imyaP: 'юго-запад', rod: 'юго-запада', na: 'на юго-запад', ugol: 225, osnovnaya: false, protiv: 1 },
  { kod: 'W', sokr: 'З', imya: 'Запад', imyaP: 'запад', rod: 'запада', na: 'на запад', ugol: 270, osnovnaya: true, protiv: 2 },
  { kod: 'NW', sokr: 'СЗ', imya: 'Северо-запад', imyaP: 'северо-запад', rod: 'северо-запада', na: 'на северо-запад', ugol: 315, osnovnaya: false, protiv: 3 },
];

export const GORODA = [
  { id: 'moscow', imya: 'Москва', lat: 55.7558, lon: 37.6173, tz: 3 },
  { id: 'spb', imya: 'Санкт-Петербург', lat: 59.9343, lon: 30.3351, tz: 3 },
  { id: 'novosibirsk', imya: 'Новосибирск', lat: 55.0084, lon: 82.9357, tz: 7 },
  { id: 'ekb', imya: 'Екатеринбург', lat: 56.8389, lon: 60.6057, tz: 5 },
  { id: 'kazan', imya: 'Казань', lat: 55.7961, lon: 49.1064, tz: 3 },
  { id: 'nnovgorod', imya: 'Нижний Новгород', lat: 56.3269, lon: 44.0059, tz: 3 },
  { id: 'chelyabinsk', imya: 'Челябинск', lat: 55.1644, lon: 61.4368, tz: 5 },
  { id: 'samara', imya: 'Самара', lat: 53.1959, lon: 50.1002, tz: 4 },
  { id: 'omsk', imya: 'Омск', lat: 54.9885, lon: 73.3242, tz: 6 },
  { id: 'rostov', imya: 'Ростов-на-Дону', lat: 47.2357, lon: 39.7015, tz: 3 },
  { id: 'ufa', imya: 'Уфа', lat: 54.7388, lon: 55.9721, tz: 5 },
  { id: 'krasnoyarsk', imya: 'Красноярск', lat: 56.0153, lon: 92.8932, tz: 7 },
];

export const normUgol = (g) => {
  const n = Number(g);
  if (!Number.isFinite(n)) return 0;
  return ((n % 360) + 360) % 360;
};

export const poAzimutu = (g) => {
  const az = normUgol(g);
  const idx = Math.floor((az + 22.5) / 45) % 8;
  return STORONY[idx];
};

export const poSokr = (s) => STORONY.find((x) => x.sokr === s) ?? STORONY[0];
export const poKodu = (k) => STORONY.find((x) => x.kod === k) ?? STORONY[0];

export function razborAzimuta(vvod) {
  const raw = String(vvod ?? '').trim().replace(',', '.').replace('°', '');
  if (raw === '') return { error: 'Введите угол от 0 до 360 градусов.' };
  if (!/^-?\d+(?:\.\d+)?$/.test(raw)) return { error: 'Введите число, например 90 или 225.' };
  const n = Number(raw);
  if (n < 0 || n > 360) return { error: 'Азимут бывает от 0° до 360°.' };
  const az = n === 360 ? 0 : n;
  const st = poAzimutu(az);
  const protivUgol = (az + 180) % 360;
  const protivSt = STORONY[st.protiv];
  const sektorOt = (st.ugol - 22.5 + 360) % 360;
  const sektorDo = (st.ugol + 22.5) % 360;
  return {
    vvod: n,
    azimut: az,
    storona: st,
    protiv: protivSt,
    protivUgol,
    tochno: az === st.ugol,
    sektorOt,
    sektorDo,
  };
}

export function povernis(idxOrSokr) {
  const idx = typeof idxOrSokr === 'number'
    ? ((idxOrSokr % 8) + 8) % 8
    : STORONY.findIndex((x) => x.sokr === idxOrSokr || x.kod === idxOrSokr);
  const i = idx < 0 ? 0 : idx;
  return {
    vperedi: STORONY[i],
    sprava: STORONY[(i + 2) % 8],
    szadi: STORONY[(i + 4) % 8],
    sleva: STORONY[(i + 6) % 8],
  };
}

export function denGoda(isoDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate ?? '').trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  const start = Date.UTC(y, 0, 1);
  return Math.floor((dt.getTime() - start) / 86400000) + 1;
}

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

/** Положение солнца и направление тени. Часы — местное время города (0..23, можно с дробной частью). */
export function solnce(gorodId, isoDate, chas, minuta = 0) {
  const gorod = typeof gorodId === 'object' ? gorodId : (GORODA.find((g) => g.id === gorodId) ?? GORODA[0]);
  const n = denGoda(isoDate);
  if (n === null) return { error: 'Выберите дату из календаря.' };
  const h = Number(chas);
  const min = Number(minuta) || 0;
  if (!Number.isFinite(h) || h < 0 || h > 23.999) return { error: 'Выберите час от 0 до 23.' };

  const gamma = ((2 * Math.PI) / 365) * (n - 1 + (h + min / 60 - 12) / 24);
  const eqtime = 229.18 * (
    0.000075
    + 0.001868 * Math.cos(gamma)
    - 0.032077 * Math.sin(gamma)
    - 0.014615 * Math.cos(2 * gamma)
    - 0.040849 * Math.sin(2 * gamma)
  );
  const decl = 0.006918
    - 0.399912 * Math.cos(gamma)
    + 0.070257 * Math.sin(gamma)
    - 0.006758 * Math.cos(2 * gamma)
    + 0.000907 * Math.sin(2 * gamma)
    - 0.002697 * Math.cos(3 * gamma)
    + 0.00148 * Math.sin(3 * gamma);

  const timeOffset = eqtime + 4 * gorod.lon - 60 * gorod.tz;
  const tst = h * 60 + min + timeOffset;
  const ha = tst / 4 - 180;
  const latR = gorod.lat * RAD;
  const haR = ha * RAD;

  const sinAlt = Math.max(-1, Math.min(1, Math.sin(latR) * Math.sin(decl) + Math.cos(latR) * Math.cos(decl) * Math.cos(haR)));
  const alt = Math.asin(sinAlt) * DEG;

  const east = -Math.cos(decl) * Math.sin(haR);
  const north = Math.cos(latR) * Math.sin(decl) - Math.sin(latR) * Math.cos(decl) * Math.cos(haR);
  const az = ((Math.atan2(east, north) * DEG) + 360) % 360;

  const svetlo = alt > -0.833;
  const sumerki = !svetlo && alt > -6;
  const tenAz = (az + 180) % 360;
  const storona = poAzimutu(az);
  const tenStorona = poAzimutu(tenAz);
  const poldenMin = 720 - timeOffset;
  const poldenChas = Math.floor(((poldenMin % 1440) + 1440) % 1440 / 60);
  const poldenMinut = Math.round(((poldenMin % 60) + 60) % 60) % 60;
  const tenOtno = alt > 1 ? 1 / Math.tan(alt * RAD) : null;

  return {
    gorod,
    data: isoDate,
    chas: h,
    vysota: Math.round(alt * 10) / 10,
    azimut: Math.round(az * 10) / 10,
    sklonenie: Math.round(decl * DEG * 10) / 10,
    storona,
    tenAzimut: Math.round(tenAz * 10) / 10,
    tenStorona,
    svetlo,
    sumerki,
    tenOtno: tenOtno !== null ? Math.round(tenOtno * 100) / 100 : null,
    polden: `${String(poldenChas).padStart(2, '0')}:${String(poldenMinut).padStart(2, '0')}`,
  };
}

/** Время истинного солнечного полдня в городе (ч, мин). */
export function solnechnyyPolden(gorodId, isoDate) {
  const s = solnce(gorodId, isoDate, 12, 0);
  if (s.error) return s;
  const [hh, mm] = s.polden.split(':').map(Number);
  return solnce(gorodId, isoDate, hh, mm);
}

/** Сумма всех заданий тренажёра (не меньше 80). */
const SMESHAT = (arr, rand) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const rndPosev = (seed = 1) => {
  let s = Number(seed) >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

function kletkiPlanSvg(a, b, metkaA, metkaB) {
  const n = 5;
  const cell = 28;
  const ox = 20;
  const oy = 18;
  const w = n * cell;
  let s = `<svg class="gr-plan-svg" viewBox="0 0 ${w + 40} ${w + 36}" width="${w + 40}" height="${w + 36}" role="img" aria-label="План на клетках">`;
  s += `<text x="${ox + w / 2}" y="12" font-size="11" font-weight="700" text-anchor="middle" fill="#222">С</text>`;
  for (let i = 0; i <= n; i++) {
    s += `<line x1="${ox + i * cell}" y1="${oy}" x2="${ox + i * cell}" y2="${oy + w}" stroke="#c9c5b8" stroke-width="1"/>`;
    s += `<line x1="${ox}" y1="${oy + i * cell}" x2="${ox + w}" y2="${oy + i * cell}" stroke="#c9c5b8" stroke-width="1"/>`;
  }
  const ax = ox + a[0] * cell + cell / 2;
  const ay = oy + a[1] * cell + cell / 2;
  const bx = ox + b[0] * cell + cell / 2;
  const by = oy + b[1] * cell + cell / 2;
  s += `<circle cx="${ax}" cy="${ay}" r="7" fill="#1d7a37"/><text x="${ax}" y="${ay + 3.5}" font-size="9" font-weight="700" text-anchor="middle" fill="#fff">${metkaA}</text>`;
  s += `<circle cx="${bx}" cy="${by}" r="7" fill="#c2185b"/><text x="${bx}" y="${by + 3.5}" font-size="9" font-weight="700" text-anchor="middle" fill="#fff">${metkaB}</text>`;
  s += `<text x="${ox + w / 2}" y="${oy + w + 13}" font-size="11" font-weight="700" text-anchor="middle" fill="#222">Ю</text>`;
  s += '</svg>';
  return s;
}

export const VIDY_TR = {
  vse: 'Все задания',
  mezhdu: 'Между сторонами',
  protiv: 'Что напротив',
  azimut: 'Азимут',
  plan: 'План на клетках',
  solnce: 'Солнце и часы',
  povorot: 'Повороты',
};

function sdelatZadaniya() {
  const list = [];
  const dob = (vid, pole, vopros, verno, losh1, losh2, h, razbor) => {
    const idx = list.length;
    const raw = [
      { t: verno, verno: true, h },
      { t: losh1, verno: false, h },
      { t: losh2, verno: false, h },
    ];
    // Сразу перемешиваем позиции без перекоса в первую кнопку.
    const sd = (idx * 2 + 1) % 3;
    const v = [raw[sd % 3], raw[(sd + 1) % 3], raw[(sd + 2) % 3]];
    list.push({ id: `g${idx + 1}`, vid, pole, vopros, verno, razbor, v });
  };

  // 1. Между сторонами (16 заданий)
  const mezhduPairs = [
    [0, 2, 1], [2, 4, 3], [4, 6, 5], [6, 0, 7],
    [2, 0, 1], [4, 2, 3], [6, 4, 5], [0, 6, 7],
  ];
  for (const [a, b, mid] of mezhduPairs) {
    const x = STORONY[a]; const y = STORONY[b]; const m = STORONY[mid];
    dob(
      'mezhdu',
      `${x.imya} и ${y.imyaP}`,
      'Какая сторона горизонта находится между ними?',
      m.imya,
      STORONY[m.protiv].imya,
      STORONY[(mid + 2) % 8].imya,
      'Соедини названия двух соседних сторон. Сначала север или юг, потом восток или запад.',
      `Между ${x.sokr} и ${y.sokr} лежит ${m.imya.toLowerCase()} (${m.sokr}, ${m.ugol}°).`,
    );
  }
  for (const i of [1, 3, 5, 7]) {
    const m = STORONY[i];
    const a = STORONY[(i + 7) % 8];
    const b = STORONY[(i + 1) % 8];
    dob(
      'mezhdu',
      `<b>${m.imya} (${m.sokr})</b>`,
      'Между какими основными сторонами лежит эта сторона?',
      `${a.imya} и ${b.imyaP}`,
      `${STORONY[(i + 3) % 8].imya} и ${STORONY[(i + 5) % 8].imyaP}`,
      `${a.imya} и ${STORONY[b.protiv].imyaP}`,
      'Посмотри на две части слова.',
      `${m.imya} находится между ${a.sokr} и ${b.sokr}.`,
    );
  }
  for (const [i, sokr] of [[1, 'СВ'], [3, 'ЮВ'], [5, 'ЮЗ'], [7, 'СЗ']]) {
    const m = STORONY[i];
    dob(
      'mezhdu',
      `Сокращение: <b>${sokr}</b>`,
      'Как читается это сокращение?',
      m.imya,
      STORONY[(i + 2) % 8].imya,
      STORONY[m.protiv].imya,
      'Первая буква – север или юг, вторая – восток или запад.',
      `${sokr} означает «${m.imya.toLowerCase()}» (${m.ugol}°).`,
    );
  }

  // 2. Что напротив (16 заданий)
  for (const s of STORONY) {
    const p = STORONY[s.protiv];
    dob(
      'protiv',
      `<b>${s.imya} (${s.sokr})</b>`,
      'Какая сторона горизонта находится точно напротив?',
      p.imya,
      STORONY[(s.protiv + 2) % 8].imya,
      STORONY[(s.protiv + 6) % 8].imya,
      'Проведи прямую линию через центр компаса.',
      `Напротив ${s.rod} находится ${p.imyaP} (${p.sokr}). Разница – 180°.`,
    );
  }
  const imenaProtiv = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];
  STORONY.forEach((s, i) => {
    const p = STORONY[s.protiv];
    dob(
      'protiv',
      `${imenaProtiv[i]} стоит лицом ${s.na}.`,
      'Какая сторона горизонта за спиной?',
      p.imya,
      STORONY[(i + 2) % 8].imya,
      STORONY[(i + 6) % 8].imya,
      'За спиной всегда противоположная сторона.',
      `Лицом ${s.na} – значит за спиной ${p.imyaP} (${p.sokr}).`,
    );
  });

  // 3. Азимут (18 заданий)
  for (const s of STORONY) {
    dob(
      'azimut',
      `Азимут: <b>${s.ugol}°</b>`,
      'На какую сторону горизонта указывает этот азимут?',
      s.imya,
      STORONY[(STORONY.indexOf(s) + 2) % 8].imya,
      STORONY[s.protiv].imya,
      'Считай от севера (0°) по часовой стрелке: 90° – восток, 180° – юг, 270° – запад.',
      `Азимут ${s.ugol}° – это ${s.imyaP} (${s.sokr}).`,
    );
  }
  for (const s of STORONY) {
    const idx = STORONY.indexOf(s);
    dob(
      'azimut',
      `<b>${s.imya} (${s.sokr})</b>`,
      'Какой азимут у этой стороны горизонта?',
      `${s.ugol}°`,
      `${STORONY[(idx + 2) % 8].ugol}°`,
      `${STORONY[(idx + 4) % 8].ugol}°`,
      'От севера каждые 45° – новая сторона по часовой стрелке.',
      `${s.imya} соответствует азимуту ${s.ugol}°${s.ugol === 0 ? ' (или 360°)' : ''}.`,
    );
  }
  dob(
    'azimut',
    'Азимут: <b>360°</b>',
    'Куда указывает азимут 360°?',
    'Север',
    'Юг',
    'Восток',
    'Полный круг возвращает стрелку к началу отсчёта.',
    'Азимут 360° совпадает с 0° – это север.',
  );
  dob(
    'azimut',
    'Азимут: <b>100°</b>',
    'К какой стороне горизонта ближе всего 100°?',
    'Восток',
    'Юго-восток',
    'Северо-восток',
    'Сравни с ближайшей основной стороной: 90° – это восток.',
    '100° всего на 10° больше 90°. Это восток.',
  );

  // 4. План местности на клетках (16 заданий)
  const marshruty = [
    [[2, 3], [2, 1], 'А', 'Б', 'Коля идёт из точки А в точку Б.', 0],
    [[1, 2], [3, 2], 'А', 'Б', 'Лена идёт от дома (А) к школе (Б).', 2],
    [[2, 1], [2, 3], 'А', 'Б', 'Петя идёт от парка (А) к реке (Б).', 4],
    [[3, 2], [1, 2], 'А', 'Б', 'Оля идёт от магазина (А) к дому (Б).', 6],
    [[1, 3], [3, 1], 'А', 'Б', 'Миша идёт из А в Б по прямой.', 1],
    [[1, 1], [3, 3], 'А', 'Б', 'Катя идёт из А в Б по прямой.', 3],
    [[3, 1], [1, 3], 'А', 'Б', 'Света идёт из А в Б по прямой.', 5],
    [[3, 3], [1, 1], 'А', 'Б', 'Игорь идёт из А в Б по прямой.', 7],
    [[0, 4], [0, 0], 'А', 'Б', 'Прямая дорога на плане из А в Б.', 0],
    [[0, 2], [4, 2], 'А', 'Б', 'Прямая тропа из А в Б.', 2],
    [[4, 0], [4, 4], 'А', 'Б', 'Короткая дорожка из А в Б.', 4],
    [[4, 3], [0, 3], 'А', 'Б', 'Улица от А до Б.', 6],
    [[0, 4], [4, 0], 'А', 'Б', 'Через поле от А к Б.', 1],
    [[0, 0], [4, 4], 'А', 'Б', 'Через лес от А к Б.', 3],
    [[4, 0], [0, 4], 'А', 'Б', 'К мосту от А к Б.', 5],
    [[4, 4], [0, 0], 'А', 'Б', 'На холм от А к Б.', 7],
  ];
  for (const [a, b, mA, mB, text, stIdx] of marshruty) {
    const verno = STORONY[stIdx];
    dob(
      'plan',
      `${kletkiPlanSvg(a, b, mA, mB)}<br>${text}`,
      'В какую сторону нужно идти?',
      verno.imya,
      STORONY[verno.protiv].imya,
      STORONY[(stIdx + 2) % 8].imya,
      'Сверху на плане север, внизу юг, справа восток, слева запад.',
      `Из ${mA} в ${mB} путь ведёт ${verno.na} (${verno.sokr}).`,
    );
  }

  // 5. Солнце и часы (14 заданий)
  const solnceItems = [
    ['В полдень солнце в России поднимается выше всего.', 'В какой стороне неба оно находится?', 'Юг', 'Север', 'Запад', 'В северном полушарии в полдень солнце всегда на юге.', 'В полдень солнце на юге, а тень указывает на север.'],
    ['В полдень ты смотришь на свою тень.', 'Куда падает тень от человека?', 'На север', 'На юг', 'На восток', 'Тень падает в сторону, противоположную солнцу.', 'Солнце на юге – значит, тень падает на север.'],
    ['День весеннего равноденствия (20 марта).', 'Где восходит солнце?', 'На востоке', 'На западе', 'На севере', 'В дни равноденствия солнце встаёт точно на востоке.', '20 марта солнце восходит на востоке.'],
    ['День осеннего равноденствия (22–23 сентября).', 'Где заходит солнце?', 'На западе', 'На востоке', 'На юге', 'В дни равноденствия солнце садится точно на западе.', 'Осенью в равноденствие солнце заходит на западе.'],
    ['Утром солнце только поднялось над горизонтом.', 'В какую сторону тянется длинная тень?', 'На запад', 'На восток', 'На юг', 'Утром солнце на востоке. Тень уходит в обратную сторону.', 'Тень от утреннего солнца падает на запад.'],
    ['Вечером солнце садится за лес.', 'В какую сторону показывает тень от дерева?', 'На восток', 'На запад', 'На север', 'Вечером солнце на западе.', 'Вечером тень направлена на восток.'],
    ['Полярная звезда ночью сияет над горизонтом.', 'Какую сторону горизонта она показывает?', 'Север', 'Юг', 'Восток', 'Полярная звезда находится почти прямо над северным полюсом.', 'Если встать лицом к Полярной звезде, впереди будет север.'],
    ['Определи по часам со стрелками: 12 часов дня.', 'Направь часовую стрелку на солнце. Где будет юг?', 'Там же, где цифра 12', 'Напротив цифры 6', 'Справа от 12', 'В полдень часовая стрелка и отметка 12 совпадают.', 'В полдень солнце на юге – и стрелка, и цифра 12 смотрят на юг.'],
    ['На улице 16 часов (4 часа дня).', 'Куда делить угол пополам по часам со стрелками?', 'Между 4 и 12 (на 2)', 'Между 4 и 6', 'Между 12 и 9', 'Сложи направление часовой стрелки и отметку 12 и раздели угол пополам.', 'Половина дуги между стрелкой на 4 и цифрой 12 указывает примерно на юг.'],
    ['У Коли в руках магнитный компас.', 'Куда указывает северный (синий или красный) конец стрелки?', 'На север', 'На юг', 'На восток', 'Магнитная стрелка выстраивается вдоль линий Земли: северный конец – на север.', 'Обычно синий или помеченный конец стрелки показывает на север.'],
    ['Лена увидела мох на северной стороне камня.', 'Можно ли полностью доверять только этому признаку?', 'Нет, это ненадёжный признак', 'Да, мох растёт только на севере', 'Да, но только зимой', 'Мох любит тень и сырость, а они бывают не только с севера.', 'Мох может расти с любой тенистой стороны. Нужна проверка по солнцу или компасу.'],
    ['В полдень солнце стоит над рекой справа от Пети.', 'В какую сторону идёт Петя?', 'На восток', 'На запад', 'На север', 'Если юг справа, представь, куда смотрит лицо.', 'Юг справа, значит север слева, а впереди – восток.'],
    ['На рассвете 20 марта солнце светит прямо в спину Оле.', 'Куда идёт Оля?', 'На запад', 'На восток', 'На юг', 'Солнце встаёт на востоке. Если оно за спиной, впереди противоположная сторона.', 'Восток сзади, значит Оля идёт на запад.'],
    ['Ночью Миша встал лицом к Полярной звезде.', 'Какая сторона горизонта справа от него?', 'Восток', 'Запад', 'Юг', 'Впереди север. Поверни голову направо на 90°.', 'Если лицом на север, справа восток, слева запад, сзади юг.'],
  ];
  for (const [pole, vopros, verno, l1, l2, h, razbor] of solnceItems) {
    dob('solnce', pole, vopros, verno, l1, l2, h, razbor);
  }

  // 6. Повороты (16 заданий)
  const povorotData = [
    [0, 'направо', 2], [0, 'налево', 6], [0, 'кругом (на 180°)', 4],
    [2, 'направо', 4], [2, 'налево', 0], [2, 'кругом (на 180°)', 6],
    [4, 'направо', 6], [4, 'налево', 2], [4, 'кругом (на 180°)', 0],
    [6, 'направо', 0], [6, 'налево', 4], [6, 'кругом (на 180°)', 2],
    [1, 'направо', 3], [3, 'направо', 5], [5, 'налево', 3], [7, 'направо', 1],
  ];
  const imenaPov = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];
  povorotData.forEach(([start, turn, end], i) => {
    const s = STORONY[start];
    const e = STORONY[end];
    const losh1 = STORONY[e.protiv].kod === s.kod ? STORONY[(end + 2) % 8] : STORONY[e.protiv];
    dob(
      'povorot',
      `${imenaPov[i % imenaPov.length]} стоит лицом ${s.na} и поворачивается <b>${turn}</b>.`,
      'В какую сторону теперь смотрит?',
      e.imya,
      losh1.imya,
      STORONY[start].imya,
      'Встань мысленно лицом в нужную сторону. Поворот направо добавляет 90°.',
      `Было: ${s.imyaP} (${s.ugol}°). После поворота ${turn}: ${e.imyaP} (${e.ugol}°).`,
    );
  });

  return list;
}

export const ZADANIYA = sdelatZadaniya();

export function seriya(vid = 'vse', kol = 8, seed = 1) {
  const rand = rndPosev(seed);
  const pool = vid === 'vse' ? ZADANIYA : ZADANIYA.filter((z) => z.vid === vid);
  return SMESHAT(pool, rand).slice(0, Math.min(kol, pool.length)).map((z) => ({
    ...z,
    v: SMESHAT(z.v, rand),
  }));
}

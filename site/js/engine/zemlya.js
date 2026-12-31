// Движок страницы «Строение Земли»: расчёт слоя и температуры по глубине, схемы SVG и выборка вопросов.
import { KOLA_M, RADIUS_ZEMLI, SLOI, VIDY_KORY, VOPROSY } from './zemlya-slova.js';

export { KOLA_M, RADIUS_ZEMLI, SLOI, VIDY_KORY, VOPROSY };

const bezEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const sloyPoKodu = (id) => SLOI.find((s) => s.id === id) ?? null;

/** Линейная оценка температуры внутри слоя (округление до 10 °C для глубин глубже коры). */
export function primTemp(glubina) {
  const g = Math.max(0, Math.min(RADIUS_ZEMLI, Number(glubina)));
  if (g <= 35) return Math.round(15 + (g / 35) * (600 - 15));
  if (g <= 660) return Math.round((600 + ((g - 35) / (660 - 35)) * (1600 - 600)) / 10) * 10;
  if (g <= 2900) return Math.round((1600 + ((g - 660) / (2900 - 660)) * (3500 - 1600)) / 10) * 10;
  if (g <= 5150) return Math.round((4000 + ((g - 2900) / (5150 - 2900)) * (5000 - 4000)) / 10) * 10;
  return Math.round((5000 + ((g - 5150) / (RADIUS_ZEMLI - 5150)) * (6000 - 5000)) / 10) * 10;
}

/** Разобрать строку ввода глубины: поддерживает запятую, точку и обычную дробь a/b. */
export function razobratGlubinu(raw) {
  const t = String(raw ?? '').trim().replace(/\s+/g, '').replace('−', '-');
  if (!t) return { ok: false, oshibka: 'Впишите глубину в километрах: от 0 до 6371.' };
  let val;
  if (/^-?\d+\/\d+$/.test(t)) {
    const [a, b] = t.split('/').map(Number);
    if (b === 0) return { ok: false, oshibka: 'На ноль делить нельзя. Впишите глубину от 0 до 6371 км.' };
    val = a / b;
  } else {
    const norm = t.replace(',', '.');
    if (!/^-?\d+(\.\d+)?$/.test(norm)) {
      return { ok: false, oshibka: 'Нужно число в километрах, например 12,3 или 2900.' };
    }
    val = Number(norm);
  }
  if (!Number.isFinite(val)) return { ok: false, oshibka: 'Слишком большое число. Впишите глубину от 0 до 6371 км.' };
  if (val < 0) return { ok: false, oshibka: 'Глубина не может быть отрицательной. Впишите число от 0 до 6371 км.' };
  if (val > RADIUS_ZEMLI) {
    return { ok: false, oshibka: `Глубина не может превышать радиус Земли (${RADIUS_ZEMLI} км).` };
  }
  const sloy = sloyPoGlubine(val);
  const temp = primTemp(val);
  const doCentra = Math.round((RADIUS_ZEMLI - val) * 10) / 10;
  let zametka = '';
  if (val === 0) zametka = 'Вы на поверхности Земли.';
  else if (val <= 12.262) zametka = 'Эта глубина меньше Кольской сверхглубокой скважины (12 262 м).';
  else if (val < 35) zametka = 'Под материками здесь ещё кора, а под океанами уже верхняя мантия.';
  else if (val === RADIUS_ZEMLI) zametka = 'Вы в самом центре Земли.';
  return { ok: true, glubina: val, sloy, temp, doCentra, zametka };
}

export function sloyPoGlubine(glubina) {
  const g = Math.max(0, Math.min(RADIUS_ZEMLI, Number(glubina)));
  if (g < 35) return SLOI[0];
  if (g < 660) return SLOI[1];
  if (g < 2900) return SLOI[2];
  if (g < 5150) return SLOI[3];
  return SLOI[4];
}

export const formatKm = (n) => String(Math.round(n * 10) / 10).replace('.', ',');

/** Интерактивная схема SVG: Земля в разрезе (клин вырезан) с кликабельными слоями. */
export function svgRazrez(aktivnyy = 'kora') {
  const cx = 148;
  const cy = 152;
  // Радиусы рисунка (наглядно читаемые на телефоне)
  const R = { kora: 122, vmantiya: 112, nmantiya: 88, vyadro: 56, inyadro: 26 };
  const a1 = -90 * (Math.PI / 180);
  const a2 = 15 * (Math.PI / 180);
  const pt = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const sekat = (r) => {
    const [x1, y1] = pt(r, a1);
    const [x2, y2] = pt(r, a2);
    return `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
  };
  const klin = (id, r) => {
    const s = sloyPoKodu(id);
    const act = id === aktivnyy;
    const sw = act ? 3 : 1.3;
    const stroke = act ? '#121212' : '#222';
    return `<path d="${sekat(r)}" fill="${s.cvet}" stroke="${stroke}" stroke-width="${sw}" data-sloy="${id}" class="zm-sloy${act ? ' active' : ''}" role="button" tabindex="0" aria-label="${bezEsc(s.nazv)} (${bezEsc(s.diapazon)})"/>`;
  };
  // Внешняя часть шара (255°) – земная кора и лёгкая тень материка
  const [x1, y1] = pt(R.kora, a1);
  const [x2, y2] = pt(R.kora, a2);
  const shar = `M ${x2.toFixed(1)} ${y2.toFixed(1)} A ${R.kora} ${R.kora} 0 1 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${cx} ${cy} Z`;
  // Выноски справа (вне круга, не пересекают друг друга и не выходят за viewBox 0 0 380 300)
  const pod = [
    ['kora', 117, -76, 286, 36, 'Земная кора', '0–70 км'],
    ['vmantiya', 100, -48, 286, 86, 'Верхняя мантия', '35–660 км'],
    ['nmantiya', 72, -18, 286, 138, 'Нижняя мантия', '660–2900 км'],
    ['vyadro', 41, -8, 286, 190, 'Внешнее ядро', '2900–5150 км'],
    ['inyadro', 14, -40, 286, 242, 'Внутреннее ядро', '5150–6371 км'],
  ];
  const vynoski = pod.map(([id, rr, ang, tx, ty, t1, t2]) => {
    const [px, py] = pt(rr, ang * (Math.PI / 180));
    const act = id === aktivnyy;
    return `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${tx - 6}" y2="${ty}" stroke="${act ? '#b30062' : '#444'}" stroke-width="${act ? 1.8 : 1}"/>` +
      `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.6" fill="${act ? '#b30062' : '#222'}"/>` +
      `<text x="${tx}" y="${ty - 3}" font-size="11.5" font-weight="${act ? 700 : 600}" fill="${act ? '#b30062' : '#121212'}" data-sloy="${id}" class="zm-pod">${t1}</text>` +
      `<text x="${tx}" y="${ty + 11}" font-size="10.2" fill="#444" data-sloy="${id}" class="zm-pod">${t2}</text>`;
  }).join('');

  return `<svg class="zm-svg" viewBox="0 0 400 296" role="img" aria-label="Схема строения Земли в разрезе">` +
    `<path d="${shar}" fill="#4d8fc9" stroke="#121212" stroke-width="1.5"/>` +
    `<path d="M 66 86 Q 92 64 114 90 Q 124 116 98 134 Q 70 128 66 86 Z" fill="#6ab064" opacity="0.9"/>` +
    `<path d="M 88 168 Q 112 162 126 196 Q 108 232 82 222 Q 70 194 88 168 Z" fill="#6ab064" opacity="0.9"/>` +
    `<path d="M 134 226 Q 170 218 190 242 Q 160 264 128 250 Z" fill="#6ab064" opacity="0.9"/>` +
    klin('kora', R.kora) +
    klin('vmantiya', R.vmantiya) +
    klin('nmantiya', R.nmantiya) +
    klin('vyadro', R.vyadro) +
    klin('inyadro', R.inyadro) +
    vynoski +
    `<text x="200" y="288" text-anchor="middle" font-size="10.5" fill="#444">Нажмите на слой. Толщина коры увеличена для наглядности.</text>` +
    `</svg>`;
}

/** Схема SVG: сравнение материковой и океанической земной коры. */
export function svgKora() {
  return `<svg class="zm-kora-svg" viewBox="0 0 400 220" role="img" aria-label="Сравнение материковой и океанической земной коры">` +
    // Фон (небо)
    `<rect x="0" y="0" width="400" height="220" fill="#fffdf6"/>` +
    // Заголовки
    `<text x="108" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#121212">Материковая кора</text>` +
    `<text x="108" y="37" text-anchor="middle" font-size="10.5" fill="#444">30–70 км</text>` +
    `<text x="302" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#121212">Океаническая кора</text>` +
    `<text x="302" y="37" text-anchor="middle" font-size="10.5" fill="#444">5–10 км</text>` +
    // Материк: гора + 3 слоя
    `<polygon points="24,62 60,44 96,62 192,62 192,84 24,84" fill="#d9c08e" stroke="#222" stroke-width="1"/>` +
    `<rect x="24" y="84" width="168" height="44" fill="#e59d84" stroke="#222" stroke-width="1"/>` +
    `<rect x="24" y="128" width="168" height="38" fill="#777c85" stroke="#222" stroke-width="1"/>` +
    `<rect x="24" y="166" width="168" height="40" fill="#d96b2b" stroke="#222" stroke-width="1"/>` +
    `<text x="108" y="77" text-anchor="middle" font-size="11" font-weight="600" fill="#121212">Осадочный слой</text>` +
    `<text x="108" y="110" text-anchor="middle" font-size="11" font-weight="600" fill="#121212">Гранитный слой</text>` +
    `<text x="108" y="151" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">Базальтовый слой</text>` +
    `<text x="108" y="190" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">Верхняя мантия</text>` +
    // Океан: вода + 2 слоя + мантия
    `<rect x="218" y="62" width="168" height="34" fill="#64a7de" stroke="#222" stroke-width="1"/>` +
    `<rect x="218" y="96" width="168" height="22" fill="#d9c08e" stroke="#222" stroke-width="1"/>` +
    `<rect x="218" y="118" width="168" height="28" fill="#777c85" stroke="#222" stroke-width="1"/>` +
    `<rect x="218" y="146" width="168" height="60" fill="#d96b2b" stroke="#222" stroke-width="1"/>` +
    `<text x="302" y="83" text-anchor="middle" font-size="11" font-weight="600" fill="#121212">Вода океана</text>` +
    `<text x="302" y="111" text-anchor="middle" font-size="10.5" font-weight="600" fill="#121212">Осадочный слой</text>` +
    `<text x="302" y="136" text-anchor="middle" font-size="10.5" font-weight="600" fill="#fff">Базальтовый слой</text>` +
    `<text x="302" y="180" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">Верхняя мантия</text>` +
    `</svg>`;
}

/** Выбрать n случайных неповторяющихся вопросов для trenazher.js. */
export function vzyatVoprosy(n = 10, rng = Math.random) {
  const pool = VOPROSY.map(([vopros, verno, nevernye, poyasnenie], i) => {
    const varList = [
      { t: verno, verno: true, h: '' },
      ...nevernye.map((t) => ({ t, verno: false, h: poyasnenie })),
    ];
    for (let j = varList.length - 1; j > 0; j--) {
      const k = Math.floor(rng() * (j + 1));
      [varList[j], varList[k]] = [varList[k], varList[j]];
    }
    return { id: i + 1, vopros, verno, poyasnenie, varList };
  });
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(n, pool.length));
}

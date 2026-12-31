// Чистый движок «Тренажёра печати»: расчёт скорости и ошибок, уроки, труднейшие буквы и SVG-схемы.
import { esc, okrugl } from './schet.js';
import { PALCY, PALEC_CVET, PALEC_IMYA, RYADY, UROKI_EN, UROKI_RU } from './pechat-slova.js';

export { PALCY, PALEC_CVET, PALEC_IMYA, RYADY, UROKI_EN, UROKI_RU };

/** Скорость набора в знаках в минуту. Точное значение через «=», округлённое через «≈». */
export function skoro(znakov, sekund) {
  if (!Number.isFinite(znakov) || !Number.isFinite(sekund) || znakov <= 0 || sekund <= 0) {
    return { zpm: 0, tochno: true, stroka: '= 0 зн/мин' };
  }
  const chisl = znakov * 60;
  const tochno = chisl % sekund === 0;
  const zpm = Math.round(chisl / sekund);
  const v = chisl / sekund;
  return {
    zpm,
    tochno,
    stroka: tochno ? `= ${chisl / sekund} зн/мин` : `≈ ${Math.round(v)} зн/мин`,
  };
}

/** Доля ошибок в процентах от общего числа нажатий (верные + ошибки). */
export function oshibokProc(oshibok, vsego) {
  if (!Number.isFinite(oshibok) || !Number.isFinite(vsego) || oshibok <= 0 || vsego <= 0) {
    return { proc: 0, tochno: true, stroka: '= 0%' };
  }
  const o = Math.max(0, oshibok);
  const ch = o * 100;
  const v = ch / vsego;
  const tochno = (ch * 10) % vsego === 0 && Math.abs(Math.round(v * 10) / 10 - v) < 1e-12;
  const proc = Math.round(v * 10) / 10;
  const txt = okrugl(proc, 1);
  return {
    proc,
    tochno,
    stroka: tochno ? `= ${txt}%` : `≈ ${txt}%`,
  };
}

/** Найти клавишу и палец для символа в заданной раскладке ('ru' | 'en'). */
export function palecPoBukve(ch, raskladka = 'ru') {
  if (ch === undefined || ch === null || ch === '') return null;
  if (ch === ' ') {
    return { palec: 'th', cvet: PALEC_CVET.th, imya: PALEC_IMYA.th, klavisha: 'Пробел', shift: false };
  }
  const iNorm = raskladka === 'en' ? 1 : 0;
  const iShift = raskladka === 'en' ? 3 : 2;
  for (const ryad of RYADY) {
    for (const k of ryad) {
      if (k[iNorm] === ch) {
        return { palec: k[4], cvet: PALEC_CVET[k[4]], imya: PALEC_IMYA[k[4]], klavisha: k[iNorm], shift: false };
      }
      if (k[iShift] === ch) {
        return { palec: k[4], cvet: PALEC_CVET[k[4]], imya: PALEC_IMYA[k[4]], klavisha: k[iNorm], shift: true };
      }
    }
  }
  return null;
}

/** Множество всех символов, разрешённых к уроку с индексом nomer (включая пробел). */
export function izuchennyeBukvy(uroki, nomer) {
  const s = new Set([' ']);
  for (let i = 0; i <= nomer && i < uroki.length; i++) {
    for (const c of uroki[i][2]) s.add(c);
  }
  return s;
}

/** Возвращает массив символов из текста урока, которые ещё не были изучены. */
export function proveritUrok(uroki, nomer) {
  const razresheno = izuchennyeBukvy(uroki, nomer);
  const plohie = [];
  for (const c of uroki[nomer][3]) {
    if (!razresheno.has(c) && !plohie.includes(c)) plohie.push(c);
  }
  return plohie;
}

/** Сортировка трудных букв по убыванию числа ошибок. */
export function trudnyeBukvy(oshibkiPoBukve, limit = 6) {
  return Object.entries(oshibkiPoBukve || {})
    .filter(([k, n]) => k !== '' && n > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit);
}

/** Собрать строку упражнения из списка трудных букв. */
export function urokIzTrudnyh(bukvy, raskladka = 'ru') {
  const list = (bukvy || []).map((x) => (Array.isArray(x) ? x[0] : x)).filter((c) => c && c !== ' ');
  if (!list.length) return raskladka === 'en' ? 'fj dk sl a; gh' : 'ао вл ыд пр';
  const chasti = [];
  for (let i = 0; i < 6; i++) {
    const a = list[i % list.length];
    const b = list[(i + 1) % list.length];
    const c = list[(i + 2) % list.length];
    chasti.push(list.length === 1 ? `${a}${a}${a}${a}` : `${a}${b}${a}${c}`);
  }
  return chasti.join(' ');
}

/** Схема SVG клавиатуры с цветами пальцев и подсветкой нужной клавиши. */
export function klaviaturaSvg(raskladka = 'ru', aktivnaya = '') {
  const iNorm = raskladka === 'en' ? 1 : 0;
  const info = palecPoBukve(aktivnaya, raskladka);
  const nuzhenShift = Boolean(info?.shift);
  const domashnie = raskladka === 'en' ? new Set(['f', 'j']) : new Set(['а', 'о']);
  const cell = 42;
  const gap = 4;
  const pad = 8;
  const W = 14.6 * cell + 13 * gap + pad * 2;
  const H = 5 * cell + 4 * gap + pad * 2;
  const parts = [
    `<svg class="pc-kb-svg" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="Схема клавиатуры ${raskladka === 'en' ? 'английской' : 'русской'} раскладки">`,
    `<rect x="1" y="1" width="${(W - 2).toFixed(0)}" height="${(H - 2).toFixed(0)}" rx="10" fill="#f3f4f6" stroke="#222" stroke-width="2"/>`,
  ];

  RYADY.forEach((ryad, ri) => {
    const y = pad + ri * (cell + gap);
    let x = pad;
    if (ri === 4) {
      x = pad + 4.1 * (cell + gap);
    }
    ryad.forEach((k) => {
      const w = k[5] * cell + (k[5] - 1) * gap;
      const label = k[iNorm] === ' ' ? 'Пробел' : k[iNorm];
      const palec = k[4];
      const fillBase = PALEC_CVET[palec] || '#fff';
      const isTarget = Boolean(info && (
        (aktivnaya === ' ' && k[iNorm] === ' ')
        || (aktivnaya !== ' ' && k[iNorm] === info.klavisha)
      ));
      const isShift = Boolean(nuzhenShift && k[iNorm] === 'Shift' && (
        (info.palec.startsWith('l') && palec === 'rm')
        || (info.palec.startsWith('r') && palec === 'lm')
      ));
      const active = isTarget || isShift;
      const fill = active ? '#1f2937' : fillBase;
      const textFill = active ? '#ffe27a' : '#121212';
      const stroke = active ? '#b30062' : '#333';
      const sw = active ? 3 : 1.4;
      parts.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${cell}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`);
      const fs = label.length > 2 ? 12 : 16;
      const display = label.length === 1 && label !== label.toUpperCase() && !nuzhenShift ? label.toUpperCase() : label;
      parts.push(`<text x="${(x + w / 2).toFixed(1)}" y="${(y + cell / 2 + fs * 0.35).toFixed(1)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${textFill}">${esc(display)}</text>`);
      if (domashnie.has(k[iNorm])) {
        parts.push(`<rect x="${(x + w / 2 - 6).toFixed(1)}" y="${(y + cell - 7).toFixed(1)}" width="12" height="2.6" rx="1.2" fill="${active ? '#ffe27a' : '#121212'}"/>`);
      }
      x += w + gap;
    });
  });

  parts.push('</svg>');
  return parts.join('');
}

/** Схема SVG: как положить руки на средний (домашний) ряд клавиатуры. */
export function rukiSvg() {
  const fingersLeft = [
    ['Ф', PALEC_CVET.lm, 38, 62, 24, 58, 'Мизинец'],
    ['Ы', PALEC_CVET.lb, 68, 42, 26, 78, 'Безымян.'],
    ['В', PALEC_CVET.ls, 100, 30, 26, 90, 'Средний'],
    ['А', PALEC_CVET.lu, 132, 42, 26, 78, 'Указат.'],
    ['Пробел', PALEC_CVET.th, 168, 92, 28, 52, 'Большой'],
  ];
  const fingersRight = [
    ['Пробел', PALEC_CVET.th, 224, 92, 28, 52, 'Большой'],
    ['О', PALEC_CVET.ru, 262, 42, 26, 78, 'Указат.'],
    ['Л', PALEC_CVET.rs, 294, 30, 26, 90, 'Средний'],
    ['Д', PALEC_CVET.rb, 326, 42, 26, 78, 'Безымян.'],
    ['Ж', PALEC_CVET.rm, 358, 62, 24, 58, 'Мизинец'],
  ];
  const out = [
    '<svg class="pc-ruki-svg" viewBox="0 0 420 210" role="img" aria-label="Постановка рук на среднем ряду: левая рука на Ф Ы В А, правая на О Л Д Ж, большие пальцы на пробеле">',
    '<rect x="2" y="2" width="416" height="206" rx="10" fill="#fffdf3" stroke="#121212" stroke-width="2"/>',
    '<text x="108" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#121212">Левая рука</text>',
    '<text x="312" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#121212">Правая рука</text>',
    // Ладони
    '<rect x="38" y="114" width="120" height="54" rx="22" fill="#f7ece1" stroke="#333" stroke-width="1.8"/>',
    '<rect x="262" y="114" width="120" height="54" rx="22" fill="#f7ece1" stroke="#333" stroke-width="1.8"/>',
  ];
  for (const [b, c, x, y, w, h] of [...fingersLeft, ...fingersRight]) {
    out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${c}" stroke="#222" stroke-width="1.8"/>`);
    const fs = b.length > 1 ? 8.5 : 14;
    out.push(`<text x="${x + w / 2}" y="${y + (b.length > 1 ? 29 : 22)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#121212">${b}</text>`);
  }
  out.push('<text x="98" y="189" text-anchor="middle" font-size="12" fill="#444">Ф · Ы · В · А (F · D · S · A)</text>');
  out.push('<text x="322" y="189" text-anchor="middle" font-size="12" fill="#444">О · Л · Д · Ж (J · K · L · ;)</text>');
  out.push('<text x="210" y="160" text-anchor="middle" font-size="11" font-weight="700" fill="#444">пробел</text>');
  out.push('</svg>');
  return out.join('');
}

// Движок калькулятора баллов ЕГЭ: перевод первичных в тестовые, сумма и подбор нужного балла.
import { BAZA_OCENKI, DATA_OBNOVLENIYA, GOD_SHKALY, KLUCHI_PREDMETOV, KLUCHI_SO_ZADANIYAMI, PREDMETY, STUPENI } from './balege-slova.js';
import { esc } from './schet.js';

export { BAZA_OCENKI, DATA_OBNOVLENIYA, GOD_SHKALY, KLUCHI_PREDMETOV, KLUCHI_SO_ZADANIYAMI, PREDMETY, STUPENI, esc };

/** Разобрать целое число из строки поля. Пустая строка → null, не число → NaN. */
export function razborCeloe(t) {
  const s = String(t ?? '').trim().replace(/\s+/g, '').replace(/[−–\u2014‑]/g, '-');
  if (!s) return null;
  if (!/^[+-]?\d+$/.test(s)) return NaN;
  return Number(s);
}

/** Склонение слова «балл». */
export function slovoBall(n) {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return 'баллов';
  if (b === 1) return 'балл';
  if (b >= 2 && b <= 4) return 'балла';
  return 'баллов';
}

/** Перевод первичных баллов в тестовые для выбранного предмета. */
export function perevesti(kluch, perv) {
  const pr = PREDMETY[kluch];
  if (!pr) return { oshibka: 'Выберите предмет из списка.' };
  if (perv === null) return { oshibka: 'Впишите первичный балл целым числом от 0 до ' + pr.maxPerv + '.' };
  if (Number.isNaN(perv) || !Number.isInteger(perv)) return { oshibka: 'Первичный балл должен быть целым числом без дроби.' };
  if (perv < 0) return { oshibka: 'Первичный балл не может быть меньше 0.' };
  if (perv > pr.maxPerv) return { oshibka: `По предмету «${pr.nazv}» максимум ${pr.maxPerv} ${slovoBall(pr.maxPerv)}.` };

  const testovyy = pr.shkala[perv];
  const minAttPerv = pr.minAtt === null ? null : pr.shkala.findIndex((x) => x >= pr.minAtt);
  const minVuzPerv = pr.shkala.findIndex((x) => x >= pr.minVuz);
  const minMinobrPerv = pr.shkala.findIndex((x) => x >= pr.minMinobr);

  const stupeni = STUPENI.map((cel) => {
    const nuzhnoPerv = pr.shkala.findIndex((x) => x >= cel);
    const ostalos = nuzhnoPerv - perv;
    return { cel, nuzhnoPerv, ostalos: Math.max(0, ostalos), dostignuto: testovyy >= cel, testNaCeli: pr.shkala[nuzhnoPerv] };
  });

  const proshelAtt = pr.minAtt === null ? null : testovyy >= pr.minAtt;
  const proshelVuz = testovyy >= pr.minVuz;
  const proshelMinobr = testovyy >= pr.minMinobr;

  return {
    kluch,
    nazv: pr.nazv,
    pervichnyy: perv,
    testovyy,
    maxPerv: pr.maxPerv,
    minAtt: pr.minAtt,
    minAttPerv,
    minVuz: pr.minVuz,
    minVuzPerv,
    minMinobr: pr.minMinobr,
    minMinobrPerv,
    proshelAtt,
    proshelVuz,
    proshelMinobr,
    stupeni,
    primechanie: pr.primechanie ?? '',
  };
}

/** Перевод первичного балла базовой математики (0–21) в отметку. */
export function perevestiBazu(perv) {
  if (perv === null) return { oshibka: 'Впишите число выполненных заданий от 0 до 21.' };
  if (Number.isNaN(perv) || !Number.isInteger(perv)) return { oshibka: 'Количество баллов должно быть целым числом.' };
  if (perv < 0 || perv > 21) return { oshibka: 'В базовой математике от 0 до 21 первичного балла.' };
  const q = BAZA_OCENKI.find((r) => perv >= r.ot && perv <= r.do);
  return { pervichnyy: perv, ocenka: q.ocenka, itog: q.itog, ot: q.ot, do: q.do };
}

/** Помощник 2 «Собери первичный»: сумма отмеченных заданий предмета. */
export function sobratPervichnyy(kluch, ballyPoZadaniyam) {
  const pr = PREDMETY[kluch];
  if (!pr || !Array.isArray(pr.zadaniya)) return { oshibka: 'Для этого предмета нет таблицы по заданиям.' };
  let summa = 0;
  let iz = 0;
  pr.zadaniya.forEach(([, maxB], i) => {
    const val = Math.max(0, Math.min(maxB, Math.trunc(Number(ballyPoZadaniyam[i]) || 0)));
    summa += val;
    iz += maxB;
  });
  const res = perevesti(kluch, summa);
  return { ...res, iz, vsegoZadaniy: pr.zadaniya.length };
}

/** Помощник 3 «Сумма для поступления»: 3–4 предмета + ИД (0–10) и сравнение с проходным. */
export function summaDlyaPostupleniya(bally, idRaw, prohodnoyRaw) {
  const chistye = bally.filter((v) => v !== null);
  if (chistye.length < 3) return { oshibka: 'Впишите баллы хотя бы по трём предметам (от 0 до 100).' };
  for (const v of chistye) {
    if (Number.isNaN(v) || !Number.isInteger(v) || v < 0 || v > 100) {
      return { oshibka: 'Тестовый балл каждого предмета – целое число от 0 до 100.' };
    }
  }
  const idVal = idRaw === null ? 0 : idRaw;
  if (Number.isNaN(idVal) || !Number.isInteger(idVal) || idVal < 0 || idVal > 10) {
    return { oshibka: 'За индивидуальные достижения засчитывают от 0 до 10 баллов.' };
  }
  const summaEge = chistye.reduce((a, b) => a + b, 0);
  const summa = summaEge + idVal;
  const maxSumma = chistye.length * 100 + 10;

  let prohodnoy = null;
  let raznica = null;
  let status = '';
  if (prohodnoyRaw !== null) {
    if (Number.isNaN(prohodnoyRaw) || !Number.isInteger(prohodnoyRaw) || prohodnoyRaw < 0 || prohodnoyRaw > maxSumma) {
      return { oshibka: `Проходной балл должен быть целым числом от 0 до ${maxSumma}.` };
    }
    prohodnoy = prohodnoyRaw;
    raznica = summa - prohodnoy;
    status = raznica > 0 ? 'zapass' : raznica === 0 ? 'rovno' : 'malo';
  }
  return { summaEge, id: idVal, summa, predmetov: chistye.length, maxSumma, prohodnoy, raznica, status };
}

/** Помощник 4 «Сколько нужно»: желаемая сумма и 2 известных предмета → сколько надо на третьем. */
export function skolkoNuzhno(zhelRaw, b1Raw, b2Raw, idRaw) {
  if (zhelRaw === null || b1Raw === null || b2Raw === null) {
    return { oshibka: 'Впишите желаемую сумму и баллы за два известных предмета.' };
  }
  if ([zhelRaw, b1Raw, b2Raw].some((x) => Number.isNaN(x) || !Number.isInteger(x))) {
    return { oshibka: 'Все значения должны быть целыми числами.' };
  }
  if (b1Raw < 0 || b1Raw > 100 || b2Raw < 0 || b2Raw > 100) {
    return { oshibka: 'Балл каждого предмета – от 0 до 100.' };
  }
  const idVal = idRaw === null ? 0 : idRaw;
  if (Number.isNaN(idVal) || !Number.isInteger(idVal) || idVal < 0 || idVal > 10) {
    return { oshibka: 'Индивидуальные достижения – от 0 до 10 баллов.' };
  }
  if (zhelRaw < 0 || zhelRaw > 310) {
    return { oshibka: 'Сумма по трём предметам и достижениям – от 0 до 310.' };
  }
  const nuzhno = zhelRaw - b1Raw - b2Raw - idVal;
  let status = 'ok';
  let tekst = `На третьем предмете нужно набрать ${nuzhno} ${slovoBall(nuzhno)}.`;
  if (nuzhno <= 0) {
    status = 'uzhe';
    tekst = 'Два предмета и достижения уже перекрывают желаемую сумму. На третьем достаточно пройти порог вуза.';
  } else if (nuzhno > 100) {
    status = 'nemogno';
    tekst = `Нужно ${nuzhno} ${slovoBall(nuzhno)} – это больше 100. Попробуйте поднять первые два предмета или снизить цель.`;
  }
  return { zhelayemaya: zhelRaw, b1: b1Raw, b2: b2Raw, id: idVal, nuzhno, status, tekst };
}

/** SVG-график ступеньками «первичный → тестовый» для сравнения двух предметов. */
export function grafikStupenkiSvg(kluchA = 'russkiy', kluchB = 'matematika') {
  const A = PREDMETY[kluchA];
  const B = PREDMETY[kluchB];
  const W = 560;
  const H = 290;
  const pad = { l: 46, r: 20, t: 24, b: 44 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const sx = (p, max) => pad.l + (p / max) * iw;
  const sy = (t) => pad.t + ih - (t / 100) * ih;

  const stupenkiPath = (pr) => {
    const pts = [];
    pr.shkala.forEach((t, p) => {
      const x = sx(p, pr.maxPerv).toFixed(1);
      const y = sy(t).toFixed(1);
      if (p === 0) pts.push(`M${x} ${y}`);
      else {
        const yPrev = sy(pr.shkala[p - 1]).toFixed(1);
        pts.push(`L${x} ${yPrev}L${x} ${y}`);
      }
    });
    return pts.join('');
  };

  const setkaY = [0, 20, 40, 60, 80, 100].map((v) => {
    const y = sy(v).toFixed(1);
    return `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="#e2dfd5" stroke-width="1"/><text x="${pad.l - 7}" y="${Number(y) + 4}" text-anchor="end" font-size="11" fill="#444">${v}</text>`;
  }).join('');

  const setkaX = [0, 25, 50, 75, 100].map((pct) => {
    const x = (pad.l + (pct / 100) * iw).toFixed(1);
    return `<line x1="${x}" y1="${pad.t}" x2="${x}" y2="${pad.t + ih}" stroke="#eeeae0" stroke-width="1"/><text x="${x}" y="${pad.t + ih + 17}" text-anchor="middle" font-size="11" fill="#444">${pct}%</text>`;
  }).join('');

  return `<svg class="balege-graf" viewBox="0 0 ${W} ${H}" role="img" aria-label="Сравнение ступенчатых шкал ЕГЭ по русскому языку и профильной математике">` +
    `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>` +
    setkaY + setkaX +
    `<line x1="${pad.l}" y1="${pad.t + ih}" x2="${W - pad.r}" y2="${pad.t + ih}" stroke="#222" stroke-width="1.5"/>` +
    `<line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${pad.t + ih}" stroke="#222" stroke-width="1.5"/>` +
    `<line x1="${pad.l}" y1="${pad.t + ih}" x2="${W - pad.r}" y2="${pad.t}" stroke="#aaa" stroke-width="1.2" stroke-dasharray="5 4"/>` +
    `<path d="${stupenkiPath(A)}" fill="none" stroke="#1565c0" stroke-width="2.6"/>` +
    `<path d="${stupenkiPath(B)}" fill="none" stroke="#b30062" stroke-width="2.6"/>` +
    `<text x="${W / 2}" y="${H - 8}" text-anchor="middle" font-size="12" fill="#222">Доля от максимального первичного балла</text>` +
    `<text x="15" y="${pad.t + ih / 2}" text-anchor="middle" font-size="12" fill="#222" transform="rotate(-90 15 ${pad.t + ih / 2})">Тестовый балл</text>` +
    `<line x1="${pad.l + 10}" y1="14" x2="${pad.l + 30}" y2="14" stroke="#1565c0" stroke-width="3"/><text x="${pad.l + 35}" y="18" font-size="12" fill="#121212">${esc(A.korotko)} (0–${A.maxPerv})</text>` +
    `<line x1="${pad.l + 170}" y1="14" x2="${pad.l + 190}" y2="14" stroke="#b30062" stroke-width="3"/><text x="${pad.l + 195}" y="18" font-size="12" fill="#121212">${esc(B.korotko)} (0–${B.maxPerv})</text>` +
    `<line x1="${pad.l + 350}" y1="14" x2="${pad.l + 370}" y2="14" stroke="#aaa" stroke-width="1.5" stroke-dasharray="4 3"/><text x="${pad.l + 375}" y="18" font-size="11" fill="#555">прямая линия</text>` +
    `</svg>`;
}

/** Проверка корректности всех шкал: 0→0, max→100, неубывание. */
export function proveritShkaly() {
  const oshibki = [];
  for (const [k, pr] of Object.entries(PREDMETY)) {
    if (pr.shkala.length !== pr.maxPerv + 1) oshibki.push(`${k}: длина шкалы ${pr.shkala.length}, ожидалось ${pr.maxPerv + 1}`);
    if (pr.shkala[0] !== 0) oshibki.push(`${k}: ноль даёт ${pr.shkala[0]}, а не 0`);
    if (pr.shkala[pr.maxPerv] !== 100) oshibki.push(`${k}: максимум даёт ${pr.shkala[pr.maxPerv]}, а не 100`);
    for (let i = 1; i < pr.shkala.length; i++) {
      if (pr.shkala[i] < pr.shkala[i - 1]) oshibki.push(`${k}: спад на ${i} (${pr.shkala[i - 1]} > ${pr.shkala[i]})`);
    }
    if (pr.zadaniya) {
      const sum = pr.zadaniya.reduce((s, [, b]) => s + b, 0);
      if (sum !== pr.maxPerv) oshibki.push(`${k}: сумма баллов заданий ${sum} ≠ ${pr.maxPerv}`);
    }
  }
  return oshibki;
}

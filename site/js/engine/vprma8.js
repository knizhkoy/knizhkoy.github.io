// Движок страницы «ВПР по математике 8 класс 2027»: варианты, проверка ответов, баллы, отметки, рисунки, план подготовки.
import {
  VPRMA8_BANK,
  VPRMA8_KURSY,
  VPRMA8_MAX,
  VPRMA8_PLAN_6,
  VPRMA8_STRUKTURA,
  VPRMA8_VREMYA,
} from './vprma8-slova.js';

export {
  VPRMA8_BANK,
  VPRMA8_KURSY,
  VPRMA8_MAX,
  VPRMA8_PLAN_6,
  VPRMA8_STRUKTURA,
  VPRMA8_VREMYA,
};

export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const slovaBally = (n) => {
  const m = Math.abs(n) % 100;
  const d = m % 10;
  if (m >= 11 && m <= 19) return `${n} баллов`;
  if (d === 1) return `${n} балл`;
  if (d >= 2 && d <= 4) return `${n} балла`;
  return `${n} баллов`;
};

export const slovaDney = (n) => {
  const m = Math.abs(n) % 100;
  const d = m % 10;
  if (m >= 11 && m <= 19) return `${n} дней`;
  if (d === 1) return `${n} день`;
  if (d >= 2 && d <= 4) return `${n} дня`;
  return `${n} дней`;
};

/** 8 готовых вариантов: в каждом типе берутся разные задачи без повторов между вариантами 1–8. */
export const VARIANTY = Array.from({ length: 8 }, (_, v) =>
  VPRMA8_BANK.map((spisok) => spisok[v % spisok.length])
);

/** Детерминированный генератор случайных чисел (LCG). */
function gen(nomerPartii) {
  let s = (Number(nomerPartii) >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Сборка одного варианта из 17 заданий по номеру партии. */
export function sobratVariant(nomerPartii = Date.now()) {
  const rnd = gen(nomerPartii);
  return VPRMA8_BANK.map((spisok) => spisok[Math.floor(rnd() * spisok.length)]);
}

const normText = (s) =>
  String(s ?? '')
    .trim()
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[−–\u2014]/g, '-')
    .replace(/,/g, '.')
    .replace(/\s+/g, '')
    .replace(/[.!]+$/, '');

/** Проверка краткого ответа или выбора варианта. Принимает запятую/точку, пробелы, е/ё, регистр. */
export function proverit(zadanie, otvet) {
  if (!zadanie || zadanie.tip === 'razv') return null;
  const user = normText(otvet);
  if (!user) return false;
  const etalon = normText(zadanie.otvet);
  if (user === etalon) return true;
  if (zadanie.tip === 'vybor' && zadanie.otvetTekst) {
    if (user === normText(zadanie.otvetTekst)) return true;
    const mapLat = { a: 'а', b: 'б', v: 'в', g: 'г' };
    if (mapLat[user] === etalon) return true;
  }
  const n1 = Number(user);
  const n2 = Number(etalon);
  if (Number.isFinite(n1) && Number.isFinite(n2) && !user.includes('/') && !etalon.includes('/')) {
    return Math.abs(n1 - n2) < 1e-6;
  }
  return false;
}

/** Перевод первичных баллов в отметку по курсу ('alg' | 'geom' | 'ver'). */
export function ocenka(ball, kurs) {
  const k = VPRMA8_KURSY[kurs];
  if (!k) throw new Error(`Неизвестный курс: ${kurs}`);
  const b = Math.max(0, Math.min(k.max, Math.round(Number(ball) || 0)));
  const idx = k.sh.findIndex((lim) => b <= lim);
  return 2 + (idx < 0 ? 3 : idx);
}

/** Подсчёт итогов варианта: баллы по каждому курсу, отметки и список номеров с ошибками. */
export function itogVarianta(scores, tasks) {
  const sums = { alg: 0, geom: 0, ver: 0 };
  const oshibki = [];
  let total = 0;
  tasks.forEach((t, i) => {
    const b = Math.max(0, Math.min(t.bally, Number(scores[i]) || 0));
    sums[t.kurs] += b;
    total += b;
    if (b < t.bally) oshibki.push(t.num);
  });
  return {
    total,
    max: VPRMA8_MAX,
    alg: sums.alg,
    geom: sums.geom,
    ver: sums.ver,
    marks: {
      alg: ocenka(sums.alg, 'alg'),
      geom: ocenka(sums.geom, 'geom'),
      ver: ocenka(sums.ver, 'ver'),
    },
    oshibki,
  };
}

/** План повторения по дням до выбранной даты работы. */
export function planPoDnyam(oshibkiNums, dataStr, segodnyaStr = '') {
  const uniq = [...new Set(oshibkiNums)].filter((n) => n >= 1 && n <= 17).sort((a, b) => a - b);
  const temy = uniq.length
    ? uniq.map((n) => VPRMA8_STRUKTURA[n - 1])
    : VPRMA8_STRUKTURA.filter((t) => [1, 6, 8, 10, 11, 14].includes(t.num));

  const now = segodnyaStr ? new Date(segodnyaStr) : new Date();
  now.setHours(0, 0, 0, 0);
  const target = dataStr ? new Date(dataStr) : null;
  let dney = 14;
  if (target && !Number.isNaN(target.getTime())) {
    target.setHours(0, 0, 0, 0);
    const diff = Math.round((target - now) / 86400000);
    dney = Math.max(1, Math.min(60, diff));
  }
  const shag = Math.max(1, Math.min(dney, temy.length));
  const dni = [];
  for (let i = 0; i < shag; i++) {
    const start = Math.floor((i * temy.length) / shag);
    const end = Math.floor(((i + 1) * temy.length) / shag);
    const kusok = temy.slice(start, end);
    const den = Math.round(((i + 1) * dney) / shag);
    dni.push({
      den,
      zagolovok: `День ${den}`,
      nomera: kusok.map((x) => `№ ${x.num}`).join(', '),
      temy: kusok.map((x) => x.tema).join('; '),
    });
  }
  return { dney, temy, dni };
}

/** Отображение обыкновенных дробей вида 3/4 настоящей дробной чертой в HTML. */
export function drobHtml(text) {
  return esc(text).replace(/(\d+)\/(\d+)/g, '<span class="vprma8-drob"><span>$1</span><span>$2</span></span>');
}

/** Аккуратные SVG-рисунки для экрана и чёрно-белой печати. */
export function risunokSvg(ris, bw = false) {
  if (!ris) return '';
  const line = bw ? '#222' : '#1f5fae';
  const fill = bw ? '#eee' : '#fff3c9';
  const accent = bw ? '#222' : '#b30062';
  const wrap = (w, h, body, label) =>
    `<svg class="vprma8-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;

  if (ris.tip === 'pryamaya') {
    const pos = 45 + ((ris.val - ris.a) / (ris.b - ris.a)) * 170;
    return wrap(
      260,
      62,
      `<line x1="15" y1="36" x2="245" y2="36" stroke="#222" stroke-width="2"/>` +
        `<polygon points="245,36 237,32 237,40" fill="#222"/>` +
        `<line x1="45" y1="30" x2="45" y2="42" stroke="#222" stroke-width="2"/>` +
        `<line x1="215" y1="30" x2="215" y2="42" stroke="#222" stroke-width="2"/>` +
        `<circle cx="${pos.toFixed(1)}" cy="36" r="4" fill="${accent}"/>` +
        `<text x="45" y="56" font-size="13" text-anchor="middle" fill="#222">${ris.a}</text>` +
        `<text x="215" y="56" font-size="13" text-anchor="middle" fill="#222">${ris.b}</text>` +
        `<text x="${pos.toFixed(1)}" y="22" font-size="13" text-anchor="middle" font-weight="700" fill="${accent}">${esc(ris.label)}</text>`,
      'Числовая прямая'
    );
  }

  if (ris.tip === 'grafik') {
    const ox = 110;
    const oy = 70;
    const sc = 18;
    let curve = '';
    if (ris.kind === 'line') {
      const krai = ris.k ? [(-3.3 - ris.b) / ris.k, (3.3 - ris.b) / ris.k].sort((p, q) => p - q) : [-4.5, 4.5];
      const pts = [Math.max(-4.5, krai[0]), Math.min(4.5, krai[1])].map((x) => {
        const y = ris.k * x + ris.b;
        return `${(ox + x * sc).toFixed(1)},${(oy - y * sc).toFixed(1)}`;
      });
      curve = `<line x1="${pts[0].split(',')[0]}" y1="${pts[0].split(',')[1]}" x2="${pts[1].split(',')[0]}" y2="${pts[1].split(',')[1]}" stroke="${line}" stroke-width="2.5"/>`;
    } else if (ris.kind === 'par') {
      const pts = [];
      const kr = Math.sqrt(3.3 / Math.abs(ris.a));
      for (let i = -12; i <= 12; i++) {
        const x = (kr * i) / 12;
        const y = ris.a * x * x;
        pts.push(`${(ox + x * sc).toFixed(1)},${(oy - y * sc).toFixed(1)}`);
      }
      curve = `<polyline points="${pts.join(' ')}" fill="none" stroke="${line}" stroke-width="2.5"/>`;
    } else if (ris.kind === 'hyp') {
      const branch = (sign) => {
        const pts = [];
        for (let i = 0; i <= 24; i++) {
          const ot = Math.abs(ris.k) / 3.3;
          const t = ot + ((4.5 - ot) * i) / 24;
          const x = sign * t;
          const y = ris.k / x;
          if (Math.abs(y) <= 3.31) pts.push(`${(ox + x * sc).toFixed(1)},${(oy - y * sc).toFixed(1)}`);
        }
        return `<polyline points="${pts.join(' ')}" fill="none" stroke="${line}" stroke-width="2.5"/>`;
      };
      curve = branch(1) + branch(-1);
    } else if (ris.kind === 'abs') {
      curve = `<polyline points="${ox - 54},${oy - 54} ${ox},${oy} ${ox + 54},${oy - 54}" fill="none" stroke="${line}" stroke-width="2.5"/>`;
    } else if (ris.kind === 'cube') {
      const pts = [];
      for (let x = -1.6; x <= 1.61; x += 0.15) {
        const y = x * x * x;
        pts.push(`${(ox + x * sc).toFixed(1)},${(oy - y * sc * 0.7).toFixed(1)}`);
      }
      curve = `<polyline points="${pts.join(' ')}" fill="none" stroke="${line}" stroke-width="2.5"/>`;
    }
    let grid = '';
    for (let x = -4; x <= 4; x++) grid += `<line x1="${ox + x * sc}" y1="10" x2="${ox + x * sc}" y2="130" stroke="#e4e4e4" stroke-width="1"/>`;
    for (let y = -3; y <= 3; y++) grid += `<line x1="20" y1="${oy + y * sc}" x2="200" y2="${oy + y * sc}" stroke="#e4e4e4" stroke-width="1"/>`;
    return wrap(
      220,
      140,
      `<rect x="20" y="10" width="180" height="120" fill="#fff" stroke="#ccc"/>${grid}` +
        `<line x1="20" y1="${oy}" x2="204" y2="${oy}" stroke="#222" stroke-width="1.5"/>` +
        `<line x1="${ox}" y1="130" x2="${ox}" y2="6" stroke="#222" stroke-width="1.5"/>` +
        `<text x="${ox + sc}" y="${oy + 12}" font-size="10" text-anchor="middle" fill="#222">1</text>` +
        `<text x="${ox - 6}" y="${oy - sc + 4}" font-size="10" text-anchor="middle" fill="#222">1</text>` +
        `<text x="208" y="${oy + 4}" font-size="11" fill="#222">x</text>` +
        `<text x="${ox + 7}" y="13" font-size="11" fill="#222">y</text>` +
        curve,
      'График функции'
    );
  }

  if (ris.tip === 'par') {
    return wrap(
      220,
      110,
      `<polygon points="${ris.romb ? '35,88 106,88 141,26 70,26' : '35,88 155,88 190,26 70,26'}" fill="${fill}" stroke="#222" stroke-width="2"/>` +
        `<text x="58" y="80" font-size="12" font-weight="700" fill="${accent}">${ris.alpha < 90 ? `${ris.alpha}°` : '?'}</text>` +
        `<text x="${ris.romb ? 90 : 138}" y="80" font-size="12" font-weight="700" fill="#222">${ris.alpha < 90 ? '?' : `${ris.alpha}°`}</text>`,
      'Четырёхугольник'
    );
  }

  if (ris.tip === 'trapeciya' || ris.tip === 'trapeciya_h') {
    const hLine =
      ris.tip === 'trapeciya_h'
        ? `<line x1="72" y1="24" x2="72" y2="88" stroke="${accent}" stroke-width="1.5" stroke-dasharray="4 3"/>` +
          `<text x="80" y="60" font-size="12" font-weight="700" fill="${accent}">h=${ris.h}</text>` +
          `<text x="112" y="18" font-size="12" text-anchor="middle" fill="#222">${ris.a}</text>` +
          `<text x="112" y="104" font-size="12" text-anchor="middle" fill="#222">${ris.b}</text>`
        : `<text x="56" y="80" font-size="12" font-weight="700" fill="${accent}">${ris.alpha}°</text>`;
    return wrap(
      225,
      112,
      `<polygon points="30,88 194,88 152,24 72,24" fill="${fill}" stroke="#222" stroke-width="2"/>${hLine}`,
      'Трапеция'
    );
  }

  if (ris.tip === 'pryam_tr') {
    return wrap(
      210,
      118,
      `<polygon points="40,94 166,94 40,22" fill="${fill}" stroke="#222" stroke-width="2"/>` +
        `<rect x="40" y="82" width="12" height="12" fill="none" stroke="#222" stroke-width="1.5"/>` +
        `<text x="24" y="60" font-size="13" text-anchor="middle" font-weight="700" fill="#222">${ris.a}</text>` +
        `<text x="103" y="110" font-size="13" text-anchor="middle" font-weight="700" fill="#222">${ris.b}</text>` +
        `<text x="114" y="50" font-size="13" text-anchor="middle" font-weight="700" fill="${accent}">${ris.c}</text>`,
      'Прямоугольный треугольник'
    );
  }

  if (ris.tip === 'graf') {
    const arcs = (x1, x2, n) => {
      let s = '';
      for (let i = 0; i < n; i++) {
        const dy = (i - (n - 1) / 2) * 18;
        s += `<path d="M${x1} 50 Q${(x1 + x2) / 2} ${50 + dy * 1.4} ${x2} 50" fill="none" stroke="${line}" stroke-width="1.8"/>`;
      }
      return s;
    };
    return wrap(
      240,
      100,
      arcs(36, 120, ris.p1) +
        arcs(120, 204, ris.p2) +
        `<circle cx="36" cy="50" r="13" fill="${fill}" stroke="#222" stroke-width="2"/>` +
        `<circle cx="120" cy="50" r="13" fill="${fill}" stroke="#222" stroke-width="2"/>` +
        `<circle cx="204" cy="50" r="13" fill="${fill}" stroke="#222" stroke-width="2"/>` +
        `<text x="36" y="54" font-size="13" text-anchor="middle" font-weight="700" fill="#222">А</text>` +
        `<text x="120" y="54" font-size="13" text-anchor="middle" font-weight="700" fill="#222">Б</text>` +
        `<text x="204" y="54" font-size="13" text-anchor="middle" font-weight="700" fill="#222">В</text>`,
      'Схема дорог'
    );
  }

  if (ris.tip === 'tablica') {
    const cellW = 40;
    const cells = ris.arr
      .map(
        (v, i) =>
          `<rect x="${10 + i * cellW}" y="10" width="${cellW}" height="24" fill="${fill}" stroke="#222" stroke-width="1"/>` +
          `<rect x="${10 + i * cellW}" y="34" width="${cellW}" height="26" fill="#fff" stroke="#222" stroke-width="1"/>` +
          `<text x="${10 + i * cellW + cellW / 2}" y="26" font-size="11" text-anchor="middle" fill="#222">Д${i + 1}</text>` +
          `<text x="${10 + i * cellW + cellW / 2}" y="52" font-size="13" text-anchor="middle" font-weight="700" fill="#222">${v}</text>`
      )
      .join('');
    return wrap(220, 70, cells, 'Таблица значений');
  }

  return '';
}

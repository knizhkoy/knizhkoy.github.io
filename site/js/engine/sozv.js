import { SOZVEZDIYA } from './sozv-dannye.js';

export { SOZVEZDIYA };
export const MES = 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' ');
export const SEZON = ['Зима', 'Весна', 'Лето', 'Осень'];
export const poId = id => SOZVEZDIYA.find(c => c.id === id);
const { sin, cos, asin, atan2, hypot, PI } = Math;
const rad = PI / 180;
const krug = a => (a % 360 + 360) % 360;
const dni = ms => (ms - Date.UTC(2000, 0, 1, 12)) / 86400000;

// Среднее местное звёздное время, в градусах. UTC приближает UT1.
// Начало отсчёта – полдень в Гринвиче 1 января 2000 г. (JD 2451545).
export function zvezdnoe(ms, vostok = 0) {
  const d = dni(ms), t = d / 36525;
  return krug(280.46061837 + 360.98564736629 * d + t * t * (0.000387933 - t / 38710000) + vostok);
}

// Прецессия от J2000 к среднему экватору даты (IAU 1976).
export function naDatu({ ra, dec }, t) {
  const zeta = t * (2306.2181 + t * (0.30188 + t * 0.017998)) / 3600;
  const z = t * (2306.2181 + t * (1.09468 + t * 0.018203)) / 3600;
  const f = t * (2004.3109 - t * (0.42665 + t * 0.041833)) * rad / 3600;
  const a = rad * (ra + zeta), b = dec * rad;
  const x = cos(a) * cos(b), y = sin(a) * cos(b);
  return {
    ra: krug(atan2(y, cos(f) * x - sin(f) * sin(b)) / rad + z),
    dec: asin(sin(f) * x + cos(f) * sin(b)) / rad,
  };
}

// Азимут отсчитывается от севера к востоку. Взгляд снизу на купол.
export function gorizont({ ra, dec }, lst, lat = 55) {
  const h = (lst - ra) * rad, b = dec * rad, f = lat * rad;
  const west = cos(b) * sin(h);
  const north = sin(b) * cos(f) - cos(b) * cos(h) * sin(f);
  const up = sin(b) * sin(f) + cos(b) * cos(h) * cos(f);
  const alt = atan2(up, hypot(north, west)) / rad;
  const az = atan2(-west, north);
  return { alt, az: krug(az / rad), x: -(90 - alt) * sin(az), y: -(90 - alt) * cos(az) };
}

export function moment(month, hour) {
  const ms = Date.UTC(2027, month - 1, 15, hour - 3);
  const lst = zvezdnoe(ms, 37.6);
  const t = dni(ms) / 36525;
  // Приближённое положение Солнца для предупреждения о сумерках.
  const g = (357.529 + 0.98560028 * dni(ms)) * rad;
  const l = (280.459 + 0.98564736 * dni(ms) + 1.915 * sin(g) + 0.020 * sin(2 * g)) * rad;
  const e = (23.439 - 0.00000036 * dni(ms)) * rad;
  const sun = gorizont({ ra: atan2(cos(e) * sin(l), cos(l)) / rad, dec: asin(sin(e) * sin(l)) / rad }, lst).alt;
  return { lst, sun, point: s => gorizont(naDatu(s, t), lst) };
}

export function karta(month, hour) {
  const { lst, sun, point } = moment(month, hour);
  const groups = SOZVEZDIYA.map(c => {
    const all = c.stars.map((s, i) => ({ ...point(s), i, mag: s.mag }));
    const stars = all.filter(p => p.alt >= 0);
    const lines = c.lines.map(([a, b]) => [all[a], all[b]]).filter(([a, b]) => a.alt >= 0 && b.alt >= 0);
    return { c, stars, lines, main: all[c.focus] };
  });
  return { lst, sun, groups };
}

export function rasstoyanie(a, b) {
  const h = sin((a.dec - b.dec) * rad / 2) ** 2 +
    cos(a.dec * rad) * cos(b.dec * rad) * sin((a.ra - b.ra) * rad / 2) ** 2;
  return 2 * asin(Math.sqrt(Math.min(1, h))) / rad;
}

// Центр по векторам, чтобы не было разрыва на 0° и искажения у полюса.
// Стереографическая проекция, север сверху в центре поля.
export function figura(c, w, h, povorot = 0) {
  let sx = 0, sy = 0, sz = 0;
  for (const s of c.stars) {
    sx += cos(s.dec * rad) * cos(s.ra * rad);
    sy += cos(s.dec * rad) * sin(s.ra * rad);
    sz += sin(s.dec * rad);
  }
  const a = atan2(sy, sx), b = atan2(sz, hypot(sx, sy)), u = povorot * rad;
  const raw = c.stars.map(s => {
    const da = s.ra * rad - a, d = s.dec * rad;
    const k = 2 / (1 + sin(b) * sin(d) + cos(b) * cos(d) * cos(da));
    const x = -k * cos(d) * sin(da), y = k * (sin(b) * cos(d) * cos(da) - cos(b) * sin(d));
    return { x: x * cos(u) - y * sin(u), y: x * sin(u) + y * cos(u), mag: s.mag };
  });
  const xx = raw.map(p => p.x), yy = raw.map(p => p.y);
  const left = Math.min(...xx), top = Math.min(...yy);
  const dx = Math.max(...xx) - left, dy = Math.max(...yy) - top;
  const scale = Math.min(w / dx, h / dy);
  return raw.map(p => ({
    x: w / 2 + scale * (p.x - left - dx / 2),
    y: h / 2 + scale * (p.y - top - dy / 2), mag: p.mag,
  }));
}

export const radius = mag => 1.13 - mag * 0.153;
export const zap = (n, places = 1) => n.toFixed(places).replace('.', ',').replace('-', '−');
export const chasy = a => {
  const n = Math.round(krug(a) * 4) % 1440;
  return [Math.floor(n / 60), n % 60].map(t => String(t).padStart(2, '0')).join(':');
};
export const storona = az => ['север', 'северо-восток', 'восток', 'юго-восток', 'юг', 'юго-запад', 'запад', 'северо-запад'][Math.round(az / 45) % 8];

// Сравниваем одинаковые моменты всех месяцев. У Полярной разница слишком мала.
function sezon(c) {
  const alts = MES.map((_, i) => moment(i + 1, 22).point(c.stars[c.focus]).alt);
  const peak = Math.max(...alts), i = alts.indexOf(peak);
  return { i, peak, answer: SEZON[Math.floor(((i + 1) % 12) / 3)] };
}

export function peremeshat(arr, random = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const TEMY = ['По схеме', 'Яркая звезда', 'Время года', 'Как найти'];
export function zadaniya() {
  const tasks = [];
  for (const c of SOZVEZDIYA) {
    const add = (type, ask, answer, why) => tasks.push({ c, type, ask, answer, why });
    add(0, 'Какое созвездие ты видишь?', c.name, c.find);
    add(1, 'Какая из этих звёзд входит в созвездие «' + c.name + '»?', c.main, c.main + ' имеет обозначение ' + c.stars[c.focus].name + '.');
    if (c.id !== 'UMi') {
      const s = sezon(c);
      add(2, 'В какое время года звезда ' + c.main + ' выше всего на наших картах в 22:00?', s.answer,
        'Сравни карты на 15-е число каждого месяца. Максимум для этой звезды приходится на 15 ' + MES[s.i] + ' – примерно ' + Math.round(s.peak) + '° над горизонтом.');
    }
    add(3, 'О каком созвездии идёт речь?', c.name, c.origin);
  }
  return tasks;
}

export function tur(bank, tema = -1, random = Math.random) {
  const used = new Set();
  return Array.from({ length: 8 }, (_, i) => {
    const type = tema < 0 ? i % 4 : tema;
    const pool = bank.filter(q => q.type === type && !used.has(q.c.id));
    const q = pool[Math.floor(random() * pool.length)];
    used.add(q.c.id);
    const key = type === 1 ? 'main' : 'name';
    const other = peremeshat(SOZVEZDIYA.filter(c => c !== q.c), random).slice(0, 3).map(c => c[key]);
    const v = peremeshat(type === 2 ? SEZON : [q.answer, ...other], random);
    return { ...q, v, angle: type === 0 ? Math.floor(random() * 61) - 30 : 0 };
  });
}

// Проверка отрезка по двум парам сторон прямоугольника.
export function peresekaet(a, b, rect) {
  let min = 0, max = 1;
  for (const k of ['x', 'y']) {
    const u = a[k] - rect[k], delta = b[k] - a[k], half = (k === 'x' ? rect.w : rect.h) / 2;
    if (!delta) { if (Math.abs(u) > half) return false; continue; }
    const mid = -u / delta, span = half / Math.abs(delta);
    min = Math.max(min, mid - span);
    max = Math.min(max, mid + span);
    if (min > max) return false;
  }
  return true;
}

// Короткие подписи рядом со звёздами. Запас включает выносные элементы букв.
export function mesto(p, w, h, points, lines, labels, fits) {
  for (const gap of [0.8, 2, 3.5, 5]) {
    const dx = w / 2 + p.r + gap, dy = h / 2 + p.r + gap;
    for (const [i, j] of [[1,0],[-1,0],[0,1],[0,-1],[.65,1],[-.65,1],[.65,-1],[-.65,-1],[1,1],[-1,1],[1,-1],[-1,-1]]) {
      const x = p.x + dx * i, y = p.y + dy * j;
      const box = { x, y, w, h };
      if (!fits(box)) continue;
      if (labels.some(q => Math.abs(q.x-x) < (q.w+w)/2 + .6 && Math.abs(q.y-y) < (q.h+h)/2 + .6)) continue;
      if (points.some(q => Math.abs(q.x-x) < w/2 + q.r + .35 && Math.abs(q.y-y) < h/2 + q.r + .35)) continue;
      if (lines.some(([a,b]) => peresekaet(a,b,box))) continue;
      return box;
    }
  }
  return null;
}

export function podpisi(groups, keys, width, size, limit, factor = 1) {
  const points = groups.flatMap(g => g.stars.map(p => ({ ...p, r: factor * radius(p.mag) })));
  const lines = groups.flatMap(g => g.lines), labels = [];
  for (const id of keys) {
    const g = groups.find(q => q.c.id === id);
    if (g.main.alt < 0) continue;
    const p = { ...g.main, r: factor * radius(g.main.mag) };
    const name = g.c.main;
    const box = mesto(p, width(name, size) + 1, size * 1.18, points, lines, labels,
      q => hypot(Math.abs(q.x) + q.w/2, Math.abs(q.y) + q.h/2) < 89);
    if (box) labels.push({ ...box, id, name });
    if (labels.length >= limit) break;
  }
  return labels;
}

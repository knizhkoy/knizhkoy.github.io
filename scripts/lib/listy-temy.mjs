// Общие листы для «темы недели»: плакат, поля для сортировки, «Сосчитай», кроссворд, игра-бродилка с кубиком. K — модуль темы karty-<имя>.mjs, m — цветной лист или контур.
import { chelovek, kvadrat, mesto, slova } from './karty.mjs';
import { L, P, rule, sheet, text } from './listy.mjs';
import { predmet } from './predmety.mjs';

const f = (n) => Number(n.toFixed(2));
const po = (K, id) => K.KARTY.find((q) => q.id === id) ?? (K.GOSTI ?? []).find((q) => q.id === id);
const ramka = (x, y, w, h, c = '#9fb8c8', r = 4, fon = 'none') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${fon}" stroke="${c}" stroke-width=".6"/>`;
const mestoKarty = (x, y, w, h) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="4" fill="none" stroke="#999" stroke-width=".5" stroke-dasharray="3 2"/>`;
const sleva = (t, x, y, kegl, b = false) => `<text ${b ? 'class="b" ' : ''}x="${f(x)}" y="${f(y)}" font-size="${kegl}" style="text-anchor:start">${t}</text>`;

/** Плакат: заголовок и картинки сеткой с названиями. */
export const plakat = (K, m, zag, ids, kol, c = '#8fc1dd') => {
  const ryad = Math.ceil(ids.length / kol); const [w, h] = [275 / kol, 172 / ryad]; const s = Math.min(h - 12.5, w - 6);
  return sheet(L, slova(zag.toUpperCase(), 148.5, 21.5, 15, 270) + ids.map((id, i) => {
    const [x, y] = [11 + (i % kol) * w, 26.5 + Math.floor(i / kol) * h];
    return ramka(x + 1.2, y + 1.2, w - 2.4, h - 2.4, m ? c : '#aaa') + kvadrat(chelovek(K, id, m), x + (w - s) / 2, y + 2, s) + slova(po(K, id).name, x + w / 2, y + h - 3.6, 6.2, w - 7);
  }).join(''));
};

/** Поля для сортировки: сверху картинка места, снизу четыре места под карточки. polya: [[сцена, подпись], …]. */
export const polya = (K, m, spisok) => spisok.map(([id, t]) => sheet(L, mesto(K, id, m, 8, 7, 281) + slova(t, 148.5, 102, 11, 270) + [0, 1, 2, 3].map((i) => mestoKarty(10 + i * 69.5, 106.5, 67, 95)).join(''), false));

/** Сосчитай: сцена и ряд ответов. Числа берутся из самой сцены, поэтому не разойдутся. */
export const skolko = (K, id) => { const o = {}; for (const [k] of K.scena(id).sostav) if (K.CHELOVEK[k]) o[k] = (o[k] ?? 0) + 1; return o; };
export const soschitay = (K, m, sceny, zag) => sceny.map((id) => {
  const kto = Object.keys(skolko(K, id)); const w = 281 / kto.length;
  return sheet(L, slova(zag, 148.5, 17, 9, 270) + mesto(K, id, m, 8, 22, 281) + kto.map((k, i) => { const x = 8 + i * w + (w - 62) / 2; return kvadrat(chelovek(K, k, m), x, 156, 36) + ramka(x + 41, 162, 24, 27, '#222', 3); }).join(''));
});

/** Кроссворд с ключевым словом сверху вниз. slova_: [[слово, какая буква попала в ключ (с нуля), подсказка, картинка]]. */
const setkaKr = (q, x0, y0, a, m, otvet) => {
  const levo = Math.max(...q.slova.map(([, n]) => n));
  return q.slova.map(([s, n], i) => {
    const [x, y] = [x0 + (levo - n) * a, y0 + i * a];
    return [...s].map((b, k) => `<rect x="${f(x + k * a)}" y="${f(y)}" width="${f(a)}" height="${f(a)}" fill="${k === n ? (m ? '#ffe9a8' : '#e9e9e9') : '#fff'}" stroke="#222" stroke-width=".6"/>${otvet ? text(b, f(x + (k + 0.5) * a), f(y + a * 0.72), f(a * 0.62)) : ''}`).join('') + text(String(i + 1), f(x - a * 0.34), f(y + a * 0.68), f(a * 0.5), 's');
  }).join('');
};
const shirinaKr = (q) => Math.max(...q.slova.map(([, n]) => n)) + Math.max(...q.slova.map(([s, n]) => s.length - n));
export const krossvord = (K, q, m) => {
  const n = q.slova.length; const kartinkami = q.slova.every((r) => r[3]); const mesta = kartinkami ? 120 : n * 9 + 12;
  const a = Math.min(178 / (shirinaKr(q) + 0.6), (230 - mesta) / n, 16); const x0 = (210 - shirinaKr(q) * a) / 2 + a * 0.3; const niz = 38 + n * a;
  const kol = n > 4 ? 3 : 2; const [w, h] = [186 / kol, (268 - niz - 8) / Math.ceil(n / kol)]; const s = Math.min(w - 16, h - 8, 66);
  return sheet(P, slova(q.zag, 105, 20, 10, 184) + text(q.podzag ?? 'Впиши слова и прочитай, что получилось в цветных клетках', 105, 29, 5, '') + setkaKr(q, x0, 36, a, m, false)
    + (kartinkami ? q.slova.map(([, , , id], i) => { const [x, y] = [12 + (i % kol) * w, niz + 8 + Math.floor(i / kol) * h]; const r = K.CHELOVEK[id] ? chelovek(K, id, m) : predmet(id, m); return `<circle cx="${f(x + 7)}" cy="${f(y + 8)}" r="5" fill="${m ? '#4a86c8' : '#fff'}" stroke="#222" stroke-width=".6"/><text class="b" x="${f(x + 7)}" y="${f(y + 10.5)}" font-size="6.6" style="fill:${m ? '#fff' : '#222'}">${i + 1}</text>` + kvadrat(r, x + (w - s) / 2 + 4, y + 2, s); }).join('')
      : q.slova.map(([, , t], i) => sleva(`<tspan class="b">${i + 1}.</tspan> ${t}`, 16, niz + 12 + i * 9, 5.2)).join('')));
};
/** Ответы ко всем кроссвордам темы на одном листе. */
export const otvetyKr = (vse, m) => {
  const h = 250 / vse.length;
  return sheet(P, slova('Ответы', 105, 20, 10, 100) + vse.map((q, i) => { const n = q.slova.length; const a = Math.min(150 / (shirinaKr(q) + 0.6), (h - 22) / n, 13); const y = 28 + i * h; return text(`${q.zag}: ${q.klyuch}`, 105, f(y + 6), 5.6, '') + setkaKr(q, (210 - shirinaKr(q) * a) / 2 + a * 0.3, y + 11, a, m, true); }).join(''));
};

/** Бродилка: змейка из клеток, на особых клетках картинки. q = {zag, kletki: {номер: [картинка, знак, цвет, правило]}, vsego, start, finish}. */
const CVET_KL = { vpered: '#8cc573', nazad: '#ff8f8f', stop: '#ffcf3d', eshche: '#8fc9f0' };
export const brodilka = (K, q, m) => {
  const [kol, ryad] = [7, Math.ceil((q.vsego + 1) / 7)]; const [dx, dy] = [40, 170 / ryad]; const r = Math.min(dy, dx) / 2 - 3.4;
  const gde = (i) => { const j = Math.floor(i / kol); const k = i % kol; return [28.5 + (j % 2 ? kol - 1 - k : k) * dx, f(198 - dy / 2 - j * dy + 1)]; };
  const put = Array.from({ length: q.vsego + 1 }, (_, i) => gde(i)); const risunok = (id) => (K.CHELOVEK[id] ? chelovek(K, id, m, 1.8) : predmet(id, m, 1.8));
  const pole = sheet(L, slova(q.zag, 148.5, 19.5, 13, 250) + `<path d="M${put.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}" fill="none" stroke="${m ? '#bcd9ea' : '#bbb'}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`
    + put.map(([x, y], i) => { const o = q.kletki[i]; const kraj = i === 0 ? q.start : i === q.vsego ? q.finish : null; const c = o ? CVET_KL[o[2]] : kraj ? '#ffe9a8' : '#fff'; const R = kraj ? r + 2.4 : r;
      return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${m ? c : '#fff'}" stroke="#222" stroke-width=".8"/>` + (kraj ? kvadrat(risunok(kraj[0]), x - 11.5, y - 14.5, 23) + slova(kraj[1], x, y + R - 3.4, 4.8, 24) : o ? kvadrat(risunok(o[0]), x - 10.5, y - 13.5, 21) + slova(o[1], x, y + R - 3, 5.2, 21) : text(String(i), f(x), f(y + 3.6), 10)); }).join(''), false);
  const pravila = Object.entries(q.kletki);
  const [kx, ky, a] = [56, 205, 24]; const tochki = { 1: [[0.5, 0.5]], 2: [[0.28, 0.28], [0.72, 0.72]], 3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]], 4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]], 5: [[0.26, 0.26], [0.74, 0.26], [0.5, 0.5], [0.26, 0.74], [0.74, 0.74]], 6: [[0.28, 0.24], [0.28, 0.5], [0.28, 0.76], [0.72, 0.24], [0.72, 0.5], [0.72, 0.76]] };
  const grani = [[0, 1, 5], [1, 1, 3], [2, 1, 2], [3, 1, 4], [1, 0, 1], [1, 2, 6]];
  const klapan = (x, y, ug) => `<path d="M0 0L4 -6H${a - 4}L${a} 0Z" transform="translate(${f(x)} ${f(y)}) rotate(${ug})" fill="#fff" stroke="#222" stroke-width=".5"/>`;
  const kubik = [[kx, ky + a, 0], [kx + 2 * a, ky + a, 0], [kx + 3 * a, ky + a, 0], [kx + a, ky + 2 * a, 180], [kx + 3 * a, ky + 2 * a, 180], [kx + 4 * a, ky + 2 * a, 180], [kx, ky + 2 * a, -90]].map(([x, y, u]) => klapan(x, y, u)).join('')
    + grani.map(([x, y, n]) => `<rect x="${kx + x * a}" y="${ky + y * a}" width="${a}" height="${a}" fill="#fff" stroke="#222" stroke-width=".5"/>${tochki[n].map(([u, v]) => `<circle cx="${f(kx + (x + u) * a)}" cy="${f(ky + (y + v) * a)}" r="2.3" fill="#222"/>`).join('')}`).join('');
  const list2 = sheet(P, slova('Правила игры и кубик', 105, 19, 9.5, 180) + ['Фишки ставят на старт. Бросайте кубик по очереди и идите вперёд.', 'Попал на картинку: сделай то, что написано ниже. Кто первый на финише, тот победил.'].map((t, i) => text(t, 105, 28 + i * 7, 4.7, '')).join('')
    + pravila.map(([n, [id, , vid, t]], i) => { const y = 44 + i * ((112) / pravila.length); return `<circle cx="22" cy="${f(y + 5)}" r="4.6" fill="${m ? CVET_KL[vid] : '#fff'}" stroke="#222" stroke-width=".5"/>` + text(n, 22, f(y + 7), 5.4) + kvadrat(risunok(id), 30, y - 0.6, 11.4) + sleva(t, 46, y + 7, 5); }).join('')
    + text('Фишки: вырежи и наклей на картон', 105, 163, 4.8, '') + q.fishki.map((id, i) => { const x = 39 + i * 44; return `<circle cx="${x}" cy="182" r="15" fill="${m ? ['#ffd9dd', '#d7e8fb', '#dff0d2', '#fff0bf'][i] : '#fff'}" stroke="#222" stroke-width=".6"/>` + kvadrat(risunok(id), x - 11, 171, 22); }).join('') + kubik + ['Вырежи, согни', 'по линиям', 'и склей'].map((t, i) => text(t, 181, 240 + i * 6.4, 4.7, '')).join(''));
  return [[pole], [list2]];
};
export const stroka = rule;

// Готовый сценарий классного часа на листах А4: план для учителя, подсказки, место для заметок и отдельный лист карточек для класса.
import { VYPISKI } from '../../site/js/engine/klchas-scenarii.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { abzac, levo, liniya, OTV, pole, razbit, T } from './chasti-lista.mjs';

const [X0, SH, NIZ] = [14, 182, 274];
const SER = '#444444';
export const vidKlassov = (s) => (s.ot === s.do ? `${s.ot} класс` : `${s.ot}–${s.do} классы`);

/** Поток строк плана: каждая строка знает, сколько места ей нужно; kleit – не отрывать от следующей. */
function potok(s, size) {
  const st = []; const sh = size * 1.36;
  const abz = (tekst, { x = X0, c, zhirno, pered = 0, kleit = false } = {}) => razbit(tekst, X0 + SH - x, size, zhirno).forEach((t, i, vse) => st.push({ t, x, size, c, zhirno, h: sh, pered: i ? 0 : pered, kleit: kleit || (i < vse.length - 1 && (vse.length < 4 || i === 0 || i === vse.length - 2)) }));
  abz(`Зачем: ${s.zachem}`);
  abz('Приготовьте:', { zhirno: true, pered: 1.5, kleit: true });
  s.podgotovka.forEach((p) => abz(`– ${p}`, { x: X0 + 3 }));
  let min = 0;
  for (const [m, nazv, chasti] of s.hod) {
    abz(`${min}–${min + m} мин. ${nazv}`, { zhirno: true, c: OTV, pered: 3, kleit: true }); min += m;
    for (const [vid, tekst, otvet] of chasti) {
      if (vid === 'у') abz(tekst, { x: X0 + 3, pered: 0.8 });
      if (vid === 'д') abz(`Делаем: ${tekst}`, { x: X0 + 3, c: SER, pered: 0.8 });
      if (vid === 'в') { abz(tekst, { x: X0 + 3, zhirno: true, pered: 0.8, kleit: true }); abz(`Ответ: ${otvet}`, { x: X0 + 8, c: OTV }); }
    }
  }
  if (s.kartochki.otvety.length) { abz('Подсказки к карточкам', { zhirno: true, c: OTV, pered: 3, kleit: true }); s.kartochki.otvety.forEach((o) => abz(o, { x: X0 + 3, pered: 0.6 })); }
  return st;
}
/** Раскладка по листам. Возвращает листы строк с координатами и низ последнего. */
function razlozhit(s, size) {
  const st = potok(s, size); const listy = [[]]; const verh = [36, 24]; let y = verh[0];
  st.forEach((q, i) => {
    let hvost = q.h; for (let k = i; st[k]?.kleit && st[k + 1]; k++) hvost += st[k + 1].h + st[k + 1].pered;
    const naverhu = !listy.at(-1).length;
    if (!naverhu && y + q.pered + hvost > NIZ) { listy.push([]); y = verh[1]; } else if (!naverhu) y += q.pered;
    listy.at(-1).push({ ...q, y: y + q.size * 0.8 }); y += q.h;
  });
  return { listy, niz: y };
}

function planUchitelya(s) {
  // Умещается на одном листе не мельче 4,4 мм – печатаем один лист, иначе берём самый крупный шрифт для двух.
  const podobrat = (ot, po, listov) => { for (let i = ot * 10; i >= po * 10; i--) { const r = razlozhit(s, i / 10); if (r.listy.length <= listov) return r; } return null; };
  const luchshaya = podobrat(5, 4.4, 1) ?? podobrat(6, 4.2, 2) ?? razlozhit(s, 4.4);
  const { listy, niz } = luchshaya;
  return listy.map((stroki, i) => {
    const out = [];
    if (!i) { const r = Math.min(8, 8 * (SH / shirina(s.nazvanie, 8, true))); out.push(T(s.nazvanie, 105, 19, r), T(`${vidKlassov(s)} · ${s.vremya} минут · ${s.kogda}`, 105, 27, Math.min(4.6, 4.6 * (SH / shirina(`${vidKlassov(s)} · ${s.vremya} минут · ${s.kogda}`, 4.6, true))), { c: SER })); } else out.push(levo(`${s.nazvanie}, лист ${i + 1}`, X0, 16, 4.3, { c: SER }));
    stroki.forEach((q) => out.push(levo(q.t, q.x, q.y, q.size, { ...(q.zhirno ? { zhirno: true } : {}), ...(q.c ? { c: q.c } : {}) })));
    if (i === listy.length - 1) {
      if (niz < 251) { out.push(levo('Мои заметки', X0, niz + 9, 4.8, { zhirno: true })); for (let y = niz + 20; y <= 271; y += 9.5) out.push(liniya(X0, y, X0 + SH, y, 0.25, '#888888')); }
      out.push(...[['Класс', 14, 27, 44], ['Дата', 50, 61, 88], ['Что изменить в следующий раз', 94, 154, 196]].flatMap(([p, x, a, b]) => [levo(p, x, 280, 4.3, { c: SER }), liniya(a, 281, b, 281, 0.25, '#888888')]));
    } else out.push(levo('Продолжение на следующем листе', X0, 280, 4.2, { c: SER }));
    return out;
  });
}

/** Одна карточка: заголовок, текст крупно, строчки для письма. */
function kartochka([zag, tekst, strok = 0], x, y, w, h) {
  const out = [pole(x, y, w, h, '#ffffff', 0.35)]; const pw = w - 12; let q = y + 5;
  if (strok >= 5) {
    // Бланк: заголовок со строчкой, потом каждая фраза – подпись над своими строчками.
    const frazy = [...(zag === 'Книга и автор' ? [zag] : []), ...tekst.split(/(?<=[.…]) /).map((s) => s.replace(/\.$/, ''))]; const [y0, mesto1] = zag === 'Книга и автор' ? [y + 3, h - 6] : [y + 12, h - 15]; const vf = mesto1 / frazy.length; const n = Math.max(1, Math.floor((vf - 8) / 9));
    if (zag !== 'Книга и автор') out.push(levo(zag, x + 6, y + 9.5, 5.4, { zhirno: true, c: OTV }));
    frazy.forEach((s, i) => { out.push(levo(s, x + 6, y0 + i * vf + 6, 4.8, { zhirno: true })); for (let k = 1; k <= n; k++) out.push(liniya(x + 6, y0 + i * vf + 6 + (k * (vf - 8)) / n, x + w - 6, y0 + i * vf + 6 + (k * (vf - 8)) / n, 0.25, '#888888')); });
    return out;
  }
  const mesto = h - 8 - (zag ? 9 : 0) - strok * 8.5;
  let size = 7; while (size > 4.4 && razbit(tekst, pw, size).length * size * 1.36 > mesto) size -= 0.1;
  if (zag) { out.push(levo(zag, x + 6, q + 4.5, 5, { zhirno: true, c: OTV })); q += 9; }
  const st = razbit(tekst, pw, size); const vys = st.length * size * 1.36;
  if (!zag && !strok) q = y + (h - vys) / 2;
  const a = abzac(tekst, x + 6, q + size * 0.95, pw, size, { shag: size * 1.36 }); out.push(...a.chasti); q += vys;
  const shag = strok ? Math.min(13, (y + h - 5 - q) / strok) : 0;
  for (let k = 1; k <= strok; k++) out.push(liniya(x + 6, q + k * shag, x + w - 6, q + k * shag, 0.25, '#888888'));
  return out;
}
const setka = (spisok, y0, y1, stolbcov) => {
  const zazor = 4; const ryadov = Math.ceil(spisok.length / stolbcov); const h = (y1 - y0 - zazor * (ryadov - 1)) / ryadov; const w = (SH - zazor * (stolbcov - 1)) / stolbcov;
  return spisok.flatMap((k, i) => { const posledn = i === spisok.length - 1 && spisok.length % stolbcov === 1; return kartochka(k, X0 + (posledn ? 0 : (i % stolbcov) * (w + zazor)), y0 + Math.floor(i / stolbcov) * (h + zazor), posledn ? SH : w, h); });
};

function listKartochek(s) {
  const { zag, kak, spisok } = s.kartochki; const kakStroki = razbit(kak, SH, 4.4);
  const out = [T(zag, 105, 17, Math.min(7.4, 7.4 * (SH / shirina(zag, 7.4, true)))), ...kakStroki.map((t, i) => T(t, 105, 24.5 + i * 6, 4.4, { c: SER })), levo(`Карточки к классному часу «${s.nazvanie}»`, X0, 280, 4.2, { c: SER })];
  const y0 = 24.5 + kakStroki.length * 6 + 1; const y1 = 273;
  if (s.id === 'znakomstvo') {
    const h = (y1 - y0 - 8) / 3;
    spisok.forEach((_, i) => { const x = X0 + (i % 2) * 93; const y = y0 + Math.floor(i / 2) * (h + 4);
      out.push(pole(x, y, 89, h, '#ffffff', 0.5), pole(x + 6, y + 6, 77, h - 37, '#fffdf5', 0.3), levo('Меня зовут', x + 6, y + h - 19, 5, { zhirno: true }), liniya(x + 34, y + h - 18.5, x + 83, y + h - 18.5, 0.3, '#666666'), levo('Я люблю', x + 6, y + h - 6.5, 5, { zhirno: true }), liniya(x + 28, y + h - 6, x + 83, y + h - 6, 0.3, '#666666')); });
    return out;
  }
  const shirokie = spisok.filter((k) => (k[2] ?? 0) >= 5); const obychnye = spisok.filter((k) => (k[2] ?? 0) < 5);
  if (shirokie.length && obychnye.length) { const seredina = y0 + (y1 - y0) * 0.55; out.push(...setka(obychnye, y0, seredina, 2), ...setka(shirokie, seredina + 4, y1, 1)); return out; }
  const dlina = Math.max(...spisok.map((k) => k[1].length));
  out.push(...setka(spisok, y0, y1, spisok.length > 4 && dlina < 170 ? 2 : spisok.length === 4 && dlina < 150 ? 2 : 1));
  return out;
}

function listVypisok() {
  const out = [T('Из Конституции Российской Федерации', 105, 17, 7), T('Выписки из статей, которые пригодятся для споров', 105, 25, 4.4, { c: SER })]; let y = 36;
  const size = 5; const vsego = VYPISKI.reduce((a, [, t]) => a + razbit(t, SH, size).length * size * 1.38 + 7.5, 0); const zazor = (278 - 36 - vsego) / (VYPISKI.length - 1);
  for (const [st, t] of VYPISKI) { out.push(levo(st, X0, y, 5.2, { zhirno: true, c: OTV })); const a = abzac(t, X0, y + 7.5, SH, size, { shag: size * 1.38 }); out.push(...a.chasti); y = a.niz + zazor; }
  return out;
}

/** Все листы сценария. */
export const listyScenariya = (s) => [...planUchitelya(s), listKartochek(s), ...(s.id === 'konstituciya' ? [listVypisok()] : [])];

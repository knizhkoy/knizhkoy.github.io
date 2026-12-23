// Маленькие рисунки по девять на листе: шаги с местом для своих, раскраска и все на одном листе. Для страниц «Лёгкие рисунки» и «Как нарисовать животных».
import { P, sheet, text } from './listy.mjs';
import { gotovo, kadr, kontur } from './poetapno.mjs';

/** Рисунок номер i в сетке: kol столбцов, шаг dx и dy, начало x0 и y0, размер w. */
export const mesto = (i, kol, dx, dy, x0, y0, w, vnutri) => `<svg x="${x0 + (i % kol) * dx + (dx - w) / 2}" y="${y0 + Math.floor(i / kol) * dy}" width="${w}" height="${w}" viewBox="0 0 100 100">${vnutri}</svg>`;
export const podpis = (s, i, kol, dx, dy, x0, y0, w, kegl, cls) => text(s, x0 + (i % kol) * dx + dx / 2, y0 + Math.floor(i / kol) * dy + w + kegl, kegl, cls);
const verhLista = (s) => s.replace(/<svg class="sheet"[^>]*>/, '<svg width="100" height="100" viewBox="0 0 210 210">');

/** Листы страницы из 36 рисунков в четырёх разделах. slova: { shagi, raskraska, vse } — подписи картинок, zag — заголовок общего листа. */
export const listyMini = (RISUNKI, RAZDELY, { shagi, raskraska, vse, zag }) => {
  const imena = (r) => Object.keys(RISUNKI).filter((id) => !r || RISUNKI[id].razdel === r);
  const imya = (id) => RISUNKI[id].korotko ?? RISUNKI[id].name;
  const ryadami = (r) => sheet(P, text(`${RAZDELY[r]}: рисуем в три шага`, 105, 17, 7.500) + imena(r).map((id, j) => { const y = 23.500 + j * 28.800; const ris = RISUNKI[id]; return [0, 1, 2, 3].map((k) => `<svg x="${10 + k * 30.500}" y="${y}" width="27" height="27" viewBox="0 0 100 100">${kadr(ris, k)}</svg>`).join('') + `<rect x="133" y="${y}" width="67" height="26.500" fill="#fff" stroke="#9aa0a8" stroke-width=".4"/>` + text(imya(id), 166.500, y + 5, 3.600, 's') + (j < 8 ? `<path d="M10 ${y + 27.700}H200" stroke="#e2e5e9" stroke-width=".4"/>` : ''); }).join(''));
  const kontury = (r) => sheet(P, text(`${RAZDELY[r]}: раскрась`, 105, 18, 7.500) + imena(r).map((id, i) => mesto(i, 3, 64, 87, 9, 26, 60, kontur(RISUNKI[id], 1.500)) + podpis(imya(id), i, 3, 64, 87, 9, 26, 62, 5)).join(''));
  const srazu = (cvetnoj) => sheet(P, text(zag, 105, 17, 7.500) + imena().map((id, i) => mesto(i, 6, 32, 43.600, 9, 23.500, 29.500, (cvetnoj ? gotovo : kontur)(RISUNKI[id], 1.800)) + podpis(imya(id), i, 6, 32, 43.600, 9, 23.500, 31, 3.500)).join(''));
  const listy = {
    ...Object.fromEntries(Object.keys(RAZDELY).flatMap((r) => [
      [`${r}-shagi`, { razdel: r, slova: 'Шаги и место для своих', alt: `${RAZDELY[r]}: ${shagi}`, listy: () => [ryadami(r)] }],
      [`${r}-raskraska`, { razdel: r, slova: 'Контуры, раскрасить', alt: `${RAZDELY[r]}: ${raskraska}`, listy: () => [kontury(r)] }],
    ])),
    '36-cvetnye': { razdel: 'vse', slova: 'Все 36 цветные', alt: `${vse}, цветные`, listy: () => [srazu(true)] },
    '36-kontury': { razdel: 'vse', slova: 'Все 36 без цвета', alt: `${vse}, контуры карандашом`, listy: () => [srazu(false)] },
  };
  for (const q of Object.values(listy)) q.kart = () => verhLista(q.listy()[0]);
  return listy;
};

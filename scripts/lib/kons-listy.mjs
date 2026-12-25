// Листы страницы «Консультации для родителей»: памятка на одном листе А4 и подборки по временам года и группам.
import { NABORY, TEMY, VOZRAST, VSE } from '../../site/js/engine/konsultacii.js';
import { P, sheet, text } from './listy.mjs';
import { karandash, stol } from './stol.mjs';
import { abzac, f1, kartinka, naStole, razbit, vpisat, zagruzit } from './listy-teksta.mjs';
import { ramka } from './zony-listy.mjs';

export const PAPKA = 'konsultacii-dlya-roditeley';
/** Цвет темы: фон шапки и цифры. */
const CVETA = [['#eaf2fb', '#1f5fae'], ['#fff6d6', '#8a5a00'], ['#fdecef', '#c2185b'], ['#fdeccf', '#a34a00'], ['#ebe6f5', '#5b3f9e'], ['#e9f6e6', '#2f7d4f'], ['#fdecef', '#b3261e'], ['#e6f3fa', '#1f5fae'], ['#fff6d6', '#a35b00'], ['#e9f6e6', '#2f7d4f'], ['#eaf2fb', '#1f5fae'], ['#ebe6f5', '#5b3f9e']];
export const gotovit = () => zagruzit(PAPKA, [...new Set(VSE.map((q) => q.r))]);

/** Памятка: кегль подбираем так, чтобы лист был заполнен, но ничего не вылезло за нижний край. */
export const pamyatka = (vz) => {
  const q = { ...vz, n: vz.n.replace(/(^| )([А-ЯЁа-яё]{1,2}) /g, '$1$2\u00a0') };
  const [fon, cvet] = CVETA[q.t]; const [X, W] = [14, 182];
  let zag = 12; while (razbit(q.n, 112, zag).length > Math.min(3, 34 / (zag * 1.12)) || razbit(q.n, 112, zag).some((s) => s.length * zag * 0.56 > 116)) zag -= 0.2;
  const strok = razbit(q.n, 112, zag);
  const shapka = `${ramka(10, 11, 190, 62, fon)}<rect x="140" y="14" width="56" height="56" rx="3" fill="#fff"/>${kartinka(q.r, 141, 15, 54)}${text('Консультация для родителей', X + 3, 21, 4.6, 's l')}${strok.map((s, i) => `<text class="b l" x="${X + 3}" y="${f1(44 - (strok.length - 1) * zag * 0.56 + i * zag * 1.12)}" font-size="${f1(zag)}" style="fill:${cvet}">${s}</text>`).join('')}${text(`${TEMY[q.t][1]}. ${q.d}`, X + 3, 67, 4.6, 's l')}`;
  const telo = (m) => {
    const sh = f1(m * 1.3); let [svg, y] = abzac(q.v, X, 73 + m * 1.55, W, m, sh); y += m * 0.55;
    q.s.forEach((t, i) => { const [a, ny] = abzac(t, X + 12, y, W - 12, m, sh); svg += `<circle cx="${X + 4.4}" cy="${f1(y - m * 0.34)}" r="4.4" fill="${cvet}"/><text x="${X + 4.4}" y="${f1(y - m * 0.34 + 1.9)}" font-size="5.4" class="b" style="fill:#fff">${i + 1}</text>${a}`; y = ny + m * 0.55; });
    for (const [imya, t, f, c] of [['Чего не делать', q.ne, '#fdecef', '#b3261e'], ['Вместе с ребёнком', q.i, '#e9f6e6', '#2f7d4f']]) {
      const [a, ny] = abzac(t, X + 4, y + m * 1.9, W - 8, m, sh);
      svg += `${ramka(10, y - m * 0.75, 190, ny - y - m * 0.05, f)}<text class="b l" x="${X + 4}" y="${f1(y + m * 0.6)}" font-size="${f1(m)}" style="fill:${c}">${imya}</text>${a}`; y = ny + m * 0.75;
    }
    return [svg, y - m * 1.4];
  };
  let m = 7; while (telo(m)[1] > 279) m = f1(m - 0.05);
  if (m < 4.8) throw new Error(`мелко: ${q.n} ${m}`);
  return sheet(P, `${shapka}${telo(m)[0]}${q.p ? vpisat(q.p, 14, 289.6, 3.2, 150, 's l') : ''}`);
};

export const LISTY = [
  ...NABORY.map(([id, n, dlya, nomera]) => ({ id: `konsultacii-${id}`, r: 'nabory', n: `${n}: ${nomera.length} листов`, alt: `подборка ${dlya}: ${nomera.map((i) => VSE[i].n.toLowerCase()).join(', ')}`, t: n.replace('Консультации: ', '').replace(/^./, (b) => b.toUpperCase()), listy: () => nomera.map((i) => pamyatka(VSE[i])) })),
  ...VSE.map((q) => ({ id: q.id, n: q.n, alt: q.v, t: q.n, listy: () => [pamyatka(q)] })),
];
void VOZRAST;
if (new Set(LISTY.map((q) => q.id)).size !== LISTY.length) throw new Error('повтор листа');
const nom = (id) => pamyatka(VSE.find((q) => q.id === id));
export const NABOR = {
  LISTY,
  svgKarty: () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${kartinka('beseda', 27, 13, 66)}${['Консультации', 'для родителей'].map((t, i) => vpisat(t, 60, 90 + i * 12, 12, 92)).join('')}</svg>`,
  svgGlavnaya: () => stol(`${naStole(438, 190, 188, 6, nom('doroga-v-detskiy-sad'))}${naStole(104, 192, 188, -6, nom('pervye-dni-v-detskom-sadu'))}${naStole(272, 186, 222, 1, nom('odevaemsya-na-zimnyuyu-progulku'))}${karandash(18, 330, -14, '#2f7d4f')}`),
};

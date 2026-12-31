// Движок страницы «Витамины»: поиск по витамину, обратный поиск по продукту, отбор вопросов тренажёра.
import { VITAMINY, PRODUKTY, VOPROSY_TREN } from './vitam-slova.js';

export { VITAMINY, PRODUKTY, VOPROSY_TREN };

export const TEMY_TREN = [
  ['vse', 'Все вопросы'],
  ['produkt', 'Витамин и продукт'],
  ['bolezn', 'Витамин и болезнь'],
  ['rastv', 'Вода или жир'],
  ['istoriya', 'История открытия'],
  ['verno', 'Верно или неверно'],
];

const VIT_MAP = new Map(VITAMINY.map((v) => [v.id, v]));
const PROD_MAP = new Map(PRODUKTY.map((p) => [p.id, p]));

export const spisokVitaminov = () => VITAMINY.map((v) => [v.id, `${v.imya} – ${v.drugie}`]);
export const spisokProduktov = () => PRODUKTY.map((p) => [p.id, p.nazv]);

export function naytiVitamin(id) {
  if (!id) return null;
  const k = String(id).trim();
  return VIT_MAP.get(k) ?? null;
}

export function naytiProdukt(id) {
  if (!id) return null;
  const k = String(id).trim();
  return PROD_MAP.get(k) ?? null;
}

export function poRastvorimosti(vid) {
  if (vid !== 'вода' && vid !== 'жир') return [];
  return VITAMINY.filter((v) => v.rastv === vid);
}

export function produktySVitaminom(vitId) {
  const v = naytiVitamin(vitId);
  if (!v) return [];
  return PRODUKTY.filter((p) => p.vitaminy.includes(v.id));
}

export function vitaminyVProdukte(prodId) {
  const p = naytiProdukt(prodId);
  if (!p) return null;
  return {
    produkt: p,
    vitaminy: p.vitaminy.map((id) => VIT_MAP.get(id)).filter(Boolean),
  };
}

export function naytiProduktPoNazvaniyu(zapros) {
  const s = String(zapros ?? '').trim().toLowerCase().replace(/ё/g, 'е');
  if (!s) return PRODUKTY;
  return PRODUKTY.filter((p) => {
    const n = p.nazv.toLowerCase().replace(/ё/g, 'е');
    const g = p.gruppa.toLowerCase().replace(/ё/g, 'е');
    return n.includes(s) || g.includes(s);
  });
}

export function vseVoprosy() {
  return VOPROSY_TREN;
}

function peremeshat(arr, rand = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function vzyatVoprosy(tema = 'vse', skolko = 10, rand = Math.random) {
  const pul = tema === 'vse' ? VOPROSY_TREN : VOPROSY_TREN.filter((q) => q.tip === tema);
  const n = Math.max(1, Math.min(Number(skolko) || 10, pul.length));
  return peremeshat(pul, rand).slice(0, n);
}

export function variantyVoprosa(q, rand = Math.random) {
  if (!q || !q.verno || !Array.isArray(q.lozh)) return [];
  const opts = [
    { t: q.verno, verno: true, h: '' },
    ...q.lozh.map((l) => ({ t: l, verno: false, h: q.poyasn })),
  ];
  return peremeshat(opts, rand);
}

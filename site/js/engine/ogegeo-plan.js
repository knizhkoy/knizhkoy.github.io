// План местности для заданий № 9–11 ОГЭ по географии: сетка, холм с горизонталями, три объекта и река.
// kl – сторона клетки в метрах, shag – сечение горизонталей, niz – высота нижней горизонтали,
// ka и kb – номера горизонталей точек А и Б снизу, h – центр холма, o – объекты в узлах сетки.
export const PLANY = [
  {"kl":100,"shag":5,"niz":120,"ka":0,"kb":3,"h":[6.5,4],"o":[["школа",2,5],["колодец",5,1],["вышка",2,4]]},
  {"kl":50,"shag":10,"niz":85,"ka":1,"kb":4,"h":[6,4.4],"o":[["мост",6,1],["родник",10,4],["сарай",8,2]]},
  {"kl":200,"shag":5,"niz":140,"ka":0,"kb":4,"h":[6,2.5],"o":[["станция",6,5],["пруд",3,1],["мельница",3,4]]},
  {"kl":50,"shag":2,"niz":110,"ka":0,"kb":3,"h":[6,3.5],"o":[["дом",2,2],["колодец",8,2],["вышка",11,5]]},
  {"kl":100,"shag":10,"niz":60,"ka":0,"kb":3,"h":[5,2.1],"o":[["ферма",11,1],["родник",7,4],["мост",9,2]]},
  {"kl":20,"shag":5,"niz":95,"ka":1,"kb":3,"h":[4.5,4],"o":[["школа",6,2],["колодец",9,6],["вышка",6,6]]},
  {"kl":150,"shag":2,"niz":150,"ka":0,"kb":4,"h":[2.6,4],"o":[["мост",8,4],["родник",4,1],["сарай",1,1]]},
  {"kl":100,"shag":20,"niz":200,"ka":0,"kb":2,"h":[4.5,3],"o":[["станция",7,6],["пруд",7,2],["мельница",9,4]]},
  {"kl":200,"shag":5,"niz":75,"ka":0,"kb":2,"h":[3.5,3.5],"o":[["дом",7,6],["колодец",11,3],["вышка",9,5]]},
  {"kl":40,"shag":10,"niz":130,"ka":1,"kb":3,"h":[9.4,4.4],"o":[["ферма",4,1],["родник",1,5],["мост",1,2]]},
  {"kl":30,"shag":2,"niz":90,"ka":1,"kb":4,"h":[3.5,4.4],"o":[["школа",1,3],["колодец",6,3],["вышка",9,6]]},
  {"kl":50,"shag":5,"niz":165,"ka":1,"kb":4,"h":[3,2.5],"o":[["мост",11,6],["родник",8,2],["сарай",11,5]]},
  {"kl":60,"shag":10,"niz":40,"ka":0,"kb":4,"h":[4,3.5],"o":[["станция",3,6],["пруд",7,3],["мельница",11,3]]},
  {"kl":100,"shag":20,"niz":180,"ka":1,"kb":4,"h":[9,2.1],"o":[["дом",8,5],["колодец",1,5],["вышка",3,3]]},
];

const K = 24;
const X0 = 14;
const Y0 = 12;

export function svgPlan(n) {
  const p = PLANY[n];
  const px = (x) => (X0 + x * K).toFixed(1);
  const py = (y) => (Y0 + y * K).toFixed(1);
  const [hx, hy] = p.h;
  const tochka = (kon, ugol) => {
    const q = 1 - kon * 0.2;
    const kr = 1 + 0.05 * Math.sin(3 * ugol + n);
    return [hx + 2.1 * q * kr * Math.cos(ugol), hy + 1.75 * q * kr * Math.sin(ugol)];
  };
  let s = '<rect x="0" y="0" width="324" height="222" fill="#fff"/>';
  for (let i = 0; i <= 12; i++) s += `<line x1="${px(i)}" y1="${py(0)}" x2="${px(i)}" y2="${py(7.5)}" stroke="#ccc" stroke-width="0.7"/>`;
  for (let j = 0; j <= 7; j++) s += `<line x1="${px(0)}" y1="${py(j)}" x2="${px(12)}" y2="${py(j)}" stroke="#ccc" stroke-width="0.7"/>`;
  for (let k = 0; k < 5; k++) {
    const t = Array.from({ length: 40 }, (_, i) => tochka(k, (i * Math.PI) / 20).map((v, j) => (j ? py(v) : px(v))).join(','));
    s += `<polygon points="${t.join(' ')}" fill="none" stroke="#8a5a2b" stroke-width="1.3"/>`;
  }
  const reka = Array.from({ length: 49 }, (_, i) => `${px(i / 4)},${py(7 + 0.2 * Math.sin(i / 3 + n))}`).join(' ');
  s += `<polyline points="${reka}" fill="none" stroke="#2f7fc1" stroke-width="3"/>`;
  const podp = (x, y, t, zh) => `<text x="${x}" y="${y}" font-size="${zh ? 12 : 10.5}" font-weight="700" text-anchor="middle" fill="#222" stroke="#fff" stroke-width="3" paint-order="stroke">${t}</text>`;
  const [lx, ly] = tochka(0, -Math.PI / 2);
  s += `<rect x="${(+px(lx) - 11).toFixed(1)}" y="${(+py(ly) - 6).toFixed(1)}" width="22" height="12" fill="#fff"/>` + podp(px(lx), (+py(ly) + 4).toFixed(1), p.niz);
  for (const [bukva, kon, ug] of [['А', p.ka, Math.PI * 0.86], ['Б', p.kb, 0.35]]) {
    const [x, y] = tochka(kon, ug);
    s += `<circle cx="${px(x)}" cy="${py(y)}" r="3.4" fill="#b30062"/>` + podp((+px(x) + (bukva === 'А' ? -9 : 10)).toFixed(1), (+py(y) + 4).toFixed(1), bukva, true);
  }
  for (const [imya, x, y] of p.o) s += `<circle cx="${px(x)}" cy="${py(y)}" r="4" fill="#222" stroke="#fff" stroke-width="1"/>` + podp(px(x), (+py(y) + 15).toFixed(1), imya);
  s += `<line x1="313" y1="34" x2="313" y2="12" stroke="#222" stroke-width="1.5"/><polygon points="309,17 313,8 317,17" fill="#222" stroke="#222" stroke-width="1"/>` + podp(313, 46, 'С');
  s += `<text x="14" y="214" font-size="10.5" text-anchor="start" fill="#222">сторона клетки – ${p.kl} м; горизонтали через ${p.shag} м</text>`;
  return `<svg class="oggev-svg" viewBox="0 0 324 222" role="img" aria-label="План местности: сетка, холм с горизонталями, река, точки А и Б, ${p.o.map((o) => o[0]).join(', ')}">${s}</svg>`;
}

// Страница «Длина окружности и площадь круга»: по одной величине все остальные, сектор, кольцо, тренажёр.
import { bezEdinic, chislo, chislom, drob, esc, sravnit, tochno } from './engine/schet.js';
import { kolco, krug, risunok, sektor } from './engine/okruzhnost.js';
import { gotovo, schitaem, sluch, vybor, zadachka } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id); const shagi = (a) => `<ol class="sk-shagi">${a.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;
const ed = (k = '') => ($('kr-ed').value ? ` ${$('kr-ed').value}${k}` : ''); const pi = () => $('kr-pi').value; const vPole = (id) => chislo($(id).value);
const itog = (nazv, q, k, id, znak = '≈') => `<p class="sk-itogo"><span>${nazv} ${znak}</span> <b${id ? ` id="${id}"` : ''}>${q.t}${ed(k)}</b></p>`;
const NAZV = { r: 'Радиус r', d: 'Диаметр d', C: 'Длина окружности C', S: 'Площадь круга S' };
function osnovnoe() {
  const chto = $('kr-chto').value; const x = vPole('kr-1'); const o = $('kr-otvet'); $('kr-n1').textContent = NAZV[chto]; const r = x ? krug(chto, x, pi()) : { oshibka: 'Впишите число, дробную часть – через запятую.' };
  if (r.oshibka) { o.innerHTML = `<p>${r.oshibka}</p>`; return; }
  const znak = (k) => k === 'C' || k === 'S' || chto === 'C' || chto === 'S' ? '≈' : '=';
  const vPi = r.vPi ? `<p>Точно, через число π: C = ${r.vPi.C}${ed()}, S = ${r.vPi.S}${ed('²')}.</p>` : '';
  o.innerHTML = `${['C', 'S', 'r', 'd'].filter((k) => k !== chto).map((k) => itog(NAZV[k], r[k], k === 'S' ? '²' : '', `kr-${k}`, znak(k))).join('')}${vPi}<div class="sk-ryadom">${risunok({ r: `r ${znak('r')} ${r.r.t}`, d: `d ${znak('d')} ${r.d.t}` }, esc)}${shagi(r.shagi)}</div>`;
}
function dop() {
  const [r, u, R, q] = ['ks-1', 'ks-2', 'kk-1', 'kk-2'].map(vPole); const net = { oshibka: 'Впишите оба числа.' };
  const s = r && u ? sektor(r, u, pi()) : net; $('ks-otvet').innerHTML = s.oshibka ? `<p>${s.oshibka}</p>` : `${itog('Длина дуги', s.l, '', 'ks-l')}${itog('Площадь сектора', s.S, '²', 'ks-s')}<div class="sk-ryadom">${risunok({ r: tochno(r), ugol: chislom(u) }, esc)}${shagi(s.shagi)}</div>`;
  const k = R && q ? kolco(R, q, pi()) : net; $('kk-otvet').innerHTML = k.oshibka ? `<p>${k.oshibka}</p>` : `${itog('Площадь кольца', k.S, '²', 'kk-s')}<div class="sk-ryadom">${risunok({ r: tochno(R), r2: tochno(q), vnutr: Math.min(0.86, Math.max(0.3, chislom(q) / chislom(R))) }, esc)}${shagi(k.shagi)}</div>`;
}
const vse = () => { osnovnoe(); dop(); };
for (const id of ['kr-chto', 'kr-1', 'kr-ed', 'kr-pi', 'ks-1', 'ks-2', 'kk-1', 'kk-2']) $(id).addEventListener('input', () => { schitaem('krug'); vse(); });

const d = (n) => drob(BigInt(n)); const TEXT = [['Колесо диаметром', 'см прокатилось один раз. Какой путь оно проехало?'], ['Крышка диаметром', 'см. Найдите длину её края.'], ['Круглая клумба диаметром', 'м. Какой длины бордюр нужен вокруг неё?']];
zadachka($('kr-zadacha'), 'krug', () => {
  const v = sluch(0, 5); const r = sluch(2, 12); let tekst; let k; let ris = '';
  if (v === 0) { k = 'C'; tekst = 'Найдите длину окружности.'; ris = risunok({ r: String(r) }); } else if (v === 1) { k = 'S'; tekst = 'Найдите площадь круга.'; ris = risunok({ r: String(r) }); } else if (v === 2) { k = 'S'; tekst = 'Найдите площадь круга.'; ris = risunok({ d: String(2 * r) }); } else if (v === 3) { k = 'C'; const [a, b] = vybor(TEXT); tekst = `${a} ${10 * r} ${b}`; }
  const q = v === 3 ? krug('d', d(10 * r)) : krug('r', d(r)); if (k) return { vopros: `<p>${tekst} Для расчётов примите π ≈ 3,14.</p>${ris}`, verno: (t) => { const x = chislo(bezEdinic(t)); return Boolean(x) && sravnit(x, q.tochnye[k]) === 0; }, otvet: q[k].t, razbor: shagi(q.shagi) };
  const iz = v === 4 ? 'C' : 'S'; const f = krug(iz, q.tochnye[iz]); return { vopros: `<p>${iz === 'C' ? 'Длина окружности' : 'Площадь круга'} ${q[iz].t}. Найдите радиус. Для расчётов примите π ≈ 3,14.</p>`, verno: (t) => { const x = chislo(bezEdinic(t)); return Boolean(x) && sravnit(x, d(r)) === 0; }, otvet: String(r), razbor: shagi(f.shagi.slice(0, iz === 'C' ? 1 : 2)) };
});
vse(); gotovo('krug');

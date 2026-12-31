// Модель Солнечной системы: планеты стоят так, как в выбранный день, и идут каждая со своей скоростью. Ниже счёт веса и возраста на других планетах.
import { chislo, dney, dolgota, letNa, naMeste, nebo, NEBO, okon, planeta, PLANETY, sleduyushchiy, stroki, vesNa, zvezdy } from './engine/planety.js';
import { goal } from './stats.js';

const korob = document.getElementById('nebo');
const [pole, data, krugi, chips, kartochka] = ['pole', 'data', 'krugi', 'chips', 'kartochka'].map((n) => document.getElementById(`nebo-${n}`));
const [hod, skorost] = [korob.querySelector('[data-hod]'), korob.querySelector('[name="skorost"]')];
const uzkiy = matchMedia('(max-width: 640px)');

// Ширина и высота поля, во сколько раз вытянуты орбиты, полуоси, радиусы шаров, радиус Солнца, размер подписи.
const SHIROKO = { w: 800, h: 520, k: 0.62, orbity: [64, 96, 131, 166, 226, 292, 344, 384], shary: [6.5, 10, 10.5, 8, 23, 14, 13, 12.5], solnce: 27, bukva: 15 };
const UZKO = { w: 480, h: 600, k: 1.2, orbity: [47, 66, 87, 108, 141, 177, 206, 230], shary: [6.5, 9, 9.5, 7.5, 18, 11, 11, 11], solnce: 21, bukva: 19 };
let R = null;
let teper = Date.now(); // земная дата на модели, мс
let nachalo = teper;
let idet = false;
let vybran = 'zemlya';
let mesta = {}; // где сейчас планеты на рисунке
const tela = {};

const den = (ms, bezDnya) => new Intl.DateTimeFormat('ru-RU', { ...(bezDnya ? {} : { day: 'numeric' }), month: 'long', year: 'numeric' }).format(ms).replace(/\s*г\.$/, '');

function narisovat() {
  R = uzkiy.matches ? UZKO : SHIROKO;
  const [cx, cy] = [R.w / 2, R.h / 2];
  const nizko = (i) => (PLANETY[i].id === 'uran' ? R.shary[i] * 1.6 : R.shary[i]) + R.bukva;
  pole.innerHTML = `<svg viewBox="0 0 ${R.w} ${R.h}" role="img" aria-label="Модель: Солнце посередине, вокруг идут восемь планет"><rect width="${R.w}" height="${R.h}" fill="#0d1a3f"/>${zvezdy(R.w, R.h, 110, { k: 1.7, zerno: 19 })}${PLANETY.map((p, i) => `<ellipse data-orbita="${p.id}" cx="${cx}" cy="${cy}" rx="${R.orbity[i]}" ry="${R.orbity[i] * R.k}"/>`).join('')}<circle cx="${cx}" cy="${cy}" r="${R.solnce * 1.3}" fill="#ffb01f" opacity=".25"/>${naMeste('solnce', cx, cy, R.solnce, { u: 'm-solnce', lw: 0.6 })}${PLANETY.map((p, i) => `<g data-telo="${p.id}">${naMeste(p.id, 0, 0, R.shary[i], { u: `m-${p.id}` })}<text y="${nizko(i) + 2}" font-size="${R.bukva}">${p.n}</text></g>`).join('')}</svg>`;
  for (const p of PLANETY) tela[p.id] = pole.querySelector(`[data-telo="${p.id}"]`);
  rasstavit();
  otmetit();
}
function rasstavit() {
  const s = dney(teper);
  PLANETY.forEach((p, i) => {
    const a = (dolgota(p.id, s) * Math.PI) / 180;
    const [x, y] = [R.w / 2 + R.orbity[i] * Math.cos(a), R.h / 2 - R.orbity[i] * R.k * Math.sin(a)]; // с северной стороны планеты идут против часовой стрелки
    mesta[p.id] = [x, y];
    tela[p.id].setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    const pol = p.n.length * R.bukva * 0.32; // подпись у края сдвигается внутрь
    tela[p.id].lastElementChild.setAttribute('x', (Math.max(0, pol - x) - Math.max(0, x + pol - R.w)).toFixed(1));
  });
}
function podpisat() {
  data.textContent = den(teper, idet);
  const proshlo = (teper - nachalo) / 864e5;
  const n = (id) => Math.floor(proshlo / nebo(id).god);
  const krug = (k) => `${chislo(k)} ${okon(k, 'круг', 'круга', 'кругов')}`;
  krugi.textContent = proshlo < 88 ? 'Меркурий замкнёт круг первым, ему хватит 88 суток.'
    : n('zemlya') < 1 ? `Меркурий прошёл ${krug(n('merkuriy'))}, Земля ещё на первом.`
      : `Земля прошла ${krug(n('zemlya'))}, Меркурий ${chislo(n('merkuriy'))}, Марс ${chislo(n('mars'))}, Юпитер ${chislo(n('yupiter'))}, Нептун ${chislo(n('neptun'))}.`;
}

let bylo = 0;
let bylaPodpis = 0;
let vidno = true;
function shag(t) {
  if (!idet) return;
  const dt = Math.min(100, t - bylo); // вернулись на вкладку: без прыжка
  bylo = t;
  if (vidno) {
    teper += (dt / 1000) * Number(skorost.value) * 864e5;
    rasstavit();
    if (t - bylaPodpis > 200) { bylaPodpis = t; podpisat(); }
  }
  requestAnimationFrame(shag);
}
function pustit(da) {
  if (idet === da) return;
  idet = da;
  hod.textContent = da ? 'Стоп' : 'Пуск';
  podpisat();
  if (da) { bylo = performance.now(); requestAnimationFrame(shag); }
}
new IntersectionObserver(([e]) => { vidno = e.isIntersecting; }).observe(pole);

/** Поставить планеты на день ms. */
function naDen(ms) { pustit(false); teper = ms; nachalo = ms; rasstavit(); podpisat(); }

function otmetit() {
  pole.querySelectorAll('[data-orbita]').forEach((e) => e.classList.toggle('vybrana', e.dataset.orbita === vybran));
  pole.querySelectorAll('[data-telo]').forEach((e) => e.classList.toggle('vybrana', e.dataset.telo === vybran));
  chips.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.planeta === vybran));
}
function vybrat(id) {
  vybran = id;
  otmetit();
  const p = nebo(id);
  kartochka.innerHTML = `<svg viewBox="-52 -52 104 104" aria-hidden="true">${planeta(id, { u: 'k', lw: 0.7 })}</svg><div><h3>${p.n}: ${p.chto}</h3><dl>${stroki(p).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p>${p.fakt}</p><p class="nebo-knopki"><a class="btn" href="../../pdf/solnechnaya-sistema/planeta-${id}.pdf" download>Карточка А4</a> <a class="btn" href="../../pdf/solnechnaya-sistema/raskraska-${id}.pdf" download>Раскраска</a></p></div>`;
}

chips.innerHTML = NEBO.map((p) => `<button type="button" data-planeta="${p.id}">${p.n}</button>`).join('');
chips.addEventListener('click', (e) => { const b = e.target.closest('[data-planeta]'); if (b) { vybrat(b.dataset.planeta); goal('play', { mode: 'nebo-planeta', kind: b.dataset.planeta }); } });
pole.addEventListener('click', (e) => { // планеты маленькие и бегут: берём ближайшую к пальцу
  const r = pole.firstElementChild.getBoundingClientRect();
  const [x, y] = [((e.clientX - r.left) / r.width) * R.w, ((e.clientY - r.top) / r.height) * R.h];
  const [id, d] = [['solnce', [R.w / 2, R.h / 2]], ...Object.entries(mesta)].map(([q, [a, b]]) => [q, Math.hypot(a - x, b - y)]).sort((a, b) => a[1] - b[1])[0];
  if (d < 48) vybrat(id);
});
hod.addEventListener('click', () => { pustit(!idet); goal('play', { mode: 'nebo-hod' }); });
korob.querySelector('[data-segodnya]').addEventListener('click', () => naDen(Date.now()));
uzkiy.addEventListener('change', narisovat);

narisovat();
podpisat();
vybrat(vybran);
pustit(!matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- Вес и возраст ---------- */
const form = document.getElementById('raschet');
const [itog, note] = [document.getElementById('raschet-view'), document.getElementById('raschet-note')];
const el = form.elements;
const okruglo = (v) => chislo(v >= 100 ? Math.round(v) : v >= 1 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100);
const skolkoLet = (v) => { const s = okruglo(v); return `${s} ${s.includes(',') ? 'года' : okon(Number(s.replace(/\D/g, '')), 'год', 'года', 'лет')}`; };
const rozhdenie = () => { const [g, m, d] = el.data.value.split('-').map(Number); return g ? Date.UTC(g, m - 1, d, 12) : NaN; };
el.data.max = new Date().toISOString().slice(0, 10);

function poschitat() {
  const [r, kg, seychas] = [rozhdenie(), Number(String(el.ves.value).replace(',', '.')), Date.now()];
  const den1 = r <= seychas && r > Date.UTC(1880, 0, 1);
  const ves = kg > 0 && kg < 700;
  form.querySelector('[data-rozhdenie]').disabled = !den1;
  itog.innerHTML = '';
  if (!den1 && !ves) { note.textContent = 'Впишите день рождения или вес.'; return; }
  const [s0, s1] = [dney(r), dney(seychas)];
  note.textContent = den1 ? `На Земле прошло ${chislo(Math.floor(s1 - s0))} ${okon(Math.floor(s1 - s0), 'сутки', 'суток', 'суток')} со дня рождения.` : 'Чтобы узнать возраст, впишите день рождения.';
  const kogda = (p) => {
    const s = sleduyushchiy(p, s0, s1);
    let d = new Date(s * 864e5 + Date.UTC(2000, 0, 1, 12));
    if (p.id === 'zemlya') { d = new Date(r); while (d <= seychas) d.setUTCFullYear(d.getUTCFullYear() + 1); } // дома день рождения по календарю
    return s - s1 > 20 * 365 ? `${d.getUTCFullYear()} год` : d.toLocaleDateString('ru-RU', { timeZone: 'UTC' });
  };
  itog.innerHTML = `<table class="sheets kto-chto"><thead><tr><th>Где</th>${ves ? '<th>Весы покажут</th>' : ''}${den1 ? '<th>Вам там</th><th>День рождения</th>' : ''}</tr></thead><tbody>${[...PLANETY, nebo('luna')].map((p) => {
    const let_ = letNa(p, s0, s1);
    return `<tr><td>${p.n}</td>${ves ? `<td>${okruglo(vesNa(p, kg))} кг</td>` : ''}${den1 ? (p.id === 'luna' ? '<td colspan="2">Луна ходит с нами: возраст земной</td>' : `<td>${skolkoLet(let_)}</td><td>${kogda(p)}</td>`) : ''}</tr>`;
  }).join('')}</tbody></table>`;
}
form.addEventListener('input', poschitat);
form.addEventListener('submit', (e) => e.preventDefault());
form.querySelector('[data-rozhdenie]').addEventListener('click', () => { naDen(rozhdenie()); korob.scrollIntoView({ block: 'start' }); goal('play', { mode: 'nebo-rozhdenie' }); });
poschitat();

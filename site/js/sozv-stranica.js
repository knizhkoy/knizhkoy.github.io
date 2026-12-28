import { SOZVEZDIYA as stars, poId, MES, TEMY, figura, karta, chasy, storona, radius, zap, mesto, podpisi, zadaniya, tur } from './engine/sozv.js';
import { trenazher } from './engine/trenazher.js';

const s = n => +n.toFixed(3);
const num = n => String(n).padStart(2, '0');
const se = 'Янв Фев Мар Апр Май Июн Июл Авг Сен Окт Ноя Дек'.split(' ');
const imena = {
  4301: 'Дубхе', 4295: 'Мерак', 4554: 'Фекда', 4660: 'Мегрец', 5054: 'Мицар', 5191: 'Бенетнаш',
  5563: 'Кохаб', 5735: 'Феркад', 2061: 'Бетельгейзе', 1790: 'Беллатрикс', 1948: 'Альнитак',
  1903: 'Альнилам', 1852: 'Минтака', 2004: 'Саиф', 2891: 'Кастор', 2845: 'Гомейса', 4534: 'Денебола',
  7796: 'Садр', 7417: 'Альбирео', 337: 'Мирах', 603: 'Альмак', 936: 'Алголь', 553: 'Шератан',
};
const imya = (c, i) => i === c.focus ? c.main : imena[c.stars[i].hr];
const list = id => [...stars].sort((a, b) => a.name.localeCompare(b.name, 'ru')).map(c =>
  `<option value="${c.id}"${c.id === id ? ' selected' : ''}>${c.name}${['Sco','Sgr'].includes(c.id) ? ' (часть)' : ''}</option>`).join('');
const liniya = (a, b) => `M${s(a.x)} ${s(a.y)}L${s(b.x)} ${s(b.y)}`;
const krug = (p, r, cls = '') => `<circle cx="${s(p.x)}" cy="${s(p.y)}" r="${s(r)}" class="${cls}"/>`;
const slovo = (t, x, y, size, cls = '') => `<text x="${s(x)}" y="${s(y + .335 * size)}" font-size="${size}" class="${cls}">${t}</text>`;

// Все точки и отрезки строятся по тем же данным, что в печатном атласе.
export function shema(c, lines = true, focus = c.focus, angle = 0) {
  const quiz = focus === -1;
  const points = figura(c, 396, 242, angle).map(p => ({ x: p.x + 42, y: p.y + 39, r: radius(p.mag) * 6 }));
  const edges = c.lines.map(([a,b]) => [points[a], points[b]]);
  const label = quiz ? 'Угадай фигуру по звёздам' : c.name + ', выделена звезда ' + (imya(c,focus) || c.stars[focus].name);
  let mark = '';
  if (!quiz) {
    const p = points[focus], t = imya(c,focus) || c.stars[focus].name;
    const box = mesto({ ...p, r: p.r + 7 }, t.length * 13 + 8, 26, points, edges, [],
      q => q.x - q.w/2 > 6 && q.x + q.w/2 < 474 && q.y - q.h/2 > 4 && q.y + q.h/2 < 316);
    mark = krug(p, p.r + 5, 'sz-ring') + (box ? slovo(t, box.x, box.y, 19, 'sz-lit') : '');
  }
  return `<svg class="sz-sky" viewBox="0 0 480 320" role="img" aria-label="${label}">
    ${lines ? `<path class="sz-edges" stroke-width="2" d="${edges.map(([a,b]) => liniya(a,b)).join('')}"/>` : ''}
    ${points.map(p => krug(p, p.r * 2, 'sz-halo') + krug(p, p.r)).join('')}${mark}</svg>`;
}

function tablica(c) {
  return `<div class="sz-scroll"><table class="sheets kto-chto">
    <thead><tr><th>Звезда</th><th>Прямое восхождение</th><th>Склонение</th><th>Звёздная величина</th></tr></thead>
    <tbody>${c.stars.map((p,i) => `<tr><td><button type="button" data-sz-star="${i}" aria-pressed="${i===c.focus}">${imya(c,i) ? imya(c,i) + ' · ' : ''}${p.name}</button></td><td>${zap(p.ra,2)}°</td><td>${zap(p.dec,2)}°</td><td>${zap(p.mag,2)}</td></tr>`).join('')}</tbody>
  </table></div>`;
}

const polite = t => t.replace(/найди/gi, v => v + 'те')
  .replace(/отыщи/gi, v => v + 'те').replace(/ищи/gi, v => v + 'те').replace(/Начни|Продли|Проведи|проведи|Замкни|иди/g, v => v + 'те')
  .replace('двигайся', 'двигайтесь').replace('смотришь', 'смотрите');
function opis(c) {
  return `<p><strong>${c.name}</strong> · ${c.stars.length} звёзд на схеме</p>
  <p><b>Главная звезда</b> – ${c.main} (${c.stars[c.focus].name}).</p>
  <p><b>Когда смотреть</b><br>${c.best}</p>
  <p><b>Как найти</b><br>${polite(c.find)}</p>
  <p><b>Откуда название</b><br>${c.origin}</p>
  <a href="#karta-neba">Найти на карте неба ↓</a>`;
}

function krugNeba(groups, id) {
  const keys = [id, 'UMi', ...groups.slice().sort((a,b) => a.main.mag - b.main.mag).map(g => g.c.id)];
  const labels = podpisi(groups, [...new Set(keys)], (t,size) => t.length * size * .68, 5.8, 7, 1.4);
  const byLayer = groups.slice().sort((a,b) => Number(a.c.id === id) - Number(b.c.id === id));
  return `<svg class="sz-sky" viewBox="-102 -102 204 204" role="img" aria-label="Карта неба. Север вверху, восток слева. Золотым отмечено созвездие ${poId(id).name}">
    <circle r="90" class="sz-horizon"/><circle r="60" class="sz-grid"/><circle r="30" class="sz-grid"/>
    <path d="M0 -90V90M-90 0H90" class="sz-grid"/>
    ${byLayer.map(g => `<g class="${g.c.id === id ? 'sz-active' : ''}"><title>${g.c.name}</title>
      ${g.lines.length ? `<path class="sz-edges" stroke-width="${g.c.id === id ? .75 : .34}" d="${g.lines.map(([a,b]) => liniya(a,b)).join('')}"/>` : ''}
      ${g.stars.map(p => krug(p, radius(p.mag) * (g.c.id === id ? 1.4 : 1))).join('')}</g>`).join('')}
    ${labels.map(q => slovo(q.name, q.x, q.y, 5.8, q.id === id ? 'sz-lit' : '')).join('')}
    ${[['С',0,-96],['В',-96,0],['Ю',0,96],['З',96,0]].map(([t,x,y]) => slovo(t,x,y,8)).join('')}</svg>`;
}

export function nebo(id, month, hour) {
  const { groups, lst, sun } = karta(month, hour);
  const { c, stars: visible, main } = groups.find(g => g.c.id === id);
  const light = sun > -0.83 ? 'Солнце над горизонтом. Дождитесь вечера.' : sun > -18 ? 'Сумерки. Слабые звёзды трудно различить.' : 'Солнце ниже горизонта более чем на 18°. Ночь.';
  const status = main.alt >= 0 ? `${zap(main.alt)}° над горизонтом, ${storona(main.az)}` : `на ${zap(-main.alt)}° ниже горизонта`;
  const message = visible.length ? `Над горизонтом ${visible.length} из ${c.stars.length} звёзд. Они выделены золотым.` : 'Вся фигура под горизонтом. Измените час или месяц.';
  return {
    svg: krugNeba(groups, id),
    info: `<p><strong>15 ${MES[month-1]}, ${num(hour)}:00 МСК</strong><br>${light}</p>
      <p><b>${c.name}</b><br>${message}</p><p>${c.main} – ${status}.</p>
      <p class="hint">Местное звёздное время ${chasy(lst)}. В центре зенит. От края к центру кольца отмечают высоту 30° и 60°.</p>`,
  };
}

export function razmetka() {
  const first = stars[0], sky = nebo(first.id, 1, 22);
  return `<div class="sostav">
    <div class="sostav-vybor">
      <label>Созвездие<select id="sz-name">${list(first.id)}</select></label>
      <label class="sz-check"><input id="sz-lines" type="checkbox" checked>Линии фигуры</label>
    </div>
    <div class="sz-row"><div id="sz-fig">${shema(first)}</div><div id="sz-info" aria-live="polite" class="sostav-otvet">${opis(first)}</div></div>
    <details class="bukva"><summary>Звёзды и координаты J2000</summary>
      <p>Нажмите на обозначение, чтобы обвести звезду на схеме. Обе координаты даны в градусах. Чем меньше звёздная величина, тем ярче звезда. У переменных звёзд блеск меняется.</p>
      <div id="sz-table">${tablica(first)}</div>
    </details>
    <p class="hint">Кружок крупнее у более яркой звезды. На схеме север вверху, восток слева. Главная звезда служит ориентиром. Для Скорпиона и Стрельца здесь дана фигура целиком, на карте – только восходящие звёзды.</p>
  </div>
  <h2 id="karta-neba">Карта звёздного неба по месяцам и часам</h2>
  <p>Карта рассчитана для точки к югу от Москвы (55° с. ш., 37,6° в. д.). Берём 15-е число каждого месяца 2027 года. Время московское. На карте только звёзды этих 32 фигур.</p>
  <div class="sostav">
    <div id="sz-months" role="group" aria-label="Месяц">${se.map((t,i) => `<button class="btn" type="button" id="sz-m${i+1}" data-month="${i+1}" aria-pressed="${i===0}" aria-label="15 ${MES[i]}">${t}</button>`).join('')}</div>
    <div class="sostav-vybor">
      <label>Выделить<select id="sz-target">${list(first.id)}</select></label>
      <label>Час по Москве<select id="sz-hour">${Array.from({length:24},(_,i) => `<option value="${i}"${i===22?' selected':''}>${num(i)}:00</option>`).join('')}</select></label>
    </div>
    <div class="sz-row"><div id="sz-map">${sky.svg}</div><div id="sz-status" class="sostav-otvet" aria-live="polite">${sky.info}</div></div>
    <p><b>Почему восток слева?</b> Представьте, что держите карту над головой лицевой стороной вниз. Совместите букву С с севером. Вы смотрите на небо снизу, поэтому при севере вверху восток оказывается слева.</p>
    <p class="hint">Край круга – ровный горизонт. Дома и деревья могут закрыть низкие звёзды. Чем дальше вы к востоку, тем раньше увидите такой же поворот неба – примерно на 4 минуты с каждым градусом долготы.</p>
  </div>
  <h2 id="trenazher">Тренажёр «Узнай созвездие»</h2>
  <div class="sostav">
    <label>Какие вопросы выбрать<select id="sz-mode"><option value="-1">Все темы</option>${TEMY.map((t,i) => `<option value="${i}">${t}</option>`).join('')}</select></label>
    <div id="tr-schet"></div><div id="tr-pole"></div><p id="tr-vopros"></p>
    <div id="tr-varianty"></div><div id="tr-otvet" role="status"></div><div id="tr-itog" hidden></div><div id="tr-knopki" class="sostav-knopki"></div>
  </div>`;
}

function zapusk(root) {
  const $ = id => root.querySelector('#' + id);
  const name = $('sz-name'), lines = $('sz-lines'), target = $('sz-target'), hour = $('sz-hour'), mode = $('sz-mode');
  let month = 1, focus = poId(name.value).focus, played = false;
  function nachali() {
    if (played) return;
    played = true;
    import('./stats.js').then(({ goal }) => goal('play', { igra: 'sozvezdiya' }));
  }
  function map() {
    const sky = nebo(name.value, month, Number(hour.value));
    $('sz-map').innerHTML = sky.svg;
    $('sz-status').innerHTML = sky.info;
  }
  function draw() {
    $('sz-fig').innerHTML = shema(poId(name.value), lines.checked, focus);
  }
  function choose(e) {
    const c = poId(e.target.value);
    name.value = target.value = c.id;
    focus = c.focus;
    $('sz-info').innerHTML = opis(c);
    $('sz-table').innerHTML = tablica(c);
    draw();
    map();
  }
  for (const el of [name, target]) el.addEventListener('change', choose);
  lines.addEventListener('change', draw);
  hour.addEventListener('change', map);
  root.addEventListener('change', nachali, { once: true });
  $('sz-table').addEventListener('click', e => {
    const b = e.target.closest('[data-sz-star]');
    if (!b) return;
    nachali();
    focus = Number(b.dataset.szStar);
    for (const q of $('sz-table').querySelectorAll('button')) q.setAttribute('aria-pressed', String(q === b));
    draw();
    $('sz-fig').scrollIntoView({ block: 'nearest' });
  });
  $('sz-months').addEventListener('click', e => {
    const b = e.target.closest('[data-month]');
    if (!b) return;
    nachali();
    month = Number(b.dataset.month);
    for (const q of $('sz-months').children) q.setAttribute('aria-pressed', String(q === b));
    map();
  });

  const bank = zadaniya();
  const start = trenazher({
    vzyat: () => tur(bank, Number(mode.value)),
    shag: ({q, k}) => {
      if (k) return null;
      const pole = [shema(q.c, true, -1, q.angle), 'Вспомни звезду, по которой можно узнать фигуру.',
        'Сравни 15-е число каждого месяца по московскому времени.', q.c.find][q.type];
      const tips = ['Посмотри на изгибы линий и размеры точек.', 'Найди это созвездие в списке над картой.',
        'На карте меняй только месяц. Следи за высотой звезды.', 'Поищи знакомые ориентиры в описании.'];
      return { pole, vopros: q.ask, v: q.v.map(t => ({ t, verno: t === q.answer, h: tips[q.type] })) };
    },
    karta: q => `<div class="sz-review">${shema(q.c)}<div><strong>${q.answer}</strong><br>${q.why}</div></div>`,
    imya: q => TEMY[q.type] + ' · ' + q.c.name,
    nachali,
  });
  mode.addEventListener('change', () => start());
  root.querySelector('.sz-load')?.remove();
  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('sozvezdiya');
  if (root) zapusk(root);
}

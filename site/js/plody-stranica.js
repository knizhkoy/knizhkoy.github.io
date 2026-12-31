// Страница «Виды плодов растений»: определитель по признакам, поиск растения и тренажёр.
import { esc, najtiRastenie, opredelit, risunokPloda, RASTENIYA, TIPY, UDIVITELNYE, voprosyTrenazhera } from './engine/plody.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);

/** Рендер карточки результата определителя. */
function pokazOpr(res) {
  const box = $('pl-opr-otvet');
  if (!box) return;
  if (!res.gotov) {
    box.innerHTML = '<p class="hint">Нажмите кнопки выше, чтобы получить название плода.</p>';
    return;
  }
  const t = res.info;
  box.innerHTML = `<div class="pl-res">
    <div class="pl-res-pic">${risunokPloda(t.id, { width: 140, height: 112 })}</div>
    <div class="pl-res-body">
      <p class="sk-itogo"><span>Это</span> <b id="pl-opr-itog">${esc(t.name)}</b></p>
      <p>${esc(t.opisanie)}</p>
      <p><b>Признаки:</b> ${esc(t.sok)}; семян: ${esc(t.semena)}; ${esc(t.vskr)}; ${esc(t.oko)}.</p>
      <p><b>Чем отличается:</b> ${esc(t.otlichie)}</p>
      <p><b>Примеры:</b> ${esc(t.primery)}.</p>
    </div>
  </div>`;
}

/** Инициализация пошагового определителя. */
function initOpredelitel() {
  const shagiEl = $('pl-opr-shagi');
  if (!shagiEl) return;

  // Стартовый пример виден сразу: вишня (сочный, одно семя -> костянка)
  let state = { sok: 'сочный', semena: 'одно', vskr: '', osob: '' };

  const btn = (pole, val, label, active) =>
    `<button type="button" class="btn pl-btn${active ? ' primary' : ''}" data-p="${pole}" data-v="${val}" aria-pressed="${active ? 'true' : 'false'}">${label}</button>`;

  function render() {
    const res = opredelit(state);
    const parts = [];

    parts.push(`<div class="pl-shag"><p class="pl-shag-q">1. Околоплодник (стенка плода):</p><div class="pl-btns">${btn('sok', 'сочный', 'Сочный (есть мякоть)', state.sok === 'сочный')}${btn('sok', 'сухой', 'Сухой (мякоти нет)', state.sok === 'сухой')}</div></div>`);

    if (state.sok === 'сочный') {
      parts.push(`<div class="pl-shag"><p class="pl-shag-q">2. Сколько семян внутри?</p><div class="pl-btns">${btn('semena', 'одно', 'Одно семя (в косточке)', state.semena === 'одно')}${btn('semena', 'много', 'Много семян', state.semena === 'много')}</div></div>`);
      if (state.semena === 'много') {
        parts.push(`<div class="pl-shag"><p class="pl-shag-q">3. Как устроены стенка и мякоть?</p><div class="pl-btns">${btn('osob', 'myakot', 'Тонкая кожица, семена в мякоти', state.osob === 'myakot')}${btn('osob', 'kamery', 'Сердцевина с плёнчатыми камерами', state.osob === 'kamery')}${btn('osob', 'dolki', 'Кожура с маслами и дольки', state.osob === 'dolki')}${btn('osob', 'korka', 'Твёрдая корка снаружи', state.osob === 'korka')}</div></div>`);
      }
    } else if (state.sok === 'сухой') {
      parts.push(`<div class="pl-shag"><p class="pl-shag-q">2. Вскрывается ли зрелый плод?</p><div class="pl-btns">${btn('vskr', 'вскрывается', 'Да, вскрывается', state.vskr === 'вскрывается')}${btn('vskr', 'не вскрывается', 'Нет, не вскрывается', state.vskr === 'не вскрывается')}</div></div>`);
      if (state.vskr === 'вскрывается') {
        parts.push(`<div class="pl-shag"><p class="pl-shag-q">3. Как открывается плод?</p><div class="pl-btns">${btn('osob', 'stvorki', 'Две створки без перегородки', state.osob === 'stvorki')}${btn('osob', 'peregorodka', 'Две створки и перегородка', state.osob === 'peregorodka')}${btn('osob', 'korob', 'Дырочками, крышечкой или створками', state.osob === 'korob')}</div></div>`);
      } else if (state.vskr === 'не вскрывается') {
        parts.push(`<div class="pl-shag"><p class="pl-shag-q">3. Какая оболочка у плода?</p><div class="pl-btns">${btn('osob', 'sros', 'Срослась с семенем', state.osob === 'sros')}${btn('osob', 'svobodno', 'Кожистая, семя свободно', state.osob === 'svobodno')}${btn('osob', 'tverdo', 'Жёсткая скорлупа (орех)', state.osob === 'tverdo')}${btn('osob', 'krylo', 'Есть плоское крыло', state.osob === 'krylo')}</div></div>`);
      }
    }

    shagiEl.innerHTML = parts.join('');
    pokazOpr(res);
  }

  shagiEl.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-p]');
    if (!b) return;
    schitaem('plody');
    const p = b.dataset.p;
    const v = b.dataset.v;
    if (p === 'sok') state = { sok: v, semena: v === 'сочный' ? '' : '', vskr: '', osob: '' };
    else if (p === 'semena') state = { ...state, semena: v, osob: '' };
    else if (p === 'vskr') state = { ...state, vskr: v, osob: '' };
    else state = { ...state, [p]: v };
    render();
  });

  render();
}

/** Инициализация поиска растения по словарю. */
function initPoisk() {
  const input = $('pl-poisk');
  const out = $('pl-poisk-otvet');
  const chips = $('pl-udiv-knopki');
  if (!input || !out) return;

  function pokazRastenie(item, tipInfo) {
    const badge = item.udiv ? '<span class="pl-badge">Удивительный случай</span> ' : '';
    return `<div class="pl-res">
      <div class="pl-res-pic">${risunokPloda(item.tip, { width: 140, height: 112, podpis: item.tipName })}</div>
      <div class="pl-res-body">
        <p class="sk-itogo"><span>${esc(item.name)} –</span> <b id="pl-poisk-itog">${esc(item.tipName)}</b></p>
        <p>${badge}${esc(item.pochemu)}</p>
        <p><b>Признаки:</b> ${esc(item.sok)}; семян: ${esc(item.semena)}; ${esc(item.vskr)}; распространяется: ${esc(item.raspr)}.</p>
        <p class="hint">Схема показывает строение группы «${esc(tipInfo.name.toLowerCase())}».</p>
      </div>
    </div>`;
  }

  function update() {
    const res = najtiRastenie(input.value);
    if (res.status === 'naydeno') {
      out.innerHTML = pokazRastenie(res.item, res.tipInfo);
    } else if (res.status === 'vybor') {
      out.innerHTML = `<p>${esc(res.message)}</p><div class="pl-btns">${res.items.map((x) => `<button type="button" class="btn pl-btn" data-slovo="${esc(x.name)}">${esc(x.name)}</button>`).join('')}</div>`;
    } else if (res.status === 'net') {
      out.innerHTML = `<p>${esc(res.message)}</p>`;
    } else {
      out.innerHTML = `<p class="hint">${esc(res.message)} В словаре ${RASTENIYA.length} растений.</p>`;
    }
  }

  input.addEventListener('input', () => { schitaem('plody'); update(); });
  out.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-slovo]');
    if (!b) return;
    schitaem('plody');
    input.value = b.dataset.slovo;
    update();
  });

  if (chips) {
    chips.innerHTML = UDIVITELNYE.slice(0, 10)
      .map((n) => `<button type="button" class="btn pl-chip" data-slovo="${esc(n)}">${esc(n)}</button>`)
      .join('');
    chips.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-slovo]');
      if (!b) return;
      schitaem('plody');
      input.value = b.dataset.slovo;
      update();
    });
  }

  update();
}

/** Инициализация галереи 12 типов плодов на странице (если контейнер есть). */
function initGalereya() {
  const g = $('pl-galereya');
  if (!g) return;
  g.innerHTML = TIPY.map(
    (t) => `<figure class="pl-card">
      ${risunokPloda(t.id, { width: 120, height: 96 })}
      <figcaption><b>${esc(t.name)}</b><span>${esc(t.sok)}; ${esc(t.semena === 'одно' ? '1 семя' : 'много семян')}</span></figcaption>
    </figure>`,
  ).join('');
}

/** Инициализация тренажёра (trenazher.js). Без процентов! */
function initTrenazher() {
  if (!$('tr-schet')) return;
  const tr = trenazher({
    vzyat: () => voprosyTrenazhera($('pl-tr-nabor').value, Number($('pl-tr-skolko').value)),
    shag: ({ q, k }) => (k ? null : {
      pole: `<p class="pl-tr-q">${esc(q.q)}</p>`,
      vopros: 'Выберите верный ответ:',
      v: q.v.map((txt, idx) => ({ t: esc(txt), verno: idx === q.verno, h: esc(q.h) })),
    }),
    karta: (q) => `<p><b>${esc(q.q)}</b></p><p>Ответ: <b>${esc(q.v[q.verno])}</b></p><p>${esc(q.h)}</p>`,
    imya: (q) => `${esc(q.q)} – <b>${esc(q.v[q.verno])}</b>`,
    nachali: () => schitaem('plody'),
  });
  for (const id of ['pl-tr-nabor', 'pl-tr-skolko']) {
    const el = $(id);
    if (el) el.addEventListener('change', () => { schitaem('plody'); tr(); });
  }
}

if (typeof document !== 'undefined' && $('plody')) {
  initOpredelitel();
  initPoisk();
  initGalereya();
  initTrenazher();
  gotovo('plody');
}

// Страница «Греческий алфавит»: помощник с поиском и копированием, тренажёр с 96 вопросами.
import { esc } from './engine/schet.js';
import { BUKVY, KONEC_SIGMA, PREDMETY, VSE_ZNAKI, naytiBukvu, poiskBukv, vzyatGrech } from './engine/grech.js';
import { trenazher } from './engine/trenazher.js';

let goal = () => {};
const $ = (id) => document.getElementById(id);

function kopirovat(tekst, btn, podpis) {
  const done = () => {
    btn.textContent = 'Скопировано';
    setTimeout(() => { btn.textContent = podpis; }, 1600);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(tekst).then(done).catch(() => {
      btn.textContent = `Выделите: ${tekst}`;
      setTimeout(() => { btn.textContent = podpis; }, 2200);
    });
  } else {
    btn.textContent = `Выделите: ${tekst}`;
    setTimeout(() => { btn.textContent = podpis; }, 2200);
  }
}

function kartaBukvy(b) {
  const zagl = b.big;
  const str = b.small;
  const znaki = b.final ? `${zagl} ${str} ${b.final}` : `${zagl} ${str}`;
  const alt = b.alt ? ` (${esc(b.alt)})` : '';
  const finalNote = b.final ? `<p><b>Конечная форма:</b> <span class="gr-znak-inline">${b.final}</span> – пишут в конце слова (например, λόγος).</p>` : '';
  return `<div class="gr-karta">
    <div class="gr-para" aria-label="Заглавная ${esc(b.name)} и строчная">
      <span class="gr-big">${esc(zagl)}</span>
      <span class="gr-small">${esc(str)}</span>${b.final ? `<span class="gr-small gr-fin" title="Конечная форма">${esc(b.final)}</span>` : ''}
    </div>
    <div class="gr-info">
      <p class="gr-imya"><b>${esc(b.name)}</b>${alt} · №&nbsp;${b.n} · число&nbsp;${b.num}</p>
      <p><b>Произношение:</b> [${esc(b.sound)}] · ${esc(b.type)}</p>
      <p><b>В школе и науке:</b> ${esc(b.science)}.</p>
      ${finalNote}
      <p><b>Как писать строчную:</b> ${esc(b.write)}.</p>
      <p><b>Связь с кириллицей:</b> ${esc(b.cyr)}. ${esc(b.look)}.</p>
      <p class="gr-kopi-ryad">
        <button type="button" class="btn primary" id="gr-copy-str" data-zn="${esc(str)}">Скопировать знак «${esc(str)}»</button>
        <button type="button" class="btn" id="gr-copy-big" data-zn="${esc(zagl)}">Скопировать «${esc(zagl)}»</button>
        <button type="button" class="btn" id="gr-copy-all" data-zn="${esc(znaki)}">Обе</button>
      </p>
    </div>
  </div>`;
}

function init(root) {
  let activeKey = 'alpha';
  let started = false;
  const nachali = () => {
    if (!started) {
      started = true;
      goal('play', { igra: 'grech' });
    }
  };

  const poisk = $('gr-poisk');
  const predmet = $('gr-predmet');
  const setka = $('gr-setka');
  const otvet = $('gr-otvet');
  const countEl = $('gr-count');

  function renderGrid() {
    const q = poisk ? poisk.value : '';
    const p = predmet ? predmet.value : 'все';
    const found = poiskBukv(q, p);
    const items = [...found];
    const showFinal = (!q.trim() && p === 'все') || 'конечная сигма ς'.includes(q.trim().toLowerCase());
    if (showFinal && !items.some((x) => x.key === KONEC_SIGMA.key)) {
      items.push(KONEC_SIGMA);
    }
    if (countEl) {
      countEl.textContent = found.length
        ? `Показано букв: ${found.length}${showFinal ? ' и конечная ς' : ''}`
        : 'По этому запросу ничего не найдено. Попробуйте написать «альфа», «угол», «плотность» или выберите другой предмет.';
    }
    if (!items.length) {
      setka.innerHTML = '';
      return;
    }
    if (!items.some((x) => x.key === activeKey)) activeKey = items[0].key;
    setka.innerHTML = items.map((b) => {
      const sel = b.key === activeKey ? ' gr-akt' : '';
      const finCls = b.key === 'sigma-final' ? ' gr-btn-fin' : '';
      const label = b.key === 'sigma-final' ? `${b.small}` : `${b.big}${b.small}`;
      return `<button type="button" class="gr-btn${sel}${finCls}" data-key="${esc(b.key)}" aria-pressed="${b.key === activeKey}" title="${esc(b.name)}">
        <span class="gr-btn-b">${esc(label)}</span>
        <span class="gr-btn-n">${esc(b.key === 'sigma-final' ? 'ς конец' : b.name)}</span>
      </button>`;
    }).join('');
    renderCard();
  }

  function renderCard() {
    const b = naytiBukvu(activeKey) || BUKVY[0];
    otvet.innerHTML = kartaBukvy(b);
    const copyStr = $('gr-copy-str');
    const copyBig = $('gr-copy-big');
    const copyAll = $('gr-copy-all');
    if (copyStr) copyStr.addEventListener('click', () => { nachali(); kopirovat(b.small, copyStr, `Скопировать знак «${b.small}»`); });
    if (copyBig) copyBig.addEventListener('click', () => { nachali(); kopirovat(b.big, copyBig, `Скопировать «${b.big}»`); });
    if (copyAll) copyAll.addEventListener('click', () => { nachali(); kopirovat(b.final ? `${b.big} ${b.small} ${b.final}` : `${b.big} ${b.small}`, copyAll, 'Обе'); });
  }

  setka.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-key]');
    if (!btn) return;
    activeKey = btn.dataset.key;
    nachali();
    setka.querySelectorAll('.gr-btn').forEach((el) => {
      const on = el.dataset.key === activeKey;
      el.classList.toggle('gr-akt', on);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    renderCard();
  });

  if (poisk) poisk.addEventListener('input', () => { nachali(); renderGrid(); });
  if (predmet) predmet.addEventListener('change', () => { nachali(); renderGrid(); });

  renderGrid();

  // Тренажёр с кнопками-вариантами (без процентов)
  const trNabor = $('tr-nabor');
  const trSkolko = $('tr-skolko');
  if (trNabor && trSkolko && $('tr-schet')) {
    const tr = trenazher({
      vzyat: () => vzyatGrech(trNabor.value, Number(trSkolko.value) || 10),
      shag: ({ q, k }) => (k ? null : {
        pole: `<p class="gr-tr-b">${esc(q.bukva)}</p>`,
        vopros: esc(q.vopros),
        v: q.v.map((opt) => ({ t: esc(opt.t), verno: opt.verno, h: opt.h })),
      }),
      karta: (q) => `<p class="gr-tr-otv"><b>Ответ: ${esc(q.verno)}</b></p><p>${esc(q.poyasnenie)}</p>`,
      imya: (q) => `${esc(q.bukva)} – ${esc(q.verno)} (${esc(q.tip)})`,
      nachali,
    });
    trNabor.addEventListener('change', () => tr());
    trSkolko.addEventListener('change', () => tr());
  }

  root.dataset.gotovo = '1';
}

export { PREDMETY, VSE_ZNAKI };

if (typeof document !== 'undefined') {
  const root = $('grech');
  if (root) {
    import('./stats.js').then((m) => { goal = m.goal; }).catch(() => {}).finally(() => init(root));
  }
}

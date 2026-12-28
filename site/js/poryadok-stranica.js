import { reshit, zadaniya, vidy, kontrol } from './engine/poryadok.js';
import { trenazher } from './engine/trenazher.js';

const primery = ['60 − 24 : 6 · 3', '100 − (35 + 5) : 8', '2 + 2 · 2'];
const button = (t, data) => `<button type="button" class="btn" ${data}>${t}</button>`;
const options = list => list.map((t,i) => `<option value="${i}">${t}</option>`).join('');
export const forma = `
<div class="sostav">
  <label>Введите или вставьте пример
    <input id="pd-vvod" value="${primery[0]}" inputmode="decimal" autocomplete="off" spellcheck="false" aria-describedby="pd-itog">
  </label>
  <div id="pd-keys">${[...'+−·:()[],'].map(t => button(t, `data-key="${t}"`)).join('')}${button('⌫','data-key="back" aria-label="Стереть знак"')}</div>
  <div class="sostav-otvet" id="pd-itog" aria-live="polite"></div>
  <div class="sostav-knopki" id="pd-samples">${primery.map((t,i) => button(t,`data-sample="${i}"`)).join('')}${button('Очистить','data-sample="3"')}</div>
  <p class="hint">Можно вставить знаки ×, ÷, * и /. Дробную часть отделяйте запятой.</p>
</div>
<h2 id="trenazher">Тренажёр по порядку действий</h2>
<div class="sostav" id="pd-tr">
  <div class="sostav-vybor">
    <label>Класс<select id="pd-class"><option>2</option><option selected>3</option><option>4</option><option>5</option></select></label>
    <label>Задание<select id="pd-vid">${options(vidy)}</select></label>
    <label>Номер набора<input id="pd-seed" type="number" min="1" max="999999" value="1"></label>
  </div>
  <p class="hint">Один и тот же номер даёт те же шесть заданий.</p>
  <div id="tr-schet"></div><div id="tr-pole"></div><p id="tr-vopros"></p>
  <div id="tr-varianty"></div><p id="tr-otvet" role="status"></p>
  <div id="tr-itog" hidden></div><div id="tr-knopki" class="sostav-knopki"></div>
</div>`;

// Здесь только проверенные числа, скобки и знаки из разбора.
function stroka(r, k = Infinity) {
  return '<div class="pd-line">' + r.tokeny.map(u => {
    if (!u.nomer) return u.t;
    const shown = u.nomer <= k;
    const op = shown ? u.t : button(u.t, `data-i="${u.i}" aria-label="Знак ${u.t}, позиция ${u.i+1}"`);
    return `<span class="pd-op"><sup>${shown ? u.nomer : ''}</sup>${op}</span>`;
  }).join('') + '</div>';
}
export function razbor(r, mode = 'exact') {
  const approx = mode === 'decimal' && r.decimal !== r.otvet;
  const value = mode === 'rest' ? r.ostatok : mode === 'fraction' ? r.drob : mode === 'decimal' ? r.decimal : r.otvet;
  const steps = r.shagi.map((h,i) => `<div>${i+1}) ${h.text}</div>`).join('');
  const modes = [['exact','Точно']];
  if (r.drob !== r.otvet) modes.push(['fraction','Обыкновенная дробь']);
  if (r.decimal !== r.otvet) modes.push(['decimal','До 6 знаков']);
  if (r.ostatok) modes.push(['rest','С остатком']);
  const buttons = r.q.d === 1n ? '' : '<div class="sostav-knopki">' + modes.map(([v,t]) =>
    button(t, `id="pd-${v}" data-mode="${v}" aria-pressed="${mode === v}"`)).join('') + '</div>';
  return stroka(r) + `<p><strong>Ответ${approx ? ' ≈' : ':'} ${value}</strong></p>` + steps + buttons;
}
export function shag({q,k}) {
  const { vid, s, answer:r, choices, goal } = q;
  if (vid < 2) {
    if (k >= (vid ? r.shagi.length : 1)) return null;
    return { pole: stroka(r,k), vopros: vid ? `Нажми на знак действия № ${k+1}.` : 'Нажми на знак первого действия.',
      nazh: i => ({ verno: i === r.shagi[k].op.i, h: 'Проверь скобки. Среди действий одной ступени выбирай левое.' }) };
  }
  if (k) return null;
  return { pole: s + (vid === 3 ? ' = ' + goal : ''), vopros: vid === 3 ? 'Где поставить ещё одну пару скобок, чтобы равенство стало верным?' : 'Чему равно выражение?',
    v: choices.map(t => ({ t, verno: vid === 3 ? kontrol(t).value === Number(goal) : t === goal,
      h: vid === 3 ? `С этими скобками получится ${kontrol(t).value}.` : `Начни так: ${r.shagi[0].text}.` })) };
}
export function start(root) {
  root.innerHTML = forma;
  const $ = id => root.querySelector('#pd-' + id);
  const input = $('vvod'), out = $('itog'), seed = $('seed');
  let started = false, r, errorPos;
  function nachali() {
    if (started) return;
    started = true;
    import('./stats.js').then(({goal}) => goal('play', { igra:'poryadok' }));
  }
  function update() {
    try {
      r = reshit(input.value);
      out.innerHTML = razbor(r);
      input.removeAttribute('aria-invalid');
    } catch (e) {
      if (e.pos == null) throw e;
      errorPos = e.pos;
      input.setAttribute('aria-invalid','true');
      out.textContent = e.message + ' ';
      if (input.value) out.insertAdjacentHTML('beforeend',button('К ошибке','data-error'));
    }
  }
  input.addEventListener('input', () => { nachali(); update(); });
  root.addEventListener('click', e => {
    const el = e.target.closest('button');
    if (!el) return;
    nachali();
    const { sample, key, mode } = el.dataset;
    if (mode) {
      out.innerHTML = razbor(r, mode);
      out.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
      return;
    }
    if (el.hasAttribute('data-error')) {
      input.focus();
      input.setSelectionRange(errorPos,errorPos+1);
      return;
    }
    if (sample != null) input.value = primery[sample] || '';
    else if (key) {
      let a = input.selectionStart, b = input.selectionEnd;
      if (key === 'back' && a === b) a = Math.max(0,a-1);
      input.setRangeText(key === 'back' ? '' : key,a,b,'end');
    } else return;
    input.focus();
    update();
  });
  update();
  let next = false;
  const novyy = trenazher({
    nachali,
    vzyat() {
      if (next) seed.value = Number(seed.value) % 999999 + 1;
      next = true;
      return zadaniya(+$('class').value, +$('vid').value, +seed.value);
    },
    shag, imya:q => q.s + (q.vid === 3 ? ' = ' + q.goal : ''),
    karta(q) {
      const v = q.vid === 3 ? reshit(q.choices.find(t => kontrol(t).value === Number(q.goal))) : q.answer;
      return razbor(v);
    }
  });
  for (const el of [seed,$('class'),$('vid')]) el.addEventListener('change', () => {
    nachali();
    if (!seed.value || !seed.validity.valid) seed.value = '1';
    next = false;
    novyy();
  });
  root.dataset.gotovo = '1';
}
if (typeof document !== 'undefined') {
  const root = document.getElementById('poryadok');
  if (root) start(root);
}

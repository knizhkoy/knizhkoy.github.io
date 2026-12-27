// Страница «Генератор случайных чисел»: числа, выбор из списка, команды, кубики и монета. Всё считается на устройстве, списки никуда не уходят.
import { esc } from './engine/schet.js';
import { PREDELY, celoe, chisla, imena, izBrauzera, komandy, peremeshat } from './engine/sluchay.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id); const igra = 'sluchay'; const celoeIz = (id) => { const s = $(id).value.trim().replace(/[−–—]/g, '-').replace(/[\s\u00a0]/g, ''); return /^-?\d{1,12}$/.test(s) ? Number(s) : NaN; };
const minus = (n) => String(n).replace('-', '−'); const bylo = [];
function dostupno(id) {
  if (typeof globalThis.crypto?.getRandomValues === 'function') return true;
  $(id).innerHTML = '<p>Генератор случайных чисел недоступен. Откройте страницу в другом браузере.</p>';
  return false;
}
function chislo(nazhali) {
  if (!dostupno('sl-otvet')) return;
  const r = chisla(celoeIz('sl-ot'), celoeIz('sl-do'), celoeIz('sl-skolko'), $('sl-raznye').checked); const o = $('sl-otvet'); if (r.oshibka) { o.innerHTML = `<p>${minus(r.oshibka)}</p>`; return; }
  const a = $('sl-poryadok').checked ? [...r.chisla].sort((x, y) => x - y) : r.chisla;
  o.innerHTML = `<p class="sl-chisla${a.length === 1 ? ' sl-odno' : a.length > 60 ? ' sl-mnogo' : ''}" id="sl-itog">${a.map((x) => `<span>${minus(x)}</span>`).join(' ')}</p>`;
  if (nazhali && a.length === 1) { bylo.unshift(minus(a[0])); bylo.length = Math.min(bylo.length, 20); $('sl-bylo').textContent = bylo.length > 1 ? `Раньше выпадало: ${bylo.slice(1).join(', ')}` : ''; }
}
$('sl-knopka').addEventListener('click', () => { schitaem(igra); chislo(true); });
$('sl-sbros').addEventListener('click', () => { bylo.length = 0; $('sl-bylo').textContent = ''; });

const spisok = () => imena($('sp-imena').value); const skolko = () => $('sp-skolko').value;
function podpis() { const a = spisok(); const n = a.length;
  const povtor = new Set(a).size < n ? ' Имена повторяются. Если это разные люди, добавьте номера после имён.' : '';
  $('sp-vsego').textContent = n ? `В списке: ${n}.${povtor}` : 'Впишите имена, каждое с новой строки'; const v = $('sp-chto').value; $('sp-pole').hidden = v === 'poryadok'; $('sp-n').textContent = v === 'komandy' ? 'Сколько команд' : 'Сколько выбрать'; }
const nomera = (a, od) => `<${od ? 'ul' : 'ol'} class="sl-imena">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</${od ? 'ul' : 'ol'}>`;
$('sp-knopka').addEventListener('click', () => {
  schitaem(igra);
  if (!dostupno('sp-otvet')) return;
  const a = spisok(); const o = $('sp-otvet'); const v = $('sp-chto').value; const n = v === 'poryadok' ? a.length : /^\d+$/.test(skolko().trim()) ? Number(skolko()) : NaN; if (!a.length) { o.innerHTML = '<p>Впишите имена участников.</p>'; return; }
  if (a.length > PREDELY.skolko) { o.innerHTML = `<p>Сократите список до ${PREDELY.skolko} записей. Розыгрыш не проведён.</p>`; return; }
  if (!Number.isSafeInteger(n) || n < 1 || n > a.length) {
    o.innerHTML = `<p>Укажите целое число от 1 до ${a.length}.</p>`;
    return;
  }
  if (v === 'komandy') { const k = komandy(a, n); o.innerHTML = `<div class="sl-komandy">${k.map((q, i) => `<div><h4>Команда ${i + 1}</h4>${nomera(q, true)}</div>`).join('')}</div>`; return; }
  const r = peremeshat(a).slice(0, n); o.innerHTML = n === 1 ? `<p class="sk-itogo"><b id="sp-itog">${esc(r[0])}</b></p>` : nomera(r, false);
  if (v === 'vybrat' && $('sp-ubrat').checked) { const ost = [...a]; for (const x of r) ost.splice(ost.indexOf(x), 1); $('sp-imena').value = ost.join('\n'); podpis(); }
});
$('sp-imena').addEventListener('input', podpis); $('sp-chto').addEventListener('change', podpis);

const TOCHKI = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const kubik = (n) => `<svg viewBox="0 0 60 60" role="img" aria-label="Выпало ${n}"><rect x="2" y="2" width="56" height="56" rx="10" fill="#fff" stroke="#121212" stroke-width="3"/>${TOCHKI[n].map((i) => `<circle cx="${16 + (i % 3) * 14}" cy="${16 + Math.floor(i / 3) * 14}" r="5" fill="#121212"/>`).join('')}</svg>`;
const mnogogrannik = (n) => `<svg viewBox="0 0 60 60" role="img" aria-label="Выпало ${n}"><path d="M30 2 56 17V43L30 58 4 43V17Z" fill="#ffe27a" stroke="#121212" stroke-width="3" stroke-linejoin="round"/><text x="30" y="38" text-anchor="middle" font-size="${n > 99 ? 18 : 23}" font-weight="700">${n}</text></svg>`;
const monety = { o: 0, r: 0 };
$('kb-knopka').addEventListener('click', () => { schitaem(igra); if (!dostupno('kb-otvet')) return; const [g, k] = [Number($('kb-grani').value), Number($('kb-skolko').value)]; const a = Array.from({ length: k }, () => celoe(1, g)); $('kb-otvet').innerHTML = `<div class="sl-kubiki">${a.map(g === 6 ? kubik : mnogogrannik).join('')}</div>${k > 1 ? `<p style="margin-top:8px">${a.join(' + ')} = <b id="kb-itog">${a.reduce((x, y) => x + y, 0)}</b></p>` : `<p style="margin-top:8px">Выпало <b id="kb-itog">${a[0]}</b></p>`}`; });
$('mn-knopka').addEventListener('click', () => { schitaem(igra); if (!dostupno('mn-otvet')) return; const o = izBrauzera(2); monety[o ? 'o' : 'r']++; $('mn-otvet').innerHTML = `<p class="sk-itogo"><b id="mn-itog">${o ? 'Орёл' : 'Решка'}</b></p><p class="sl-istoriya">Орёл выпал ${monety.o}, решка ${monety.r}, всего бросков ${monety.o + monety.r}</p>`; });
$('dn-knopka').addEventListener('click', () => { schitaem(igra); if (!dostupno('mn-otvet')) return; $('mn-otvet').innerHTML = `<p class="sk-itogo"><b id="mn-itog">${izBrauzera(2) ? 'Да' : 'Нет'}</b></p>`; });
chislo(false); podpis(); gotovo('sluchay');

// Страница «Таблица истинности»: построение таблицы, СДНФ и СКНФ, сравнение выражений, тренажёр «заполни столбец».
import { esc } from './engine/schet.js';
import { formy, sravnitVyrazheniya, tablica, ZNAKI } from './engine/istinnost.js';
import { gotovo, schitaem, vybor } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id); const vvod = $('ti-vvod');
const setka = (r, konec) => `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Таблица истинности"><table class="sheets sk-istina"><thead><tr>${r.peremennye.map((p) => `<th>${esc(p)}</th>`).join('')}${(konec ? r.stolbcy.slice(-1) : r.stolbcy).map((p, i, m) => `<th class="${i === m.length - 1 ? 'sk-f' : ''}">${esc(p)}</th>`).join('')}</tr></thead><tbody>${r.stroki.map((q, n) => `<tr>${q.m.map((x) => `<td>${x}</td>`).join('')}${konec ? konec(q, n) : q.v.map((x, i) => `<td class="${i === q.v.length - 1 ? `sk-f sk-${x}` : ''}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function schitat() {
  const r = tablica(vvod.value); const o = $('ti-otvet'); if (r.oshibka) { o.innerHTML = `<p>${esc(r.oshibka)}</p>`; return; }
  const n = r.stroki.length; const { sdnf, sknf } = formy(r); const vyvod = r.edinic === n ? 'Выражение истинно всегда, такое называют тождественно истинным (тавтологией).' : r.edinic ? `Выражение истинно в ${r.edinic} ${r.edinic % 10 === 1 && r.edinic % 100 !== 11 ? 'строке' : 'строках'} из ${n}.` : 'Выражение ложно всегда, такое называют тождественно ложным (противоречием).';
  o.innerHTML = `<p>Читаем так: <b id="ti-zapis">${esc(r.zapis)}</b></p>${setka(r)}<p id="ti-vyvod">${vyvod}</p>${sdnf || sknf ? `<details><summary>СДНФ и СКНФ</summary>${sdnf ? `<p><b>СДНФ</b> по строкам с единицей: ${esc(sdnf)}</p>` : '<p>СДНФ нет: в столбце одни нули.</p>'}${sknf ? `<p><b>СКНФ</b> по строкам с нулём: ${esc(sknf)}</p>` : '<p>СКНФ нет: в столбце одни единицы.</p>'}</details>` : ''}`;
}
function sravnit() {
  const o = $('tr-otvet'); const r = sravnitVyrazheniya($('tr-1').value, $('tr-2').value); if (r.oshibka) { o.innerHTML = `<p>${esc(r.oshibka)}</p>`; return; }
  o.innerHTML = r.ravny ? '<p class="sk-itogo"><b id="tr-itog">равносильны</b></p><p>Столбцы совпадают во всех строках, одно выражение можно заменить другим.</p>' : `<p class="sk-itogo"><b id="tr-itog">не равносильны</b></p><p>${r.gde ? `Например, при ${esc(r.gde)} первое` : 'Первое выражение'} равно ${r.v[0]}, а второе ${r.v[1]}.</p>`;
}
vvod.addEventListener('input', () => { schitaem('istinnost'); schitat(); });
$('ti-knopki').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; schitaem('istinnost');
  if (b.dataset.chto === 'steret') vvod.value = ''; else { const z = b.textContent; const t = ZNAKI[z] && z !== '¬' ? ` ${z} ` : z; const [s, k] = [vvod.selectionStart ?? vvod.value.length, vvod.selectionEnd ?? vvod.value.length]; if (vvod.value.length - (k - s) + t.length > 200) {
      $('ti-otvet').innerHTML = '<p>Освободите место для знака. Предел – 200 знаков.</p>';
      return;
    }
    vvod.value = vvod.value.slice(0, s) + t + vvod.value.slice(k); vvod.setSelectionRange(s + t.length, s + t.length); }
  schitat();
});
$('ti-primery').addEventListener('click', (e) => { const t = e.target.closest('[data-t]')?.dataset.t; if (t) { vvod.value = t; schitaem('istinnost'); schitat(); } });
for (const id of ['tr-1', 'tr-2']) $(id).addEventListener('input', () => { schitaem('istinnost'); sravnit(); });

/* Тренажёр: нажимать на клетки последнего столбца, пока не сойдётся. */
const ZAD = ['A ∧ B', 'A ∨ B', 'A → B', 'A ≡ B', 'A ⊕ B', '¬A ∨ B', '¬(A ∧ B)', 'A ∧ ¬B', '¬A → B', 'A ∨ B ∧ C', '(A ∨ B) ∧ C', 'A → B ∧ C', '¬A ∧ (B ∨ C)', '(A → B) ∧ (B → C)', 'A ∧ B ≡ C', '¬(A ∨ B) ∨ C']; let z; let otv;
function novaya(sled) { const t = sled ?? vybor(ZAD.filter((q) => q !== z?.zapis)); z = tablica(t); otv = z.stroki.map(() => null); $('tz-itog').textContent = ''; $('tz-itog').className = 'sk-itog'; risovat(); }
function risovat(pokazat) {
  $('tz-pole').innerHTML = `<p>Заполните столбец <b>${esc(z.zapis)}</b>: нажимайте на клетки, 0 – ложь, 1 – истина.</p>${setka(z, (q, n) => { const v = otv[n]; const cl = pokazat && v !== null ? (v === q.v[q.v.length - 1] ? 'da' : 'net') : ''; return `<td class="sk-f"><button type="button" class="sk-kletka ${cl}" data-n="${n}" aria-label="Строка ${n + 1}: ${v ?? 'пусто'}">${v ?? '?'}</button></td>`; })}`;
}
$('tz-pole').addEventListener('click', (e) => { const n = e.target.closest('[data-n]')?.dataset.n; if (n == null) return; schitaem('istinnost'); otv[n] = otv[n] === null ? 0 : 1 - otv[n]; $('tz-itog').textContent = ''; $('tz-itog').className = 'sk-itog'; risovat(); $('tz-pole').querySelector(`[data-n="${n}"]`).focus(); });
$('tz-proverit').addEventListener('click', () => { schitaem('istinnost'); const pusto = otv.filter((x) => x === null).length; const oshibok = z.stroki.filter((q, i) => otv[i] !== null && otv[i] !== q.v[q.v.length - 1]).length; const da = !pusto && !oshibok; const i = $('tz-itog'); i.textContent = da ? 'Всё верно!' : oshibok ? `Ошибок: ${oshibok}. Они выделены.` : `Пока верно, осталось заполнить: ${pusto}.`; i.className = `sk-itog ${oshibok ? 'net' : 'da'}`; risovat(true); });
$('tz-dalshe').addEventListener('click', () => { schitaem('istinnost'); novaya(); });
schitat(); sravnit(); novaya('A → B'); gotovo('istinnost');

// Страница «Системы счисления»: перевод с решением по шагам, действия столбиком, тренажёр.
import { esc, tochno } from './engine/schet.js';
import { CIFRY, deystvie, gruppy, lesenka, NAZV, perevesti, razobratChislo, strokoy, umnozhenie, vid, vSistemu, zapisat } from './engine/sistemy.js';
import { gotovo, schitaem, sluch, vybor, zadachka } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const sub = (t, o) => `${t}<sub>${o}</sub>`; const dvoyka = { 2: 1, 4: 2, 8: 3, 16: 4, 32: 5 };
/** Из любой системы в десятичную: сумма цифр, умноженных на степени основания. */
function vDesyat(q, osn, itog) {
  const c = [...q.cel, ...q.dr]; const st = c.map((x, i) => [x, q.cel.length - 1 - i]); const nam = st.filter(([x]) => x); if (!nam.length) return '<p>Ноль в любой системе остаётся нулём.</p>';
  const cif = (x) => (x > 9 ? `${x} <span class="hint">(${CIFRY[x]})</span>` : x);
  return `<p>Подписываем разряды справа налево от нуля${q.dr.length ? ', после запятой – минус первый, минус второй' : ''}. Каждую цифру умножаем на ${osn} в этой степени, нули пропускаем:</p><p class="sk-stroka">${sub(vid({ ...q, period: null }), osn)} = ${nam.map(([x, s]) => `${cif(x)} · ${osn}<sup>${s < 0 ? `−${-s}` : s}</sup>`).join(' + ')} = <b>${itog}</b><sub>10</sub></p>`;
}
/** Из десятичной: лесенка деления и умножение дробной части. */
function izDesyat(x, osn) {
  const cel = x[0] / x[1]; const l = lesenka(cel, osn); const ost = [x[0] % x[1], x[1]]; const { shagi, period } = umnozhenie(ost, osn);
  let t = `<p>Делим целую часть на ${osn}, пока частное не станет нулём, и записываем остатки${osn > 10 ? '. Остаток больше девяти заменяем буквой' : ''}:</p><table class="sheets sk-lestnica"><thead><tr><th>Делим</th><th>Частное</th><th>Остаток</th></tr></thead><tbody>${l.map(([a, b, c]) => `<tr><td>${a} : ${osn}</td><td>${b}</td><td><b>${CIFRY[c]}</b>${c > 9 ? ` <span class="hint">это ${c}</span>` : ''}</td></tr>`).join('')}</tbody></table><p>Читаем остатки снизу вверх: <b>${sub(vSistemu(cel, osn), osn)}</b>.</p>`;
  if (shagi.length) t += `<p>Дробную часть умножаем на ${osn} и каждый раз забираем целую часть:</p><table class="sheets sk-lestnica"><thead><tr><th>Умножаем</th><th>Получили</th><th>Цифра</th></tr></thead><tbody>${shagi.map(([a, b, c]) => `<tr><td>${tochno(a)} · ${osn}</td><td>${tochno(b)}</td><td><b>${CIFRY[c]}</b></td></tr>`).join('')}</tbody></table><p>Цифры читаем сверху вниз.${period != null ? ' Дробная часть повторилась, значит, дальше цифры пойдут по кругу. Повторяющуюся часть берут в скобки.' : ''}</p>`;
  return t;
}
function gruppami(q, iz, v) {
  const k = dvoyka[iz === 2 ? v : iz]; const slovo = k === 3 ? 'тройки' : k === 4 ? 'четвёрки' : k === 2 ? 'пары' : 'пятёрки';
  if (iz === 2) { const g = gruppy(q.cel, q.dr, k); return `<p>Быстрый способ: ${v} – это 2<sup>${k}</sup>, поэтому делим двоичные цифры на ${slovo} справа налево${q.dr.length ? ', а после запятой – слева направо' : ''}. Недостающие места заполняем нулями:</p><p class="sk-gruppy">${g.cel.map(([a, b]) => `<span>${a}<b>${b}</b></span>`).join('')}${g.dr.length ? `<i>,</i>${g.dr.map(([a, b]) => `<span>${a}<b>${b}</b></span>`).join('')}` : ''}</p>`; }
  const f = (c) => c.map((x) => `<span>${CIFRY[x]}<b>${x.toString(2).padStart(k, '0')}</b></span>`).join('');
  return `<p>Быстрый способ: ${iz} – это 2<sup>${k}</sup>, поэтому каждую цифру заменяем на ${k === 5 ? 'пять двоичных цифр' : `${['', '', 'две', 'три', 'четыре'][k]} двоичные цифры`}:</p><p class="sk-gruppy">${f(q.cel)}${q.dr.length ? `<i>,</i>${f(q.dr)}` : ''}</p><p>Нули в самом начале можно убрать.</p>`;
}
function perevod(podskazka = '') {
  const [iz, v] = [+$('ss-iz').value, +$('ss-v').value]; const o = $('sch-otvet'); const r = perevesti($('ss-chislo').value, iz, v);
  if (r.oshibka) { o.innerHTML = `<p>${esc(r.oshibka)}</p>`; return; }
  const zn = r.minus ? '−' : ''; const dec = zapisat(r.x, 10); const d10 = dec.dalshe && dec.period == null ? tochno(r.x) : vid(dec); const q = { cel: r.cel, dr: r.dr };
  let t = ''; if (iz === v) t = '<p>Основания одинаковые, переводить нечего.</p>';
  else { if ((iz === 2 && dvoyka[v]) || (v === 2 && dvoyka[iz])) t += gruppami(q, iz, v); const oba = iz !== 10 && v !== 10; if (iz !== 10) t += `${oba ? `<p><b>${t ? 'Или через десятичную.' : ''} Шаг 1.</b> Переводим в десятичную.</p>` : ''}${vDesyat(q, iz, d10)}`; if (v !== 10) t += `${oba ? `<p><b>Шаг 2.</b> ${d10} переводим в систему с основанием ${v}.</p>` : ''}${izDesyat(r.x, v)}`; }
  o.innerHTML = `${podskazka ? `<p class="hint">${podskazka}</p>` : ''}<p class="sk-itogo"><span>${zn}${sub(vid({ ...q, period: null }), iz)} ${r.itog.dalshe && r.itog.period == null ? '≈' : '='}</span> <b id="ss-itog">${vid(r.itog, r.minus)}</b><sub>${v}</sub></p>${r.itog.dalshe && r.itog.period == null ? '<p class="hint">Показаны первые 12 знаков после запятой.</p>' : ''}<details open><summary>Решение</summary>${r.minus ? '<p>Минус просто переносим в ответ.</p>' : ''}${t}</details>
    <table class="sheets"><caption>Это же число в других системах</caption><tbody>${[2, 8, 10, 16].map((s) => `<tr><th scope="row">${NAZV[s]}</th><td>${vid(zapisat(r.x, s), r.minus)}</td></tr>`).join('')}</tbody></table>`;
}
function schet() {
  const osn = +$('sd-osn').value; const z = $('sd-znak').value; const r = deystvie($('sd-a').value, $('sd-b').value, osn, z); const o = $('sd-otvet');
  if (r.oshibka) { o.innerHTML = `<p>${esc(r.oshibka)}</p>`; return; }
  const [a, b] = r.stroki; const w = Math.max(a.length, b.length, r.itog.length) + 2; const st = (t, zn = ' ') => `${zn}${t.padStart(w - 1)}`;
  o.innerHTML = `<pre class="sk-stolbik">${r.perenosy.trim() ? `<i>${r.perenosy.padStart(w)}</i>\n` : ''}${st(a)}\n<u>${st(b, z)}</u>\n<b id="sd-itog">${r.itog.padStart(w)}</b></pre><p>Проверка в десятичной: ${r.a} ${z} ${r.b < 0n ? `(${r.b})` : r.b} = ${String(r.r).replace('-', '−')}.${r.perenosy.trim() ? ' Мелкие цифры сверху – то, что перенесли в следующий разряд.' : ''}</p>`;
}
for (const id of ['ss-chislo', 'ss-iz', 'ss-v']) $(id).addEventListener('input', () => { schitaem('sistemy'); perevod(); });
for (const id of ['sd-a', 'sd-b', 'sd-osn', 'sd-znak']) $(id).addEventListener('input', () => { schitaem('sistemy'); schet(); });
$('ss-pomenyat').addEventListener('click', () => {
  const pole = $('ss-chislo'); const iz = $('ss-iz'); const v = $('ss-v');
  const r = perevesti(pole.value, +iz.value, +v.value);
  if (r.oshibka) { perevod(); return; }
  const t = vid(r.itog, r.minus);
  if (r.itog.dalshe || r.itog.period != null || razobratChislo(t, +v.value).oshibka) {
    perevod('Для обмена выберите число с конечной записью до 48 знаков в новой системе.');
    return;
  }
  pole.value = t;
  [iz.value, v.value] = [v.value, iz.value];
  schitaem('sistemy'); perevod();
});

const URO = { 1: [[2, 10], [10, 2]], 2: [[8, 10], [16, 10], [10, 8], [10, 16]], 3: [[2, 8], [2, 16], [8, 2], [16, 2]] };
const novaya = zadachka($('ss-zadacha'), 'sistemy', () => {
  const [iz, v] = vybor(URO[$('ss-uroven').value]); const n = $('ss-uroven').value === '1' ? sluch(5, 63) : sluch(20, 255); const t = vSistemu(n, iz); const r = perevesti(t, iz, v); const itog = vid(r.itog); const q = { cel: r.cel, dr: [] };
  return { vopros: `<p>Переведите <b>${sub(t, iz)}</b> в систему с основанием <b>${v}</b>.</p>`, verno: (s) => { const p = razobratChislo(s, v); return !p.oshibka && !p.minus && !p.dr.length && strokoy(p.cel) === itog; }, otvet: sub(itog, v), razbor: $('ss-uroven').value === '3' ? gruppami(q, iz, v) : iz === 10 ? izDesyat(r.x, v) : vDesyat(q, iz, itog) };
});
$('ss-uroven').addEventListener('change', novaya);
perevod(); schet(); gotovo('sistemy');

// Тренажёр с вопросами по шагам: ряд заданий, подсказка после ошибки, итог и повтор. Что спросить, решает страница.
// shag(d) → { pole, vopros, v: [{ t, verno, h }] } или { pole, vopros, nazh: (номер слова) => { verno, h, da } }, а когда вопросы кончились, null.
const $ = (n) => document.getElementById(`tr-${n}`);

export function trenazher({ vzyat, shag, karta, imya, nachali = () => {}, list, povtor }) {
  const [schet, pole, vopros, varianty, otvet, itog, knopki] = ['schet', 'pole', 'vopros', 'varianty', 'otvet', 'itog', 'knopki'].map($);
  let hod = null; let d = null; let s = null;
  const skazat = (t, vid = '') => { otvet.textContent = t; otvet.className = vid; };
  const spryatat = (da) => { pole.hidden = vopros.hidden = da; varianty.hidden = da || !s?.v; };
  function novyy(ryad = vzyat()) { hod = { ryad, n: -1, verno: 0, oshibki: [] }; dalshe(); }
  function dalshe() {
    hod.n++; itog.hidden = true;
    if (hod.n >= hod.ryad.length) { konec(); return; }
    d = { q: hod.ryad[hod.n], k: 0, mimo: false };
    schet.textContent = hod.ryad.length > 1 ? `Задание ${hod.n + 1} из ${hod.ryad.length}` : 'Одно задание';
    skazat(''); risuj();
  }
  function risuj() {
    s = shag(d);
    if (!s) { gotovo(!d.mimo, d.mimo ? 'Готово, хоть и не с первого раза.' : 'Верно, без единой ошибки!'); return; }
    spryatat(false);
    pole.innerHTML = s.pole; vopros.innerHTML = s.vopros;
    varianty.innerHTML = (s.v ?? []).map((x, i) => `<button type="button" class="btn" data-v="${i}">${x.t}</button>`).join(' ');
    knopki.innerHTML = '<button type="button" class="btn" data-k="pokazat">Показать разбор</button>';
  }
  function otvetil(x) {
    if (!x || !d) return;
    nachali();
    if (!x.verno) { d.mimo = true; skazat(`Не совсем. ${x.h}`, 'net'); return; }
    d.k++; x.da?.(); skazat('Верно.', 'da'); risuj();
  }
  function gotovo(verno, slova) {
    if (verno) hod.verno++; else hod.oshibki.push(d.q);
    spryatat(true); skazat(slova, 'da');
    itog.hidden = false; itog.innerHTML = karta(d.q); d = null;
    knopki.innerHTML = `<button type="button" class="btn primary" data-k="dalshe">${hod.n + 1 < hod.ryad.length ? 'Дальше' : 'Итог'}</button>`;
    knopki.firstChild.focus({ preventScroll: true });
  }
  function konec() {
    const m = hod.oshibki; spryatat(true); skazat('');
    schet.textContent = `Готово: без ошибок ${hod.verno} из ${hod.ryad.length}`;
    itog.hidden = !m.length;
    itog.innerHTML = m.length ? `<p>Повторите:</p><ul>${m.map((q) => `<li>${imya(q)}</li>`).join('')}</ul>` : '';
    knopki.innerHTML = `<button type="button" class="btn primary" data-k="novye">Новые задания</button>${m.length ? ` <button type="button" class="btn" data-k="eshche">Ещё раз эти</button>${list ? ' <button type="button" class="btn" data-k="list">Лист с ними</button>' : ''}` : ''}`;
  }
  varianty.addEventListener('click', (e) => { const n = e.target.closest('[data-v]')?.dataset.v; if (n && s?.v) otvetil(s.v[n]); });
  pole.addEventListener('click', (e) => { const n = e.target.closest('[data-i]')?.dataset.i; if (n && s?.nazh) otvetil(s.nazh(Number(n))); });
  knopki.addEventListener('click', (e) => {
    const k = e.target.closest('[data-k]')?.dataset.k;
    if (!k) return;
    nachali();
    if (k === 'dalshe') dalshe();
    if (k === 'novye') novyy();
    if (k === 'eshche') novyy(povtor ? povtor(hod.oshibki) : [...hod.oshibki]);
    if (k === 'pokazat') gotovo(false, 'Вот разбор целиком.');
    if (k === 'list') list(hod.oshibki);
  });
  novyy();
  return novyy;
}

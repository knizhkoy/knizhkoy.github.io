// Страница «Сколько грамм в ложке и стакане»: пересчёт мер, отмерить без весов, пересчёт рецепта.
import { esc } from './engine/schet.js';
import { PO_ID } from './engine/lozhka-slova.js';
import { otmerit, pereschet, pereschetRecepta, poiskProduktov } from './engine/lozhka.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);

function zapolnitSpisok(selectEl, spisok, vybrano) {
  if (!selectEl) return;
  if (!spisok.length) {
    selectEl.innerHTML = '<option value="">Ничего не найдено</option>';
    return;
  }
  const tek = spisok.some((p) => p.id === vybrano) ? vybrano : spisok[0].id;
  selectEl.innerHTML = spisok
    .map((p) => `<option value="${esc(p.id)}"${p.id === tek ? ' selected' : ''}>${esc(p.n)}</option>`)
    .join('');
}

function obnovitSpisok1() {
  const spisok = poiskProduktov($('lz-poisk').value, $('lz-gruppa').value);
  zapolnitSpisok($('lz-prod'), spisok, $('lz-prod').value || 'sahar');
}

function obnovitSpisok2() {
  const spisok = poiskProduktov($('lz-ot-poisk').value, $('lz-ot-gruppa').value);
  zapolnitSpisok($('lz-ot-prod'), spisok, $('lz-ot-prod').value || 'muka');
}

function pokazatPereschet() {
  const out = $('lz-otvet');
  const id = $('lz-prod').value;
  const p = PO_ID[id];
  const gorkaEl = $('lz-gorka');
  const gorkaWrap = $('lz-gorka-wrap');
  const mera = $('lz-mera').value;
  const nelzya = !p || p.zhidkoe || mera === 's200' || mera === 's250' || mera === 'g' || mera === 'ml';
  if (gorkaEl) gorkaEl.disabled = nelzya;
  if (gorkaWrap) gorkaWrap.style.opacity = nelzya ? '0.55' : '1';

  const r = pereschet(id, $('lz-kol').value, mera, gorkaEl.checked);
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  const kartochki = r.vse
    .map((m) => `<div class="lz-karta"><b>≈ ${esc(m.t)}</b><span>${esc(m.kor)}${m.gorka ? ' с горкой' : ''}</span></div>`)
    .join('');
  out.innerHTML =
    `<p class="sk-itogo"><span>${esc(r.produkt.n)} (${esc(r.gorkaTekst)}):</span> <b id="lz-gramm">≈ ${esc(r.grammT)} г</b></p>` +
    `<p class="lz-nota">В других мерах (округлённо):</p>` +
    `<div class="lz-mery">${kartochki}</div>` +
    (r.podskazka ? `<p class="lz-nota">${esc(r.podskazka)}</p>` : '');
}

function pokazatOtmerit() {
  const out = $('lz-ot-otvet');
  const id = $('lz-ot-prod').value;
  const p = PO_ID[id];
  const gorkaEl = $('lz-ot-gorka');
  if (gorkaEl) gorkaEl.disabled = Boolean(p && p.zhidkoe);

  const r = otmerit(id, $('lz-ot-gramm').value, gorkaEl.checked, $('lz-ot-stakan').value);
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  out.innerHTML =
    `<p class="sk-itogo"><span>${esc(r.produkt.n)}, ${esc(r.grammT)} г:</span> <b id="lz-ot-rez">${esc(r.fraza)}</b></p>` +
    `<p class="lz-nota">Так выйдет ≈ ${esc(r.poluchenoT)} г. Для точной выпечки лучше взять кухонные весы.</p>`;
}

const ED_RECEPT = ['г', 'мл', 'ст. л.', 'ч. л.', 'стакан', 'шт.'];
const START_RECEPT = [
  ['Мука пшеничная', '200', 'г'],
  ['Сахар-песок', '120', 'г'],
  ['Молоко', '250', 'мл'],
  ['Яйцо', '2', 'шт.'],
  ['Соль мелкая', '0,5', 'ч. л.'],
  ['Масло подсолнечное', '2', 'ст. л.'],
  ['', '', 'г'],
  ['', '', 'г'],
  ['', '', 'г'],
  ['', '', 'г'],
  ['', '', 'г'],
  ['', '', 'г'],
];

function narisovatRecept() {
  const box = $('lz-rec-stroki');
  if (!box) return;
  box.innerHTML = START_RECEPT.map(([n, k, ed], i) => {
    const opt = ED_RECEPT.map((e) => `<option value="${esc(e)}"${e === ed ? ' selected' : ''}>${esc(e)}</option>`).join('');
    return (
      `<div class="lz-rec-row">` +
      `<input type="text" id="lz-rn-${i}" placeholder="Продукт ${i + 1}" value="${esc(n)}" maxlength="40" aria-label="Продукт ${i + 1}">` +
      `<input type="text" id="lz-rk-${i}" placeholder="Кол-во" value="${esc(k)}" maxlength="12" aria-label="Количество ${i + 1}">` +
      `<select id="lz-re-${i}" aria-label="Единица ${i + 1}">${opt}</select>` +
      `</div>`
    );
  }).join('');
}

function pokazatRecept() {
  const out = $('lz-rec-otvet');
  const stroki = [];
  for (let i = 0; i < 12; i++) {
    stroki.push({
      n: $(`lz-rn-${i}`).value,
      kol: $(`lz-rk-${i}`).value,
      ed: $(`lz-re-${i}`).value,
    });
  }
  const r = pereschetRecepta($('lz-rec-bylo').value, $('lz-rec-stalo').value, stroki);
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  if (!r.stroki.length) {
    out.innerHTML = '<p>Впишите хотя бы одну строку рецепта.</p>';
    return;
  }
  const rows = r.stroki
    .map((s) => `<tr><td>${esc(s.n)}</td><td>${esc(s.staloT)} ${esc(s.ed)}</td></tr>`)
    .join('');
  out.innerHTML =
    `<p class="lz-nota">Коэффициент пересчёта: <b>× ${esc(r.koefT)}</b></p>` +
    `<table class="lz-rec-res"><thead><tr><th>Продукт</th><th>Надо взять</th></tr></thead><tbody>${rows}</tbody></table>`;
}

// Подключение событий
for (const id of ['lz-poisk', 'lz-gruppa']) {
  $(id).addEventListener('input', () => { schitaem('lozhka'); obnovitSpisok1(); pokazatPereschet(); });
  $(id).addEventListener('change', () => { schitaem('lozhka'); obnovitSpisok1(); pokazatPereschet(); });
}
for (const id of ['lz-prod', 'lz-kol', 'lz-mera', 'lz-gorka']) {
  $(id).addEventListener('input', () => { schitaem('lozhka'); pokazatPereschet(); });
  $(id).addEventListener('change', () => { schitaem('lozhka'); pokazatPereschet(); });
}

for (const id of ['lz-ot-poisk', 'lz-ot-gruppa']) {
  $(id).addEventListener('input', () => { schitaem('lozhka'); obnovitSpisok2(); pokazatOtmerit(); });
  $(id).addEventListener('change', () => { schitaem('lozhka'); obnovitSpisok2(); pokazatOtmerit(); });
}
for (const id of ['lz-ot-prod', 'lz-ot-gramm', 'lz-ot-stakan', 'lz-ot-gorka']) {
  $(id).addEventListener('input', () => { schitaem('lozhka'); pokazatOtmerit(); });
  $(id).addEventListener('change', () => { schitaem('lozhka'); pokazatOtmerit(); });
}

narisovatRecept();
for (const id of ['lz-rec-bylo', 'lz-rec-stalo']) {
  $(id).addEventListener('input', () => { schitaem('lozhka'); pokazatRecept(); });
}
$('lz-rec-stroki').addEventListener('input', () => { schitaem('lozhka'); pokazatRecept(); });
$('lz-rec-stroki').addEventListener('change', () => { schitaem('lozhka'); pokazatRecept(); });

// Начальный расчёт при открытии
obnovitSpisok1();
obnovitSpisok2();
pokazatPereschet();
pokazatOtmerit();
pokazatRecept();
gotovo('lozhka');

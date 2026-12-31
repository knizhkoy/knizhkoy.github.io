// Страница «Генератор текста»: рыба-текст, случайные слова, завязка истории и предложения для разбора.
// Всё собирается прямо в браузере из своих заготовок, без сети и без внешнего ИИ.
import {
  chisloProbel,
  esc,
  forma,
  razborPredlozheniya,
  ryba,
  sluchaynyeSlova,
  vseZavyazki,
  zavyazka,
} from './engine/gtext.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const igra = 'gtext';

const podskazkaRazm = (p) => [
  `${chisloProbel(p.abzacy)} ${forma(p.abzacy, 'абзац', 'абзаца', 'абзацев')}`,
  `${chisloProbel(p.predlozheniya)} ${forma(p.predlozheniya, 'предложение', 'предложения', 'предложений')}`,
  `${chisloProbel(p.slova)} ${forma(p.slova, 'слово', 'слова', 'слов')}`,
  `${chisloProbel(p.znaki)} ${forma(p.znaki, 'знак', 'знака', 'знаков')} с пробелами`,
  `${chisloProbel(p.znakiBez)} без пробелов`,
].join(' · ');

/* ---------- Помощник 1: Рыба-текст ---------- */
let posledniyTekst = '';

function obnovitRybu() {
  const res = ryba({
    vid: $('gt-vid').value,
    rezhim: $('gt-rezhim').value,
    skolko: $('gt-skolko').value,
    vidPodachi: $('gt-podacha').value,
    nomer: $('gt-nomer').value,
  });
  const out = $('gt-ryba-out');
  const meta = $('gt-ryba-meta');
  if (res.oshibka) {
    posledniyTekst = '';
    out.innerHTML = `<p>${esc(res.oshibka)}</p>`;
    meta.textContent = '';
    return;
  }
  posledniyTekst = res.tekst;
  const pod = $('gt-podacha').value;
  if (pod === 'html') {
    out.innerHTML = `<pre class="gt-kod">${esc(res.tekst)}</pre>`;
  } else if (pod === 'spisok') {
    const punkty = res.chistyyTekst.split(/\n\n+/).filter(Boolean);
    out.innerHTML = `<ul class="gt-spisok">${punkty.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  } else if (pod === 'zagolovok') {
    const abzacy = res.chistyyTekst.split(/\n\n+/).filter(Boolean);
    out.innerHTML = `<p class="gt-zag"><b>${esc(res.zagolovok)}</b></p>${abzacy.map((a) => `<p class="gt-abzac">${esc(a)}</p>`).join('')}`;
  } else {
    const abzacy = res.chistyyTekst.split(/\n\n+/).filter(Boolean);
    out.innerHTML = abzacy.map((a) => `<p class="gt-abzac">${esc(a)}</p>`).join('');
  }
  meta.textContent = `${podskazkaRazm(res.podschet)} · номер партии ${res.nomer}`;
}

for (const id of ['gt-vid', 'gt-rezhim', 'gt-skolko', 'gt-podacha', 'gt-nomer']) {
  $(id).addEventListener(id === 'gt-skolko' || id === 'gt-nomer' ? 'input' : 'change', () => {
    schitaem(igra);
    obnovitRybu();
  });
}

$('gt-novaya').addEventListener('click', () => {
  schitaem(igra);
  const tek = Math.trunc(Number($('gt-nomer').value)) || 1;
  $('gt-nomer').value = String((tek % 99999) + 1);
  obnovitRybu();
});

$('gt-kopiya').addEventListener('click', () => {
  schitaem(igra);
  if (!posledniyTekst) return;
  const status = $('gt-status');
  const ok = () => { status.textContent = 'Текст скопирован.'; };
  const neOk = () => { status.textContent = 'Не вышло скопировать автоматически. Выделите текст вручную.'; };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(posledniyTekst).then(ok, neOk);
  } else {
    neOk();
  }
});

$('gt-skachat').addEventListener('click', () => {
  schitaem(igra);
  if (!posledniyTekst) return;
  const blob = new Blob([posledniyTekst], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ryba-tekst-${$('gt-nomer').value || '1'}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

/* ---------- Помощник 2: Случайные слова ---------- */
function obnovitSlova() {
  const res = sluchaynyeSlova({
    chast: $('gt-sl-chast').value,
    skolko: $('gt-sl-skolko').value,
    minLen: $('gt-sl-min').value,
    maxLen: $('gt-sl-max').value,
    bukva: $('gt-sl-bukva').value,
    nomer: $('gt-sl-nomer').value,
  });
  const out = $('gt-slova-out');
  if (res.oshibka) {
    out.innerHTML = `<p>${esc(res.oshibka)}</p>`;
    return;
  }
  const dop = res.neHvatilo
    ? `Найдено ${res.slova.length} ${forma(res.slova.length, 'слово', 'слова', 'слов')} (больше под условия не подошло).`
    : `Показано ${res.slova.length} ${forma(res.slova.length, 'слово', 'слова', 'слов')} из ${chisloProbel(res.vsegoPodhodit)}.`;
  out.innerHTML = `<p class="gt-slova-ryad">${res.slova.map((w) => `<span class="gt-slovo">${esc(w)}</span>`).join(' ')}</p><p class="hint">${esc(dop)}</p>`;
}

for (const id of ['gt-sl-chast', 'gt-sl-skolko', 'gt-sl-min', 'gt-sl-max', 'gt-sl-bukva', 'gt-sl-nomer']) {
  $(id).addEventListener($(id).tagName === 'SELECT' ? 'change' : 'input', () => {
    schitaem(igra);
    obnovitSlova();
  });
}

$('gt-sl-novye').addEventListener('click', () => {
  schitaem(igra);
  const tek = Math.trunc(Number($('gt-sl-nomer').value)) || 1;
  $('gt-sl-nomer').value = String((tek % 99999) + 1);
  obnovitSlova();
});

/* ---------- Помощник 3: Завязка истории ---------- */
const zavBaza = vseZavyazki();
for (const k of ['geroy', 'mesto', 'predmet', 'pomeha']) {
  const sel = $(`gt-zv-${k}`);
  sel.innerHTML = `<option value="">случайно</option>${zavBaza[k].map((t, i) => `<option value="${i}">${esc(t)}</option>`).join('')}`;
  sel.addEventListener('change', () => {
    schitaem(igra);
    obnovitZavyazku();
  });
}

function obnovitZavyazku() {
  const res = zavyazka({
    geroy: $('gt-zv-geroy').value,
    mesto: $('gt-zv-mesto').value,
    predmet: $('gt-zv-predmet').value,
    pomeha: $('gt-zv-pomeha').value,
    nomer: $('gt-zv-nomer').value,
  });
  $('gt-zv-out').innerHTML =
    `<p class="gt-zav-tekst">${esc(res.tekst)}</p>` +
    `<ul class="gt-zav-detali">` +
    `<li><b>Герой:</b> ${esc(res.geroy)}</li>` +
    `<li><b>Место:</b> ${esc(res.mesto)}</li>` +
    `<li><b>Предмет:</b> ${esc(res.predmet)}</li>` +
    `<li><b>Помеха:</b> ${esc(res.pomeha)}</li>` +
    `</ul>`;
}

$('gt-zv-nomer').addEventListener('input', () => {
  schitaem(igra);
  obnovitZavyazku();
});

$('gt-zv-novaya').addEventListener('click', () => {
  schitaem(igra);
  for (const k of ['geroy', 'mesto', 'predmet', 'pomeha']) $(`gt-zv-${k}`).value = '';
  const tek = Math.trunc(Number($('gt-zv-nomer').value)) || 1;
  $('gt-zv-nomer').value = String((tek % 99999) + 1);
  obnovitZavyazku();
});

/* ---------- Помощник 4: Предложения для разбора ---------- */
function obnovitRazbor() {
  const res = razborPredlozheniya({
    tip: $('gt-rz-tip').value,
    nomer: $('gt-rz-nomer').value,
  });
  const s = res.chasti.map((c) => {
    const kl = c.rol === 'podl' ? ' class="gt-sl-podl"' : c.rol === 'skaz' ? ' class="gt-sl-skaz"' : '';
    return `<span${kl}>${esc(c.t)}</span>${esc(c.punc || '')}`;
  }).join(' ');
  const stroki = res.chasti
    .map((c) => `<tr><td>${esc(c.t)}</td><td>${esc(c.ch)}${c.vopros ? ` (${esc(c.vopros)})` : ''}</td></tr>`)
    .join('');

  $('gt-rz-out').innerHTML =
    `<p class="mr-fraza">${esc(res.predlozhenie)}</p>` +
    `<p class="hint">Тип: ${esc(res.tipNazv)}. Сначала попробуйте найти главные и второстепенные члены сами, потом откройте разбор.</p>` +
    `<p class="sostav-knopki"><button type="button" class="btn" id="gt-rz-pokaz">Показать разбор</button></p>` +
    `<div id="gt-rz-otvet" class="gt-rz-otvet" hidden>` +
    `<p class="gt-rz-podsvet">${s}</p>` +
    `<p><b>Грамматическая основа:</b> ${esc(res.osnova.join(', '))}</p>` +
    `<p><b>Схема:</b> ${esc(res.shema)}</p>` +
    `<div class="sk-shirokaya"><table class="sheets gt-tabl"><thead><tr><th>Слово</th><th>Роль</th></tr></thead><tbody>${stroki}</tbody></table></div>` +
    `</div>`;

  $('gt-rz-pokaz').addEventListener('click', () => {
    schitaem(igra);
    const bl = $('gt-rz-otvet');
    const skryt = bl.hidden;
    bl.hidden = !skryt;
    $('gt-rz-pokaz').textContent = skryt ? 'Скрыть разбор' : 'Показать разбор';
  });
}

$('gt-rz-tip').addEventListener('change', () => {
  schitaem(igra);
  obnovitRazbor();
});

$('gt-rz-nomer').addEventListener('input', () => {
  schitaem(igra);
  obnovitRazbor();
});

$('gt-rz-novoe').addEventListener('click', () => {
  schitaem(igra);
  const tek = Math.trunc(Number($('gt-rz-nomer').value)) || 1;
  $('gt-rz-nomer').value = String((tek % 99999) + 1);
  obnovitRazbor();
});

obnovitRybu();
obnovitSlova();
obnovitZavyazku();
obnovitRazbor();
gotovo(igra);

// Страница «Калькулятор баллов ЕГЭ»: перевод, сбор первичного, сумма и расчёт нужного балла.
import {
  esc,
  KLUCHI_SO_ZADANIYAMI,
  perevesti,
  perevestiBazu,
  PREDMETY,
  razborCeloe,
  skolkoNuzhno,
  slovoBall,
  sobratPervichnyy,
  summaDlyaPostupleniya,
} from './engine/balege.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);

/* ---------- Помощник 1: перевод первичных в тестовые ---------- */
function pokazatPerevod() {
  const kluch = $('be-predmet').value;
  const o = $('be-otvet-1');
  if (kluch === 'baza') {
    const perv = razborCeloe($('be-perv').value);
    const r = perevestiBazu(perv);
    $('be-max-podsk').textContent = 'От 0 до 21 первичного балла.';
    if (r.oshibka) {
      o.innerHTML = `<p>${esc(r.oshibka)}</p>`;
      return;
    }
    o.innerHTML =
      `<p class="sk-itogo"><span>Отметка =</span> <b id="be-itog-1">${r.ocenka}</b> <span>(${esc(r.itog)})</span></p>` +
      `<p>В базовой математике нет 100-балльной шкалы: ${r.pervichnyy}\u00a0${slovoBall(r.pervichnyy)} дают отметку «${r.ocenka}» (диапазон ${r.ot}–${r.do}). Для поступления в вуз эти баллы не используют.</p>`;
    return;
  }
  const pr = PREDMETY[kluch];
  $('be-max-podsk').textContent = `От 0 до ${pr.maxPerv} ${slovoBall(pr.maxPerv)}.`;
  const r = perevesti(kluch, razborCeloe($('be-perv').value));
  if (r.oshibka) {
    o.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  const strokiMin = [];
  if (r.minAtt !== null) {
    strokiMin.push(`Аттестат: от ${r.minAtt} (${r.minAttPerv}\u00a0перв.) – ${r.proshelAtt ? 'пройдено' : `не хватает ${r.minAttPerv - r.pervichnyy}\u00a0перв.`}`);
  }
  strokiMin.push(`Порог Рособрнадзора для вузов: от ${r.minVuz} (${r.minVuzPerv}\u00a0перв.) – ${r.proshelVuz ? 'пройдено' : `не хватает ${r.minVuzPerv - r.pervichnyy}\u00a0перв.`}`);
  strokiMin.push(`Вузы Минобрнауки (2027/28): от ${r.minMinobr} (${r.minMinobrPerv}\u00a0перв.) – ${r.proshelMinobr ? 'пройдено' : `не хватает ${r.minMinobrPerv - r.pervichnyy}\u00a0перв.`}`);

  const stupeniHtml = r.stupeni.map((s) =>
    `<tr><td><b>${s.cel}</b></td><td>${s.dostignuto ? 'уже есть' : `ещё ${s.ostalos}\u00a0перв. (нужно ${s.nuzhnoPerv})`}</td></tr>`
  ).join('');

  o.innerHTML =
    `<p class="sk-itogo"><span>Тестовый балл =</span> <b id="be-itog-1">${r.testovyy}</b> <span>из 100</span></p>` +
    (r.primechanie ? `<p class="balege-zam">${esc(r.primechanie)}</p>` : '') +
    `<ul class="balege-spisok">${strokiMin.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` +
    `<table class="sheets balege-tab"><thead><tr><th>Ступень</th><th>Сколько добрать</th></tr></thead><tbody>${stupeniHtml}</tbody></table>`;
}

$('be-predmet').addEventListener('change', () => {
  schitaem('balege');
  const k = $('be-predmet').value;
  if (k === 'baza') {
    if (Number(razborCeloe($('be-perv').value)) > 21) $('be-perv').value = '15';
  } else if (PREDMETY[k] && Number(razborCeloe($('be-perv').value)) > PREDMETY[k].maxPerv) {
    $('be-perv').value = String(Math.round(PREDMETY[k].maxPerv * 0.75));
  }
  pokazatPerevod();
});
$('be-perv').addEventListener('input', () => { schitaem('balege'); pokazatPerevod(); });

/* ---------- Помощник 2: «Собери первичный» ---------- */
function postroitZadaniya() {
  const kluch = $('be-sb-predmet').value;
  if (!KLUCHI_SO_ZADANIYAMI.includes(kluch)) return;
  const pr = PREDMETY[kluch];
  const box = $('be-sb-spisok');
  const nachalno = kluch === 'russkiy' ? 18 : kluch === 'matematika' ? 12 : 16;
  box.innerHTML = pr.zadaniya.map(([nazv, maxB], i) => {
    const ch = i < nachalno ? ' checked' : '';
    const v = i < nachalno ? maxB : 0;
    if (maxB === 1) {
      return `<label class="balege-zad"><input type="checkbox" data-i="${i}" data-max="1"${ch}><span>№\u00a0${esc(nazv)} <small>(1\u00a0б.)</small></span></label>`;
    }
    return `<label class="balege-zad balege-zad-mnogo"><span>№\u00a0${esc(nazv)} <small>(0–${maxB})</small></span><input type="number" min="0" max="${maxB}" step="1" data-i="${i}" data-max="${maxB}" value="${v}"></label>`;
  }).join('');
}

function pokazatSbor() {
  const kluch = $('be-sb-predmet').value;
  const box = $('be-sb-spisok');
  const pr = PREDMETY[kluch];
  const vals = new Array(pr.zadaniya.length).fill(0);
  box.querySelectorAll('input[data-i]').forEach((el) => {
    const i = Number(el.dataset.i);
    if (el.type === 'checkbox') vals[i] = el.checked ? Number(el.dataset.max) : 0;
    else vals[i] = Math.max(0, Math.min(Number(el.dataset.max), Math.trunc(Number(el.value) || 0)));
  });
  const r = sobratPervichnyy(kluch, vals);
  if (r.oshibka) {
    $('be-otvet-2').innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  $('be-otvet-2').innerHTML =
    `<p class="sk-itogo"><span>Первичный =</span> <b id="be-itog-2p">${r.pervichnyy}</b> <span>из ${r.iz}</span></p>` +
    `<p class="sk-itogo"><span>Тестовый =</span> <b id="be-itog-2t">${r.testovyy}</b> <span>из 100</span></p>` +
    `<p>${r.proshelVuz ? 'Порог Рособрнадзора для вузов пройден.' : `До порога Рособрнадзора (${r.minVuz}) не хватает ${r.minVuzPerv - r.pervichnyy}\u00a0перв.`}</p>`;
}

$('be-sb-predmet').addEventListener('change', () => { schitaem('balege'); postroitZadaniya(); pokazatSbor(); });
$('be-sb-spisok').addEventListener('input', () => { schitaem('balege'); pokazatSbor(); });
$('be-sb-spisok').addEventListener('change', () => { schitaem('balege'); pokazatSbor(); });
$('be-sb-sbros').addEventListener('click', () => {
  schitaem('balege');
  $('be-sb-spisok').querySelectorAll('input[data-i]').forEach((el) => {
    if (el.type === 'checkbox') el.checked = false;
    else el.value = '0';
  });
  pokazatSbor();
});

/* ---------- Помощник 3: «Сумма для поступления» ---------- */
function pokazatSummu() {
  const bally = ['be-s1', 'be-s2', 'be-s3', 'be-s4'].map((id) => razborCeloe($(id).value));
  const idVal = razborCeloe($('be-sid').value);
  const prohod = razborCeloe($('be-sproh').value);
  const r = summaDlyaPostupleniya(bally, idVal, prohod);
  const o = $('be-otvet-3');
  if (r.oshibka) {
    o.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  let sravn = '';
  if (r.prohodnoy !== null) {
    if (r.status === 'zapass') sravn = `<p>Выше вписанного проходного (${r.prohodnoy}) на ${r.raznica}\u00a0${slovoBall(r.raznica)}.</p>`;
    else if (r.status === 'rovno') sravn = `<p>Ровно совпадает с вписанным проходным (${r.prohodnoy}).</p>`;
    else sravn = `<p>Ниже вписанного проходного (${r.prohodnoy}) на ${Math.abs(r.raznica)}\u00a0${slovoBall(Math.abs(r.raznica))}.</p>`;
  }
  o.innerHTML =
    `<p class="sk-itogo"><span>Сумма =</span> <b id="be-itog-3">${r.summa}</b> <span>из ${r.maxSumma}</span></p>` +
    `<p>Предметы (${r.predmetov}): ${r.summaEge} + достижения: ${r.id}.</p>` +
    sravn;
}

['be-s1', 'be-s2', 'be-s3', 'be-s4', 'be-sid', 'be-sproh'].forEach((id) => {
  $(id).addEventListener('input', () => { schitaem('balege'); pokazatSummu(); });
});

/* ---------- Помощник 4: «Сколько нужно на третьем предмете» ---------- */
function pokazatNuzhno() {
  const zhel = razborCeloe($('be-nzhel').value);
  const b1 = razborCeloe($('be-nb1').value);
  const b2 = razborCeloe($('be-nb2').value);
  const idVal = razborCeloe($('be-nid').value);
  const r = skolkoNuzhno(zhel, b1, b2, idVal);
  const o = $('be-otvet-4');
  if (r.oshibka) {
    o.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  const itogChislo = r.status === 'uzhe' ? '0' : String(r.nuzhno);
  o.innerHTML =
    `<p class="sk-itogo"><span>Нужно на третьем =</span> <b id="be-itog-4">${itogChislo}</b></p>` +
    `<p>${esc(r.tekst)}</p>`;
}

['be-nzhel', 'be-nb1', 'be-nb2', 'be-nid'].forEach((id) => {
  $(id).addEventListener('input', () => { schitaem('balege'); pokazatNuzhno(); });
});

pokazatPerevod();
postroitZadaniya();
pokazatSbor();
pokazatSummu();
pokazatNuzhno();
gotovo('balege');

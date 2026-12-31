// Страница «Округление чисел: правила и калькулятор».
import { esc } from './engine/schet.js';
import { okruglit, RAZRYADY, RAZRYAD_PO_P, risunokPryamoy, tablicaRazryadov } from './engine/okrug.js';
import { TREN_VOPROSY } from './engine/okrug-slova.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);

function podsvetitCifry(chasti) {
  return `<span class="ok-cifry">${chasti.map((c) => {
    if (c.rol === 'sep') return '<span class="ok-sep">,</span>';
    if (c.rol === 'cel') return `<mark class="ok-cel" title="Цифра разряда">${c.ch}</mark>`;
    if (c.rol === 'resha') return `<mark class="ok-resha" title="Цифра справа (решает)">${c.ch}</mark>`;
    if (c.rol === 'otbr') return `<span class="ok-otbr">${c.ch}</span>`;
    return `<span>${c.ch}</span>`;
  }).join('')}</span>`;
}

function napravlenieSlovom(napr) {
  if (napr === 'izbytok') return 'с избытком (больше исходного)';
  if (napr === 'nedostatok') return 'с недостатком (меньше исходного)';
  return 'число уже точное';
}

function pokazTablicy(raw, tekP) {
  const rows = tablicaRazryadov(raw);
  if (rows.oshibka) return '';
  return `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Таблица округления до всех разрядов">`
    + `<table class="sheets ok-tab"><thead><tr><th>Разряд</th><th>Знак</th><th>Ответ</th></tr></thead><tbody>`
    + rows.map((r) => `<tr${r.p === tekP ? ' class="ok-aktiv"' : ''}>`
      + `<td>${esc(r.razryad.korotko)} <span class="ok-step">${esc(r.razryad.stepen)}</span></td>`
      + `<td>${r.znak}</td>`
      + `<td>${esc(r.otvet)}</td>`
      + `</tr>`).join('')
    + `</tbody></table></div>`;
}

function obnovit() {
  const raw = $('ok-chislo').value;
  const p = Number($('ok-razryad').value);
  const otv = $('ok-otvet');
  const r = okruglit(raw, p);
  if (r.oshibka) {
    otv.innerHTML = `<p class="hint">${esc(r.oshibka)}</p>`;
    return;
  }
  const znakZapis = r.sign < 0 ? '−' : '';
  const razb = `${znakZapis}${podsvetitCifry(r.chasti)}`;
  const leg = `<p class="ok-legenda"><mark class="ok-cel">разряд</mark> <mark class="ok-resha">цифра справа</mark> <span class="ok-otbr">отброс / нули</span></p>`;
  const tab = pokazTablicy(raw, p);
  otv.innerHTML = `<p class="sk-itogo"><span>${esc(r.ishh)} ${r.znak}</span> <b id="ok-itog">${esc(r.otvet)}</b></p>`
    + `<p class="hint">Округление ${esc(r.razryad.nazv)} · ${esc(napravlenieSlovom(r.napravlenie))}${esc(r.dopNol)}.</p>`
    + `<p class="ok-razbor">${razb}</p>`
    + leg
    + `<p>${esc(r.pravilo)}</p>`
    + `<div class="ok-pryamaya">${risunokPryamoy(r)}</div>`
    + `<details open><summary>Это же число до всех разрядов</summary>${tab}</details>`;
}

function peremesh(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function variantyOkrugli(q) {
  const r = okruglit(q.n, q.p);
  const opts = [{ t: esc(r.otvet), verno: true, h: '' }];
  const used = new Set([r.otvet]);
  const sosed = r.sign < 0
    ? (r.upMag ? r.rightVal : r.leftVal)
    : (r.upMag ? r.leftVal : r.rightVal);
  const podskazki = [
    [sosed, q.h || r.pravilo],
    [r.ishh, 'Число нужно округлить, а не оставить как есть.'],
    [r.midVal, 'Нужно выбрать одно из двух соседних круглых чисел, а не середину.'],
  ];
  for (const [val, h] of podskazki) {
    if (opts.length >= 3) break;
    if (!val || used.has(val)) continue;
    used.add(val);
    opts.push({ t: esc(val), verno: false, h });
  }
  return peremesh(opts);
}

function variantyResha(q) {
  const d = Number(q.otv);
  const r = okruglit(q.n, q.p);
  const opts = [{ t: esc(q.otv), verno: true, h: '' }];
  const used = new Set([q.otv]);
  const cand = [
    [String(r.targetDigit), `Это цифра самого разряда «${r.razryad.korotko}», а решает цифра справа от неё.`],
    [String((d + 1) % 10), `Посмотри внимательнее: справа от разряда «${r.razryad.korotko}» стоит другая цифра.`],
    [String((d + 9) % 10), `Справа от разряда «${r.razryad.korotko}» стоит не ${String((d + 9) % 10)}.`],
  ];
  for (const [val, h] of cand) {
    if (opts.length >= 3) break;
    if (used.has(val)) continue;
    used.add(val);
    opts.push({ t: esc(val), verno: false, h });
  }
  return peremesh(opts);
}

function sdelatShag(q) {
  if (q.tip === 'okrugli') {
    const info = RAZRYAD_PO_P[q.p];
    return {
      pole: `<p class="sk-formula">${esc(q.n)}</p>`,
      vopros: `Округли ${esc(info.nazv)}:`,
      v: variantyOkrugli(q),
    };
  }
  if (q.tip === 'resha') {
    const info = RAZRYAD_PO_P[q.p];
    return {
      pole: `<p class="sk-formula">${esc(q.n)}</p>`,
      vopros: `Какая цифра решает, если округляем ${esc(info.nazv)}?`,
      v: variantyResha(q),
    };
  }
  if (q.tip === 'verno') {
    const info = RAZRYAD_PO_P[q.p];
    return {
      pole: `<p class="sk-formula">${esc(q.n)} ≈ ${esc(q.dan)}</p>`,
      vopros: `Верно ли округлено ${esc(info.nazv)}?`,
      v: [
        { t: 'Верно', verno: q.verno, h: q.h },
        { t: 'Неверно', verno: !q.verno, h: q.h },
      ],
    };
  }
  if (q.tip === 'prikidka') {
    const opts = q.v.map((t, i) => ({ t: esc(t), verno: i === q.verno, h: q.h }));
    return {
      pole: `<p class="sk-formula">${esc(q.wyr)}</p>`,
      vopros: 'Какой ответ ближе всего при прикидке?',
      v: peremesh(opts),
    };
  }
  const opts = q.v.map((t, i) => ({ t: esc(t), verno: i === q.verno, h: q.h }));
  return {
    pole: `<p>${esc(q.t)}</p>`,
    vopros: 'Выбери ответ:',
    v: peremesh(opts),
  };
}

function kartaRazbora(q) {
  if (q.tip === 'okrugli') {
    const r = okruglit(q.n, q.p);
    return `<p><b>${esc(r.ishh)} ${r.znak} ${esc(r.otvet)}</b></p><p>${esc(r.pravilo)}</p>`;
  }
  if (q.tip === 'resha') {
    const r = okruglit(q.n, q.p);
    return `<p><b>Решает цифра ${esc(q.otv)}.</b> ${esc(r.pravilo)}</p>`;
  }
  if (q.tip === 'verno') {
    const r = okruglit(q.n, q.p);
    return `<p><b>${q.verno ? 'Верно.' : 'Неверно.'}</b> ${esc(q.n)} ${r.znak} ${esc(r.otvet)}.</p><p>${esc(q.h)}</p>`;
  }
  if (q.tip === 'prikidka') {
    return `<p><b>${esc(q.wyr)} ≈ ${esc(q.v[q.verno])}</b></p><p>${esc(q.h)}</p>`;
  }
  return `<p><b>Ответ: ${esc(q.v[q.verno])}.</b> ${esc(q.h)}</p>`;
}

function imyaVoprosa(q) {
  if (q.tip === 'okrugli') {
    const r = okruglit(q.n, q.p);
    return `${esc(q.n)} ${esc(r.razryad.nazv)} (${r.znak} ${esc(r.otvet)})`;
  }
  if (q.tip === 'resha') return `Какая цифра решает в ${esc(q.n)} (${esc(RAZRYAD_PO_P[q.p].nazv)})`;
  if (q.tip === 'verno') return `${esc(q.n)} ≈ ${esc(q.dan)} (${esc(RAZRYAD_PO_P[q.p].nazv)})`;
  if (q.tip === 'prikidka') return `Прикидка: ${esc(q.wyr)}`;
  return esc(q.t.slice(0, 60)) + (q.t.length > 60 ? '…' : '');
}

const knopkiPrimery = $('ok-primery');
if (knopkiPrimery) {
  knopkiPrimery.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-t]');
    if (!btn) return;
    const [val, pStr] = btn.dataset.t.split('|');
    $('ok-chislo').value = val;
    if (pStr !== undefined && RAZRYAD_PO_P[Number(pStr)]) $('ok-razryad').value = pStr;
    schitaem('okrug');
    obnovit();
  });
}

for (const id of ['ok-chislo', 'ok-razryad']) {
  $(id).addEventListener('input', () => {
    schitaem('okrug');
    obnovit();
  });
}

obnovit();

const tr = trenazher({
  vzyat: () => {
    const tip = $('ok-tr-nabor').value;
    const sk = Number($('ok-tr-skolko').value);
    const pool = tip === 'vse' ? TREN_VOPROSY : TREN_VOPROSY.filter((x) => x.tip === tip);
    return peremesh(pool).slice(0, Math.min(sk, pool.length));
  },
  shag: (d) => (d.k ? null : sdelatShag(d.q)),
  karta: kartaRazbora,
  imya: imyaVoprosa,
  nachali: () => schitaem('okrug'),
});

for (const id of ['ok-tr-nabor', 'ok-tr-skolko']) {
  $(id).addEventListener('change', () => tr());
}

gotovo('okrug');

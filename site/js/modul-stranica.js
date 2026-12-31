// Страница «Модуль числа»: решатель выражений, уравнений и неравенств с числовой прямой + тренажёр.
import { chislo, chislom, esc } from './engine/schet.js';
import { fmt, razborVyrazheniya, reshitNeravenstvo, reshitUravnenie } from './engine/modul.js';
import { VOPROSY } from './engine/modul-slova.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const shagami = (st) => `<ol class="sk-shagi">${st.map(([z, t]) => `<li>${z ? `<b>${esc(z)}.</b> ` : ''}${esc(t)}</li>`).join('')}</ol>`;

function shagSetki(maxAbs) {
  if (maxAbs <= 6) return 1;
  if (maxAbs <= 15) return 2;
  if (maxAbs <= 30) return 5;
  if (maxAbs <= 60) return 10;
  return Math.ceil(maxAbs / 6);
}

/** SVG числовой прямой с одной точкой и расстоянием до нуля. */
function risPryamayaTochka(xVal, label) {
  const W = 420; const H = 82; const L = 24; const R = 396; const Y = 48;
  const maxAbs = Math.max(4, Math.ceil(Math.abs(xVal) + 1));
  const step = shagSetki(maxAbs);
  const lim = Math.ceil(maxAbs / step) * step;
  const X = (v) => L + ((v + lim) / (2 * lim)) * (R - L);

  let ticks = '';
  for (let v = -lim; v <= lim; v += step) {
    const px = X(v).toFixed(1);
    const is0 = v === 0;
    ticks += `<line x1="${px}" y1="${Y - (is0 ? 7 : 4)}" x2="${px}" y2="${Y + (is0 ? 7 : 4)}" stroke="${is0 ? '#121212' : '#666'}" stroke-width="${is0 ? 2 : 1.2}"/>`;
    ticks += `<text x="${px}" y="${Y + 21}" text-anchor="middle" font-size="11" fill="${is0 ? '#121212' : '#555'}" font-weight="${is0 ? 700 : 400}">${v < 0 ? '−' + (-v) : v}</text>`;
  }

  const px0 = X(0); const pxV = X(xVal);
  const xMin = Math.min(px0, pxV); const xMax = Math.max(px0, pxV);
  const distSvg = xVal === 0 ? '' : `<line x1="${xMin.toFixed(1)}" y1="${Y - 18}" x2="${xMax.toFixed(1)}" y2="${Y - 18}" stroke="#b30062" stroke-width="2.5"/><line x1="${xMin.toFixed(1)}" y1="${Y - 22}" x2="${xMin.toFixed(1)}" y2="${Y - 14}" stroke="#b30062" stroke-width="2"/><line x1="${xMax.toFixed(1)}" y1="${Y - 22}" x2="${xMax.toFixed(1)}" y2="${Y - 14}" stroke="#b30062" stroke-width="2"/><text x="${((xMin + xMax) / 2).toFixed(1)}" y="${Y - 26}" text-anchor="middle" font-size="12" font-weight="700" fill="#b30062">${esc(label)}</text>`;

  return `<div class="md-os"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Числовая прямая: расстояние до нуля ${esc(label)}"><line x1="10" y1="${Y}" x2="${W - 10}" y2="${Y}" stroke="#121212" stroke-width="2"/><path d="M${W - 16} ${Y - 4}L${W - 8} ${Y}L${W - 16} ${Y + 4}" fill="none" stroke="#121212" stroke-width="2"/>${ticks}${distSvg}<circle cx="${pxV.toFixed(1)}" cy="${Y}" r="5.5" fill="#b30062" stroke="#fff" stroke-width="1.5"/></svg></div>`;
}

/** SVG числовой прямой с точками (корнями уравнения) или промежутками (неравенство). */
function risPryamayaIntervaly(intervaly, tochki = []) {
  const W = 420; const H = 68; const L = 24; const R = 396; const Y = 36;
  const nums = tochki.map(chislom).filter(Number.isFinite);
  const maxAbs = Math.max(5, Math.ceil((nums.length ? Math.max(...nums.map(Math.abs)) : 3) + 2));
  const step = shagSetki(maxAbs);
  const lim = Math.ceil(maxAbs / step) * step;
  const X = (v) => L + ((v + lim) / (2 * lim)) * (R - L);

  let marks = '';
  // Подсветка промежутков
  for (const iv of intervaly) {
    const a = iv.ot === null ? 14 : X(chislom(iv.ot));
    const b = iv.do === null ? W - 14 : X(chislom(iv.do));
    marks += `<line x1="${a.toFixed(1)}" y1="${Y}" x2="${b.toFixed(1)}" y2="${Y}" stroke="#b30062" stroke-width="6" opacity="0.32"/>`;
    if (iv.ot !== null && iv.ot !== iv.do) {
      marks += `<circle cx="${a.toFixed(1)}" cy="${Y}" r="5" fill="${iv.otVkl ? '#b30062' : '#fff'}" stroke="#b30062" stroke-width="2.2"/>`;
    }
    if (iv.do !== null) {
      marks += `<circle cx="${b.toFixed(1)}" cy="${Y}" r="5" fill="${iv.doVkl ? '#b30062' : '#fff'}" stroke="#b30062" stroke-width="2.2"/>`;
    }
  }
  // Подписи точек
  const usedX = [];
  for (const t of tochki) {
    const px = X(chislom(t));
    const dy = usedX.some((u) => Math.abs(u - px) < 28) ? -14 : -14;
    usedX.push(px);
    marks += `<text x="${px.toFixed(1)}" y="${Y + dy}" text-anchor="middle" font-size="12" font-weight="700" fill="#b30062">${esc(fmt(t))}</text>`;
  }
  if (!intervaly.length) {
    for (const t of tochki) {
      const px = X(chislom(t));
      marks += `<circle cx="${px.toFixed(1)}" cy="${Y}" r="5.5" fill="#b30062" stroke="#fff" stroke-width="1.5"/>`;
    }
  }

  let ticks = '';
  for (let v = -lim; v <= lim; v += step) {
    const px = X(v).toFixed(1);
    const is0 = v === 0;
    ticks += `<line x1="${px}" y1="${Y - (is0 ? 6 : 3)}" x2="${px}" y2="${Y + (is0 ? 6 : 3)}" stroke="#666" stroke-width="${is0 ? 1.8 : 1}"/>`;
    ticks += `<text x="${px}" y="${Y + 20}" text-anchor="middle" font-size="11" fill="#555">${v < 0 ? '−' + (-v) : v}</text>`;
  }

  return `<div class="md-os"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Числовая прямая с решением"><line x1="10" y1="${Y}" x2="${W - 10}" y2="${Y}" stroke="#121212" stroke-width="2"/><path d="M${W - 16} ${Y - 4}L${W - 8} ${Y}L${W - 16} ${Y + 4}" fill="none" stroke="#121212" stroke-width="2"/>${ticks}${marks}</svg></div>`;
}

// 1. Модуль числа или выражения
function schitatModul() {
  const r = razborVyrazheniya($('md-v').value);
  const o = $('md-otvet');
  if (!r.ok) { o.innerHTML = `<p>${esc(r.oshibka)}</p>`; return; }
  o.innerHTML = `<p class="sk-itogo"><span>${esc(r.iskhodnoe)} =</span> <b id="md-itog">${esc(r.otvet)}</b></p>${risPryamayaTochka(r.chisloVnutri, `|${fmt(r.vnutri)}| = ${r.otvet}`)}${shagami(r.shagi)}`;
}

// 2. Уравнение |ax + b| = c
function schitatUravn() {
  const a = chislo($('md-ua').value.trim() || '0');
  const b = chislo($('md-ub').value.trim() || '0');
  const c = chislo($('md-uc').value.trim() || '0');
  const o = $('md-u-otvet');
  if (!a || !b || !c) { o.innerHTML = '<p>Впишите числа: целые, десятичные через запятую или дроби вида 1/2.</p>'; return; }
  const r = reshitUravnenie(a, b, c);
  const pic = r.korni && r.korni.length ? risPryamayaIntervaly([], r.korni) : '';
  o.innerHTML = `<p class="sk-itogo"><span>${esc(r.eq)} ⇒</span> <b id="md-u-itog">${esc(r.zapis)}</b></p>${pic}${shagami(r.shagi)}`;
}

// 3. Неравенство |ax + b| < c
function schitatNerav() {
  const a = chislo($('md-na').value.trim() || '0');
  const b = chislo($('md-nb').value.trim() || '0');
  const c = chislo($('md-nc').value.trim() || '0');
  const z = $('md-nz').value;
  const o = $('md-n-otvet');
  if (!a || !b || !c) { o.innerHTML = '<p>Впишите числа: целые, десятичные через запятую или дроби вида 1/2.</p>'; return; }
  const r = reshitNeravenstvo(a, b, z, c);
  const tochki = r.korni || (r.tochka ? [r.tochka] : []);
  const pic = r.vid === 'net' ? '' : risPryamayaIntervaly(r.intervaly, tochki);
  o.innerHTML = `<p class="sk-itogo"><span>${esc(r.eq)} ⇒</span> <b id="md-n-itog">${esc(r.zapis)}</b></p>${pic}${shagami(r.shagi)}`;
}

function peremeshat(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const root = $('modul');
if (root) {
  $('md-v').addEventListener('input', () => { schitaem('modul'); schitatModul(); });
  $('md-primery').addEventListener('click', (e) => {
    const t = e.target.closest('[data-t]')?.dataset.t;
    if (t) { $('md-v').value = t; schitaem('modul'); schitatModul(); }
  });

  for (const id of ['md-ua', 'md-ub', 'md-uc']) $(id).addEventListener('input', () => { schitaem('modul'); schitatUravn(); });
  $('md-u-primery').addEventListener('click', (e) => {
    const t = e.target.closest('[data-t]')?.dataset.t;
    if (t) {
      const [a, b, c] = t.split(' ');
      $('md-ua').value = a; $('md-ub').value = b; $('md-uc').value = c;
      schitaem('modul'); schitatUravn();
    }
  });

  for (const id of ['md-na', 'md-nb', 'md-nc', 'md-nz']) {
    $(id).addEventListener(id === 'md-nz' ? 'change' : 'input', () => { schitaem('modul'); schitatNerav(); });
  }
  $('md-n-primery').addEventListener('click', (e) => {
    const t = e.target.closest('[data-t]')?.dataset.t;
    if (t) {
      const [a, b, z, c] = t.split(' ');
      $('md-na').value = a; $('md-nb').value = b; $('md-nz').value = z; $('md-nc').value = c;
      schitaem('modul'); schitatNerav();
    }
  });

  // Тренажёр (trenazher.js) — без процентов
  const vzyat = () => {
    const tema = $('tr-nabor').value;
    const skolko = Number($('tr-skolko').value);
    const pool = tema === 'vse' ? VOPROSY : VOPROSY.filter((q) => q.tip === tema);
    return peremeshat(pool).slice(0, Math.min(skolko, pool.length));
  };
  const tr = trenazher({
    vzyat,
    shag: ({ q, k }) => (k ? null : {
      pole: `<p class="md-usl">${esc(q.q)}</p>`,
      vopros: 'Выбери верный ответ:',
      v: peremeshat(q.v).map((t) => ({ t: esc(t), verno: t === q.o, h: q.h })),
    }),
    karta: (q) => `<p>${esc(q.q)} — <b class="md-res">${esc(q.o)}</b></p><p class="hint">${esc(q.h)}</p>`,
    imya: (q) => `${esc(q.q)} Ответ: <b>${esc(q.o)}</b>`,
    nachali: () => schitaem('modul'),
  });
  for (const id of ['tr-nabor', 'tr-skolko']) $(id).addEventListener('change', () => tr());

  schitatModul();
  schitatUravn();
  schitatNerav();
  gotovo('modul');
}

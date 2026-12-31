// Страница «Теорема синусов»: решатель (с одним или двумя треугольниками), чертёж SVG, тренажёр.
import { esc } from './engine/schet.js';
import { fUg, ravno, reshit, svgTreug } from './engine/teorsin.js';
import { shuffle, VOPROSY } from './engine/teorsin-slova.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);

const shagiHtml = (list) => `<ol class="sk-shagi">${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;

function renderTreug(t, pokazR) {
  const zag = t.metka ? `<h3 class="teorsin-podzag">${esc(t.metka)}</h3>` : '';
  return `<div class="teorsin-kartochka">${zag}` +
    `<p class="sk-itogo"><span>Стороны</span> <b>a ${ravno(t.a)}; b ${ravno(t.b)}; c ${ravno(t.c)}</b></p>` +
    `<p class="teorsin-itogo-dop">Углы: ∠A ${ravno(t.A, 1)}°; ∠B ${ravno(t.B, 1)}°; ∠C ${ravno(t.C, 1)}°</p>` +
    `<p class="teorsin-itogo-dop">Радиус описанной окружности: <b>R ${ravno(t.R)}</b>; площадь: <b>S ${ravno(t.S)}</b></p>` +
    `<div class="sk-ryadom">${svgTreug(t, { shir: 340, pokazR })}${shagiHtml(t.shagi)}</div>` +
    `</div>`;
}

function obnovitPolya() {
  const tip = $('sn-tip').value;
  const ssa = tip === 'ssa';
  $('sn-pole-b').hidden = !ssa;
  $('sn-pole-B').hidden = ssa;
}

function schitat() {
  const tip = $('sn-tip').value;
  const out = $('sn-otvet');
  const pokazR = $('sn-krug').checked;
  const r = reshit(tip, {
    a: $('sn-a').value,
    A: $('sn-A').value,
    b: $('sn-b').value,
    B: $('sn-B').value,
  });
  if (r.oshibka) {
    out.innerHTML = `<p class="teorsin-oshibka">${esc(r.oshibka)}</p>`;
    return;
  }
  const intro = r.kolvo === 2
    ? '<p class="teorsin-dva-info"><b>Два решения!</b> Подходят оба треугольника: с острым и с тупым углом B.</p>'
    : '';
  out.innerHTML = intro + r.resheniya.map((t) => renderTreug(t, pokazR)).join('');
}

function vzyatVoprosy(kateg, skolko) {
  const pool = kateg === 'vse' ? VOPROSY : VOPROSY.filter((x) => x.tip === kateg);
  return shuffle(pool).slice(0, Math.min(skolko, pool.length));
}

function init() {
  obnovitPolya();
  schitat();

  const onChange = () => { schitaem('teorsin'); obnovitPolya(); schitat(); };
  $('sn-tip').addEventListener('change', onChange);
  $('sn-krug').addEventListener('change', onChange);
  for (const id of ['sn-a', 'sn-A', 'sn-b', 'sn-B']) {
    $(id).addEventListener('input', () => { schitaem('teorsin'); schitat(); });
  }

  const primery = $('sn-primery');
  if (primery) {
    primery.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-tip]');
      if (!btn) return;
      schitaem('teorsin');
      $('sn-tip').value = btn.dataset.tip;
      $('sn-a').value = btn.dataset.a;
      $('sn-A').value = btn.dataset.ugol;
      if (btn.dataset.b) $('sn-b').value = btn.dataset.b;
      if (btn.dataset.ub) $('sn-B').value = btn.dataset.ub;
      obnovitPolya();
      schitat();
    });
  }

  // Тренажёр (без показа процентов)
  const trEl = $('tr-nabor');
  if (trEl) {
    const tr = trenazher({
      vzyat: () => vzyatVoprosy($('tr-nabor').value, Number($('tr-skolko').value)),
      shag: ({ q, k }) => (k ? null : {
        pole: `<p class="teorsin-vopros-t">${esc(q.vopros)}</p>`,
        vopros: 'Выбери верный ответ:',
        v: shuffle(q.v),
      }),
      karta: (q) => `<p><b>Ответ:</b> ${esc(q.otvet)}</p><p>${esc(q.razbor)}</p>`,
      imya: (q) => `${esc(q.vopros)} Ответ: ${esc(q.otvet)}`,
      nachali: () => schitaem('teorsin'),
    });
    $('tr-nabor').addEventListener('change', () => tr());
    $('tr-skolko').addEventListener('change', () => tr());
  }

  gotovo('teorsin');
}

init();

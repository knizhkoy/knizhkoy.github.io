// Страница «Калькулятор калорий»: суточный расход и БЖУ, сложение блюда, расход на дела, тренажёр.
import {
  esc,
  fmt,
  fmtRavno,
  raschetSutochnyy,
  raschetZanyatiya,
  slozhitBlyudo,
} from './engine/kalor.js';
import {
  AKTIVNOST,
  GRUPPY_PRODUKTOV,
  PRODUKTY,
  VOPROSY_TRENAZHER,
  ZANYATIYA,
} from './engine/kalor-slova.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const nachali = () => schitaem('kalor');

/* ---------- Помощник 1: суточный расход и БЖУ ---------- */
const polEl = $('kl4-pol');
const vozEl = $('kl4-vozrast');
const rostEl = $('kl4-rost');
const vesEl = $('kl4-ves');
const aktEl = $('kl4-akt');
const berEl = $('kl4-berem');
const korEl = $('kl4-korm');
const berWrap = $('kl4-osoboe-wrap');
const otv1 = $('kl4-otvet');

function obnovitPol() {
  const zhen = polEl.value === 'zh';
  berWrap.hidden = !zhen;
  if (!zhen) {
    berEl.checked = false;
    korEl.checked = false;
  }
}

function schitatSutki() {
  obnovitPol();
  const r = raschetSutochnyy({
    pol: polEl.value,
    vozrast: vozEl.value,
    rost: rostEl.value,
    ves: vesEl.value,
    aktivnost: aktEl.value,
    beremenna: berEl.checked,
    kormit: korEl.checked,
  });

  if (!r.ok) {
    otv1.innerHTML = `<p class="kl4-warn">${esc(r.soobshchenie)}</p>`;
    return;
  }

  const aktInfo = AKTIVNOST.find((a) => a.id === r.aktivnost.id);
  const shagiHtml = r.shagi
    .map(
      ([n, z, t]) =>
        `<div class="kl4-karta"><span class="kl4-shag-n">${n}</span><div><strong>${esc(z)}</strong><p>${esc(t)}</p></div></div>`,
    )
    .join('');

  otv1.innerHTML = `
    <p class="sk-itogo"><span>Суточный расход:</span> <b id="kl4-tdee">${fmtRavno(r.tdeeMifflin, 0)} ккал/сут</b></p>
    <p class="kl4-pod">В килоджоулях: ${fmtRavno(r.tdeeMifflinKj, 0)} кДж. Обмен покоя (ниже него организм тратить не перестаёт): Миффлин – Сан-Жеор ${fmtRavno(r.bmrMifflin, 0)} ккал, Харрис – Бенедикт (1984) ${fmtRavno(r.bmrHarris, 0)} ккал.</p>
    <div class="kl4-bju-setka">
      <div class="kl4-bju-karta"><span>Белки (14 %)</span><b>${fmt(r.bju.b)} г</b><small>${fmt(r.bju.kkalB)} ккал</small></div>
      <div class="kl4-bju-karta"><span>Жиры (30 %)</span><b>${fmt(r.bju.j)} г</b><small>${fmt(r.bju.kkalJ)} ккал</small></div>
      <div class="kl4-bju-karta"><span>Углеводы (56 %)</span><b>${fmt(r.bju.u)} г</b><small>${fmt(r.bju.kkalU)} ккал</small></div>
    </div>
    <p class="kl4-prim">Активность: ${esc(aktInfo ? aktInfo.primer : '')}. По МР 2.3.1.0253-21 для взрослых ориентир: белки 12–14 % (${fmt(r.bju.bMin)}–${fmt(r.bju.bMax)} г), жиры до 30 % (до ${fmt(r.bju.jMax)} г), углеводы 56–58 % (${fmt(r.bju.uMin)}–${fmt(r.bju.uMax)} г).</p>
    <div class="kl4-karty">${shagiHtml}</div>
    <p class="kl4-otkaz">Расчёт примерный, это не совет врача. При хронических болезнях или расстройствах питания обратитесь к врачу.</p>`;
}

for (const el of [polEl, vozEl, rostEl, vesEl, aktEl, berEl, korEl]) {
  el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
    nachali();
    schitatSutki();
  });
}

/* ---------- Помощник 2: сложить блюдо ---------- */
const blyudoSpisok = $('kl4-blyudo-spisok');
const blyudoDob = $('kl4-blyudo-dob');
const blyudoPorc = $('kl4-blyudo-porc');
const blyudoOtv = $('kl4-blyudo-otvet');
const blyudoNabor = $('kl4-blyudo-nabory');

const optGroupsHtml = GRUPPY_PRODUKTOV.map((g) => {
  const opts = PRODUKTY.filter((p) => p[2] === g)
    .map((p) => `<option value="${esc(p[0])}">${esc(p[1])} (${fmt(p[3])} ккал)</option>`)
    .join('');
  return `<optgroup label="${esc(g)}">${opts}</optgroup>`;
}).join('');

let strokiBlyuda = [
  { id: 'ovsianka-suh', grammy: '50' },
  { id: 'moloko-25', grammy: '200' },
  { id: 'banan', grammy: '80' },
];

const NABORY_BLYUD = {
  zavtrak: [
    { id: 'ovsianka-suh', grammy: '50' },
    { id: 'moloko-25', grammy: '200' },
    { id: 'banan', grammy: '80' },
  ],
  obed: [
    { id: 'grechka-suh', grammy: '70' },
    { id: 'kur-grudka-var', grammy: '140' },
    { id: 'pomidor', grammy: '120' },
    { id: 'ogurec', grammy: '100' },
    { id: 'maslo-oliv', grammy: '10' },
  ],
  salat: [
    { id: 'pomidor', grammy: '150' },
    { id: 'ogurec', grammy: '150' },
    { id: 'perec-sladk', grammy: '80' },
    { id: 'maslo-pods', grammy: '12' },
  ],
};

function narisovatStroki() {
  blyudoSpisok.innerHTML = strokiBlyuda
    .map(
      (s, i) => `
      <div class="kl4-blyudo-row" data-i="${i}">
        <label class="kl4-blyudo-prod">Продукт
          <select class="kl4-sel-prod" data-i="${i}">${optGroupsHtml}</select>
        </label>
        <div class="kl4-blyudo-ves-wrap">
          <label class="kl4-blyudo-ves">Граммы
            <input class="kl4-inp-g" data-i="${i}" type="text" inputmode="decimal" maxlength="7" value="${esc(s.grammy)}">
          </label>
          <button type="button" class="btn kl4-del" data-del="${i}" aria-label="Убрать продукт">×</button>
        </div>
      </div>`,
    )
    .join('');

  blyudoSpisok.querySelectorAll('.kl4-sel-prod').forEach((sel, i) => {
    sel.value = strokiBlyuda[i].id;
  });
}

function schitatBlyudo() {
  const res = slozhitBlyudo(strokiBlyuda, blyudoPorc.value);
  if (!res.stroki.length || res.ves === 0) {
    blyudoOtv.innerHTML = '<p>Выберите продукт и укажите массу в граммах.</p>';
    return;
  }

  const p = res.porciy;
  const tabStroki = res.stroki
    .map(
      (s) =>
        `<tr><td>${esc(s.nazv)}<br><small>${fmt(s.grammy, 0)} г</small></td><td>${fmt(s.kkal, 0)} ккал</td><td>${fmt(s.b, 1)} / ${fmt(s.j, 1)} / ${fmt(s.u, 1)}</td></tr>`,
    )
    .join('');

  blyudoOtv.innerHTML = `
    <p class="sk-itogo"><span>Всё блюдо (${fmt(res.ves, 0)} г):</span> <b id="kl4-blyudo-kkal">${fmtRavno(res.kkal, 0)} ккал</b></p>
    <p class="kl4-pod">Б: ${fmt(res.b, 1)} г · Ж: ${fmt(res.j, 1)} г · У: ${fmt(res.u, 1)} г · ${fmtRavno(res.kj, 0)} кДж. На 100 г блюда: ≈ ${fmt(res.na100g.kkal, 0)} ккал.</p>
    ${p > 1 ? `<p class="kl4-porc-itog"><strong>Одна порция (1 из ${p}):</strong> ≈ ${fmt(res.naPorciyu.ves, 0)} г, ≈ ${fmt(res.naPorciyu.kkal, 0)} ккал (Б ${fmt(res.naPorciyu.b, 1)} г, Ж ${fmt(res.naPorciyu.j, 1)} г, У ${fmt(res.naPorciyu.u, 1)} г).</p>` : ''}
    <div class="sk-shirokaya"><table class="sheets kl4-tab">
      <thead><tr><th>Продукт</th><th>Ккал</th><th>Б / Ж / У, г</th></tr></thead>
      <tbody>${tabStroki}</tbody>
    </table></div>`;
}

blyudoSpisok.addEventListener('change', (e) => {
  const sel = e.target.closest('.kl4-sel-prod');
  if (sel) {
    strokiBlyuda[Number(sel.dataset.i)].id = sel.value;
    nachali();
    schitatBlyudo();
  }
});
blyudoSpisok.addEventListener('input', (e) => {
  const inp = e.target.closest('.kl4-inp-g');
  if (inp) {
    strokiBlyuda[Number(inp.dataset.i)].grammy = inp.value;
    nachali();
    schitatBlyudo();
  }
});
blyudoSpisok.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-del]');
  if (!btn) return;
  const i = Number(btn.dataset.del);
  if (strokiBlyuda.length > 1) {
    strokiBlyuda.splice(i, 1);
    narisovatStroki();
    nachali();
    schitatBlyudo();
  }
});
blyudoDob.addEventListener('click', () => {
  if (strokiBlyuda.length >= 20) return;
  strokiBlyuda.push({ id: 'yabloko', grammy: '100' });
  narisovatStroki();
  nachali();
  schitatBlyudo();
});
blyudoPorc.addEventListener('input', () => {
  nachali();
  schitatBlyudo();
});
blyudoNabor.addEventListener('click', (e) => {
  const k = e.target.closest('[data-nabor]')?.dataset.nabor;
  if (!k || !NABORY_BLYUD[k]) return;
  strokiBlyuda = NABORY_BLYUD[k].map((x) => ({ ...x }));
  narisovatStroki();
  nachali();
  schitatBlyudo();
});

/* ---------- Помощник 3: расход на дела (МЕТ) ---------- */
const zanEl = $('kl4-zanyatie');
const zanVesEl = $('kl4-zan-ves');
const zanMinEl = $('kl4-zan-min');
const zanOtv = $('kl4-zan-otvet');

const zanGruppy = [...new Set(ZANYATIYA.map((z) => z[2]))];
zanEl.innerHTML = zanGruppy
  .map((g) => {
    const opts = ZANYATIYA.filter((z) => z[2] === g)
      .map((z) => `<option value="${esc(z[0])}">${esc(z[1])} (МЕТ ${fmt(z[3], z[3] % 1 ? 1 : 0)})</option>`)
      .join('');
    return `<optgroup label="${esc(g)}">${opts}</optgroup>`;
  })
  .join('');
zanEl.value = 'hodba-sred';

function schitatZanyatie() {
  const r = raschetZanyatiya(zanEl.value, zanVesEl.value, zanMinEl.value);
  if (!r.ok) {
    zanOtv.innerHTML = `<p class="kl4-warn">${esc(r.soobshchenie)}</p>`;
    return;
  }
  zanOtv.innerHTML = `
    <p class="sk-itogo"><span>Расход энергии:</span> <b id="kl4-zan-kkal">${fmtRavno(r.kkal, 0)} ккал</b></p>
    <p class="kl4-pod">Формула: ${esc(r.formula)} (${fmtRavno(r.kj, 0)} кДж). Это оценка по справочнику МЕТ: реальный расход зависит от темпа, рельефа и опыта.</p>`;
}

for (const el of [zanEl, zanVesEl, zanMinEl]) {
  el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
    nachali();
    schitatZanyatie();
  });
}

/* ---------- Тренажёр «Проверьте себя» (без процентов) ---------- */
function peremeshat(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

if ($('tr-schet')) {
  trenazher({
    vzyat: () => peremeshat(VOPROSY_TRENAZHER).slice(0, 10),
    shag: (d) => {
      if (d.k > 0) return null;
      const [vopros, varianty, vernoIdx, podskazka] = d.q;
      return {
        pole: `<p class="mr-fraza">${vopros}</p>`,
        vopros: '',
        v: varianty.map((t, i) => ({
          t: esc(t),
          verno: i === vernoIdx,
          h: podskazka,
        })),
      };
    },
    karta: (q) => `<p class="kl4-razbor"><strong>Ответ: ${esc(q[1][q[2]])}.</strong> ${esc(q[4])}</p>`,
    imya: (q) => q[0].replace(/<[^>]+>/g, ''),
    nachali,
  });
}

narisovatStroki();
schitatSutki();
schitatBlyudo();
schitatZanyatie();
gotovo('kalor');

// Интерактивная страница «Стороны горизонта»: компас, «Повернись», «Солнце сейчас» и тренажёр.
import { GORODA, povernis, razborAzimuta, seriya, solnce, STORONY, VIDY_TR } from './engine/gorizont.js';
import { trenazher } from './engine/trenazher.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const $ = (id) => document.getElementById(id);

function kompasSvg(azimut) {
  const cx = 140;
  const cy = 140;
  const R = 104;
  let s = '<svg class="gr-kompas-svg" viewBox="0 0 280 280" role="img" aria-label="Компас со сторонами горизонта">';
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" stroke="#222" stroke-width="2.2"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R - 14}" fill="none" stroke="#c9c5b8" stroke-width="1"/>`;

  // Мелкие деления каждые 15 градусов
  for (let d = 0; d < 360; d += 15) {
    const a = (d - 90) * (Math.PI / 180);
    const r1 = d % 45 === 0 ? R - 14 : R - 6;
    const x1 = cx + Math.cos(a) * r1;
    const y1 = cy + Math.sin(a) * r1;
    const x2 = cx + Math.cos(a) * R;
    const y2 = cy + Math.sin(a) * R;
    s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${d % 90 === 0 ? '#222' : '#999'}" stroke-width="${d % 90 === 0 ? 2 : 1}"/>`;
  }

  // Лучи звезды
  STORONY.forEach((st, i) => {
    const a = (i * 45 - 90) * (Math.PI / 180);
    const b = a + Math.PI / 2;
    const len = st.osnovnaya ? R - 20 : R - 38;
    const w = st.osnovnaya ? 14 : 9;
    const tx = cx + Math.cos(a) * len;
    const ty = cy + Math.sin(a) * len;
    const s1x = cx + Math.cos(b) * w;
    const s1y = cy + Math.sin(b) * w;
    const s2x = cx - Math.cos(b) * w;
    const s2y = cy - Math.sin(b) * w;
    const col = st.kod === 'N' ? '#1d5bbf' : st.kod === 'S' ? '#c4183c' : st.osnovnaya ? '#444' : '#9e9b90';
    s += `<polygon points="${cx},${cy} ${tx.toFixed(1)},${ty.toFixed(1)} ${s1x.toFixed(1)},${s1y.toFixed(1)}" fill="${col}" stroke="#222" stroke-width="0.9"/>`;
    s += `<polygon points="${cx},${cy} ${tx.toFixed(1)},${ty.toFixed(1)} ${s2x.toFixed(1)},${s2y.toFixed(1)}" fill="#fff" stroke="#222" stroke-width="0.9"/>`;
  });

  // Стрелка текущего азимута
  s += `<g class="gr-strelka" transform="rotate(${azimut} ${cx} ${cy})">`;
  s += `<line x1="${cx}" y1="${cy + 30}" x2="${cx}" y2="${cy - 86}" stroke="#c2185b" stroke-width="4" stroke-linecap="round"/>`;
  s += `<polygon points="${cx},${cy - 94} ${cx - 8},${cy - 78} ${cx + 8},${cy - 78}" fill="#c2185b"/>`;
  s += '</g>';
  s += `<circle cx="${cx}" cy="${cy}" r="7" fill="#ffd200" stroke="#222" stroke-width="1.8"/>`;

  // Кликабельные подписи по кругу
  STORONY.forEach((st, i) => {
    const a = (i * 45 - 90) * (Math.PI / 180);
    const lx = cx + Math.cos(a) * (R + 20);
    const ly = cy + Math.sin(a) * (R + 20);
    const col = st.kod === 'N' ? '#1d5bbf' : st.kod === 'S' ? '#c4183c' : '#222';
    s += `<g class="gr-storona" data-ugol="${st.ugol}" tabindex="0" role="button" aria-label="${st.imya}, ${st.ugol} градусов">`;
    s += `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="17" fill="transparent"/>`;
    s += `<text x="${lx.toFixed(1)}" y="${(ly + 5.5).toFixed(1)}" font-size="${st.osnovnaya ? 16 : 13}" font-weight="700" text-anchor="middle" fill="${col}">${st.sokr}</text>`;
    s += '</g>';
  });
  s += '</svg>';
  return s;
}

function sunMiniSvg(sun) {
  const cx = 70;
  const cy = 70;
  const R = 48;
  let s = '<svg class="gr-sun-svg" viewBox="0 0 140 140" width="140" height="140" role="img" aria-label="Положение солнца и тени">';
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#f6f9ff" stroke="#222" stroke-width="1.6"/>`;
  s += `<text x="${cx}" y="${cy - R + 12}" font-size="11" font-weight="700" text-anchor="middle" fill="#1d5bbf">С</text>`;
  s += `<text x="${cx}" y="${cy + R - 5}" font-size="11" font-weight="700" text-anchor="middle" fill="#c4183c">Ю</text>`;
  s += `<text x="${cx - R + 8}" y="${cy + 4}" font-size="11" font-weight="700" text-anchor="middle" fill="#222">З</text>`;
  s += `<text x="${cx + R - 8}" y="${cy + 4}" font-size="11" font-weight="700" text-anchor="middle" fill="#222">В</text>`;
  if (sun.svetlo) {
    const aSun = (sun.azimut - 90) * (Math.PI / 180);
    const sx = cx + Math.cos(aSun) * (R - 12);
    const sy = cy + Math.sin(aSun) * (R - 12);
    const aTen = (sun.tenAzimut - 90) * (Math.PI / 180);
    const tx = cx + Math.cos(aTen) * (R - 15);
    const ty = cy + Math.sin(aTen) * (R - 15);
    s += `<line x1="${cx}" y1="${cy}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="#555" stroke-width="4" stroke-linecap="round"/>`;
    s += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="8" fill="#ffd200" stroke="#c88d00" stroke-width="1.6"/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="4" fill="#222"/>`;
  s += '</svg>';
  return s;
}

function init() {
  const root = $('gorizont');
  if (!root) return;

  let nachato = false;
  const nachali = () => {
    if (!nachato) {
      nachato = true;
      import('./stats.js').then((m) => m.goal('play', { igra: 'gorizont' })).catch(() => {});
    }
  };

  // Разметка интерактивного блока: компас, ввод азимута, ответ
  root.innerHTML = `<div class="sostav">
  <div class="gr-top">
    <div id="gr-kompas-box">${kompasSvg(0)}</div>
    <div class="gr-info">
      <div class="gr-pole">
        <label for="gr-azimut">Азимут (от 0° до 360°)
          <input id="gr-azimut" type="number" min="0" max="360" step="1" inputmode="numeric" value="0">
        </label>
        <label for="gr-storona-sel">Или выберите сторону
          <select id="gr-storona-sel">${STORONY.map((st) => `<option value="${st.ugol}">${st.imya} (${st.sokr}) – ${st.ugol}°</option>`).join('')}</select>
        </label>
      </div>
      <div class="sostav-otvet" id="gr-otvet" role="status"></div>
      <p class="hint">Нажмите на букву вокруг компаса или введите градусы.</p>
    </div>
  </div>
</div>`;

  const inpAz = $('gr-azimut');
  const selSt = $('gr-storona-sel');
  const boxKompas = $('gr-kompas-box');
  const outKompas = $('gr-otvet');

  function obnovitKompas(val) {
    const r = razborAzimuta(val);
    if (r.error) {
      outKompas.innerHTML = `<p>${esc(r.error)}</p>`;
      return;
    }
    boxKompas.innerHTML = kompasSvg(r.azimut);
    selSt.value = String(r.storona.ugol);
    const tochnoTxt = r.tochno
      ? `Точное направление: <b>${r.storona.ugol}°</b>`
      : `Ближайшая сторона (${r.sektorOt}°–${r.sektorDo}°)`;
    outKompas.innerHTML = `<p class="gr-glavnoe"><b>${r.storona.imya} (${r.storona.sokr})</b> – ${r.azimut}°</p>`
      + `<p>${tochnoTxt}. Напротив: <b>${r.protiv.imya} (${r.protiv.sokr})</b> – ${r.protivUgol}°.</p>`;
  }

  inpAz.addEventListener('input', () => { nachali(); obnovitKompas(inpAz.value); });
  selSt.addEventListener('change', () => {
    nachali();
    inpAz.value = selSt.value;
    obnovitKompas(selSt.value);
  });
  boxKompas.addEventListener('click', (e) => {
    const g = e.target.closest('[data-ugol]');
    if (!g) return;
    nachali();
    inpAz.value = g.dataset.ugol;
    obnovitKompas(g.dataset.ugol);
  });
  boxKompas.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const g = e.target.closest('[data-ugol]');
    if (!g) return;
    e.preventDefault();
    nachali();
    inpAz.value = g.dataset.ugol;
    obnovitKompas(g.dataset.ugol);
  });
  obnovitKompas(0);

  // Блок «Повернись»
  const povBox = $('gr-povorot-box');
  if (povBox) {
    povBox.innerHTML = `<div class="sostav">
  <div class="gr-pole">
    <label for="gr-lico">Стою лицом
      <select id="gr-lico">${STORONY.map((st) => `<option value="${st.sokr}">${st.na} (${st.sokr})</option>`).join('')}</select>
    </label>
  </div>
  <div class="sostav-otvet" id="gr-pov-otvet" role="status"></div>
</div>`;
    const selLico = $('gr-lico');
    const outPov = $('gr-pov-otvet');
    const obnovitPov = () => {
      const r = povernis(selLico.value);
      outPov.innerHTML = `<div class="gr-pov-setka">`
        + `<div><span>Впереди</span><b>${r.vperedi.imya} (${r.vperedi.sokr})</b></div>`
        + `<div><span>Справа</span><b>${r.sprava.imya} (${r.sprava.sokr})</b></div>`
        + `<div><span>Слева</span><b>${r.sleva.imya} (${r.sleva.sokr})</b></div>`
        + `<div><span>Сзади</span><b>${r.szadi.imya} (${r.szadi.sokr})</b></div>`
        + `</div>`;
    };
    selLico.addEventListener('change', () => { nachali(); obnovitPov(); });
    obnovitPov();
  }

  // Блок «Солнце сейчас»
  const sunBox = $('gr-solnce-box');
  if (sunBox) {
    sunBox.innerHTML = `<div class="sostav">
  <div class="gr-pole">
    <label for="gr-gorod">Город
      <select id="gr-gorod">${GORODA.map((g) => `<option value="${g.id}">${esc(g.imya)}</option>`).join('')}</select>
    </label>
    <label for="gr-data">Дата
      <input id="gr-data" type="date" value="2026-06-21">
    </label>
    <label for="gr-chas">Местный час (0–23)
      <input id="gr-chas" type="number" min="0" max="23" step="1" inputmode="numeric" value="12">
    </label>
  </div>
  <div class="gr-sun-itog" id="gr-sun-otvet" role="status"></div>
</div>`;
    const selGorod = $('gr-gorod');
    const inpData = $('gr-data');
    const inpChas = $('gr-chas');
    const outSun = $('gr-sun-otvet');
    const obnovitSun = () => {
      const r = solnce(selGorod.value, inpData.value, Number(inpChas.value));
      if (r.error) {
        outSun.innerHTML = `<p>${esc(r.error)}</p>`;
        return;
      }
      const vys = String(r.vysota).replace('.', ',');
      const az = String(r.azimut).replace('.', ',');
      const tenAz = String(r.tenAzimut).replace('.', ',');
      let tekst = '';
      if (r.svetlo) {
        const dlina = r.tenOtno === null
          ? 'очень длинная'
          : r.tenOtno < 0.9
            ? 'короче роста человека'
            : r.tenOtno <= 1.15
              ? 'примерно в рост человека'
              : 'длиннее роста человека';
        tekst = `<p><b>Солнце:</b> ${r.storona.imya} (${r.storona.sokr}), азимут ${az}°, высота ${vys}°.</p>`
          + `<p><b>Тень падает:</b> ${r.tenStorona.na} (${r.tenStorona.sokr}, ${tenAz}°), ${dlina}.</p>`
          + `<p class="hint">Солнечный полдень в городе ${esc(r.gorod.imya)}: примерно ${r.polden}.</p>`;
      } else {
        tekst = `<p><b>Сейчас ${r.sumerki ? 'сумерки' : 'ночь'}</b> – солнце под горизонтом (${vys}°).</p>`
          + `<p class="hint">Тень от солнца не видна. Солнечный полдень: примерно ${r.polden}.</p>`;
      }
      outSun.innerHTML = `${sunMiniSvg(r)}<div class="sostav-otvet">${tekst}</div>`;
    };
    for (const el of [selGorod, inpData, inpChas]) {
      el.addEventListener('input', () => { nachali(); obnovitSun(); });
      el.addEventListener('change', () => { nachali(); obnovitSun(); });
    }
    obnovitSun();
  }

  // Блок тренажёра
  const trBox = $('gr-trenazher-box');
  if (trBox) {
    trBox.innerHTML = `<div class="sostav">
  <div class="gr-pole">
    <label for="tr-vid">Тема
      <select id="tr-vid">${Object.entries(VIDY_TR).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
    </label>
  </div>
  <p id="tr-schet"></p>
  <div id="tr-pole"></div>
  <p id="tr-vopros"></p>
  <div id="tr-varianty"></div>
  <p id="tr-otvet" role="status"></p>
  <div id="tr-itog" hidden></div>
  <p class="sostav-knopki" id="tr-knopki"></p>
</div>`;
    let posev = 1;
    const novyy = trenazher({
      vzyat: () => seriya($('tr-vid').value, 8, posev++),
      shag: (d) => (d.k === 0 ? { pole: d.q.pole, vopros: d.q.vopros, v: d.q.v } : null),
      karta: (q) => `<p>${q.razbor}</p>`,
      imya: (q) => `${q.vopros} – <b>${q.verno}</b>`,
      nachali,
    });
    $('tr-vid').addEventListener('change', () => { nachali(); novyy(); });
  }

  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') init();

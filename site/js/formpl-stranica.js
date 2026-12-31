// Страница «Формулы площадей»: калькулятор 10 фигур, перевод единиц, площадь комнаты, тренажёр.
import { chislo, esc } from './engine/schet.js';
import { FIGURY, perevestiPloshchad, ploshchadKomnaty } from './engine/formpl.js';
import { VOPROSY_TRENAZHER } from './engine/formpl-slova.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const shagiHtml = (a) => `<ol class="sk-shagi">${a.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/* ---------- 1. Калькулятор площадей ---------- */
function zapuskKalk() {
  const selFig = $('fp-figura');
  const selSp = $('fp-sposob');
  const selEd = $('fp-ed');
  const polya = $('fp-polya');
  const otvet = $('fp-otvet');
  if (!selFig || !selSp || !polya || !otvet) return;

  const postroitSposoby = () => {
    const f = FIGURY[selFig.value];
    selSp.innerHTML = Object.entries(f.sposoby).map(([k, s]) => `<option value="${k}">${esc(s.n)}</option>`).join('');
  };

  const postroitPolya = () => {
    const s = FIGURY[selFig.value].sposoby[selSp.value];
    polya.className = `sk-polya sk-p${Math.min(4, s.polya.length)}`;
    polya.innerHTML = s.polya.map(([n, v], i) => `<label>${esc(n)} <input id="fp-p-${i + 1}" type="text" inputmode="decimal" maxlength="20" autocomplete="off" value="${esc(v)}"></label>`).join('');
  };

  const schitat = () => {
    const s = FIGURY[selFig.value].sposoby[selSp.value];
    const inputs = [...polya.querySelectorAll('input')];
    const vals = inputs.map((el) => chislo(el.value));
    if (vals.some((q) => !q)) {
      otvet.innerHTML = '<p>Впишите все размеры числами. Дробь можно писать через запятую (2,5) или через «/» (1/2).</p>';
      return;
    }
    const r = s.schet(...vals);
    if (r.oshibka) {
      otvet.innerHTML = `<p>${esc(r.oshibka)}</p>`;
      return;
    }
    const ed = selEd?.value ? ` ${esc(selEd.value)}²` : '';
    const znak = r.okrugleno ? '≈' : '=';
    const dop = !r.okrugleno && !r.tochnoe && r.chislo != null ? ` <span>≈ ${esc(String(Math.round(r.chislo * 100) / 100).replace('.', ','))}${ed}</span>` : '';
    otvet.innerHTML = `<p class="sk-itogo"><span>S ${znak}</span> <b id="fp-itog">${esc(r.slovom)}${ed}</b>${dop}</p><p class="hint">Формула: ${esc(s.formula)}</p><div class="${r.risunokSvg ? 'sk-ryadom' : ''}">${r.risunokSvg || ''}${shagiHtml(r.shagi)}</div>`;
  };

  selFig.addEventListener('change', () => { schitaem('formpl'); postroitSposoby(); postroitPolya(); schitat(); });
  selSp.addEventListener('change', () => { schitaem('formpl'); postroitPolya(); schitat(); });
  selEd?.addEventListener('change', () => { schitaem('formpl'); schitat(); });
  polya.addEventListener('input', () => { schitaem('formpl'); schitat(); });

  postroitSposoby();
  postroitPolya();
  schitat();
}

/* ---------- 2. Перевод единиц площади ---------- */
function zapuskPerevod() {
  const valEl = $('fp-per-val');
  const izEl = $('fp-per-iz');
  const vEl = $('fp-per-v');
  const otvEl = $('fp-per-otvet');
  if (!valEl || !izEl || !vEl || !otvEl) return;

  const schitat = () => {
    const q = chislo(valEl.value);
    if (!q) {
      otvEl.innerHTML = '<p>Введите число, например 5 или 2,5.</p>';
      return;
    }
    const r = perevestiPloshchad(q, izEl.value, vEl.value);
    if (r.oshibka) {
      otvEl.innerHTML = `<p>${esc(r.oshibka)}</p>`;
      return;
    }
    const stroki = r.vse.map((e) => `<tr><td>${esc(e.n)}</td><td>${esc(e.tekst)} ${esc(e.z)}</td></tr>`).join('');
    otvEl.innerHTML = `<p class="sk-itogo"><b id="fp-per-itog">${esc(r.stroka)}</b></p>${shagiHtml(r.shagi)}<div class="sk-shirokaya"><table class="sheets"><thead><tr><th>Единица</th><th>Значение</th></tr></thead><tbody>${stroki}</tbody></table></div>`;
  };

  valEl.addEventListener('input', () => { schitaem('formpl'); schitat(); });
  izEl.addEventListener('change', () => { schitaem('formpl'); schitat(); });
  vEl.addEventListener('change', () => { schitaem('formpl'); schitat(); });
  schitat();
}

/* ---------- 3. Площадь комнаты и стен ---------- */
function zapuskKomnata() {
  const ids = ['dlina', 'shirina', 'vysota', 'okna', 'okno-sh', 'okno-v', 'dveri', 'dver-sh', 'dver-v'];
  const els = Object.fromEntries(ids.map((k) => [k, $(`fp-kom-${k}`)]));
  const otvEl = $('fp-kom-otvet');
  if (!els.dlina || !otvEl) return;

  const schitat = () => {
    const read = (k, def = '0') => chislo((els[k]?.value ?? def).trim() || def);
    const data = {
      dlina: read('dlina', ''),
      shirina: read('shirina', ''),
      vysota: read('vysota', ''),
      okna: read('okna', '0'),
      oknoSh: read('okno-sh', '0'),
      oknoV: read('okno-v', '0'),
      dveri: read('dveri', '0'),
      dverSh: read('dver-sh', '0'),
      dverV: read('dver-v', '0'),
    };
    if (!data.dlina || !data.shirina || !data.vysota || Object.values(data).some((x) => !x)) {
      otvEl.innerHTML = '<p>Впишите все размеры комнаты числами. Дробную часть пишите через запятую.</p>';
      return;
    }
    const r = ploshchadKomnaty(data);
    if (r.oshibka) {
      otvEl.innerHTML = `<p>${esc(r.oshibka)}</p>`;
      return;
    }
    const polStr = r.shagi[0].split(' = ').at(-1);
    const stenStr = r.shagi.at(-1).split(' = ').at(-1);
    otvEl.innerHTML = `<p class="sk-itogo"><span>Стены без проёмов:</span> <b id="fp-kom-itog">${esc(stenStr)}</b></p><p class="hint">Пол: ${esc(polStr)}</p>${shagiHtml(r.shagi)}`;
  };

  for (const el of Object.values(els)) {
    el?.addEventListener('input', () => { schitaem('formpl'); schitat(); });
  }
  schitat();
}

/* ---------- 4. Тренажёр «Проверь себя» ---------- */
function zapuskTrenazher() {
  const naborEl = $('tr-nabor');
  const skolkoEl = $('tr-skolko');
  if (!naborEl || !skolkoEl || !$('tr-schet')) return;

  const vzyat = () => {
    const tema = naborEl.value;
    const n = Number(skolkoEl.value) || 5;
    const pool = tema === 'vse' ? VOPROSY_TRENAZHER : VOPROSY_TRENAZHER.filter((q) => q.tema === tema);
    return shuffle(pool).slice(0, n);
  };

  const tr = trenazher({
    vzyat,
    shag: ({ q, k }) => (k ? null : {
      pole: `<p class="mt-usl">${esc(q.vopros)}</p>`,
      vopros: 'Выберите верный ответ:',
      v: q.varianty.map((t, i) => ({ t: esc(t), verno: i === q.verno, h: q.podskazka })),
    }),
    karta: (q) => `<p><b>${esc(q.varianty[q.verno])}</b></p><p>${esc(q.razbor)}</p>`,
    imya: (q) => `${esc(q.vopros)} Ответ: ${esc(q.varianty[q.verno])}`,
    nachali: () => schitaem('formpl'),
  });

  naborEl.addEventListener('change', () => { schitaem('formpl'); tr(); });
  skolkoEl.addEventListener('change', () => { schitaem('formpl'); tr(); });
}

if (typeof document !== 'undefined' && $('formpl')) {
  zapuskKalk();
  zapuskPerevod();
  zapuskKomnata();
  zapuskTrenazher();
  gotovo('formpl');
}

// Таблица Менделеева: карточка элемента, поиск, две формы, молярная масса и тренажёр. Сама таблица лежит в разметке и видна без скриптов.
import { ELEMENTS, formula, poisk } from './engine/mendeleev.js';
import { GLAVNYE, PERVYE } from './engine/mendeleev-list.js';
import { trenazher } from './engine/trenazher.js';

const $ = (id) => document.getElementById(id);
const zap = (n) => String(n).replace('.', ',');

/** Свойства элемента для карточки: [что, значение]. */
export const svoystva = (e) => [
  ['Атомная масса', e.massText.replace('.', ',')], ['Период', e.period], ['Группа', e.group ? `${e.group} (${e.schoolGroup})` : e.schoolGroup], ['Что это', e.type],
  ['Электроны', e.configuration], ...(e.eo ? [['Электроотрицательность', e.eo]] : []), ...(e.so ? [['Степени окисления', e.so]] : []), ['Где встречается', e.gde],
];
export const karta = (e) => `<div class="mt-znak mt-t${e.tip}"><i>${e.number}</i><b>${e.symbol}</b></div><div class="mt-imya"><b>${e.name}</b><span>${e.latin}, читают «${e.reading}»</span></div>
<dl>${svoystva(e).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

/** Молярная масса: школьный расчёт с округлёнными массами, точное значение и доли. */
export function raschet(stroka) {
  const r = formula(stroka); let summa = 0;
  const atomy = r.atoms.map((a) => { const e = ELEMENTS[a.number - 1]; const n = Number(a.count); summa += e.massSchool * n; return { ...a, n, m: e.massSchool, v: e.massSchool * n }; });
  return { ...r, atomy: atomy.map((a) => ({ ...a, dolya: Math.round((a.v / summa) * 1000) / 10 })), summa: Math.round(summa * 10) / 10 };
}
/** Индексы вниз, коэффициент после точки остаётся строкой. */
export const krasivo = (t) => t.split('·').map((c, i) => { const k = i ? c.match(/^\d*/)[0] : ''; return k + c.slice(k.length).replace(/\d+/g, (d) => `<sub>${d}</sub>`); }).join('·');
export const otvet = (r) => `<p class="mt-m"><i>M</i>(${krasivo(r.formula)}) = <b>${zap(r.summa)} г/моль</b></p>
<p>${r.atomy.map((a) => (a.n > 1 ? `${zap(a.m)}&nbsp;·&nbsp;${a.n}` : zap(a.m))).join(' + ')} = ${zap(r.summa)}</p>
<table class="mt-doli"><thead><tr><th scope="col">Элемент</th><th scope="col">Атомов</th><th scope="col">Масса</th><th scope="col">Доля</th></tr></thead><tbody>${r.atomy.map((a) => `<tr><td><b>${a.symbol}</b> ${a.name.toLowerCase()}</td><td>${a.n}</td><td>${zap(a.v)}</td><td>${zap(a.dolya)} %</td></tr>`).join('')}</tbody></table>
<p class="hint">Массы округлены, как в школьных задачах. По точным массам выходит ${r.mass} г/моль.${r.warnings.length ? ' У радиоактивных элементов взято массовое число изотопа.' : ''}</p>`;

/** Восемь вопросов: то название по знаку, то знак по названию. */
export function voprosy(nomera, rnd = Math.random) {
  const meshok = [...nomera]; const vzyat = (m) => m.splice(Math.floor(rnd() * m.length), 1)[0];
  return Array.from({ length: 8 }, (_, i) => {
    const e = ELEMENTS[vzyat(meshok) - 1]; const po = i % 2 === 0;
    // Обманки похожи: сначала знаки на ту же букву, потом любые.
    const rest = nomera.filter((n) => n !== e.number).map((n) => ELEMENTS[n - 1]); const pohozhi = rest.filter((q) => q.symbol[0] === e.symbol[0]); const obman = [];
    while (obman.length < 3) { const iz = pohozhi.length ? pohozhi : rest; const q = iz.splice(Math.floor(rnd() * iz.length), 1)[0]; if (!obman.includes(q)) obman.push(q); }
    const v = [e, ...obman]; for (let k = 3; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [v[k], v[j]] = [v[j], v[k]]; }
    return { e, po, v };
  });
}

if (typeof document !== 'undefined' && $('mendeleev')) {
  let nachato = false;
  const nachali = () => { if (!nachato) { nachato = true; import('./stats.js').then((m) => m.goal('play', { igra: 'mendeleev' })).catch(() => {}); } };
  const T = $('mendeleev'); const kn = [...T.querySelectorAll('.mt-el')];
  const pokazat = (n) => { $('mt-karta').innerHTML = karta(ELEMENTS[n - 1]); for (const b of kn) b.setAttribute('aria-pressed', b.dataset.n === String(n)); };
  for (const b of kn) b.addEventListener('click', () => { nachali(); pokazat(Number(b.dataset.n)); });
  $('mt-forma').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; nachali(); T.classList.remove('dlin', 'kor'); T.classList.add(b.dataset.f); forma(); });
  const forma = () => { const kor = T.classList.contains('kor') || (!T.classList.contains('dlin') && matchMedia('(max-width: 640px)').matches); for (const b of $('mt-forma').children) b.setAttribute('aria-pressed', String((b.dataset.f === 'kor') === kor)); };
  forma();
  $('mt-poisk').addEventListener('input', (e) => {
    nachali(); const q = e.target.value.trim(); const n = q ? poisk(q).map((x) => x.number) : []; T.classList.toggle('ishchem', Boolean(q));
    for (const b of kn) b.classList.toggle('nashli', n.includes(Number(b.dataset.n)));
    $('mt-skolko').textContent = !q ? '' : n.length === 1 ? ELEMENTS[n[0] - 1].name : n.length ? `Нашлось: ${n.length}` : 'Такого элемента нет'; if (n.length) pokazat(n[0]);
  });

  const F = $('mt-massa'); F.innerHTML = '<form class="sostav"><label>Формула вещества <input id="mt-formula" type="text" value="Ca(OH)2" maxlength="60" autocomplete="off" autocapitalize="none" spellcheck="false"></label><p class="sostav-knopki" id="mt-primery"></p><div class="sostav-otvet" id="mt-otvet" role="status"></div></form>';
  $('mt-primery').innerHTML = ['H2O', 'H2SO4', 'Al2(SO4)3', 'CuSO4·5H2O'].map((t) => `<button type="button" class="btn" data-t="${t}">${krasivo(t)}</button>`).join(' ');
  const schitat = () => { const t = $('mt-formula').value.replace(/\s/g, '').replace(/\*/g, '·'); try { $('mt-otvet').innerHTML = t ? otvet(raschet(t)) : '<p class="hint">Введите формулу латинскими буквами, например H2O.</p>'; } catch (e) { $('mt-otvet').innerHTML = `<p class="hint">${/[а-яё]/i.test(t) ? 'Похоже, в формуле русские буквы. Переключите клавиатуру на английскую.' : e.message}</p>`; } };
  F.firstChild.addEventListener('submit', (e) => e.preventDefault());
  F.addEventListener('input', () => { nachali(); schitat(); });
  $('mt-primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { nachali(); $('mt-formula').value = b.dataset.t; schitat(); } });
  schitat(); F.dataset.gotovo = '1';

  $('mt-tr').innerHTML = `<div class="sostav"><label>Какие элементы <select id="mt-kakie"><option value="20">первые 20</option><option value="40">40 главных</option><option value="118">все 118</option></select></label>
<p id="tr-schet"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" hidden></div><p id="tr-knopki" class="sostav-knopki"></p></div>`;
  const nabor = () => ({ 20: PERVYE, 40: GLAVNYE, 118: ELEMENTS.map((e) => e.number) })[$('mt-kakie').value];
  const novye = trenazher({
    vzyat: () => voprosy(nabor()),
    shag: (d) => (d.k ? null : { pole: `<b class="mt-krupno">${d.q.po ? d.q.e.symbol : d.q.e.name}</b>`, vopros: d.q.po ? 'Какой это элемент?' : 'Какой у него знак?', v: d.q.v.map((e) => ({ t: d.q.po ? e.name : e.symbol, verno: e === d.q.e, h: `${e.symbol} – ${e.name.toLowerCase()}.` })) }),
    karta: (q) => `<p><b>${q.e.symbol} – ${q.e.name.toLowerCase()}</b>, № ${q.e.number}, читают «${q.e.reading}»</p>`, imya: (q) => `${q.e.symbol} – ${q.e.name.toLowerCase()}`, nachali,
  });
  $('mt-kakie').addEventListener('change', () => { nachali(); novye(); });
  $('mt-tr').dataset.gotovo = '1';
}

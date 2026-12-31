// Страница «Анализ стихотворения»: помощник (строфы, рифма, ударения, черновик, PDF) и тренажёр.
import {
  PLANY, RAZBOR_BY_ID, RAZBORY, TREN_RAZMER, TREN_SREDSTVO, TREN_TEMA,
  chislom, opredelitRazmer, opredelitRifmu, razbitStih, slogiStroki, slogovOtDo, sobratChernovik, stranicyPdf,
} from './engine/stih.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const el = (id) => document.getElementById(`st-${id}`);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Помощник ---------- */
const NACHALO = 'pushkin-zimnee-utro';
const STROK_S_UDARENIEM = 4;
// Ударения уже расставлены только в стихотворении, которое открыто сразу: на нём видно, как всё работает.
const GOTOVYE = { [NACHALO]: [[1, 3, 5, 7], [1, 3, 5, 7], [1, 3, 7], [1, 3, 5, 7]] };
let vybran = NACHALO;
let udareniya = [];
const otvety = {}; // ответы сохраняются, даже если переключить план

const plan = () => (el('plan-klass').value === '5-6' ? PLANY.m56 : PLANY.s79);

function narisovatPlan() {
  el('plan-polya').innerHTML = plan().map(([punkt, chto, nachalo], i) => `
      <div class="stih-punkt">
        <label for="st-p${i}"><b>${i + 1}. ${esc(punkt)}.</b> ${esc(chto)}</label>
        <span class="hint">Можно начать так: ${esc(nachalo)}</span>
        <textarea id="st-p${i}" class="stih-otvet" data-punkt="${esc(punkt)}" rows="2" maxlength="900">${esc(otvety[punkt])}</textarea>
      </div>`).join('');
}

function narisovatSlogi(stroki) {
  el('udareniya').innerHTML = stroki.length
    ? stroki.map((s, li) => `<div class="stih-slog-stroka"><span class="stih-nomer">${li + 1}.</span><div class="stih-slogi">${slogiStroki(s).map((q) => {
      const on = udareniya[li]?.has(q.index);
      return `<button type="button" class="stih-slog${on ? ' stih-ud' : ''}" data-l="${li}" data-i="${q.index}" aria-pressed="${Boolean(on)}">${esc(q.tekst.trim())}</button>`;
    }).join('')}</div></div>`).join('')
    : '<p class="hint">Вставьте стихотворение, и здесь появятся слоги первых строк.</p>';
}

function sobrat() {
  const { strofy, stroki } = razbitStih(el('tekst').value);
  const rb = RAZBOR_BY_ID[vybran];
  const rifma = rb ? { tip: rb.rifma, shema: rb.shemy[0].length > 6 ? '' : rb.shemy[0], poyasnenie: '' } : opredelitRifmu(strofy);
  const pervye = stroki.slice(0, STROK_S_UDARENIEM);
  const razmer = opredelitRazmer(pervye.map((s, li) => ({ slogov: slogiStroki(s).length, udarnye: [...(udareniya[li] ?? [])] })), stroki.map((s) => slogiStroki(s).length));
  return {
    strofy, stroki, rifma, razmer, pervye, otryvok: Boolean(rb && !rb.polnyy),
    nazvanie: rb ? rb.nazvanie : el('svoe-nazvanie').value.trim(),
    avtor: rb ? rb.avtor : el('svoy-avtor').value.trim(),
    otvety: plan().map(([punkt]) => [punkt, otvety[punkt] ?? '']),
  };
}

function obnovit() {
  const d = sobrat();
  el('svoy-tekst').hidden = Boolean(RAZBOR_BY_ID[vybran]);
  const shema = d.rifma.shema && !d.rifma.tip.includes(d.rifma.shema) ? ` (${d.rifma.shema})` : '';
  el('svodka').innerHTML = d.stroki.length ? `
      <p>${d.otryvok ? 'Отрывок: ' : ''}<b>${chislom(d.strofy.length, 'строфа', 'строфы', 'строф')}, ${chislom(d.stroki.length, 'строка', 'строки', 'строк')}</b>, слогов в строке: ${slogovOtDo(d.stroki)}.</p>
      <p><b>Рифмовка:</b> ${esc(d.rifma.tip)}${esc(shema)}. <span class="hint">${esc(d.rifma.poyasnenie)}</span></p>
      <p><b>Размер по отметкам:</b> <span class="stih-razmer-otv">${esc(d.razmer.polnoe)}</span>. <span class="hint">${esc(d.razmer.poyasnenie)}</span></p>`
    : '<p>Вставьте стихотворение в поле выше.</p>';
  const ch = sobratChernovik(d);
  el('chernovik').textContent = ch.tekst || 'Здесь появится черновик.';
  el('slov').textContent = `Слов: ${ch.slov}`;
  return d;
}

function podstavit(id) {
  vybran = id;
  const rb = RAZBOR_BY_ID[id];
  el('tekst').value = rb ? rb.stroki.join('\n') : '';
  el('svoe-nazvanie').value = rb ? rb.nazvanie : '';
  el('svoy-avtor').value = rb ? rb.avtor : '';
  udareniya = (GOTOVYE[id] ?? []).map((a) => new Set(a));
  narisovatSlogi(obnovit().pervye);
}

async function skachatPdf() {
  const [knopka, st] = [el('pdf'), el('pdf-status')];
  knopka.disabled = true;
  st.textContent = 'Собираем лист…';
  try {
    const shrift = async (vid) => { const r = await fetch(`../../fonts/PTSans-${vid}.ttf`); if (!r.ok) throw new Error('шрифт'); return new Uint8Array(await r.arrayBuffer()); };
    const d = sobrat();
    const [{ listyPdf }, { savePdf }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), import('./save-pdf.js'), shrift('Regular'), shrift('Bold')]);
    savePdf(await listyPdf(stranicyPdf(d), shrifty, d.nazvanie || 'Анализ стихотворения'), 'analiz-stihotvoreniya.pdf', knopka);
    st.textContent = 'Готово.';
  } catch {
    st.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз или скачайте готовый бланк ниже.';
  } finally {
    knopka.disabled = false;
  }
}

/* ---------- Тренажёр ---------- */
const V_RAZMERY = ['ямб', 'хорей', 'дактиль', 'амфибрахий', 'анапест'];
const REZHIMY = {
  razmer: { zad: TREN_RAZMER.map((q) => ({ ...q, varianty: V_RAZMERY, otvet: V_RAZMERY.indexOf(q.otvet) })), vopros: () => 'Каким размером написана строка?' },
  sredstvo: { zad: TREN_SREDSTVO, vopros: (q) => `Какой приём создают слова «${esc(q.slova)}»?` },
  tema: { zad: TREN_TEMA, vopros: () => 'О чём это стихотворение прежде всего?' },
};
let nomer = 0; let verno = 0; let resheno = 0; let otvecheno = false;
const rezhim = () => REZHIMY[el('tren-rezhim').value];

function schet() {
  const n = rezhim().zad.length;
  el('tren-schet').textContent = `Задание ${nomer + 1} из ${n}${resheno ? `. Верно: ${verno} из ${resheno}` : ''}`;
}
function narisovatTren() {
  const { zad, vopros } = rezhim();
  const q = zad[nomer];
  otvecheno = false;
  el('tren-vopros').innerHTML = `<p>${vopros(q)}</p><p class="stih-tr-citata">${esc(q.stroka ?? q.nazvanie)}</p><p class="hint">${esc(q.avtor)}</p>`;
  el('tren-varianty').innerHTML = q.varianty.map((v, i) => `<button type="button" class="btn stih-var" data-i="${i}">${esc(v)}</button>`).join('');
  el('tren-podskazka').hidden = true;
  el('tren-otvet').textContent = '';
  el('tren-dalshe').textContent = nomer + 1 < zad.length ? 'Следующее задание' : 'Начать сначала';
  schet();
}
function otvetit(btn) {
  if (otvecheno) return;
  const q = rezhim().zad[nomer];
  const da = Number(btn.dataset.i) === q.otvet;
  otvecheno = true;
  resheno += 1;
  if (da) verno += 1;
  for (const b of el('tren-varianty').children) {
    b.disabled = true;
    if (Number(b.dataset.i) === q.otvet) b.classList.add('stih-verno');
  }
  if (!da) btn.classList.add('stih-mimo');
  el('tren-otvet').innerHTML = `<b class="${da ? 'stih-da' : 'stih-net'}">${da ? 'Верно!' : `Нет, верный ответ: ${esc(q.varianty[q.otvet])}.`}</b> ${esc(q.poyasnenie)}`;
  schet();
}
const snachala = () => { nomer = 0; verno = 0; resheno = 0; narisovatTren(); };

if (document.getElementById('stih')) {
  el('stih-vybor').innerHTML = `${RAZBORY.map((r) => `<option value="${r.id}">${esc(r.avtor)} – ${esc(r.nazvanie)}${r.polnyy ? '' : ' (отрывок)'}</option>`).join('')}<option value="svoy">Свой текст</option>`;
  el('stih-vybor').value = NACHALO;

  document.getElementById('stih').addEventListener('input', () => schitaem('stih'));
  document.getElementById('stih').addEventListener('click', (e) => { if (e.target.closest('button')) schitaem('stih'); });

  el('stih-vybor').onchange = () => podstavit(el('stih-vybor').value);
  el('tekst').oninput = () => {
    vybran = 'svoy';
    el('stih-vybor').value = 'svoy';
    udareniya = [];
    narisovatSlogi(obnovit().pervye);
  };
  el('svoe-nazvanie').oninput = obnovit;
  el('svoy-avtor').oninput = obnovit;
  el('plan-klass').onchange = () => { narisovatPlan(); obnovit(); };
  el('plan-polya').oninput = (e) => { otvety[e.target.dataset.punkt] = e.target.value; obnovit(); };
  el('udareniya').onclick = (e) => {
    const b = e.target.closest('.stih-slog');
    if (!b) return;
    const [l, i] = [Number(b.dataset.l), Number(b.dataset.i)];
    udareniya[l] ??= new Set();
    const on = !udareniya[l].delete(i);
    if (on) udareniya[l].add(i);
    b.classList.toggle('stih-ud', on);
    b.setAttribute('aria-pressed', String(on));
    obnovit();
  };
  el('ochistit-udar').onclick = () => { udareniya = []; narisovatSlogi(obnovit().pervye); };
  el('pdf').onclick = skachatPdf;

  el('tren-rezhim').onchange = snachala;
  el('tren-varianty').onclick = (e) => { const b = e.target.closest('.stih-var'); if (b) otvetit(b); };
  el('tren-btn-podsk').onclick = () => { el('tren-podskazka').textContent = `Подсказка: ${rezhim().zad[nomer].podskazka}`; el('tren-podskazka').hidden = false; };
  el('tren-dalshe').onclick = () => { if (nomer + 1 < rezhim().zad.length) { nomer += 1; narisovatTren(); } else snachala(); };

  narisovatPlan();
  podstavit(NACHALO);
  narisovatTren();
  gotovo('stih');
}

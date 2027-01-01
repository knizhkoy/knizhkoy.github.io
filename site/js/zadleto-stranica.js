// Страницы «Задания на лето»: общая (своя тетрадь и трекер) и страницы классов 1–4 (проверка ответов и тетрадь).
import { dniKlassa, proveritOtvet, skl } from './engine/zadleto.js';
import { PREDMETY, sobratTetrad } from './engine/zadleto-list.js';
import { shrift } from './engine/holst.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('zadleto');
const el = (id) => document.getElementById(`xl-${id}`);
const listov = (n) => `${n} ${skl(n, 'лист', 'листа', 'листов')}`;

async function skachat(opts) {
  const btn = el('pdf-btn');
  const status = el('pdf-status');
  schitaem('zadleto');
  btn.disabled = true;
  status.textContent = 'Собираем листы…';
  try {
    const { klass, nedeli, listy } = sobratTetrad(opts);
    const [{ listyPdf }, { savePdf }, r, b] = await Promise.all([import('./engine/list-pdf.js'), import('./save-pdf.js'), shrift('Regular'), shrift('Bold')]);
    const bytes = await listyPdf(listy, [new Uint8Array(r), new Uint8Array(b)], `Задания на лето после ${klass} класса`);
    await savePdf(bytes, `leto-posle-${klass}-klassa${nedeli.length === 1 ? `-nedelya-${nedeli[0]}` : ''}.pdf`, btn);
    status.textContent = `PDF готов: ${listov(listy.length)}.`;
  } catch {
    status.textContent = 'Не удалось собрать PDF. Попробуйте ещё раз или скачайте готовые листы ниже.';
  } finally {
    btn.disabled = false;
  }
}

function obshchaya() {
  const otmecheno = (name) => [...root.querySelectorAll(`input[name="${name}"]:checked`)].map((x) => x.value);
  const vybor = () => ({ klass: Number(el('klass').value), nedeli: otmecheno('xl-ned').map(Number), predmety: otmecheno('xl-pred') });
  const itog = () => {
    const t = sobratTetrad(vybor());
    el('pdf-btn').disabled = !t.listy.length;
    el('pdf-status').textContent = '';
    if (!t.listy.length) { el('itog').textContent = t.nedeli.length ? 'Отметьте хотя бы один предмет.' : 'Отметьте хотя бы одну неделю.'; return; }
    el('itog').textContent = `После ${t.klass} класса: ${listov(t.listy.length)}${t.otvety.length ? `, из них с ответами – ${t.otvety.length}` : ''}.`;
  };
  const schet = () => {
    const n = el('treker').querySelectorAll('input:checked').length;
    el('treker').querySelectorAll('label').forEach((l) => l.classList.toggle('ltzd-done', l.querySelector('input').checked));
    el('treker-schet').textContent = `Сделано дней: ${n} из 40${n === 40 ? '. Лето удалось – распечатайте грамоту!' : ''}`;
  };
  el('sborshchik').addEventListener('change', () => { schitaem('zadleto'); itog(); });
  el('treker').addEventListener('change', () => { schitaem('zadleto'); schet(); });
  el('treker-sbros').addEventListener('click', () => { el('treker').querySelectorAll('input').forEach((x) => { x.checked = false; }); schet(); });
  el('pdf-btn').addEventListener('click', () => skachat(vybor()));
  itog();
  schet();
}

function stranicaKlassa(klass) {
  const dni = dniKlassa(klass);
  const den = () => dni[Number(el('den').value) - 1];
  const zadanie = () => den()[el('predmet').value];
  const abzac = (zhirno, t, posle = '') => {
    const p = document.createElement('p');
    const b = document.createElement('b');
    b.textContent = zhirno;
    p.append(...(posle ? [t, b, posle] : [b, t]));
    return p;
  };
  const status = (t, vid = '') => { el('status').textContent = t; el('status').className = `ltzd-status ${vid}`.trim(); };
  const razbor = () => {
    const z = zadanie();
    el('razbor').replaceChildren(abzac(z.otvet, 'Ответ: ', `. ${z.poyasnenie}`));
    el('razbor').hidden = false;
  };
  const pokazat = () => {
    el('vopros').replaceChildren(abzac(`День ${den().den}.`, ` ${zadanie().vopros}`));
    el('otvet').value = '';
    el('podskazka').hidden = true;
    el('razbor').hidden = true;
    el('dalshe').disabled = den().den === 40;
    status('');
  };
  const proverit = () => {
    schitaem('zadleto');
    if (!el('otvet').value.trim()) { status('Сначала впишите ответ.', 'ltzd-err'); return; }
    if (proveritOtvet(zadanie().varianty, el('otvet').value)) { status('Верно!', 'ltzd-ok'); razbor(); } else { el('razbor').hidden = true; status('Пока не сошлось. Откройте подсказку и попробуйте ещё раз.', 'ltzd-err'); }
  };
  for (const id of ['den', 'predmet']) el(id).addEventListener('change', () => { schitaem('zadleto'); pokazat(); });
  el('proverit').addEventListener('click', proverit);
  el('otvet').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); proverit(); } });
  el('podskazka-btn').addEventListener('click', () => { schitaem('zadleto'); el('podskazka').textContent = `Подсказка. ${zadanie().podskazka}`; el('podskazka').hidden = false; });
  el('razbor-btn').addEventListener('click', () => { schitaem('zadleto'); status(''); razbor(); });
  el('dalshe').addEventListener('click', () => { schitaem('zadleto'); el('den').value = String(Math.min(40, den().den + 1)); pokazat(); });
  el('pdf-ned').addEventListener('change', () => { el('pdf-status').textContent = ''; });
  el('pdf-btn').addEventListener('click', () => {
    const w = Number(el('pdf-ned').value);
    skachat({ klass, nedeli: w ? [w] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], predmety: PREDMETY });
  });
  pokazat();
}

if (root) {
  const klass = Number(root.dataset.klass);
  if (klass) stranicaKlassa(klass); else obshchaya();
  gotovo('zadleto');
}

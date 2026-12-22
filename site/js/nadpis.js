// Своя надпись из букв для вырезания: листы видны сразу, PDF собирается в браузере.
import { figury, ochistit, raskladka, vSvg } from './engine/nadpis.js';
import { naList } from './figury-pdf.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';
import { plural, sheetsWord } from './words.js';
import { posterPlans } from './engine/layouts.js';

const form = document.getElementById('nadpis');
const view = document.getElementById('nadpis-view');
const itog = document.getElementById('nadpis-itog');
const button = form.querySelector('[type="submit"]');
const val = (n) => form.elements[n].value;
const POKAZAT = 6; // больше листов на экране ни к чему
const nabory = {};
const nabor = async (n) => (nabory[n] ??= (await import(`./engine/bukvy-${n}.js`)).default);
let gotovo = { listy: [] };
const planNa4 = ({ W, H }) => posterPlans(W, H).find((p) => p.sheetCount === 4);

async function risuj() {
  const nach = val('shrift');
  const bukvy = await nabor(nach);
  if (nach !== val('shrift')) return; // пока буквы грузились, выбрали другие
  const flagi = val('vid') === 'flazhki';
  const plakat = !flagi && val('vysota') === 'plakat'; // каждая буква из четырёх листов
  const o = { vysota: plakat ? 200 : Number(val(flagi ? 'flagov' : 'vysota')), poOdnoy: plakat, vid: val('vid'), cvet: val('cvet'), uzor: val('uzor') };
  const [stroka, vse] = ochistit(val('tekst'), bukvy);
  const { listy, vysota } = raskladka(stroka, bukvy, o);
  gotovo = { listy: listy.map((l) => ({ ...l, chto: figury(l, bukvy, o) })), stroka, o, plakat };
  form.elements.flagov.closest('label').hidden = !flagi;
  form.elements.vysota.closest('label').hidden = flagi;
  form.elements.uzor.closest('label').hidden = o.vid !== 'uzor';
  form.elements.cvet.closest('label').hidden = o.vid === 'kontur' || o.vid === 'trafaret';
  view.classList.toggle('lezha', listy[0]?.W > 210);
  view.innerHTML = gotovo.listy.slice(0, POKAZAT).map((l, i) => `<svg viewBox="0 0 ${l.W} ${l.H}" role="img" aria-label="Лист ${i + 1}">${vSvg(l.chto)}</svg>`).join('');
  const plan = plakat && listy.length && planNa4(listy[0]);
  const sm = String(Math.round(vysota * (plan ? plan.w / listy[0].W : 1)) / 10).replace('.', ',');
  const chto = /^[\d ]+$/.test(stroka) ? 'цифры' : 'буквы';
  itog.textContent = !stroka ? 'Напишите слово или число.' : flagi ? `Выйдет ${plural([...stroka].length, 'флажок', 'флажка', 'флажков')} на ${listy.length > 1 ? `${listy.length} листах` : 'одном листе'} А4.` : plakat ? `Выйдет ${sheetsWord(listy.length * 4)} А4: каждый знак склеивается из четырёх, высота ${sm} см.` : `Выйдет ${sheetsWord(listy.length)} А4, ${chto} высотой ${sm} см.`;
  itog.textContent += !stroka ? '' : `${listy.length > POKAZAT ? ` На экране первые ${POKAZAT}.` : ''}${vse ? '' : ' Вошли буквы, цифры и знаки - ! ? , . + = ♥ ★, остальное пропущено.'}`;
  button.disabled = !listy.length;
}

/** Те же фигуры в PDF. */
async function build() {
  const L = await import('pdf-lib');
  const doc = await L.PDFDocument.create();
  doc.setTitle(`Буквы для вырезания: ${gotovo.stroka}`);
  for (const l of gotovo.listy) naList(L, doc, l);
  const bytes = await doc.save();
  if (!gotovo.plakat) return bytes;
  const { composePoster } = await import('./engine/compose.js');
  const out = await L.PDFDocument.create();
  out.setTitle(`Большие буквы: ${gotovo.stroka}`);
  for (const [i, l] of gotovo.listy.entries()) {
    const chast = await L.PDFDocument.load((await composePoster(bytes, planNa4(l), i)).bytes);
    for (const p of await out.copyPages(chast, chast.getPageIndices())) out.addPage(p);
  }
  return out.save();
}

let zhdat;
form.addEventListener('input', () => { clearTimeout(zhdat); zhdat = setTimeout(risuj, 80); });
form.addEventListener('change', risuj);
form.addEventListener('click', ({ target }) => {
  const { slovo, znak } = target.dataset;
  const pole = form.elements.tekst;
  if (slovo) pole.value = slovo;
  if (znak) pole.setRangeText(znak, pole.selectionStart, pole.selectionEnd, 'end');
  if (slovo || znak) risuj();
});
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  button.disabled = true;
  try {
    savePdf(await build(), `${gotovo.stroka.replace(/[\\/:*?"<>|]/g, '').trim() || 'Надпись'}.pdf`, form);
    goal('download', { mode: 'nadpis', kind: `${gotovo.o.vid}-${val('shrift')}`, pages: gotovo.listy.length * (gotovo.plakat ? 4 : 1) }); // само слово в статистику не передаём
  } catch {
    itog.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
risuj();

// Свой цветок для вырезания: лепестки, слои и размер выбирают на странице, листы видны сразу, PDF собирается в браузере.
import { figury, razlozhit, sobrannyy } from './engine/cvetok.js';
import { adres, vSvg } from './engine/nadpis.js';
import { naList } from './figury-pdf.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';
import { plural, sheetsWord } from './words.js';

const form = document.getElementById('cvetok');
const view = document.getElementById('cvetok-view');
const itog = document.getElementById('cvetok-itog');
const button = form.querySelector('[type="submit"]');
const val = (n) => form.elements[n].value;
let gotovo;

function risuj() {
  const o = { n: Number(val('n')), forma: val('forma'), D: Number(val('D')), sloyov: Number(val('sloyov')), vid: val('vid'), cvet: val('cvet') };
  const { lepestki, listy, shtuk } = razlozhit(o);
  gotovo = { o, listy: listy.map((l) => ({ ...l, chto: figury(l, lepestki, o) })) };
  form.elements.cvet.closest('label').hidden = o.vid !== 'cvet';
  // У цветка из слоёв первой идёт картинка «так получится»
  const obrazec = o.sloyov > 1 ? `<figure><svg viewBox="0 0 100 100" role="img" aria-label="Цветок в сборе">${vSvg(figury(sobrannyy(o), lepestki, { ...o, vid: o.vid === 'kontur' ? 'chb' : o.vid }))}</svg><figcaption>так получится</figcaption></figure>` : '';
  view.innerHTML = obrazec + gotovo.listy.map((l, i) => `<svg viewBox="0 0 ${l.W} ${l.H}" role="img" aria-label="Лист ${i + 1}">${vSvg(l.chto)}</svg>`).join('');
  const cvetkov = plural(shtuk, 'цветок', 'цветка', 'цветков');
  const na = listy.length > 1 ? sheetsWord(listy.length) : 'один лист';
  itog.textContent = o.sloyov > 1 ? `Выйдет ${cvetkov}, ${na} А4. Слои вырежьте и склейте стопкой, лепестки подогните вверх.` : `Выйдет ${cvetkov} на листе А4.`;
}

async function build() {
  const [L, { default: bukvy }] = await Promise.all([import('pdf-lib'), import('./engine/bukvy-kruglye.js')]);
  const doc = await L.PDFDocument.create();
  doc.setTitle(`Шаблон цветка: ${plural(gotovo.o.n, 'лепесток', 'лепестка', 'лепестков')}`);
  for (const l of gotovo.listy) naList(L, doc, { ...l, chto: [...l.chto, ...adres(bukvy, l.W, l.H)] });
  return doc.save();
}

form.addEventListener('change', risuj);
form.addEventListener('click', ({ target }) => {
  if (!target.dataset.cvetok) return;
  for (const [k, v] of new URLSearchParams(target.dataset.cvetok)) form.elements[k].value = v;
  risuj();
});
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  button.disabled = true;
  const { n, forma, sloyov, D } = gotovo.o;
  try {
    savePdf(await build(), `Цветок, ${plural(n, 'лепесток', 'лепестка', 'лепестков')}.pdf`, form);
    goal('download', { mode: 'cvetok', kind: `${forma}-${n}-${sloyov}`, pages: gotovo.listy.length });
  } catch {
    itog.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
risuj();

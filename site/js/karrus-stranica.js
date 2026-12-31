// Страницы «Карточки по русскому языку, 2, 3 и 4 класс»:
// подбор карточек, предпросмотр, скачивание PDF с ответами и режим «Решать на экране».
import {
  analizTrenazhera,
  esc,
  novyyTrenazher,
  proveritOtvet,
  skl,
  sobratKartochki,
  sobratListy,
  temyKlassa,
} from './engine/karrus.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('karrus');
if (root) {
  const klass = Number(root.dataset.klass) || 3;
  const el = (id) => document.getElementById(`kj-${id}`);
  const temy = temyKlassa(klass);

  let partiya = 1;
  let trZad = [];
  let trIdx = 0;
  let trZapisi = [];

  const tekTema = () => el('tema').value;
  const tekVid = () => el('vid').value;
  const tekVar = () => Number(el('var').value) || 4;

  // Загрузить шрифт PT Sans как Uint8Array
  async function zagruzitShrift(vid) {
    const r = await fetch(`../../fonts/PTSans-${vid}.ttf`);
    if (!r.ok) throw new Error('Не удалось загрузить шрифт для PDF.');
    return new Uint8Array(await r.arrayBuffer());
  }

  async function skachatPdf(sOtvety) {
    const btn = sOtvety ? el('pdf-otv') : el('pdf');
    const st = el('pdf-status');
    const starText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Готовим PDF…';
    if (st) st.textContent = 'Собираем листы А4 в PDF…';
    try {
      const [{ listyPdf }, { savePdf }, reg, bold] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./save-pdf.js'),
        zagruzitShrift('Regular'),
        zagruzitShrift('Bold'),
      ]);
      const pages = sobratListy(klass, tekTema(), tekVid(), tekVar(), partiya, sOtvety);
      const nazv = sOtvety
        ? `Карточки, ${klass} класс: ответы`
        : `Карточки по русскому языку, ${klass} класс`;
      const bytes = await listyPdf(pages, [reg, bold], nazv);
      const imya = `kartochki-${klass}-klass-${tekTema()}${sOtvety ? '-otvety' : ''}.pdf`;
      savePdf(bytes, imya, btn);
      if (st) st.textContent = `Готово: ${pages.length} ${skl(pages.length, 'лист', 'листа', 'листов')} А4.`;
    } catch (e) {
      if (st) st.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз или используйте готовые листы ниже.';
    } finally {
      btn.disabled = false;
      btn.textContent = starText;
    }
  }

  // Предпросмотр карточек
  function pokazatKartochki() {
    const nabor = sobratKartochki(klass, tekTema(), tekVid(), tekVar(), partiya);
    const out = el('preview');
    if (!out) return;
    const vidPod = nabor.vid === '4' ? '4 карточки на листе' : nabor.vid === '2' ? '2 карточки на листе' : '1 большая карточка';
    const html = [
      `<p class="krrs-meta">Партия №\u00a0${nabor.partiya} · ${esc(nabor.temaNazv)} · ${vidPod} · ${nabor.variantov} ${skl(nabor.variantov, 'вариант', 'варианта', 'вариантов')}</p>`,
      `<div class="krrs-setka krrs-vid-${nabor.vid}">`,
      ...nabor.kartochki.map((k) => (
        `<article class="krrs-karta">`
        + `<header class="krrs-karta-gl"><b>№\u00a0${k.variant}</b><span>${esc(k.temaNazv)}</span></header>`
        + `<p class="krrs-imya">Имя: ________________</p>`
        + `<ol class="krrs-spisok">${k.zadaniya.map((z) => `<li>${esc(z.q)}</li>`).join('')}</ol>`
        + `<details class="krrs-otv-skryto"><summary>Показать ответы к карточке №\u00a0${k.variant}</summary>`
        + `<ol>${k.zadaniya.map((z) => `<li><b>${esc(z.otvet)}</b>${z.prov ? ` (${esc(z.prov)})` : ''}</li>`).join('')}</ol>`
        + `</details>`
        + `</article>`
      )),
      `</div>`,
    ].join('');
    out.innerHTML = html;
  }

  // Тренажёр «Решать на экране» (8 заданий)
  function nachatTrenazher() {
    trZad = novyyTrenazher(klass, tekTema(), partiya + 100);
    trIdx = 0;
    trZapisi = [];
    pokazatVopros();
  }

  function pokazatVopros() {
    const box = el('tr-box');
    if (!box) return;
    if (trIdx >= trZad.length) {
      const it = analizTrenazhera(trZapisi);
      const povt = it.povtorit.length
        ? `<p>Стоит повторить: <b>${it.povtorit.map(esc).join(', ')}</b>.</p>`
        : '<p>Ошибок нет. Можно переходить к следующей теме или печатать карточки.</p>';
      box.innerHTML = (
        `<p class="sk-itogo">${esc(it.soobshchenie)}</p>`
        + povt
        + `<p class="krrs-knopki"><button type="button" class="btn primary" id="kj-tr-esche">Решать ещё 8 заданий</button></p>`
      );
      el('tr-esche').onclick = () => {
        schitaem('karrus');
        partiya++;
        nachatTrenazher();
      };
      return;
    }

    const z = trZad[trIdx];
    box.innerHTML = (
      `<p class="krrs-tr-schet">Задание ${trIdx + 1} из ${trZad.length} · ${esc(z.temaNazv)}</p>`
      + `<p class="krrs-tr-vopros">${esc(z.q)}</p>`
      + `<form id="kj-tr-form" class="krrs-tr-form" autocomplete="off">`
      + `<label for="kj-tr-input">Ваш ответ</label>`
      + `<input id="kj-tr-input" type="text" maxlength="80" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Введите букву или слово">`
      + `<div class="krrs-knopki">`
      + `<button type="submit" class="btn primary">Проверить</button>`
      + `<button type="button" class="btn" id="kj-tr-podsk">Подсказка</button>`
      + `</div>`
      + `</form>`
      + `<div id="kj-tr-razbor" class="krrs-razbor" hidden></div>`
    );

    const inp = el('tr-input');
    const raz = el('tr-razbor');
    let otvecheno = false;

    el('tr-podsk').onclick = () => {
      schitaem('karrus');
      if (!otvecheno) {
        raz.hidden = false;
        raz.className = 'krrs-razbor krrs-podsk';
        raz.innerHTML = `<p><b>Подсказка:</b> ${esc(z.podskazka)}.</p>`;
      }
    };

    el('tr-form').onsubmit = (e) => {
      e.preventDefault();
      if (otvecheno) {
        trIdx++;
        pokazatVopros();
        return;
      }
      const val = inp.value;
      const r = proveritOtvet(z, val);
      if (r.pusto) {
        raz.hidden = false;
        raz.className = 'krrs-razbor krrs-net';
        raz.innerHTML = '<p>Сначала впишите ответ в поле.</p>';
        return;
      }
      schitaem('karrus');
      otvecheno = true;
      trZapisi.push({ verno: r.verno, temaNazv: z.temaNazv });
      raz.hidden = false;
      raz.className = `krrs-razbor ${r.verno ? 'krrs-da' : 'krrs-net'}`;
      raz.innerHTML = (
        `<p><b>${r.verno ? 'Верно!' : 'Пока неверно.'}</b> Верный ответ: <b>${esc(z.otvet)}</b>${z.prov ? ` (${esc(z.prov)})` : ''}.</p>`
        + `<p><b>Правило:</b> ${esc(z.pravilo)}</p>`
        + `<p><button type="button" class="btn primary" id="kj-tr-next">${trIdx + 1 < trZad.length ? 'Следующее задание' : 'Показать итог'}</button></p>`
      );
      el('tr-next').onclick = () => {
        trIdx++;
        pokazatVopros();
      };
      inp.disabled = true;
    };
  }

  // Навешиваем обработчики
  if (el('tema') && el('tema').options.length === 0) {
    el('tema').innerHTML = temy.map((t) => `<option value="${esc(t.id)}">${esc(t.nazv)}</option>`).join('')
      + `<option value="smesh">Смешанные задания</option>`
      + `<option value="chetvert">Повторение за четверть</option>`;
  }

  el('tema').onchange = () => { schitaem('karrus'); pokazatKartochki(); nachatTrenazher(); };
  el('vid').onchange = () => { schitaem('karrus'); pokazatKartochki(); };
  el('var').onchange = () => { schitaem('karrus'); pokazatKartochki(); };
  el('novye').onclick = () => { schitaem('karrus'); partiya++; pokazatKartochki(); nachatTrenazher(); };
  el('pdf').onclick = () => { schitaem('karrus'); skachatPdf(false); };
  el('pdf-otv').onclick = () => { schitaem('karrus'); skachatPdf(true); };

  // Первый показ сразу при открытии
  pokazatKartochki();
  nachatTrenazher();
  gotovo('karrus');
}

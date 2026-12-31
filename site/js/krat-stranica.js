// Страницы краткого содержания. На общей странице – поиск по карточкам, на странице произведения – тест, запись для дневника и PDF.
import { dnevnikZapis, proveritTest, skl } from './engine/krat.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('krat');
const el = (id) => document.getElementById(`kr-${id}`);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function obshchaya() {
  const karty = [...root.querySelectorAll('.krso-karta')];
  const prosto = (s) => s.toLowerCase().replaceAll('ё', 'е').replace(/[^а-яa-z0-9]+/g, ' ').trim();
  const pokazat = () => {
    const slova = prosto(el('poisk').value).split(' ').filter(Boolean);
    let n = 0;
    for (const k of karty) {
      const tekst = prosto(k.dataset.poisk);
      const da = slova.every((s) => tekst.includes(s));
      k.hidden = !da;
      if (da) n += 1;
    }
    root.querySelectorAll('.krso-gruppa').forEach((gr) => { gr.hidden = !gr.querySelector('.krso-karta:not([hidden])'); });
    el('naydeno').textContent = n ? `Найдено: ${n} ${skl(n, 'произведение', 'произведения', 'произведений')}` : 'Такого произведения здесь пока нет. Попробуйте фамилию автора или имя героя.';
  };
  el('poisk').addEventListener('input', () => { schitaem('krat'); pokazat(); });
  pokazat();
  gotovo('krat');
}

function stranicaKnigi(K) {
  // Читательский дневник
  const mnenieEl = el('mnenie');
  const dnevnikEl = el('dnevnik-tekst');
  const status = el('copy-status');
  const obnovitDnevnik = () => { dnevnikEl.textContent = dnevnikZapis(K, mnenieEl.value); };

  mnenieEl.addEventListener('input', () => {
    schitaem('krat');
    obnovitDnevnik();
    status.textContent = '';
  });

  el('copy-btn').addEventListener('click', async () => {
    schitaem('krat');
    const text = dnevnikEl.textContent;
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.append(area);
      area.select();
      ok = document.execCommand('copy');
      area.remove();
    }
    status.textContent = ok ? 'Запись скопирована.' : 'Не получилось скопировать. Выделите текст и скопируйте его вручную.';
  });

  const shrift = async (vid) => {
    const r = await fetch(`../../fonts/PTSans-${vid}.ttf`);
    if (!r.ok) throw new Error('шрифт');
    return new Uint8Array(await r.arrayBuffer());
  };
  const pdfBtn = el('pdf-btn');
  pdfBtn.addEventListener('click', async () => {
    schitaem('krat');
    pdfBtn.disabled = true;
    status.textContent = 'Собираем лист А4…';
    try {
      const [{ listyPdf }, { savePdf }, { dnevnikList }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), import('./save-pdf.js'), import('./engine/krat-list.js'), shrift('Regular'), shrift('Bold')]);
      const bytes = await listyPdf([dnevnikList(K, { mnenie: mnenieEl.value })], shrifty, `${K.nazvanie}: читательский дневник`);
      savePdf(bytes, `dnevnik-${K.id}.pdf`, pdfBtn);
      status.textContent = 'Лист PDF готов.';
    } catch {
      status.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз или возьмите готовый лист ниже.';
    } finally {
      pdfBtn.disabled = false;
    }
  });
  obnovitDnevnik();

  // Тест
  const itogEl = el('test-itog');
  const sobratVybor = () => K.test.map((_, i) => {
    const checked = root.querySelector(`input[name="kr-q${i}"]:checked`);
    return checked ? Number(checked.value) : null;
  });
  const obnovitSchet = () => {
    el('test-schet').textContent = `Отвечено: ${sobratVybor().filter((x) => x !== null).length} из ${K.test.length}`;
  };
  const ochistitRazbor = () => {
    itogEl.innerHTML = '';
    K.test.forEach((_, i) => {
      const block = el(`q${i}`);
      block.classList.remove('krso-da', 'krso-net');
      block.querySelector('.krso-razbor')?.remove();
    });
  };

  el('test-spisok').addEventListener('change', () => { schitaem('krat'); obnovitSchet(); });
  el('test-proverit').addEventListener('click', () => {
    schitaem('krat');
    ochistitRazbor();
    const res = proveritTest(K, sobratVybor());
    res.razbor.forEach((r, i) => {
      const block = el(`q${i}`);
      block.classList.add(r.ok ? 'krso-da' : 'krso-net');
      const nachalo = r.ok ? 'Верно.' : r.otv === null ? 'Нет ответа.' : 'Неверно.';
      const vernyy = r.ok ? '' : ` Правильный ответ: <b>${esc(r.vernyyTekst)}</b>.`;
      block.insertAdjacentHTML('beforeend', `<p class="krso-razbor"><b>${nachalo}</b>${vernyy} ${esc(r.poyasnenie)}</p>`);
    });
    itogEl.innerHTML = `<p class="sk-itogo">Верно: ${res.verno} из ${res.vsego}</p>`;
    itogEl.scrollIntoView({ block: 'center' });
  });
  el('test-sbros').addEventListener('click', () => {
    root.querySelectorAll('#kr-test-spisok input:checked').forEach((inp) => { inp.checked = false; });
    ochistitRazbor();
    obnovitSchet();
  });
  obnovitSchet();
  gotovo('krat');
}

if (root?.dataset.kniga) import(`./engine/krat-${root.dataset.kniga}.js`).then(({ K }) => stranicaKnigi(K));
else if (root) obshchaya();

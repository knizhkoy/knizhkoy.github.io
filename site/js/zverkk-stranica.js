// Страница животного из Красной книги: помощник «Собери страницу», PDF и «Проверьте себя».
import { esc, listyStranicy, poluchitZverya, schitatSlova, sklonenieSlov, sobratStranicu } from './engine/zverkk.js';
import { listyPdf } from './engine/list-pdf.js';
import { shrift } from './engine/holst.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('zverkk');
if (root) {
  const slug = root.dataset.klass;
  const z = poluchitZverya(slug);
  const $ = (id) => document.getElementById(id);

  // ---------- 1. Собери страницу Красной книги ----------
  const [sKlass, sAvtor, sTekst, sSlova, sStatus, sPdf, sSbros] = ['klass', 'avtor', 'tekst', 'slova', 'status', 'pdf', 'sbros'].map((k) => $(`xz-${k}`));
  const galki = [...root.querySelectorAll('input[name="xz-razdel"]')];
  let pravleno = false;

  const pokazat = () => {
    sSlova.textContent = `В тексте ${sklonenieSlov(schitatSlova(sTekst.value))}`;
    sTekst.style.height = 'auto';
    sTekst.style.height = `${sTekst.scrollHeight + 6}px`;
  };
  const sobrat = () => {
    const v = galki.filter((g) => g.checked).map((g) => g.value);
    sTekst.value = sobratStranicu(slug, sKlass.value, v);
    pravleno = false;
    sStatus.textContent = v.length ? `Текст для ${sKlass.value} класса готов` : 'Отметьте хотя бы один пункт';
    pokazat();
  };
  // Свои правки не стираем: новый текст появится, только когда человек сам нажмёт «Собрать заново».
  const pomenyali = () => {
    schitaem('zverkk');
    if (pravleno) sStatus.textContent = 'Ваши правки сохранены. Чтобы собрать новый текст, нажмите «Собрать заново»';
    else sobrat();
  };

  sKlass.addEventListener('change', pomenyali);
  for (const g of galki) g.addEventListener('change', pomenyali);
  sTekst.addEventListener('input', () => { pravleno = true; schitaem('zverkk'); pokazat(); });
  sSbros.addEventListener('click', sobrat);
  sPdf.addEventListener('click', async () => {
    schitaem('zverkk');
    if (!sTekst.value.trim()) { sStatus.textContent = 'Сначала соберите или впишите текст'; return; }
    sPdf.disabled = true;
    sStatus.textContent = 'Собираю PDF…';
    try {
      const shrifty = (await Promise.all([shrift('Regular'), shrift('Bold')])).map((b) => new Uint8Array(b));
      const bytes = await listyPdf(listyStranicy(slug, sKlass.value, sAvtor.value, sTekst.value), shrifty, `${z.imya}. Красная книга России`);
      savePdf(bytes, `${slug}-krasnaya-kniga.pdf`, sPdf);
      sStatus.textContent = 'PDF готов';
    } catch (err) {
      console.error(err);
      sStatus.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз';
    } finally {
      sPdf.disabled = false;
    }
  });
  sobrat();

  // ---------- 2. Проверьте себя ----------
  const tBox = $('xz-viktorina');
  const BUKVY = 'АБВГ';
  const N = z.viktorina.length;
  let [ind, verno] = [0, 0];

  const itog = () => {
    tBox.innerHTML = `<h3>Верных ответов: ${verno} из ${N}</h3><p>${verno === N ? 'Все ответы верные. К вопросам класса вы готовы!' : 'Перечитайте паспорт и сообщение и попробуйте ещё раз.'}</p><div class="zvkk-knopki"><button type="button" class="btn primary" id="xz-snova">Пройти ещё раз</button></div>`;
    $('xz-snova').addEventListener('click', () => { [ind, verno] = [0, 0]; vopros(); });
  };
  const vopros = () => {
    const q = z.viktorina[ind];
    tBox.innerHTML = `<p class="zvkk-schet">Вопрос ${ind + 1} из ${N}</p><h3>${esc(q.v)}</h3>`
      + `<div class="zvkk-otvety">${q.o.map((t, k) => `<button type="button" class="zvkk-var" data-otv="${k}"><b>${BUKVY[k]})</b> ${esc(t)}</button>`).join('')}</div>`
      + '<p class="zvkk-razbor" id="xz-razbor" role="status" hidden></p>'
      + '<div class="zvkk-knopki"><button type="button" class="btn" id="xz-podskazka">Подсказка</button><button type="button" class="btn primary" id="xz-dalshe" hidden></button></div>';
    const razbor = $('xz-razbor');
    const dalshe = $('xz-dalshe');
    const knopki = [...tBox.querySelectorAll('[data-otv]')];
    for (const b of knopki) {
      b.addEventListener('click', () => {
        schitaem('zverkk');
        const vyb = Number(b.dataset.otv);
        if (vyb === q.a) verno += 1;
        knopki.forEach((x, k) => {
          x.disabled = true;
          if (k === q.a) x.classList.add('zvkk-ok');
          else if (k === vyb) x.classList.add('zvkk-bad');
        });
        razbor.textContent = `${vyb === q.a ? 'Верно!' : `Правильный ответ – ${BUKVY[q.a]}.`} ${q.e}`;
        razbor.hidden = false;
        $('xz-podskazka').hidden = true;
        dalshe.textContent = ind + 1 < N ? 'Следующий вопрос' : 'Посмотреть итог';
        dalshe.hidden = false;
      });
    }
    $('xz-podskazka').addEventListener('click', () => { razbor.textContent = `Подсказка: ${q.h}`; razbor.hidden = false; });
    dalshe.addEventListener('click', () => { ind += 1; if (ind < N) vopros(); else itog(); });
  };
  vopros();

  gotovo('zverkk');
}

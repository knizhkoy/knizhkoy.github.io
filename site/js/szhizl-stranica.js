// Страница «Сжатое изложение ОГЭ»: чтение вслух, черновик с проверкой, упражнения, PDF выбранного текста.
// Ничего не хранит и никуда не отправляет.
import {
  EXAM_2027,
  TIPI_SZHATIYA,
  UPRAZHNENIYA,
  buildSheetPages,
  checkExercise,
  checkSummary,
  countWords,
  esc,
  frazyDlyaOzvuchki,
  getExercisesByType,
  getTextById,
  razmetka,
  slovaSkl,
  splitParagraphs,
  userParagraphs
} from './engine/szhizl.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { savePdf } from './save-pdf.js';

const el = (id) => document.getElementById(`iz-${id}`);

if (document.getElementById('szhizl')) {
  const abzacy = (t) => splitParagraphs(t).map((p) => `<p>${esc(p)}</p>`).join('');
  const tekushchiy = () => getTextById(el('tekst').value);

  /* ---------- Чтение вслух ---------- */
  const synth = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ? window.speechSynthesis : null;
  const status = (t) => { el('golos-status').textContent = t; };
  const NET_GOLOSA = 'На этом устройстве нет русского голоса для чтения вслух. Откройте «Исходный текст» ниже и попросите кого-нибудь прочитать его дважды или прочитайте сами.';
  let zapusk = 0; // номер запуска: ответы от остановленного чтения пропускаем
  let chitaet = false;
  let taymerPauzy = null;
  let vtoroeChtenie = null;
  let fraza = null; // ссылка нужна: без неё Chrome теряет событие «дочитал»

  const golos = () => {
    const vse = synth?.getVoices?.() ?? [];
    const ru = vse.filter((v) => /^ru([-_]|$)/i.test(v.lang || ''));
    return ru.find((v) => v.localService) ?? ru[0] ?? null;
  };
  const statusGolosa = () => {
    if (chitaet) return;
    status(golos() ? 'Русский голос найден. Нажмите «Начать», и текст прозвучит дважды с паузой между чтениями.' : NET_GOLOSA);
  };
  const vidChteniya = (da) => {
    el('stop').hidden = !da;
    el('start').hidden = da;
    el('propustit').hidden = true;
    el('editor-blok').hidden = da;
    el('razbory').hidden = da;
    for (const k of ['tekst', 'temp', 'pauza']) el(k).disabled = da;
  };
  const zakonchit = () => {
    zapusk += 1;
    chitaet = false;
    clearTimeout(taymerPauzy);
    vtoroeChtenie = null;
    synth?.cancel();
    vidChteniya(false);
  };
  /** Прочитать текст по фразам; gotov вызывается, когда дочитано до конца. */
  const prochitat = (t, nomer, gotov) => {
    const frazy = frazyDlyaOzvuchki(t.text);
    const temp = Number(el('temp').value) || 0.9;
    const oshibka = () => {
      if (nomer !== zapusk) return;
      zakonchit();
      status('Чтение вслух прервалось. Нажмите «Начать» ещё раз или откройте «Исходный текст» ниже.');
    };
    const dalshe = (i) => {
      if (nomer !== zapusk) return;
      if (i >= frazy.length) { gotov(); return; }
      const { t: stroka, pauza } = frazy[i];
      fraza = new SpeechSynthesisUtterance(stroka);
      const g = golos();
      if (g) fraza.voice = g;
      fraza.lang = 'ru-RU';
      fraza.rate = temp;
      const zavislo = setTimeout(oshibka, 10000 + (stroka.length * 200) / temp);
      fraza.onend = () => {
        clearTimeout(zavislo);
        if (nomer === zapusk) taymerPauzy = setTimeout(() => dalshe(i + 1), pauza);
      };
      fraza.onerror = () => { clearTimeout(zavislo); oshibka(); };
      synth.speak(fraza);
    };
    dalshe(0);
  };
  const nachat = () => {
    zakonchit();
    if (!golos()) {
      status(NET_GOLOSA);
      el('ishodnyy').open = true;
      return;
    }
    schitaem('szhizl');
    const t = tekushchiy();
    const nomer = zapusk;
    chitaet = true;
    for (const d of el('razbory').querySelectorAll('details')) d.open = false;
    vidChteniya(true);
    status('Первое чтение. Записывайте опорные слова в черновик: на каждый абзац своя часть.');
    prochitat(t, nomer, () => {
      const pauza = Number(el('pauza').value) || 60;
      status(`Пауза: ${pauza} секунд. Перечитайте записи и отметьте пропуски.`);
      el('propustit').hidden = false;
      vtoroeChtenie = () => {
        clearTimeout(taymerPauzy);
        vtoroeChtenie = null;
        el('propustit').hidden = true;
        status('Второе чтение. Заполните пропуски и проверьте порядок мыслей.');
        prochitat(t, nomer, () => {
          zakonchit();
          status('Текст прочитан дважды. Теперь напишите изложение в поле ниже.');
        });
      };
      taymerPauzy = setTimeout(vtoroeChtenie, pauza * 1000);
    });
  };
  el('start').addEventListener('click', nachat);
  el('stop').addEventListener('click', () => { zakonchit(); status('Чтение остановлено. Нажмите «Начать», чтобы послушать сначала.'); });
  el('propustit').addEventListener('click', () => vtoroeChtenie?.());
  window.addEventListener('pagehide', () => synth?.cancel());
  if (golos() || !synth) statusGolosa();
  else setTimeout(statusGolosa, 2000); // список голосов браузер отдаёт не сразу
  synth?.addEventListener?.('voiceschanged', statusGolosa);

  /* ---------- Таймер: сам не запускается ---------- */
  const VREMYA = 40 * 60;
  let ostalos = VREMYA;
  let hod = null;
  const pokazatVremya = () => { el('taymer').textContent = `${String(Math.floor(ostalos / 60)).padStart(2, '0')}:${String(ostalos % 60).padStart(2, '0')}`; };
  const taymerStop = (knopka) => { clearInterval(hod); hod = null; el('taymer-start').textContent = knopka; };
  el('taymer-start').addEventListener('click', () => {
    if (hod) { taymerStop('Продолжить'); return; }
    if (ostalos <= 0) ostalos = VREMYA;
    const konec = Date.now() + ostalos * 1000;
    el('taymer-start').textContent = 'Пауза';
    el('taymer-itog').textContent = '';
    pokazatVremya();
    hod = setInterval(() => {
      ostalos = Math.max(0, Math.round((konec - Date.now()) / 1000));
      pokazatVremya();
      if (!ostalos) { taymerStop('Запустить заново'); el('taymer-itog').textContent = 'Время вышло'; }
    }, 500);
  });
  el('taymer-reset').addEventListener('click', () => { taymerStop('Запустить таймер'); ostalos = VREMYA; pokazatVremya(); el('taymer-itog').textContent = ''; });

  /* ---------- Выбранный текст и черновик ---------- */
  const PUSTO = '<p>Напишите изложение и нажмите «Проверить черновик». Тренажёр посчитает слова и абзацы и подскажет, какую микротему вы могли пропустить.</p>';
  const schet = () => {
    const slov = countWords(el('vvod').value);
    const abz = userParagraphs(el('vvod').value).length;
    el('slova-schet').textContent = `Слов: ${slov} (минимум ${EXAM_2027.minWords})`;
    el('slova-schet').className = slov >= EXAM_2027.minWords ? 'izog-ok' : 'izog-warn';
    el('abz-schet').textContent = `Абзацев: ${abz} (микротем 3)`;
    el('abz-schet').className = abz === 3 ? 'izog-ok' : '';
  };
  const pokazatTekst = () => {
    const t = tekushchiy();
    el('info').innerHTML = `<b>${esc(t.title)}</b> <span>Тема: ${esc(t.topic)}</span> <span>Рассказ от ${t.pov === 1 ? '1-го' : '3-го'} лица</span> <span>${slovaSkl(countWords(t.text))}</span>`;
    el('razbor-tekst').innerHTML = abzacy(t.text);
    el('mikro-tablica').innerHTML = `<table class="izog-tablica"><thead><tr><th>Микротема</th><th>Как сжат абзац в коротком образце</th></tr></thead><tbody>${t.microthemes.map((m) => `<tr><td data-zag="Микротема"><b>${m.num}. ${esc(m.title)}</b><br>${esc(m.summary)}</td><td data-zag="Сжатие">${razmetka(m).map(([a, b]) => `<b>${a}:</b> ${esc(b)}`).join('<br>')}</td></tr>`).join('')}</tbody></table><p class="hint">${esc(t.note)}</p>`;
    el('obrazec-short').innerHTML = `<p class="hint">${slovaSkl(countWords(t.shortSample))}</p>${abzacy(t.shortSample)}`;
    el('obrazec-full').innerHTML = `<p class="hint">${slovaSkl(countWords(t.fullSample))}</p>${abzacy(t.fullSample)}`;
    el('otvet').innerHTML = PUSTO;
    schet();
  };
  el('tekst').addEventListener('change', () => { schitaem('szhizl'); pokazatTekst(); });
  el('vvod').addEventListener('input', schet);
  el('proverit').addEventListener('click', () => {
    schitaem('szhizl');
    const r = checkSummary(el('vvod').value, tekushchiy());
    const spisok = r.words ? `<ul class="izog-mikro-spisok">${r.microthemeResults.map((m) => `<li class="${m.found ? 'izog-mikro-da' : 'izog-mikro-net'}"><b>Микротема ${m.num}. ${esc(m.title)}</b> – ${m.found ? 'ключевые слова есть' : 'похоже, пропущена'}</li>`).join('')}</ul>` : '';
    el('otvet').innerHTML = r.notes.map((n) => `<p>${esc(n)}</p>`).join('') + spisok + (r.words ? `<p class="hint">Это ${r.compressionRatio}\u00a0% от объёма исходного текста. ${esc(r.disclaimer)}</p>` : '');
  });
  el('ochistit').addEventListener('click', () => {
    if ((el('vvod').value.trim() || el('zametki').value.trim()) && !window.confirm('Удалить черновик и заметки?')) return;
    el('vvod').value = '';
    el('zametki').value = '';
    el('otvet').innerHTML = PUSTO;
    schet();
  });

  /* ---------- PDF выбранного текста ---------- */
  el('pdf').addEventListener('click', async () => {
    const knopka = el('pdf');
    const itog = el('pdf-status');
    const t = tekushchiy();
    knopka.disabled = true;
    itog.textContent = 'Готовим файл…';
    try {
      const [{ listyPdf }, { shrift }] = await Promise.all([import('./engine/list-pdf.js'), import('./engine/holst.js')]);
      const shrifty = await Promise.all([shrift('Regular'), shrift('Bold')]);
      savePdf(await listyPdf(buildSheetPages(t), shrifty, `Сжатое изложение: ${t.title}`), `szhatoe-izlozhenie-${t.id}.pdf`, itog);
      itog.textContent = 'Файл готов: исходный текст, микротемы и два образца.';
      schitaem('szhizl');
    } catch {
      itog.textContent = 'Не получилось собрать файл. Проверьте связь и нажмите ещё раз.';
    }
    knopka.disabled = false;
  });

  /* ---------- Упражнения ---------- */
  let verno = 0;
  const otvecheno = new Set();
  const imya = (type) => TIPI_SZHATIYA.find((x) => x.id === type)?.name ?? '';
  const spisokUpr = () => {
    el('upr-nom').innerHTML = getExercisesByType(el('upr-tip').value).map((u, i) => `<option value="${esc(u.id)}">${i + 1}. ${esc(imya(u.type))}</option>`).join('');
  };
  const pokazatUpr = () => {
    const ex = UPRAZHNENIYA.find((u) => u.id === el('upr-nom').value) ?? UPRAZHNENIYA[0];
    el('upr-karta').innerHTML = `<p><b>${esc(imya(ex.type))}.</b> ${esc(ex.prompt)}</p>
      <div class="izog-upr-ishod">${esc(ex.source)}</div>
      <div class="izog-upr-varianty" role="radiogroup" aria-label="Варианты ответа">${ex.options.map((o, i) => `<label class="izog-galka"><input type="radio" name="iz-upr-var" value="${i}"><span>${esc(o)}</span></label>`).join('')}</div>
      <div class="izog-knopki"><button type="button" class="btn primary" id="iz-upr-proverit">Проверить ответ</button><button type="button" class="btn" id="iz-upr-podskazka">Подсказка</button><button type="button" class="btn" id="iz-upr-dalshe">Следующее задание</button></div>
      <div class="izog-podskazka" id="iz-upr-hint" hidden>${esc(ex.hint)}</div>
      <div class="izog-rezultat" id="iz-upr-rez" role="status" hidden></div>`;
    el('upr-podskazka').addEventListener('click', () => { el('upr-hint').hidden = !el('upr-hint').hidden; });
    el('upr-proverit').addEventListener('click', () => {
      const v = el('upr-karta').querySelector('input[name="iz-upr-var"]:checked');
      el('upr-rez').hidden = false;
      if (!v) { el('upr-rez').innerHTML = '<p>Сначала выберите один из вариантов.</p>'; return; }
      schitaem('szhizl');
      const r = checkExercise(ex.id, v.value);
      if (!otvecheno.has(ex.id)) {
        otvecheno.add(ex.id);
        if (r.ok) verno += 1;
        el('upr-itog').textContent = `С первой попытки верно: ${verno} из ${otvecheno.size}`;
      }
      el('upr-rez').innerHTML = `<p class="${r.ok ? 'izog-ok' : 'izog-warn'}"><b>${r.ok ? 'Верно!' : 'Неверно.'}</b></p>${r.ok ? '' : `<p>Верный вариант: «${esc(r.correctText)}»</p>`}<p>${esc(r.explanation)}</p>`;
    });
    el('upr-dalshe').addEventListener('click', () => {
      const s = el('upr-nom');
      s.selectedIndex = (s.selectedIndex + 1) % s.options.length;
      pokazatUpr();
    });
  };
  el('upr-tip').addEventListener('change', () => { spisokUpr(); pokazatUpr(); });
  el('upr-nom').addEventListener('change', pokazatUpr);

  pokazatVremya();
  pokazatTekst();
  spisokUpr();
  pokazatUpr();
  gotovo('szhizl');
}

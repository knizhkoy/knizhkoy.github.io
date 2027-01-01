// Интерактивная страница «Рассказ на английском с переводом».
// Помощник «Мой рассказ», озвучка en-GB, PDF через list-pdf.js, фильтр 30 рассказов и тренажёр (40 заданий).

import {
  HOBBIES,
  PETS,
  TRAINER_BUILD,
  TRAINER_FILL,
  checkBuildAnswer,
  esc,
  generateStory,
  paryIzTeksta,
  peremeshat,
  pluralRu,
  resolveNames,
  storyToPdfParts,
} from './engine/rasang.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('rasang');
if (root) {
  const el = (id) => document.getElementById(`rx-${id}`);
  const temaEl = el('tema');
  const urovenEl = el('uroven');
  const nameEl = el('name');
  const ageEl = el('age');
  const classEl = el('class');
  const genderEl = el('gender');
  const cityEl = el('city');
  const brothersEl = el('brothers');
  const sistersEl = el('sisters');
  const petEl = el('pet');
  const petNameEl = el('pet-name');
  const subjectEl = el('subject');
  const friendNameEl = el('friend-name');
  const friendGenderEl = el('friend-gender');
  const enBox = el('out-en');
  const ruBox = el('out-ru');
  const statusEl = el('status');
  const speakBtn = el('speak');
  const stopBtn = el('stop');
  const pdfBtn = el('pdf');
  const resetBtn = el('reset');

  let currentStory = null;
  let customEdited = false;

  const getSelectedHobbies = () => Array.from(root.querySelectorAll('input[name="rx-hobby"]:checked')).map((c) => c.value);

  const readOpts = () => ({
    tema: temaEl?.value || 'o-sebe',
    uroven: urovenEl?.value || '5-6',
    name: nameEl?.value || '',
    age: ageEl?.value || '11',
    classNum: classEl?.value || '5',
    gender: genderEl?.value || 'boy',
    city: cityEl?.value || '',
    brothers: brothersEl?.value || '0',
    sisters: sistersEl?.value || '1',
    pet: petEl?.value || 'cat',
    petName: petNameEl?.value || '',
    subject: subjectEl?.value || 'English',
    hobbies: getSelectedHobbies(),
    friendName: friendNameEl?.value || '',
    friendGender: friendGenderEl?.value || 'boy',
  });

  const renderStory = (force = false) => {
    currentStory = generateStory(readOpts());
    if (enBox && (force || !customEdited)) {
      enBox.value = currentStory.en;
      customEdited = false;
    }
    if (ruBox) {
      ruBox.innerHTML = currentStory.sentences
        .map(([en, ru]) => `<div class="rsan-pair"><p class="rsan-en">${esc(en)}</p><p class="rsan-ru">${esc(ru)}</p></div>`)
        .join('');
    }
    if (statusEl) {
      const words = currentStory.en.trim().split(/\s+/).filter(Boolean).length;
      statusEl.textContent = `Готово: ${currentStory.sentences.length} предложений, ${words} ${pluralRu(words, 'английское слово', 'английских слова', 'английских слов')}.`;
    }
  };

  // Знакомое имя само ставит «мальчик / девочка», новый питомец – свою кличку.
  const DEVOCHKI = ['Lena', 'Olya', 'Katya', 'Sveta'];
  const MALCHIKI = ['Kolya', 'Petya', 'Misha', 'Igor'];
  const podstavit = (cel) => {
    for (const [pole, kto] of [[nameEl, genderEl], [friendNameEl, friendGenderEl]]) {
      if (cel !== pole || !kto) continue;
      const { en } = resolveNames(pole.value);
      if (!pole.value.trim()) continue;
      if (DEVOCHKI.includes(en)) kto.value = 'girl';
      if (MALCHIKI.includes(en)) kto.value = 'boy';
    }
    if (cel === petEl && petNameEl) {
      const svoya = PETS.some((x) => x.defaultName && x.defaultName === resolveNames(petNameEl.value, ' ').en);
      const nov = PETS.find((x) => x.id === petEl.value)?.defaultName;
      if (nov && (svoya || !petNameEl.value.trim())) petNameEl.value = resolveNames(nov).ru;
    }
  };

  const formWrap = el('builder');
  if (formWrap) {
    formWrap.addEventListener('input', (e) => {
      if (e.target === enBox) {
        customEdited = true;
        if (statusEl) statusEl.textContent = 'Текст изменён вручную. Нажмите «Обновить по полям», чтобы собрать заново.';
        return;
      }
      schitaem('rasang');
      podstavit(e.target);
      renderStory(true);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      customEdited = false;
      renderStory(true);
    });
  }

  const speakText = (text) => {
    if (typeof speechSynthesis === 'undefined') {
      if (statusEl) statusEl.textContent = 'В этом браузере нет озвучки текста.';
      return;
    }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text || ''));
    u.lang = 'en-GB';
    u.rate = 0.9;
    speechSynthesis.speak(u);
    if (statusEl) statusEl.textContent = 'Идёт озвучка на британском английском.';
  };

  if (speakBtn) {
    speakBtn.addEventListener('click', () => {
      schitaem('rasang');
      speakText(enBox ? enBox.value : currentStory?.en);
    });
  }

  if (stopBtn) {
    stopBtn.addEventListener('click', () => {
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
      if (statusEl) statusEl.textContent = 'Озвучка остановлена.';
    });
  }

  if (pdfBtn) {
    pdfBtn.addEventListener('click', async () => {
      schitaem('rasang');
      pdfBtn.disabled = true;
      if (statusEl) statusEl.textContent = 'Собираем PDF…';
      try {
        const [{ listyPdf }, { shrift }, { savePdf }] = await Promise.all([import('./engine/list-pdf.js'), import('./engine/holst.js'), import('./save-pdf.js')]);
        const story = currentStory || generateStory(readOpts());
        const listy = storyToPdfParts(`${story.titleEn} – ${story.titleRu}`, paryIzTeksta(enBox?.value || story.en, story.sentences), story.words);
        const shrifty = (await Promise.all([shrift('Regular'), shrift('Bold')])).map((b) => new Uint8Array(b));
        const bytes = await listyPdf(listy, shrifty, story.titleRu);
        savePdf(bytes, `rasskaz-${story.tema}.pdf`, pdfBtn);
        if (statusEl) statusEl.textContent = 'PDF готов.';
      } catch {
        if (statusEl) statusEl.textContent = 'Не удалось собрать PDF. Обновите страницу и попробуйте ещё раз.';
      }
      pdfBtn.disabled = false;
    });
  }

  // Озвучка кнопок рядом с готовыми рассказами
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-say]');
    if (btn) {
      schitaem('rasang');
      speakText(btn.dataset.say);
    }
  });

  // Фильтр 30 готовых рассказов
  const filterTema = el('filter-tema');
  const filterUroven = el('filter-uroven');
  const applyFilter = () => {
    const ft = filterTema?.value || 'all';
    const fu = filterUroven?.value || 'all';
    const cards = root.querySelectorAll('[data-story-card]');
    let shown = 0;
    cards.forEach((card) => {
      const okTema = ft === 'all' || card.dataset.tema === ft;
      const okUroven = fu === 'all' || card.dataset.uroven === fu;
      card.classList.toggle('rsan-hidden', !(okTema && okUroven));
      if (okTema && okUroven) shown++;
    });
    const cnt = el('filter-count');
    if (cnt) cnt.textContent = `Показано рассказов: ${shown} из ${cards.length}`;
  };
  if (filterTema) filterTema.addEventListener('change', applyFilter);
  if (filterUroven) filterUroven.addEventListener('change', applyFilter);

  // ---------- Тренажёр 1: Собери предложение (20) ----------
  const buildWrap = el('trainer-build');
  if (buildWrap) {
    let idx = 0;
    let chosen = [];
    let shuffled = [];

    const drawBuild = () => {
      const item = TRAINER_BUILD[idx];
      shuffled = peremeshat(item.words, idx);
      chosen = [];
      buildWrap.innerHTML = `
        <p><b>Задание ${idx + 1} из ${TRAINER_BUILD.length}.</b> Перевод: ${esc(item.ru)}</p>
        <div class="rsan-built" id="rx-build-line">Нажимайте на слова ниже, чтобы собрать предложение</div>
        <div class="rsan-words-bank" id="rx-build-bank">
          ${shuffled.map((w, i) => `<button type="button" class="rsan-chip" data-bi="${i}">${esc(w)}</button>`).join('')}
        </div>
        <div class="rsan-actions">
          <button type="button" class="btn primary" data-ba="check">Проверить</button>
          <button type="button" class="btn" data-ba="clear">Сбросить</button>
          <button type="button" class="btn" data-ba="next">Дальше</button>
        </div>
        <details class="rsan-details"><summary>Подсказка</summary><p>${esc(item.hint)}</p></details>
        <p class="rsan-status" id="rx-build-res" role="status"></p>
      `;
    };

    buildWrap.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-bi]');
      if (chip) {
        schitaem('rasang');
        const bi = Number(chip.dataset.bi);
        if (chosen.includes(bi)) {
          chosen = chosen.filter((x) => x !== bi);
          chip.classList.remove('is-used');
        } else {
          chosen.push(bi);
          chip.classList.add('is-used');
        }
        const line = el('build-line');
        if (line) line.textContent = chosen.length ? chosen.map((x) => shuffled[x]).join(' ') : 'Нажимайте на слова ниже, чтобы собрать предложение';
        return;
      }
      const act = e.target.closest('[data-ba]')?.dataset.ba;
      if (!act) return;
      const item = TRAINER_BUILD[idx];
      const res = el('build-res');
      if (act === 'clear') {
        chosen = [];
        buildWrap.querySelectorAll('.rsan-chip').forEach((c) => c.classList.remove('is-used'));
        const line = el('build-line');
        if (line) line.textContent = 'Нажимайте на слова ниже, чтобы собрать предложение';
        if (res) res.textContent = '';
      } else if (act === 'check') {
        schitaem('rasang');
        const userSentence = chosen.map((x) => shuffled[x]).join(' ');
        if (!userSentence) {
          if (res) res.textContent = 'Сначала выберите слова.';
          return;
        }
        const ok = checkBuildAnswer(userSentence, item);
        if (res) {
          res.innerHTML = ok
            ? `<span class="rsan-ok">Верно!</span> <b>${esc(item.answer)}</b> ${esc(item.explain)}`
            : `<span class="rsan-bad">Пока нет.</span> Верный вариант: <b>${esc(item.answer)}</b> ${esc(item.explain)}`;
        }
      } else if (act === 'next') {
        idx = (idx + 1) % TRAINER_BUILD.length;
        drawBuild();
      }
    });

    drawBuild();
  }

  // ---------- Тренажёр 2: Вставь слово (20) ----------
  const fillWrap = el('trainer-fill');
  if (fillWrap) {
    let idx = 0;
    let answered = false;

    const drawFill = () => {
      answered = false;
      const item = TRAINER_FILL[idx];
      const BUKVY = ['А', 'Б', 'В', 'Г'];
      fillWrap.innerHTML = `
        <p><b>Задание ${idx + 1} из ${TRAINER_FILL.length}.</b> ${esc(item.before)}____${esc(item.after)}</p>
        <p class="rsan-ru">${esc(item.ru)}</p>
        <div class="rsan-opts">
          ${item.options.map((opt, oi) => `<button type="button" class="rsan-opt-btn" data-fi="${oi}">${BUKVY[oi]}) ${esc(opt)}</button>`).join('')}
        </div>
        <div class="rsan-actions">
          <button type="button" class="btn" data-fa="next">Следующее задание</button>
        </div>
        <details class="rsan-details"><summary>Подсказка</summary><p>${esc(item.hint)}</p></details>
        <p class="rsan-status" id="rx-fill-res" role="status"></p>
      `;
    };

    fillWrap.addEventListener('click', (e) => {
      const optBtn = e.target.closest('[data-fi]');
      if (optBtn && !answered) {
        schitaem('rasang');
        answered = true;
        const fi = Number(optBtn.dataset.fi);
        const item = TRAINER_FILL[idx];
        const ok = fi === item.answer;
        fillWrap.querySelectorAll('[data-fi]').forEach((b, i) => {
          if (i === item.answer) b.classList.add('is-ok');
          else if (i === fi) b.classList.add('is-bad');
        });
        const res = el('fill-res');
        if (res) {
          res.innerHTML = ok
            ? `<span class="rsan-ok">Верно!</span> ${esc(item.explain)}`
            : `<span class="rsan-bad">Не совсем.</span> Верный ответ: <b>${esc(item.options[item.answer])}</b>. ${esc(item.explain)}`;
        }
        return;
      }
      if (e.target.closest('[data-fa="next"]')) {
        idx = (idx + 1) % TRAINER_FILL.length;
        drawFill();
      }
    });

    drawFill();
  }

  // Первый показ при открытии страницы
  if (HOBBIES.length && enBox) renderStory(true);
  applyFilter();
  gotovo('rasang');
}

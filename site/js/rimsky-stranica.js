import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('rimsky');
if (root) {
  const $ = (suffix) => document.getElementById('rimsky-' + suffix);
  const tabs = [...root.querySelectorAll('[data-grade]')];
  const stories = [...root.querySelectorAll('[data-story]')];
  const shown = (i) => {
    tabs.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.grade) === i)));
    stories.forEach((s) => { s.hidden = Number(s.dataset.story) !== i; });
  };
  tabs.forEach((b) => b.addEventListener('click', () => shown(Number(b.dataset.grade))));
  shown(0);
  const draft = $('draft'), grade = $('class'), length = $('length');
  const count = () => {
    const n = (draft.value.match(/[А-Яа-яЁё0-9]+(?:[-–][А-Яа-яЁё0-9]+)*/g) || []).length;
    const mins = (n / 80).toFixed(1).replace('.', ',');
    $('words').textContent = 'Слов: ' + n + '. Вслух – примерно ' + mins + ' мин.';
  };
  $('assemble').addEventListener('click', () => {
    const i = Number(grade.value), more = Number(length.value);
    const paragraphs = [...stories[i].querySelectorAll('.rimsky-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Детские годы композитора прошли в Тихвине.", "Первым музыкальным образованием он обязан занятиям дома и с частными педагогами."]);
    if (more > 1) paragraphs.push(...["Римский-Корсаков родился в Тихвине. Дома царила атмосфера семейного музицирования: родные пели и играли на фортепиано. У мальчика рано проявились музыкальные способности. Старший брат был связан с флотом, поэтому Николая готовили к морской службе.", "В Петербурге он учился в Морском корпусе и продолжал брать уроки музыки. Пианист Фёдор Канилле познакомил его с Милием Балакиревым в 1861 году. В 1862 году Римский-Корсаков окончил корпус и отправился в плавание на клипере «Алмаз». Вернувшись в 1865 году, он продолжил работу над своими музыкальными произведениями."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.rimsky-story p')].map((p) => p.textContent).join('\n\n');
  draft.addEventListener('input', count);
  grade.addEventListener('change', count);
  count();
  const qs = [...root.querySelectorAll('[data-question]')];
  const results = new Map();
  const score = () => {
    $('score').textContent = 'Отвечено: ' + results.size + ' из ' + qs.length +
      '. Верно: ' + [...results.values()].filter(Boolean).length + '.';
  };
  const clear = () => {
    results.clear();
    qs.forEach((q) => {
      q.querySelectorAll('button[data-option]').forEach((b) => {
        b.disabled = false;
        b.classList.remove('rimsky-right','rimsky-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.rimsky-feedback').hidden = true;
    });
    score();
  };
  qs.forEach((q) => {
    q.querySelectorAll('button[data-option]').forEach((b) => {
      b.addEventListener('click', () => {
        if (results.has(q)) return;
        const ok = Number(b.dataset.option) === Number(q.dataset.correct);
        results.set(q,ok);
        b.setAttribute('aria-pressed','true');
        q.querySelectorAll('button[data-option]').forEach((el) => {
          el.disabled = true;
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('rimsky-right');
        });
        if (!ok) b.classList.add('rimsky-wrong');
        const feedback = q.querySelector('.rimsky-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('rimsky');
}

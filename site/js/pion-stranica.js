import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('pion');
if (root) {
  const $ = (suffix) => document.getElementById('pion-' + suffix);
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
    const mins = (n / [65,85,100][Number(grade.value)]).toFixed(1).replace('.', ',');
    $('words').textContent = 'Слов: ' + n + '. Вслух – примерно ' + mins + ' мин.';
  };
  $('assemble').addEventListener('click', () => {
    const i = Number(grade.value), more = Number(length.value);
    const paragraphs = [...stories[i].querySelectorAll('.pion-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Пион тонколистный относится к семейству пионовых.", "В отличие от деревьев, это травянистое растение."]);
    if (more > 1) paragraphs.push(...["Стебель травянистый. Листовая пластинка многократно разделена на узкие части. Именно эта форма листьев отражена в названии растения. У дикого пиона крупные цветки красного или тёмно-малинового цвета. В них обычно 8–10 лепестков. В центре заметны многочисленные тычинки с жёлтыми пыльниками. Пыльники содержат пыльцу.", "Пион тонколистный – растение открытых, хорошо освещённых мест. В России его можно встретить, например, в степях Белгородской и Ростовской областей, в районах Северного Кавказа. В природе пионы растут на сохранившихся степных участках и склонах, а также у края светлого леса. Цветут весной, формируют плоды и семена. Подземные части многолетнего растения переживают период покоя."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.pion-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('pion-right','pion-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.pion-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('pion-right');
        });
        if (!ok) b.classList.add('pion-wrong');
        const feedback = q.querySelector('.pion-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('pion');
}

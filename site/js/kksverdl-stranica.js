import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('kksverdl');
if (root) {
  const $ = (suffix) => document.getElementById('kksverdl-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.kksverdl-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["В областной Красной книге описаны не только животные и растения, но и грибы.", "Научные издания Красной книги Свердловской области датированы 2008 и 2018 годами."]);
    if (more > 1) paragraphs.push(...["В ней собраны сведения о видах, которым нужна охрана в Свердловской области. Учёные описывают их распространение, особенности жизни, причины редкости и меры сохранения. Научное издание 2018 года, полезна для изучения природы. Но перечень видов может меняться, поэтому для проверки статуса сверяют действующие документы. Областной и общероссийский перечни не совпадают.", "Летяга – небольшой лесной зверёк. Между передними и задними лапами у неё есть кожная складка, позволяющая плавно спускаться с дерева на дерево. Чёрный аист – осторожная лесная птица, которая отыскивает корм возле воды. Обыкновенный аполлон – бабочка со светлыми крыльями и красными пятнами на задней паре. Для неё важны открытые места с травянистыми растениями."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.kksverdl-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('kksverdl-right','kksverdl-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.kksverdl-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('kksverdl-right');
        });
        if (!ok) b.classList.add('kksverdl-wrong');
        const feedback = q.querySelector('.kksverdl-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('kksverdl');
}

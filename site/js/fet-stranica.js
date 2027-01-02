import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('fet');
if (root) {
  const $ = (suffix) => document.getElementById('fet-' + suffix);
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
    const mins = (n / [75,100,125][Number(grade.value)]).toFixed(1).replace('.', ',');
    $('words').textContent = 'Слов: ' + n + '. Вслух – примерно ' + mins + ' мин.';
  };
  $('assemble').addEventListener('click', () => {
    const i = Number(grade.value), more = Number(length.value);
    const paragraphs = [...stories[i].querySelectorAll('.fet-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["По юлианскому календарю Фет родился 23 ноября, а по григорианскому – 5 декабря 1820 года.", "У Фета и Шеншина одна биография: это не два разных писателя."]);
    if (more > 1) paragraphs.push(...["Матерью поэта была Шарлотта Фёт. Афанасия записали сыном помещика Шеншина, хотя православное венчание родителей состоялось уже после его рождения. Позже запись о законном происхождении ребёнка признали недействительной. С того времени в его документах появилась фамилия Фёт. В литературе закрепилось написание Фет; своё отчество поэт сохранил.", "Часть подростковых лет будущий автор провёл в немецком пансионе города Верро. Сейчас этот город называется Выру и находится в Эстонии. В Москве Афанасий жил в пансионе историка Михаила Погодина, а затем поступил в университет. Он перешёл с юридического факультета на словесное отделение философского факультета. Университетский товарищ Аполлон Григорьев стал его другом и читателем ранних стихов. В «Лирическом пантеоне» соседствовали собственные произведения и переводы."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.fet-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('fet-right','fet-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.fet-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('fet-right');
        });
        if (!ok) b.classList.add('fet-wrong');
        const feedback = q.querySelector('.fet-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('fet');
}

import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('krasnyyvolk');
if (root) {
  const $ = (suffix) => document.getElementById('krasnyyvolk-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.krasnyyvolk-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Научное название красного волка – Cuon alpinus.", "Красный волк относится к семейству псовых."]);
    if (more > 1) paragraphs.push(...["Красный волк напоминает длинноногую лисицу. У него большие стоячие уши округлой формы и густой мех. Окраска варьирует от сероватой до рыжей; хвост обычно пушистый, с тёмным концом. Внешность помогает узнать животное на иллюстрации, но один цвет шерсти не позволяет точно определить вид.", "Исторический ареал красного волка доходил до территории России. Теперь вид сохранился за её пределами, главным образом в Южной и Юго-Восточной Азии, а также в отдельных районах Восточной Азии. Он живёт в лесных и других природных местообитаниях, где достаточно добычи и укрытий. Нынешнее присутствие диких стай в России не подтверждено."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.krasnyyvolk-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('krasnyyvolk-right','krasnyyvolk-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.krasnyyvolk-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('krasnyyvolk-right');
        });
        if (!ok) b.classList.add('krasnyyvolk-wrong');
        const feedback = q.querySelector('.krasnyyvolk-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('krasnyyvolk');
}

import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('kalan');
if (root) {
  const $ = (suffix) => document.getElementById('kalan-' + suffix);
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
    const paragraphs = [...stories[i].querySelectorAll('.kalan-story p')].map((p) => p.textContent);
    if (more > 0) paragraphs.push(...["Каланы не рыбы: для вдоха им нужно подниматься на поверхность.", "Зверь может отдыхать на спине среди зарослей морских водорослей."]);
    if (more > 1) paragraphs.push(...["Тело у калана вытянутое, морда округлая, с длинными усами. Передние лапы небольшие, задние широкие и похожи на ласты. Между пальцами задних лап есть плавательные перепонки. Шерсть чаще коричневая, у старых зверей голова может поседеть. Густой мех удерживает воздух и бережёт тепло тела в воде. У калана нет такой толстой жировой прослойки, как у многих других морских млекопитающих.", "Животное предпочитает мелководные морские участки вдоль берегов северной части Тихого океана. В России это в том числе Камчатка, Курильские и Командорские острова. Калан ищет на дне морских ежей, двустворчатых моллюсков, крабов, осьминогов и иногда ловит рыбу. Добычу удобно есть, когда зверь всплыл и перевернулся на спину. Камень может служить ему орудием для вскрытия раковины."]);
    draft.value = paragraphs.join('\n\n');
    count();
  });
  if (!draft.value) draft.value = [...stories[0].querySelectorAll('.kalan-story p')].map((p) => p.textContent).join('\n\n');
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
        b.classList.remove('kalan-right','kalan-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.kalan-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('kalan-right');
        });
        if (!ok) b.classList.add('kalan-wrong');
        const feedback = q.querySelector('.kalan-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('kalan');
}

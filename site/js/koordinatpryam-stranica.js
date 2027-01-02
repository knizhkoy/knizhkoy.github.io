import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('koordinatpryam');
if (root) {
  const $ = (suffix) => document.getElementById('koordinatpryam-' + suffix);
  const tabs = [...root.querySelectorAll('[data-grade]')];
  const stories = [...root.querySelectorAll('[data-story]')];
  const shown = (i) => {
    tabs.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.grade) === i)));
    stories.forEach((s) => { s.hidden = Number(s.dataset.story) !== i; });
  };
  tabs.forEach((b) => b.addEventListener('click', () => shown(Number(b.dataset.grade))));
  shown(0);
  function quiz(selector, scoreId, resetId) {
  const qs = [...root.querySelectorAll(selector)];
  const results = new Map();
  const score = () => {
    $(scoreId).textContent = 'Отвечено: ' + results.size + ' из ' + qs.length +
      '. Верно: ' + [...results.values()].filter(Boolean).length + '.';
  };
  const clear = () => {
    results.clear();
    qs.forEach((q) => {
      q.querySelectorAll('button[data-option]').forEach((b) => {
        b.disabled = false;
        b.classList.remove('koordinatpryam-right','koordinatpryam-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.koordinatpryam-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('koordinatpryam-right');
        });
        if (!ok) b.classList.add('koordinatpryam-wrong');
        const feedback = q.querySelector('.koordinatpryam-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $(resetId).addEventListener('click',clear);
  score();
  }
  quiz('[data-question]', 'score', 'reset');
  quiz('[data-tf]', 'tfscore', 'tfreset');

  const ins = [...root.querySelectorAll('[data-input]')];
  const ir = new Map();
  const norm = s => s.trim().toLowerCase().replace(/\s+/g,'').replace(/,/g,'.').replace(/−/g,'-');
  const iseq = (a,b) => {
    const x = norm(a), y = norm(b);
    if (!x) return false;
    if (/^[-+]?\d+(?:\.\d+)?$/.test(x) && /^[-+]?\d+(?:\.\d+)?$/.test(y)) return Number(x) === Number(y);
    if (/^\d{1,2}:\d{2}$/.test(x) && /^\d{1,2}:\d{2}$/.test(y)) return x.padStart(5,'0') === y.padStart(5,'0');
    return x === y;
  };
  const info = () => $('inputscore').textContent = 'Отвечено: ' + ir.size + ' из ' + ins.length + '. Верно: ' + [...ir.values()].filter(Boolean).length + '.';
  ins.forEach(q => {
    const fields = [...q.querySelectorAll('input[data-expected]')];
    const feedback = q.querySelector('.koordinatpryam-feedback');
    const check = () => {
      if (fields.some(f => !f.value.trim())) { feedback.textContent = 'Заполните все поля.'; feedback.hidden = false; return; }
      const ok = fields.every(f => iseq(f.value,f.dataset.expected)); ir.set(q,ok);
      feedback.textContent = ok ? 'Верно!' : 'Неверно. Попробуйте ещё раз.';
      feedback.hidden = false; fields.forEach(f => { f.classList.remove('koordinatpryam-right','koordinatpryam-wrong'); f.classList.add(iseq(f.value,f.dataset.expected)?'koordinatpryam-right':'koordinatpryam-wrong'); });
      if (ok) q.querySelector('details').open = true;
      info();
    };
    q.querySelector('[data-check]').addEventListener('click',check);
    fields.forEach(f => f.addEventListener('keydown',e => { if (e.key === 'Enter') { e.preventDefault(); check(); } }));
  });
  $('inputreset').addEventListener('click',() => {
    ir.clear(); ins.forEach(q => {
      q.querySelectorAll('input[data-expected]').forEach(f => {f.value='';f.classList.remove('koordinatpryam-right','koordinatpryam-wrong');});
      q.querySelector('.koordinatpryam-feedback').hidden = true; q.querySelector('details').open=false;
    }); info();
  });
  info();

  gotovo('koordinatpryam');
}

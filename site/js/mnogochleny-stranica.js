import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('mnogochleny');
if (root) {
  const $ = (suffix) => document.getElementById('mnogochleny-' + suffix);
  const tabs = [...root.querySelectorAll('[data-grade]')];
  const stories = [...root.querySelectorAll('[data-story]')];
  const shown = (i) => {
    tabs.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.grade) === i)));
    stories.forEach((s) => { s.hidden = Number(s.dataset.story) !== i; });
  };
  tabs.forEach((b) => b.addEventListener('click', () => shown(Number(b.dataset.grade))));
  shown(0);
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
        b.classList.remove('mnogochleny-right','mnogochleny-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.mnogochleny-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('mnogochleny-right');
        });
        if (!ok) b.classList.add('mnogochleny-wrong');
        const feedback = q.querySelector('.mnogochleny-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('mnogochleny');
}

const numerics=document.getElementById('mnogochleny');
if(numerics)numerics.querySelectorAll('[data-numeric]').forEach(row=>{
 const inputs=[...row.querySelectorAll('[data-number]')], feedback=row.querySelector('[data-number-feedback]');
 const parse=raw=>{
   const s=raw.trim().replace('−','-');
   if(!/^[+-]?\d+$/.test(s))return null;
   const n=Number(s);
   return Number.isSafeInteger(n)?n:null;
 };
 const check=()=>{
   const values=inputs.map(input=>parse(input.value));
   if(values.some(n=>n===null)){feedback.textContent='Введите целое число в каждое поле.';return;}
   if(values.every((n,i)=>n===Number(inputs[i].dataset.value))){
     feedback.textContent='Верно!';row.querySelector('details').open=true;
   }else{feedback.textContent='Пока неверно. Проверьте вычисления и знаки.';}
 };
 row.querySelector('[data-number-check]').addEventListener('click',check);
 inputs.forEach(input=>input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check();}}));
});

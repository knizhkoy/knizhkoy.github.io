import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('geokoordinaty');
if (root) {
  const $ = (suffix) => document.getElementById('geokoordinaty-' + suffix);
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
        b.classList.remove('geokoordinaty-right','geokoordinaty-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.geokoordinaty-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('geokoordinaty-right');
        });
        if (!ok) b.classList.add('geokoordinaty-wrong');
        const feedback = q.querySelector('.geokoordinaty-feedback');
        feedback.textContent = ok ? 'Верно!' : 'Неверно. Посмотрите объяснение.';
        feedback.hidden = false;
        q.querySelector('details').open = true;
        score();
      });
    });
  });
  $('reset').addEventListener('click',clear);
  score();
  gotovo('geokoordinaty');
}

const coords=document.getElementById('geokoordinaty');
if(coords)coords.querySelectorAll('[data-coordinate]').forEach(row=>{
 const read=(n,d,max)=>{
   const raw=row.querySelector(n).value.trim(),dir=row.querySelector(d).value;
   if(raw===''||!['-1','0','1'].includes(dir))return null;
   const v=Number(raw);if(!Number.isInteger(v)||v<0||v>max||(v===0)!==(dir==='0'))return null;
   return v*Number(dir);
 };
 row.querySelector('[data-coordinate-check]').addEventListener('click',()=>{
   const lat=read('[data-lat-num]','[data-lat-dir]',90),lon=read('[data-lon-num]','[data-lon-dir]',180);
   const feedback=row.querySelector('[data-coordinate-feedback]');
   if(lat===null||lon===null){feedback.textContent='Введите градусы и выберите полушария.';return;}
   if(lat===Number(row.dataset.lat)&&lon===Number(row.dataset.lon)){feedback.textContent='Верно! '+row.dataset.answer;row.querySelector('details').open=true;}
   else{feedback.textContent='Пока неверно. Проверьте широту, долготу и полушария.';}
 });
});

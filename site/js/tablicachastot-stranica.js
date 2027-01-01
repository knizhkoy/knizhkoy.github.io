import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('tablicachastot');
if (root) {
  const $ = (suffix) => document.getElementById('tablicachastot-' + suffix);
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
        b.classList.remove('tablicachastot-right','tablicachastot-wrong');
        b.setAttribute('aria-pressed','false');
      });
      q.querySelector('details').open = false;
      q.querySelector('.tablicachastot-feedback').hidden = true;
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
          if (Number(el.dataset.option) === Number(q.dataset.correct)) el.classList.add('tablicachastot-right');
        });
        if (!ok) b.classList.add('tablicachastot-wrong');
        const feedback = q.querySelector('.tablicachastot-feedback');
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
  const rational = x => {
    if (x.length > 48) return null;
    if (/^[-+]?\d{1,24}\/\d{1,24}$/.test(x)) {
      const [n,d] = x.split('/').map(BigInt); return d===0n ? null : [n,d];
    }
    if (!/^[-+]?\d{1,24}(?:\.\d{1,20})?$/.test(x)) return null;
    const parts=x.split('.'), scale=10n**BigInt(parts[1]?.length || 0);
    const neg=parts[0].startsWith('-'), whole=BigInt(parts[0]), frag=BigInt(parts[1] || '0');
    return [whole*scale+(neg?-frag:frag),scale];
  };
  const gcd = (a,b) => {a=a<0n?-a:a;while(b){const t=a%b;a=b;b=t;}return a;};
  const iseq = (a,b,rule='number') => {
    const x=norm(a),y=norm(b);
    if(rule==='integer' && !/^[-+]?\d{1,24}$/.test(x))return false;
    const p=rational(x),q=rational(y);if(!p||!q)return false;
    if(rule==='reduced' && (!x.includes('/') || gcd(p[0],p[1])!==1n))return false;
    return p[0]*q[1]===q[0]*p[1];
  };
  const info = () => $('inputscore').textContent = 'Отвечено: ' + ir.size + ' из ' + ins.length + '. Верно: ' + [...ir.values()].filter(Boolean).length + '.';
  ins.forEach(q => {
    const fields = [...q.querySelectorAll('input[data-expected]')];
    const feedback = q.querySelector('.tablicachastot-feedback');
    const check = () => {
      if (fields.some(f => !f.value.trim())) { feedback.textContent = 'Заполните все поля.'; feedback.hidden = false; return; }
      const ok = fields.every(f => iseq(f.value,f.dataset.expected,f.dataset.rule)); ir.set(q,ok);
      feedback.textContent = ok ? 'Верно!' : 'Неверно. Попробуйте ещё раз.';
      feedback.hidden = false; fields.forEach(f => { f.classList.remove('tablicachastot-right','tablicachastot-wrong'); f.classList.add(iseq(f.value,f.dataset.expected,f.dataset.rule)?'tablicachastot-right':'tablicachastot-wrong'); });
      if (ok) q.querySelector('details').open = true;
      info();
    };
    q.querySelector('[data-check]').addEventListener('click',check);
    fields.forEach(f => f.addEventListener('keydown',e => { if (e.key === 'Enter') { e.preventDefault(); check(); } }));
  });
  $('inputreset').addEventListener('click',() => {
    ir.clear(); ins.forEach(q => {
      q.querySelectorAll('input[data-expected]').forEach(f => {f.value='';f.classList.remove('tablicachastot-right','tablicachastot-wrong');});
      q.querySelector('.tablicachastot-feedback').hidden = true; q.querySelector('details').open=false;
    }); info();
  });
  info();

  gotovo('tablicachastot');
}

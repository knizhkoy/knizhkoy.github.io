import { analyze, clean, limit } from './engine/simvoly.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = id => document.getElementById('si-' + id);
const input = $('text');
const put = (id, value) => { $(id).textContent = value; };
// Длинная строка без разделителей не должна растянуть страницу на тысячи экранов.
const preview = s => s.length <= 100 ? s : Array.from(s.slice(0,102)).slice(0,50).join('') + '…';
const duration = s => (s >= 60 ? Math.floor(s / 60) + ' мин ' : '') + s % 60 + ' с';
const fraction = n => n > 0 && n < 0.001 ? 'меньше 0,001' :
  n.toLocaleString('ru-RU', {maximumFractionDigits:3});
let result, timer, worker, backup;
function updateLimit() {
  const choice = $('preset').value;
  const custom = choice === 'own';
  $('custom').hidden = !custom;
  const unit = custom ? $('unit').value : choice.endsWith('w') ? 'words' : 'all';
  put('left', result ? limit(result, custom ? $('number').value : parseInt(choice,10), unit) : 'Считаем…');
}
function render(r) {
  result = r;
  for (const k of ['all','solid','words','sentences','lines','paragraphs']) put(k,r[k]);
  put('long',r.longest ? preview(r.longest) + ' (' + r.length + ')' : 'нет слов');
  put('aloud',duration(r.aloud));
  put('silent',duration(r.silent));
  put('a4',fraction(r.a4));
  put('sheets',fraction(r.sheets));
  put('top',r.top.map(x => preview(x.word) + ' × ' + x.n).join(', ') || 'Нет слов для списка.');
  put('repeat',r.repeats.length ? '' : 'Соседних повторов нет.');
  for (const x of r.repeats) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = x.word.length > 32 ? x.word.slice(0,30) + '…' : x.word;
    b.onclick = () => {
      input.focus();
      input.setSelectionRange(x.at,x.to);
    };
    $('repeat').appendChild(b);
  }
  put('state',r.all ? '' : 'Вставьте текст или напишите несколько слов.');
  updateLimit();
}
function calculate() {
  const s = input.value;
  if (s.length > 12000 && typeof Worker !== 'undefined') {
    try {
      worker = new Worker(new URL('./engine/simvoly.js', import.meta.url), {type:'module'});
      const current = worker;
      current.onmessage = e => {
        if (worker !== current) return;
        current.terminate();
        worker = null;
        render(e.data);
      };
      current.onerror = () => {
        if (worker !== current) return;
        current.terminate();
        worker = null;
        render(analyze(s));
      };
      current.postMessage(s);
      return;
    } catch { worker?.terminate(); worker = null; }
  }
  render(analyze(s));
}
function schedule() {
  clearTimeout(timer);
  worker?.terminate();
  worker = null;
  result = null;
  put('repeat','');
  put('state','Считаем…');
  updateLimit();
  timer = setTimeout(calculate,150);
}
document.getElementById('simvoly').addEventListener('input', () => schitaem('simvoly'), {once:true});
input.addEventListener('input', () => {
  backup = undefined;
  $('undo').disabled = true;
  put('message','');
  schedule();
});
for (const k of ['preset','number','unit']) $(k).addEventListener('input',updateLimit);
function replace(s) {
  if (input.value === s) { put('message','Текст не изменился.'); return; }
  backup = input.value;
  $('undo').disabled = false;
  input.value = s;
  put('message','Готово. Проверьте текст перед копированием.');
  schedule();
}
$('apply').onclick = () => replace(clean(input.value,$('action').value));
$('clear').onclick = () => { replace(''); input.focus(); };
$('undo').onclick = () => {
  if (backup === undefined) return;
  input.value = backup;
  backup = undefined;
  $('undo').disabled = true;
  put('message','Последнее изменение отменено.');
  schedule();
};
$('copy').onclick = async () => {
  if (!input.value) { put('message','Поле пустое.'); return; }
  try {
    await navigator.clipboard.writeText(input.value);
    put('message','Текст скопирован.');
  } catch {
    input.focus();
    input.select();
    put('message','Текст выделен. Выберите «Копировать» в меню устройства.');
  }
};
const quiz = analyze($('sample').textContent);
$('quiz').addEventListener('click', e => {
  const n = e.target.dataset.n;
  if (n) put('check',Number(n) === quiz.all ? 'Верно! Букв – 5, ещё один знак занимает пробел и один – точка.' :
    'Посчитайте каждую букву, пробел и точку. Попробуйте ещё раз.');
});
calculate();
gotovo('simvoly');

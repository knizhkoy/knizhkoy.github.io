import { gotovo } from './engine/zadachka.js';
const root = document.getElementById('gramzad2');
const norm = (s) => s.trim().toLocaleLowerCase('ru').replace(/[«»]/g,'').replace(/[–—-]/g,' ').replace(/[,.!?]+/g,' ').replace(/\s+/g,' ').trim();
for (const box of root.querySelectorAll('.gramzad2-task')) {
  const answer = box.querySelector('.gramzad2-answer');
  const expected = answer.querySelector('.gramzad2-key').textContent;
  const aliases = {'3':['три'], '4':['четыре'], 'передняя часть лодки':['переднюю часть лодки'], 'ёж':['еж'], 'грызёт':['грызет'], 'тёплый шарф':['теплый шарф'], 'берёза':['береза'], 'быстрый – скорый':['скорый – быстрый']};
  const accepted = [expected, ...(aliases[expected] || [])].map(norm);
  const label = document.createElement('label');
  label.textContent = 'Твой ответ';
  const input = document.createElement('input');
  input.className = 'gramzad2-input';
  input.type = 'text';
  input.autocomplete = 'off';
  input.spellcheck = false;
  label.appendChild(input);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn gramzad2-check';
  button.textContent = 'Проверить';
  const feedback = document.createElement('p');
  feedback.className = 'gramzad2-feedback';
  feedback.setAttribute('role','status');
  function check() {
    if (!input.value.trim()) { feedback.textContent = 'Запиши ответ.'; return; }
    feedback.textContent = accepted.includes(norm(input.value)) && (expected !== "Оли" || input.value.trim().startsWith("О")) ? 'Ответ совпал.' : 'Ответ отличается. Сравни с пояснением.';
    answer.open = true;
  }
  button.addEventListener('click',check);
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check();}});
  box.insertBefore(label,answer);
  box.insertBefore(button,answer);
  box.insertBefore(feedback,answer);
}
gotovo('gramzad2');

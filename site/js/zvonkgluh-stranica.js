import { gotovo } from './engine/zadachka.js';
const host=document.getElementById('zvonkgluh');
if(host){
 const select=host.querySelector('#zvonkgluh-select');
 select.addEventListener('change',()=>{
  host.querySelectorAll('[data-series]').forEach(el=>{
   el.hidden=select.value!=='all'&&el.dataset.series!==select.value;
  });
 });
 host.addEventListener('click',event=>{
  const btn=event.target.closest('[data-choice]');
  if(!btn||!host.contains(btn))return;
  const row=btn.closest('[data-correct]');
  row.querySelectorAll('[data-choice]').forEach(b=>{b.setAttribute('aria-pressed',String(b===btn));});
  const correct=btn.dataset.choice===row.dataset.correct;
  row.querySelector('.zvonkgluh-feedback').textContent=correct?'Верно!':'Попробуй ещё раз.';
 });
 gotovo('zvonkgluh');
}

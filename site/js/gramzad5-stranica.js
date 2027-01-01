import { gotovo } from './engine/zadachka.js';
const box=document.getElementById('gramzad5');
if(box){
 const total=box.querySelector('#gramzad5-total');
 const reset=box.querySelector('#gramzad5-reset');
 const tasks=Array.from(box.querySelectorAll('[data-task]'));
 const marks=new Map();
 function redraw(){
  total.textContent='Проверено: '+marks.size+' из '+tasks.length+'. Совпало: '+Array.from(marks.values()).filter(v=>v==='yes').length+'.';
 }
 for(const el of box.querySelectorAll('.gramzad5-label,textarea,.gramzad5-controls')) el.hidden=false;
 total.hidden=false;reset.hidden=false;
 box.addEventListener('click',e=>{
  const b=e.target.closest('button[data-mark]');
  if(!b || !box.contains(b))return;
  const task=b.closest('[data-task]');
  marks.set(task.dataset.task,b.dataset.mark);
  for(const z of task.querySelectorAll('button[data-mark]'))z.setAttribute('aria-pressed',String(z===b));
  redraw();
 });
 reset.addEventListener('click',()=>{
  marks.clear();
  for(const task of tasks){
   task.querySelector('textarea').value='';
   task.querySelector('details').open=false;
   for(const z of task.querySelectorAll('button[data-mark]'))z.setAttribute('aria-pressed','false');
  }
  redraw();
 });
 redraw();
}
gotovo('gramzad5');

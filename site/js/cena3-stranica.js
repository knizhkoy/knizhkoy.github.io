import { gotovo } from './engine/zadachka.js';
const host=document.getElementById('cena3');
if(host){
 const sel=host.querySelector('#cena3-series');
 function filter(){host.querySelectorAll('[data-series]').forEach(el=>{el.hidden=el.dataset.series!==sel.value;});}
 sel.addEventListener('change',filter);filter();
 function clear(t){t.querySelectorAll('input').forEach(el=>{el.value='';el.removeAttribute('data-state');el.removeAttribute('aria-invalid');});t.querySelector('.cena3-feedback').textContent='';t.querySelector('details').open=false;}
 host.addEventListener('input',e=>{if(e.target.tagName==='INPUT'){e.target.removeAttribute('data-state');e.target.removeAttribute('aria-invalid');e.target.closest('[data-task]').querySelector('.cena3-feedback').textContent='';}});
 host.addEventListener('click',e=>{
  if(e.target.id==='cena3-reset'){host.querySelectorAll('[data-task]').forEach(clear);return;}
  const b=e.target.closest('[data-check]');if(!b)return;
  const t=b.closest('[data-task]'),expected=t.dataset.answers.split(',').map(Number);let n=0;
  t.querySelectorAll('input').forEach((el,i)=>{const value=el.value.trim(),ok=/^[0-9]+$/.test(value)&&Number(value)===expected[i];el.dataset.state=ok?'ok':'wrong';el.setAttribute('aria-invalid',String(!ok));if(ok)n++;});
  t.querySelector('.cena3-feedback').textContent=n===expected.length?'Всё верно!':'Верных клеток: '+n+' из '+expected.length+'. Исправь остальные.';
 });
 gotovo('cena3');
}

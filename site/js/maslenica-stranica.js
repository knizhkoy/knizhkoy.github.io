import { gotovo } from './engine/zadachka.js';
const select=document.getElementById('maslenica-choice'),status=document.getElementById('maslenica-status');
if(select&&status){
 const sections=Array.from(document.querySelectorAll('.maslenica-scenario'));
 function show(){sections.forEach(s=>{s.hidden=select.value!=='all'&&s.dataset.scenario!==select.value});status.textContent=select.value==='all'?'2 сценария':'1 сценарий'}
 select.addEventListener('change',show);show();gotovo('maslenica');
}

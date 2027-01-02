import { gotovo } from './engine/zadachka.js';
const root=document.getElementById('matskazka');
if(root){
 const box=document.getElementById('matskazka-filter');
 const label=document.createElement('label');label.htmlFor='matskazka-grade';label.textContent='Показать сказки для класса';
 const select=document.createElement('select');select.id='matskazka-grade';
 for(const v of ['all','1','2','3','4']){
  const option=document.createElement('option');option.value=v;option.textContent=v==='all'?'Все классы':v+' класс';select.append(option);
 }
 box.append(label,select);
 const update=()=>root.querySelectorAll('[data-grade]').forEach(s=>{s.hidden=select.value!=='all' && select.value!==s.dataset.grade;});
 select.addEventListener('change',update);gotovo('matskazka');
}

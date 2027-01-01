import { gotovo } from './engine/zadachka.js';
const root=document.getElementById('moyamama');
if(root){
 const holder=document.getElementById('moyamama-filter');
 const label=document.createElement('label');label.htmlFor='moyamama-grade';label.textContent='Показать сочинения для класса';
 const select=document.createElement('select');select.id='moyamama-grade';
 for(const value of ['all','1','2','3','4','5']){
   const opt=document.createElement('option');opt.value=value;opt.textContent=value==='all'?'Все классы':value+' класс';select.append(opt);
 }
 holder.append(label,select);
 const update=()=>{root.querySelectorAll('[data-grade]').forEach(s=>{s.hidden=select.value!=='all' && select.value!==s.dataset.grade;});};
 select.addEventListener('change',update);
 gotovo('moyamama');
}

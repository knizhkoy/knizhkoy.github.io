import { gotovo } from './engine/zadachka.js';
const host=document.getElementById('matdikt3');
if(host){
 const select=host.querySelector('#matdikt3-tema');
 select.addEventListener('change',()=>{
  host.querySelectorAll('[data-series]').forEach(el=>{
   el.hidden=select.value!=='all'&&el.dataset.series!==select.value;
  });
 });
 gotovo('matdikt3');
}

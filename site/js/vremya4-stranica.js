import { gotovo } from './engine/zadachka.js';
const host=document.getElementById('vremya4');
if(host){
 const select=host.querySelector('#vremya4-tema');
 select.addEventListener('change',()=>{host.querySelectorAll('[data-series]').forEach(el=>{el.hidden=select.value!=='all'&&el.dataset.series!==select.value;});});
 gotovo('vremya4');
}

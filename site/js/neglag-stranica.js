import {razbor,voprosy,shag,PRAVILA} from './engine/neglag.js';
import {trenazher} from './engine/trenazher.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export async function zapusk(){
 const root=document.getElementById('neglag');if(!root||root.dataset.gotovo)return;
 const {gotovo,schitaem}=await import('./engine/zadachka.js');
 const pole=root.querySelector('#ng-slovo'),otv=root.querySelector('#ng-otvet');
 const update=()=>{const r=razbor(pole.value);
  if(!r.ok){otv.innerHTML='<p class="hint">'+esc(r.soobshchenie)+'</p>';return;}
  otv.innerHTML='<p class="sk-itogo">'+esc(r.otvet)+'</p><p>'+esc(r.pravilo)+'</p>'+r.varianty.map(v=>'<p><b>'+esc(v.otvet)+'</b> – '+esc(v.pravilo)+' '+esc(v.primer)+'</p>').join('');
 };
 pole.addEventListener('input',()=>{schitaem('neglag');update();});
 root.querySelector('#ng-primery').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;pole.value=b.dataset.t;schitaem('neglag');update();});
 update();
 trenazher({vzyat:()=>voprosy(15),shag,karta:q=>'<p><b>'+esc(q.text)+'</b></p><p>'+esc(PRAVILA[q.tip])+'</p>',imya:q=>esc(q.skob),nachali:()=>schitaem('neglag')});
 gotovo('neglag');
}
if(typeof document!=='undefined')zapusk();

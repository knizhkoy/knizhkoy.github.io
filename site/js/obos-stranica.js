import {pomoshch,ZAPYATYE,proverit,voprosy,shag,bezZap} from './engine/obos.js';
import {trenazher} from './engine/trenazher.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export async function zapusk(){
 const root=document.getElementById('obos');if(!root||root.dataset.gotovo)return;
 const {gotovo,schitaem}=await import('./engine/zadachka.js');
 const find=id=>root.querySelector('#ob-'+id);
 let s={slovo:'sush',mesto:'posle',vid:'raspr',uslovie:'net'};
 const update=()=>{
  const r=pomoshch(s);find('otvet').innerHTML='<p class="sk-itogo">'+esc(r.otvet)+'</p><p>'+esc(r.pravilo)+'</p><p><b>'+esc(r.primer)+'</b></p>';
  find('voprosy').querySelectorAll('button[data-k]').forEach(b=>{b.setAttribute('aria-pressed',String(s[b.dataset.k]===b.dataset.v));});
 };
 find('voprosy').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;schitaem('obos');s={...s,[b.dataset.k]:b.dataset.v};update();});
 let index=0;let selected=new Set();
 const render=()=>{
  const r=ZAPYATYE[index];find('fraza').innerHTML=r.slov.map((w,i)=>'<span class="obos-slovo">'+esc(w)+(i===r.slov.length-1?'':'<button type="button" id="ob-gap-'+(i+1)+'" data-gap="'+(i+1)+'" class="btn obos-gap" aria-label="Запятая после '+esc(w)+'" aria-pressed="'+selected.has(i+1)+'">'+(selected.has(i+1)?',':'·')+'</button>')+'</span>').join(' ');
 };
 function next(){index=Number(find('nomer').value);selected=new Set();find('proverka').textContent='';render();}
 find('nomer').addEventListener('change',()=>{schitaem('obos');next();});
 find('fraza').addEventListener('click',e=>{const b=e.target.closest('[data-gap]');if(!b)return;schitaem('obos');const n=Number(b.dataset.gap);if(selected.has(n))selected.delete(n);else selected.add(n);b.setAttribute('aria-pressed',String(selected.has(n)));b.textContent=selected.has(n)?',':'·';find('proverka').textContent='';});
 find('check').addEventListener('click',()=>{schitaem('obos');const q=proverit(ZAPYATYE[index],[...selected]);find('proverka').innerHTML=(q.verno?'Верно. ':'Есть ошибка. ')+esc(q.text)+'<br>'+esc(q.pravilo);});
 find('dalshe').addEventListener('click',()=>{schitaem('obos');find('nomer').value=String((index+1)%ZAPYATYE.length);next();});
 update();render();trenazher({vzyat:()=>voprosy(15),shag,karta:q=>'<p><b>'+esc(q.r.text)+'</b></p><p>'+esc(q.r.pravilo)+'</p>',imya:q=>bezZap(q.r),nachali:()=>schitaem('obos')});
 gotovo('obos');
}
if(typeof document!=='undefined')zapusk();

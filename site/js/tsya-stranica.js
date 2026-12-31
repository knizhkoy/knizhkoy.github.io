import {razbor,neznakomoe,PRIMERY,voprosy,shag} from './engine/tsya.js';
import {trenazher} from './engine/trenazher.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export async function zapusk(){
 const root=document.getElementById('tsya');if(!root||root.dataset.gotovo)return;
 const {gotovo,schitaem}=await import('./engine/zadachka.js');
 const f=k=>root.querySelector('#ts-'+k);
 function update(){
  const r=razbor(f('slovo').value);
  if(!r.ok){f('otvet').innerHTML='<p class="hint">'+esc(r.soobshchenie)+'</p>';return;}
  if(r.tip==='unknown'){f('otvet').innerHTML='<p>'+esc(r.soobshchenie)+'</p><p class="sostav-knopki"><button type="button" class="btn" data-inf="1">Что делать? Что сделать?</button> <button type="button" class="btn" data-inf="0">Что делает? Что делают? Что сделает?</button></p><p id="ts-unknown-otvet" role="status"></p>';return;}
  f('otvet').innerHTML='<p class="sk-itogo">'+esc(r.v)+' – '+esc(r.question)+'</p><p>'+esc(r.pravilo)+'</p><p>Сравните: '+esc(r.inf)+' – '+esc(r.fin)+(r.pl?' – '+esc(r.pl):'')+'.</p>';
 }
 f('slovo').addEventListener('input',()=>{schitaem('tsya');update();});
 f('primery').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;schitaem('tsya');f('slovo').value=b.dataset.t;update();});
 f('otvet').addEventListener('click',e=>{const b=e.target.closest('[data-inf]');if(!b)return;schitaem('tsya');const r=neznakomoe(f('slovo').value,b.dataset.inf==='1');f('unknown-otvet').textContent=r.ok?r.v+' – '+r.pravilo+' '+r.soobshchenie:r.soobshchenie;});
 function second(){const q=PRIMERY[Number(f('nomer').value)];f('predlozhenie').textContent=q.gap;f('v1').textContent=q.correct.endsWith('ться')?q.wrong:q.correct;f('v2').textContent=q.correct.endsWith('ться')?q.correct:q.wrong;f('proverka').textContent='';}
 f('nomer').addEventListener('change',()=>{schitaem('tsya');second();});
 f('v1').addEventListener('click',answer);f('v2').addEventListener('click',answer);
 function answer(e){schitaem('tsya');const q=PRIMERY[Number(f('nomer').value)],ok=e.currentTarget.textContent===q.word;f('proverka').textContent=(ok?'Верно. ':'Пока нет. ')+q.full+' '+q.why;}
 f('dalshe').addEventListener('click',()=>{schitaem('tsya');f('nomer').value=String((Number(f('nomer').value)+1)%PRIMERY.length);second();});
 update();second();
 trenazher({vzyat:()=>voprosy(15),shag,karta:q=>'<p><b>'+esc(q.full)+'</b></p><p>'+esc(q.why)+'</p>',imya:q=>esc(q.gap),nachali:()=>schitaem('tsya')});gotovo('tsya');
}
if(typeof document!=='undefined')zapusk();

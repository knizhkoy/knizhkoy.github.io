import {nayti,neNi,voprosy,shag} from './engine/chast.js';
import {trenazher} from './engine/trenazher.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export async function zapusk(){
 const root=document.getElementById('chast');if(!root||root.dataset.gotovo)return;
 const {gotovo,schitaem}=await import('./engine/zadachka.js');
 const find=k=>root.querySelector('#cs-'+k);
 const update=()=>{const r=nayti(find('slovo').value);find('otvet').innerHTML=r.ok?'<p class="sk-itogo">'+esc(r.slovo)+' – '+esc(r.razryad)+'</p><p>'+((r.razryad==='Формообразующая'||r.razryad==='Отрицательная')?'':'Смысловая частица. ')+esc(r.smysl)+'. '+esc(r.napisanie)+'</p><p><b>'+esc(r.primer)+'</b></p>'+(r.drugoe?'<p>'+esc(r.drugoe)+'</p>':''):'<p class="hint">'+esc(r.soobshchenie)+'</p>';find('list').value=r.ok?r.slovo:'';};
 find('slovo').addEventListener('input',()=>{schitaem('chast');update();});
 find('list').addEventListener('change',()=>{schitaem('chast');find('slovo').value=find('list').value;update();});
 let s={otricanie:true,usilenie:false,ustupka:false};
 const update2=()=>{const r=neNi(s);find('neotvet').innerHTML='<p class="sk-itogo">'+esc(r.otvet)+'</p><p>'+esc(r.pravilo)+'</p><p><b>'+esc(r.primer)+'</b></p>';find('nevoprosy').querySelectorAll('button[data-k]').forEach(b=>b.setAttribute('aria-pressed',String(s[b.dataset.k]===(b.dataset.v==='da'))));};
 find('nevoprosy').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;schitaem('chast');s={...s,[b.dataset.k]:b.dataset.v==='da'};update2();});
 update();update2();
 trenazher({vzyat:()=>voprosy(15),shag,karta:q=>'<p><b>'+esc(q.otvet)+'</b></p><p>'+esc(q.pravilo)+'</p>',imya:q=>esc(q.pole.replace(/[\[\]]/g,'')),nachali:()=>schitaem('chast')});
 gotovo('chast');
}
if(typeof document!=='undefined')zapusk();

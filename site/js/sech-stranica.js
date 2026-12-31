import {TELA,sechenie,znak} from './engine/sech.js';
import {ZADACHI,opis} from './engine/sech-zadachi.js';
import {svgSech} from './engine/sech-risunok.js';
import {voprosy,shag} from './engine/sech-trenazher.js';
import {trenazher} from './engine/trenazher.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const A=['M','N','K'];
export async function zapusk(){
 const root=document.getElementById('sech');if(!root||root.dataset.gotovo)return;
 const {gotovo,schitaem}=await import('./engine/zadachka.js');
 const f=k=>root.querySelector('#sc-'+k);let r,step=0,angle=0;
 const edges=()=>TELA[f('telo').value].edges;
 function apply(q){
  f('telo').value=q.telo;for(let i=0;i<3;i++){
   const item=q.choices[i],e=edges().find(x=>x.id===item.edge),rev=edges().find(x=>x.b+'-'+x.a===item.edge);
   f('edge'+i).innerHTML=edges().map(x=>'<option value="'+x.id+'">'+znak(x.a)+znak(x.b)+'</option>').join('');
   f('edge'+i).value=(e??rev).id;f('t'+i).value=String(Math.round((e?item.t:1-item.t)*100));
  }recalc();
 }
 function recalc(){
  const choices=A.map((_,i)=>({edge:f('edge'+i).value,t:Number(f('t'+i).value)/100}));
  for(let i=0;i<3;i++)f('val'+i).textContent=f('t'+i).value+'%';
  r=sechenie(f('telo').value,choices);step=r.ok?r.steps.length:0;render();
 }
 function render(){
  if(!r)return;
  f('svg').innerHTML=svgSech(r,{angle,step,aux:r.ok&&step<r.steps.length,size:7});
  f('otvet').textContent=r.ok?'Сечение: '+r.klass+(r.podvid?' ('+r.podvid+')':'')+' ('+r.ps.length+' верш.)':r.soobshchenie;
  f('step').textContent=r.ok?(step?'Шаг '+step+' из '+r.steps.length+': '+r.steps[step-1].text:'Исходный чертёж. Проверьте, какие точки лежат в одной грани.'):'';
  f('nazad').disabled=!r.ok||step===0;f('dalshe').disabled=!r.ok||step===r.steps.length;f('snachala').disabled=!r.ok||step===0;
 }
 f('telo').addEventListener('change',()=>{schitaem('sech');angle=0;const q=ZADACHI.find(q=>q.telo===f('telo').value);f('zad').value=String(q.id);apply(q);});
 f('zad').addEventListener('change',()=>{schitaem('sech');angle=0;apply(ZADACHI[Number(f('zad').value)]);});
 for(let i=0;i<3;i++){f('edge'+i).addEventListener('change',()=>{schitaem('sech');recalc();});f('t'+i).addEventListener('input',()=>{schitaem('sech');recalc();});}
 root.addEventListener('click',e=>{
  const b=e.target.closest('button[data-step],button[data-angle]');if(!b)return;schitaem('sech');
  if(b.dataset.step!==undefined&&r?.ok){step=b.dataset.step==='start'?0:Math.max(0,Math.min(r.steps.length,step+Number(b.dataset.step)));render();}
  if(b.dataset.angle!==undefined){angle=Math.max(-18,Math.min(18,angle+Number(b.dataset.angle)));render();}
 });
 apply(ZADACHI[0]);trenazher({vzyat:()=>voprosy(15),shag,karta:q=>'<p><b>'+esc(q.answer)+'</b></p><p>'+esc(q.why)+'</p>',imya:q=>esc(q.vopros),nachali:()=>schitaem('sech')});gotovo('sech');
}
if(typeof document!=='undefined')zapusk();

import {opis,MESYACY,GODY,VOZRAST} from './engine/kalprir.js';
import {mesyacList} from './engine/kalprir-list.js';
import {vSvg} from './engine/list.js';
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const options=(a,val)=>a.map(([v,t])=>'<option value="'+esc(v)+'"'+(String(v)===String(val)?' selected':'')+'>'+esc(t)+'</option>').join('');
export function zapusk(){
 const root=$('kalprir');if(!root)return;
 let started=false,busy=false,parts=[],nastr={year:2027,month:1,age:'sad'};
 const nachali=()=>{if(!started){started=true;import('./stats.js').then(({goal})=>goal('play',{igra:'kalprir'})).catch(()=>{});}};
 root.innerHTML='<form id="kp-form" class="sostav"><div class="sostav-vybor kp-controls"><label>Месяц<select id="kp-month">'+options(MESYACY.map((m,i)=>[i+1,m]),1)+'</select></label><label>Год<select id="kp-year">'+options(GODY.map(y=>[y,y]),2027)+'</select></label><label>Возраст<select id="kp-age">'+options(VOZRAST,'sad')+'</select></label></div><p class="hint">Неделя начинается с понедельника.</p><p id="kp-itog" role="status"></p><p class="sostav-knopki"><button id="kp-pdf" type="submit" class="btn primary">Скачать PDF</button></p><p id="kp-status" class="hint" role="status"></p><div id="kp-preview" class="kp-preview"></div></form>';
 const render=()=>{
  nastr={year:Number($('kp-year').value),month:Number($('kp-month').value),age:$('kp-age').value};
  try{
   parts=mesyacList(nastr.year,nastr.month,nastr.age);
   const t=opis(nastr.year,nastr.month,nastr.age);$('kp-itog').textContent=t;
   $('kp-preview').innerHTML='<svg viewBox="0 0 210 297" role="img" aria-label="'+esc(t)+'"><rect width="210" height="297" fill="#fff"/>'+vSvg(parts)+'</svg>';
   $('kp-pdf').disabled=busy;
  }catch(e){parts=[];$('kp-itog').textContent=e.message;$('kp-preview').innerHTML='';$('kp-pdf').disabled=true;}
  if(!busy)$('kp-status').textContent='';
 };
 for(const id of ['kp-month','kp-year','kp-age'])$(id).addEventListener('change',()=>{nachali();render();});
 $('kp-form').addEventListener('submit',async e=>{
  e.preventDefault();if(!parts.length||busy)return;nachali();busy=true;
  const copy=parts.slice(),v={...nastr},button=$('kp-pdf');button.disabled=true;$('kp-status').textContent='Собираем PDF…';
  try{
   const [{listyPdf},{shrift},{savePdf}]=await Promise.all([import('./engine/list-pdf.js'),import('./engine/holst.js'),import('./save-pdf.js')]);
   const name='Календарь природы – '+MESYACY[v.month-1]+' '+v.year+' – '+(v.age==='sad'?'детский сад':'школа');
   const bytes=await listyPdf([copy],await Promise.all([shrift('Regular'),shrift('Bold')]),name);
   await savePdf(bytes,name+'.pdf',$('kp-form'));$('kp-status').textContent='Лист готов.';
  }catch{$('kp-status').textContent='Не получилось собрать PDF. Обновите страницу и попробуйте ещё раз.';}
  busy=false;button.disabled=!parts.length;
 });
 render();root.dataset.gotovo='1';
}
if(typeof document!=='undefined')zapusk();

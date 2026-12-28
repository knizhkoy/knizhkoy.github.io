import {razbor, priznaki, forma, zadachi, peremeshat, varianty} from './engine/mestoim.js';
import {padezhi, voprosy, razryady} from './engine/mestoim-slova.js';
import {trenazher} from './engine/trenazher.js';
import {gotovo, schitaem} from './engine/zadachka.js';

const $=id=>document.getElementById(id);
function table(item) {
  const {entry:e,hits}=item;
  if(!e.cols.length) return '';
  const heads=e.cols.map(c=>'<th scope="col">'+(e.cols.length===1?'Форма':c.gender?c.gender+' род':'мн. число')+'</th>');
  const rows=padezhi.map((name,p)=>{
    const cells=e.cols.map(c=>{
      const selected=hits.some(h=>h.col===c&&h.cases.includes(p));
      const forms=c.forms[p].map(w=>forma(e,w,p)).join(', ')||'–';
      return '<td>'+(selected?'<mark>'+forms+'</mark>':forms)+'</td>';
    });
    return '<tr><th scope="row">'+name+'<br><small>'+voprosy[p]+'</small></th>'+cells.join('')+'</tr>';
  });
  return '<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Склонение слова '+e.base+'"><table class="sheets"><thead><tr><th>Падеж</th>'+heads.join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
}
function card(item,prep,prefix) {
  const {entry:e,word}=item;
  const title=prefix?prefix+' '+prep+' '+word.slice(prefix==='кое'?4:2):[prep,word].filter(Boolean).join(' ');
  const type=e.r===5?'вопросительное или относительное':razryady[e.r][0];
  let note='';
  if(e.r===5) note='В прямом вопросе это вопросительное местоимение. Если оно связывает части сложного предложения, то относительное.';
  if(e.r===1||['некого','нечего'].includes(e.base)) note='Именительного падежа нет. За начальную форму принимают родительный падеж.';
  if(e.person===3 && e.cols[0].gender) note='После многих предлогов нужна форма с «н». В таблице даны и варианты без предлога.';
  if(!e.cols.length) note='Подходит, если слово отвечает на вопрос «чей?», «чья?», «чьё?» или «чьи?».';
  if(e.cols.length===4) note=['каков','таков','всяк'].includes(e.base)?'Меняется по родам и числам. Косвенных падежей нет.':'Вопрос задавайте вместе с существительным. В винительном падеже выбор формы может зависеть от одушевлённости.';
  return '<section><div class="sk-itogo"><b>'+title+'</b> '+type+' местоимение</div>'+
    '<div>Начальная форма – <strong>'+e.base+'</strong>.</div>'+
    priznaki(item).map(x=>'<div>'+x+'</div>').join('')+
    (note?'<div class="hint">'+note+'</div>':'')+table(item)+'</section>';
}
function show() {
  const result=razbor($('me-slovo').value);
  const out=$('me-otvet');
  if(result.error){out.textContent=result.error;return}
  const items=result.items.filter(t=>t.entry.r!==6);
  out.innerHTML=(items.length>1?'<strong>Есть несколько разборов. Выберите подходящий по смыслу предложения. Учтите, что «е» может обозначать «ё».</strong>':'')+
    items.map(item=>card(item,result.prep,result.prefix)).join('<hr>');
}
const start=()=>schitaem('mestoim');
$('me-slovo').addEventListener('input',()=>{start();show()});
$('me-vybor').addEventListener('click',event=>{
  const btn=event.target.closest('[data-t]');
  if(btn){$('me-slovo').value=btn.dataset.t;start();show()}
});
show();
const bank=zadachi();
const reset=trenazher({
  vzyat:()=>peremeshat(bank.filter(q=>!$('me-tip').value||q.tip===$('me-tip').value)).slice(0,10),
  shag:({q,k})=>k?null:{pole:q.pole,vopros:q.vopros,v:varianty(q)},
  karta:q=>q.pole+'<br><strong>Ответ – '+q.answer+'.</strong> '+q.why,
  imya:q=>q.pole+' ('+q.answer+')',nachali:start
});
$('me-tip').addEventListener('change',()=>{start();reset()});
gotovo('mestoim');


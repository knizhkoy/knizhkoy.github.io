import { gotovo, schitaem } from './engine/zadachka.js';
import { trenazher } from './engine/trenazher.js';
import { proverit, karta, shag, round, names } from './engine/odnosostav.js';

const root=document.getElementById('odnosostav');
const field=root.querySelector('#od-text');
const output=root.querySelector('#od-result');
const begin=()=>schitaem('odnosostav');
const button=(id,t)=>'<button class="btn" type="button" id="od-'+id+'" data-answer="'+id+'">'+t+'</button>';
let answers=[], manual=false;

function render(focus=false){
  const r=proverit(field.value,answers,manual);
  if(r.hint) output.textContent=r.hint;
  else if(r.q) output.innerHTML=karta(r.q)+'<div class="odnosostav-actions">'+button('manual','Пройти по вопросам')+'</div>';
  else {
    const trail=r.history.map(([q,a])=>'<li>'+q+' <b>'+a+'</b></li>').join('');
    const body=r.options ? '<strong>Шаг '+(answers.length+1)+'. '+r.question+'</strong><div class="odnosostav-actions">'+r.options.map(([id,label])=>button(id,label)).join('')+'</div>'
      : 'По вашим ответам<div class="sk-itogo">'+r.title+'</div>'+r.why;
    output.innerHTML=(trail?'<ol>'+trail+'</ol>':'')+body+
      '<div class="odnosostav-actions">'+(answers.length?button('back','На шаг назад'):'')+
      (answers.length||manual?button('reset','Сначала'):'')+'</div>';
  }
  if(focus) output.querySelector('button')?.focus({preventScroll:true});
}
function reset(){
  answers=[]; manual=false; render();
}
field.addEventListener('input',()=>{begin(); reset();});
root.querySelector('#od-clear').addEventListener('click',()=>{
  begin(); field.value=''; reset(); field.focus();
});
root.querySelector('#od-samples').addEventListener('click',e=>{
  const b=e.target.closest('[data-t]');
  if(!b) return;
  begin(); field.value=b.dataset.t; reset();
});
output.addEventListener('click',e=>{
  const id=e.target.closest('[data-answer]')?.dataset.answer;
  if(!id) return;
  begin();
  if(id==='reset'){reset(); return;}
  if(id==='manual') manual=true;
  else if(id==='back') answers.pop();
  else answers.push(id);
  render(true);
});
const size=root.querySelector('#od-count');
const start=trenazher({vzyat:()=>round(Number(size.value)),shag,karta,
  imya:q=>q.text+' '+names[q.vid]+'.',nachali:begin});
size.addEventListener('change',()=>{begin();start();});
render();
gotovo('odnosostav');

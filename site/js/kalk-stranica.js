import {calculate,display,inserted,memoryAdd} from './engine/kalk.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id),input=$('kl-input');
const root=$('kalk');let memory=null,history=[],last=null,committed=false,show=false;
const mode=()=> $('kl-mode').value, angle=()=> $('kl-angle').value;
const out=$('kl-result');
function render(){
 $('kl-engineering').hidden=mode()!=='engineering';$('kl-angle-label').hidden=mode()!=='engineering';
 last=calculate(input.value,{mode:angle()});out.replaceChildren();
 const line=(t,cls)=>{const el=document.createElement('p');el.textContent=t;if(cls)el.className=cls;out.append(el);};
 if(last.error){line(input.value.trim()?last.error+' Место: знак '+last.pos+'.':'Введите выражение.','hint');}
 else{
  const d=last.decimal;
  if(mode()==='fraction'&&last.fraction!==null){line('= '+last.fraction,'sk-itogo');line('Смешанное число: '+last.mixed);line('Десятичная запись: '+(d.exact?'= ':'≈ ')+d.text);}
  else{line((d.exact?'= ':'≈ ')+d.text,'sk-itogo');if(last.fraction!==null&&!d.exact)line('Точно: '+last.fraction);}
 }
 const steps=$('kl-steps');steps.replaceChildren();steps.hidden=!show;
 if(show){if(last.steps.length){const ol=document.createElement('ol');for(const text of last.steps){const li=document.createElement('li');li.textContent=text;ol.append(li);}steps.append(ol);}else{steps.textContent=last.error?'Исправьте выражение, чтобы получить разбор.':'В выражении нет действий.';}}
 $('kl-order').textContent=show?'Скрыть порядок действий':'Показать порядок действий';
 $('kl-memory').textContent=memory?'M: '+display(memory):'Память пуста';
}
function historyView(){
 const el=$('kl-history');el.replaceChildren();
 if(!history.length){el.textContent='Пока нет вычислений.';return;}
 history.forEach((item,i)=>{const button=document.createElement('button');button.type='button';button.className='btn kalk-history-row';button.textContent=item.expression+' '+item.answer;button.dataset.history=i;el.append(button);});
}
function commit(){
 if(last.error)return;
 const answer=(last.decimal.exact?'= ':'≈ ')+last.decimal.text;
 history=[{expression:input.value,answer,angle:angle()},...history].slice(0,20);
 historyView();committed=true;render();
}
function write(text,start=input.selectionStart??input.value.length,end=input.selectionEnd??start){
 input.setRangeText(text,start,end,'end');committed=false;render();input.focus({preventScroll:true});
}
function keypad(k){
 schitaem('kalk');const pos=input.selectionStart??input.value.length,end=input.selectionEnd??pos;
 $('kl-message').textContent='';
 if(k==='C'){input.value='';committed=false;render();return;}
 if(k==='back'){if(pos!==end)write('',pos,end);else if(pos>0)write('',pos-1,pos);return;}
 if(k==='equal'){commit();return;}
 if(k==='MC'){memory=null;render();return;}
 if(k==='M+'||k==='M-'){if(last.error){$('kl-message').textContent='Сначала введите верное выражение.';return;}try{memory=memoryAdd(memory,last.value,k==='M-');render();}catch(e){$('kl-message').textContent=e.message;}return;}
 if(k==='MR'){if(!memory){$('kl-message').textContent='Память пуста.';return;}if(committed){input.value='';write(inserted(memory),0,0);}else write(inserted(memory));return;}
 if(k==='sign'){if(!input.value.trim()){write('-');return;}input.value=input.value.startsWith('-(')&&input.value.endsWith(')')?input.value.slice(2,-1):'-('+input.value+')';committed=false;render();return;}
 if(k.startsWith('fn:')){
  const name=k.slice(3);
  if(name==='root'||name==='log'){if(committed){input.value='';write(name+'(',0,0);}else write(name+'(');return;}
  if(pos!==end){write(name+'('+input.value.slice(pos,end)+')');return;}
  if(input.value.trim()&&!last.error){input.value=name+'('+input.value+')';committed=false;render();}
  else write(name+'(');return;
 }
 if(committed){
  if(['+','−','×','÷','^','²','³','!','%'].includes(k)&&!last.error){input.value=inserted(last.value);write(k,input.value.length);}
  else{input.value='';write(k,0,0);}return;
 }
 write(k);
}
root.addEventListener('click',e=>{
 const key=e.target.closest('[data-key]')?.dataset.key;
 const hist=e.target.closest('[data-history]')?.dataset.history;
 if(key!==undefined)keypad(key);
 if(hist!==undefined){const item=history[Number(hist)];input.value=item.expression;$('kl-angle').value=item.angle;committed=false;render();input.focus();}
});
input.addEventListener('input',()=>{schitaem('kalk');committed=false;render();});
input.addEventListener('keydown',e=>{
 if(e.key==='Enter'||e.key==='='){e.preventDefault();schitaem('kalk');commit();}
 else if(e.key==='Escape'){e.preventDefault();keypad('C');}
});
$('kl-mode').addEventListener('change',()=>{schitaem('kalk');render();});
$('kl-angle').addEventListener('change',()=>{schitaem('kalk');render();});
$('kl-order').addEventListener('click',()=>{show=!show;render();});
$('kl-clear-history').addEventListener('click',()=>{history=[];historyView();});
render();historyView();gotovo('kalk');

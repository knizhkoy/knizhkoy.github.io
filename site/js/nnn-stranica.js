import { dictionary, lookup, guide, round, task } from './engine/nnn.js';
import { trenazher } from './engine/trenazher.js';

if (typeof document !== "undefined" && document.getElementById("nnn")) {
  const { gotovo, schitaem } = await import("./engine/zadachka.js");
  const root=document.getElementById('nnn');
  const $=id=>root.querySelector('#'+id);
  const field=$('nn-slovo'), result=$('nn-otvet');
  let answers=[];
  let started=false;
  function start(){
    if(!started){ started=true; schitaem('nnn'); }
  }
  // В разметку попадают только строки из словаря и вопросы справочника.
  function card(q){
    return '<p class="sk-itogo">'+(q.context?q.context+' ':'')+q.phrase+' – '+q.letters+'</p><ol class="sk-shagi">'+
      q.steps.map(x=>'<li>'+x+'</li>').join('')+'</ol><p>'+q.rule+'</p>';
  }
  function show(){
    const r=lookup(field.value);
    if(r.error){ result.textContent=r.error; return; }
    if(r.variants){
      result.innerHTML='<p>Здесь возможны два смысла. Какой подходит к предложению?</p>'+r.variants.map(card).join('');
      return;
    }
    if(r.match){
      const q=r.match;
      const pair=dictionary.find(x=>x.from===q.from && x.type===(q.type==='dep'?'pair':'dep') && x.letters!==q.letters);
      result.innerHTML=card(q)+(pair?'<p>Сравните с другим случаем.</p><button class="btn" style="max-width:100%;white-space:normal" type="button" data-t="'+pair.phrase+'">'+pair.phrase+'</button>':'');
      return;
    }
    const g=guide(answers);
    const history=answers.map((yes,i)=>'<li>'+guide(answers.slice(0,i)).question+' <b>'+(yes?'Да':'Нет')+'</b></li>').join('');
    const button=(id,label)=>'<button type="button" class="btn" data-step="'+id+'">'+label+'</button> ';
    result.innerHTML=(r.model?'<p>Возможная начальная форма для сравнения</p>'+card(r.model):'')+
      '<p>Такой записи нет в словаре. Разберите слово по вопросам. Вывод относится к обычным случаям. Проверьте также <a href="#isklyucheniya">исключения</a>.</p>'+
      (history?'<ol>'+history+'</ol>':'')+(g.question?'<p><b>'+g.question+'</b></p>'+button('yes','Да')+button('no','Нет'):
      (g.letters?'<p class="sk-itogo">По вашим ответам – '+g.letters+'</p>':'')+'<p>'+g.rule+'</p>')+
      (answers.length?button('back','Назад')+button('reset','Сначала'):'');
  }
  function change(){ start(); answers=[]; show(); }
  field.addEventListener('input',change);
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b) return;
    if(b.dataset.t){ field.value=b.dataset.t; change(); field.focus(); return; }
    const k=b.dataset.step;
    if(!k) return;
    start();
    if(k==='back') answers.pop();
    else if(k==='reset') answers=[];
    else answers.push(k==='yes');
    show();
    result.querySelector('[data-step]')?.focus({preventScroll:true});
  });
  const topic=$('nn-tema');
  const again=trenazher({
    vzyat:()=>round(dictionary.filter(q=>!topic.value || topic.value.split(' ').includes(q.type))),
    shag:({q,k})=>k?null:task(q), karta:card, imya:q=>q.phrase+' – '+q.letters, nachali:start
  });
  topic.addEventListener('change',()=>{start();again();});
  show();
  gotovo('nnn');
}

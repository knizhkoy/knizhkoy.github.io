import {solve,show,tangent,stationary} from './engine/proizvodnaya.js';
import {chislo,chislom} from './engine/schet.js';
import {gotovo,schitaem,sluch,zadachka} from './engine/zadachka.js';

const el=id=>document.getElementById('pz-'+id);
const field=el('f'),coord=el('a');
let result;
function point() {
  const out=el('point');
  if(!result) {out.textContent='Сначала проверьте запись функции.';return;}
  try {
    const {answer,line,note}=tangent(result,coord.value);
    out.innerHTML='<p>'+answer+'</p><p class="sk-itogo"><span>Касательная</span><b>y '+(note?'≈ ':'= ')+line+'</b></p>'+
      (note?'<p class="hint">'+note+'</p>':'');
  } catch(e) {out.textContent=e.message;}
}
function render() {
  const out=el('out'),roots=el('roots');
  try {
    result=solve(field.value);
    out.innerHTML='<p class="sk-itogo"><span>f′(x) =</span><b>'+result.formula+'</b></p>'+
      '<details open><summary>Шаги решения</summary><ol class="sk-shagi">'+
      result.steps.map(([rule,line])=>'<li><b>'+rule+'</b><br>'+line+'</li>').join('')+'</ol></details>';
    const r=stationary(result);
    roots.innerHTML=[r.equation,r.detail,r.message,...(r.points||[]).map(p=>'<b>'+p.label+'</b>')]
      .filter(Boolean).map(t=>'<p>'+t+'</p>').join('');
  } catch(e) {
    result=null;
    out.textContent=e.message;
    roots.textContent='Исправьте функцию в первом поле.';
  }
  point();
}
field.addEventListener('input',()=>{schitaem('proizvodnaya');render();});
coord.addEventListener('input',()=>{schitaem('proizvodnaya');point();});
el('buttons').addEventListener('click',event=>{
  const t=event.target.closest('[data-t]')?.dataset.t;
  if(!t) return;
  field.value=t;
  coord.value=t.includes('/')?'2':'1';
  schitaem('proizvodnaya');
  render();
});
zadachka(el('quiz'),'proizvodnaya',()=>{
  const a=sluch(2,6),b=sluch(1,9),x=sluch(-3,3);
  const r=solve(a+'x²−'+b+'x+1'),answer=2*a*x-b;
  return {vopros:'<p>Найдите f′('+show(['#',chislo(String(x))])+'), если f(x) = '+show(r.f)+'.</p>',
    verno:s=>{const n=chislo(s);return !!n&&chislom(n)===answer;},
    otvet:String(answer).replace('-','−'),
    razbor:'<p>f′(x) = '+r.formula+'. Подставьте '+String(x).replace('-','−')+' вместо x в производную.</p>'};
},'одно число');
render();
gotovo('proizvodnaya');

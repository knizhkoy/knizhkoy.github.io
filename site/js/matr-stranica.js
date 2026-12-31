import {calculate,paste,str,dec} from './engine/matr.js';
import { QUESTIONS, questionOptions } from './engine/matr-slova.js';
import {esc} from './engine/schet.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {trenazher} from './engine/trenazher.js';
const $=id=>document.getElementById(id);
const binary=['add','sub','mul','gauss','cramer','solveinv'],systems=['gauss','cramer','solveinv'];
const fields=(k)=>[...$('mt-grid-'+k).querySelectorAll('input')];
const get=k=>Array.from({length:Number($('mt-'+k+'r').value)},(_,i)=>fields(k).slice(i*Number($('mt-'+k+'c').value),(i+1)*Number($('mt-'+k+'c').value)).map(e=>e.value));
function grid(k,old=[]){
 const r=Number($('mt-'+k+'r').value),c=Number($('mt-'+k+'c').value),el=$('mt-grid-'+k);
 el.replaceChildren();el.dataset.cols=c;el.style.gridTemplateColumns=`repeat(${c}, minmax(58px, 1fr))`;
 for(let i=0;i<r;i++)for(let j=0;j<c;j++){const e=document.createElement('input');e.type='text';e.id=`mt-${k}-${i+1}-${j+1}`;e.autocomplete='off';e.spellcheck=false;e.setAttribute('aria-label',`Матрица ${k.toUpperCase()}, строка ${i+1}, столбец ${j+1}`);e.value=old[i]?.[j]??'';el.append(e);}
}
function set(k,A){$('mt-'+k+'r').value=A.length;$('mt-'+k+'c').value=A[0].length;grid(k,A);}
const render=(A,approx=false)=>'<div class="matr-scroll"><table class="matr-matrix"><tbody>'+A.map(r=>'<tr>'+r.map(x=>'<td>'+esc(str(x))+(approx&&x&&dec(x)?'<small>'+esc(dec(x))+'</small>':'')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function result(){
 const op=$('mt-op').value;
 $('mt-b').hidden=!binary.includes(op);$('mt-number-label').hidden=!['scale','power'].includes(op);
 $('mt-number-name').textContent=op==='power'?'Степень (0–6)':'Множитель';
 const r=calculate(op,get('a'),binary.includes(op)?get('b'):[],$('mt-number').value);
 const output=$('mt-result');
 let s=r.error?`<p class="net">${esc(r.error)}</p>`:`<p class="sk-itogo">${r.value!==undefined?'Ответ: '+esc(str(r.value))+(dec(r.value)?' '+esc(dec(r.value)):''):'Ответ'}</p>${r.note?'<p>'+esc(r.note)+'</p>':''}${r.matrix?render(r.matrix,true):''}`;
 if(r.steps?.length)s+='<h3>Решение по шагам</h3>'+r.steps.map((step,i)=>'<div class="matr-step"><p>'+String(i+1)+'. '+esc(step.text)+'</p>'+render(step.matrix)+'</div>').join('');
 output.innerHTML=s;
}
function sample(){
 const op=$('mt-op').value;
 set('a',systems.includes(op)?[[2,1],[1,-1]]:[[1,2],[3,4]]);
 set('b',systems.includes(op)?[[5],[1]]:[[5,6],[7,8]]);
 $('mt-number').value='2';result();
}
for(const k of ['a','b']){
 for(const part of ['r','c'])$(`mt-${k}${part}`).addEventListener('change',()=>{schitaem('matr');const cols=Number($('mt-'+k+'c').value),rows=Number($('mt-'+k+'r').value),old=Array.from({length:fields(k).length},(_,i)=>fields(k)[i].value);const oldCols=Number($('mt-grid-'+k).dataset.cols)||2;grid(k,Array.from({length:Math.ceil(old.length/oldCols)},(_,i)=>old.slice(i*oldCols,(i+1)*oldCols)));$('mt-grid-'+k).dataset.cols=cols;result();});
 $('mt-grid-'+k).addEventListener('input',()=>{schitaem('matr');result();});
 $('mt-paste-'+k).addEventListener('click',()=>{try{set(k,paste($('mt-text-'+k).value));$('mt-paste-error-'+k).textContent='';schitaem('matr');result();}catch(e){$('mt-paste-error-'+k).textContent=e.message;}});
}
$('mt-number').addEventListener('input',()=>{schitaem('matr');result();});
$('mt-op').addEventListener('change',()=>{schitaem('matr');result();});
$('mt-example').addEventListener('click',()=>{schitaem('matr');sample();});
$('mt-clear').addEventListener('click',()=>{schitaem('matr');for(const k of ['a','b']){fields(k).forEach(e=>{e.value='';});$('mt-text-'+k).value='';$('mt-paste-error-'+k).textContent='';}result();});
sample();
let turn=0;trenazher({vzyat:()=>{const a=QUESTIONS.map((q,i)=>({...q,i}));const start=(turn++*11)%a.length;return [...a.slice(start),...a.slice(0,start)].slice(0,14);},shag:d=>d.k?null:{pole:'<p class="mr-fraza">'+esc(d.q.ask)+'</p>',vopros:'Выберите ответ:',v:questionOptions(d.q,d.q.i).map(t=>({t:esc(t),verno:t===d.q.answer,h:'Попробуйте ещё раз.'}))},karta:q=>'<p><b>'+esc(q.answer)+'</b>. '+esc(q.explanation)+'</p>',imya:q=>esc(q.ask),nachali:()=>schitaem('matr')});
gotovo('matr');

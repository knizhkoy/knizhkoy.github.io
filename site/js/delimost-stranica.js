import {PRIZNAKI,proveritChislo,zadaniyaDelimost} from './engine/delimost.js';
import {trenazher} from './engine/trenazher.js';
const esc=s=>String(s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
let started=false;
function nachali(){if(started)return;started=true;void import('./stats.js').then(m=>m.goal('play',{igra:'delimost'})).catch(()=>{});}
export function renderResult(r){
 const yes=r.rezultaty.filter(x=>x.da).map(x=>x.delitel);
 return `<p class="del-answer"><strong>Ответ:</strong> ${esc(r.chislo)} ${yes.length?'делится на '+yes.join(', '):'не делится ни на один из указанных делителей'}.</p>${r.poyasnenie?'<p>'+esc(r.poyasnenie)+'</p>':''}
 <div class="del-results">${r.rezultaty.map(x=>`<details class="bukva"><summary>На ${x.delitel}: <strong>${x.da?'Да':'Нет'}</strong></summary><p>${esc(x.pravilo)}</p><ol>${x.shagi.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol><p>Остаток от деления${/^[-−]/.test(r.chislo??'')?' числа без знака минус':''}: ${x.ostatok}.</p></details>`).join('')}</div>`;
}
export function mount(root){
 if(!root||root.dataset.delReady)return;root.dataset.delReady='1';
 root.innerHTML=`
 <section class="sostav del-panel ym-hide-content ym-disable-keys" aria-label="На что делится число?">
 <div class="sostav-vybor del-choices"><label for="del-chislo">Целое число (до 30 цифр)<input id="del-chislo" type="text" inputmode="numeric" maxlength="31" value="132" autocomplete="off" spellcheck="false"></label><label for="del-tr-d-view">Какой признак разобрать<select id="del-tr-d-view"><option value="">Все</option>${PRIZNAKI.map(r=>`<option value="${r.delitel}">На ${r.delitel}</option>`).join('')}</select></label></div>
 <div class="sostav-otvet" id="del-result" aria-live="polite"></div></section>
 <section class="sostav del-panel" id="trenazher"><h2>Тренажёр</h2><div class="sostav-vybor del-choices">
 <label>Вид задания<select id="del-tr-tip"><option value="smeshannye">Вперемешку</option><option value="da-net">Делится или нет</option><option value="zvezdochka">Цифра вместо *</option></select></label>
 <label>Делитель<select id="del-tr-d"><option value="">Все признаки</option>${PRIZNAKI.map(r=>`<option>${r.delitel}</option>`).join('')}</select></label>
 <label>Заданий<select id="del-tr-n"><option>10</option><option>20</option><option>30</option></select></label></div>
 <p id="tr-schet" role="status"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" class="del-choices" role="group" aria-label="Варианты ответа"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" hidden></div><div id="tr-knopki" class="sostav-knopki"></div></section>`;
 const $=id=>root.querySelector('#'+id);
 function render(){
  const el=$('del-result'),v=$('del-chislo').value;
  if(!v.trim()){el.textContent='Введите число, чтобы увидеть признаки.';return;}
  try{
   const r=proveritChislo(v);
   el.innerHTML=renderResult(r);
   const d=$('del-tr-d-view').value;
   if(d){
    const details=[...el.querySelectorAll('details')],i=PRIZNAKI.findIndex(a=>String(a.delitel)===d);
    details[i].open=true;details.forEach((a,j)=>{a.hidden=j!==i});
   }
  }catch(e){el.textContent=e.message;}
 }
 $('del-chislo').addEventListener('input',()=>{nachali();render()});$('del-tr-d-view').addEventListener('change',()=>{nachali();render()});render();
 let seed=Math.floor(Math.random()*4294967296);
 const restart=trenazher({
 vzyat:()=>zadaniyaDelimost($('del-tr-tip').value,Number($('del-tr-n').value),seed++,$('del-tr-d').value?[Number($('del-tr-d').value)]:undefined),
 shag:d=>d.k?null:{pole:esc(d.q.vopros),vopros:d.q.tip==='zvezdochka'?'Выбери полный набор подходящих цифр.':'Выбери ответ.',v:d.q.varianty.slice().sort((a,b)=>a.localeCompare(b,'ru')).map(t=>({t:esc(t),verno:t===d.q.otvet,h:'Вспомни соответствующий признак делимости.'}))},
 karta:q=>`<p><b>${esc(q.otvet)}</b></p><p>${esc(q.poyasnenie)}</p>`,imya:q=>esc(q.vopros+' Ответ: '+q.otvet),nachali
 });
 for(const id of ['del-tr-tip','del-tr-n','del-tr-d'])$(id).addEventListener('change',()=>{nachali();restart()});
 root.dataset.gotovo='1'; if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
if(typeof document!=='undefined'){const start=()=>mount(document.getElementById('delimost'));if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();}

import {razobrat,esc,REZHIMY,vzyat} from './engine/znak.js';
import {trenazher} from './engine/trenazher.js';
export function zapusk(){
const root=document.getElementById('myagkiy');
if(!root)return;
const $=id=>document.getElementById(id);
let started=false;
const start=()=>{if(!started){started=true;import('./stats.js').then(({goal})=>goal('play',{igra:'znak'})).catch(()=>{});}};
const vybor=(a)=>a.map(([x,t])=>'<option value="'+esc(x)+'">'+esc(t)+'</option>').join('');
root.innerHTML='<div class="sostav"><label for="zn-word">Введите слово с ь или ъ</label><input id="zn-word" type="text" value="семья" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false"><div id="zn-result" class="sostav-otvet" aria-live="polite"></div></div>'+
 '<h2 id="trenazher">Проверьте себя</h2><div class="sostav"><div class="sostav-vybor zn-controls"><label>Вид задания<select id="zn-mode">'+vybor(REZHIMY)+'</select></label><label>Число заданий<select id="zn-count"><option value="5">5</option><option value="10" selected>10</option></select></label></div>'+
 '<p id="tr-schet" role="status"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" role="group" aria-label="Варианты ответа"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" class="sostav-otvet" hidden></div><p id="tr-knopki" class="sostav-knopki"></p></div>';
function render(){
 const r=razobrat($('zn-word').value);
 if(!r.ok){$('zn-result').innerHTML='<p>'+esc(r.oshibka)+'</p>';return;}
 const mark=[...r.slovo].map((s,i)=>r.signs.some(z=>z.i===i)?'<b class="zn-letter">'+esc(s)+'</b>':esc(s)).join('');
 $('zn-result').innerHTML=(r.corrected?'<p>Правильно: <b id="zn-correct">'+esc(r.corrected)+'</b></p>':'')+
 '<p class="zn-big">'+mark+'</p>'+r.signs.map(z=>'<p><b>'+esc(z.nazvanie)+'</b></p><p>'+esc(z.p)+'</p>').join('')+
 (r.slogi?'<p>По слогам: '+esc(r.slogi)+'</p>':'')+(r.napominanie?'<p class="hint">'+esc(r.napominanie)+'</p>':'');
}
render();
$('zn-word').addEventListener('input',()=>{start();render();});
const change=trenazher({vzyat:()=>vzyat($('zn-mode').value,Number($('zn-count').value)),
 shag:({q,k})=>k?null:{pole:'<p class="zn-pole">'+esc(q.pole).replace(/_/g,'▁')+'</p>',vopros:esc(q.vopros),v:q.v.map(x=>({...x,t:esc(x.t)}))},
 karta:q=>'<p>'+esc(q.answer)+'</p>',imya:q=>esc(q.pole+' – '+q.answer),nachali:start});
for(const id of ['zn-mode','zn-count'])$(id).addEventListener('change',()=>{start();change();});
root.dataset.gotovo='1';
if(location.hash){const id=decodeURIComponent(location.hash.slice(1));document.getElementById(id)?.scrollIntoView();}
}
if(typeof document!=='undefined')zapusk();

import {GROUPS,getSign,znakSvg,filterSigns,questions} from './engine/znaki.js';
const statGoal = (...args) => import('./stats.js').then(({goal})=>goal(...args));
import {AGES} from './engine/znaki-dannye.js';
import {trenazher} from './engine/trenazher.js';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
export function mount(root){
 let once=false;const goal=()=>{if(!once){once=true;statGoal('play',{igra:'znaki'});}};
 root.innerHTML=`<section class="sostav"><div class="sostav-vybor"><label>Поиск <input id="z-search" placeholder="5.16 или дети"></label><label>Группа <select id="z-group"><option value="0">Все группы</option>${GROUPS.map((g,i)=>`<option value="${i+1}">${g}</option>`).join('')}</select></label><label>Возраст <select id="z-age"><option value="0">Все возрасты</option>${AGES.map((a,i)=>`<option value="${i+1}">${a}</option>`).join('')}</select></label></div><div id="z-detail" class="sostav-otvet"></div><p id="z-count" class="hint"></p><div id="z-grid" class="zn-grid"></div></section>
 <section class="sostav" id="trening"><h2>Проверь себя</h2><div class="sostav-vybor"><label>Вид задания <select id="z-mode"><option value="name">Что за знак?</option><option value="picture">Найди знак по названию</option><option value="group">Какая группа?</option><option value="situation">Как поступить?</option></select></label></div><p id="tr-schet"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty"></div><p id="tr-otvet" aria-live="polite"></p><div id="tr-itog"></div><div id="tr-knopki"></div></section>`;
 const $=id=>root.querySelector('#'+id);
 function detail(s){$('z-detail').innerHTML=s?`<div class="zn-selected" id="znak-${s.id.replaceAll('.','-')}">${znakSvg(s.id)}<div><b>${s.id} «${esc(s.name)}»</b><p>${esc(s.meaning)}</p><p><b>Где:</b> ${esc(s.where)}</p><p><b>Не путайте:</b> ${esc(s.confuse)}</p></div></div>`:'<p>Совпадений нет. Измените поиск.</p>';}
 function render(initial=false){const ss=filterSigns($('z-search').value,$('z-group').value,$('z-age').value);$('z-count').textContent='Знаков: '+ss.length;$('z-grid').innerHTML=ss.map(s=>`<button class="btn zn-tile" type="button" data-zn="${s.id}">${znakSvg(s.id)}<span>${s.id} ${esc(s.name)}</span></button>`).join('');detail(initial?getSign('5.19.1'):ss[0]);}
 root.addEventListener('input',e=>{if(e.target.id==='z-search'||e.target.id==='z-group'||e.target.id==='z-age'){goal();render();}});
 root.addEventListener('click',e=>{const b=e.target.closest('[data-zn]');if(b){goal();detail(getSign(b.dataset.zn));$('z-detail').scrollIntoView({block:'nearest',behavior:'smooth'});}});
 // Для таблицы и тренажёра используем тот же модуль рисунков, что и для поиска.
 root.ownerDocument.querySelectorAll('.zn-scroll [data-sign]').forEach(el=>{
   el.innerHTML=znakSvg(el.dataset.sign);
 });
 render(true);
 const quiz=trenazher({vzyat:()=>shuffle(questions($('z-mode').value)).slice(0,10).map(q=>({...q,options:shuffle(q.answers.map((a,i)=>({a,correct:i===q.correct})))})),shag:d=>d.k?null:({pole:d.q.photo?'<img class="zn-scene" src="kart/doroga-'+d.q.photo+'.webp" alt="'+esc(d.q.alt)+'">':d.q.image?znakSvg(d.q.image):'',vopros:esc(d.q.prompt),v:d.q.options.map(x=>({t:d.q.icons?znakSvg(x.a):esc(x.a),verno:x.correct,h:'Попробуй ещё раз.'}))}),karta:q=>{
   const id=q.icons?q.answers[q.correct]:q.image;
   const sign=id&&getSign(id);
   const key=sign?id+' '+sign.name+' – '+GROUPS[sign.group-1]:q.answers[q.correct];
   return '<p><b>'+esc(key)+'</b></p>'+(key===q.explain?'':'<p>'+esc(q.explain)+'</p>')
     +(sign?'<p>'+esc(sign.where)+'</p>':'');
 },imya:q=>esc(q.image?q.image+' '+getSign(q.image).name:q.prompt),nachali:goal});
 $('z-mode').addEventListener('change',()=>{goal();quiz();});
 root.dataset.gotovo='1';
 if(location.hash&&location.hash!=='#znaki')requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
}
if(typeof document!=='undefined'){const el=document.getElementById('znaki');if(el)mount(el);}

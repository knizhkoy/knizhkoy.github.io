// Поиск и тренажёр. Ввод пользователя остаётся на устройстве.
import {STRANY,REGIONS,poisk,vybor,zadaniya} from './engine/strany.js';
import {trenazher} from './engine/trenazher.js';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opt=(v,t)=>`<option value="${esc(v)}">${esc(t)}</option>`;
export function renderResults(q,vid='vse'){
 if(!q.trim())return '<p class="hint">Введите название страны или столицы.</p>';
 const res=poisk(q,vid);
 if(!res.length)return '<p>Не нашли совпадения. Проверьте написание или смените направление поиска.</p>';
 return res.map(({strana:s,tip,score})=>`<article class="strany-result"><p class="strany-answer">${esc(s.nazvanie)} <span aria-hidden="true">→</span> <strong>${esc(s.stolicy.join(', '))}</strong></p>${score>=30?'<p class="hint">Похожее написание. Проверьте, это ли вы ищете.</p>':''}${tip==='osoboe'?'<p class="hint">Связанное название, не обязательно нынешняя столица.</p>':''}<p>${esc(s.region)} · ${esc(s.valyuta)}</p><p>Языки: ${esc(s.yazyki)}.</p>${s.nazvanie!==s.oksm?'<p class="hint">ОКСМ: '+esc(s.oksm)+'.</p>':''}${s.prim?'<p class="hint">'+esc(s.prim)+'</p>':''}</article>`).join('');
}
export function initStrany(root,dep={}){
 if(!root||root.dataset.gotovo)return;
 root.classList.add('ym-hide-content');
 root.innerHTML=`<section class="sostav" aria-label="Поиск страны или столицы">
 <form id="str-form"><div class="sostav-vybor"><label>Название <input id="str-q" type="search" value="Австралия" maxlength="100" autocomplete="off" spellcheck="false" aria-describedby="str-hint"></label><label>Искать <select id="str-dir">${opt('vse','Оба варианта')}${opt('strana','По стране')}${opt('stolica','По столице')}</select></label></div></form>
 <div id="str-result" class="sostav-otvet" aria-live="polite" role="status"></div>
 <p class="hint" id="str-hint">Можно вводить с ошибками и без дефисов. <span class="klav">Tab – перейти к следующему полю.</span></p></section>
 <h2 id="trenazher">Тренажёр «Страны и столицы»</h2><div class="sostav">
 <div class="sostav-vybor"><label>Часть света <select id="str-region">${opt('vse','Весь мир')}${REGIONS.map(r=>opt(r,r)).join('')}</select></label><label>Сложность <select id="str-level">${opt('1','40 основных')}${opt('vse','Все страны')}</select></label><label>Что назвать <select id="str-tr-dir">${opt('strana','Столицу')}${opt('stolica','Страну')}${opt('mix','Вперемешку')}</select></label><label>Заданий <select id="str-count">${opt('10','10')}${opt('5','5')}${opt('20','20')}</select></label></div>
 <p class="hint" id="str-available" role="status"></p><div id="str-tr"><p id="tr-schet" role="status"></p><div id="tr-pole"></div><p id="tr-vopros"></p><div id="tr-varianty" class="strany-variants"></div><p id="tr-otvet" role="status"></p><div id="tr-itog" class="sostav-otvet" hidden></div><p id="tr-knopki" class="sostav-knopki"></p></div></div>`;
 const $=id=>root.querySelector('#'+id);
 let started=false;
 const nachali=()=>{if(started)return;started=true;(dep.stats||import('./stats.js')).then(({goal})=>goal('play',{igra:'strany'})).catch(()=>{});};
 const draw=()=>{$('str-result').innerHTML=renderResults($('str-q').value,$('str-dir').value);};
 $('str-form').addEventListener('submit',e=>e.preventDefault());$('str-q').addEventListener('input',()=>{draw();nachali();});$('str-dir').addEventListener('change',()=>{draw();nachali();});draw();
 function options(){return {region:$('str-region').value,uroven:$('str-level').value,dir:$('str-tr-dir').value,kolichestvo:Number($('str-count').value)};}
 function available(){
  const o=options(),n=vybor(o.region,o.uroven,true).length;
  $('str-available').textContent=n?'Доступно: '+n+(n<o.kolichestvo?'. В этой серии будет '+n+'.':'.'):'В этом уровне нет стран этой части света. Выберите другой уровень.';
  $('str-tr').hidden=!n;return n;
 }
 const start=trenazher({vzyat:()=>zadaniya(options()),shag:({q,k})=>k?null:{pole:'<p class="strany-question">'+esc(q.uslovie)+'</p>',vopros:esc(q.vopros),v:q.varianty.map(t=>({t:esc(t),verno:t===q.otvet,h:'Вспомните пару из таблицы стран и столиц.'}))},karta:q=>'<p><b>'+esc(q.uslovie)+' → '+esc(q.otvet)+'</b></p><p>'+esc(q.poyasnenie)+'</p>',imya:q=>esc(q.uslovie)+' → '+esc(q.otvet),nachali});
 for(const id of ['str-region','str-level','str-tr-dir','str-count'])$(id).addEventListener('change',()=>{nachali();if(available())start();});
 available();root.dataset.gotovo='1';if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
if(typeof document!=='undefined'){const root=document.getElementById('strany');if(root)initStrany(root);}

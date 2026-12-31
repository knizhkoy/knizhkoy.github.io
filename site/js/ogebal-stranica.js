import {SUBJECTS,IDs,perevod,slozhit,celOcenka,moi,granicy,shkala2026} from './engine/ogebal.js';
import {gotovo,schitaem,zadachka} from './engine/zadachka.js';
import {report} from './engine/ogebal-report.js';
const root=document.getElementById('ogebal');
const q=id=>document.getElementById('og-'+id);
const fmt=n=>String(n).replace('.',',');
const pct=(n,d)=>{const a=n*100/d,b=Math.round(a*10)/10;return (a===b?'= ':'≈ ')+fmt(b)+'%'};
const range=([a,b])=>a+'–'+b;
const ball=n=>n%100>=11&&n%100<=14?'баллов':n%10===1?'балл':n%10>=2&&n%10<=4?'балла':'баллов';
const notice='Шкала 2026 года. На 2027 год ещё не утверждено. У вашего региона может быть своя шкала.';
const status=k=> SUBJECTS[k].changed?'Наш расчёт по доле от максимума, не решение Рособрнадзора. '+notice:notice;
const setError=(el,e)=>{el.textContent=e.message||'Проверьте введённые числа.';};
const profileText=r=>r.profile.map(p=>`<li>${p.name}: ${p.min}${p.geo?' (геометрия от '+p.geo+')':''} – ${p.ok?'достигнут':'не достигнут'}${p.orient?' (наш ориентир; в 2026: '+p.old+')':' (рекомендация 2026)'}</li>`).join('');
function bar(r){
 const g=[0,...r.limits,r.max+1];
 return '<div class="ogebl-bar" aria-label="Баллы на шкале">'+g.slice(0,-1).map((a,i)=>`<span style="flex:${g[i+1]-a}" class="ogebl-color${i}">${i+2}</span>`).join('')+`<i style="left:${(r.b+.5)*100/(r.max+1)}%"></i></div><p class="hint">Точка: ${r.b} из ${r.max}. Цветные границы – ${r.orient?'наш ориентир':'шкала 2026'}.</p>`;
}
function result(r){
 const head=r.orient?'Ориентир':'Отметка по шкале 2026';
 const need=r.next===null?'Это высшая отметка.':`До отметки ${r.next}: ${r.need? 'нужно ещё не менее '+r.need+' '+ball(r.need)+'.':'суммарный порог достигнут.'}${r.geo?' Из них по геометрии – '+r.geo+'.':''}${r.gk?' Из них за грамотность – '+r.gk+'.':''}`;
 return `<div class="sk-itogo"><b>${head}: ${r.o}</b><span>${r.b} из ${r.max} (${pct(r.b,r.max)})</span></div><p>${need}</p>${bar(r)}<p class="hint">${status(r.k)}</p>${r.orient?'<p>Шкала 2026 (старый максимум '+SUBJECTS[r.k].oldMax+'): '+shkala2026(r.k).map((x,i)=>(i+2)+': '+range(x)).join('; ')+'.</p>':''}<details><summary>Баллы для профильного класса</summary><ul>${profileText(r)}</ul><p class="hint">Это не гарантия зачисления. Условия устанавливаются отдельно.</p></details>`;
}
function update1(reset=false){
 const k=q('predmet').value,d=SUBJECTS[k],w=q('uslovie-wrap');
 w.hidden=!d.condition;
 if(d.condition){q('uslovie-label').textContent=k==='ma'?'Из них за геометрию':'Из них ГК1–ГК4';q('uslovie').max=k==='ma'?11:12;}
 q('ball').max=d.max??0;q('ball-limit').textContent=d.unavailable?'':'Из '+d.max;
 if(reset){q('ball').value=d.unavailable?'':Math.ceil(d.max/2);q('uslovie').value=k==='ma'?'3':k==='ru'?'7':'0';}
 try{q('otvet').innerHTML=result(perevod(k,q('ball').value,q('uslovie').value));}catch(e){setError(q('otvet'),e);}
}
function nums(n){return Array.from({length:n+1},(_,i)=>`<option value="${i}">${i}</option>`).join('');}
function drawTasks(){
 const k=q('zad-predmet').value,d=SUBJECTS[k];
 if(d.unavailable){q('zad-grid').innerHTML='';q('zad-otvet').textContent='Китайский язык не входит в перечень предметов ОГЭ.';return;}
 q('zad-grid').innerHTML=d.tasks.map(([name,max],i)=>`<label for="og-z-${i}">${name} (до ${max})<select id="og-z-${i}" data-z>${nums(max)}</select></label>`).join('');
 if(d.tasks.length){for(let i=0;i<d.tasks.length;i++){const item=q('z-'+i);item.value=String(i<8?Math.min(1,d.tasks[i][1]):0);}}
 updateTasks();
}
function updateTasks(){
 try{const k=q('zad-predmet').value;const a=[...q('zad-grid').querySelectorAll('[data-z]')].map(x=>x.value);q('zad-otvet').innerHTML=result(slozhit(k,a));}catch(e){setError(q('zad-otvet'),e);}
}
function updateTarget(){
 const k=q('cel-predmet').value,m=q('cel-ocenka').value;
 try{const r=celOcenka(k,m),d=SUBJECTS[k];let first=r.count===null?`${r.label}: всего до ${r.firstSum} баллов, одной этой группы не хватит.`:`${r.label}: минимальное число полностью выполненных заданий = ${r.count}, если выбирать задания с наибольшими максимальными баллами.`;
 q('cel-otvet').innerHTML=`<div class="sk-itogo"><b>${r.orient?'Ориентир – ':'Порог 2026 – '}${r.min} ${ball(r.min)}</b><span>${pct(r.min,d.max)} максимума</span></div><p>${first}</p>${r.geo?'<p>Не менее 2 баллов за геометрию.</p>':''}${r.gk?'<p>Ориентир по условию 2026: ГК1–ГК4 не менее '+r.gk+' баллов.</p>':''}${k==='ru'?'<p>В заданиях 2–12 с кратким ответом всего 11 баллов.</p>':''}<p class="hint">${status(k)}</p>`;}catch(e){setError(q('cel-otvet'),e);}
}
function updateMoi(){
 const rows=Array.from({length:4},(_,i)=>({k:q('m-p-'+i).value,b:q('m-b-'+i).value,u:q('m-u-'+i).value}));
 rows.forEach((r,i)=>{const d=SUBJECTS[r.k];q('m-w-'+i).hidden=!d.condition;q('m-l-'+i).textContent=r.k==='ma'?'Геометрия':'ГК1–ГК4';q('m-b-'+i).max=d.max??0;});
 try{const m=moi(rows);q('m-pdf').disabled=false;q('m-otvet').innerHTML=`<div class="sk-itogo"><b>Средняя расчётная отметка = ${fmt(m.average)}</b></div>${m.results.map(r=>`<p><b>${SUBJECTS[r.k].name}: ${r.o}</b> (${r.orient?'ориентир':'шкала 2026'}; ${r.b} из ${r.max})</p><ul>${profileText(r)}</ul>`).join('')}<p class="hint">Шкала на 2027 год ещё не утверждена. Решение о зачислении и правила ГИА уточняйте в школе.</p>`;return m;}catch(e){q('m-pdf').disabled=true;setError(q('m-otvet'),e);return null;}
}
let busy=false;
q('m-pdf').addEventListener('click',async()=>{
 const m=updateMoi();if(!m||busy)return;busy=true;q('m-pdf').disabled=true;q('m-pdf-status').textContent='Готовим PDF…';
 try{
 const [{listyPdf},{savePdf},...fonts]=await Promise.all([import('./engine/list-pdf.js'),import('./save-pdf.js'),...['PTSans-Regular.ttf','PTSans-Bold.ttf'].map(async name=>{const r=await fetch(new URL('../fonts/'+name,import.meta.url));if(!r.ok)throw Error('Не удалось загрузить шрифт.');return new Uint8Array(await r.arrayBuffer());})]);
 const bytes=await listyPdf([report(m)],fonts,'Мои баллы ОГЭ');savePdf(bytes,'moi-bally-oge.pdf',q('m-pdf'));q('m-pdf-status').textContent='PDF готов.';
 }catch(e){q('m-pdf-status').textContent='Не удалось создать PDF. Попробуйте ещё раз.';}
 finally{busy=false;q('m-pdf').disabled=!updateMoi();}
});
q('predmet').addEventListener('change',()=>update1(true));
for(const id of ['ball','uslovie'])q(id).addEventListener('input',()=>update1());
q('zad-predmet').addEventListener('change',drawTasks);q('zad-grid').addEventListener('change',updateTasks);
q('zad-zero').addEventListener('click',()=>{q('zad-grid').querySelectorAll('[data-z]').forEach(x=>x.value='0');updateTasks();});
q('zad-max').addEventListener('click',()=>{q('zad-grid').querySelectorAll('[data-z]').forEach(x=>x.selectedIndex=x.options.length-1);updateTasks();});
for(const id of ['cel-predmet','cel-ocenka'])q(id).addEventListener('change',updateTarget);
for(let i=0;i<4;i++){
 q('m-p-'+i).addEventListener('change',()=>{let k=q('m-p-'+i).value,d=SUBJECTS[k];q('m-b-'+i).value=d.unavailable?'':Math.ceil(d.max/2);q('m-u-'+i).value=k==='ma'?3:k==='ru'?7:0;updateMoi();});
 for(const id of ['m-b-','m-u-'])q(id+i).addEventListener('input',updateMoi);
}
let started=false;
function first(){if(!started){started=true;schitaem('ogebal');}}
root.addEventListener('input',first);root.addEventListener('change',first);
const practice=[
 ['По шкале 2026 года по математике набрали 16 баллов, из них 3 по геометрии. Какая отметка?',4,'Порог на 4 – 15 баллов, по геометрии нужны не менее двух.'],
 ['По шкале 2026 года по математике набрали 18 баллов, из них 1 по геометрии. Какая отметка?',2,'Одного балла за геометрию недостаточно.'],
 ['По шкале 2026 года по информатике набрали 16 баллов. Какая отметка?',4,'Отметка 4 соответствует диапазону 11–16.'],
 ['По шкале 2026 года по географии набрали 26 баллов. Какая отметка?',5,'Порог отметки 5 – 26 баллов.'],
 ['По шкале 2026 года по химии набрали 20 баллов. Какая отметка?',3,'Отметка 4 начинается с 21 балла.'],
 ['По шкале 2026 года по биологии набрали 12 баллов. Какая отметка?',2,'Для отметки 3 нужно не менее 13 баллов.']
];let qi=0;
zadachka(q('praktika'),'ogebal',()=>{const [v,a,p]=practice[qi++%practice.length];return {vopros:v,verno:s=>s.trim()===String(a),otvet:String(a),razbor:'<p>'+p+'</p>'};});
update1();drawTasks();updateTarget();updateMoi();gotovo('ogebal');

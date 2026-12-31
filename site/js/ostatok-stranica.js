import { reshit, seriya, vidy } from './engine/ostatok.js';
import { trenazher } from './engine/trenazher.js';

const items = rows => '<ol>'+rows.map(t=>`<li>${t}</li>`).join('')+'</ol>';
function gruppy({a,b,q,r}) {
  if (a>60) return '';
  if (!a) return '<p>Кружков нет. Полных групп и остатка тоже нет.</p>';
  const group=(n,rest=false)=>`<span class="${rest?'ost-rest':''}">${(rest?'○':'●').repeat(n)}</span>`;
  return `<div class="ost-gruppy" aria-hidden="true">${group(q?b:0).repeat(q)}${r?group(r,true):''}</div>
    <p class="hint">Полных групп по ${b} – ${q}. ${r?'Пустые кружки – остаток ('+r+').':'Все кружки вошли в группы.'}</p>`;
}
function ugol({g,a,b,answer}) {
  if (a<10 && b<10) return '';
  const w=Math.max(...g.kletki.map(c=>c.x))+1, h=Math.max(...g.kletki.map(c=>c.y))+1;
  const cells=g.kletki.map(c=>`<span class="${c.vid}" style="grid-area:${c.y+1}/${c.x+1}">${c.t}</span>`).join('');
  const lines=g.linii.map(l=>`<i style="left:${l.x1}em;top:${l.y1}em;width:${l.x2-l.x1}em;height:${l.y2-l.y1}em" class="${l.x1===l.x2?'vert':'hor'}"></i>`).join('');
  return `<details class="bukva"${a>60?' open':''}><summary>Деление столбиком</summary>
    <div class="ost-razbor"><div class="ost-scroll"><div class="ost-ugol" role="img" aria-label="${answer}" style="width:${w}em;height:${h}em;grid-template-columns:repeat(${w},1em)">${cells}${lines}</div></div>
    ${items(g.shagi.map(s=>s.poyasnenie))}</div></details>`;
}
export function razbor(a,b) {
  const d=reshit(a,b);
  if (d.error) return d.error;
  return `<strong id="ost-result">${d.answer}</strong>${gruppy(d)}${items(d.steps)}${ugol(d)}`;
}
const countPlay=()=>import('./stats.js').then(({goal})=>goal('play',{igra:'ostatok'}));
export function start(doc, onPlay=countPlay) {
  const el=id=>doc.getElementById(id);
  const root=el('ostatok');
  if (!root) return;
  let played=false;
  function nachali(){
    if (played) return;
    played=true;
    onPlay();
  }
  root.innerHTML=`<div class="sostav-vybor">
    <label>Делимое<input id="ost-a" inputmode="numeric" value="17" autocomplete="off"></label>
    <label>Делитель<input id="ost-b" inputmode="numeric" value="5" autocomplete="off"></label>
    </div><div id="ost-answer" class="sostav-otvet" aria-live="polite"></div>`;
  const solve=()=>{ el('ost-answer').innerHTML=razbor(el('ost-a').value,el('ost-b').value); };
  root.addEventListener('input',()=>{nachali(); solve();});
  solve();
  root.dataset.gotovo='1';
  const tr=el('ost-tr');
  tr.innerHTML=`<div class="sostav-vybor">
    <label>Класс<select id="ost-class">${[3,4,5].map(k=>`<option value="${k}">${k} класс</option>`).join('')}</select></label>
    <label>Задания<select id="ost-kind">${Object.entries(vidy).map(([k,t])=>`<option value="${k}">${t}</option>`).join('')}</select></label>
    <label>Вариант<input id="ost-seed" type="number" min="1" max="999999" value="1"></label>
    </div><p class="hint">Одинаковый номер при том же классе и виде заданий даёт те же восемь вопросов.</p>
    <div class="sostav-knopki"><button class="btn" id="ost-next" type="button">Другой вариант</button></div>
    <div id="tr-schet"></div><div id="tr-pole"></div><p id="tr-vopros"></p>
    <div id="tr-varianty"></div><div id="tr-otvet" role="status"></div><div id="tr-itog"></div><div id="tr-knopki"></div>`;
  const seed=el('ost-seed');
  const current=()=>seriya(el('ost-kind').value,Number(el('ost-class').value),Number(seed.value));
  const next=()=>{seed.value=Number(seed.value)%999999+1;return current();};
  let first=true;
  const restart=trenazher({
    nachali, vzyat:()=>{ if(!first) return next(); first=false; return current(); },
    shag:({q,k})=>k ? null : {pole:q.pole,vopros:q.ask,v:q.v},
    karta:q=>`<p class="sostav-otvet">${q.explain}</p>`,
    imya:q=>q.pole+' '+q.ask
  });
  tr.addEventListener('change',()=>{
    nachali();
    if (!seed.value || !seed.validity.valid) seed.value=1;
    restart(current());
  });
  el('ost-next').onclick=()=>{nachali(); restart(next());};
  tr.dataset.gotovo='1';
}
if (typeof document!=='undefined') start(document);

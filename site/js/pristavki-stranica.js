import { reshit, seria, temy, varianty, slovar } from './engine/pristavki.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('pristavki');
const byId = id => root.querySelector('#'+id);
const input = byId('ps-slovo');
const start = () => schitaem('pristavki');
const mark = q => q.w.slice(0,q.i)+'<mark>'+q.letter+'</mark>'+q.w.slice(q.i+1);
function card(q) {
  return '<div><strong>'+q.w+' – буква '+q.letter+'</strong><br>'+q.why+'</div>';
}
function render() {
  const { hint, rows } = reshit(input.value);
  // В разметку попадают только словарные записи и постоянные подсказки.
  byId('ps-otvet').innerHTML = (hint ? '<div class="hint">'+hint+'</div>' : '') +
    rows.map(q=>'<div class="pristavki-row"><div class="sk-itogo">'+mark(q)+'</div><div><b>Буква '+q.letter+'.</b> '+q.why+'</div></div>').join('');
}
input.addEventListener('input',()=>{ start(); render(); });
function choose(w) {
  start();
  input.value = w;
  render();
  input.focus();
  input.select();
}
byId('ps-vybor').addEventListener('click',e=>{
  const b = e.target.closest('[data-t]');
  if (b) choose(b.dataset.t);
});
const index = byId('ps-spisok');
function list() {
  const tema = byId('ps-gruppa').value;
  const words = [...slovar.keys()].filter(w=>!tema || slovar.get(w).some(q=>q.tema===tema));
  index.innerHTML = '<option value="">Выберите слово ('+words.length+')</option>'+
    words.sort((a,b)=>a.localeCompare(b,'ru')).map(w=>'<option>'+w+'</option>').join('');
}
byId('ps-gruppa').addEventListener('change',()=>{ start(); list(); });
index.addEventListener('change',()=>{ if(index.value) choose(index.value); });

const play = trenazher({
  vzyat:()=>seria(byId('ps-tema').value,Number(byId('ps-kol').value)),
  shag:({q,k})=>k ? null : {
    pole:'<div class="sk-itogo">'+q.mask+'</div>'+(q.context ? 'Подсказка по смыслу – '+q.context+'.' : ''),
    vopros:'Какую букву вставишь?', v:varianty(q)
  },
  karta:card, imya:q=>q.w+' – '+q.letter, nachali:start
});
for (const id of ['ps-tema','ps-kol']) byId(id).addEventListener('change',()=>{ start(); play(); });
list();
render();
gotovo('pristavki');

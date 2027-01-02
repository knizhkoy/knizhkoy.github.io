import { gotovo } from './engine/zadachka.js';
const root=document.getElementById('zimnieigry');
if(root){
 const age=root.querySelector('#zimnieigry-age'),place=root.querySelector('#zimnieigry-place'),status=root.querySelector('#zimnieigry-status');
 const cards=Array.from(document.querySelectorAll('.zimnieigry-game'));
 const groups=Array.from(document.querySelectorAll('[data-age-group]'));
 function show(){
 let count=0;
 cards.forEach(card=>{
 const a=age.value==='all'||card.dataset.age===age.value;
 const p=place.value==='all'||(place.value==='snow'&&(card.dataset.place==='snow'||card.dataset.place==='clear'))||card.dataset.place===place.value;
 card.hidden=!(a&&p);if(!card.hidden)count++;
 });
 groups.forEach(s=>s.hidden=!Array.from(s.querySelectorAll('.zimnieigry-game')).some(c=>!c.hidden));
 const ending=count%100>=11&&count%100<=14?'игр':count%10===1?'игра':count%10>=2&&count%10<=4?'игры':'игр';
 status.textContent=count+' '+ending;
 }
 age.addEventListener('change',show);place.addEventListener('change',show);show();gotovo('zimnieigry');
}

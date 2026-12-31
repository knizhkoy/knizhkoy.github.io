import {BUKVY,FLOT,koord,pustoe,kletki,mozhno,rasstanovka,hod,ostalos,protivnik,ubirat} from './engine/morboy.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id);
let own=[],other=[],ownView=pustoe(10),otherView=pustoe(10),left=[...FLOT],vertical=false,phase='setup',turn='you',generation=0,timer,notice='',score=[0,0],focus={'mb-own':0,'mb-other':0,'mb-genboard':0};
try{const v=JSON.parse(localStorage.getItem('morboy-score-v1')||'[0,0]');if(Array.isArray(v)&&v.length===2&&v.every(x=>Number.isInteger(x)&&x>=0))score=v;}catch{}
function save(){try{localStorage.setItem('morboy-score-v1',JSON.stringify(score));}catch{}}
const state=(i,ships,view,reveal)=>view[i]===1?'Мимо':view[i]===2?'Ранен':view[i]===3?'Убит':reveal&&ships.some(s=>s.includes(i))?'Корабль':'Не проверено';
function board(id,ships,view,reveal,interactive){
 const holder=$(id);
 const old=document.activeElement?.dataset?.board===id?Number(document.activeElement.dataset.i):null;
 const html='<div class="morboy-row" role="row"><span></span>'+[...BUKVY].map(x=>'<span role="columnheader">'+x+'</span>').join('')+'</div>'+Array.from({length:10},(_,r)=>'<div class="morboy-row" role="row"><span role="rowheader">'+(r+1)+'</span>'+Array.from({length:10},(_,c)=>{
 const i=r*10+c,st=state(i,ships,view,reveal),cl={'Мимо':'miss','Ранен':'hit','Убит':'dead','Корабль':'ship','Не проверено':'unknown'}[st],sym={miss:'·',hit:'×',dead:'×',ship:'▰',unknown:''}[cl];
 if(!interactive)return '<span role="gridcell" class="morboy-cell '+cl+'" aria-label="'+koord(i)+': '+st+'">'+sym+'</span>';
 return '<button type="button" role="gridcell" class="morboy-cell '+cl+'" data-board="'+id+'" data-i="'+i+'" tabindex="'+(i===focus[id]?0:-1)+'" aria-label="'+koord(i)+': '+st+'">'+sym+'</button>';
 }).join('')+'</div>').join('');
 holder.innerHTML=html;
 if(old!==null&&interactive)holder.querySelector('[data-i="'+old+'"]')?.focus({preventScroll:true});
}
function render(){
 board('mb-own',own,ownView,true,true);board('mb-other',other,otherView,phase==='end',true);
 $('mb-status').textContent=notice||(phase==='setup'?(own.length===10?'Расстановка готова. Нажмите «Начать игру».':'Поставьте корабль: '+FLOT[own.length]+' кл.'):(turn==='you'?'Ваш ход.':'Ход компьютера.'));
 $('mb-count').textContent=phase==='setup'?'Кораблей поставлено: '+own.length+' из 10.':'Ваши корабли: '+ostalos(own,ownView)+'; компьютер: '+ostalos(other,otherView)+'.';
 $('mb-score').textContent='Победы: '+score[0]+'; поражения: '+score[1]+'.';
 $('mb-start').disabled=phase!=='setup'||own.length!==10;
 for(const id of ['mb-auto','mb-clear','mb-rotate','mb-undo'])$(id).disabled=phase!=='setup';
 $('mb-rotate').textContent='Повернуть ('+(vertical?'вертикально':'горизонтально')+')';
 $('mb-show').value=phase==='setup'?'mb-own':$('mb-show').value;
 $('mb-fields').dataset.show=$('mb-show').value;
}
function setup(){
 generation++;clearTimeout(timer);own=rasstanovka();other=[];ownView=pustoe(10);otherView=pustoe(10);left=[...FLOT];phase='setup';turn='you';notice='Расстановка готова. Нажмите «Начать игру».';render();
}
function clear(){if(phase!=='setup')return;own=[];notice='';render();}
function start(){if(phase!=='setup'||own.length!==10)return;other=rasstanovka();phase='play';turn='you';notice='Ваш ход. Выберите клетку поля компьютера.';$('mb-show').value='mb-other';render();$('mb-show').focus();}
function finish(won){phase='end';notice=won?'Вы выиграли!':'Компьютер выиграл.';score[won?0:1]++;save();render();}
function move(id,i){
 schitaem('morboy');
 if(phase==='setup'){
  if(id!=='mb-own'||own.length>=10){notice='Для новой расстановки нажмите «Очистить».';render();return;}
  const c=kletki(i,FLOT[own.length],vertical);
  if(!mozhno(own,c)){notice='Корабль не помещается или касается другого.';render();return;}
  own.push(c);notice='';render();return;
 }
 if(phase!=='play'||turn!=='you'||id!=='mb-other')return;
 const h=hod(other,otherView,i);
 if(!h.valid){notice='Эта клетка уже проверена.';render();return;}
 otherView=h.view;notice=koord(i)+': '+h.rez+'. ';
 if(!ostalos(other,otherView)){finish(true);return;}
 if(h.rez==='Мимо'){
  turn='cpu';notice+='Ход компьютера.';$('mb-show').value='mb-own';render();
  const gen=generation;timer=setTimeout(()=>cpu(gen),400);
 }else{notice+='Ваш ход ещё раз.';render();}
}
function cpu(gen){
 if(gen!==generation||phase!=='play'||turn!=='cpu')return;
 const i=protivnik(ownView,left,$('mb-level').value);
 if(i<0)return;
 const h=hod(own,ownView,i);ownView=h.view;if(h.dlina)left=ubirat(left,h.dlina);
 notice='Компьютер: '+koord(i)+' – '+h.rez+'. ';
 if(!ostalos(own,ownView)){finish(false);return;}
 if(h.rez==='Мимо'){turn='you';notice+='Ваш ход.';$('mb-show').value='mb-other';render();}
 else{notice+='Ход компьютера ещё раз.';render();timer=setTimeout(()=>cpu(gen),400);}
}
for(const id of ['mb-own','mb-other']){
 const el=$(id);el.addEventListener('click',e=>{const c=e.target.closest('[data-i]');if(c){focus[id]=Number(c.dataset.i);move(id,focus[id]);}});
 el.addEventListener('keydown',e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=Number(b.dataset.i);let j=i;if(e.key==='ArrowLeft'&&i%10>0)j--;if(e.key==='ArrowRight'&&i%10<9)j++;if(e.key==='ArrowUp'&&i>=10)j-=10;if(e.key==='ArrowDown'&&i<90)j+=10;if(!e.key.startsWith('Arrow'))return;e.preventDefault();focus[id]=j;b.tabIndex=-1;const next=el.querySelector('[data-i="'+j+'"]');next.tabIndex=0;next.focus();});
}
$('mb-show').addEventListener('change',()=>{$('mb-fields').dataset.show=$('mb-show').value;});
$('mb-auto').addEventListener('click',()=>{schitaem('morboy');own=rasstanovka();notice='Расстановка готова. Нажмите «Начать игру».';render();});
$('mb-clear').addEventListener('click',()=>{schitaem('morboy');clear();});
$('mb-undo').addEventListener('click',()=>{if(phase==='setup'){own.pop();notice='';render();}});
$('mb-rotate').addEventListener('click',()=>{vertical=!vertical;render();});
$('mb-start').addEventListener('click',()=>{schitaem('morboy');start();});
$('mb-new').addEventListener('click',setup);
$('mb-reset').addEventListener('click',()=>{score=[0,0];save();render();});
function generator(){board('mb-genboard',rasstanovka(),pustoe(10),true,false);$('mb-genstatus').textContent='Готовая расстановка: 10 кораблей, 20 клеток.';}
$('mb-gen').addEventListener('click',()=>{schitaem('morboy');generator();});
setup();generator();gotovo('morboy');

import {LONG,SHORT,kosti,novaya,begin,legal,hod,otmena,peredat,sluchHod,kod,zapis,poziciya,razresheno,svoi} from './engine/nardy.js';
import {boardHtml,kubik,ORDER,labelMove} from './engine/nardy-vid.js';
import {ZADACHI} from './engine/nardy-zadachi.js';
import {VOPROSY} from './engine/nardy-voprosy.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {trenazher} from './engine/trenazher.js';
const $=id=>document.getElementById(id),hit=()=>schitaem('nardy');
const name=s=>s===0?'Белые':'Чёрные';
const computer=()=>$('nr-mode').value==='computer',human=()=>Number($('nr-color').value);
let g,selected=null,focus=null,pending=[],notice='',busy=false,worker=null,timer=null,job=0;
function stopWorker(){job++;if(worker){worker.terminate();worker=null;}if(timer!==null){clearTimeout(timer);timer=null;}busy=false;}
function diceHtml(dice){return dice.map(kubik).join('');}
function show(refocus=false){
 if(!g)return;
 const moves=busy?[]:legal(g).moves;
 $('nr-board').innerHTML=boardHtml(g.type,g.positions,g.side,moves,selected,true,focus);
 if(refocus&&focus!==null)$('nr-board').querySelector('[data-abs="'+focus+'"]')?.focus({preventScroll:true});
 $('nr-turn').textContent=g.result?name(g.result.side)+' выиграли. '+g.result.name+' – '+g.result.points+' '+(g.result.points===1?'очко':'очка')+'.':busy?'Компьютер думает…':name(g.side)+' ходят.'+(!g.roll?' Бросьте кости.':moves.length?' Выберите шашку и пункт.':' Больше ходов нет. Передайте ход.');
 $('nr-counts').textContent='Белых на доске и баре: '+(15-g.positions[0][0])+'. Чёрных: '+(15-g.positions[1][0])+'.';
 $('nr-off-info').textContent='Выброшено: белые – '+g.positions[0][0]+', чёрные – '+g.positions[1][0]+'.';
 $('nr-bar-info').textContent=g.type===SHORT?'Бар: белые – '+g.positions[0][25]+', чёрные – '+g.positions[1][25]+'.':'В длинных нардах взятия нет.';
 $('nr-roll-display').innerHTML=g.roll?diceHtml(g.roll):'';
 $('nr-remaining').textContent=g.roll?'Бросок: '+g.roll.join('–')+'. Осталось: '+(g.remaining.length?g.remaining.join(', '):'нет')+'.':'Кости ещё не брошены.';
 $('nr-head').textContent=g.type===LONG&&g.roll?'С головы снято '+g.headUsed+' из '+g.headLimit+'.':'';
 $('nr-last').textContent=g.last?'Последний шаг: '+name(g.last.side)+' '+zapis(g.last)+'.':'Последний шаг: ещё не было.';
 $('nr-note').textContent=notice;
 const ownTurn=!computer()||g.side===human(),can=ownTurn&&!busy&&!g.result;
 $('nr-roll').disabled=!can||Boolean(g.roll);
 $('nr-pass').disabled=!can||!g.roll||moves.length>0;
 $('nr-undo').disabled=!ownTurn||busy||!g.history.length;
 $('nr-bar').hidden=g.type===LONG;
 $('nr-bar').disabled=!can||!moves.some(m=>m.from===25);
 $('nr-off').disabled=!can||selected===null||!moves.some(m=>m.from===selected&&m.to===0);
 $('nr-choice').hidden=!pending.length;
 $('nr-choice').innerHTML=pending.map((m,i)=>'<button type="button" class="btn" data-choice="'+i+'">Сыграть '+m.die+'</button>').join(' ');
 $('nr-color').disabled=!computer();$('nr-level').disabled=!computer();
}
function doMove(m){
 try{g=hod(g,m);notice='';selected=null;pending=[];show(true);}
 catch(e){notice=e.message;show(true);}
}
function pickTarget(to){
 const matches=legal(g).moves.filter(m=>m.from===selected&&m.to===to);
 if(matches.length===1)doMove(matches[0]);
 else if(matches.length>1){pending=matches;notice='Выберите значение кости.';show();}
 else{
  notice='Сюда ходить нельзя. Выберите выделенный пункт, чтобы использовать возможные значения костей.';
  show(true);
 }
}
function actBoard(p){
 if(!g||busy||g.result||!g.roll||computer()&&g.side!==human())return;
 focus=p;const rel=svoi(g.type,g.side,p),moves=legal(g).moves;
 if(selected!==null&&moves.some(m=>m.from===selected&&m.to===rel)){pickTarget(rel);return;}
 pending=[];
 if(moves.some(m=>m.from===rel)){selected=rel;notice='';}
 else notice=moves.some(m=>m.from===25)?'Сначала введите шашки с бара.':'Выберите шашку, которой разрешено ходить.';
 show(true);
}
$('nr-board').addEventListener('click',e=>{const b=e.target.closest('[data-abs]');if(!b)return;hit();actBoard(Number(b.dataset.abs));});
$('nr-board').addEventListener('keydown',e=>{
 const b=e.target.closest('[data-abs]');if(!b)return;
 const arrows={ArrowLeft:-1,ArrowRight:1,ArrowUp:-12,ArrowDown:12};if(!(e.key in arrows))return;
 e.preventDefault();const i=ORDER.indexOf(Number(b.dataset.abs)),j=i+arrows[e.key];
 if(j<0||j>=24||Math.abs(arrows[e.key])===1&&Math.floor(i/12)!==Math.floor(j/12))return;
 const target=$('nr-board').querySelector('[data-abs="'+ORDER[j]+'"]');if(target){b.tabIndex=-1;target.tabIndex=0;target.focus();}
});
$('nr-bar').addEventListener('click',()=>{if($('nr-bar').disabled)return;hit();selected=25;pending=[];notice='';show();});
$('nr-off').addEventListener('click',()=>{if($('nr-off').disabled)return;hit();pickTarget(0);});
$('nr-choice').addEventListener('click',e=>{const b=e.target.closest('[data-choice]');if(!b)return;hit();const m=pending[Number(b.dataset.choice)];if(m)doMove(m);});
function ai(){
 if(!g||!computer()||g.side===human()||g.result)return;
 try{if(!g.roll)g=begin(g,kosti());}catch(e){notice=e.message;show();return;}
 busy=true;selected=null;pending=[];notice='';show();
 const id=++job,level=Number($('nr-level').value);
 const finish=result=>{
  if(id!==job)return;stopWorker();
  try{
   let next=g;
   const candidate=result?.moves??sluchHod(g);
   for(const m of candidate)next=hod(next,m);
   // Если worker не ответил или вернул неполный вариант, завершить законный ход.
   if(!next.result&&legal(next).moves.length)for(const m of sluchHod(next))next=hod(next,m);
   g=next;
   if(!g.result)g=peredat(g);
   focus=null;show();
  }catch(e){notice=e.message;show();}
 };
 if(level===1){timer=setTimeout(()=>finish(null),0);return;}
 timer=setTimeout(()=>finish(null),900);
 try{
  worker=new Worker(new URL('./engine/nardy-worker.js',import.meta.url),{type:'module'});
  worker.onmessage=e=>{if(e.data.id===id)finish(e.data.result);};
  worker.onerror=()=>finish(null);
  worker.postMessage({id,game:{...g,history:[]},level});
 }catch(e){clearTimeout(timer);timer=setTimeout(()=>finish(null),0);}
}
function reset(){
 stopWorker();selected=null;focus=null;pending=[];notice='';
 try{g=novaya($('nr-type').value,kosti);show();ai();}
 catch(e){g=null;$('nr-turn').textContent=e.message;}
}
$('nr-roll').addEventListener('click',()=>{hit();if(!g||$('nr-roll').disabled)return;try{g=begin(g,kosti());selected=null;pending=[];notice='';show();}catch(e){notice=e.message;show();}});
$('nr-pass').addEventListener('click',()=>{hit();if(!g||$('nr-pass').disabled)return;try{g=peredat(g);selected=null;pending=[];focus=null;notice='';show();ai();}catch(e){notice=e.message;show();}});
$('nr-undo').addEventListener('click',()=>{if(!g||$('nr-undo').disabled)return;hit();g=otmena(g);selected=null;pending=[];focus=null;notice='Шаг отменён.';show();});
for(const id of ['nr-type','nr-mode','nr-color','nr-level'])$(id).addEventListener('change',()=>{hit();reset();});
$('nr-new').addEventListener('click',()=>{hit();reset();});
$('nr-cast').addEventListener('click',()=>{
 hit();try{const [a,b]=kosti();$('nr-cast-pics').innerHTML=diceHtml([a,b]);$('nr-cast-result').textContent='Выпало '+a+' и '+b+'. Сумма: '+(a+b)+(a===b?'. Дубль.':'.');}
 catch(e){$('nr-cast-result').textContent=e.message;}
});
let puzzle;
function puzzleReset(){
 puzzle=ZADACHI[Number($('nr-puzzle').value)-1];
 const b=poziciya(puzzle.type,...puzzle.pos);
 $('nr-pboard').innerHTML=boardHtml(puzzle.type,b,puzzle.side,[],null,false);
 $('nr-pinfo').textContent=(puzzle.type===LONG?'Длинные':'Короткие')+' нарды. '+name(puzzle.side)+' ходят. Остались кости '+puzzle.remaining.join(', ')+'.'+(puzzle.type===LONG?' С головы снято '+puzzle.headUsed+' из '+puzzle.headLimit+'.':'')+' На баре: '+b[puzzle.side][25]+'. Выброшено: '+b[puzzle.side][0]+'.';
 $('nr-poptions').innerHTML=puzzle.options.map((m,i)=>'<button class="btn" type="button" data-option="'+i+'">'+labelMove(m)+'</button>').join(' ');
 $('nr-panswer').textContent='';$('nr-panswer').hidden=true;$('nr-pfeedback').textContent='';
}
$('nr-poptions').addEventListener('click',e=>{
 const b=e.target.closest('[data-option]');if(!b)return;
 hit();
 const m=puzzle.options[Number(b.dataset.option)];const correct=kod(m)===puzzle.answer;
 $('nr-pfeedback').textContent=correct?'Верно!':'Этот шаг не разрешён правилами.';
 const good=puzzle.options.find(x=>kod(x)===puzzle.answer);
 $('nr-panswer').textContent='Разрешённый шаг: '+labelMove(good)+'. Он позволяет соблюдать обязательность хода и использовать максимум костей.';
 $('nr-panswer').hidden=false;
});
$('nr-puzzle').addEventListener('change',()=>{hit();puzzleReset();});
$('nr-pnext').addEventListener('click',()=>{hit();$('nr-puzzle').value=String(puzzle.id===ZADACHI.length?1:puzzle.id+1);puzzleReset();});
const shuffle=a=>{const out=[...a];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
const tr=trenazher({
 vzyat:()=>shuffle(VOPROSY).slice(0,Number($('nr-quiz-count').value)),
 shag:({q,k})=>k?null:{pole:(q.board?'<p>'+name(q.side)+' ходят. '+(q.type===LONG?'Длинные':'Короткие')+' нарды. Кости: '+q.remaining.join(', ')+'. На баре: '+q.board[q.side][25]+'.'+(q.type===LONG?' С головы: '+q.headUsed+' из '+q.headLimit+'.':'')+'</p><div class="nardy-board nardy-mini">'+boardHtml(q.type,q.board,q.side,[],null,false)+'</div>':'')+'<p class="mr-fraza">'+q.q+'</p>',vopros:'Выберите правильный ответ.',v:shuffle(q.options).map(t=>({t,verno:t===q.a,h:'Проверьте правило и попробуйте снова.'}))},
 karta:q=>'<p><b>'+q.a+'</b></p><p>'+q.why+'</p>',imya:q=>q.q+' Ответ: '+q.a,nachali:hit
});
$('nr-quiz-count').addEventListener('change',()=>{hit();tr();});
$('nr-cast-pics').innerHTML=diceHtml([2,5]);$('nr-cast-result').textContent='Пример: 2 и 5. Сумма: 7.';
puzzleReset();reset();gotovo('nardy');

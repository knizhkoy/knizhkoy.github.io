import {nachalo,novaya,hody,shag,nazad,rezultat,kod,coord,zapis,pokazHoda,poziciya,resheniya,zashita,sdelat} from './engine/shashk.js';
import {ZADACHI} from './engine/shashk-zadachi.js';
import {VOPROSY} from './engine/shashk-voprosy.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {trenazher} from './engine/trenazher.js';
const $=id=>document.getElementById(id);
const hit=()=>schitaem('shashk');
const dark=i=>(Math.floor(i/8)+i%8)%2===1, sideName=s=>s===1?'Белые':'Чёрные';
const pieceName=p=>!p?'пусто':(p>0?'белая ':'чёрная ')+(Math.abs(p)===2?'дамка':'шашка');
const piece=p=>p?'<span aria-hidden="true" class="shashk-piece '+(p>0?'shashk-white':'shashk-black')+(Math.abs(p)===2?' shashk-king':'')+'"></span>':'';
const order=flip=>Array.from({length:64},(_,i)=>flip?63-i:i);
const selectedBoard=(b,moves,prefix)=>{
 const possible=moves.filter(m=>prefix.every((x,j)=>m.path[j]===x));
 const partial=prefix.length>1&&possible.length?pokazHoda(b,possible[0],prefix.length-1):{board:b,marked:[]};
 return {possible,partial};
};
function boardHtml(b,turn,moves,prefix,{flip=false,last=null,interactive=true,focus=null}={}){
 const {possible,partial}=selectedBoard(b,moves,prefix);
 const starts=new Set(moves.map(m=>m.path[0]));
 const targets=new Set(prefix.length?possible.map(m=>m.path[prefix.length]).filter(x=>x!==undefined):[]);
 const cap=moves.some(m=>m.caps.length);
 const items=order(flip);
 return items.map((i,j)=>{
  const p=partial.board[i],current=prefix.length&&prefix[prefix.length-1]===i;
  const cls=['shashk-cell',dark(i)?'shashk-dark':'shashk-light',current?'shashk-selected':'',cap&&prefix.length<=1&&starts.has(i)?'shashk-must':'',targets.has(i)?'shashk-target':'',last&&(i===last.path[0]||i===last.path[last.path.length-1])?'shashk-last':'',partial.marked.includes(i)?'shashk-marked':''].filter(Boolean).join(' ');
  const mark=(j%8===0?'<small class="shashk-rank">'+coord(i)[1]+'</small>':'')+(j>=56?'<small class="shashk-file">'+coord(i)[0]+'</small>':'');
  const label=coord(i)+', '+pieceName(p)+(targets.has(i)?', доступное поле':'')+(partial.marked.includes(i)?', побита':'');
  return interactive?'<button type="button" class="'+cls+'" data-cell="'+i+'" aria-label="'+label+'" tabindex="'+(i===(focus??items[56])?0:-1)+'" aria-pressed="'+Boolean(current)+'">'+mark+piece(p)+'</button>':
   '<span class="'+cls+'" aria-label="'+label+'">'+mark+piece(p)+'</span>';
 }).join('');
}
function select(b,moves,prefix,i){
 if(prefix.length>1){
  const valid=moves.filter(m=>prefix.every((x,j)=>m.path[j]===x)&&m.path[prefix.length]===i);
  if(!valid.length)return {prefix,error:'Продолжайте бой той же шашкой.'};
  const next=[...prefix,i];return {prefix:next,move:valid.find(m=>m.path.length===next.length)};
 }
 if(prefix.length===1){
  const valid=moves.filter(m=>m.path[0]===prefix[0]&&m.path[1]===i);
  if(valid.length){const next=[...prefix,i];return {prefix:next,move:valid.find(m=>m.path.length===2)};}
 }
 if(moves.some(m=>m.path[0]===i))return {prefix:[i]};
 return {prefix,error:moves.some(m=>m.caps.length)?'Взятие обязательно. Выберите выделенную шашку.':'Выберите свою шашку и свободное поле для хода.'};
}
function keyboard(el,e,flip){
 const b=e.target.closest('[data-cell]');if(!b)return;
 const map={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8};
 if(!(e.key in map))return;
 e.preventDefault();
 const j=flip?63-Number(b.dataset.cell):Number(b.dataset.cell);
 const k=j+map[e.key];if(k<0||k>63||Math.abs(map[e.key])===1&&Math.floor(j/8)!==Math.floor(k/8))return;
 const target=el.querySelector('[data-cell="'+(flip?63-k:k)+'"]');if(target){b.tabIndex=-1;target.tabIndex=0;target.focus();}
}
let game=novaya(),prefix=[],focus=null,busy=false,worker=null,timer=null,job=0,note='';
const computer=()=>$('ss-mode').value==='computer'||$('ss-mode').value==='give-computer';
const give=()=>$('ss-mode').value.startsWith('give');
const human=()=>Number($('ss-side').value);
const flip=()=>computer()&&human()===-1;
function stopWorker(){
 job++;if(worker){worker.terminate();worker=null;}if(timer!==null){clearTimeout(timer);timer=null;}busy=false;
}
function renderGame(refocus=false){
 const end=rezultat(game),moves=!end&&!busy?hody(game.board,game.turn):[];
 $('ss-board').innerHTML=boardHtml(game.board,game.turn,moves,prefix,{flip:flip(),last:game.last,focus});
 if(refocus&&focus!==null)$('ss-board').querySelector('[data-cell="'+focus+'"]')?.focus({preventScroll:true});
 const count=(s)=>game.board.filter(p=>p*s>0).length;
 $('ss-material').textContent='Белых: '+count(1)+'. Чёрных: '+count(-1)+'.';
 $('ss-turn').textContent=end?(end.winner?sideName(end.winner)+' выиграли. '+end.reason:'Ничья. '+end.reason):busy?'Компьютер думает…':sideName(game.turn)+' ходят.'+(moves.some(m=>m.caps.length)?' Взятие обязательно.':'');
 $('ss-note').textContent=note;
 $('ss-last').textContent=game.last?'Последний ход: '+zapis(game.last)+'.':'Последний ход: ещё не было.';
 const steps=computer()?(game.turn===human()?2:1):1;
 $('ss-undo').disabled=!prefix.length&&game.history.length<steps;
 $('ss-draw').hidden=computer()||Boolean(end)||busy;
 $('ss-side').disabled=!computer();$('ss-level').disabled=!computer();
 const hist=game.history.map((g,i)=>i===0?null:g.last).filter(Boolean);
 const full=game.last?[...hist,game.last]:hist;
 $('ss-history').textContent=full.map((m,i)=>(i%2===0?(Math.floor(i/2)+1)+'. ':'')+zapis(m)).join(' ');
}
function ai(){
 if(!computer()||game.turn===human()||rezultat(game))return;
 busy=true;prefix=[];note='';renderGame();
 const id=++job,board=game.board.slice(),turn=game.turn,legal=hody(board,turn);
 if(!legal.length){busy=false;renderGame();return;}
 const finish=result=>{
  if(id!==job)return;stopWorker();
  const chosen=legal.find(m=>result&&kod(m)===kod(result.move))??legal[0];
  game=shag(game,chosen);focus=null;prefix=[];renderGame();
 };
 timer=setTimeout(()=>finish(null),900);
 try{
  worker=new Worker(new URL('./engine/shashk-worker.js',import.meta.url),{type:'module'});
  worker.onmessage=e=>{if(e.data.id===id)finish(e.data.result);};
  worker.onerror=()=>finish(null);
  worker.postMessage({id,board,side:turn,depth:Number($('ss-level').value),giveaway:give()});
 }catch(e){setTimeout(()=>finish(null),0);}
}
function reset(){
 stopWorker();game=novaya(nachalo(),1,give());prefix=[];focus=null;note='';renderGame();ai();
}
$('ss-board').addEventListener('click',e=>{
 const b=e.target.closest('[data-cell]');if(!b||busy||rezultat(game)||computer()&&game.turn!==human())return;
 hit();focus=Number(b.dataset.cell);const moves=hody(game.board,game.turn);
 const r=select(game.board,moves,prefix,focus);prefix=r.prefix;note=r.error||'';
 if(r.move){game=shag(game,r.move);prefix=[];note='';renderGame(true);ai();}
 else renderGame(true);
});
$('ss-board').addEventListener('keydown',e=>keyboard($('ss-board'),e,flip()));
for(const id of ['ss-mode','ss-side','ss-level'])$(id).addEventListener('change',()=>{hit();reset();});
$('ss-new').addEventListener('click',()=>{hit();reset();});
$('ss-undo').addEventListener('click',()=>{
 hit();stopWorker();
 if(prefix.length){prefix=[];note='Выбор хода отменён.';}
 else {const steps=computer()?(game.turn===human()?2:1):1;game=nazad(game,steps);note='Ход возвращён.';}
 focus=null;renderGame();ai();
});
$('ss-draw').addEventListener('click',()=>{if(computer()||rezultat(game))return;hit();game={...game,result:{winner:0,reason:'Оба игрока согласились.'}};prefix=[];renderGame();});

let puzzle=ZADACHI[0],pb=poziciya(puzzle.w,puzzle.b),remaining=puzzle.n,pp=[],pf=null,attempted=false,pdone=false,pmsg='',plast=null;
function puzzleRender(refocus=false){
 const moves=pdone?[]:hody(pb,puzzle.side);
 $('ss-pboard').innerHTML=boardHtml(pb,puzzle.side,moves,pp,{flip:puzzle.side===-1,last:plast,focus:pf});
 if(refocus&&pf!==null)$('ss-pboard').querySelector('[data-cell="'+pf+'"]')?.focus({preventScroll:true});
 $('ss-pstatus').textContent=pmsg||'Задача '+puzzle.id+'. '+sideName(puzzle.side)+' ходят. Найдите победу за '+remaining+' '+(remaining===1?'свой ход':'своих хода')+'.';
 $('ss-psolve').disabled=!attempted;
}
function puzzleReset(){
 puzzle=ZADACHI[Number($('ss-puzzle').value)-1];
 pb=poziciya(puzzle.w,puzzle.b);remaining=puzzle.n;pp=[];pf=null;attempted=false;pdone=false;pmsg='';plast=null;
 $('ss-panswer').textContent='';$('ss-panswer').hidden=true;puzzleRender();
}
$('ss-pboard').addEventListener('click',e=>{
 const b=e.target.closest('[data-cell]');if(!b||pdone)return;
 hit();pf=Number(b.dataset.cell);const moves=hody(pb,puzzle.side);const r=select(pb,moves,pp,pf);pp=r.prefix;
 if(r.error)pmsg=r.error;else pmsg='';
 if(!r.move){puzzleRender(true);return;}
 attempted=true;pp=[];
 const win=resheniya(pb,puzzle.side,remaining);
 if(!win.some(m=>kod(m)===kod(r.move))){pmsg='Этот ход не даёт вынужденной победы за оставшееся число ходов. Попробуйте другой.';puzzleRender(true);return;}
 pb=sdelat(pb,r.move);remaining--;plast=r.move;
 const replies=hody(pb,-puzzle.side);
 if(!replies.length){pdone=true;pmsg='Верно! У соперника больше нет ходов.';puzzleRender(true);return;}
 const defense=zashita(pb,-puzzle.side,puzzle.side,remaining);
 if(!defense){pdone=true;pmsg='Верно! Соперник не может ходить.';puzzleRender(true);return;}
 pb=sdelat(pb,defense);plast=defense;pmsg='Верный ход. Соперник ответил '+zapis(defense)+'. Найдите продолжение.';
 puzzleRender(true);
});
$('ss-pboard').addEventListener('keydown',e=>keyboard($('ss-pboard'),e,puzzle.side===-1));
$('ss-puzzle').addEventListener('change',()=>{hit();puzzleReset();});
$('ss-pretry').addEventListener('click',()=>{hit();puzzleReset();});
$('ss-psolve').addEventListener('click',()=>{
 hit();if(!attempted)return;
 $('ss-panswer').textContent='Один полный вариант: '+puzzle.answer.map((t,i)=>(i%2===0?(Math.floor(i/2)+1)+'. ':'')+t).join(' ')+'. Остальные ответы соперника тоже не спасают.';
 $('ss-panswer').hidden=false;
});
$('ss-pnext').addEventListener('click',()=>{hit();$('ss-puzzle').value=String(puzzle.id===ZADACHI.length?1:puzzle.id+1);puzzleReset();});

const shuffle=arr=>{const out=[...arr];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
const tr=trenazher({
 vzyat:()=>shuffle(VOPROSY).slice(0,Number($('ss-quiz-count').value)),
 shag:({q,k})=>k?null:{pole:q.board?'<div class="shashk-board shashk-mini" role="img" aria-label="Позиция, ход '+sideName(q.side)+'">'+boardHtml(q.board,q.side,[],[],{interactive:false})+'</div><p class="mr-fraza">'+q.q+'</p>':'<p class="mr-fraza">'+q.q+'</p>',
 vopros:'Выберите правильный ответ.',v:shuffle(q.options).map(t=>({t,verno:t===q.a,h:'Проверьте правило и попробуйте ещё раз.'}))},
 karta:q=>'<p><b>'+q.a+'</b></p><p>'+q.why+'</p>',imya:q=>q.q+' Ответ: '+q.a,nachali:hit
});
$('ss-quiz-count').addEventListener('change',()=>{hit();tr();});
renderGame();puzzleRender();gotovo('shashk');

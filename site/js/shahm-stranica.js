import {fromFEN,apply,legalMoves,inCheck,status,positionKey,claimForMove,notation,name,sq,color,other,IMENA,PRAVILA,lessonMoves,scoreMove} from './engine/shahm.js';
import {pieceSVG} from './engine/shahm-risunki.js';
import {MATES,QUESTIONS} from './engine/shahm-slova.js';
import {gotovo,schitaem} from './engine/zadachka.js';
import {trenazher} from './engine/trenazher.js';
const $=id=>document.getElementById('sm-'+id);
const side=c=>c==='w'?'Белые':'Чёрные';
const pieceLabel=v=>v?(color(v)==='w'?'белые':'чёрные')+', '+IMENA[v.toUpperCase()]:'пусто';
function draw(el,b,{flip=false,moves=[],selected=-1,last=null,checked=-1,interactive=true}={}){
 const target=new Map(moves.map(m=>[m.to,m]));let str='';
 for(let row=0;row<8;row++)for(let col=0;col<8;col++){
  const xx=flip?7-col:col,yy=flip?row:7-row,i=yy*8+xx,v=b[i],m=target.get(i),light=(xx+yy)%2!==0,cls=['shahm-cell',light?'shahm-light':'shahm-dark',selected===i?'shahm-selected':'',checked===i?'shahm-check':'',last&&(last.from===i||last.to===i)?'shahm-last':'',m?(m.take||v?'shahm-take':'shahm-move'):''].filter(Boolean).join(' ');
  const coords=(col===0?'<span class="shahm-rank">'+(yy+1)+'</span>':'')+(row===7?'<span class="shahm-file">'+name(i)[0]+'</span>':'');
  const title=name(i)+', '+pieceLabel(v)+(m?', возможный ход':'');
  str+=interactive?'<button type="button" class="'+cls+'" data-sm-square="'+i+'" aria-label="'+title+'"'+(selected===i?' aria-pressed="true"':'')+'>'+pieceSVG(v)+coords+'</button>':'<span class="'+cls+'" aria-label="'+title+'">'+pieceSVG(v)+coords+'</span>';
 }el.innerHTML=str;
}
function onBoard(el,fn){el.addEventListener('click',e=>{const a=e.target.closest('[data-sm-square]');if(!a)return;const i=+a.dataset.smSquare;fn(i);el.querySelector('[data-sm-square="'+i+'"]')?.focus({preventScroll:true});});
 el.addEventListener('keydown',e=>{const a=e.target.closest('[data-sm-square]');if(!a)return;const buttons=[...el.querySelectorAll('[data-sm-square]')],i=buttons.indexOf(a),d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8}[e.key];if(d===undefined)return;e.preventDefault();const j=i+d;if(j>=0&&j<64&&(!(e.key==='ArrowLeft'||e.key==='ArrowRight')||Math.floor(i/8)===Math.floor(j/8)))buttons[j].focus();});
}
// 1. Ходы фигур на учебной доске.
let lessonAt=sq('d4');
function lesson(){
 const t=$('piece').value,c=$('lesson-color').value,target=$('target').value==='none'?-1:sq($('target').value);
 const b=Array(64).fill(null);b[lessonAt]=c==='w'?t:t.toLowerCase();if(target>=0&&target!==lessonAt)b[target]=c==='w'?'n':'N';
 draw($('lesson-board'),b,{moves:lessonMoves(t,lessonAt,c,target),selected:lessonAt});
 $('rule').textContent=PRAVILA[t];$('lesson-square').textContent='Поле: '+name(lessonAt)+'.';
 $('lesson-note').textContent=target===lessonAt?'Выберите другое поле для чужого коня.':t==='P'&&target<0?'Кружки показывают ходы, красные края – поля возможного взятия.':'Кружки показывают ходы, красные края – взятия.';
}
for(let i=0;i<64;i++){const opt=document.createElement('option');opt.value=name(i);opt.textContent=name(i);$('target').append(opt);}
onBoard($('lesson-board'),i=>{schitaem('shahm');lessonAt=i;lesson();});
['piece','lesson-color','target'].forEach(k=>$(k).addEventListener('change',()=>{schitaem('shahm');lesson();}));
// 2. Игра с компьютером.
let game=[],human='w',sel=-1,last=null,ticket=0,thinking=false,drawn=null;
const current=()=>game[game.length-1].p;
const keys=()=>game.map(z=>z.key);
const stText={mate:'Мат.',stalemate:'Пат. Ничья.',material:'Ничья: не хватает материала для мата.',five:'Ничья: позиция повторилась пять раз.',seventyfive:'Ничья: 75 ходов без взятия и хода пешки.',three:'Ничья: три повторения позиции.',fifty:'Ничья: 50 ходов без взятия и хода пешки.'};
function createGame(){
 ticket++;thinking=false;sel=-1;last=null;drawn=null;human=$('side').value;const p=fromFEN();game=[{p,key:positionKey(p),m:null,text:''}];renderGame();maybeAI();
}
const claim=(p,s)=>s.claim?{why:s.claim,text:''}:s.moves.map(m=>({m,why:claimForMove(p,m,keys())})).filter(x=>x.why).map(x=>({why:x.why,text:notation(p,x.m)}))[0];
function renderGame(){
 const p=current(),s=status(p,keys());let text=drawn?stText[drawn]:s.kind==='play'?(thinking?'Компьютер думает…':side(p.turn)+' ходят.'+(s.check?' Шах!':'')):stText[s.kind]+(s.winner?' '+side(s.winner)+' победили.':'');
 $('game-result').textContent=text;
 const available=s.kind==='play'&&!drawn&&!thinking&&p.turn===human?legalMoves(p,sel).filter(m=>sel>=0):[];
 draw($('game-board'),p.b,{flip:human==='b',moves:available,selected:sel,last,checked:s.check?p.b.indexOf(p.turn==='w'?'K':'k'):-1});
 $('undo').disabled=game.length<2;$('promotion').disabled=thinking||drawn!==null||s.kind!=='play';
 const c=s.kind==='play'&&!drawn&&!thinking&&p.turn===human?claim(p,s):null;$('claim').hidden=!c;$('claim').textContent=c&&c.text?'Ничья ходом '+c.text:'Заявить ничью';
 const list=[];for(let i=1;i<game.length;i+=2)list.push('<li>'+game[i].text+(game[i+1]?' '+game[i+1].text:'')+'</li>');
 $('moves').innerHTML=list.join('');
}
function commit(m){
 const p=current(),s=notation(p,m),n=apply(p,m);game.push({p:n,key:positionKey(n),m,text:s});sel=-1;last=m;thinking=false;renderGame();maybeAI();
}
function maybeAI(){
 const p=current(),s=status(p,keys());if(drawn||s.kind!=='play'||p.turn===human)return;
 const c=claim(p,s);if(c){drawn=c.why;renderGame();return;}
 thinking=true;renderGame();const mark=++ticket,level=+$('level').value;
 const moves=s.moves,ready=()=>ticket===mark&&current()===p;
 if(level===1){setTimeout(()=>{if(ready())commit(moves[Math.floor(Math.random()*moves.length)]);},90);return;}
 // В каждом вызове не более 24 мс поиска. Между корневыми ходами отдаём управление браузеру.
 const limit=Date.now()+680;let i=0,best=moves[0],bestScore=-Infinity;
 const tick=()=>{if(!ready())return;if(i>=moves.length||Date.now()>=limit){commit(best);return;}
  const m=moves[i++];let v;
  try{v=scoreMove(p,m,level,Math.min(limit,Date.now()+24));}
  catch{try{v=scoreMove(p,m,2,Math.min(limit,Date.now()+16));}catch{v=-Infinity;}}
  if(v>bestScore){bestScore=v;best=m;}setTimeout(tick,0);
 };setTimeout(tick,40);
}
onBoard($('game-board'),i=>{
 const p=current(),s=status(p,keys());if(thinking||drawn||p.turn!==human||s.kind!=='play')return;schitaem('shahm');
 if(color(p.b[i])===human){sel=sel===i?-1:i;renderGame();return;}
 if(sel>=0){const a=legalMoves(p,sel).filter(m=>m.to===i);const m=a.find(m=>m.promote===$('promotion').value)||a.find(m=>!m.promote);if(m){commit(m);return;}}
 $('game-result').textContent='Сюда нельзя пойти. Выберите подсвеченное поле.';
});
$('newgame').addEventListener('click',()=>{schitaem('shahm');createGame();});
$('side').addEventListener('change',()=>{schitaem('shahm');createGame();});
$('level').addEventListener('change',()=>{schitaem('shahm');if(thinking){ticket++;thinking=false;maybeAI();}});
$('undo').addEventListener('click',()=>{if(game.length<2)return;schitaem('shahm');ticket++;thinking=false;drawn=null;game.pop();while(game.length>1&&current().turn!==human)game.pop();last=game[game.length-1].m;sel=-1;renderGame();maybeAI();});
$('claim').addEventListener('click',()=>{const p=current(),s=status(p,keys()),c=claim(p,s);if(c&&p.turn===human&&!thinking){schitaem('shahm');drawn=c.why;ticket++;renderGame();}});
// 3. Мат в один ход.
let mateIndex=0,mp=null,msel=-1,mDone=false;
function mateReset(){mp=fromFEN(MATES[mateIndex].fen);msel=-1;mDone=false;$('mate-result').textContent='Задача '+(mateIndex+1)+' из '+MATES.length+'. Ход белых: мат в один ход.';drawMate();}
function drawMate(){draw($('mate-board'),mp.b,{selected:msel,moves:mDone||msel<0?[]:legalMoves(mp,msel),checked:inCheck(mp)?mp.b.indexOf(mp.turn==='w'?'K':'k'):-1});}
function solveMate(m,show=false){const after=apply(mp,m),s=status(after);if(s.kind!=='mate'){$('mate-result').textContent='Это не мат. Попробуйте другой ход.';return;}const text=notation(mp,m);mp=after;msel=-1;mDone=true;$('mate-result').textContent=(show?'Решение: ':'Верно! ')+text+' – мат.';drawMate();}
onBoard($('mate-board'),i=>{if(mDone)return;schitaem('shahm');if(color(mp.b[i])==='w'){msel=msel===i?-1:i;drawMate();return;}if(msel>=0){const m=legalMoves(mp,msel).find(m=>m.to===i&&(!m.promote||m.promote==='Q'));if(m){solveMate(m);return;}}$('mate-result').textContent='Этот ход невозможен.';});
$('mate-next').addEventListener('click',()=>{schitaem('shahm');mateIndex=(mateIndex+1)%MATES.length;mateReset();});
$('mate-prev').addEventListener('click',()=>{schitaem('shahm');mateIndex=(mateIndex+MATES.length-1)%MATES.length;mateReset();});
$('mate-show').addEventListener('click',()=>{if(mDone)return;schitaem('shahm');const ans=MATES[mateIndex].answer,m=legalMoves(mp,sq(ans.slice(0,2))).find(m=>m.to===sq(ans.slice(2)));if(m)solveMate(m,true);});
function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
function staticBoard(fen){const el=document.createElement('div');draw(el,fromFEN(fen).b,{interactive:false});return '<div class="shahm-board shahm-small">'+el.innerHTML+'</div>';}
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
const tr=trenazher({vzyat:()=>shuffle(QUESTIONS).slice(0,Number($('quiz-count').value)),shag:({q,k})=>k?null:{pole:'<p class="mr-fraza">'+esc(q.text)+'</p>'+(q.fen?staticBoard(q.fen):''),vopros:'Выберите ответ.',v:shuffle([q.answer,...q.wrong]).map(t=>({t:esc(t),verno:t===q.answer,h:'Попробуйте ещё.'}))},karta:q=>'<p><b>'+esc(q.answer)+'</b></p><p>'+esc(q.why)+'</p>',imya:q=>esc(q.text),nachali:()=>schitaem('shahm')});
$('quiz-count').addEventListener('change',()=>{schitaem('shahm');tr();});
lesson();createGame();mateReset();gotovo('shahm');

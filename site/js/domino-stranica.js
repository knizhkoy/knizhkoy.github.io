import {tiles,STILY,razlozhit,polovina,koncy,hody,novayaRazdacha,postavit,vzyat,propustit,hodBot,novyyRaund,ZADACHI} from './engine/domino.js';
import {kostiSvg,listSvg,listChasti} from './engine/domino-risunok.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id);
const hit=()=>schitaem('domino');
let sheets=[];
function pokazat(){
  const style=$('dm-format').value,max=Number($('dm-range').value),w=Number($('dm-size').value);
  const deck=tiles(style,max),pages=razlozhit(deck,w);
  const name=STILY.find(([key])=>key===style)[1];
  sheets=pages.map((p,i)=>listChasti(p,i+1,pages.length,'Домино: '+name));
  $('dm-info').textContent=deck.length+' костей, листов А4: '+pages.length+'. Размер кости: '+w+' × '+w/2+' мм.';
  $('dm-preview').innerHTML=sheets.map(listSvg).join('');
  $('dm-pdf-status').textContent='';
}
for(const id of ['dm-format','dm-range','dm-size'])$(id).addEventListener('change',()=>{hit();pokazat();});
let fonts;
$('dm-pdf').addEventListener('click',async()=>{
  hit();
  const b=$('dm-pdf'),status=$('dm-pdf-status'),chosen=sheets;
  b.disabled=true;status.textContent='Готовим PDF…';
  try{
    if(!fonts)fonts=Promise.all(['PTSans-Regular.ttf','PTSans-Bold.ttf'].map(async f=>{
      const r=await fetch('../../fonts/'+f);if(!r.ok)throw Error('шрифт');return new Uint8Array(await r.arrayBuffer());
    }));
    const [{listyPdf},{savePdf},shrifty]=await Promise.all([import('./engine/list-pdf.js'),import('./save-pdf.js'),fonts]);
    const bytes=await listyPdf(chosen,shrifty,'Домино');
    savePdf(bytes,'domino.pdf',b);status.textContent='PDF готов.';
  }catch(e){fonts=null;status.textContent='Не удалось подготовить PDF. Попробуйте ещё раз.';}
  finally{b.disabled=false;}
});
let game=novayaRazdacha(),selected=null,notice='';
const asDots=tile=>tile.map(n=>polovina('points',n));
const face=tile=>kostiSvg(asDots(tile));
const describe=([a,b])=>a+' и '+b;
function comp(){
  if(game.turn===1&&!game.result){
    const count=game.bazaar.length,before=game.chain.length;
    game=hodBot(game);
    const took=count-game.bazaar.length;
    notice=(took?'Компьютер взял с базара: '+took+'. ':'')+(game.chain.length>before?'Компьютер сделал ход.':'Компьютер пропустил ход.');
  }
}
function showGame(){
  const e=koncy(game.chain),moves=hody(game.hands[0],e);
  const done=Boolean(game.result);
  $('dm-score').textContent='Штраф: вы – '+game.scores[0]+', компьютер – '+game.scores[1]+'.';
  $('dm-counts').textContent='У компьютера: '+game.hands[1].length+'. На базаре: '+game.bazaar.length+'. У вас: '+game.hands[0].length+'.';
  $('dm-ends').textContent=e?'Левый конец: '+e[0]+'. Правый конец: '+e[1]+'.':'Цепочка пуста.';
  $('dm-chain').innerHTML=game.chain.map(tile=>'<span role="img" aria-label="Кость '+describe(tile)+'">'+face(tile)+'</span>').join('');
  $('dm-hand').innerHTML=game.hands[0].map((tile,index)=>{
    const legal=moves.some(m=>m.index===index)&&!done&&game.turn===0;
    return '<button type="button" class="dm-tile'+(legal?' dm-legal':'')+(selected===index?' dm-selected':'')+'" data-index="'+index+'" aria-label="Кость '+describe(tile)+(legal?', подходит':'')+'" aria-pressed="'+(selected===index)+'"'+(!legal?' disabled':'')+'>'+face(tile)+'</button>';
  }).join('');
  $('dm-left').disabled=done||selected===null||!e||!game.hands[0][selected].includes(e[0]);
  $('dm-right').disabled=done||selected===null||(e&&!game.hands[0][selected].includes(e[1]));
  $('dm-take').disabled=done||game.turn!==0||moves.length>0||!game.bazaar.length;
  $('dm-pass').disabled=done||game.turn!==0||moves.length>0||game.bazaar.length>0;
  $('dm-next').hidden=!done;
  $('dm-next').textContent=game.result?.matchLoser!==null&&done?'Новый матч':'Следующая раздача';
  let msg;
  if(done){
    const r=game.result;
    msg=(r.fish?'Рыба! ':'')+(r.winner===null?'Ничья.':r.winner===0?'Вы выиграли раздачу.':'Компьютер выиграл раздачу.');
    msg+=' Штраф за оставшиеся кости: у вас '+r.points[0]+', у компьютера '+r.points[1]+'.';
    if(r.matchLoser!==null)msg+=r.matchLoser===0?' Вы набрали 101 или больше и проиграли матч.':' Компьютер набрал 101 или больше. Вы выиграли матч!';
  }else msg=(notice?notice+' ':'')+(moves.length?'Ваш ход. Выберите подходящую кость.':game.bazaar.length?'Подходящих костей нет. Возьмите кость с базара.':'Базар пуст. Пропустите ход.');
  $('dm-status').textContent=msg;
  $('dm-opponent').hidden=!done;
  $('dm-opponent').innerHTML=done?game.hands[1].map(tile=>'<span role="img" aria-label="Кость '+describe(tile)+'">'+face(tile)+'</span>').join(''):'';
}
function action(f){
  hit();try{game=f(game);selected=null;notice='';comp();showGame();}
  catch(e){$('dm-status').textContent=e.message;}
}
$('dm-hand').addEventListener('click',ev=>{
  const b=ev.target.closest('button[data-index]');if(!b||b.disabled)return;
  hit();selected=Number(b.dataset.index);showGame();
  const target=$('dm-hand').querySelector('[data-index="'+selected+'"]');target?.focus();
});
$('dm-left').addEventListener('click',()=>action(s=>postavit(s,selected,'left')));
$('dm-right').addEventListener('click',()=>action(s=>postavit(s,selected,'right')));
$('dm-take').addEventListener('click',()=>action(vzyat));
$('dm-pass').addEventListener('click',()=>action(propustit));
$('dm-next').addEventListener('click',()=>action(novyyRaund));
$('dm-reset').addEventListener('click',()=>action(()=>novayaRazdacha()));
let question=0;
function newQuestion(){
  $('dm-q').textContent=ZADACHI[question][0].replace('У тебя','У вас').replace('у тебя','у вас');
  $('dm-answer').value='';$('dm-feedback').textContent='';$('dm-solution').textContent='';$('dm-solution').hidden=true;
}
$('dm-quiz').addEventListener('submit',e=>{
  e.preventDefault();hit();
  const a=$('dm-answer').value.trim();
  if(!/^\d+$/.test(a)){$('dm-feedback').textContent='Введите целое неотрицательное число.';return;}
  const [,answer,solution]=ZADACHI[question];$('dm-feedback').textContent=Number(a)===Number(answer)?'Верно!':'Пока неверно.';
  $('dm-solution').textContent='Ответ: '+answer+'. '+solution;$('dm-solution').hidden=false;
});
$('dm-other').addEventListener('click',()=>{hit();question=(question+1)%ZADACHI.length;newQuestion();});
pokazat();comp();showGame();newQuestion();gotovo('domino');

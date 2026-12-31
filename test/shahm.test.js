import test from 'node:test';
import assert from 'node:assert/strict';
import {START,fromFEN,toFEN,legalMoves,apply,perft,sq,name,inCheck,status,positionKey,deadMaterial,notation,matingMoves,lessonMoves,computer,claimForMove} from '../site/js/engine/shahm.js';
import {MATES,QUESTIONS} from '../site/js/engine/shahm-slova.js';
const get=(p,a,b,promote)=>{const m=legalMoves(p,sq(a)).find(m=>m.to===sq(b)&&m.promote===promote);assert.ok(m,a+b);return m;};
const go=(p,a,b,promote)=>apply(p,get(p,a,b,promote));
test('начальная позиция: perft 20, 400, 8902, 197281',()=>{const p=fromFEN();assert.equal(toFEN(p),START);assert.deepEqual([1,2,3,4].map(d=>perft(p,d)),[20,400,8902,197281]);});
test('perft Kiwipete и Position 3',()=>{for(const [fen,expected] of [
 ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',[48,2039,97862]],
 ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',[14,191,2812]]
 ])assert.deepEqual([1,2,3].map(d=>perft(fromFEN(fen),d)),expected);});
test('рокировка в обе стороны; атака транзита, утрата прав',()=>{
 let p=fromFEN('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');assert.equal(notation(p,get(p,'e1','g1')),'0-0');assert.equal(notation(p,get(p,'e1','c1')),'0-0-0');
 let n=go(p,'e1','g1');assert.equal(n.b[sq('f1')],'R');assert.equal(n.b[sq('g1')],'K');assert.equal(n.castle,'kq');
 n=go(p,'e1','c1');assert.equal(n.b[sq('d1')],'R');
 p=fromFEN('r3k2r/8/8/8/8/8/5r2/R3K2R w KQkq - 0 1');assert.ok(!legalMoves(p).some(m=>m.castle==='K'));
 p=fromFEN('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1');p=go(p,'h1','h2');p=go(p,'e8','e7');p=go(p,'h2','h1');assert.equal(p.castle,'Q');
 const a=fromFEN('r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1');assert.equal(go(a,'e8','c8').b[sq('d8')],'r');
});
test('взятие на проходе: только сразу и без открытия шаха',()=>{
 let p=fromFEN('4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1');p=go(p,'d7','d5');assert.equal(p.ep,sq('d6'));const n=go(p,'e5','d6');assert.equal(n.b[sq('d5')],null);assert.equal(n.b[sq('d6')],'P');assert.equal(n.half,0);
 const a=fromFEN('k3r3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');assert.ok(!legalMoves(a).some(m=>m.ep));assert.equal(positionKey(a),positionKey({...a,ep:-1}));
 const b=fromFEN('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');assert.notEqual(positionKey(b),positionKey({...b,ep:-1}));
});
test('превращение – четыре фигуры, белые и чёрные',()=>{
 for(const [f,a,b] of [['4k3/P7/8/8/8/8/8/4K3 w - - 0 1','a7','a8'],['4k3/8/8/8/8/8/p7/4K3 b - - 0 1','a2','a1']]){
 const p=fromFEN(f);assert.deepEqual(legalMoves(p,sq(a)).filter(m=>m.to===sq(b)).map(m=>m.promote).sort(),['B','N','Q','R']);for(const t of ['B','N','Q','R'])assert.equal(go(p,a,b,t).b[sq(b)].toUpperCase(),t);}
});
test('мат, пат, шах, нехватка материала',()=>{
 assert.equal(status(fromFEN('7k/6Q1/5K2/8/8/8/8/8 b - - 0 1')).kind,'mate');assert.equal(status(fromFEN('7k/5K2/6Q1/8/8/8/8/8 b - - 0 1')).kind,'stalemate');
 assert.ok(deadMaterial(fromFEN('4k3/8/8/8/8/8/8/4K3 w - - 0 1')));assert.ok(deadMaterial(fromFEN('4k3/8/8/8/8/8/8/3BK3 w - - 0 1')));
 assert.ok(!deadMaterial(fromFEN('4k3/8/8/8/8/8/8/2NNK3 w - - 0 1')));
});
test('троекратное, пятикратное повторение и 50/75 ходов',()=>{
 let p=fromFEN(),keys=[positionKey(p)];for(let i=0;i<4;i++)for(const [a,b] of [['g1','f3'],['g8','f6'],['f3','g1'],['f6','g8']]){const m=get(p,a,b);if(i===1&&b==='g8')assert.equal(claimForMove(p,m,keys),'three');p=apply(p,m);keys.push(positionKey(p));if(i===1&&b==='g8')assert.equal(status(p,keys).claim,'three');}
 assert.equal(status(p,keys).kind,'five');
 let f=fromFEN('4k3/8/8/8/8/8/8/R3K3 w - - 99 1');let m=get(f,'a1','a2');assert.equal(claimForMove(f,m,[positionKey(f)]),'fifty');f=apply(f,m);assert.equal(status(f).claim,'fifty');assert.equal(status({...f,half:150}).kind,'seventyfive');
});
test('40 оригинальных задач: единственный мат и нет исходного шаха',()=>{
 assert.equal(MATES.length,40);assert.equal(new Set(MATES.map(z=>z.fen)).size,40);
 for(const z of MATES){const p=fromFEN(z.fen),m=matingMoves(p);assert.equal(m.length,1,z.fen);assert.ok(!inCheck(p,'w')&&!inCheck(p,'b'));assert.equal(name(m[0].from)+name(m[0].to),z.answer);assert.equal(notation(p,m[0]),z.san);}
});
test('70 вопросов и подсветка: единственные ответы, корректные положения',()=>{
 assert.equal(QUESTIONS.length,70);for(const q of QUESTIONS){assert.ok(!q.wrong.includes(q.answer));assert.equal(new Set(q.wrong).size,q.wrong.length);if(q.fen){const s=status(fromFEN(q.fen));const labels={mate:'Мат',stalemate:'Пат'};assert.equal(labels[s.kind]??(s.check?'Шах, но не мат':'Нет шаха'),q.answer);}}
 assert.equal(lessonMoves('N',sq('d4')).length,8);assert.equal(lessonMoves('Q',sq('d4')).length,27);assert.equal(lessonMoves('R',sq('d4')).length,14);assert.equal(lessonMoves('B',sq('d4')).length,13);
 const p=lessonMoves('P',sq('e2'));assert.deepEqual(p.filter(m=>!m.take).map(m=>name(m.to)),['e3','e4']);assert.deepEqual(p.filter(m=>m.take).map(m=>name(m.to)),['d3','f3']);
});
test('компьютер делает легальные ходы; запись детского мата',()=>{
 for(const level of [1,2,3]){const p=fromFEN(),m=computer(p,level,{random:()=>0});assert.ok(legalMoves(p).some(x=>x.from===m.from&&x.to===m.to));}
 let p=fromFEN();const lines=[];for(const [a,b] of [['e2','e4'],['e7','e5'],['f1','c4'],['b8','c6'],['d1','h5'],['g8','f6'],['h5','f7']]){const m=get(p,a,b);lines.push(notation(p,m));p=apply(p,m);}assert.equal(lines.at(-1),'Ф×f7#');assert.equal(status(p).kind,'mate');
});

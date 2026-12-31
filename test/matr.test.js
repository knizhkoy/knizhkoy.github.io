import test from 'node:test';
import assert from 'node:assert/strict';
import {calculate,parse,paste,str,dec} from '../site/js/engine/matr.js';
const A=[[1,2],[3,4]],B=[[5,6],[7,8]],M=r=>r.matrix.map(row=>row.map(str)),s=r=>str(r.value);
test('дроби и ввод',()=>{assert.equal(str(parse([['−1,5']])[0][0]),'−3/2');assert.equal(str(parse([['2/3']])[0][0]),'2/3');assert.deepEqual(paste('1\t2,5\n3\t4'),[['1','2,5'],['3','4']]);assert.throws(()=>parse([['1/0']]));assert.throws(()=>parse([['']]));});
test('сложение вычитание',()=>{assert.deepEqual(M(calculate('add',A,B)),[['6','8'],['10','12']]);assert.deepEqual(M(calculate('sub',A,B)),[['−4','−4'],['−4','−4']]);assert.ok(calculate('add',A,[[1]]).error);});
test('умножение',()=>{assert.deepEqual(M(calculate('mul',A,B)),[['19','22'],['43','50']]);assert.deepEqual(M(calculate('mul',B,A)),[['23','34'],['31','46']]);assert.deepEqual(M(calculate('scale',A,[],'1/2')),[['1/2','1'],['3/2','2']]);});
test('степень транспонирование',()=>{assert.deepEqual(M(calculate('power',A,[],'2')),[['7','10'],['15','22']]);assert.deepEqual(M(calculate('power',A,[],0)),[['1','0'],['0','1']]);assert.deepEqual(M(calculate('transpose',[[1,2,3],[4,5,6]])),[['1','4'],['2','5'],['3','6']]);assert.ok(calculate('power',A,[],7).error);});
test('определитель 2–5',()=>{assert.equal(s(calculate('det',A)),'−2');assert.equal(s(calculate('det',[[1,2,3],[0,2,4],[0,0,5]])),'10');assert.equal(s(calculate('det',[[0,1,0,0],[2,0,0,0],[0,0,3,0],[0,0,0,4]])),'−24');assert.equal(s(calculate('det',Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>i===j?2:0)))),'32');});
test('обратная',()=>{assert.deepEqual(M(calculate('inverse',A)),[['−2','1'],['3/2','−1/2']]);const Q=calculate('inverse',[[1,2,3],[0,1,4],[5,6,0]]).matrix;assert.deepEqual(M(calculate('mul',[[1,2,3],[0,1,4],[5,6,0]],Q)),[['1','0','0'],['0','1','0'],['0','0','1']]);assert.ok(calculate('inverse',[[1,2],[2,4]]).error);});
test('ранг',()=>{assert.equal(s(calculate('rank',[[1,2,3],[2,4,6]])),'1');assert.equal(s(calculate('rank',[[0,0],[0,0]])),'0');});
test('системы',()=>{for(const op of ['gauss','cramer','solveinv'])assert.deepEqual(M(calculate(op,[[2,1],[1,-1]],[[5],[1]])),[['2'],['1']]);assert.match(calculate('gauss',[[1,2],[2,4]],[[3],[6]]).note,/Бесконечно/);assert.match(calculate('gauss',[[1,2],[2,4]],[[3],[7]]).note,/Решений нет/);assert.ok(calculate('cramer',[[1,2],[2,4]],[[3],[6]]).error);});
test('десятичное представление',()=>{assert.equal(dec(parse([['1/3']])[0][0]),'≈ 0,3333');assert.equal(dec(parse([['1/2']])[0][0]),'= 0,5');});
test('det по определению для 5 × 5',()=>{
 function determinant(A){
  const n=A.length;
  if(n===1)return A[0][0];
  return A[0].reduce((sum,x,j)=>sum+(-1)**j*x*determinant(A.slice(1).map(r=>r.filter((_,k)=>j!==k))),0);
 }
 for(let t=0;t<50;t++){
  const A=Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>((t*7+i*13+j*19+i*j*(t+1))%11)-5));
  assert.equal(s(calculate('det',A)),String(determinant(A)).replace('-','−'));
 }
});
import {QUESTIONS,questionOptions} from '../site/js/engine/matr-slova.js';
test('84 уникальных вопроса, один ответ',()=>{
 assert.equal(QUESTIONS.length,84);assert.equal(new Set(QUESTIONS.map(q=>q.ask)).size,84);
 QUESTIONS.forEach((q,i)=>{const opts=questionOptions(q,i);assert.equal(opts.filter(o=>o===q.answer).length,1);assert.ok(opts.length>=2&&opts.length<=5);});
});

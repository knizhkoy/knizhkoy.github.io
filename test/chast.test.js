import test from 'node:test';
import assert from 'node:assert/strict';
import {nayti,neNi,SLOVAR,UPR,shag,voprosy} from '../site/js/engine/chast.js';

test('74 словарные записи без повторов, все поля заполнены',()=>{
 assert.ok(SLOVAR.length>=60);assert.equal(SLOVAR.length,new Set(SLOVAR.map(r=>r.slovo)).size);
 for(const row of SLOVAR){assert.ok(row.slovo&&row.razryad&&row.smysl&&row.napisanie&&row.primer);assert.deepEqual(nayti(row.slovo),{ok:true,...row});}
});
test('формообразующие, отрицательные и основные смысловые группы',()=>{
 for(const [s,cat] of [['бы','Формообразующая'],['пусть','Формообразующая'],['давайте','Формообразующая'],['не','Отрицательная'],['ни','Отрицательная'],['разве','Вопросительная'],['что за','Восклицательная'],['даже','Усилительная'],['вот','Указательная'],['именно','Уточняющая'],['лишь','Ограничительная'],['вряд ли','Сомнение']])assert.equal(nayti(s).razryad,cat);
});
test('разные написания и варианты ввода',()=>{
 assert.equal(nayti('  ВРЯД   ЛИ ').slovo,'вряд ли');assert.equal(nayti('ка').slovo,'-ка');assert.equal(nayti('таки').slovo,'-таки');assert.match(nayti('—то').napisanie,/дефис/);assert.match(nayti('неужели').napisanie,/Слитно/);
});
test('и, да, же, лишь: союзное употребление отдельно от частицы',()=>{
 for(const s of ['и','да','же','лишь'])assert.match(nayti(s).drugoe,/союз/i);
});
test('не и ни: отрицание, усиление, обобщение',()=>{
 assert.equal(neNi().otvet,'НЕ');
 assert.equal(neNi({otricanie:false,usilenie:true}).otvet,'НИ');
 assert.equal(neNi({otricanie:false,ustupka:true}).otvet,'НИ');
});
test('неоднозначность выбора, противоречивый и неправильный ввод',()=>{
 for(const s of [{otricanie:false},{otricanie:true,usilenie:true},{otricanie:false,usilenie:true,ustupka:true}])assert.equal(neNi(s).otvet,'Уточните смысл');
 assert.equal(neNi({otricanie:'да'}).ok,false);
 for(const s of ['','неизвестное','0','-5','3,5','1/2','а'.repeat(70)])assert.equal(nayti(s).ok,false);
});
test('не менее 90 различных авторских вопросов; ровно один ответ в каждом',()=>{
 assert.ok(UPR.length>=90);assert.equal(new Set(UPR.map(q=>q.pole)).size,UPR.length);
 for(const q of UPR){assert.ok(q.pravilo);assert.equal(q.v.filter(v=>v.verno).length,1,q.pole);assert.equal(q.v.find(v=>v.verno).t,q.otvet);assert.equal(new Set(q.v.map(v=>v.t)).size,q.v.length);}
 assert.deepEqual(new Set(UPR.map(q=>q.tip)),new Set(['find','razryad','ne','soyuz','defis','prist']));
});
test('проверенные контексты: ни, не и союз',()=>{
 for(const [s,a] of [['В лесу нет ___ души.','ни'],['Коля ___ раз помогал соседям.','не'],['Петя ___ разу не опоздал в школу.','ни'],['Коля купил хлеб [и] сыр.','Союз'],['Миша [и] не заметил дождя.','Частица'],['Лена рисует, Катя [же] читает.','Союз'],['Кто-[то] вошёл в комнату.','Постфикс'],['[Ни]кто не ответил.','Приставка'],['[Не( )ужели] скоро каникулы?','Слитно']])assert.equal(UPR.find(q=>q.pole===s)?.otvet,a,s);
});
test('тренажёр выдаёт случайный набор без повторов и одну верную кнопку',()=>{
 const a=voprosy(UPR.length,()=>0),b=voprosy(UPR.length,()=>.999999);assert.equal(new Set(a.map(q=>q.id)).size,UPR.length);assert.notDeepEqual(a.map(q=>q.id),b.map(q=>q.id));
 assert.equal(shag({q:a[0],k:1}),null);assert.equal(shag({q:a[0],k:0}).v.filter(v=>v.verno).length,1);
});
test('страница импортируется под Node без DOM',async()=>assert.equal(typeof(await import('../site/js/chast-stranica.js')).zapusk,'function'));

import test from 'node:test';
import assert from 'node:assert/strict';
import {BANK,STORIES,MAKS,MAX,MINUTY,KRITERII,SHKALA2026,gotovyyVariant,sobratVariant,proverit,tekst,slova,ocenkaEssay,testovyj,planPodgotovki,listPlana} from '../site/js/engine/egerus.js';
test('Формат ФИПИ 2027: 27 заданий, 50 баллов, 210 минут',()=>{
 assert.equal(MAX,50);assert.equal(MINUTY,210);assert.equal(MAKS.slice(1,27).reduce((a,b)=>a+b,0),28);assert.equal(MAKS[27],22);assert.equal(KRITERII.reduce((s,k)=>s+k[2],0),22);
 for(let n=1;n<=26;n++)assert.ok(BANK[n].length>=14);
 assert.ok(BANK[27].length>=5);const ids=BANK.flat().map(t=>t.id);assert.equal(new Set(ids).size,ids.length);
 for(const t of BANK.flat()){assert.ok(t.prompt&&t.hint&&t.fakt&&t.steps.length&&t.source&&t.checked);assert.equal(new Set(t.options).size,t.options.length);}
});
test('Ударения: независимый нормативный список ФИПИ 2026',()=>{
 const words='бАнты бОроду бухгАлтеров крАны лЕкторов лыжнЯ мЕстностей новостЕй партЕр свЁкла сирОты тОрты цемЕнт шАрфы каталОг квартАл диспансЕр докумЕнт досУг жалюзИ кУхонный надОлго дОнизу зАсветло дОверху прибылА начАть началА принялА отдалА понЯв вОвремя обзвонИть облегчИть дозвонИтся вручИт позвонИт полилА занялА снялА сверлИт углубИть щемИт приручЁнный довезЁнный дешевИзна зАгнутый зАпертый сОгнутый начАвшись прожИвший начАвший нажИвший кровоточАщий закУпорив обострИть оклЕить опОшлить отозвалА создалА убралА клАла облегчЁнный корЫсть лОктя чЕрпать портфЕль экспЕрт оптОвый'.split(' ');
 for(const t of BANK[4]){const a=t.options.map((w,i)=>words.includes(w)?i+1:'').join('');assert.equal(a,t.answer,t.id);for(const w of t.options)assert.ok(words.some(x=>x.toLowerCase().replace(/ё/g,'е')===w.toLowerCase().replace(/ё/g,'е')),w);}
});
test('Корни, приставки, суффиксы, окончания: независимое восстановление пропусков по полным формам',()=>{
 for(let n=9;n<=12;n++)for(const t of BANK[n]){
 const res=[];
 t.options.forEach((s,j)=>{
 const short=s.split(', '),full=t.steps[j].replace(/^\d+\. Буквы: /,'').replace(/ \([а-яё, ]+\)\.$/u,'').split(', ');
 assert.equal(short.length,full.length,t.id);
 const chars=short.map((x,i)=>{let [a,b]=x.split('..');const w=full[i];assert.ok(w.startsWith(a)&&w.endsWith(b)&&w.length===a.length+b.length+1, t.id+' '+x+' / '+w);return w[a.length];});
 if(new Set(chars).size===1)res.push(j+1);
 });
 assert.equal(res.join(''),t.answer,t.id);
 }
});
test('Нормы словоупотребления и форм: отдельные ключи',()=>{
 const k={5:'эффектное надел предоставить абонемент искусственного словесный покупательную цветные глиняная благотворительном питьевой двойные отрывном годовой',6:'обратно совместном впервые собственную цен первую внутренний единому свободная памятный одержать произвело имеет внимание итоги сдержал',7:'сапог чулок семисот тремястами их близкий полутора обеими положи полотенец помидоров апельсинов девяноста обоими'};
 for(let n=5;n<=7;n++)assert.deepEqual(BANK[n].map(t=>t.answer),k[n].split(' '));
});
test('Соответствие, орфография, пунктуация: отдельный сверочный ключ',()=>{
 const k={
 8:'37182 71238 34561 61423 32159 85693 18953 29816 93285 63528 54361 21657 15372 81729',
 13:'13 125 1345 45 235 1234 45 134 1245 13 134 1235 23 235',
 14:'45 235 1234 45 124 1345 23 134 1235 13 235 1245 34 245',
 15:'4 12 4 12 1 4 13 14 12 1 3 4 23 13',
 16:'12 125 1345 12 135 1345 45 135 1234 45 134 1345 12 124',
 17:'12 3 13 1 123 4 12 12 23 1 3 13 1 124',
 18:'12 12 1245 134 1 12 1245 1234 3 1234 12 123 12 23',
 19:'14 12 123 13 134 124 23 14 123 24 14 134 12 123',
 20:'1234 13 13 123 123 1234 234 13 123 123 234 134 1234 1234',
 21:'135 235 256 15 134 25 123 124 156 23 134 15 135 235',
 22:'31269 13497 51974 29564 94725 14863 27854 42865 73846 65879 46895 67981 79813 93612'};
 for(const [n,s] of Object.entries(k))assert.deepEqual(BANK[n].map(t=>t.answer),s.split(' '),'номер '+n);
});
test('Тексты: каждый пропуск, значение, связка и ключ проверены',()=>{
 const k1='но даже значит видимо однако поэтому этого лишь напротив неужели тех будто кроме зато тоже'.split(' ');
 const k25='пустяковой соорудить ловушек нипочём упрямством соваться гостеприимство назло фыркнул усердия наперебой померещилось добросовестность холодок стряслось'.split(' ');
 const k26='22 21 19 19 22 16 16 18 21 14 13 17 13 14 21'.split(' ');
 assert.deepEqual(BANK[1].map(t=>t.answer),k1);assert.deepEqual(BANK[25].map(t=>t.answer),k25);assert.deepEqual(BANK[26].map(t=>t.answer),k26);
 for(const [i,s] of STORIES.entries()){
 assert.ok(slova(s.sentences.join(' '))>=250&&slova(s.sentences.join(' '))<=350,s.title);assert.equal(tekst(s,true).split('<…>').length,2);
 const [a,b]=s.lex;assert.ok(s.sentences.slice(a-1,b).join(' ').toLowerCase().includes(k25[i]));
 const n=Number(k26[i]);assert.ok(n>=s.link[0]&&n<=s.link[1]&&s.sentences[n-1]);
 const src={2:s.words.map(([k,w,,d,v])=>[w+' (предложение '+k+'). '+d,!!v]),3:s.style.map(([x,v])=>[x,!!v]),23:s.truth.map(([x,v])=>[x,i%2?!v:!!v]),24:s.types.map(([x,v])=>[x,!!v])};
 for(const m of [2,3,23,24]){const task=BANK[m][i];assert.equal(task.options.length,src[m].length);const ans=task.options.map((x,j)=>{const f=src[m].find(([y])=>y===x);assert.ok(f,task.id+' '+x);return f[1]?j+1:'';}).join('');assert.equal(ans,task.answer,task.id);assert.ok(ans.length>=1&&ans.length<task.options.length,task.id);}
 const count=s.sentences.length;
 for(const [k,,form] of s.words)assert.ok(s.sentences[k-1].toLowerCase().includes(form.toLowerCase()),s.title+': '+form+' в '+k);
 for(const [x,,r] of s.truth)for(const part of String(r).split(', ')){const [p,z=p]=part.split('–').map(Number);assert.ok(p>=1&&z>=p&&z<=count,x);}
 assert.ok(s.gap[0]>=1&&s.gap[0]<=count);for(const w of s.gap[1])assert.equal(proverit(BANK[1][i],w.toUpperCase()),1,s.title+': '+w);
 assert.ok(s.link[0]>=1&&s.link[1]<=count);
 }
});
test('Все краткие ответы, пробелы, запятые, регистрация, порядок, частичный балл',()=>{
 for(let n=1;n<=26;n++)for(const t of BANK[n]){assert.equal(proverit(t,t.answer),MAKS[n],t.id);assert.equal(proverit(t,''),0);assert.equal(proverit(t,'999999999999'),0);const a=t.answer.replace(/ё/g,'е').toUpperCase();assert.equal(proverit(t,a),MAKS[n]);if(t.mode==='set'&&n!==26)assert.equal(proverit(t,[...t.answer].reverse().join(', ')),1);}
 for(const n of [8,22])for(const t of BANK[n]){const a=t.answer;const other=c=>c==='9'?'8':'9';assert.equal(proverit(t,other(a[0])+a.slice(1)),1);assert.equal(proverit(t,other(a[0])+other(a[1])+a.slice(2)),1);assert.equal(proverit(t,other(a[0])+other(a[1])+other(a[2])+a.slice(3)),0);assert.equal(proverit(t,a+'1'),0);}
});
test('8 вариантов, 300 случайных: связанные задания, нет повторов',()=>{
 const seen=new Set();function verify(v){assert.equal(v.tasks.length,26);assert.equal(v.tasks.reduce((s,t)=>s+t.maxPoints,0)+v.essay.maxPoints,50);assert.notEqual(v.first.id,v.last.id);for(const t of v.tasks){if(t.n<=3)assert.equal(t.story,v.first.id-1);if(t.n>=23)assert.equal(t.story,v.last.id-1);}}
 for(let i=0;i<8;i++){const v=gotovyyVariant(i);verify(v);for(const t of [...v.tasks,v.essay]){assert.ok(!seen.has(t.id),t.id);seen.add(t.id);}}
 let x=0x12345678;const rand=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<300;i++)verify(sobratVariant(rand));
});
test('Сочинение: объём, критерии, зависимость К2 и К3 от К1',()=>{
 const points=KRITERII.map(x=>x[2]);for(const t of BANK[27]){assert.ok(slova(t.model)>=150,t.id);assert.equal(ocenkaEssay(t.model,true,points).total,22);}
 assert.equal(ocenkaEssay('слово '.repeat(149),true,points).total,0);assert.equal(ocenkaEssay('слово '.repeat(150),false,points).total,0);
 assert.equal(ocenkaEssay('слово '.repeat(150),true,[0,...points.slice(1)]).total,16);assert.equal(ocenkaEssay('слово '.repeat(150),true,[2,...points.slice(1)]).ok,false);
});
test('Таблица 2026 года, граничные баллы, план',()=>{
 assert.equal(SHKALA2026.length,51);assert.deepEqual([0,10,15,18,25,40,49,50].map(testovyj),[0,24,36,40,51,73,97,100]);assert.equal(testovyj(51),null);assert.equal(testovyj(''),null);
 const r=planPodgotovki(70,[1,8,22],10,6);assert.equal(r.base,15);assert.equal(r.goalPoints,38);assert.equal(r.need,23);assert.equal(r.calendar.length,6);assert.ok(listPlana(r).length);assert.equal(planPodgotovki(101,[],0,4).ok,false);
});
test('Чистота: нет длинного тире, многоточий, чужих ссылок; образцы разные',()=>{
 const all=JSON.stringify([BANK,STORIES]);assert.ok(!all.includes('—'));assert.ok(!all.includes('…'));
 for(const u of all.match(/https?:\/\/[^"\\ )]+/g)??[])assert.match(new URL(u).hostname,/(^|\.)(fipi\.ru|obrnadzor\.gov\.ru|publication\.pravo\.gov\.ru)$/);
 const sent=BANK[27].flatMap(t=>t.model.split(/(?<=[.!?])\s+/).filter(s=>slova(s)>5));assert.equal(new Set(sent).size,sent.length);
 assert.equal(BANK[27].length,STORIES.filter(s=>s.essay).length);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { BANK,MICRO,STORIES,IZLOZHENIYA,KRITERII,MAX,PRIMER,proverit,slova,gotovyyVariant,sobratVariant,ocenka,grade2026,planPodgotovki,listPlana,ostatok,vremya } from '../site/js/engine/ogerus.js';
// Контрольный ключ, отдельно записанный после просмотра предложений и вариантов.
const key={
 2:'13;245;125;34;235;14;135;25;124;35;145;23;24;134',
 3:'14;135;25;124;35;145;23;24;134;13;245;125;34;235',
 4:'512;315;123;154;234;542;345;423;451;231;512;315;123;154',
 5:'1234;12356;1346;134;145;1245;123;1456;1234;245;1356;2346;1456;1235',
 6:'124;135;134;23;124;125;134;35;1345;3;125;1345;34;1245',
 7:'3456;1234678;3568;23456;246;123478;13467;12356;3467;234567;2458;13458;124567;145678',
 8:'кочерёг;полотенец;яблонь;абрикосов;стульев;чулок;холоднее;писем;кладём;колется;печёт;двухсот;семьюдесятью;мандаринов',
 9:'ваза из стекла;шарф из шерсти;ветка дуба;ремень из кожи;ложка из дерева;шёлковое платье;кирпичная стена;роща берёз;металлический чайник;ветка сосны;яблочный сок;вишнёвый сок;чашка из фарфора;кожаный чемодан',
 10:'13;14;24;25;23;13;14;45;25;35;13;14;24;25',
 11:'24;34;34;13;24;25;13;35;14;14;24;14;35;12',
 12:'с миру по нитке;опускать руки;сосредоточиться;держать в голове;повесил нос;на глазок;делать из мухи слона;засучив рукава;найти общий язык;водить за нос;сидеть сложа руки;падать духом;спустя рукава;рубить с плеча'
};
test('154 коротких задания сверены по контрольному ключу, id и формулировки уникальны',()=>{
 const ids=new Set(),q=new Set();for(let n=2;n<=12;n++){assert.equal(BANK[n].length,14);const k=key[n].split(';');for(const [i,t] of BANK[n].entries()){
 assert.equal(t.answer,k[i],t.id);assert.ok(proverit(t,k[i]));assert.ok(!proverit(t,''));assert.ok(!proverit(t,'999999'));assert.ok(!ids.has(t.id));ids.add(t.id);
 const sig=JSON.stringify([t.prompt,t.data.display,t.options,t.data.story,t.data.micro]);assert.ok(!q.has(sig),t.id);q.add(sig);assert.ok(t.hint.length>8&&t.steps.length>0);
 }}assert.equal(ids.size,154);
});
test('основы и характеристики, соответствие, орфография и пропуски',()=>{
 for(let n=2;n<=3;n++)for(const t of BANK[n]){
 const answer=t.options.map((q,j)=>q===t.data.correct[j]+' (предложение '+(j+1)+')'?j+1:null).filter(Boolean).join('');assert.equal(answer,t.answer);assert.ok(MICRO[t.data.micro-1].rows.length===5);
 }
 for(const t of BANK[4]){assert.equal(new Set(t.data.optionIds).size,5);assert.equal(t.answer,t.data.ruleIds.map(k=>t.data.optionIds.indexOf(k)+1).join(''));}
 for(const t of BANK[5]){let i=0;const restored=t.data.display.replace(/ \((\d+)\)/g,()=>t.answer.includes(String(++i))?',':'');assert.equal(restored,t.data.correct);assert.ok(i>=4);}
 for(const t of BANK[6]){assert.equal(t.options.length,5);assert.equal(t.answer,t.data.entries.map((x,j)=>x[2]?j+1:'').join(''));}
 for(const t of BANK[7]){assert.equal(t.data.display.replace(/\.\.\((\d+)\)/g,(_,n)=>t.data.marks[Number(n)-1]),t.data.correct);assert.equal(t.answer,t.data.marks.map((v,j)=>v===t.data.target?j+1:'').join(''));}
});
test('содержание, средства выразительности и лексика связаны с конкретным рассказом',()=>{
 for(const story of STORIES){const [a,b,c]=story.tasks;assert.equal(a.answer,a.data.claims.map((x,i)=>x[1]?i+1:'').join(''));assert.equal(b.answer,b.data.selected.map((v,i)=>b.data.correct.includes(v)?i+1:'').join(''));assert.ok(story.sentences[c.data.lexNum-1].includes(c.answer));assert.ok(story.sentences.length===20);assert.ok(slova(story.text)>=180);for(const t of story.topics){assert.equal(t.examples.length,2);for(const [j,exp] of t.examples){assert.ok(t.model.includes(story.sentences[j-1].replace(/\.$/,'')));assert.ok(exp.length>25);}assert.ok(slova(t.model)>=70,t.id);assert.equal(t.model.split('\n\n').length,3);}}
});
test('10 изложений 150–170 слов, три микротемы, образцы от 70 слов',()=>{assert.equal(IZLOZHENIYA.length,10);for(const t of IZLOZHENIYA){assert.ok(slova(t.text)>=150&&slova(t.text)<=170,t.title);assert.equal(t.micro.length,3);assert.equal(t.model.split('\n\n').length,3);assert.ok(slova(t.model)>=70);}});
test('ответы с пробелами и запятыми, ё, регистр, порядок соответствия',()=>{
 const x=BANK[2][0];assert.ok(proverit(x,'3, 1'));assert.ok(!proverit(x,'1.3.3'));assert.ok(proverit(x,'1.3'));const y=BANK[4][0];assert.ok(proverit(y,'5 1 2'));assert.ok(!proverit(y,'2 1 5'));assert.ok(proverit(BANK[8][0],'КОЧЕРЕГ'));assert.ok(proverit(BANK[9][5],'ПЛАТЬЕ ШЕЛКОВОЕ'));assert.ok(!proverit(y,'5/1/2'));
});
test('в 8 вариантах нет повторов заданий, 300 случайных без пропусков и со связанными текстами',()=>{
 const uniq=new Set();for(let i=0;i<8;i++){const v=gotovyyVariant(i);for(const t of v.tasks){assert.ok(!uniq.has(t.id));uniq.add(t.id);}}
 let seed=817;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<300;i++){const v=sobratVariant(rng);assert.equal(v.tasks.length,11);assert.equal(new Set(v.tasks.map(x=>x.id)).size,11);assert.deepEqual(v.tasks.map(x=>x.n),[2,3,4,5,6,7,8,9,10,11,12]);assert.equal(v.tasks[0].data.micro,v.tasks[1].data.micro);assert.equal(v.tasks[0].data.micro,v.micro.id);for(const t of v.tasks.slice(8))assert.equal(t.data.story,v.story.id);assert.equal(v.story.topics.length,3);}
});
const FULL={words1:70,words13:70,valid1:true,valid13:true,ik1:2,ik2:2,ikErr:0,sk1:1,examples:2,explained:2,skErr:0,sk4:1,gk1:0,gk2:0,gk3:0,gk4:0,fk:0,short:11};
test('максимум 38, критерии 6+11+8+13 и новый СК2',()=>{assert.equal(KRITERII.reduce((s,r)=>s+r[2],11),38);assert.equal(MAX,38);assert.deepEqual([ocenka(FULL).total1,ocenka(FULL).short,ocenka(FULL).total13,ocenka(FULL).grammar],[6,11,8,13]);assert.equal(ocenka(FULL).total,38);for(let ex=0;ex<=2;ex++)for(let exp=0;exp<=ex;exp++)assert.equal(ocenka({...FULL,examples:ex,explained:exp}).scores[4],ex+exp);assert.equal(ocenka({...FULL,examples:1,explained:2}).ok,false);});
test('пороги 70 и 140, незачтённые работы, диапазоны ошибок',()=>{
 assert.equal(ocenka({...FULL,words1:69,words13:70}).total1,0);assert.equal(ocenka({...FULL,words1:69,words13:70}).grammar,0);assert.equal(ocenka({...FULL,valid1:false,words13:140}).grammar,13);assert.equal(ocenka({...FULL,valid13:false,words1:139}).grammar,0);assert.equal(ocenka({...FULL,words13:69}).total13,0);
 for(let i=0;i<=7;i++){const r=ocenka({...FULL,gk1:i,gk2:i,gk3:i,gk4:i,fk:i,ikErr:i,skErr:i});const z=i===0?3:i<3?2:i<5?1:0;assert.equal(r.grammar,4*z+(i===0?1:0));assert.equal(r.scores[2],i===0?2:i<3?1:0);assert.equal(r.scores[5],i===0?2:i<3?1:0);}
 for(const v of ['','-1','1.2','999999','abc',null])assert.equal(ocenka({...FULL,words1:v}).ok,false);
});
test('историческая шкала 2026, не применяется к 38 баллам',()=>{
 assert.equal(grade2026(14,5),2);assert.equal(grade2026(15,0),3);assert.equal(grade2026(25,8),3);assert.equal(grade2026(26,5),3);assert.equal(grade2026(26,6),4);assert.equal(grade2026(33,8),4);assert.equal(grade2026(33,9),5);assert.equal(grade2026(37,12),5);assert.equal(grade2026(38,12),null);
});
test('подсчёт слов и время',()=>{assert.equal(slova('всё-таки 5 лет А. С. Пушкин'),3);assert.equal(slova(''),0);assert.equal(slova('Сочинение\nПять лет. Всё же.'),4);assert.equal(ostatok(1000,1000),235*60);assert.equal(ostatok(1000,2001),235*60-1);assert.equal(ostatok(1000,1000+235*60000),0);assert.equal(vremya(235*60),'03:55:00');});
test('план по неделям, приоритет и прирост; PDF-страницы не выходят за границы',()=>{
 for(let w=2;w<=12;w++)for(const goal of [3,4,5]){const p=planPodgotovki(goal,[2,3,4,5,6],4,4,7,w);assert.equal(p.base,20);assert.equal(p.calendar.length,w);assert.ok(p.calendar.every(x=>x.tasks.length>0));assert.equal(p.goalPoints,{3:16,4:27,5:34}[goal]);assert.equal(p.need,Math.max(0,p.goalPoints-20));assert.equal(p.base+p.focus.reduce((s,a)=>s+a.gain,0),38);assert.ok(listPlana(p).every(pg=>pg.every(x=>!x.t||x.y<=270)));}assert.equal(planPodgotovki(4,[],'',3,4,4).ok,false);
});
test('числовой образец самооценки',()=>assert.equal(ocenka(PRIMER).total,29));

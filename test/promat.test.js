import test from 'node:test';
import assert from 'node:assert/strict';
import {TASKS,task,form,whole,MEASURES,convert,roman,yearInfo,readProject,report,questions,projectPages,FOLK,TOPICS,MODES,blankPattern,paint,normalizedPattern,patternParts,samplePattern,story,SIZES,wrap} from '../site/js/engine/promat.js';
import {umn,delit,tochno} from '../site/js/engine/schet.js';
import {shirina} from '../site/js/engine/shirina.js';
test('500 наборов: проверка отдельными подсчётами, все 12 сюжетов',()=>{
 let seed=177;const rand=(a,b)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+seed%(b-a+1);};
 const sum=(a,b)=>Array.from({length:a},()=>b).reduce((x,y)=>x+y,0);
 for(let i=0;i<500;i++){const t=TASKS[i%12],v=t.fields.map(f=>rand(f.min,Math.min(f.max,f.min+50)));let [a,b,c,d]=v,expected;
 switch(t.id){
 case 'purchase':expected=sum(a,b);break;
 case 'change':a=b*c+rand(0,500);v[0]=a;expected=a-sum(c,b);break;
 case 'two':expected=sum(a,b)+sum(c,d);break;
 case 'walk':expected=a+a;break;
 case 'speed':expected=sum(b,a);break;
 case 'area':expected=sum(a,b);break;
 case 'border':c=1;v[2]=c;expected=a+b+a+b-c;break;
 case 'tiles':expected=sum(b,a);break;
 case 'share':{let counts=Array(a).fill(0),total=sum(b,a);for(let j=0;j<total;j++)counts[j%a]++;assert(counts.every(x=>x===counts[0]));expected=counts[0];break;}
 case 'seats':c=Math.min(c,a*b);v[2]=c;expected=Array(sum(a,b)-c).fill(1).length;break;
 case 'save':expected=c+sum(b,a);break;
 case 'time':expected=a+b+c;break;
 }
 const r=task(t.id,v);assert.equal(r.value,expected,t.id+' '+v);assert(Number.isInteger(r.value)&&r.value>=0);assert(r.answer&&!r.answer.includes('NaN')); }
});
test('Слова с числительными, в том числе 11–14 и дробные значения',()=>{assert.deepEqual([1,2,5,11,12,14,21,22,25,101,111,1.5].map(n=>form(n,'ruble')),['рубль','рубля','рублей','рублей','рублей','рублей','рубль','рубля','рублей','рубль','рублей','рубля']);assert.equal(form(5,'person'),'человек');assert.equal(form(22,'person'),'человека');assert.equal(form(1,'notebook'),'тетрадь');assert.equal(form(11,'notebook'),'тетрадей');});
test('Старинные меры: фиксированная связь с сантиметром и обратный пересчёт',()=>{
 const expected={vershok:4.445,pyad:17.78,arshin:71.12,sazhen:213.36,versta:106680,duym:2.54,fut:30.48,lokot:30};
 for(const u of MEASURES)for(const n of ['1','2','7,5','3/4','21']){const a=convert(u.id,n,'to','30');const num=Number(a.exact[0])/Number(a.exact[1]);const k=n.includes('/')?3/4:Number(n.replace(',','.'));assert(Math.abs(num-k*expected[u.id])<1e-7);const back=delit(a.exact,a.ratio);assert.equal(Number(back[0])/Number(back[1]),k);}
 assert.equal(convert('arshin','2').display,'= 142,24 см');assert.equal(convert('pyad','600','from').display,'≈ 33,7458 пяди');assert.equal(convert('lokot','60','from','30').display,'= 2 локтя');assert.equal(convert('arshin','142,24','from').display,'= 2 аршина');
 assert.equal(convert('sazhen','600','from').detail,'600 : 213,36 ≈ 2,8121 сажени');assert.equal(convert('versta','0,000001','from').display,'меньше 0,0001 версты');
});
test('Падежи в задачах и рассказе',()=>{assert.match(task('purchase',[4,21]).prompt,/по 21 рублю/);assert.match(task('change',[500,101,1]).prompt,/1 книгу по 101 рублю/);assert.match(task('save',[1,21,0]).prompt,/21 дня откладывают по 1 рублю/);const t=report(readProject('giant'),12).map(x=>x.text).join(' ');assert.match(t,/6 нулей/);assert(!/не число|NaN/.test(t));assert.match(report(readProject('giant',{n:'1000'}),12).map(x=>x.text).join(' '),/3 нуля.*= 1.000 с/);});
test('Границы и ошибки ввода',()=>{for(const n of ['','-1','1,2','1/2','99999999999','1e3'])assert.throws(()=>whole(n,1,100));for(const n of ['','-1','0','1/0','99999999999999999'])assert.throws(()=>convert('arshin',n));assert.throws(()=>convert('lokot','2','to','0'));assert.throws(()=>task('change',[20,15,2]));assert.throws(()=>task('seats',[2,2,5]));assert.throws(()=>task('border',[2,2,3]));assert.throws(()=>readProject('folk',{p1:'1',p2:'1'}));assert.throws(()=>story('two','two','berries'));});
test('Римские числа и високосные годы, включая границы веков',()=>{for(const n of [1,4,9,24,49,94,400,944,1987,2027,3999]){const s=roman(n);const v={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};let total=0;for(let i=0;i<s.length;i++)total+=(v[s[i]]<(v[s[i+1]]||0)?-1:1)*v[s[i]];assert.equal(total,n);}assert.equal(roman(24),'XXIV');assert.equal(yearInfo(1900).days,365);assert.equal(yearInfo(2000).days,366);assert.equal(yearInfo(2027).feb,28);assert.equal(yearInfo(2028).feb,29);assert.equal(yearInfo(2100).days,365);});
test('Узор: клетки совпадают при повторе, отражениях и на печати',()=>{
 for(const [mode] of MODES){let q=blankPattern();for(let r=0;r<8;r++)for(let c=0;c<8;c++)q=paint(q,mode,r,c,(r+c)%4);
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){const v=q[r*8+c];if(mode==='mirrorX'||mode==='both')assert.equal(v,q[r*8+7-c]);if(mode==='mirrorY'||mode==='both')assert.equal(v,q[(7-r)*8+c]);if(mode==='repeat2')assert.equal(v,q[r*8+c%2]);if(mode==='repeat4')assert.equal(v,q[r*8+c%4]);}
 assert.deepEqual(q,normalizedPattern(q,mode));const p=patternParts(q,25,70,20);
 const fills=p.filter(x=>x.fill);assert.equal(fills.length,q.filter(Boolean).length);let i=0;for(const [j,v] of q.entries())if(v){assert(fills[i++].d.startsWith('M'+(25+j%8*20)+' '+(70+Math.floor(j/8)*20)+'h20v20'));}}
});
test('60 разных народных текстов, 45 пословиц и 15 загадок',()=>{assert.equal(FOLK.length,60);assert.equal(new Set(FOLK.map(x=>x.text)).size,60);assert.equal(FOLK.filter(x=>x.kind==='загадка').length,15);for(const q of FOLK)assert(q.text&&q.numbers&&q.meaning&&q.source);});
test('Все 10 проектов, 5/8/12 строк, две версии, 12 вопросов и PDF-части',()=>{for(const t of TOPICS){const m=readProject(t.id);for(const size of [5,8,12]){const r=report(m,size);assert.equal(r.length,size);assert.equal(new Set(r.map(x=>x.index)).size,size);for(const x of r){assert(x.text);assert.notEqual(x.choices[0],x.choices[1]);}const change=report(m,size,{0:'Мой собственный текст.'},{3:1});assert.equal(change[0].text,'Мой собственный текст.');const plan=projectPages(m,r);assert(plan.pages.length>=4);assert.equal(Object.keys(plan.frames).length,2);for(const parts of plan.pages)for(const q of parts)if(q.t){const width=shirina(q.t,q.size,q.zhirno||!q.sleva)*1.08;assert(q.x-(q.sleva?0:width/2)>=12);assert(q.x+(q.sleva?width:width/2)<=198);assert(q.y+q.size*.2<=282);assert(q.size>=4.4);}}assert.equal(questions(m).length,12);for(const [q,a] of questions(m)){assert(q&&a&&a!=='undefined');}}});
test('Выбор полей изменяет рассказ и ответы, длинные строки не обрезаются',()=>{
 const a=readProject('folk'),b=readProject('folk',{p1:'3',p2:'2',p3:'48'});assert.notEqual(report(a,5).map(x=>x.text).join(),report(b,5).map(x=>x.text).join());assert.notEqual(questions(a)[3][1],questions(b)[3][1]);
 const s=readProject('story',{a:'two',b:'nine',event:'books'});assert.equal(s.f.story.sum,11);assert.match(report(s,5).map(x=>x.text).join(' '),/11 книг/);
 const w='а'.repeat(500);const lines=wrap(w);assert.equal(lines.join(''),w);
 const full=readProject('giant');const edits=Object.fromEntries(Array.from({length:12},(_,i)=>[i,'Слово '.repeat(70)+'конец.']));const rows=report(full,12,edits);assert(projectPages(full,rows).pages.length>4);});

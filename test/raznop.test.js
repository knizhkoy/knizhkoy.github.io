import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONY,region,normalize,obrazec,project,speech,questions,parts,zagotovki,textProject,GRUPPY } from '../site/js/engine/raznop.js';
import { shirina } from '../site/js/engine/shirina.js';
const sizes={voda:3,derevya:4,travy:4,griby:3,zveri:5,pticy:5,ryby:3,nasekomye:3,iskopaemye:2,redkie:2,oopt:1};
test('89 регионов, отдельные названия, полный набор полей',()=>{
 assert.equal(REGIONY.length,89); assert.equal(new Set(REGIONY.map(r=>r.nazv)).size,89);
 REGIONY.forEach((r,i)=>{assert.equal(r.id,i+1);assert.ok(r.zona&&r.relief&&r.nazv);for(const [k,n] of Object.entries(sizes)){assert.equal(r[k].length,n,r.nazv+' '+k);assert.equal(new Set(r[k]).size,n);assert.ok(r[k].every(x=>typeof x==='string'&&x.trim().length));}for(const x of [...r.voda,...r.oopt])assert.match(x,/^[А-ЯЁ]/);assert.equal(new Set(Object.keys(sizes).flatMap(k=>r[k])).size,Object.values(sizes).reduce((a,b)=>a+b,0));});
});
test('37 ограничений ареалов и климатических сочетаний',()=>{
 const names=REGIONY.map(r=>r.nazv), byProfile=p=>REGIONY.filter(r=>p.includes(r.profil)).map(r=>r.nazv);
 const north=byProfile(['tundraWest','tundraSib','tundraEast','north','northEast']), east=byProfile(['farEast','kamchatka']), mountains=byProfile(['caucasus','eastCaucasus','ural','mountSib','eastSib','northEast']), south=byProfile(['dry','steppeWest','crimea','foreststep','caucasus','eastCaucasus']), forest=names.filter(n=>!byProfile(['dry','tundraWest','tundraEast']).includes(n));
 const rules={
 'амурский тигр':['Приморский край','Хабаровский край','Еврейская автономная область','Амурская область'],
 'дальневосточный леопард':['Приморский край'], 'сайгак':['Республика Калмыкия','Астраханская область'],
 'белый медведь':['Чукотский АО','Архангельская область','Ненецкий АО','Красноярский край','Ямало-Ненецкий АО','Республика Саха (Якутия)'],
 'снежный барс':['Республика Алтай','Республика Тыва','Красноярский край','Республика Бурятия','Республика Хакасия'],
 'аргали':['Республика Алтай','Республика Тыва','Республика Бурятия'],
 'дзерен':['Забайкальский край','Республика Бурятия'], 'стерх':['Республика Саха (Якутия)','Ямало-Ненецкий АО'],
 'дальневосточный аист':byProfile(['farEast']), 'амурская щука':byProfile(['farEast']), 'амурский сом':byProfile(['farEast']),
 'восточная синица':byProfile(['farEast']), 'белоплечий орлан':east.concat('Магаданская область'),
 'калaн':['Камчатский край','Сахалинская область'], 'калан':['Камчатский край','Сахалинская область'],
 'берёза каменная':east.concat('Магаданская область'), 'кедровый стланик':east.concat(north,'Республика Бурятия','Забайкальский край'),
 'песец':north,'лемминг':north,'белая сова':north,'малый лебедь':north,'карликовая берёза':north,'полярная ива':north,
 'гуменник':north,'морошка':north,'пушица':north,'кудрявый пеликан':south,'тамариск':south,'корсак':byProfile(['dry','steppeSib']),
 'бук восточный':byProfile(['caucasus']),'дуб пушистый':byProfile(['crimea']), 'бородач':byProfile(['caucasus','eastCaucasus']),
 'ель аянская':byProfile(['farEast']), 'горбуша':east,'мальма':east,'сосна обыкновенная':forest,'ковыль':byProfile(['foreststep','steppeWest','steppeSib','dry','mountSib','eastSib','crimea']),
 };
 assert.ok(Object.keys(rules).length>=30);
 for(const r of REGIONY){const all=Object.keys(sizes).flatMap(k=>r[k]);for(const [s,allowed] of Object.entries(rules))if(all.includes(s))assert.ok(allowed.includes(r.nazv),r.nazv+' '+s);}
});
test('89 разных проектов, полные тексты и варианты',()=>{
 const seen=new Set();for(const r of REGIONY){const state={...obrazec,region:r.id,videl:[]};const p=project(state);assert.equal(p.length,10);assert.ok(p.every(x=>x.title&&x.text));assert.ok(p[1].text.includes(r.nazv));assert.ok(p[3].text.includes(r.voda[0]));assert.ok(p[7].text.includes(r.oopt[0]));assert.ok(!p[8].text.includes('Мне удалось увидеть'));seen.add(textProject(state));assert.ok(zagotovki(state).every(a=>a.length===2&&a[0]!==a[1]));}assert.equal(seen.size,89);
});
test('выбор наблюдений не переносится из одного края в другой',()=>{const a=normalize({...obrazec,region:89,videl:['дуб черешчатый','песец','песец','<script>']});assert.deepEqual(a.videl,['песец']);assert.match(project(a)[8].text,/песец/);});
test('любой текст можно изменить и ограничить по объёму',()=>{let a=normalize({...obrazec,teksty:{2:'Мой вывод',3:'я'.repeat(900),12:'нет'}});assert.equal(project(a)[2].text,'Мой вывод');assert.equal(a.teksty[3].length,460);assert.equal(a.teksty[12],undefined);});
test('рассказ на 5, 8 и 12 предложений',()=>{for(const r of REGIONY){for(const k of [5,8,12]){let a=speech({...obrazec,region:r.id},k);assert.equal(a.length,k);assert.ok(a.every(x=>x.length===2&&x[0]!==x[1]));assert.match(a[0][0],new RegExp(r.nazv.split(' ')[0]));}}});
test('12 вопросов связаны с регионом и наблюдениями',()=>{for(const r of REGIONY){let q=questions({region:r.id,videl:[r.zveri[0]]});assert.equal(q.length,12);assert.ok(q[0][1].includes(r.nazv));assert.ok(q[10][1].includes(r.zveri[0]));}});
test('проектные листы не выходят за границы, запас ширины 8 процентов',()=>{let count=0;for(const r of REGIONY){for(const p of parts({region:r.id,imya:'Коля',klass:'3'})){for(const t of p.filter(x=>x.t)){const w=shirina(t.t,t.size,!t.sleva||t.zhirno)*1.08;assert.ok(t.size>=4.2&&t.y<=283);assert.ok(t.sleva?t.x+w<=198:t.x-w/2>=12&&t.x+w/2<=198,t.t);count++;}}}assert.ok(count>5000);});
test('фото заменяет подсказку, а край остаётся',()=>{let p=parts(obrazec,{2:{jpg:new Uint8Array([1])}});assert.ok(p[1].some(x=>x.t==='Наклей фото или нарисуй'));assert.ok(!p[2].some(x=>x.t==='Наклей фото или нарисуй'));assert.ok(p[2].some(x=>x.d?.startsWith('M20 158')));});
test('ошибочный ввод не порождает NaN или undefined',()=>{for(const v of [null,{},-1,'1/2','2,5','',1e80]){const n=normalize({region:v,klass:v,imya:v});assert.ok(region(n.region));assert.ok(!JSON.stringify(project(n)).match(/undefined|NaN/));}});

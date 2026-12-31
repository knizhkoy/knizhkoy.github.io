import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,statSync,readFileSync} from 'node:fs';
import {SKAZKI,LISTY,skazka,kart,proverit,voice,bukva} from '../site/js/engine/skazki.js';
import {listySkazki,svgSkazki,positions,wrap} from '../site/js/engine/skazki-list.js';
import {shirina} from '../site/js/engine/shirina.js';
import {init} from '../site/js/skazki-stranica.js';
import {nabor} from '../scripts/lib/skazki-listy.mjs';
const expected={
  "skalochka": [ "Скалочку", "Под лавочку", "Сожгла в печке", "Индюшечку", "Девочку", "Плач в мешке", "Спеть песенку", "Собака" ],
  "petushok": [ "Бобовым зёрнышком", "Хозяйка", "Сена", "Косцам", "Топить печь", "Угли", "Маслице", "По зёрнышку" ],
  "morozko": [ "Две", "Под сосной", "Ласково", "Шубу и короб", "Собачка", "За подарками", "Горсть снега", "Обогрела их" ],
  "carevna-lyagushka": [ "В болото", "Испечь хлеб", "Утро вечера мудренее", "Озеро", "Белой лебедью", "Клубочек", "Медведь", "Щука" ],
  "po-shchuchemu": [ "На печи", "Щуку", "Вёдра", "В лес", "На печке", "В бочку", "Дворец", "Царь помирился с ними" ],
  "kasha-iz-topora": [ "Из похода", "«Повесь на гвоздик»", "Топор", "Крупы", "В ней крупа и масло", "Хлеб и соль", "Он не уварился", "Скупой" ],
  "lisa-i-volk": [ "Рыбу", "Воротником на шубу", "На реку", "Хвостом", "«Мёрзни, волчий хвост!»", "Женщины", "В тесте", "Волк лису" ],
  "kot-i-lisa": [ "На чердаке избушки", "Бурмистром", "Рыбу", "Зайца", "Под листьями", "«Мало, мало!»", "За мышь", "Испугался кота" ],
  "vershki": [ "Репу", "Ботву", "Сладкой", "Корешки", "Пшеницу", "В колосьях", "Пироги", "В лес" ],
  "u-straha": [ "С напёрсток", "По воду", "Заяц", "Яблоко", "Медведя", "За печку", "Котом", "Охотников" ],
  "kolobok": [
    "Из муки и сметаны",
    "С окна",
    "Волка",
    "Медведя",
    "Пел песенку",
    "Притворилась, что плохо слышит",
    "Лиса съела колобка",
    "Нужно замечать опасность и не верить лести"
  ],
  "repka": [
    "На огороде",
    "Дед",
    "Внучка",
    "Кошку",
    "Мышка",
    "Пять",
    "Её вытащили",
    "Они объединили усилия"
  ],
  "teremok": [
    "Мышка",
    "Лягушка",
    "Заяц",
    "Волк",
    "Кто в тереме живёт?",
    "Медведь",
    "Медведь сел на крышу",
    "Звери построили новый теремок"
  ],
  "kurochka-ryaba": [
    "Курочка",
    "Золотым",
    "Пробовал разбить",
    "Нет",
    "Мышка",
    "Заплакали",
    "Простое яйцо",
    "Утешила их"
  ],
  "zayushkina-izbushka": [
    "Ледяной",
    "Весной",
    "Выгнала хозяина",
    "Собаки",
    "Бык",
    "Косу",
    "Три",
    "Заяц вернул свой дом"
  ],
  "volk-i-semero-kozlyat": [
    "Семь",
    "Искать корм",
    "Грубым голосом и неверными словами",
    "Подделал голос и песню",
    "В печку",
    "Спасшийся козлёнок",
    "В яме",
    "Не открывать, связаться с доверенным взрослым"
  ],
  "lisa-i-zhuravl": [
    "Лиса",
    "Манную кашу",
    "На плоском блюде",
    "Окрошку",
    "Морда не влезла в кувшин",
    "Сам журавль",
    "Герои перестали дружить",
    "Подобрать удобную каждому посуду"
  ],
  "zimovye-zverey": [
    "Барана",
    "Пять",
    "Бык",
    "Надеялся на густую шерсть",
    "Петуха",
    "Волка и медведя",
    "Бык и баран",
    "Вместе построить дом заранее"
  ],
  "gusi-lebedi": [
    "За братцем",
    "Гуси-лебеди",
    "Ржаной",
    "Ёжик",
    "У Бабы-яги",
    "Речка",
    "Приняла его",
    "Перед возвращением родителей"
  ],
  "tri-medvedya": [
    "В лесу",
    "Три",
    "Настасья Петровна",
    "Мишутки",
    "Он сломался",
    "В маленькой",
    "Мишутка",
    "Через открытое окно"
  ]
};
test('20 сказок, полные тексты, 8 страниц, уникальные абзацы',()=>{
 assert.equal(SKAZKI.length,20);assert.equal(new Set(SKAZKI.map(d=>d.folder)).size,20);
 const paragraphs=SKAZKI.flatMap(d=>d.text);
 assert.equal(new Set(paragraphs).size,paragraphs.length);
 for(const d of SKAZKI){assert.equal(skazka(d.folder),d);assert.equal(d.book.length,8);assert.equal(d.pageImages.length,8);assert.equal(d.sceneLabels.length,9);assert.equal(d.theatre.length,6);assert.equal(d.questions.length,6);assert(d.words.length>=5);assert(d.faq.length>=6&&d.faq.length<=8);assert(d.plan.length>=5);assert(d.source.length>20);assert(d.title.length+10<=65);assert(d.description.length>=140&&d.description.length<=175);for(const row of [...d.questions,...d.words,...d.faq])assert(row.length===2&&row.every(Boolean),d.id+JSON.stringify(row));}
});
test('160 заданий, ключ по исходному тексту, три различающихся варианта',()=>{
 for(const d of SKAZKI){assert.equal(d.quiz.length,8);const count=[0,0,0];for(const [i,q] of d.quiz.entries()){
  assert(q.q.length<=110&&q.why);assert.equal(q.options.length,3);assert.equal(new Set(q.options).size,3);assert.equal(q.options[q.answer],expected[d.id][i]);assert.equal(q.options.filter((_,j)=>proverit(q,j)).length,1);assert(!proverit(q,-1));count[q.answer]++;
 }assert(count.every(n=>n>=2&&n<=3),d.id+': '+count);}
});
test('девять сцен и 540 файлов рисунков, каждый меньше 300 КБ',()=>{
 for(const d of SKAZKI){assert.deepEqual(d.order.slice().sort((a,b)=>a-b),[1,2,3,4,5,6,7,8,9]);for(let i=1;i<=9;i++)for(const f of [kart(d,i),kart(d,i,false,true),kart(d,i,true,true)]){
  const file=new URL((f.endsWith('.jpg')?'../scripts/skazki-kart/':'../site/shablony/'+d.folder+'/kart/')+f,import.meta.url);
  assert(statSync(file).size<300000,file.pathname);
 }for(const i of d.pageImages)assert(i>=1&&i<=9);}
});
test('порядок книжки: верхний ряд вверх ногами, разрез только в средней части',()=>{
 assert.deepEqual(positions.map(c=>c.page),[5,4,3,2,6,7,8,1]);assert.deepEqual(positions.map(c=>c.rotate),[180,180,180,180,0,0,0,0]);
 for(const d of SKAZKI){
  const s=listySkazki(d,'knizhka')[0];assert.equal(s.w,297);assert.equal(s.h,210);
  assert.equal(s.parts.filter(p=>p.type==='group').length,8);
  assert(s.parts.some(p=>p.type==='line'&&!p.dash&&p.x1===74.25&&p.x2===222.75&&p.y1===105&&p.y2===105));
 }
});
function bounds(p){
 if(p.type==='text'){const w=shirina(p.s,p.size,p.bold)*1.02, x=p.align==='middle'?p.x-w/2:p.x;return [x,p.y-p.size*.86,x+w,p.y+p.size*.23];}
 if(p.type==='img'||p.type==='rect')return [p.x,p.y,p.x+p.w,p.y+p.h];
 if(p.type==='line')return [Math.min(p.x1,p.x2),Math.min(p.y1,p.y2),Math.max(p.x1,p.x2),Math.max(p.y1,p.y2)];
 if(p.type==='circle')return [p.x-p.r,p.y-p.r,p.x+p.r,p.y+p.r];
 if(p.type==='poly')return [Math.min(...p.points.map(q=>q[0])),Math.min(...p.points.map(q=>q[1])),Math.max(...p.points.map(q=>q[0])),Math.max(...p.points.map(q=>q[1]))];
 throw Error(p.type);
}
const intersects=(a,b)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>.12&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>.12;
function check(parts,w,h,label,book=false){
 for(const p of parts){
  if(p.type==='group'){assert(p.x>=0&&p.y>=0&&p.x+p.w<=w+.01&&p.y+p.h<=h+.01);check(p.parts,p.w,p.h,label+' page',true);continue;}
  const b=bounds(p);assert(b[0]>=-.01&&b[1]>=-.01&&b[2]<=w+.01&&b[3]<=h+.01,label+' выход '+JSON.stringify(p)+' '+b);
  if(p.type==='text'||p.type==='img'){
   assert(b[0]>=9.5&&b[2]<=w-9.5,label+' поля '+JSON.stringify(p)+' '+b);
   if(p.type==='text')assert(p.size>=4.4||book&&p.size===3.4,label+' шрифт');
  }
 }
 const relevant=parts.filter(p=>['text','img'].includes(p.type));
 for(let i=0;i<relevant.length;i++)for(let j=i+1;j<relevant.length;j++)assert(!intersects(bounds(relevant[i]),bounds(relevant[j])),label+' пересечение '+JSON.stringify([relevant[i],relevant[j]]));
}
test('181 лист: расчёт границ и отсутствие наложений текста и рисунков',()=>{
 let n=0;const seen=new Set();
 for(const d of [null,...SKAZKI])for(const [t] of d?LISTY:[LISTY[2]])for(const s of listySkazki(d,t)){
  n++;check(s.parts,s.w,s.h,(d?.id||'skazki')+' '+t);
  const v=svgSkazki(s,f=>f);assert(v.startsWith('<svg'));assert(!v.includes('NaN'));assert(!seen.has(v));seen.add(v);
 }
 assert.equal(n,181);
});
test('лист ответов совпадает по условиям и выделяет ровно верные ответы',()=>{
 for(const d of SKAZKI){const [a,b]=listySkazki(d,'test');assert.equal(a.parts.length,b.parts.length);
  for(let i=0;i<a.parts.length;i++){const x=a.parts[i],y=b.parts[i];if(x.type==='text'&&i>=2){assert.equal(x.s,y.s);assert.equal(x.x,y.x);assert.equal(x.y,y.y);}}
  const marked=b.parts.filter(p=>p.type==='text'&&p.color==='#c2185b');
  for(const q of d.quiz)assert(marked.some(p=>p.s.startsWith(bukva(q.answer)+') ')));
  assert(a.parts.every(p=>p.color!=='#c2185b'));
  assert(marked.length>=8);
 }
});
test('печать: имена листов, JPEG встроены, общий набор',async()=>{
 for(const d of [null,...SKAZKI]){
  const n=await nabor(d?.folder||'skazki');assert(n);assert.equal(n.LISTY.length,d?8:1);
  for(const s of n.LISTY){const a=s.listy();assert(a.every(v=>v.includes('viewBox=')));assert(a.every(v=>!v.includes('.webp')&&!v.includes('.png')));if(d&&['knizhka','raskraska','pereskaz','poryadok'].some(t=>s.id.endsWith('-'+t)))assert(a.every(v=>v.includes('data:image/jpeg;base64,')));}
 }
});
test('выбор русского голоса: только ru, не сетевой',()=>{
 const en={lang:'en-US',localService:true}, remote={lang:'ru-RU',localService:false},ru={lang:'ru-RU',localService:true};
 assert.equal(voice([en,remote,ru]),ru);assert.equal(voice([en,remote]),undefined);
});
test('страницы собраны, все картинки и якоря доступны, 3–4 сцены',()=>{
 for(const d of [null,...SKAZKI]){
  const dir=new URL('../site/shablony/'+(d?.folder||'skazki')+'/',import.meta.url);
  const html=readFileSync(new URL('index.html',dir),'utf8');
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
  assert(ids.includes('skazki'));assert(ids.includes('listy'));assert(html.includes('<!-- kletki:listy -->'));
  if(d){for(const t of LISTY)assert(ids.includes(d.folder+'-'+t[0]));const scenes=[...html.matchAll(/<img src="kart\/([^"]+)"/g)];assert(scenes.length>=3&&scenes.length<=5,d.id+' '+scenes.length);assert(scenes.every(m=>existsSync(new URL('kart/'+m[1],dir))));}
 }
});
class El {
 constructor(dataset={}){this.dataset=dataset;this.listeners={};this.firstChild={focus(){}};this.hidden=false;this.textContent='';this.innerHTML='';this.value='0';}
 addEventListener(k,fn){this.listeners[k]=fn;}
 click(key,value){this.listeners.click({target:{closest:()=>({dataset:{[key]:value}})}});}
}
test('действия посетителя: возраст и полный тест по первой сказке',async()=>{
 const prev={document:globalThis.document,window:globalThis.window,localStorage:globalThis.localStorage};
 const nodes=Object.fromEntries(['sk-age','skazki-count','sk-read','sk-voice-status','tr-schet','tr-pole','tr-vopros','tr-varianty','tr-otvet','tr-itog','tr-knopki'].map(k=>[k,new El()]));
 Object.defineProperty(globalThis,'localStorage',{configurable:true,writable:true,value:{getItem:()=> 'no'}});
 globalThis.document={getElementById:k=>nodes[k],body:{},querySelectorAll:()=>[],addEventListener(){}};
 globalThis.window={addEventListener(){}};
 try{
  const cards=SKAZKI.map(d=>new El({skCard:d.id,ot:d.age.match(/^\d+/)[0],do:d.age.match(/^\d+[–-](\d+)/)[1]}));const root=new El();root.querySelector=s=>nodes[s.slice(1)];root.querySelectorAll=()=>cards;init(root);
  assert.equal(nodes['skazki-count'].textContent,'20 сказок');nodes['sk-age'].value='2';nodes['sk-age'].listeners.change();assert.equal(nodes['skazki-count'].textContent,'2 сказки');assert.equal(cards.filter(c=>!c.hidden).length,2);
  const r=new El({skazka:'kolobok'});r.querySelector=s=>nodes[s.slice(1)];init(r,SKAZKI[0]);assert.equal(r.dataset.gotovo,'1');
  assert.equal(nodes['tr-schet'].textContent,'Задание 1 из 8');assert(nodes['sk-read'].disabled);const d=SKAZKI[0];
  for(let i=0;i<8;i++){nodes['tr-varianty'].click('v',String(d.quiz[i].answer));assert(nodes['tr-otvet'].textContent.includes('Верно'));nodes['tr-knopki'].click('k','dalshe');}
  assert.equal(nodes['tr-schet'].textContent,'Готово: без ошибок 8 из 8');
  await new Promise(r=>setTimeout(r,10));
 }finally{for(const k of Object.keys(prev))if(prev[k]===undefined)delete globalThis[k];else globalThis[k]=prev[k];}
});

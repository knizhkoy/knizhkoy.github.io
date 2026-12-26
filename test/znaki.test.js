import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync,readFileSync} from 'node:fs';
import {SIGNS,GROUPS,znakSvg,filterSigns,questions,getSign} from '../site/js/engine/znaki.js';
import {SETS,groupSheet,game,ageSheet,compare} from '../site/js/engine/znaki-list.js';
import {shirina} from '../site/js/engine/shirina.js';

const site=path=>new URL('../site/'+path,import.meta.url);
const sheets=Object.fromEntries(SETS.map(([id,,make])=>[id,make()]));
const texts=svg=>[...svg.matchAll(/<text [^>]+>([^<]+)<\/text>/g)].map(m=>m[1]).join(' ');

test('69 уникальных номеров, восемь групп, у каждого есть рисунок',()=>{
  assert.equal(SIGNS.length,69);
  assert.equal(new Set(SIGNS.map(s=>s.id)).size,69);
  assert.equal(GROUPS.length,8);
  for(let i=1;i<=8;i++) assert(SIGNS.some(s=>s.group===i));
  for(const s of SIGNS) assert.match(znakSvg(s.id),/viewBox="0 0 100 100"/);
});

test('поиск по номеру и названию, фильтр по возрасту',()=>{
  assert.equal(filterSigns('', '0', '0').length,69);
  assert(filterSigns('переход').some(s=>s.id==='5.19.1'));
  assert.equal(filterSigns('4.5.6')[0].id,'4.5.6');
  assert.deepEqual(filterSigns('',3,1).map(s=>s.id),['3.10']);
});

test('ключи и пояснения к каждому знаку во всех трёх режимах',()=>{
  for(const mode of ['name','picture','group']){
    const qs=questions(mode);
    assert.equal(qs.length,69);
    qs.forEach((q,i)=>{
      const s=SIGNS[i];
      assert.equal(q.answers[q.correct],{name:s.name,picture:s.id,group:GROUPS[s.group-1]}[mode]);
      assert.equal(q.explain,s.meaning);
      assert.equal(q.answers.length,new Set(q.answers).size);
      if(q.icons) assert.equal(q.answers.filter(id=>getSign(id).name===s.name).length,1);
      else assert.equal(q.image,s.id);
    });
  }
});

test('21 ситуация с ключами, в том числе 9 местных иллюстраций',()=>{
  const qs=questions('situation');
  const keys=['Подождать','Не выбегать','Дождаться','Слезть','Нет','Нельзя перевозить пассажира',
    'Нет','Световозвращатели','Подходящая','Нет','Убрать','Да, всегда','Остановиться','Подождать',
    'На велосипедной','Дождаться','Остановиться','Не заходить','Водитель','Воспользоваться','На дороге могут'];
  assert.equal(qs.length,keys.length);
  assert.match(qs[5].prompt,/относится к СИМ.*1 марта 2027/);
  qs.forEach((q,i)=>{
    assert(q.answers[q.correct].startsWith(keys[i]),q.prompt);
    assert.equal(new Set(q.answers).size,3);
    if(q.photo) assert(q.alt && statSync(site('shablony/dorozhnye-znaki/kart/doroga-'+q.photo+'.webp')).size>0);
  });
  assert.equal(new Set(qs.map(q=>q.photo).filter(Boolean)).size,9);
});

test('назначение знаков и границы действия',()=>{
  for(const [id,re] of Object.entries({
    '1.11.1':/направо.*плохо видно/,'1.11.2':/налево.*плохо видно/,
    '1.24':/велопешеходной.*выезд.*проезжую часть/,'1.25':/дорожные работы/,
    '3.9':/обоих направлениях.*мопеде.*С 1 марта 2027.*СИМ/,
    '3.10':/стороне.*До 1 марта 2027.*СИМ/,'4.1.1':/до ближайшего перекрёстка.*направо во двор/,
    '4.4.1':/СИМ.*младше 7 лет/,'5.5':/механические транспортные средства/,
    '5.33':/звёздочка.*субботам.*воскресеньям.*праздничным/
  })) assert.match(getSign(id).meaning,re);
  assert.match(getSign('5.33').where,/въехать/);
  assert.match(getSign('4.1.1').where,/разрыва/);
  assert.match(getSign('1.24').where,/вне перекрёстка/);
});

test('полные названия во всех группах, на плакатах, карточках и в парах',()=>{
  for(const s of SIGNS) assert(texts(groupSheet(s.group)).includes(s.id+' '+s.name),s.id);
  for(const id of ['4.5.3','4.5.6','4.5.7']) assert.match(getSign(id).name,/\(конец велопешеходной дорожки/);
  assert.doesNotMatch(texts(groupSheet(1)),/назначение/);
  for(const set of ['deti','shkola','kartochki','raskraska','pary']){
    const pages=sheets['znaki-'+set].map(texts);
    assert(pages.some(text=>text.includes('Место остановки автобуса и (или) троллейбуса')),set);
    if(['shkola','kartochki'].includes(set)) assert(pages.some(text=>text.includes(getSign('4.5.2').name)));
    if(set==='pary') for(const page of pages) for(const role of ['место перехода','предупреждение'])
      assert(page.includes('Пешеходный переход ('+role+')'));
  }
});

test('возрастные правила и переход без разметки',()=>{
  assert.match(texts(ageSheet()),/пешеходная сторона.*7–14 лет.*велосипедная сторона.*жилой зоны или двора.*территориях общего пользования/);
  assert.match(texts(compare()),/Без разметки.*ближнюю.*Без разметки.*дальнюю/);
  for(const [id,side] of [['5.19.1','ближнюю'],['5.19.2','дальнюю']])
    assert(getSign(id).meaning.includes('Если разметки нет, знак показывает '+side));
});

test('каждая стрелка ведёт к следующему номеру, включая повороты',()=>{
  const cells=game().split('<rect x=').slice(1);
  assert.equal(cells.length,30);
  cells.forEach((cell,i)=>{
    const arrow=i===29?undefined:(i%5===4?'↓':Math.floor(i/5)%2?'←':'→');
    assert.equal(texts(cell).match(/[←→↓]/)?.[0],arrow,String(i+1));
  });
});

test('общие круглые ободы, правильные цвета и полоса поверх велосипеда',()=>{
  assert(statSync(site('js/engine/znaki-temy/znaki-figury.js')).size<=200000);
  for(const id of ['1.24','3.9','4.4.1','4.4.2','4.5.2','4.5.3','4.5.4','4.5.5','4.5.6','4.5.7','5.39']){
    const svg=znakSvg(id),color=['1.24','3.9'].includes(id)?'#161616':'#fff';
    const rims=[...svg.matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="([^"]+)" fill="none" stroke="([^"]+)"/g)];
    assert.equal(rims.length,2,id);
    assert.notEqual(rims[0][1],rims[1][1]);
    assert.deepEqual(rims[0].slice(2),rims[1].slice(2));
    assert.equal(rims[0][4],color);
    if(['4.4.2','4.5.3','4.5.6','4.5.7'].includes(id)) assert(svg.lastIndexOf('#d31920')>rims[1].index);
  }
});

// Границы в миллиметрах. Проверяем внешние SVG знаков, без их внутренних фигур.
function parts(sheet){
  const blocks=[];
  for(const [,attrs,value] of sheet.matchAll(/<text ([^>]+)>([^<]+)<\/text>/g)){
    const [,x,y,size,weight]=attrs.match(/x="([^"]+)" y="([^"]+)" font-size="([^"]+)" font-weight="(\d+)"/).map(Number);
    const w=shirina(value,size,weight===700),left=x-(attrs.includes('anchor:start')?0:w/2);
    blocks.push([left,y-size*.78,left+w,y+size*.22,value]);
  }
  for(const [,x,y,w,h] of sheet.matchAll(/<svg x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"/g))
    blocks.push([+x,+y,+x + +w,+y + +h,'знак']);
  return blocks;
}
test('22 листа А4, надписи и знаки внутри полей и без пересечений',()=>{
  const all=Object.values(sheets).flat();
  assert.equal(all.length,22);
  for(const [i,sheet] of all.entries()){
    assert.match(sheet,/width="210mm" height="297mm"/);
    assert.doesNotMatch(sheet,/undefined|NaN/);
    const blocks=parts(sheet);
    blocks.forEach(([l,t,r,b,v],j)=>{
      assert(l>=9.5 && r<=200.5 && t>=9.5 && b<=288,[i+1,v,l,t,r,b].join(' '));
      for(const [x,y,u,z,name] of blocks.slice(j+1))
        assert(r<=x||u<=l||b<=y||z<=t,[i+1,v,name].join(' '));
    });
  }
});

test('каждая подпись и рисунок помещаются в своей рамке',()=>{
  for(const page of [...sheets['znaki-gruppy'],ageSheet(),game()]){
    const outer=page.replace(/(<svg x=[^>]+>)[\s\S]*?<\/svg>/g,'$1</svg>')
      .replace(/<text [^>]*>(?:книжкой\.рф|На «стой»[^<]*)<\/text>/g,'');
    for(const cell of outer.split('<rect x=').slice(1)){
      const [,x,y,w,h]=cell.match(/^"([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"/).map(Number);
      for(const [l,t,r,b,v] of parts(cell))
        assert(l>x && t>y && r<x+w && b<y+h,[v,l,t,r,b,x,y,w,h].join(' '));
    }
  }
  for(const sheet of [...sheets['znaki-kartochki'],...sheets['znaki-raskraska']]){
    for(const [l,t,r,b,v] of parts(sheet).filter(([,y,,,v])=>y>=30 && v!=='книжкой.рф')){
      assert.equal(Math.floor((l-10)*3/190),Math.floor((r-10)*3/190),v);
      assert.equal(Math.floor((t-31)/62),Math.floor((b-31)/62),v);
    }
  }
});

test('в таблицах только ссылки на рисунки, пояснения совпадают с данными',()=>{
  const html=readFileSync(site('shablony/dorozhnye-znaki/index.html'),'utf8');
  assert.equal((html.match(/data-sign="/g)||[]).length,69);
  for(const s of SIGNS) assert(html.includes('data-sign="'+s.id+'"></span></td><td>'+s.id+' '+s.name+'</td><td>'+s.meaning));
  assert.match(html,/id="novoe">[^<]+<\/h2>\s*<p><strong>[^.]+\.[^.]+\.<\/strong><\/p>[\s\S]*?<ul>/);
  assert.match(html,/5.43 «Зона с ограничением движения средств индивидуальной мобильности»/);
});

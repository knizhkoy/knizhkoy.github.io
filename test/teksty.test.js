import test from 'node:test';import assert from 'node:assert/strict';
import {PAGES,zagruzit} from '../site/js/engine/teksty-dannye.js';
import {slova,filtr,card} from '../site/js/engine/teksty.js';
import {sets} from '../site/js/engine/teksty-list.js';
const iz=await zagruzit('izlozheniya'),sp=await zagruzit('kontrolnoe-spisyvanie'),so=await zagruzit('sochineniya');
test('30 изложений, по 10 в классе',()=>{assert.equal(iz.items.length,30);for(const k of [2,3,4])assert.equal(filtr(iz,{klass:k}).length,10);});
test('Слова и объёмы изложений',()=>{for(const w of iz.items){assert.equal(w.count,slova(w.text));assert.ok(w.count>=({2:30,3:60,4:90}[w.klass]));assert.ok(w.count<=({2:45,3:85,4:115}[w.klass]));}});
test('Два выборочных',()=>assert.equal(iz.items.filter(w=>w.kind==='выборочное').length,2));
test('32 списывания, по два на сезон',()=>{for(const k of [1,2,3,4])for(const s of ['осень','зима','весна','лето'])assert.equal(filtr(sp,{klass:k,season:s}).length,2);});
test('Нормы ФРП и два задания',()=>{for(const w of sp.items){assert.equal(w.count,slova(w.text));assert.ok(w.count<=[0,25,50,70,85][w.klass]);assert.equal(w.tasks.length,2);assert.equal(w.answers.length,2);}});
test('20 сочинений',()=>{assert.equal(so.items.length,20);for(const w of so.items){assert.equal(w.questions.length,3);assert.equal(w.smallCount,slova(w.small));assert.equal(w.longCount,slova(w.long));}});
test('Число наборов',()=>{for(const d of [iz,sp,so]){const s=sets(d);assert.ok(s.length>=6&&s.length<=9);for(const q of s)assert.ok(q.listy().length>0);}});
test('Карточки HTML и отсутствующие картинки',()=>{for(const d of [iz,sp,so])for(const w of d.items)assert.ok(card(d,w).includes(w.name));assert.equal(iz.items.filter(w=>w.img).length,18);});

import {readFileSync} from 'node:fs';
import {shirina} from '../site/js/engine/shirina.js';

test('Объём каждого текста в карточке, на странице и в печатном сборнике',()=>{
  assert.equal(slova('Ёжик из-за ёлки – тут-то и появился.'),6);
  assert.equal(slova('Снег–вода'),2);
  const form = new Intl.PluralRules('ru');
  let total=0;
  for(const d of [iz,sp,so]){
    const html=readFileSync(new URL('../site/shablony/'+d.id+'/index.html',import.meta.url),'utf8');
    const sheets=sets(d).flatMap(q=>q.listy());
    for(const w of d.items){
      const view=card(d,w);
      assert.ok(html.includes(view),w.name);
      const visible=view.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
      const labels=[];
      for(const key of ['text','example','small','long']){
        if(!w[key])continue;
        total++;
        const n=w[key].split(/\s+/).filter(x=>/[а-яё0-9]/i.test(x)).length;
        const label=n+' '+({one:'слово',few:'слова',many:'слов'})[form.select(n)];
        labels.push(label);
        assert.equal(w[key==='text'?'count':key+'Count'],n,w.name);
        const original=w[key].replace(/\s+/g,' ');
        assert.ok(visible.includes(original),w.name+' – '+key);
        if(key==='text'){
          const page=sheets.find(p=>p.includes('>'+w.name+(d===iz?'</text>':' · '))&&!p.includes('Ответы к списыванию')&&!p.includes('Лист ученика'));
          assert.ok(page?.includes(d===iz?'класс · '+label+' · ':w.name+' · '+label+'</text>'),w.name);
          const lines=[...page.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(m=>m[1]);
          assert.ok(lines.join(' ').includes(original),w.name+' – текст на листе');
        }
      }
      assert.deepEqual(view.match(/\d+ слов[оа]?/g),labels,w.name);
    }
  }
  assert.equal(total,105);
});

test('Вопросы и ответы на листах соответствуют карточкам',()=>{
  for(const d of [iz,sp,so]){
    const sheets=sets(d).flatMap(q=>q.listy()).map(svg=>
      [...svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(m=>m[1]).join(' '));
    for(const w of d.items){
      const pages=sheets.filter(s=>s.includes(w.name+' '));
      const rows=w.tasks||w.plan;
      for(const row of rows){
        assert.equal(pages.filter(s=>s.includes(row)).length,d===so?1:2,w.name+' – '+row);
      }
      if(d===sp){
        const answers=pages.find(s=>s.startsWith('Ответы к списыванию'));
        for(const answer of w.answers)assert.ok(answers.includes(answer),w.name+' – '+answer);
      }
    }
  }
  for(const w of sp.items.slice(0,8)){
    for(const q of w.tasks.filter(s=>s.includes('с сочетанием'))){
      const letters=q.match(/с сочетанием ([а-яё]+)\./)[1];
      const words=w.text.match(/[А-ЯЁа-яё]+/g).filter(s=>s.toLowerCase().includes(letters));
      assert.equal(w.answers[w.tasks.indexOf(q)].replace(/\.$/,''),words.join(', '),w.name);
    }
  }
});

test('Трудные слова и ответы берутся из рассказа',()=>{
  for(const w of iz.items){
    const words=w.text.toLowerCase().match(/[а-яё-]+/g);
    for(const x of w.hard.split(', '))assert.ok(words.includes(x),w.name+' – '+x);
  }
  for(const w of sp.items){
    for(const q of w.tasks)assert.match(q,/[?.]$/);
    const i=w.tasks.findIndex(q=>q.includes('частицу «не»'));
    if(i>=0)assert.deepEqual(w.text.match(/не [а-яё]+/g),[w.answers[i]]);
  }
  const frost=sp.items.find(w=>w.id===12);
  const soft=frost.text.match(/[А-ЯЁа-яё]*ь[а-яё]*/g);
  assert.equal(frost.answers[1],[...new Set(soft)].join(', ')+'.');
  assert.deepEqual(sp.items[24].answers[0],'достали, повторили');
  assert.match(sp.items[24].text,/Они достали альбом и повторили узор/);
});

test('Границы строк, рамок, рисунков и линеек А4',()=>{
  for(const d of [iz,sp,so])for(const group of sets(d))for(const [index,svg] of group.listy().entries()){
    const parts=[];
    const add=(name,x,y,r,b)=>parts.push({name,x,y,r,b});
    for(const [tag,type,content] of svg.matchAll(/<(text|image|rect|path)\b[^>]*>(?:([^<]*)<\/text>)?/g)){
      const attr=k=>Number(tag.match(new RegExp(' '+k+'="([^"]+)"'))?.[1]);
      const x=attr('x'),y=attr('y'),r=x+attr('width'),b=y+attr('height');
      if(type==='text'){
        const size=attr('font-size'),width=shirina(content,size,tag.includes('class="b"'));
        const left=x-(tag.includes('middle')?width/2:0);
        add(content,left,y-.83*size,left+width,y+.23*size);
      }else if(type==='rect'){
        add(type,x,y,r,y+.2);add(type,x,b-.2,r,b);
        add(type,x,y,x+.2,b);add(type,r-.2,y,r,b);
      }else if(type==='image')add(type,x,y,r,b);
      else{
        const [,a,v,h]=tag.match(/M([\d.]+) ([\d.]+)(?:H([\d.]+)|l-4 9)/);
        if(h)add(type,+a,v-.15,+h,+v+.15);
        else add(type,a-4,+v,+a,+v+9);
      }
    }
    assert.ok(Math.max(...parts.map(p=>p.b))>=272,group.id+' – пустой низ');
    for(const [i,a] of parts.entries()){
      const msg=group.id+' № '+(index+1)+' '+a.name;
      assert.ok(a.x>=10&&a.r<=200&&a.y>=10&&a.b<=287,msg);
      for(const b of parts.slice(i+1)){
        if(a.name===b.name&&['rect','path'].includes(a.name))continue;
        assert.ok(a.r<=b.x||b.r<=a.x||a.b<=b.y||b.b<=a.y,msg+' / '+b.name);
      }
    }
  }
});


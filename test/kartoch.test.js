import test from 'node:test';
import assert from 'node:assert/strict';
import {themes,path} from '../site/js/engine/kartoch.js';
import {selected,caption,sheets,svg} from '../site/js/engine/kartoch-list.js';
import {shirina} from '../site/js/engine/shirina.js';
import {LISTY} from '../scripts/lib/kartoch-listy.mjs';
import {init} from '../site/js/kartoch-stranica.js';

const all=selected(themes.map(t=>t.id));
const unique=a=>assert.equal(new Set(a).size,a.length);
test('Все исходные файлы встречаются по одному разу',()=>{
  assert.equal(all.length,339);
  unique(all.map(c=>c.img));
  assert.ok(all.every(c=>/^[a-z0-9-]+\.webp$/.test(c.img)));
  assert.equal(path,'../angliyskie-slova/kart/');
  init(null);
});
test('Смешивание тем и исключение карточки',()=>{
  const ids=['obuv','domashnie'];
  assert.equal(selected(ids).length,15);
  assert.equal(selected(ids,new Set([all[0].img])).length,14);
  assert.deepEqual(sheets([]),[]);
});
test('Варианты подписи',()=>{
  assert.deepEqual(['upper','normal','sl','none'].map(m=>caption(all[1],m)),['СОБАКА','собака','со-ба-ка','']);
  for(const c of all){
    assert.equal(c.sl.replaceAll('-',''),c.word.replaceAll('-',''));
    for(const s of c.sl.split(/[- ]/)) if(s!=='с') assert.equal(s.match(/[аеёиоуыэюя]/g)?.length,1,s);
  }
});
test('У всех наборов разные страницы и заголовки',()=>{
  assert.equal(LISTY.length,26);
  for(const key of ['id','t','n']) unique(LISTY.map(q=>q[key]));
  unique(LISTY.flatMap(q=>q.listy()));
  unique(LISTY.flatMap(q=>sheets(q.cards).map(p=>p.cells.map(c=>c.image.img).join())));
});
test('Полный и неполный листы',()=>{
  const [a,b]=sheets(themes[0].cards);
  assert.equal(a.cells.length,6);
  assert.equal(b.cells.length,3);
  assert.equal(b.blanks.length,3);
  assert.equal(svg(a).match(/<image /g).length,6);
  assert.match(svg(a),/КОШКА/);
  assert.match(svg(a,()=> 'data:image/jpeg;base64,AA'),/href="data:image\/jpeg/);
});
test('Рамки и метки',()=>{
  const card=all.slice(0,1);
  assert.equal(sheets(card,{frame:'black'})[0].cells[0].color,'#000000');
  const [p]=sheets(card,{frame:'none',mode:'none'});
  assert.equal(p.cells[0].labels.length,0);
  assert.equal(p.marks.length,6);
  assert.doesNotMatch(svg(p),/stroke=/);
});

function inside(a,b,msg){
  assert.ok(a[0]>=b[0]-1e-6&&a[1]>=b[1]-1e-6&&a[2]<=b[2]+1e-6&&a[3]<=b[3]+1e-6,msg);
}
function row(l){
  const r=shirina(l.text,l.size,true)/2;
  return [l.x-r,l.y-.82*l.size,l.x+r,l.y+.26*l.size];
}
function layout({texts,cells,blanks}){
  let bottom=10;
  for(const l of texts){
    const box=row(l);
    inside(box,[10,bottom,200,27],l.text);
    bottom=box[3];
  }
  const boxes=[];
  for(const {x,y,w,h,image:a,labels} of [...cells,...blanks]){
    inside([x,y,x+w,y+h],[10,27,200,287]);
    for(const b of boxes) assert.ok(x+w<=b[0]+1e-6||x>=b[2]-1e-6||y+h<=b[1]+1e-6||y>=b[3]-1e-6);
    boxes.push([x,y,x+w,y+h]);
    if(!a) continue;
    inside([a.x,a.y,a.x+a.side,a.y+a.side],[x+2,y+2,x+w-2,y+h-2],a.img);
    let prev=a.y+a.side;
    for(const l of labels){
      assert.ok(l.size>=4.4,l.text+' '+l.size);
      const box=row(l);
      inside(box,[x+2,prev+.3,x+w-2,y+h-2],l.text);
      prev=box[3];
    }
  }
  assert.ok(Math.max(...boxes.map(b=>b[3]))>=272);
}
test('Поля, заголовки и ячейки каждого готового PDF',()=>{
  for(const q of LISTY) for(const p of sheets(q.cards,{title:q.n})){
    assert.equal(p.cells.length+p.blanks.length,6);
    layout(p);
  }
});
test('Размеры и зазоры для всех слов, подписей и сеток',()=>{
  for(const count of [1,2,4,6,9]) for(const mode of ['upper','normal','sl','none']){
    const pages=sheets(all,{count,mode});
    assert.equal(pages.length,Math.ceil(339/count));
    pages.forEach(layout);
  }
});

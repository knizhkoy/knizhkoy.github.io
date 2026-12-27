import test from 'node:test';
import assert from 'node:assert/strict';
import { SOZVEZDIYA as all, poId, rasstoyanie, zvezdnoe, gorizont, karta, zadaniya, tur, peresekaet } from '../site/js/engine/sozv.js';
import { LISTY, listSozv } from '../site/js/engine/sozv-list.js';
import { shirina } from '../site/js/engine/shirina.js';
import { razmetka, shema, nebo } from '../site/js/sozv-stranica.js';

test('32 созвездия, 268 разных звёзд', () => {
  assert.equal(new Set(all.map(c => c.id)).size,32);
  const stars = all.flatMap(c => c.stars);
  for (const field of ['hip','hr']) assert.equal(new Set(stars.map(s => s[field])).size,268);
  for (const c of all) {
    assert.ok(c.stars[c.focus] && c.main && c.best && c.find && c.origin);
    for (const s of c.stars) assert.ok(s.name.endsWith(' '+c.id) && s.ra>=0 && s.ra<360 && Math.abs(s.dec)<=90 && Number.isFinite(s.mag));
  }
});

test('у всех звёзд есть соседи, расстояния от 1 до 17 градусов', () => {
  for(const c of all) {
    assert.equal(new Set(c.lines.flat()).size,c.stars.length,c.id);
    for (const [a,b] of c.lines) {
      const d=rasstoyanie(c.stars[a],c.stars[b]);
      assert.ok(d>=1 && d<17,c.name);
    }
  }
});

test('GMST в секундах времени, UT1 принят равным UTC', () => {
  const cases = [
    ['1987-04-10T00:00Z', 13*3600+10*60+46.3668], // Meeus, гл. 12
    ['2000-01-01T12:00Z', 67310.54841], // J2000
    ['2006-01-01T00:00Z', 1.754174981860675096*43200/Math.PI], // SOFA iauGmst82 MJD 53736
  ];
  for (const [date,sec] of cases) assert.ok(Math.abs(zvezdnoe(Date.parse(date))*240-sec)<.01,date);
});

test('восток слева, север сверху, полюс на высоте широты', () => {
  const east=gorizont({ra:90,dec:0},0), pole=gorizont({ra:0,dec:90},0);
  assert.ok(east.x < -89.99 && Math.abs(east.y)<1e-8);
  assert.ok(pole.y<0 && Math.abs(pole.alt-55)<1e-8);
  assert.equal(gorizont({ra:0,dec:55},0).alt,90);
});

test('все 288 карт ограничены горизонтом', () => {
  for(let m=1;m<=12;m++) for(let h=0;h<24;h++) {
    for(const g of karta(m,h).groups) {
      for (const p of g.stars) assert.ok(p.alt>=0 && Math.hypot(p.x,p.y)<=90.00001);
      for (const edge of g.lines) assert.ok(edge.every(p=>g.stars.includes(p)));
      if(g.c.id==='UMi') assert.equal(g.stars.length,7);
    }
  }
});

test('старт, скрытие линий и смена сезона', () => {
  const html=razmetka();
  assert.match(html,/Главная звезда<\/b> – Алиот/);
  assert.doesNotMatch(shema(poId('Ori'),false),/sz-edges/);
  assert.match(nebo('Ori',1,22).info,/Ригель – 26,8° над горизонтом/);
  assert.match(nebo('Ori',7,0).info,/Ригель – на 38,8° ниже горизонта/);
});

test('127 заданий, по одному ответу, меняются позиции и поворот', () => {
  const bank=zadaniya(),positions=new Set();
  assert.equal(new Set(bank.map(q=>q.type+q.c.id)).size,127);
  let seed=5;
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let i=0;i<40;i++) {
    const series=tur(bank,i%5-1,rnd);
    assert.equal(new Set(series.map(q=>q.c.id)).size,8);
    for(const q of series) {
      assert.equal(new Set(q.v).size,4);
      assert.ok(q.v.includes(q.answer) && Math.abs(q.angle)<=30);
      positions.add(q.v.indexOf(q.answer));
    }
  }
  assert.equal(positions.size,4);
});

test('листы различаются, по девять карточек, десять ответов', () => {
  const pages=LISTY.map(q=>listSozv(q.id));
  assert.equal(new Set(pages.map(p=>JSON.stringify(p))).size,9);
  for(const p of pages.slice(4,6)) assert.equal(p.filter(q=>all.some(c=>c.name===q.t)).length,9);
  assert.equal(pages[8].filter(q=>q.t && q.c==='#c2185b').length,10);
});

test('поля А4, текст, звёзды и линии', () => {
  const inside=(x,y,w,h)=>assert.ok(x-w>=10 && x+w<=200 && y-h>=10 && y+h<=287);
  for(const {id} of LISTY) {
    const parts=listSozv(id), lines=parts.filter(p=>p.a), dots=parts.filter(p=>p.r);
    const labels=parts.filter(p=>p.t).map(p=>({...p,y:p.y-.31*p.size,w:shirina(p.t,p.size,true)+.5,h:p.size*1.05}));
    for(const p of dots) inside(p.x,p.y,p.r,p.r);
    for(const l of lines) for(const p of [l.a,l.b]) inside(p.x,p.y,l.lw/2,l.lw/2);
    for (const t of labels) {
      inside(t.x,t.y,t.w/2,t.h/2);
      for(const q of labels) if(q!==t) assert.ok(Math.abs(t.x-q.x)>=(t.w+q.w)/2 || Math.abs(t.y-q.y)>=(t.h+q.h)/2,t.t);
      for(const p of dots) {
        const x=Math.abs(p.x-t.x),y=Math.abs(p.y-t.y);
        assert.ok(Math.hypot(Math.max(0,x-t.w/2),Math.max(0,y-t.h/2))>p.r+p.lw/2 ||
          (p.r>50 && Math.hypot(x+t.w/2,y+t.h/2)<p.r-p.lw/2),id+' '+t.t);
      }
      for(const l of lines) assert.ok(!peresekaet(l.a,l.b,{...t,w:t.w+l.lw,h:t.h+l.lw}),id+' '+t.t);
    }
  }
});

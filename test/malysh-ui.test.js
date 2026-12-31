import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PDFDocument} from 'pdf-lib';
// Имитация DOM для фактических обработчиков страницы; браузер не запускается.
test('поля и темы, перелистывание, вопросы, явное сохранение, скачивание PDF и TXT',async()=>{
 const nodes={}; let downloaded='';
 class Node{
   constructor(){this.value='';this.handlers={};this.checked=false;this.disabled=false;this.dataset={};this.textContent='';}
   set innerHTML(v){this.html=v;const opt=v.match(/<option value="([^"]*)" selected>/)||v.match(/<option value="([^"]*)"/);if(opt)this.value=opt[1];}
   get innerHTML(){return this.html||'';}
   addEventListener(k,h){this.handlers[k]=h;}
   async emit(k,target=this){return this.handlers[k]?.({target});}
   click(){downloaded=this.href;}
 }
 const root={querySelector:s=>nodes[s]??(nodes[s]=new Node()),dataset:{tema:'rasteniya'}};
 const n=k=>root.querySelector('#mk-'+k);
 for(const [k,v] of [['length','8'],['imya','Коля'],['variant','1'],['temа','rasteniya']])n(k).value=v;
 const store=new Map([['knizhkoy-cookie','no']]);
 globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 globalThis.document={getElementById:id=>id==='malysh'?root:null,querySelectorAll:()=>[],addEventListener:()=>{},createElement:()=>new Node(),body:{}};
 globalThis.location={protocol:'file:',hash:''};globalThis.window={};
 const f=globalThis.fetch;globalThis.fetch=async u=>{
   if(String(u).startsWith('file:'))return new Response(readFileSync(new URL(u)));
   return f(u);
 };
 try{
   await import('../site/js/malysh-stranica.js');
   assert.equal(root.dataset.gotovo,'1');assert.equal(n('result').textContent,'8 страниц · 1 лист А4');
   assert.match(n('book').innerHTML,/Берегите растения/);assert.equal(store.size,1);
   n('hero').value='lotus';await n('hero').emit('change');
   n('page').value='3';await n('page').emit('change');
   assert.match(n('book').innerHTML,/Лотос/);
   n('text').value='Розовый цветок растёт у воды.';await n('text').emit('input');
   assert.match(n('sheet').innerHTML,/Розовый/);assert.equal(store.size,1);
   await n('save').emit('click');assert.equal(store.size,2);
   await n('step-next').emit('click');assert.match(n('step').innerHTML,/Шаг 2/);
   await n('txt').emit('click');let txt=await (await f(downloaded)).text();assert.match(txt,/Розовый цветок/);
   await n('pdf').emit('click');assert.equal(n('error').textContent,'PDF готов.');
   const pdf=await PDFDocument.load(await (await f(downloaded)).arrayBuffer());assert.equal(pdf.getPageCount(),1);
   await n('clear').emit('click');assert.equal(store.size,1);assert.match(n('book').innerHTML,/Берегите растения/);
 }finally{globalThis.fetch=f;}
});

// Решатель и тренажёр. Введённые числа остаются в браузере.
import { poStorona, poUglam, risunok, vzyat, varianty } from './engine/vidtr.js';
import { esc } from './engine/schet.js';
import { trenazher } from './engine/trenazher.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $=id=>document.getElementById(id);
const cap=t=>t[0].toUpperCase()+t.slice(1);
const angle=s=>/^(≈|менее|более)/.test(s)?s:'= '+s;
const list=a=>'<ol class="sk-shagi">'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
const result=r=>{
  if(!r.ok)return '<p>'+esc(r.oshibka)+'</p>';
  const data=r.mode==='storony'?
    '<p>Стороны: a = '+esc(r.storony[0])+'; b = '+esc(r.storony[1])+'; c = '+esc(r.storony[2])+'.</p><p>Периметр: <b id="vt-perimetr">'+esc(r.perimetr)+' см</b>.</p>':
    '<p>Периметр нельзя найти без длины хотя бы одной стороны.</p>';
  return '<p class="sk-itogo"><span>По сторонам:</span> <b id="vt-s">'+cap(r.vidStorony)+'</b></p>'+
    '<p class="sk-itogo"><span>По углам:</span> <b id="vt-u">'+cap(r.vidUgly)+'</b></p>'+
    '<p id="vt-ugly">∠A '+esc(angle(r.uglyText[0]))+'; ∠B '+esc(angle(r.uglyText[1]))+'; ∠C '+esc(angle(r.uglyText[2]))+'.</p>'+data+
    '<div class="sk-ryadom">'+risunok(r)+list(r.shagi)+'</div>'+
    (r.mode==='ugly'?'<p class="hint">Чертёж в условном масштабе.</p>':'<p class="hint">a = BC, b = AC, c = AB.</p>');
};
function solve(){
  const poU=$('vt-mode').value==='ugly';
  $('vt-storony').hidden=poU; $('vt-vugly').hidden=!poU;
  const r=poU?poUglam($('vt-ua').value,$('vt-ub').value):poStorona(...['vt-a','vt-b','vt-c'].map(id=>$(id).value));
  $('vt-otvet').innerHTML=result(r);
}
for(const id of ['vt-mode','vt-a','vt-b','vt-c','vt-ua','vt-ub'])$(id).addEventListener('input',()=>{schitaem('vidtr');solve();});
const start=trenazher({vzyat:()=>vzyat($('vt-tr-mode').value,Number($('vt-tr-n').value)),
  shag:({q,k})=>k?null:{pole:risunok(q.r,{labels:false}),vopros:q.tip==='ugly'?'Какой это треугольник по углам?':'Какой это треугольник по сторонам?',v:varianty(q)},
  karta:q=>risunok(q.r,{labels:false})+'<p>'+cap(q.r.vidStorony)+', '+q.r.vidUgly+'.</p>',
  imya:q=>cap(q.r.vidStorony)+', '+q.r.vidUgly+' (№ '+(q.i+1)+')',
  nachali:()=>schitaem('vidtr')});
for(const id of ['vt-tr-mode','vt-tr-n'])$(id).addEventListener('change',()=>{schitaem('vidtr');start();});
solve(); gotovo('vidtr');

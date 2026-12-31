import {reshit,obratno,POLYA,svgGeom,zapis} from './engine/vpokr.js';
import {vzyat,risQ} from './engine/vpokr-slova.js';
import {esc} from './engine/schet.js';
import {trenazher} from './engine/trenazher.js';
import {gotovo,schitaem} from './engine/zadachka.js';
const $=id=>document.getElementById(id);
const steps=a=>'<ol class="sk-shagi">'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
const leg=g=>'<p class="hint">'+(g.I?'<span style="color:#b30062">● r – вписанная</span>':'')+(g.I&&g.O?' · ':'')+(g.O?'<span style="color:#245da8">● R – описанная</span>':'')+(g.I&&g.O&&Math.hypot(g.I[0]-g.O[0],g.I[1]-g.O[1])<Math.max(g.R,g.r)*1e-10?'. Центры совпадают.':'')+'</p>';
const out=r=>{
 if(!r.ok)return '<p>'+esc(r.oshibka)+'</p>';
 return '<p class="sk-itogo"><span>r (вписанная):</span> <b id="vo-r">'+esc(zapis(r.r))+(r.r?' см':'')+'</b></p>'+
 '<p class="sk-itogo"><span>R (описанная):</span> <b id="vo-R">'+esc(zapis(r.R))+(r.R?' см':'')+'</b></p>'+
 '<div class="sk-ryadom"><div>'+svgGeom(r.geom)+leg(r.geom)+'</div>'+steps(r.shagi)+'</div>';
};
export function zapusk(){
 const root=$('vpokr');if(!root)return;
 const saved={};
 const fields=()=>{
  const vid=$('vo-vid').value,prev=saved[vid]||{};
  $('vo-fields').innerHTML=POLYA[vid].map(([id,n,def])=>'<label>'+esc(n)+' <input id="vo-'+id+'" inputmode="decimal" type="text" autocomplete="off" maxlength="60" value="'+esc(prev[id]??def)+'"></label>').join('');
  for(const [id] of POLYA[vid])$('vo-'+id).addEventListener('input',()=>{schitaem('vpokr');solve();});
  solve();
 };
 function solve(){
  const vid=$('vo-vid').value,v=Object.fromEntries(POLYA[vid].map(([id])=>[id,$('vo-'+id).value]));saved[vid]=v;
  $('vo-otvet').innerHTML=out(reshit(vid,v));
 }
 $('vo-vid').addEventListener('change',()=>{schitaem('vpokr');fields();});
 const reverse=()=>{
  const r=obratno($('vo-obfig').value,$('vo-obkind').value,$('vo-obval').value);
  $('vo-obotvet').innerHTML=r.ok?'<p class="sk-itogo"><span>Сторона a:</span> <b id="vo-a-ob">'+esc(zapis(r.a))+' см</b></p><div class="sk-ryadom"><div>'+svgGeom(r.geom)+leg(r.geom)+'</div>'+steps(r.shagi)+'</div>':'<p>'+esc(r.oshibka)+'</p>';
 };
 for(const id of ['vo-obfig','vo-obkind','vo-obval'])$(id).addEventListener(id==='vo-obval'?'input':'change',()=>{schitaem('vpokr');reverse();});
 const start=trenazher({vzyat:()=>vzyat($('vo-tr-mode').value,Number($('vo-tr-n').value)),
  shag:({q,k})=>k?null:{pole:risQ(q),vopros:esc(q.question),v:q.v},
  karta:q=>'<p>'+esc(q.why)+'</p>',imya:q=>esc(q.question+' Ответ: '+q.right),nachali:()=>schitaem('vpokr')});
 for(const id of ['vo-tr-mode','vo-tr-n'])$(id).addEventListener('change',()=>{schitaem('vpokr');start();});
 fields();reverse();gotovo('vpokr');
}
if(typeof document!=='undefined')zapusk();

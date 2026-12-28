import { solve } from './engine/logarifmy.js';
import { chislo, sravnit, esc } from './engine/schet.js';

if (typeof document !== "undefined" && document.getElementById("logarifmy")) {
  const { gotovo, schitaem, sluch, zadachka } = await import("./engine/zadachka.js");
  const el = id => document.getElementById('lo-'+id);
  const page = document.getElementById('logarifmy');
  const steps = r => '<ol class="sk-shagi">'+r.steps.map(t=>'<li>'+t+'</li>').join('')+'</ol>';
  function show(id, mode, fields) {
    const data = {};
    for (const name of fields) data[name] = el(id+name).value;
    const r = solve(mode,data);
    el(id+'out').innerHTML = r.error ? '<p>'+esc(r.error)+'</p>' :
      '<p class="sk-itogo"><b>'+r.answer+'</b></p>'+steps(r);
  }
  function update() {
    const mode = el('mode').value;
    const hide = {log:'c',number:'b',base:'a'}[mode];
    for (const f of 'abc') el(f).parentElement.parentElement.hidden = f===hide;
    el('quick').hidden = mode==='base';
    el('form').innerHTML = {log:'log<sub>a</sub> b = ?',number:'log<sub>a</sub> x = c',base:'log<sub>x</sub> b = c'}[mode];
    show('',mode,'abc');
    show('s',el('op').value,'abd');
    show('u','eq','akmc');
  }
  function act() { schitaem('logarifmy'); update(); }
  page.addEventListener('input',e=>{ if (e.target.id.startsWith('lo-')) act(); });
  page.addEventListener('change',e=>{ if (e.target.tagName==='SELECT') act(); });
  el('quick').addEventListener('click',e=>{
    const v = e.target.closest('button')?.dataset.t;
    if (v) { el('a').value=v; act(); }
  });
  zadachka(el('quiz'),'logarifmy',()=>{
    const u = sluch(2,5), m = sluch(1,3), n = sluch(-3,5);
    const a = u**m, b = n<0?'1/'+u**(-n):String(u**n);
    const r = solve('log',{a,b});
    const expected = chislo(n+'/'+m);
    return {vopros:'<p>Вычислите <b>log<sub>'+a+'</sub> ('+b+')</b>.</p>',
      verno:s=>{const q=chislo(s); return !!q && !sravnit(q,expected);},
      otvet:r.answer, razbor:steps(r)};
  },'целое число или дробь');
  update();
  gotovo('logarifmy');
}

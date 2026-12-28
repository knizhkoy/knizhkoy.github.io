import { poisk, zadaniya, peremeshat } from './engine/narechie.js';
import { slova, sostoyanie } from './engine/narechie-slova.js';
import { trenazher } from './engine/trenazher.js';

if (typeof document !== "undefined" && document.getElementById("narechie")) {
  const { gotovo, schitaem } = await import("./engine/zadachka.js");
  const el = id => document.getElementById(id);
  const pole = el('na-slovo'), otvet = el('na-otvet'), tema = el('na-tema');
  const start = () => schitaem('narechie');
  function pokaz() {
    const a = poisk(pole.value);
    // В разметку попадают только строки из словаря.
    if (a.error) {
      otvet.innerHTML = '<p>' + a.error + '</p>' + (a.podskazki || []).map(w =>
        '<button type="button" class="btn" data-t="'+w+'">'+w+'</button>').join(' ');
      return;
    }
    const tip = a.r === null ? 'Категория состояния' :
      (a.tip === 'раздельно' ? 'Сочетание со значением ' : 'Наречие ') + a.razryad;
    otvet.innerHTML = (a.ispravlenie ? '<p>Проверьте последнюю букву. Возможно, вы искали это слово.</p>' : '') + '<p class="sk-itogo">'+a.slovo+' – '+a.tip+'</p>' +
      '<p>«'+a.context+'»</p><p><b>'+tip+'</b> · '+a.vopros+'</p>' +
      '<p>'+a.smysl+'</p><ul>'+a.pravila.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
  }
  pole.addEventListener('input', () => { start(); pokaz(); });
  el('narechie').addEventListener('click', e => {
    const w = e.target.closest('[data-t]')?.dataset.t;
    if (!w) return;
    pole.value = w;
    start(); pokaz(); pole.focus(); pole.select();
  });
  const spisok = el('na-spisok');
  const bukvy = new Intl.Collator('ru');
  spisok.innerHTML += [...slova, sostoyanie].map(d=>d.slovo).sort(bukvy.compare)
    .map(w=>'<option>'+w+'</option>').join('');
  spisok.addEventListener('change',()=>{
    if (!spisok.value) return;
    pole.value = spisok.value;
    spisok.value = '';
    start(); pokaz();
  });
  const bank = zadaniya();
  function vzyat() {
    const gruppy = ['razryad','pisat','ao','oe','znak'];
    const temy = tema.value === 'vse' ? peremeshat(gruppy) : [tema.value];
    const ryad = [], byli = new Set();
    for (const t of temy) {
      const spisok = peremeshat(bank.filter(q=>q.tema===t && !byli.has(q.slovo)));
      for (const q of spisok.slice(0, 5 / temy.length)) {
        ryad.push(q); byli.add(q.slovo);
      }
    }
    return ryad;
  }
  const nachat = trenazher({
    vzyat, nachali:start,
    shag:({q,k})=>k ? null : {
      pole:'<div class="mr-fraza"><b>'+q.pole+'</b></div>', vopros:q.vopros,
      v:peremeshat(q.varianty).map(t=>({t,verno:t===q.otvet,h:q.h}))
    },
    karta:q=>'<p><b>'+q.slovo+' – '+q.otvet+'</b></p><p>'+q.context+'</p><p>'+q.h+'</p>',
    imya:q=>q.slovo+' – '+q.otvet
  });
  tema.addEventListener('change',()=>{start(); nachat();});
  pokaz();
  gotovo('narechie');
}

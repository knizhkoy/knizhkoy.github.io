import { izvlech, deystvie, stolbik } from './engine/koren.js';
import { chislo, esc } from './engine/schet.js';
import { gotovo, schitaem, sluch, vybor, zadachka } from './engine/zadachka.js';

const el = id => document.getElementById('ko-'+id);
const steps = list => '<ol class="sk-shagi">'+list.map(s => '<li>'+esc(s)+'</li>').join('')+'</ol>';
function render(r) {
  if (r.error) return '<p>'+esc(r.error)+'</p>';
  const relation = r.exact === false ? '≈' : '=';
  let html = '<p class="sk-itogo"><span>'+esc(r.expr)+' '+relation+'</span><b>'+esc(r.result)+'</b></p>';
  if (r.approx && r.approx !== r.result) html += '<p class="sk-stroka">Приближённо <b>'+esc(r.approx)+'</b> (до шести знаков после запятой).</p>';
  if (r.rows) {
    html += r.exact ? '<p>Корень найден точно.</p>' : '<p>Записаны первые цифры без округления. Чтобы округлить, найдите ещё одну цифру.</p>';
    html += '<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Вычисление по парам"><table class="sheets sk-lestnica"><thead><tr><th>Пара</th><th>Вычитание</th><th>Остаток</th><th>Корень</th></tr></thead><tbody>'+
      r.rows.map(s => '<tr><td>'+s.pair+'</td><td>'+s.current+' − '+(s.base+s.digit)+' · '+s.digit+'</td><td>'+s.rem+'</td><td><b>'+s.partial+'</b></td></tr>').join('')+'</tbody></table></div>';
  }
  return html+steps(r.steps);
}

function bind(fields, output, presets, calculate) {
  const inputs = fields.map(el);
  const update = () => { el(output).innerHTML = render(calculate(...inputs.map(x => x.value))); };
  const change = () => { schitaem('koren'); update(); };
  inputs.forEach(x => x.addEventListener('input',change));
  el(presets).addEventListener('click',e => {
    const button = e.target.closest('[data-t]');
    if (!button) return;
    button.dataset.t.split(' ').forEach((s,i) => { inputs[i].value = s; });
    change();
  });
  update();
}

bind(['a','n'],'otvet','chisla',izvlech);
bind(['c','x','op','d','y'],'summa','pary',deystvie);
bind(['z','places'],'shagi','stolbcy',stolbik);
zadachka(el('test'),'koren',() => {
  const a = sluch(2,12), b = vybor([2,3,5,6,7,10,11]);
  const x = a*a*b;
  return {
    vopros:'<p>Вынесите из-под корня наибольший целый множитель. Какое число поставить на место пропуска?</p><p class="sk-formula">√'+x+' = □ · √'+b+'</p>',
    verno:t => { const v = chislo(t); return !!v && v[1]===1n && v[0]===BigInt(a); },
    otvet:String(a), razbor:'<p>'+x+' = '+(a*a)+' · '+b+'. Из '+(a*a)+' извлекаем корень и получаем '+a+'. Значит, √'+x+' = '+a+'√'+b+'.</p>'
  };
},'одно число');
gotovo('koren');

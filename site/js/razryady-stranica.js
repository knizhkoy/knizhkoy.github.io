import { razbor, zapis, gruppy, mesta, seriya, vidy } from './engine/razryady.js';
import { trenazher } from './engine/trenazher.js';


const safe = s => String(s).replace(/</g, '&lt;').replace(/>/g, '&gt;');
const nazvaniya = ['Тысячи', 'Сотни', 'Десятки', 'Единицы'];
export function model(n, vid) {
  if (n > 9999 || !vid) return '';
  const beads = vid === 'schety';
  const digits = String(n).padStart(4, '0');
  const opis = beads ? 'Считайте цветные косточки внизу каждой спицы.' :
    'Одна палочка – единица. В связке 10 палочек, в пачке 10 связок, в коробке 10 пачек.';
  let svg = '';
  for (let i = 0; i < 4; i++) {
    const d = Number(digits[i]);
    const x = 54 + 108 * i;
    const color = ['#b30062','#2a5db0','#1d7a37','#b36b00'][i];
    svg += '<g transform="translate('+x+' 0)" text-anchor="middle" fill="currentColor"><text y="22" font-size="18">'+nazvaniya[i]+'</text>';
    if (beads) svg += '<path stroke="currentColor" stroke-width="3" d="M0 35V272 M-38 35H38 M-38 272H38"/>';
    for (let j = 0; j < (beads ? 10 : d); j++) {
      const y = j < d ? 260 - 21*j : 47 + 21*(9-j);
      if (beads) {
        svg += '<ellipse rx="30" ry="9" cy="'+y+'" stroke="currentColor" fill="'+(j < d ? color : 'white')+'"/>';
      } else {
        svg += '<g transform="translate(0 '+(259-j*25)+')" stroke="'+color+'" fill="none">';
        if (i === 3) svg += '<path d="M-30 0H30" stroke-width="5" stroke-linecap="round"/>';
        else if (i === 2) svg += Array.from({length:10},(_,k)=>'<path d="M-30 '+(k*1.8-8)+'h60" stroke-width="1.2"/>').join('')+'<path d="M-12 -10v20 M12 -10v20" stroke-width="4"/>';
        else svg += '<rect x="-40" y="-10" width="80" height="20" rx="'+(i ? 8 : 1)+'" stroke-width="2"/><text stroke="none" fill="currentColor" y="6" font-size="17">'+(i ? '100' : '1000')+'</text>';
        svg += '</g>';
      }
    }
    svg += '<text y="301" font-weight="bold" font-size="24">'+d+'</text></g>';
  }
  return '<p>'+opis+'</p><svg viewBox="0 0 432 310" role="img" aria-label="'+(beads?'Счёты':'Палочки')+', число '+n+'">'+svg+'</svg>';
}

export function otvet(a) {
  if (!a) return 'Введите от 1 до 12 цифр без знака и запятой.';
  const rows = gruppy.slice(0, Math.ceil(a.cifry.length/3)).map((g,i) =>
    '<tr><th scope="row">'+(i+1)+'-й, '+g+'</th>'+[2,1,0].map(j=>'<td><b>'+(a.cifry[3*i+j] ?? '–')+'</b></td>').join('')+'</tr>').reverse().join('');
  return `<p><b>${zapis(a.n)}</b> – <span id="rz-slova">${a.slova}</span></p>
    <div class="rz-scroll"><table class="sheets kto-chto"><thead><tr><th>Класс</th><th>Сотни</th><th>Десятки</th><th>Единицы</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p><b>Разрядные слагаемые</b><br>${a.summa.length > 1 ? zapis(a.n)+' = ' : ''}<span id="rz-summa">${a.summa.map(zapis).join(' + ')}</span></p>
    <div class="rz-scroll"><table class="sheets kto-chto"><thead><tr><th>Разряд</th><th>Цифра</th><th>Всего</th></tr></thead><tbody>${mesta.map((m,i)=>'<tr><th scope="row">'+['Единицы','Десятки','Сотни'][i]+'</th><td>'+(a.cifry[i] ?? '–')+'</td><td id="rz-total-'+i+'">'+zapis(a.vsego[i])+'</td></tr>').join('')}</tbody></table></div>
    <p>Соседние числа – ${a.n ? zapis(a.do) : '−1'} и ${zapis(a.posle)}.</p>${a.n ? '' : '<p>Среди неотрицательных чисел у нуля есть только правый сосед.</p>'}`;
}

function start(root) {
  const $ = id => document.getElementById(id);
  let played = false;
  function play() {
    if (!played) { played = true; import('./stats.js').then(({ goal }) => goal('play', { igra: 'razryady' })); }
  }
  root.innerHTML = `<div class="sostav">
    <label>Введите число<input id="rz-n" type="text" inputmode="numeric" autocomplete="off" value="4052" aria-describedby="rz-hint" required></label>
    <small class="hint" id="rz-hint">До 12 цифр. Можно разделять классы пробелами.</small>
    <div class="sostav-otvet" id="rz-otvet" aria-live="polite"></div>
    <div class="sostav-knopki" id="rz-vid"><button type="button" class="btn" id="rz-schety">Показать на счётах</button><button type="button" class="btn" id="rz-palochki">На палочках</button></div>
    <div id="rz-model"></div></div>`;
  let vid = '';
  function render() {
    const a = razbor($('rz-n').value);
    $('rz-n').setAttribute('aria-invalid',String(!a));
    $('rz-otvet').innerHTML = otvet(a);
    const ok = a && a.n <= 9999;
    for (const key of ['schety','palochki']) {
      const btn = $('rz-'+key);
      btn.disabled = !ok;
      btn.setAttribute('aria-pressed', String(!!ok && vid === key));
      btn.classList.toggle('primary', !!ok && vid === key);
    }
    $('rz-model').innerHTML = ok ? model(a.n, vid) : a ? 'Счёты и палочки доступны до 9 999.' : '';
  }
  $('rz-n').addEventListener('input', () => { play(); render(); });
  for (const key of ['schety','palochki']) $('rz-'+key).onclick = () => {
    play(); vid = vid === key ? '' : key; render();
  };
  render();
  const klass = $('rz-klass'), tip = $('rz-tip');
  tip.innerHTML = vidy.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('');
  let seed = Date.now() >>> 0;
  const next = trenazher({
    vzyat: () => seriya(+klass.value, +tip.value, seed++),
    nachali: play,
    shag: ({q,k}) => {
      if (k) return null;
      if (tip.value !== '4') return { ...q, v: q.v.map(x => ({...x,t:safe(x.t)})) };
      return {
        pole: `<b>${q.pole}</b><form id="rz-form"><input inputmode="numeric" autocomplete="off" aria-label="Запиши цифрами" id="rz-zapis"><button type="button" class="btn" data-i="1">Проверить</button></form>`,
        vopros: q.vopros,
        nazh: () => ({ verno: razbor($('rz-zapis').value)?.n === q.otvet, h:q.h })
      };
    },
    karta: q => '<b>'+q.vopros+'</b><br>'+(tip.value === '0' ? q.pole+'. ' : '')+safe(q.razbor),
    imya: q => q.vopros+' '+q.pole
  });
  $('tr-pole').addEventListener('submit', e => { e.preventDefault(); e.target.querySelector('button').click(); });
  for (const el of [klass,tip]) el.onchange = () => { play(); next(); };
  root.dataset.gotovo = '1';
}
if (typeof document !== 'undefined') {
  const root = document.getElementById('razryady');
  if (root) start(root);
}

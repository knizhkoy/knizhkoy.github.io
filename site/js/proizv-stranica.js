// Производственный календарь 2027: сетка года по региону и графику, расчёт дней и отпуска, свои листы.
import { kalendar, MESYACY, mezhdu, NORMY, otpusk, posleRabochih, REGIONY } from './engine/proizv.js';
import { dney, listyProizv, opis, zap } from './engine/proizv-list.js';
import { vSvg } from './engine/list.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const ROD = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const NED = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const DNI = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'];
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const data = (iso) => `${Number(iso.slice(8))} ${ROD[Number(iso.slice(5, 7)) - 1]}`;
const denNed = (iso) => DNI[(new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7];
const op = (list, vybran) => list.map(([v, t]) => `<option value="${esc(v)}"${v === vybran ? ' selected' : ''}>${esc(t)}</option>`).join('');
const $ = (id) => document.getElementById(id);
let nachato = false;
const nachali = () => { if (!nachato) { nachato = true; goal('play', { igra: 'proizv' }); } };

$('proizv').innerHTML = `<div class="sostav"><div class="pk-pole">
  <label>Регион <select id="pk-region">${op(REGIONY.map((r) => [r.id, r.id === 'rf' ? 'Вся Россия' : r.nazvanie]), 'rf')}</select></label>
  <label>Рабочая неделя <select id="pk-nedelya">${op([[5, 'пять дней'], [6, 'шесть дней']], 5)}</select></label>
  <label>Часов в неделю <select id="pk-chasy">${op(NORMY.map((n) => [n, `${n} ч`]), 40)}</select></label>
</div><p id="pk-itog" role="status"></p><div id="pk-reg"></div></div>
<p class="pk-legenda"><span class="pk-prazdnik">8</span> праздник <span class="pk-vyhodnoy">9</span> выходной <span class="pk-sokrashchennyy">3*</span> на час короче</p>
<div id="pk-god"></div>`;

$('proizv-raschet').innerHTML = `<form class="sostav" id="pk-mezhdu"><h3>Сколько рабочих дней между датами</h3><div class="pk-pole">
  <label>Первый день <input type="date" name="a" min="2027-01-01" max="2027-12-31" value="2027-01-01"></label>
  <label>Последний день <input type="date" name="b" min="2027-01-01" max="2027-12-31" value="2027-01-31"></label></div><output class="sostav-otvet"></output></form>
<form class="sostav" id="pk-otpusk"><h3>Когда закончится отпуск</h3><div class="pk-pole">
  <label>Первый день отпуска <input type="date" name="a" min="2027-01-01" max="2027-12-31" value="2027-05-01"></label>
  <label>Дней отпуска <input type="number" name="n" min="1" max="365" inputmode="numeric" value="14"></label></div><output class="sostav-otvet"></output></form>
<form class="sostav" id="pk-cherez"><h3>Какое число через несколько рабочих дней</h3><div class="pk-pole">
  <label>Считать от <input type="date" name="a" min="2027-01-01" max="2027-12-31" value="2027-01-11"></label>
  <label>Рабочих дней <input type="number" name="n" min="0" max="365" inputmode="numeric" value="10"></label></div><output class="sostav-otvet"></output></form>`;

$('proizv-list').innerHTML = `<form class="sostav" id="pk-pechat"><div class="pk-pole">
  <label>Что печатаем <select name="vid">${op([['god', 'весь год'], ['kvartal', 'квартал'], ['mesyac', 'месяц'], ['normy', 'нормы часов'], ['otdyh', 'как отдыхаем']], 'god')}</select></label>
  <label id="pk-kv" hidden>Квартал <select name="kvartal">${op([[1, 'первый'], [2, 'второй'], [3, 'третий'], [4, 'четвёртый']], 1)}</select></label>
  <label id="pk-me" hidden>Месяц <select name="mesyac">${op(MESYACY.map((m, i) => [i + 1, m.toLowerCase()]), 1)}</select></label>
  <label>Печать <select name="cvet">${op([['da', 'цветная'], ['net', 'чёрно-белая']], 'da')}</select></label>
</div><p class="hint" id="pk-chto"></p><ul class="sostav-listy" id="pk-listy"></ul>
<p class="sostav-knopki"><button class="btn primary" type="submit">Скачать PDF</button></p><p class="hint" role="status" id="pk-gotovo"></p></form>`;

const nastr = () => ({ region: $('pk-region').value, nedelya: Number($('pk-nedelya').value) });
const chasy = () => Number($('pk-chasy').value);

/* ---------- Год ---------- */
function mesyac(k, m) {
  const dni = k.dni.filter((d) => d.mesyac === m); const pust = dni[0].denNedeli - 1; const a = k.mesyacy[m - 1];
  const kl = [...Array(pust).fill('<td></td>'), ...dni.map((d) => { const t = opis(d); return `<td${d.tip === 'rabochiy' ? '' : ` class="pk-${d.tip}"`}${d.tip === 'rabochiy' || t === 'выходной' ? '' : ` title="${esc(data(d.data))}: ${esc(t)}"`}>${d.chislo}${d.tip === 'sokrashchennyy' ? '*' : ''}</td>`; })];
  const ryady = []; for (let i = 0; i < kl.length; i += 7) ryady.push(`<tr>${kl.slice(i, i + 7).join('')}</tr>`);
  return `<table><caption>${MESYACY[m - 1]}</caption><thead><tr>${NED.map((n) => `<th scope="col">${n}</th>`).join('')}</tr></thead><tbody>${ryady.join('')}</tbody><tfoot><tr><td colspan="7">Рабочих ${a.rabochie}, выходных ${a.vyhodnye}<br><b>${zap(a.normy[chasy()])} ч</b></td></tr></tfoot></table>`;
}
const ssylka = (q) => (q.url ? ` (<a href="${esc(q.url)}" rel="nofollow noopener">документ</a>)` : '');
function region(k) {
  if (k.region === 'rf') return '';
  const est = [...k.regionInfo.prazdniki, ...k.regionInfo.perenosy].filter((q) => q.status === 'confirmed'); const net = k.regionInfo.nepodtverzhdennye;
  const vyh = (q) => { const d = q.perenos?.[k.nedelya]; return d ? `, выходной переходит на ${data(d)}` : ''; };
  return `${est.length ? `<p>Кроме общероссийских праздников здесь не работают:</p><ul>${est.map((q) => `<li>${q.data ? `<b>${data(q.data)}</b> – ${esc(q.nazvanie)}${vyh(q)}` : `перенос выходного с ${data(q.otkuda)} на <b>${data(q.kuda)}</b>`}${ssylka(q)}</li>`).join('')}</ul>` : ''}${net.length ? `<p>Точных дат на 2027 год регион ещё не объявил, поэтому в календаре их нет: ${net.map((q) => `${esc(q.nazvanie)}${q.preliminaryDate ? ` (ожидается ${data(q.preliminaryDate)})` : ''}`).join(', ')}.</p>` : ''}`;
}
function god() {
  const k = kalendar(nastr()); const g = k.godItog;
  $('pk-itog').innerHTML = `За год: <b>${dney(g.rabochie).replace(/ д/, ' рабочих д').replace('рабочих день', 'рабочий день')}</b>, <b>${g.vyhodnye}</b> выходных и праздничных, норма <b>${zap(g.normy[chasy()])} ч</b>${k.status === 'confirmed' ? '' : '. Это предварительно: регион объявил не все даты'}.`;
  $('pk-reg').innerHTML = region(k);
  $('pk-god').innerHTML = MESYACY.map((_, i) => mesyac(k, i + 1)).join('');
}

/* ---------- Расчёты ---------- */
const SCHET = {
  'pk-mezhdu': (f) => { const r = mezhdu(f.a.value, f.b.value, nastr()); return `<p><b>Рабочих: ${dney(r.rabochie)}.</b></p><p>Всего ${dney(r.kalendarnye)}, из них выходных и праздничных ${r.vyhodnye}${r.sokrashchennye ? `, на час короче ${r.sokrashchennye}` : ''}. Норма при ${chasy()}-часовой неделе ${zap(r.normy[chasy()])} ч.</p>`; },
  'pk-otpusk': (f) => { const r = otpusk(f.a.value, Number(f.n.value), nastr()); return `<p><b>Последний день отпуска: ${data(r.konec)}</b>, ${denNed(r.konec)}.</p><p>${r.vyhodNaRabotu ? `На работу ${data(r.vyhodNaRabotu)}, ${denNed(r.vyhodNaRabotu)}.` : 'Выход на работу уже в 2028 году.'} ${r.prazdniki.length ? `Отпуск стал длиннее из-за праздников: ${r.prazdniki.map(data).join(', ')}.` : 'Праздников внутри отпуска нет.'}</p>`; },
  'pk-cherez': (f) => { const d = posleRabochih(f.a.value, Number(f.n.value), nastr()); return `<p><b>${data(d)}</b>, ${denNed(d)}. Первый день не считаем.</p>`; },
};
function schitat(id) {
  const out = $(id).querySelector('output');
  try { out.innerHTML = SCHET[id]($(id).elements); } catch (e) { out.textContent = /^[А-ЯЁ]/.test(e.message) ? e.message.replace('в формате ГГГГ-ММ-ДД', 'целиком') : 'Проверьте даты.'; }
}
for (const id of Object.keys(SCHET)) {
  $(id).addEventListener('input', () => { nachali(); schitat(id); });
  $(id).addEventListener('submit', (e) => e.preventDefault());
}

/* ---------- Печать ---------- */
const forma = $('pk-pechat'); let listy = [];
function pechat() {
  const f = forma.elements; $('pk-kv').hidden = f.vid.value !== 'kvartal'; $('pk-me').hidden = f.vid.value !== 'mesyac';
  listy = listyProizv({ ...nastr(), hours: chasy(), vid: f.vid.value, kvartal: Number(f.kvartal.value), mesyac: Number(f.mesyac.value), cvet: f.cvet.value === 'da' });
  $('pk-chto').textContent = `${$('pk-region').selectedOptions[0].textContent}, рабочая неделя ${$('pk-nedelya').selectedOptions[0].textContent}, ${chasy()} ч. Регион и график берутся из календаря выше.`;
  $('pk-listy').innerHTML = listy.map((l, i) => `<li><svg viewBox="0 0 210 297" role="img" aria-label="Лист ${i + 1}">${vSvg(l)}</svg></li>`).join('');
  $('pk-gotovo').textContent = '';
}
forma.addEventListener('change', () => { nachali(); pechat(); });
forma.addEventListener('submit', async (e) => {
  e.preventDefault(); const kn = forma.querySelector('button'); kn.disabled = true; $('pk-gotovo').textContent = 'Собираем PDF…';
  try {
    const [{ listyPdf }, { shrift }] = await Promise.all([import('./engine/list-pdf.js'), import('./engine/holst.js')]);
    const bytes = await listyPdf(listy, await Promise.all([shrift('Regular'), shrift('Bold')]), 'Производственный календарь на 2027 год');
    await savePdf(bytes, 'Производственный календарь 2027.pdf', forma); goal('download', { mode: 'proizv', kind: forma.elements.vid.value, pages: listy.length });
    $('pk-gotovo').textContent = `Готово, листов: ${listy.length}.`;
  } catch { $('pk-gotovo').textContent = 'Не получилось собрать PDF. Обновите страницу и попробуйте ещё раз.'; }
  kn.disabled = false;
});

const vse = () => { god(); Object.keys(SCHET).forEach(schitat); pechat(); };
for (const id of ['pk-region', 'pk-nedelya', 'pk-chasy']) $(id).addEventListener('change', () => { nachali(); vse(); });
vse();
$('proizv').dataset.gotovo = '1';

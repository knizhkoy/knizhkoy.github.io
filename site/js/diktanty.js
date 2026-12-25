// Страницы «Диктанты»: телефон читает текст по частям с паузами, ребёнок пишет, страница сверяет написанное с текстом.
import { chasti, otmetka, predlozheniya, sverit } from './engine/diktant.js';
import { DIKTANTY } from './engine/diktanty-teksty.js';
import { goal } from './stats.js';

const $ = (n) => document.getElementById(`dk-${n}`);
const chisto = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const oshibki = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'ошибка' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'ошибки' : 'ошибок'}`;
const [klass, vybor, temp, svoi, schet, polosa, golosa, net, ves, diktovat, povtor, dalshe, pole, itog] = ['klass', 'tekst', 'temp', 'svoi', 'schet', 'polosa', 'golos', 'net', 'ves', 'diktovat', 'povtor', 'dalshe', 'pole', 'itog'].map($);
const svoiPole = svoi.querySelector('textarea');

const tekushchiy = () => DIKTANTY.find((d) => d.id === vybor.value);
const tekst = () => (klass.value === 'svoi' ? svoiPole.value.trim() : tekushchiy().t);
let nachato = false;
const nachali = () => { if (!nachato) { nachato = true; goal('play', { igra: 'diktant' }); } };

/* ---------- Голос ---------- */
const golos = () => { const v = 'speechSynthesis' in window ? speechSynthesis.getVoices().filter((q) => /^ru/i.test(q.lang)) : []; return v.find((q) => q.localService) ?? v[0] ?? null; }; // сначала голос самого устройства: он не отправляет текст в интернет
const estGolos = () => { golosa.hidden = !golos(); net.hidden = Boolean(golos()); };
let hod = 0; // растёт при каждой остановке: отложенные шаги прежней диктовки больше не срабатывают
let taymer = 0;
/** Читает вслух и зовёт potom; на некоторых телефонах событие конца не приходит, поэтому есть и таймер. */
function skazat(t, potom, bystro = 0.85) {
  const moy = hod;
  let vse = false;
  const gotovo = () => { if (vse || moy !== hod) return; vse = true; clearTimeout(taymer); potom(); };
  const f = new SpeechSynthesisUtterance(t);
  f.lang = 'ru-RU'; f.voice = golos(); f.rate = bystro; f.onend = gotovo;
  speechSynthesis.speak(f);
  taymer = setTimeout(gotovo, 4000 + t.length * 160);
}

/* ---------- Диктовка: шаги с паузами на письмо ---------- */
const BUKV = { 1: 25, 2: 35, 3: 50, 4: 70, svoi: 45 }; // сколько букв в минуту успевает записать ребёнок
let shagi = [];
let gde = 0;
let idet = false;
function sostavit() {
  const pauza = (t) => (t.replace(/[^а-яё]/gi, '').length * 60000) / (BUKV[klass.value] * Number(temp.value));
  const vse = predlozheniya(tekst());
  shagi = vse.flatMap((p, i) => {
    const kuski = chasti(p);
    const imya = `Предложение ${i + 1} из ${vse.length}`;
    return [...(kuski.length > 1 ? [{ t: p, p: 1500, imya: `${imya}: слушайте` }, ...kuski.map((k) => ({ t: k, p: pauza(k), imya: `${imya}: пишите` }))] : [{ t: p, p: pauza(p), imya: `${imya}: пишите` }]), { t: p, p: 4000, imya: `${imya}: сверьте` }];
  });
}
function stop(nadpis) {
  hod++; idet = false;
  clearTimeout(taymer);
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  polosa.style.animation = 'none';
  diktovat.textContent = shagi.length && gde ? 'Продолжить' : 'Диктовать с паузами';
  povtor.hidden = dalshe.hidden = true;
  if (nadpis) schet.textContent = nadpis;
}
function shag() {
  if (gde >= shagi.length) { gde = 0; shagi = []; stop('Диктант записан. Перечитайте его и нажмите «Проверить».'); pole.focus({ preventScroll: true }); return; }
  const q = shagi[gde];
  schet.textContent = q.imya;
  polosa.style.animation = 'none';
  skazat(q.t, () => {
    const moy = hod;
    polosa.getBoundingClientRect(); // чтобы полоса началась заново
    polosa.style.animation = `dik-polosa ${q.p}ms linear`;
    taymer = setTimeout(() => { if (moy === hod) { gde++; shag(); } }, q.p);
  });
}
function perestupit(n) {
  hod++; clearTimeout(taymer); speechSynthesis.cancel();
  gde += n;
  shag();
}
diktovat.addEventListener('click', () => {
  if (idet) { stop('Пауза. Нажмите «Продолжить», когда будете готовы.'); return; }
  if (!tekst()) { schet.textContent = 'Впишите текст, и телефон его продиктует.'; svoiPole.focus(); return; }
  nachali();
  stop();
  if (!shagi.length) { sostavit(); gde = 0; }
  idet = true;
  diktovat.textContent = 'Пауза';
  povtor.hidden = dalshe.hidden = false;
  itog.hidden = true;
  shag();
});
ves.addEventListener('click', () => {
  if (!tekst()) { svoiPole.focus(); return; }
  nachali();
  gde = 0; shagi = [];
  stop('Слушайте весь текст, писать пока не нужно.');
  skazat(tekst(), () => { schet.textContent = 'Теперь нажмите «Диктовать с паузами».'; }, 0.9);
});
povtor.addEventListener('click', () => perestupit(0));
dalshe.addEventListener('click', () => perestupit(1));

/* ---------- Проверка ---------- */
const zadaniya = () => {
  const d = klass.value === 'svoi' ? null : tekushchiy();
  return d ? `<details><summary>Задания к диктанту и ответы</summary><ol>${d.z.map((z, i) => `<li>${z}<br><b>Ответ:</b> ${d.o[i]}</li>`).join('')}</ol></details>` : '';
};
function slovoHtml(q) {
  const znak = q.znak ? chisto(q.z) : `<b class="znak">${q.z ? chisto(q.z) : `<del>${chisto(q.znakEst)}</del>`}</b>`;
  if (q.vid === 'ok') return `${chisto(q.nado)}${znak}`;
  if (q.vid === 'lishnee') return `<del>${chisto(q.est)}</del>`;
  return `${q.est ? `<del>${chisto(q.est)}</del> ` : ''}<b>${chisto(q.nado)}</b>${znak}`;
}
$('proverit').addEventListener('click', () => {
  if (!tekst()) { schet.textContent = 'Сначала впишите текст диктанта.'; svoiPole.focus(); return; }
  if (!pole.value.trim()) { schet.textContent = 'Напишите диктант в поле. Писали в тетради? Нажмите «Показать текст» и сверьте.'; pole.focus(); return; }
  nachali();
  gde = 0; shagi = [];
  stop('Проверено');
  const r = sverit(tekst(), pole.value);
  const vsego = r.bukvy + Math.ceil(r.znaki / 2);
  const itogo = vsego ? `${oshibki(r.bukvy)} в словах, ${r.znaki} в знаках препинания.` : 'Без ошибок!';
  const otm = klass.value === '1' ? 'В первом классе отметок нет: разберите ошибки вместе.' : `За такой диктант обычно ставят «${otmetka(vsego)}»${r.znaki > 1 ? ', две ошибки в знаках считают за одну' : ''}.`;
  itog.hidden = false;
  itog.innerHTML = `<p><b>${itogo[0].toUpperCase()}${itogo.slice(1)}</b> ${otm}</p>${vsego ? `<p class="dik-tekst">${r.ryad.map(slovoHtml).join(' ')}</p><p class="hint">Зачёркнуто то, что написано с ошибкой, цветом показано, как надо.</p>` : ''}${zadaniya()}`;
  itog.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
});
$('pokazat').addEventListener('click', () => {
  if (!tekst()) { svoiPole.focus(); return; }
  gde = 0; shagi = [];
  stop('Текст диктанта');
  itog.hidden = false;
  itog.innerHTML = `<p class="dik-tekst">${chisto(tekst())}</p>${zadaniya()}`;
});

/* ---------- Выбор ---------- */
const imena = (k) => [1, 2, 3, 4].map((c) => { const vse = DIKTANTY.filter((d) => d.k === k && d.c === c); return vse.length ? `<optgroup label="${c} четверть">${vse.map((d) => `<option value="${d.id}">${d.n}, ${d.slov} слов</option>`).join('')}</optgroup>` : ''; }).join('');
function novyy() {
  gde = 0; shagi = [];
  const d = klass.value === 'svoi' ? null : tekushchiy();
  stop(d ? `«${d.n}». Проверяем: ${d.pravilo[0].toLowerCase()}${d.pravilo.slice(1)}` : 'Впишите текст, который задал учитель');
  itog.hidden = true;
  pole.value = '';
}
function smenitKlass(id) {
  const k = klass.value;
  svoi.hidden = k !== 'svoi';
  vybor.closest('label').hidden = k === 'svoi';
  if (k !== 'svoi') { vybor.innerHTML = imena(Number(k)); if (id) vybor.value = id; }
  novyy();
}
klass.addEventListener('change', () => smenitKlass());
vybor.addEventListener('change', novyy);
temp.addEventListener('change', () => { if (!idet) { shagi = []; gde = 0; } });
svoiPole.addEventListener('input', () => { shagi = []; gde = 0; if (idet) stop('Текст изменился, начните сначала'); });
$('zanovo').addEventListener('click', novyy);
document.addEventListener('click', (e) => {
  const s = e.target.closest('a[data-diktant]');
  if (!s) return;
  klass.value = s.dataset.diktant[0];
  smenitKlass(s.dataset.diktant);
});
addEventListener('pagehide', () => stop());
klass.value = document.getElementById('diktant').dataset.klass;
smenitKlass();
estGolos();
if ('speechSynthesis' in window) speechSynthesis.addEventListener?.('voiceschanged', estGolos);

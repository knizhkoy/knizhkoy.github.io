// Конструктор коробок: вид, размеры, узор и надпись → складывание на экране, чертёж в натуральную величину и PDF. Всё в браузере.
import { cm, svgLista, vid } from './engine/razvertki.js';
import { faktyKorobki, KOROBKI, korobkaNaA4, listyKorobki, podpisKorobki, polyaKorobki, rakursKorobki, razmeryKorobki, sobratKorobku } from './engine/korobki.js';
import { savePdf } from './save-pdf.js';
import { skladyvanie } from './skladyvanie.js';
import { goal } from './stats.js';

const form = document.getElementById('korobka');
const [figura, polzunok, slozhit, fakty, polya, itog, prosmotr, note] = ['figura', 't', 'slozhit', 'fakty', 'polya', 'itog', 'listy', 'note'].map((id) => document.getElementById(`razv-${id}`));
const pole = (n) => form.elements.namedItem(n);
const NA_EKRANE = 6; // столько листов большой коробки показываем, остальные будут в файле
let kor;
const scena = skladyvanie(figura, () => { polzunok.value = scena.t * 100; pokazat(); });

const id = () => pole('figura').value;
/** «5,5» из поля → миллиметры; пусто или не число — размер по умолчанию. */
const chislo = (t) => Number(String(t).trim().replace(',', '.')) * 10;
const svoi = () => Object.fromEntries(KOROBKI[id()].polya.map((p) => [p.id, p.vybor ? Number(pole(p.id).value) : chislo(pole(p.id).value)]));

function pokazat() {
  const { t, yaw, pitch } = scena;
  figura.innerHTML = vid(kor, { t, yaw: yaw * Math.max(t, 0.25), pitch: pitch * t, cvet: kor.okras[0] || '#fffdf6', risunki: kor.risunki, nadpisi: kor.nadpisi });
  slozhit.textContent = t > 0.5 ? 'Развернуть' : 'Сложить';
}
const sobrannye = () => listyKorobki(kor, { sRazmerami: pole('razmery').checked, gost: pole('gost').checked });
function chertit() {
  kor = sobratKorobku(id(), svoi(), { uzor: pole('uzor').value, cvet: pole('cvet').value, nadpis: pole('nadpis').value });
  pole('razmery').disabled = Boolean(kor.uzor); // поверх узора цифры не читаются
  const l = sobrannye();
  prosmotr.replaceChildren(...l.slice(0, NA_EKRANE).map((s, i) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${s.W} ${s.H}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', l.length > 1 ? `Лист ${i + 1} из ${l.length}` : `Развёртка: ${podpisKorobki(kor)}`);
    svg.innerHTML = svgLista(s, i);
    return svg;
  }));
  prosmotr.classList.toggle('mnogo', l.length > 1);
  fakty.replaceChildren(...faktyKorobki(kor).map((t) => Object.assign(document.createElement('li'), { textContent: t })));
  const vpisano = svoi();
  const zamechanie = document.createElement('span');
  if (Object.values(vpisano).some((v) => !(v > 0))) zamechanie.textContent = 'Впишите размер числом, например 5 или 7,5. ';
  else if (Object.entries(vpisano).some(([k, v]) => Math.abs(v - kor.r[k]) > 0.01)) zamechanie.textContent = `Размеры бывают от 1 до 60 см. Начерчено: ${podpisKorobki(kor)}. `;
  if (kor.m >= 1) itog.replaceChildren(zamechanie, l.length === 1 ? `Встанет на один лист А4 ${l[0].W > l[0].H ? 'лёжа' : 'стоя'}, в натуральную величину.` : `Нужно два листа А4: на первом ${kor.detali[0].imya}, на втором ${kor.detali[1].imya}.`);
  else {
    const k = Object.assign(document.createElement('button'), { type: 'button', className: 'btn', textContent: 'Уменьшить до А4' });
    k.onclick = umenshit;
    itog.replaceChildren(zamechanie, `Нужно листов А4: ${l.length}. Их склеивают внахлёст и обводят на картоне. `, k);
  }
  pokazat();
}
function umenshit() {
  const m = korobkaNaA4(id(), svoi());
  for (const p of KOROBKI[id()].polya) if (!p.vybor) pole(p.id).value = cm(Math.max(10, Math.floor(kor.r[p.id] * m)), 1);
  chertit();
}
function smenit(r) {
  polya.innerHTML = polyaKorobki(id(), r);
  chertit();
  Object.assign(scena, { yaw: rakursKorobki(kor), pitch: 24, t: 0 });
  scena.dvigat(1);
}
const load = async (imya) => {
  const r = await fetch(new URL(`../fonts/${imya}`, import.meta.url));
  if (!r.ok) throw new Error(imya);
  return new Uint8Array(await r.arrayBuffer());
};
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const knopka = form.querySelector('[type="submit"]');
  knopka.disabled = true;
  note.textContent = '';
  try {
    const [{ razvertkiPdf }, ...shrifty] = await Promise.all([import('./engine/razvertki-pdf.js'), load('PTSans-Regular.ttf'), load('PTSans-Bold.ttf')]);
    const imya = podpisKorobki(kor);
    savePdf(await razvertkiPdf(sobrannye(), shrifty, imya), `${imya}.pdf`, form);
    goal('download', { mode: 'korobka', kind: id() });
  } catch (err) {
    console.error(err);
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и нажмите ещё раз.';
  } finally {
    knopka.disabled = false;
  }
});
form.addEventListener('input', (e) => {
  if (e.target === polzunok) { scena.stoy(); scena.t = polzunok.value / 100; pokazat(); return; }
  if (e.target.name === 'figura') { smenit(); return; }
  chertit();
});
slozhit.onclick = () => scena.dvigat(scena.t > 0.5 ? 0 : 1);

/** «f=samosbor&a=20&b=15&h=5»: вид и размеры в сантиметрах. Так открывают и ссылка на страницу, и примеры в тексте. */
function poSsylke(p) {
  const nuzhna = [...form.querySelectorAll('input[name="figura"]')].find((r) => r.value === p.get('f'));
  if (!nuzhna) return false;
  nuzhna.checked = true;
  smenit(razmeryKorobki(nuzhna.value, Object.fromEntries(KOROBKI[nuzhna.value].polya.map((q) => [q.id, q.vybor ? Number(p.get(q.id)) : chislo(p.get(q.id) ?? '')]))));
  return true;
}
document.addEventListener('click', (e) => {
  const ssylka = e.target.closest('[data-korobka]');
  if (ssylka) poSsylke(new URLSearchParams(ssylka.dataset.korobka));
});

// Картинки в выборе: те же коробки, сложенные
for (const r of form.querySelectorAll('input[name="figura"]')) r.parentElement.querySelector('svg').innerHTML = ((k) => vid(k, { yaw: rakursKorobki(k), cvet: '#ffd766', pole: 7 }))(sobratKorobku(r.value, {}));

if (!poSsylke(new URLSearchParams(location.search))) {
  chertit();
  // Первый раз коробка складывается, когда её видно
  new IntersectionObserver((l, o) => { if (l.some((q) => q.isIntersecting)) { o.disconnect(); scena.dvigat(1); } }, { threshold: 0.4 }).observe(figura);
}

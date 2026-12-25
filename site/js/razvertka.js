// Конструктор развёрток: фигура и размеры → складывание на экране, чертёж в натуральную величину и PDF. Всё считается в браузере.
import { cm, FIGURY, listy, podListA4, podpis, polyaHtml, rakurs, razmery, sobrat, svgLista, svoystva, vid } from './engine/razvertki.js';
import { savePdf } from './save-pdf.js';
import { skladyvanie } from './skladyvanie.js';
import { goal } from './stats.js';

const form = document.getElementById('razvertka');
const [figura, polzunok, slozhit, fakty, polya, itog, prosmotr, note] = ['figura', 't', 'slozhit', 'fakty', 'polya', 'itog', 'listy', 'note'].map((id) => document.getElementById(`razv-${id}`));
const pole = (n) => form.elements.namedItem(n);
const TSVETA = { '': ['', '#fff0b8'], zh: ['#fff3b0', '#ffd200'], g: ['#d6efff', '#6cc8ff'], z: ['#def3cf', '#8ed16f'], r: ['#ffdcec', '#ff8fc0'] };
const NA_EKRANE = 6; // столько листов большого чертежа показываем, остальные будут в файле
let net;
const scena = skladyvanie(figura, () => { polzunok.value = scena.t * 100; pokazat(); });

const id = () => pole('figura').value;
/** «5,5» из поля → миллиметры; пусто или не число — размер по умолчанию. */
const chislo = (t) => Number(String(t).trim().replace(',', '.')) * 10;
const svoi = () => Object.fromEntries(FIGURY[id()].polya.map((p) => [p.id, p.uglov ? Number(pole(p.id).value) : chislo(pole(p.id).value)]));
/** Дно: галочка на странице про конус, список «два, одно, ни одного» на странице про цилиндр. */
const dno = () => { const p = pole('dno'); return p?.type === 'checkbox' ? p.checked : { niz: 'niz', net: false }[p?.value] ?? true; };
const nastroyki = () => ({ sKlapanami: pole('klapany').checked, variant: Number(pole('variant')?.value ?? 0), dno: dno() });

function pokazat() {
  const { t, yaw, pitch } = scena;
  // Лист виден прямо, а чем ближе к фигуре, тем больше поворот
  figura.innerHTML = vid(net, { t, yaw: yaw * Math.max(t, 0.25), pitch: pitch * t, cvet: TSVETA[pole('cvet').value][1] });
  slozhit.textContent = t > 0.5 ? 'Развернуть' : 'Сложить';
}
const sobrannye = () => listy(net.chert, { cvet: TSVETA[pole('cvet').value][0], sRazmerami: pole('razmery').checked, sNomerami: pole('nomera').checked && !pole('nomera').disabled, podpis: podpis(net) });
function chertit() {
  net = sobrat(id(), svoi(), nastroyki());
  pole('nomera').disabled = Boolean(net.gladko) || !pole('klapany').checked;
  if (pole('dno')) pole('dno').closest('label').hidden = !net.gladko;
  const l = sobrannye();
  prosmotr.replaceChildren(...l.slice(0, NA_EKRANE).map((s, i) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${s.W} ${s.H}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', l.length > 1 ? `Лист ${i + 1} из ${l.length}` : `Развёртка: ${podpis(net)}`);
    svg.innerHTML = svgLista(s, i);
    return svg;
  }));
  prosmotr.classList.toggle('mnogo', l.length > 1);
  fakty.replaceChildren(...svoystva(net).map((t) => Object.assign(document.createElement('li'), { textContent: t })));
  // Поле могло получить 0 или слишком много — чертим по ближайшему возможному размеру и говорим об этом
  const vpisano = svoi();
  const inache = FIGURY[id()].polya.filter((p) => !p.uglov && Math.abs(vpisano[p.id] - net.r[p.id]) > 0.01);
  const zamechanie = document.createElement('span');
  const styki = net.chert.bezKlapana ? ` Фигура очень низкая, клапаны поместились не везде. Стыков без клапана: ${net.chert.bezKlapana}, заклейте их полоской бумаги.` : '';
  if (Object.values(vpisano).some((v) => !(v > 0))) zamechanie.textContent = 'Впишите размер числом, например 5 или 7,5. ';
  else if (inache.length && !(inache.length === 2 && Math.abs(vpisano[inache[0].id] - net.r[inache[1].id]) < 0.01)) zamechanie.textContent = `Размеры бывают от 1 до 60 см. Начерчено: ${podpis(net)}. `;
  if (l.length === 1) itog.replaceChildren(zamechanie, `Встанет на один лист А4 ${l[0].W > l[0].H ? 'лёжа' : 'стоя'}, в натуральную величину.${styki}`);
  else {
    const k = Object.assign(document.createElement('button'), { type: 'button', className: 'btn', textContent: 'Уменьшить до одного листа' });
    k.onclick = umenshit;
    itog.replaceChildren(zamechanie, `Нужно листов А4: ${l.length}. Их склеивают внахлёст.${styki} `, k);
  }
  pokazat();
}
function umenshit() {
  const m = podListA4(id(), svoi(), nastroyki());
  for (const p of FIGURY[id()].polya) if (!p.uglov) pole(p.id).value = cm(Math.max(10, Math.floor(net.r[p.id] * m)), 1);
  chertit();
}
function smenit() {
  polya.innerHTML = polyaHtml(id());
  chertit();
  Object.assign(scena, { yaw: rakurs(net), pitch: 24, t: 0 });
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
    const imya = `Развёртка. ${podpis(net)}`.replaceAll(':', ',').replace(/[\\/:*?"<>|\s]+/g, ' ').trim();
    savePdf(await razvertkiPdf(sobrannye(), shrifty, imya), `${imya}.pdf`, form);
    goal('download', { mode: 'razvertka', kind: id() });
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

// «Начертить эту развёртку» под одиннадцатью вариантами куба
document.addEventListener('click', (e) => {
  const ssylka = e.target.closest('[data-variant]');
  if (!ssylka) return;
  form.querySelector('input[value="kub"]').checked = true;
  if (!pole('variant')) polya.innerHTML = polyaHtml('kub');
  pole('variant').value = ssylka.dataset.variant;
  chertit();
  scena.dvigat(1);
});

// Картинки в выборе фигуры: те же тела, сложенные
for (const r of form.querySelectorAll('input[name="figura"]')) r.parentElement.querySelector('svg').innerHTML = ((n) => vid(n, { yaw: rakurs(n), cvet: '#ffd200', pole: 9 }))(sobrat(r.value, {}));

// Ссылка вида ?f=konus&d=7&h=9 открывает нужную фигуру с размерами в сантиметрах
const p = new URLSearchParams(location.search);
const iz = [...form.querySelectorAll('input[name="figura"]')].find((r) => r.value === p.get('f'));
if (iz) {
  iz.checked = true;
  if (p.get('dno') && pole('dno')?.options) pole('dno').value = p.get('dno');
  polya.innerHTML = polyaHtml(iz.value, razmery(iz.value, Object.fromEntries(FIGURY[iz.value].polya.map((q) => [q.id, q.uglov ? p.get(q.id) : chislo(p.get(q.id) ?? '')]))));
}
chertit();
// Первый раз фигура складывается, когда её видно
new IntersectionObserver((l, o) => { if (l.some((q) => q.isIntersecting)) { o.disconnect(); scena.dvigat(1); } }, { threshold: 0.4 }).observe(figura);

// Страницы «Задания по русскому языку, 1–4 класс»: набор, проверка, что решено, PDF.
import { VIDY, BUKVY, proveritOtvet, skl, vybratNabor, zadaniya } from './engine/ruszad.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { shrift } from './engine/holst.js';

const root = document.getElementById('ruszad');
const g = Number(root.dataset.klass);
const el = (id) => document.getElementById(`xq-${id}`);
const uzel = (tag, klass, tekst) => {
  const n = document.createElement(tag);
  if (klass) n.className = klass;
  if (tekst !== undefined) n.textContent = tekst;
  return n;
};
const KEY = `ruszad-${g}`;
const vse = zadaniya(g);
const izvestnye = new Set(vse.map((z) => z.id));

/** Что решено: 1 – верно, 0 – с ошибкой, 2 – свой ответ сравнили с образцом. */
let resheno = {};
try {
  for (const [id, v] of Object.entries(JSON.parse(localStorage.getItem(KEY)) ?? {})) if (izvestnye.has(id) && [0, 1, 2].includes(v)) resheno[id] = v;
} catch { /* память устройства закрыта */ }
const sohranit = () => { try { localStorage.setItem(KEY, JSON.stringify(resheno)); } catch { /* без сохранения */ } };

let partiya = 1;
let nabor = [];
const seychas = new Map();

const itog = () => {
  const verno = [...seychas.values()].filter((x) => x === 1).length;
  const vsego = Object.keys(resheno).length;
  const vernoVsego = Object.values(resheno).filter((x) => x === 1).length;
  el('itog').textContent = `В этом наборе отвечено: ${seychas.size} из ${nabor.length}, верно: ${verno}. На этом устройстве решено ${vsego} ${skl(vsego, 'задание', 'задания', 'заданий')} из ${vse.length}, верно: ${vernoVsego}.`;
};

function otvetit(i, otvet) {
  const z = nabor[i];
  if (seychas.has(z.id)) return;
  schitaem('ruszad');
  const r = proveritOtvet(z, otvet);
  const razbor = el(`r-${i}`);
  razbor.replaceChildren();
  razbor.hidden = false;
  if (r.pusto) { razbor.append(uzel('p', '', 'Сначала напишите ответ.')); return; }
  const st = r.open ? 2 : r.ok ? 1 : 0;
  seychas.set(z.id, st);
  resheno[z.id] = st;
  sohranit();
  const kart = el(`k-${i}`);
  kart.classList.add(st === 0 ? 'ruzd-net' : 'ruzd-da');
  const p = uzel('p');
  p.append(uzel('b', '', r.open ? 'Сравните с образцом: ' : r.ok ? 'Верно! ' : 'Неверно. Правильный ответ: '));
  if (r.open || !r.ok) p.append(uzel('span', '', r.vernoText));
  if (p.textContent !== 'Верно! ' || r.ok) razbor.append(p);
  razbor.append(uzel('p', '', (r.open ? 'На что смотреть. ' : '') + r.razbor));
  for (const b of kart.querySelectorAll('.ruzd-opt, .ruzd-chk, input')) b.disabled = true;
  if (z.v) {
    el(`v-${i}-${z.a}`).classList.add('ruzd-verno');
    if (!r.ok) el(`v-${i}-${otvet}`).classList.add('ruzd-oshibka');
  }
  itog();
}

function karta(z, i) {
  const k = uzel('article', 'ruzd-card');
  k.id = `xq-k-${i}`;
  const meta = uzel('p', 'ruzd-meta');
  meta.append(uzel('span', '', `${i + 1}. ${VIDY[z.vid]}`), uzel('span', '', z.temaNazv + (resheno[z.id] === undefined ? '' : ' · уже решали')));
  k.append(meta, uzel('p', 'ruzd-q', z.q));
  if (z.v) {
    const d = uzel('div', 'ruzd-var');
    z.v.forEach((x, n) => {
      const b = uzel('button', 'btn ruzd-opt', `${BUKVY[n]}) ${x}`);
      b.type = 'button';
      b.id = `xq-v-${i}-${n}`;
      b.addEventListener('click', () => otvetit(i, n));
      d.append(b);
    });
    k.append(d);
  } else {
    const f = uzel('form', 'ruzd-open');
    const l = uzel('label', '', z.tip === 'slova' ? 'Ответ, слова через запятую ' : 'Ответ ');
    const inp = uzel('input');
    Object.assign(inp, { id: `xq-inp-${i}`, type: 'text', maxLength: 160, autocomplete: 'off', spellcheck: false });
    inp.setAttribute('autocapitalize', 'off');
    inp.setAttribute('autocorrect', 'off');
    l.append(inp);
    const b = uzel('button', 'btn ruzd-chk', z.tip === 'svoy' ? 'Показать образец' : 'Проверить');
    b.id = `xq-chk-${i}`;
    f.append(l, b);
    f.addEventListener('submit', (e) => { e.preventDefault(); otvetit(i, inp.value); });
    k.append(f);
  }
  const pod = uzel('details', 'ruzd-hint');
  pod.append(uzel('summary', '', 'Подсказка'), uzel('p', '', z.h));
  const r = uzel('div', 'ruzd-razbor');
  r.id = `xq-r-${i}`;
  r.hidden = true;
  r.setAttribute('role', 'status');
  k.append(pod, r);
  return k;
}

function risovat() {
  nabor = vybratNabor(g, el('tema').value, el('kol').value, el('perem').checked, partiya);
  seychas.clear();
  el('spisok').replaceChildren(...nabor.map(karta));
  itog();
}

for (const id of ['tema', 'kol', 'perem']) el(id).addEventListener('change', () => { schitaem('ruszad'); partiya = 1 + Math.floor(Math.random() * 1e6); risovat(); });
el('sbros').addEventListener('click', () => { schitaem('ruszad'); resheno = {}; sohranit(); risovat(); });

async function pdf(otvety, knopka) {
  schitaem('ruszad');
  const st = el('pdf-stat');
  knopka.disabled = true;
  st.textContent = 'Собираем листы…';
  try {
    const [{ listyPdf }, { savePdf }, { sobratListy }, obych, zhirn] = await Promise.all([import('./engine/list-pdf.js'), import('./save-pdf.js'), import('./engine/ruszad-list.js'), shrift('Regular'), shrift('Bold')]);
    const listy = sobratListy(g, el('tema').value, el('kol').value, otvety, { peremesh: el('perem').checked, partiya });
    const bytes = await listyPdf(listy, [new Uint8Array(obych), new Uint8Array(zhirn)], `Русский язык, ${g} класс: ${otvety ? 'ответы' : 'задания'}`);
    await savePdf(bytes, `russkiy-yazyk-${g}-klass-${otvety ? 'otvety' : 'zadaniya'}.pdf`, knopka);
    st.textContent = otvety ? 'PDF с ответами готов.' : 'PDF с заданиями готов.';
  } catch (e) {
    console.error(e);
    st.textContent = 'Не удалось собрать PDF. Проверьте связь и попробуйте ещё раз.';
  } finally {
    knopka.disabled = false;
  }
}
el('pdf-z').addEventListener('click', (e) => pdf(false, e.currentTarget));
el('pdf-o').addEventListener('click', (e) => pdf(true, e.currentTarget));

risovat();
gotovo('ruszad');

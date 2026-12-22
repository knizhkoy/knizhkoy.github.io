// Семейное древо: имена и фото сразу видны на листе, PDF собирается в браузере. На сервер ничего не уходит.
import { DETEY, drevo, eshche, KTO, NAZVANIE, sostav, vSvg } from './engine/drevo.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('drevo');
const view = document.getElementById('drevo-view');
const spisok = document.getElementById('drevo-lyudi');
const knopki = document.getElementById('drevo-eshche');
const note = document.getElementById('drevo-note');
const val = (n) => form.elements[n].value;
const POLYA = ['skolko', 'stil', 'ramki', 'yazyk', 'nazvanie', 'list'];
const KLYUCH = 'knizhkoy-drevo';

/** Что вписал человек, по id рамки. Снимки — только в памяти страницы. */
let d = { lyudi: {}, ubrany: [], dobavleny: [] };
const snimki = new Map();
/* Имена переживают случайное обновление страницы и пропадают, когда вкладку закрыли */
try {
  const s = JSON.parse(sessionStorage.getItem(KLYUCH));
  if (s) { for (const n of POLYA) if (s[n] !== undefined) form.elements[n].value = s[n]; d = s.d; }
} catch { /* хранилище закрыто — начнём с пустого листа */ }
const zapomnit = () => { try { sessionStorage.setItem(KLYUCH, JSON.stringify({ ...Object.fromEntries(POLYA.map((n) => [n, val(n)])), d })); } catch { /* не беда */ } };

const CHEY = { 'ded-p': 'папин папа', 'bab-p': 'папина мама', 'ded-m': 'мамин папа', 'bab-m': 'мамина мама' };
const chey = ({ id, pok }) => (pok === 2 ? CHEY[id] : pok === 3 ? `${id.startsWith('praded') ? 'отец' : 'мать'} ${{ 'ded-p': 'папиного папы', 'bab-p': 'папиной мамы', 'ded-m': 'маминого папы', 'bab-m': 'маминой мамы' }[id.replace(/^pra(ded|bab)-/, '')]}` : '');
const vse = () => [...sostav(val('skolko') === '15'), ...d.dobavleny.map((q) => eshche(q.kto, q.id))];
const podpis = (q) => d.lyudi[q.id]?.podpis ?? KTO[val('yazyk')][q.kto];
const naListe = () => vse().filter((q) => !d.ubrany.includes(q.id)).map((q) => ({ ...q, ...d.lyudi[q.id], podpis: podpis(q) }));
const sFoto = () => val('ramki') === 'foto';
const raskladka = () => drevo({ lyudi: naListe(), stil: val('stil'), foto: sFoto(), nazvanie: val('nazvanie') });

/* ---------- Лист на экране ---------- */

function risuj() {
  const { chto, ramki } = raskladka();
  const f = (n) => n.toFixed(1);
  const pustye = sFoto() ? ramki.filter((r) => !snimki.has(r.id)).map((r) => `<text x="${f(r.x)}" y="${f(r.y + 1)}" font-size="${f(Math.min(5, r.r * 0.32))}" text-anchor="middle" style="fill:#9a9a9a">+ фото</text>`).join('') : '';
  const zony = ramki.map((r) => `${r.r ? `<circle data-foto="${r.id}" cx="${f(r.x)}" cy="${f(r.y)}" r="${f(r.r)}" fill="transparent"/>` : ''}<rect data-imya="${r.id}" x="${f(r.pole[0])}" y="${f(r.pole[1])}" width="${f(r.pole[2])}" height="${f(r.pole[3])}" fill="transparent"/>`).join('');
  view.innerHTML = `<svg viewBox="0 0 210 297" role="img" aria-label="Так будет выглядеть лист">${vSvg(chto, (id) => snimki.get(id)?.url)}${pustye}${zony}</svg>`;
  zapomnit();
}
const stroka = (id) => spisok.querySelector(`[data-id="${id}"]`);
view.addEventListener('click', ({ target }) => {
  const { foto, imya } = target.dataset;
  if (foto && snimki.has(foto)) { raskryt(stroka(foto), true); stroka(foto).scrollIntoView({ block: 'center' }); } else if (foto) stroka(foto).querySelector('[type="file"]').click();
  if (imya) stroka(imya).querySelector('[name="imya"]').focus();
});

/* ---------- Список людей ---------- */

const el = (tag, { aria = {}, ...props } = {}, ...deti) => { const e = Object.assign(document.createElement(tag), props); for (const [k, v] of Object.entries(aria)) e.setAttribute(`aria-${k}`, v); e.append(...deti); return e; };
function raskryt(li, da) {
  const b = li.querySelector('.drevo-bolshe');
  li.querySelector('.drevo-dop').hidden = !da;
  b.setAttribute('aria-expanded', da);
  b.textContent = da ? 'скрыть' : 'ещё';
}
function chelovek(q) {
  const kto = [d.lyudi[q.id]?.podpis || KTO.ru[q.kto], chey(q)].filter(Boolean).join(', ');
  const b = d.lyudi[q.id] ?? {};
  const pole = (name, slovo, more) => el('label', {}, slovo, el('input', { name, value: b[name] ?? '', autocomplete: 'off', ...more }));
  const polzunok = (name, slovo, min, max, step) => el('label', { className: 'slide' }, slovo, el('input', { type: 'range', name, min, max, step, value: snimki.get(q.id)?.[name] ?? min }));
  const li = el('li', {},
    el('label', { className: 'drevo-foto' }, el('input', { type: 'file', accept: 'image/*', aria: { label: `Фото: ${kto}` } }), el('span', { textContent: '+ фото' })),
    el('label', { className: 'drevo-imya' }, el('span', { textContent: kto }), el('input', { name: 'imya', value: b.imya ?? '', maxLength: 70, autocomplete: 'off', placeholder: q.pok ? 'Имя и отчество' : 'Имя' })),
    el('button', { type: 'button', className: 'drevo-bolshe', textContent: 'ещё', aria: { expanded: false, label: `Ещё: ${kto}` } }),
    el('div', { className: 'drevo-dop', hidden: true },
      pole('podpis', 'Подпись рамки', { value: podpis(q), maxLength: 24 }),
      pole('gody', 'Годы, если нужны', { maxLength: 20, placeholder: '1985', inputMode: 'text' }),
      el('div', { className: 'drevo-kadr', hidden: true }, polzunok('zoom', 'Приблизить', 1, 4, 0.1), polzunok('left', 'Влево — вправо', 0, 100, 1), polzunok('top', 'Вверх — вниз', 0, 100, 1), el('button', { type: 'button', className: 'btn', name: 'bez-foto', textContent: 'Убрать фото' })),
      el('button', { type: 'button', className: 'btn', name: 'ubrat', textContent: 'Убрать рамку' })));
  li.dataset.id = q.id;
  return li;
}
function pokazatFoto(id) {
  const [li, s] = [stroka(id), snimki.get(id)];
  if (!li) return;
  const k = li.querySelector('.drevo-foto');
  k.classList.toggle('est', !!s);
  k.style.backgroundImage = s ? `url(${s.url})` : '';
  li.querySelector('.drevo-kadr').hidden = !s;
  if (s) for (const n of ['zoom', 'left', 'top']) li.querySelector(`[name="${n}"]`).value = s[n];
}
function spisokZanovo() {
  spisok.replaceChildren(...naListe().sort((a, b) => a.pok - b.pok).map(chelovek));
  for (const id of snimki.keys()) pokazatFoto(id);
  const deti = naListe().filter((q) => q.pok === 0).length;
  const mozhno = ['brat', 'sestra', 'otchim', 'machekha'].filter((k) => (k === 'brat' || k === 'sestra' ? deti < DETEY : !d.dobavleny.some((q) => q.kto === k)));
  const vernut = vse().filter((q) => d.ubrany.includes(q.id));
  const knopka = (data, textContent) => { const b = el('button', { type: 'button', className: 'btn', textContent }); Object.assign(b.dataset, data); return b; };
  knopki.replaceChildren('Добавить: ', ...mozhno.map((k) => knopka({ eshche: k }, KTO.ru[k].toLowerCase())), ...(vernut.length ? [el('br'), 'Вернуть: ', ...vernut.map((q) => knopka({ vernut: q.id }, [KTO.ru[q.kto].toLowerCase(), chey(q)].filter(Boolean).join(', ')))] : []));
  form.classList.toggle('bez-foto', !sFoto());
}
knopki.addEventListener('click', ({ target }) => {
  const { eshche: kto, vernut } = target.dataset;
  if (!kto && !vernut) return;
  let id = vernut;
  if (kto) { id = `${kto}-${Date.now().toString(36)}`; d.dobavleny.push({ kto, id }); } else d.ubrany = d.ubrany.filter((x) => x !== vernut);
  spisokZanovo();
  risuj();
  stroka(id)?.querySelector('[name="imya"]').focus({ preventScroll: true });
});
spisok.addEventListener('click', ({ target }) => {
  const li = target.closest('li');
  if (!li) return;
  const { id } = li.dataset;
  if (target.classList.contains('drevo-bolshe')) return raskryt(li, li.querySelector('.drevo-dop').hidden);
  if (target.name === 'bez-foto') { snimki.delete(id); pokazatFoto(id); return risuj(); }
  if (target.name !== 'ubrat') return;
  if (d.dobavleny.some((q) => q.id === id)) { d.dobavleny = d.dobavleny.filter((q) => q.id !== id); snimki.delete(id); delete d.lyudi[id]; } else d.ubrany.push(id);
  spisokZanovo();
  risuj();
});

/* ---------- Снимки ---------- */

/** Квадрат из снимка: столько точек, сколько попросили. */
function kadr({ holst, zoom, left, top }, px) {
  const a = Math.min(holst.width, holst.height) / zoom;
  const c = el('canvas', { width: px, height: px });
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.fillStyle = '#fff';
  g.fillRect(0, 0, px, px);
  g.drawImage(holst, ((holst.width - a) * left) / 100, ((holst.height - a) * top) / 100, a, a, 0, 0, px, px);
  return c;
}
const obnovit = (s) => { s.url = kadr(s, 320).toDataURL('image/jpeg', 0.86); };
async function vstavit(id, file) {
  note.textContent = '';
  let bmp;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    note.textContent = 'Не получилось открыть этот файл. Если фото с iPhone (HEIC), сохраните его как JPG или сделайте скриншот.';
    note.scrollIntoView({ block: 'center' });
    return;
  }
  const k = Math.min(1, 1500 / Math.max(bmp.width, bmp.height)); // снимок с телефона целиком в памяти не держим
  const holst = el('canvas', { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  holst.getContext('2d').drawImage(bmp, 0, 0, holst.width, holst.height);
  bmp.close();
  const s = { holst, zoom: 1, left: 50, top: holst.height > holst.width ? 25 : 50 }; // на высоком снимке лицо обычно выше середины
  obnovit(s);
  snimki.set(id, s);
  pokazatFoto(id);
  raskryt(stroka(id), true);
  risuj();
}

/* ---------- Ввод ---------- */

spisok.addEventListener('change', ({ target }) => {
  if (target.type !== 'file' || !target.files[0]) return;
  vstavit(target.closest('li').dataset.id, target.files[0]);
  target.value = '';
});
let zhdu;
spisok.addEventListener('input', ({ target }) => {
  const { id } = target.closest('li').dataset;
  if (target.type === 'range') { const s = snimki.get(id); s[target.name] = Number(target.value); obnovit(s); pokazatFoto(id); } else if (target.type !== 'file') (d.lyudi[id] ??= {})[target.name] = target.value;
  cancelAnimationFrame(zhdu);
  zhdu = requestAnimationFrame(risuj);
});
// Enter в поле имени — к следующему человеку, а не сразу скачивать
spisok.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
  e.preventDefault();
  const polya = [...spisok.querySelectorAll('[name="imya"]')];
  polya[polya.indexOf(e.target) + 1]?.focus();
});
for (const n of ['skolko', 'ramki', 'yazyk']) form.elements[n].addEventListener('change', () => {
  if (n === 'yazyk' && Object.values(NAZVANIE).includes(val('nazvanie').trim())) form.elements.nazvanie.value = NAZVANIE[val('yazyk')];
  spisokZanovo();
  risuj();
});
form.elements.stil.addEventListener('change', risuj);
form.elements.nazvanie.addEventListener('input', risuj);
form.elements.list.addEventListener('change', zapomnit);

/* ---------- PDF ---------- */

const load = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url);
  return r.arrayBuffer();
};
async function build(listov) {
  const fonts = new URL('../fonts/', import.meta.url);
  const [{ createDocWithFont, composePoster }, { posterPlans }, L, plain, heavy] = await Promise.all([
    import('./engine/compose.js'),
    import('./engine/layouts.js'),
    import('pdf-lib'),
    load(new URL('PTSans-Regular.ttf', fonts)),
    load(new URL('PTSans-Bold.ttf', fonts)),
  ]);
  const MM = 72 / 25.4;
  const { doc, font, bold } = await createDocWithFont(plain, heavy);
  doc.setTitle(val('nazvanie').trim() || NAZVANIE.ru);
  const page = doc.addPage([210 * MM, 297 * MM]);
  const cvet = (c) => L.rgb(...[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255));
  const slovo = (t, x, y, size, shrift, color) => page.drawText(t, { x: x * MM - shrift.widthOfTextAtSize(t, size * MM) / 2, y: (297 - y) * MM, size: size * MM, font: shrift, color: cvet(color) });
  page.pushOperators(L.setLineJoin(L.LineJoinStyle.Round));
  for (const q of raskladka().chto) {
    if (q.t) slovo(q.t, q.x, q.y, q.size, q.bold ? bold : font, q.color);
    else if (q.d) page.drawSvgPath(q.d, { x: 0, y: 297 * MM, scale: MM, ...(q.fill && { color: cvet(q.fill) }), ...(q.stroke && { borderColor: cvet(q.stroke), borderWidth: q.lw, borderLineCap: L.LineCapStyle.Round }) });
    else if (snimki.has(q.foto)) {
      const s = snimki.get(q.foto);
      const px = Math.min(900, Math.round(Math.min(s.holst.width, s.holst.height) / s.zoom));
      const jpg = await new Promise((ok) => kadr(s, px).toBlob(ok, 'image/jpeg', 0.9));
      const img = await doc.embedJpg(await jpg.arrayBuffer());
      const [x, y, r] = [q.x * MM, (297 - q.y) * MM, q.r * MM];
      const k = r * 0.5523;
      page.pushOperators(L.pushGraphicsState(), L.moveTo(x - r, y), L.appendBezierCurve(x - r, y + k, x - k, y + r, x, y + r), L.appendBezierCurve(x + k, y + r, x + r, y + k, x + r, y), L.appendBezierCurve(x + r, y - k, x + k, y - r, x, y - r), L.appendBezierCurve(x - k, y - r, x - r, y - k, x - r, y), L.closePath(), L.clip(), L.endPath());
      page.drawImage(img, { x: x - r, y: y - r, width: 2 * r, height: 2 * r });
      page.pushOperators(L.popGraphicsState());
    }
  }
  slovo('книжкой.рф', 190, 289.6, 3, font, '#777777');
  const bytes = await doc.save();
  return listov > 1 ? (await composePoster(bytes, posterPlans(210, 297).find((p) => p.sheetCount === listov))).bytes : bytes;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  note.textContent = '';
  try {
    const listov = Number(val('list'));
    const lyudi = naListe();
    const name = (val('nazvanie').trim() || NAZVANIE.ru).replace(/[\\/:*?"<>|]/g, ' ');
    savePdf(await build(listov), `${name}.pdf`, form);
    // Имена в статистику не передаём — только что было на листе
    goal('download', { mode: 'drevo', kind: sFoto() && lyudi.some((q) => snimki.has(q.id)) ? 'foto' : lyudi.some((q) => q.imya?.trim()) ? 'imena' : 'pustoy', pages: listov });
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});

spisokZanovo();
risuj();

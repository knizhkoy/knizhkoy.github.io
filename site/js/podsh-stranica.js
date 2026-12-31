// Страница «Подготовка к школе»: конструктор набора листов и список умений.
// Контейнер: #podsh, приставка id: ph-, приставка классов: pdsh-.
import { proveritGotovnost, sklonenie, sobratNabor } from './engine/podsh.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { shrift } from './engine/holst.js';
import { vSvg } from './engine/list.js';
import { savePdf } from './save-pdf.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const kartinka = (k) => new URL(`../shablony/zagadki/kartinki/${k}.webp`, import.meta.url).href;
const stili = (s) => s.replace(/text-anchor="(\w+)" font-weight="(\d+)" fill="([^"]+)"/g, 'style="text-anchor:$1;font-weight:$2;fill:$3"');
const listSvg = (H, nazv) => `<svg class="pdsh-svg-list" viewBox="0 0 210 297" role="img" aria-label="${esc(nazv)}">${H.pics
  .map((q) => `<image href="${kartinka(q.k)}" x="${q.x}" y="${q.y}" width="${q.w}" height="${q.w}"/>`)
  .join('')}${stili(vSvg(H.parts))}</svg>`;

const jpegi = new Map();
/** Картинку webp превратить в JPEG на белом: только такие берёт PDF. */
function jpeg(k) {
  if (!jpegi.has(k)) {
    jpegi.set(k, (async () => {
      const img = new Image();
      img.src = kartinka(k);
      await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width: 300, height: 300 });
      const g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, 300, 300);
      g.drawImage(img, 0, 0, 300, 300);
      const blob = await new Promise((ok, net) => c.toBlob((b) => (b ? ok(b) : net(new Error('картинка'))), 'image/jpeg', 0.82));
      return new Uint8Array(await blob.arrayBuffer());
    })());
    jpegi.get(k).catch(() => jpegi.delete(k));
  }
  return jpegi.get(k);
}

const root = document.getElementById('podsh');
if (root) {
  const $ = (id) => document.getElementById(id);
  const selVozrast = $('ph-vozrast');
  const selRazdel = $('ph-razdel');
  const chkOtvety = $('ph-s-otvetami');
  const btnNew = $('ph-novyy');
  const btnPdf = $('ph-pdf');
  const boxStatus = $('ph-status');
  const det = $('ph-otvety-blok');

  let nomer = 1;
  let nabor = [];

  const otvetyNaEkran = () => {
    $('ph-otvety').innerHTML = det.open ? nabor.filter((q) => q.otvety).map((q) => listSvg(q.otvety, 'Ответы к листу')).join('') : '';
  };

  function render() {
    nabor = sobratNabor(selRazdel.value, selVozrast.value, nomer);
    $('ph-preview').innerHTML = nabor.map((q, i) => listSvg(q.list, `Лист ${i + 1} из набора`)).join('');
    otvetyNaEkran();
    boxStatus.textContent = `Набор готов: ${sklonenie(nabor.length, ['лист', 'листа', 'листов'])} (номер партии ${nomer}).`;
  }

  function renderGotovnost() {
    const answers = {};
    root.querySelectorAll('input[type="radio"][name^="ph-g"]:checked').forEach((el) => {
      answers[el.name.slice(3)] = el.value;
    });
    const res = proveritGotovnost(answers);
    const stroki = res.otmecheno
      ? `<ul class="pdsh-itog-spisok">${res.itogi
        .map((it) => `<li><strong>${esc(it.title)}:</strong> ${esc(it.status)}${it.listy.length ? ` – листы ${it.listy.map((id, i) => `<a href="podgotovka-k-shkole-${id}.pdf" download>${i + 1}</a>`).join(' и ')}` : ''}.</li>`)
        .join('')}</ul>`
      : '';
    $('ph-gotov-itog').innerHTML = `<p><strong>${esc(res.sovet)}</strong></p>${stroki}<p class="hint">${esc(res.pometka)}</p>`;
  }

  async function skachat() {
    schitaem('podsh');
    btnPdf.disabled = true;
    boxStatus.textContent = 'Собираем PDF…';
    try {
      const listy = [...nabor.map((q) => q.list), ...(chkOtvety.checked ? nabor.map((q) => q.otvety).filter(Boolean) : [])];
      const fony = await Promise.all(listy.map((H) => Promise.all(H.pics.map(async (q) => ({ jpg: await jpeg(q.k), x: q.x, y: q.y, w: q.w, h: q.w })))));
      const [{ listyPdf }, reg, bold] = await Promise.all([import('./engine/list-pdf.js'), shrift('Regular'), shrift('Bold')]);
      const bytes = await listyPdf(listy.map((H) => H.parts), [reg, bold], 'Подготовка к школе', fony);
      savePdf(bytes, `podgotovka-k-shkole-${selRazdel.value}-${selVozrast.value}-${nomer}.pdf`, btnPdf);
      boxStatus.textContent = 'Готово! PDF сохранён.';
    } catch (e) {
      boxStatus.textContent = 'Не получилось собрать PDF. Проверьте интернет и попробуйте ещё раз.';
      console.error(e);
    } finally {
      btnPdf.disabled = false;
    }
  }

  for (const el of [selVozrast, selRazdel]) {
    el.addEventListener('change', () => {
      schitaem('podsh');
      nomer = 1;
      render();
    });
  }
  btnNew.addEventListener('click', () => {
    schitaem('podsh');
    nomer += 1;
    render();
  });
  btnPdf.addEventListener('click', skachat);
  det.addEventListener('toggle', otvetyNaEkran);
  root.querySelectorAll('input[type="radio"][name^="ph-g"]').forEach((el) => {
    el.addEventListener('change', () => {
      schitaem('podsh');
      renderGotovnost();
    });
  });

  render();
  renderGotovnost();
  gotovo('podsh');
}

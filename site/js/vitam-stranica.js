// Интерактивная часть страницы «Витамины»: помощник по витамину, обратный поиск по 60 продуктам, тренажёр.
import {
  VITAMINY,
  PRODUKTY,
  TEMY_TREN,
  naytiVitamin,
  vitaminyVProdukte,
  produktySVitaminom,
  naytiProduktPoNazvaniyu,
  vzyatVoprosy,
  variantyVoprosa,
} from './engine/vitam.js';
import { trenazher } from './engine/trenazher.js';

let goal = () => {};

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const $ = (id) => document.getElementById(id);

function badgeRastv(rastv) {
  const cls = rastv === 'жир' ? 'vt-zhir' : 'vt-voda';
  const txt = rastv === 'жир' ? 'В жирах' : 'В воде';
  return `<span class="vt-badge ${cls}">${txt}</span>`;
}

function renderVitaminCard(v) {
  if (!v) {
    return '<p class="hint">Выберите витамин из списка или нажмите кнопку с буквой.</p>';
  }
  const prods = produktySVitaminom(v.id);
  const prodList = prods.map((p) => esc(p.nazv)).join('; ');
  const bolezn = v.bolezn ? `<p><b>При долгой нехватке:</b> ${esc(v.bolezn)}. ${esc(v.deficit)}</p>` : `<p><b>При нехватке:</b> ${esc(v.deficit)}</p>`;
  return (
    `<p class="sk-itogo"><b>Витамин ${esc(v.imya)}</b> <span>(${esc(v.drugie)})</span> ${badgeRastv(v.rastv)}</p>` +
    `<p><b>Зачем нужен:</b> ${esc(v.zachem)}</p>` +
    `<p><b>Где содержится:</b> ${esc(v.produkty)}.</p>` +
    (prodList ? `<p><b>В нашем списке продуктов (${prods.length}):</b> ${prodList}.</p>` : '') +
    bolezn +
    `<p><b>При готовке:</b> ${esc(v.gotovka)}</p>` +
    `<p class="vt-vrach">Что принимать, решает врач.</p>`
  );
}

function renderProduktCard(prodId) {
  const res = vitaminyVProdukte(prodId);
  if (!res) {
    return '<p class="hint">Выберите продукт из списка, чтобы увидеть витамины в нём.</p>';
  }
  const { produkt, vitaminy } = res;
  const chips = vitaminy
    .map((v) => {
      const cls = v.rastv === 'жир' ? 'vt-chip-zh' : 'vt-chip-v';
      return `<span class="vt-chip ${cls}">${esc(v.imya)} – ${esc(v.drugie)}</span>`;
    })
    .join('');
  return (
    `<p class="sk-itogo"><b>${esc(produkt.nazv)}</b> <span>(${esc(produkt.gruppa)})</span></p>` +
    `<p>Основные витамины в этом продукте:</p>` +
    `<div class="vt-chips">${chips}</div>` +
    `<p class="hint">Синяя рамка – водорастворимые; жёлтая – жирорастворимые.</p>`
  );
}

function init(root) {
  const btnVit = VITAMINY.map(
    (v) => `<button type="button" class="btn" data-vit="${esc(v.id)}">${esc(v.imya)}</button>`
  ).join('');
  const optVit = VITAMINY.map(
    (v) => `<option value="${esc(v.id)}">${esc(v.imya)} – ${esc(v.drugie)}</option>`
  ).join('');
  const optProd = PRODUKTY.map(
    (p) => `<option value="${esc(p.id)}">${esc(p.nazv)} (${esc(p.gruppa)})</option>`
  ).join('');
  const optTema = TEMY_TREN.map(
    ([k, t]) => `<option value="${esc(k)}">${esc(t)}</option>`
  ).join('');

  const pomHtml =
    `<div class="sostav">` +
    `<div class="vt-knopki-vit" id="vt-knopki" role="group" aria-label="Выбор витамина">${btnVit}</div>` +
    `<label for="vt-vit">Или выберите из списка<select id="vt-vit">${optVit}</select></label>` +
    `<div id="vt-otvet" class="sostav-otvet" role="status"></div>` +
    `</div>`;

  const obrHtml =
    `<div class="sostav">` +
    `<div class="sostav-vybor">` +
    `<label for="vt-poisk">Фильтр по названию<input id="vt-poisk" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="40" placeholder="Например: морковь, рыба, сыр"></label>` +
    `<label for="vt-prod">Продукт<select id="vt-prod">${optProd}</select></label>` +
    `</div>` +
    `<div id="vt-prod-otvet" class="sostav-otvet" role="status"></div>` +
    `</div>`;

  const trHtml =
    `<div class="sostav">` +
    `<div class="sostav-vybor">` +
    `<label for="tr-tema">Тема<select id="tr-tema">${optTema}</select></label>` +
    `<label for="tr-skolko">Сколько вопросов<select id="tr-skolko"><option value="5">5</option><option value="10" selected>10</option><option value="15">15</option></select></label>` +
    `</div>` +
    `<p id="tr-schet" role="status"></p>` +
    `<div id="tr-pole"></div>` +
    `<p id="tr-vopros"></p>` +
    `<div id="tr-varianty" role="group" aria-label="Варианты ответа"></div>` +
    `<p id="tr-otvet" role="status"></p>` +
    `<div id="tr-itog" class="sostav-otvet" hidden></div>` +
    `<p class="sostav-knopki" id="tr-knopki"></p>` +
    `</div>`;

  if ($('vt-box-pom') && $('vt-box-obr') && $('vt-box-tr')) {
    $('vt-box-pom').innerHTML = pomHtml;
    $('vt-box-obr').innerHTML = obrHtml;
    $('vt-box-tr').innerHTML = trHtml;
  } else {
    root.innerHTML =
      `<h2 id="pomoshchnik">Помощник по витаминам</h2>${pomHtml}` +
      `<h2 id="obratnyy">Обратный поиск: выберите продукт</h2>${obrHtml}` +
      `<h2 id="trenazher">Проверьте себя</h2>${trHtml}`;
  }

  root.classList.add('ym-hide-content');

  let started = false;
  const nachali = () => {
    if (!started) {
      started = true;
      goal('play', { igra: 'vitaminy' });
    }
  };

  function pokazatVitamin(id, count = true) {
    const v = naytiVitamin(id);
    $('vt-vit').value = v ? v.id : 'A';
    $('vt-otvet').innerHTML = renderVitaminCard(v);
    for (const b of $('vt-knopki').querySelectorAll('button')) {
      b.classList.toggle('vt-akt', b.dataset.vit === $('vt-vit').value);
    }
    if (count) nachali();
  }

  $('vt-knopki').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-vit]');
    if (b) pokazatVitamin(b.dataset.vit);
  });
  $('vt-vit').addEventListener('change', (e) => pokazatVitamin(e.target.value));

  function obnovitSpisokProd() {
    const zapros = $('vt-poisk').value;
    const spisok = naytiProduktPoNazvaniyu(zapros);
    const sel = $('vt-prod');
    if (!spisok.length) {
      sel.innerHTML = '<option value="">Ничего не найдено</option>';
      $('vt-prod-otvet').innerHTML = '<p class="hint">Такого продукта нет в списке. Попробуйте другое слово, например «рыба», «капуста» или «орех».</p>';
      return;
    }
    const oldVal = sel.value;
    sel.innerHTML = spisok
      .map((p) => `<option value="${esc(p.id)}">${esc(p.nazv)} (${esc(p.gruppa)})</option>`)
      .join('');
    const nextVal = spisok.some((p) => p.id === oldVal) ? oldVal : spisok[0].id;
    sel.value = nextVal;
    $('vt-prod-otvet').innerHTML = renderProduktCard(nextVal);
  }

  $('vt-poisk').addEventListener('input', () => {
    nachali();
    obnovitSpisokProd();
  });
  $('vt-prod').addEventListener('change', (e) => {
    nachali();
    $('vt-prod-otvet').innerHTML = renderProduktCard(e.target.value);
  });

  // Сразу показываем первый витамин и первый продукт при открытии.
  pokazatVitamin('A', false);
  $('vt-prod-otvet').innerHTML = renderProduktCard(PRODUKTY[0].id);

  const tr = trenazher({
    vzyat: () => vzyatVoprosy($('tr-tema').value, Number($('tr-skolko').value)),
    shag: ({ q, k }) =>
      k
        ? null
        : {
            pole: `<p class="mt-usl">${esc(q.vopros)}</p>`,
            vopros: 'Выберите верный ответ:',
            v: variantyVoprosa(q).map((o) => ({ t: esc(o.t), verno: o.verno, h: esc(o.h) })),
          },
    karta: (q) =>
      `<p><b>Ответ:</b> ${esc(q.verno)}.</p><p class="hint">${esc(q.poyasn)}</p>`,
    imya: (q) => `${esc(q.vopros)} <b>${esc(q.verno)}</b>`,
    nachali,
  });

  for (const id of ['tr-tema', 'tr-skolko']) {
    $(id).addEventListener('change', () => tr());
  }

  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  const root = $('vitam');
  if (root) {
    import('./stats.js')
      .then((m) => {
        goal = m.goal;
      })
      .catch(() => {})
      .finally(() => init(root));
  }
}

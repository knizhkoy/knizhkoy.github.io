// Страница «Знаки зодиака»: помощник по дате, помощник по году рождения (восточный календарь) и тренажёр.
import {
  MESYACY,
  peremeshat,
  simvolSvg,
  sozvezdieSvg,
  voprosyZodiak,
  vostochnyyPoGodu,
  znakPoDate,
} from './engine/zodiak.js';
import { trenazher } from './engine/trenazher.js';

let goal = () => {};

const $ = (id) => document.getElementById(id);

function zapolnitDni(selDen, mesyac, tekushchiy) {
  const m = Number(mesyac) || 1;
  const maxD = MESYACY[m - 1][3];
  const d = Math.min(Math.max(1, Number(tekushchiy) || 1), maxD);
  selDen.innerHTML = Array.from({ length: maxD }, (_, i) => {
    const n = i + 1;
    return `<option value="${n}"${n === d ? ' selected' : ''}>${n}</option>`;
  }).join('');
  return d;
}

function pokazatZnak(den, mesyac, box) {
  const r = znakPoDate(den, mesyac);
  if (!r.ok) {
    box.innerHTML = `<p class="hint">${r.oshibka}</p>`;
    return;
  }
  const { znak: z, stihiya: st, data } = r;
  box.innerHTML =
    `<div class="zd-kart">` +
    `<div class="zd-kart-pic" style="color:${st.cvet}">${simvolSvg(z, 64, st.cvet, 7.5)}</div>` +
    `<div class="zd-kart-body">` +
    `<p class="sk-itogo"><span>${data} –</span> <b>${z.imya}</b> <span>(№ ${z.n})</span></p>` +
    `<p class="zd-meta">Даты: ${z.daty}. Стихия: <b>${st.nazv}</b>.</p>` +
    `<p class="zd-meta">Созвездие: <b>${z.sozv}</b> (${z.lat}). Вечером в средней полосе лучше видно: ${z.vidno}.</p>` +
    `</div>` +
    `<div class="zd-kart-sozv">${sozvezdieSvg(z, 112, 88)}</div>` +
    `</div>`;
}

function pokazatVostok(god, mesyac, den, box, blokDaty) {
  const s = String(god ?? '').trim();
  const r = vostochnyyPoGodu(s, mesyac, den);
  if (!r.ok) {
    if (blokDaty) blokDaty.hidden = true;
    box.innerHTML = `<p class="hint">${r.oshibka}</p>`;
    return;
  }
  if (blokDaty) blokDaty.hidden = !r.vTablice;

  const utoch = r.utochneno
    ? r.doKng
      ? `Вы выбрали дату до ${r.kngData} ${r.god}, поэтому год по восточному календарю ещё ${r.kalendGod}.`
      : `Вы выбрали дату начиная с ${r.kngData} ${r.god}, поэтому наступил год ${r.god}.`
    : r.vTablice
      ? `В ${r.god} году восточный Новый год приходится на ${r.kngData}. Если день рождения в январе или феврале, выберите месяц и число выше.`
      : 'Для лет вне таблицы 1950–2035 показан знак основной части года (после начала февраля).';

  box.innerHTML =
    `<p class="sk-itogo"><span>${r.kalendGod} год –</span> <b>${r.zhivotnoe}</b> <span>(${r.stihiya}, ${r.cvet.toLowerCase()} цвет)</span></p>` +
    `<p class="zd-meta">Порядковый номер в 12-летнем цикле: ${r.nomer} из 12.</p>` +
    `<p class="hint">${utoch}</p>`;
}

function init(root) {
  let nachaliFlag = false;
  const nachali = () => {
    if (!nachaliFlag) {
      nachaliFlag = true;
      goal('play', { igra: 'zodiak' });
    }
  };

  // 1. Помощник по дню и месяцу
  const selD = $('zd-den');
  const selM = $('zd-mesyac');
  const boxZ = $('zd-otvet');
  if (selD && selM && boxZ) {
    const obnovit = (tiho) => {
      const d = zapolnitDni(selD, selM.value, selD.value);
      pokazatZnak(d, selM.value, boxZ);
      if (!tiho) nachali();
    };
    selM.addEventListener('change', () => obnovit(false));
    selD.addEventListener('change', () => {
      pokazatZnak(selD.value, selM.value, boxZ);
      nachali();
    });
    obnovit(true);
  }

  // 2. Помощник по году рождения (восточный календарь)
  const inpG = $('zd-god');
  const blokD = $('zd-g-dop');
  const selGM = $('zd-g-mesyac');
  const selGD = $('zd-g-den');
  const boxG = $('zd-g-otvet');
  if (inpG && boxG) {
    const obnovitG = (tiho) => {
      const m = selGM ? selGM.value : '';
      const d = selGD && m ? zapolnitDni(selGD, m, selGD.value) : '';
      if (selGD) selGD.disabled = !m;
      pokazatVostok(inpG.value, m, d, boxG, blokD);
      if (!tiho) nachali();
    };
    inpG.addEventListener('input', () => obnovitG(false));
    if (selGM) selGM.addEventListener('change', () => obnovitG(false));
    if (selGD) selGD.addEventListener('change', () => obnovitG(false));
    obnovitG(true);
  }

  // 3. Тренажёр «Проверь себя» (72 вопроса, без показа процентов)
  const trNabor = $('tr-nabor');
  const trSkolko = $('tr-skolko');
  if ($('tr-schet') && trNabor && trSkolko) {
    const bank = voprosyZodiak();
    const vybrat = () => {
      const tip = trNabor.value;
      const skolko = Number(trSkolko.value) || 6;
      const pool = tip === 'vse' ? bank : bank.filter((q) => q.tip === tip);
      return peremeshat(pool).slice(0, Math.min(skolko, pool.length));
    };
    const tr = trenazher({
      vzyat: vybrat,
      shag: ({ q, k }) => {
        if (k) return null;
        return {
          pole: q.pokaz,
          vopros: q.vopros,
          v: peremeshat(q.varianty).map((t) => ({
            t,
            verno: t === q.verno,
            h: q.podskazka,
          })),
        };
      },
      karta: (q) => `<p>${q.razbor}</p>`,
      imya: (q) => `${q.vopros} Ответ: <b>${q.verno}</b>`,
      nachali,
    });
    trNabor.addEventListener('change', () => { nachali(); tr(); });
    trSkolko.addEventListener('change', () => { nachali(); tr(); });
  }

  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  const root = $('zodiak');
  if (root) {
    import('./stats.js')
      .then((m) => { goal = m.goal; })
      .catch(() => {})
      .finally(() => init(root));
  }
}

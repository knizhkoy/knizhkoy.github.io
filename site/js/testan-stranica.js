// Интерактивная страница «Тесты по английскому языку»: определение уровня, тренировка по теме, контрольная PDF, неправильные глаголы.
import {
  BANK,
  GLAGOLY,
  esc,
  kontrolnayaListy,
  nachatUroven,
  nazvanieTemy,
  ocenitUroven,
  ocenkaSlovom,
  otvetUroven,
  peremeshat,
  podborVoprosov,
  proveritGlagol,
  sledUrovenVopros,
  sobratKontrolnuyu,
  tekstDlyaVoprosa,
} from './engine/testan.js';

let goal = () => {};
const $ = (id) => document.getElementById(id);

function renderFraza(v) {
  const txt = tekstDlyaVoprosa(v);
  let html = '';
  if (txt) {
    html += `<div class="testan-tekst"><b>${esc(txt.zag)}</b><br>${esc(txt.txt)}</div>`;
  }
  if (v.f && v.t !== 'reading') {
    const f = esc(v.f).replace(/___/g, '<mark>___</mark>');
    html += `<p class="mr-fraza">${f}</p>`;
  }
  return html;
}

function initUroven(nachali) {
  const box = $('ta-ur-pole');
  const btnStart = $('ta-ur-start');
  const meta = $('ta-ur-meta');
  if (!box || !btnStart) return;

  let sost = nachatUroven(30);
  let tek = sledUrovenVopros(sost, BANK);
  let otvechen = false;

  const risuj = () => {
    if (!tek) {
      const it = ocenitUroven(sost);
      meta.textContent = `Готово: ${it.verno} из ${it.vsego}`;
      const povt = it.povtorit.length
        ? `<p>Стоит повторить:</p><ul>${it.povtorit.map((x) => `<li>${esc(x.nazv)} – ошибок: ${x.oshibok}</li>`).join('')}</ul>`
        : '<p>Ошибок по темам не осталось.</p>';
      box.innerHTML =
        `<div class="testan-uroven">Примерный уровень: <b>${esc(it.kod)}</b> (${esc(it.imya)})<p>${esc(it.opis)}</p><p class="hint">${esc(it.poyasnenie)}</p></div>` +
        `<p>Верных ответов: ${it.verno} из ${it.vsego}.</p>${povt}` +
        '<p><button type="button" class="btn primary" id="ta-ur-again">Пройти заново</button></p>';
      $('ta-ur-again')?.addEventListener('click', () => {
        sost = nachatUroven(30);
        tek = sledUrovenVopros(sost, BANK);
        otvechen = false;
        nachali();
        risuj();
      });
      return;
    }

    meta.textContent = `Вопрос ${sost.otvety.length + 1} из ${sost.vsego} · ${nazvanieTemy(tek.t)}`;
    box.innerHTML =
      `${renderFraza(tek)}<p>${esc(tek.q)}</p>` +
      `<div class="testan-var">${tek.o.map((opt, i) => `<button type="button" class="btn" data-i="${i}">${esc(opt)}</button>`).join('')}</div>` +
      '<p id="ta-ur-msg" class="sk-itog" role="status"></p>' +
      '<p class="sostav-knopki"><button type="button" class="btn primary" id="ta-ur-next" hidden>Дальше</button></p>';

    otvechen = false;
    box.querySelectorAll('.testan-var button').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (otvechen) return;
        otvechen = true;
        nachali();
        const idx = Number(btn.dataset.i);
        const r = otvetUroven(sost, tek, idx);
        box.querySelectorAll('.testan-var button').forEach((b, bi) => {
          b.disabled = true;
          if (bi === r.pravilnyy) b.classList.add('testan-ok');
          else if (bi === idx && !r.verno) b.classList.add('testan-no');
        });
        const msg = $('ta-ur-msg');
        msg.textContent = r.verno ? `Верно. ${r.poyasnenie}` : `Неверно. ${r.poyasnenie}`;
        msg.className = `sk-itog ${r.verno ? 'da' : 'net'}`;
        $('ta-ur-next').hidden = false;
      });
    });

    $('ta-ur-next')?.addEventListener('click', () => {
      tek = sledUrovenVopros(sost, BANK);
      risuj();
    });
  };

  btnStart.addEventListener('click', () => {
    sost = nachatUroven(30);
    tek = sledUrovenVopros(sost, BANK);
    otvechen = false;
    nachali();
    risuj();
  });

  risuj();
}

function initTrenazher(nachali) {
  const temaEl = $('ta-tr-tema');
  const kolEl = $('ta-tr-kol');
  const srazuEl = $('ta-tr-srazu');
  const startBtn = $('ta-tr-start');
  const timeBtn = $('ta-tr-time');
  const meta = $('ta-tr-meta');
  const box = $('ta-tr-pole');
  if (!temaEl || !box) return;

  let luchshiy = 0; // в памяти текущей сессии
  let ryad = [];
  let pos = 0;
  let verno = 0;
  let oshibki = [];
  let razbory = [];
  let naVremya = false;
  let timer = null;
  let ostalos = 60;

  const stopTimer = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  const pokazItog = () => {
    stopTimer();
    if (verno > luchshiy) luchshiy = verno;
    const oc = ocenkaSlovom(verno, naVremya ? verno + oshibki.length : ryad.length);
    meta.textContent = `Итог: ${verno} из ${naVremya ? verno + oshibki.length : ryad.length} · Лучший за сессию: ${luchshiy}`;
    let html = `<p class="sk-itogo">Верно: <b>${verno}</b></p>`;
    if (!naVremya) html += `<p>Отметка: <b>${oc.otmetka}</b>. ${esc(oc.tekst)}</p>`;
    if (!srazuEl.checked && razbory.length) {
      html += '<details><summary>Разбор ответов</summary><ul>' +
        razbory.map((x) => `<li><b>${esc(x.q)}</b> – ${x.ok ? 'верно' : 'ошибка'}. ${esc(x.e)}</li>`).join('') +
        '</ul></details>';
    }
    if (oshibki.length) {
      html += `<p class="sostav-knopki"><button type="button" class="btn" id="ta-tr-repeat">Повторить ошибки (${oshibki.length})</button></p>`;
    }
    box.innerHTML = html;
    $('ta-tr-repeat')?.addEventListener('click', () => {
      naVremya = false;
      ryad = [...oshibki];
      pos = 0;
      verno = 0;
      oshibki = [];
      razbory = [];
      risuj();
    });
  };

  const risuj = () => {
    if (pos >= ryad.length) {
      if (naVremya) {
        ryad = podborVoprosov(BANK, { tema: temaEl.value, kol: 20 });
        pos = 0;
      } else {
        pokazItog();
        return;
      }
    }
    const v = ryad[pos];
    meta.innerHTML = naVremya
      ? `<span>На время: верно ${verno}</span><span class="testan-tajmer" id="ta-tr-sec">${ostalos} с</span>`
      : `<span>Вопрос ${pos + 1} из ${ryad.length} · ${esc(nazvanieTemy(v.t))}</span><span>Лучший: ${luchshiy}</span>`;
    box.innerHTML =
      `${renderFraza(v)}<p>${esc(v.q)}</p>` +
      `<div class="testan-var">${v.o.map((opt, i) => `<button type="button" class="btn" data-i="${i}">${esc(opt)}</button>`).join('')}</div>` +
      '<p id="ta-tr-msg" class="sk-itog" role="status"></p>' +
      '<p class="sostav-knopki"><button type="button" class="btn primary" id="ta-tr-next" hidden>Дальше</button></p>';

    let done = false;
    box.querySelectorAll('.testan-var button').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (done) return;
        done = true;
        nachali();
        const idx = Number(btn.dataset.i);
        const ok = idx === v.a;
        if (ok) verno++;
        else oshibki.push(v);
        razbory.push({ q: v.f && v.t !== 'reading' ? `${v.q} ${v.f}` : v.q, ok, e: v.e });
        if (naVremya) {
          pos++;
          risuj();
          return;
        }
        box.querySelectorAll('.testan-var button').forEach((b, bi) => {
          b.disabled = true;
          if (bi === v.a && srazuEl.checked) b.classList.add('testan-ok');
          else if (bi === idx && !ok && srazuEl.checked) b.classList.add('testan-no');
        });
        const msg = $('ta-tr-msg');
        if (srazuEl.checked) {
          msg.textContent = ok ? `Верно. ${v.e}` : `Неверно. ${v.e}`;
          msg.className = `sk-itog ${ok ? 'da' : 'net'}`;
        } else {
          msg.textContent = 'Ответ принят.';
          msg.className = 'sk-itog';
        }
        $('ta-tr-next').hidden = false;
      });
    });

    $('ta-tr-next')?.addEventListener('click', () => {
      pos++;
      risuj();
    });
  };

  const zapusk = (vremya = false) => {
    stopTimer();
    naVremya = vremya;
    verno = 0;
    oshibki = [];
    razbory = [];
    pos = 0;
    const kol = vremya ? 20 : Number(kolEl.value) || 10;
    ryad = podborVoprosov(BANK, { tema: temaEl.value, kol });
    if (vremya) {
      ostalos = 60;
      timer = setInterval(() => {
        ostalos--;
        const sEl = $('ta-tr-sec');
        if (sEl) sEl.textContent = `${ostalos} с`;
        if (ostalos <= 0) pokazItog();
      }, 1000);
    }
    risuj();
  };

  startBtn?.addEventListener('click', () => {
    nachali();
    zapusk(false);
  });
  timeBtn?.addEventListener('click', () => {
    nachali();
    zapusk(true);
  });
  zapusk(false);
}

function initKontrolnaya(nachali) {
  const temaEl = $('ta-kr-tema');
  const kolEl = $('ta-kr-kol');
  const varEl = $('ta-kr-var');
  const info = $('ta-kr-info');
  const btn = $('ta-kr-pdf');
  if (!temaEl || !btn) return;

  const obnovit = () => {
    const n = Number(varEl.value) || 2;
    const k = Number(kolEl.value) || 10;
    const slovoVar = n === 1 ? 'вариант' : n < 5 ? 'варианта' : 'вариантов';
    info.textContent = `Будет собрано: ${n} ${slovoVar} по ${k} вопросов, бланк и ключи ответов.`;
  };

  temaEl.addEventListener('change', obnovit);
  kolEl.addEventListener('change', obnovit);
  varEl.addEventListener('change', obnovit);
  obnovit();

  btn.addEventListener('click', async () => {
    btn.disabled = true;
    info.textContent = 'Собираем PDF…';
    nachali();
    try {
      const data = sobratKontrolnuyu(BANK, {
        tema: temaEl.value,
        kol: Number(kolEl.value) || 10,
        variantov: Number(varEl.value) || 2,
      });
      const pages = kontrolnayaListy(data);
      const [{ listyPdf }, { shrift }, { savePdf }] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./engine/holst.js'),
        import('./save-pdf.js'),
      ]);
      const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]);
      const bytes = await listyPdf(pages, [new Uint8Array(reg), new Uint8Array(bold)], 'Контрольная по английскому');
      await savePdf(bytes, 'kontrolnaya-angliyskiy.pdf', btn);
      goal('download', { mode: 'testan-kontrolnaya', pages: pages.length });
      obnovit();
    } catch {
      info.textContent = 'Не получилось собрать PDF. Попробуйте ещё раз.';
    } finally {
      btn.disabled = false;
    }
  });
}

function initGlagoly(nachali) {
  const pokaz = $('ta-gl-slovo');
  const v2El = $('ta-gl-v2');
  const v3El = $('ta-gl-v3');
  const checkBtn = $('ta-gl-check');
  const showBtn = $('ta-gl-show');
  const nextBtn = $('ta-gl-next');
  const msg = $('ta-gl-msg');
  const schet = $('ta-gl-schet');
  if (!pokaz || !v2El || !v3El) return;

  let ochered = peremeshat(GLAGOLY);
  let idx = 0;
  let verno = 0;
  let vsego = 0;

  const tekushiy = () => ochered[idx];
  const risuj = () => {
    const g = tekushiy();
    pokaz.innerHTML = `${esc(g[0])}<span>${esc(g[3])} · группа ${esc(g[4])}</span>`;
    v2El.value = '';
    v3El.value = '';
    msg.textContent = '';
    msg.className = 'sk-itog';
    schet.textContent = `Проверено: ${vsego}, верно: ${verno}`;
  };

  checkBtn?.addEventListener('click', () => {
    nachali();
    const g = tekushiy();
    const r = proveritGlagol(g[0], v2El.value, v3El.value);
    vsego++;
    if (r.ok) {
      verno++;
      msg.textContent = `Верно: ${g[0]} – ${r.v2} – ${r.v3}.`;
      msg.className = 'sk-itog da';
    } else {
      msg.textContent = `Правильные формы: ${g[0]} – ${r.v2} – ${r.v3}.`;
      msg.className = 'sk-itog net';
    }
    schet.textContent = `Проверено: ${vsego}, верно: ${verno}`;
  });

  showBtn?.addEventListener('click', () => {
    nachali();
    const g = tekushiy();
    v2El.value = g[1];
    v3El.value = g[2];
    msg.textContent = `${g[0]} – ${g[1]} – ${g[2]} (${g[3]}).`;
    msg.className = 'sk-itog';
  });

  nextBtn?.addEventListener('click', () => {
    idx++;
    if (idx >= ochered.length) {
      ochered = peremeshat(GLAGOLY);
      idx = 0;
    }
    risuj();
    v2El.focus();
  });

  risuj();
}

function init() {
  const root = $('testan');
  if (!root) return;
  let started = false;
  const nachali = () => {
    if (!started) {
      started = true;
      goal('play', { igra: 'testan' });
    }
  };
  initUroven(nachali);
  initTrenazher(nachali);
  initKontrolnaya(nachali);
  initGlagoly(nachali);
  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  import('./stats.js')
    .then((m) => {
      goal = m.goal;
    })
    .catch(() => {})
    .finally(init);
}

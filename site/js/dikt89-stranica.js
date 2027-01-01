// Страница «Диктанты по русскому языку, 8 и 9 класс: по темам и четвертям».
// Один файл для 8 и 9 классов: класс берётся из атрибута data-klass на контейнере #dikt89.

import {
  esc,
  naVy,
  naytiDiktant,
  pauzaMs,
  podpisChetvert,
  podpisTemy,
  proveritDiktant,
  razbitPredlozheniya,
  schitatSlova,
  slovaSkl,
  stranicyDiktanta,
  vybratDiktanty,
} from './engine/dikt89.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('dikt89');
if (root) {
  const klass = Number(root.dataset.klass) || 8;
  const el = (id) => document.getElementById(`dq-${id}`);

  const selChetvert = el('chetvert');
  const selTema = el('tema');
  const selTip = el('tip');
  const selSpisok = el('spisok');
  const selTemp = el('temp');
  const chkPokaz = el('pokaz-tekst');
  const boxInfo = el('info');
  const boxTekst = el('tekst-bl');
  const boxZadaniya = el('zadaniya-bl');
  const boxGolos = el('golos-blok');
  const txtGolosNet = el('golos-net');
  const btnChitat = el('chitat');
  const btnPovtor = el('povtor');
  const btnDalshe = el('dalshe');
  const btnStop = el('stop');
  const poleVvod = el('vvod');
  const btnProverit = el('proverit');
  const btnPokazat = el('pokazat');
  const btnOchistit = el('ochistit');
  const btnPdf = el('pdf');
  const txtPdfStatus = el('pdf-status');
  const boxRez = el('rezultat');

  let tekushchiy = null;
  let predlSpisok = [];
  let tekPredl = 0;
  let zapusk = 0; // номер прочтения: ответ отменённой фразы не двигает диктовку
  let pauseTimer = null;
  const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  let ruVoice = null;

  const naytiGolos = () => {
    if (!synth) return null;
    const voices = synth.getVoices ? synth.getVoices() : [];
    return voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ru')) || null;
  };

  const obnovitGolosUI = () => {
    ruVoice = naytiGolos();
    if (boxGolos && txtGolosNet) {
      boxGolos.hidden = !ruVoice;
      txtGolosNet.hidden = Boolean(ruVoice);
    }
  };

  if (synth) {
    obnovitGolosUI();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', obnovitGolosUI);
    }
  } else {
    obnovitGolosUI();
  }

  const zamolchat = () => {
    zapusk += 1;
    if (pauseTimer) {
      clearTimeout(pauseTimer);
      pauseTimer = null;
    }
    if (synth) {
      try { synth.cancel(); } catch { /* без действий */ }
    }
  };

  const ostanovitOzvuchku = () => {
    zamolchat();
    for (const b of [btnPovtor, btnDalshe, btnStop]) b.hidden = true;
  };

  // Читает фразу i, ждёт, пока её запишут (около трёх секунд на слово), и переходит к следующей.
  const chitatFrazu = (i) => {
    if (!synth || !ruVoice || i >= predlSpisok.length) return;
    zamolchat();
    const nomer = zapusk;
    tekPredl = i;
    const posledn = i === predlSpisok.length - 1;
    btnPovtor.hidden = false;
    btnDalshe.hidden = posledn;
    btnStop.hidden = false;
    const utt = new SpeechSynthesisUtterance(predlSpisok[i]);
    utt.voice = ruVoice;
    utt.lang = 'ru-RU';
    utt.rate = Number(selTemp.value) || 0.9;
    const gotova = () => {
      if (nomer !== zapusk) return;
      if (posledn) { btnStop.hidden = true; return; }
      pauseTimer = setTimeout(() => chitatFrazu(i + 1), pauzaMs(predlSpisok[i], utt.rate));
    };
    utt.onend = gotova;
    utt.onerror = gotova;
    synth.speak(utt);
  };

  const pokazatInfo = () => {
    if (!tekushchiy) return;
    const slovN = schitatSlova(tekushchiy.tekst);
    const trudnyeHtml = tekushchiy.trudnye && tekushchiy.trudnye.length
      ? `<details class="dktn-skrytoe"><summary>Трудные слова (для взрослого)</summary><ul class="dktn-trudnye">${tekushchiy.trudnye.map(([s, p]) => `<li><b>${esc(s)}</b> – ${esc(p)}.</li>`).join('')}</ul></details>`
      : '';
    const punktoHtml = tekushchiy.punkto && tekushchiy.punkto.length
      ? `<details class="dktn-skrytoe"><summary>Пунктограммы и объяснения</summary><ul class="dktn-trudnye">${tekushchiy.punkto.map(([s, p]) => `<li><b>${esc(s)}</b> – ${esc(p)}.</li>`).join('')}</ul></details>`
      : '';
    boxInfo.innerHTML = `<p class="dktn-meta"><b>${esc(tekushchiy.nazv)}</b> · ${esc(podpisChetvert(tekushchiy.chetvert))} · ${esc(podpisTemy(klass, tekushchiy.tema))} · ${slovaSkl(slovN)}</p>${trudnyeHtml}${punktoHtml}`;
    boxTekst.innerHTML = `<p class="dktn-etalon">${esc(tekushchiy.tekst)}</p>`;
    boxTekst.hidden = !chkPokaz.checked;

    if (tekushchiy.zadaniya && tekushchiy.zadaniya.length) {
      boxZadaniya.innerHTML = `<p class="dktn-meta"><b>Задания после диктанта:</b></p>${tekushchiy.zadaniya.map((z, i) => `
        <div class="dktn-zadaniya">
          <p>${i + 1}. ${esc(naVy(z.vopros))}</p>
          <details><summary>Подсказка</summary><p>${esc(naVy(z.podskazka))}</p></details>
          <details><summary>Ответ и разбор</summary><p><b>${esc(naVy(z.otvet))}</b></p><p>${esc(naVy(z.razbor))}</p></details>
        </div>`).join('')}`;
      boxZadaniya.hidden = false;
    } else {
      boxZadaniya.innerHTML = '';
      boxZadaniya.hidden = true;
    }
  };

  const zagruzitDiktant = (id) => {
    ostanovitOzvuchku();
    tekushchiy = naytiDiktant(klass, id);
    predlSpisok = tekushchiy.tip === 'slovar'
      ? tekushchiy.tekst.split(',').map((s) => s.trim())
      : razbitPredlozheniya(tekushchiy.tekst);
    tekPredl = 0;
    pokazatInfo();
    boxRez.innerHTML = `<p class="dktn-zhdem">Выбран диктант «${esc(tekushchiy.nazv)}» (${slovaSkl(schitatSlova(tekushchiy.tekst))}). Запишите его в поле выше и нажмите «Проверить».</p>`;
  };

  const obnovitSpisok = () => {
    const spisok = vybratDiktanty(klass, {
      chetvert: selChetvert.value,
      tema: selTema.value,
      tip: selTip ? selTip.value : 'vse',
    });
    if (!spisok.length) {
      selSpisok.innerHTML = '<option value="">Нет диктантов по выбору</option>';
      boxInfo.innerHTML = '<p class="dktn-meta">По выбранному фильтру нет диктантов. Выберите «Все темы» или другую четверть.</p>';
      boxTekst.hidden = true;
      boxZadaniya.hidden = true;
      ostanovitOzvuchku();
      boxRez.innerHTML = '<p class="dktn-zhdem">Сначала выберите диктант.</p>';
      tekushchiy = null;
      return;
    }
    selSpisok.innerHTML = spisok
      .map((d) => `<option value="${esc(d.id)}">${esc(d.nazv)} (${slovaSkl(schitatSlova(d.tekst))})</option>`)
      .join('');
    zagruzitDiktant(spisok[0].id);
  };

  const narisovatRazbor = (res) => {
    if (res.pusto) {
      boxRez.innerHTML = `<p class="sk-itog net">${esc(res.itog)}</p>`;
      return;
    }
    const html = res.razbor
      .map((r) => {
        if (r.tip === 'ok') return `<span class="dktn-sl-ok">${esc(r.etalon)}</span>`;
        if (r.tip === 'znak') return `<span class="dktn-sl-znak" title="Знак препинания">${esc(r.vvod)} (верно: ${esc(r.etalon)})</span>`;
        if (r.tip === 'propusk') return `<span class="dktn-sl-net" title="Пропущено">(${esc(r.etalon)})</span>`;
        if (r.tip === 'lishnee') return `<span class="dktn-sl-net" title="Лишнее">${esc(r.vvod)}</span>`;
        return `<span class="dktn-sl-net">${esc(r.vvod)} – <b>${esc(r.etalon)}</b></span>`;
      })
      .join(' ');
    const klassItog = res.oshibokSlov === 0 && res.oshibokZnakov === 0 ? 'da' : 'net';
    boxRez.innerHTML = `<p class="sk-itog ${klassItog}">${esc(res.itog)}</p><p class="dktn-razbor">${html}</p>`;
  };

  const sobratPdfDiktanta = async () => {
    if (!tekushchiy) return;
    const d = tekushchiy;
    schitaem('dikt89');
    if (txtPdfStatus) txtPdfStatus.textContent = 'Собираем PDF…';
    try {
      const shrift = async (n) => {
        const r = await fetch(new URL(`../fonts/PTSans-${n}.ttf`, import.meta.url));
        if (!r.ok) throw new Error('шрифт');
        return new Uint8Array(await r.arrayBuffer());
      };
      const [{ listyPdf }, { savePdf }, ...shrifty] = await Promise.all([
        import('./engine/list-pdf.js'),
        import('./save-pdf.js'),
        shrift('Regular'),
        shrift('Bold'),
      ]);
      const bytes = await listyPdf(stranicyDiktanta(klass, d), shrifty, `Диктант ${klass} класс: ${d.nazv}`);
      savePdf(bytes, `diktant-${klass}-${d.id}.pdf`, btnPdf);
      if (txtPdfStatus) txtPdfStatus.textContent = 'PDF готов.';
    } catch {
      if (txtPdfStatus) txtPdfStatus.textContent = 'Не удалось собрать PDF на этом устройстве. Можно распечатать листы А4 ниже.';
    }
  };

  selChetvert.addEventListener('change', () => { schitaem('dikt89'); obnovitSpisok(); });
  selTema.addEventListener('change', () => { schitaem('dikt89'); obnovitSpisok(); });
  if (selTip) selTip.addEventListener('change', () => { schitaem('dikt89'); obnovitSpisok(); });
  selSpisok.addEventListener('change', () => { schitaem('dikt89'); if (selSpisok.value) zagruzitDiktant(selSpisok.value); });
  chkPokaz.addEventListener('change', () => { schitaem('dikt89'); boxTekst.hidden = !chkPokaz.checked; });

  btnChitat.addEventListener('click', () => {
    if (!tekushchiy) return;
    schitaem('dikt89');
    chitatFrazu(0);
  });

  btnPovtor.addEventListener('click', () => {
    schitaem('dikt89');
    chitatFrazu(tekPredl);
  });

  btnDalshe.addEventListener('click', () => {
    schitaem('dikt89');
    chitatFrazu(tekPredl + 1);
  });

  btnStop.addEventListener('click', ostanovitOzvuchku);

  btnProverit.addEventListener('click', () => {
    if (!tekushchiy) return;
    schitaem('dikt89');
    narisovatRazbor(proveritDiktant(tekushchiy.tekst, poleVvod.value));
  });

  btnPokazat.addEventListener('click', () => {
    if (!tekushchiy) return;
    schitaem('dikt89');
    chkPokaz.checked = true;
    boxTekst.hidden = false;
  });

  btnOchistit.addEventListener('click', () => {
    ostanovitOzvuchku();
    poleVvod.value = '';
    if (tekushchiy) {
      boxRez.innerHTML = `<p class="dktn-zhdem">Поле очищено. Впишите диктант «${esc(tekushchiy.nazv)}» заново и нажмите «Проверить».</p>`;
    }
  });

  if (btnPdf) btnPdf.addEventListener('click', sobratPdfDiktanta);

  obnovitSpisok();
  gotovo('dikt89');
}

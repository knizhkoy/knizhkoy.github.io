// Страница «Диктанты, N класс: по четвертям, с заданиями».
// Один файл для 5, 6 и 7 классов: класс берётся из атрибута data-klass на контейнере #dikt57.

import {
  esc,
  naVy,
  naytiDiktant,
  pauzaMs,
  podpisChetvert,
  podpisTemy,
  proveritDiktant,
  razbitPredlozheniya,
  stranicyDiktanta,
  schitatSlova,
  slovaSkl,
  vybratDiktanty,
} from './engine/dikt57.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('dikt57');
if (root) {
  const klass = Number(root.dataset.klass) || 5;
  const el = (id) => document.getElementById(`dv-${id}`);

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
      try { synth.cancel(); } catch { /* ignore */ }
    }
  };

  // Кнопки может не быть в странице, сохранённой в телефоне раньше.
  const pokazatKnopku = (b, vidna) => { if (b) b.hidden = !vidna; };

  const ostanovitOzvuchku = () => {
    zamolchat();
    for (const b of [btnPovtor, btnDalshe, btnStop]) pokazatKnopku(b, false);
  };

  // Читает фразу i, ждёт, пока её запишут (около трёх секунд на слово), и переходит к следующей.
  const chitatFrazu = (i) => {
    if (!synth || !ruVoice || i >= predlSpisok.length) return;
    zamolchat();
    const nomer = zapusk;
    tekPredl = i;
    const posledn = i === predlSpisok.length - 1;
    pokazatKnopku(btnPovtor, true);
    pokazatKnopku(btnDalshe, !posledn);
    pokazatKnopku(btnStop, true);
    const utt = new SpeechSynthesisUtterance(predlSpisok[i]);
    utt.voice = ruVoice;
    utt.lang = 'ru-RU';
    utt.rate = Number(selTemp.value) || 0.9;
    const gotova = () => {
      if (nomer !== zapusk) return;
      if (posledn) { pokazatKnopku(btnStop, false); return; }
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
      ? `<details class="dktv-skrytoe"><summary>Трудные места (для взрослого)</summary><ul class="dktv-trudnye">${tekushchiy.trudnye.map(([s, p]) => `<li><b>${esc(s)}</b> – ${esc(p)}.</li>`).join('')}</ul></details>`
      : '';
    boxInfo.innerHTML = `<p class="dktv-meta"><b>${esc(tekushchiy.nazv)}</b> · ${esc(podpisChetvert(tekushchiy.chetvert))} · ${esc(podpisTemy(klass, tekushchiy.tema))} · ${slovaSkl(slovN)}</p>${trudnyeHtml}`;
    boxTekst.innerHTML = `<p class="dktv-etalon">${esc(tekushchiy.tekst)}</p>`;
    boxTekst.hidden = !chkPokaz.checked;

    if (tekushchiy.zadaniya && tekushchiy.zadaniya.length) {
      boxZadaniya.innerHTML = `<p class="dktv-meta"><b>Задания к диктанту:</b></p>${tekushchiy.zadaniya.map((z, i) => `
        <div class="dktv-zadaniya">
          <p>${i + 1}. ${esc(naVy(z.vopros))}</p>
          <details><summary>Подсказка</summary><p>${esc(naVy(z.podskazka))}</p></details>
          <details><summary>Ответ и разбор</summary><p><b>${esc(naVy(z.otvet))}</b> ${esc(naVy(z.razbor))}</p></details>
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
    // Словарный диктант читается по словам, текст – по предложениям.
    predlSpisok = tekushchiy.tip === 'slovar' ? tekushchiy.tekst.split(',').map((s) => s.trim()) : razbitPredlozheniya(tekushchiy.tekst);
    tekPredl = 0;
    pokazatInfo();
    boxRez.innerHTML = `<p class="dktv-zhdem">Выбран диктант «${esc(tekushchiy.nazv)}» (${slovaSkl(schitatSlova(tekushchiy.tekst))}). Запишите его в поле выше и нажмите «Проверить».</p>`;
  };

  const obnovitSpisok = () => {
    const spisok = vybratDiktanty(klass, {
      chetvert: selChetvert.value,
      tema: selTema.value,
      tip: selTip ? selTip.value : 'vse',
    });
    if (!spisok.length) {
      ostanovitOzvuchku();
      selSpisok.innerHTML = '<option value="">Нет диктантов по выбору</option>';
      boxInfo.innerHTML = '<p class="dktv-meta">По выбранному фильтру нет диктантов. Выберите «Все темы» или другую четверть.</p>';
      boxTekst.hidden = true;
      boxZadaniya.hidden = true;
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
        if (r.tip === 'ok') return `<span class="dktv-sl-ok">${esc(r.etalon)}</span>`;
        if (r.tip === 'znak') return `<span class="dktv-sl-znak" title="Знак препинания">${esc(r.vvod)} (верно: ${esc(r.etalon)})</span>`;
        if (r.tip === 'propusk') return `<span class="dktv-sl-net" title="Пропущено">(${esc(r.etalon)})</span>`;
        if (r.tip === 'lishnee') return `<span class="dktv-sl-net" title="Лишнее">${esc(r.vvod)}</span>`;
        return `<span class="dktv-sl-net">${esc(r.vvod)} – <b>${esc(r.etalon)}</b></span>`;
      })
      .join(' ');
    const klassItog = res.oshibokSlov === 0 && res.oshibokZnakov === 0 ? 'da' : 'net';
    boxRez.innerHTML = `<p class="sk-itog ${klassItog}">${esc(res.itog)}</p><p class="dktv-razbor">${html}</p>`;
  };

  /** PDF с выбранным диктантом: библиотеки и шрифты грузятся только по нажатию. */
  const sobratPdfDiktanta = async () => {
    if (!tekushchiy) return;
    const d = tekushchiy;
    schitaem('dikt57');
    if (txtPdfStatus) txtPdfStatus.textContent = 'Собираем PDF…';
    try {
      const shrift = async (n) => {
        const r = await fetch(new URL(`../fonts/PTSans-${n}.ttf`, import.meta.url));
        if (!r.ok) throw new Error('шрифт');
        return new Uint8Array(await r.arrayBuffer());
      };
      const [{ listyPdf }, { savePdf }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), import('./save-pdf.js'), shrift('Regular'), shrift('Bold')]);
      const bytes = await listyPdf(stranicyDiktanta(klass, d), shrifty, `Диктант ${klass} класс: ${d.nazv}`);
      savePdf(bytes, `diktant-${klass}-${d.id}.pdf`, btnPdf);
      if (txtPdfStatus) txtPdfStatus.textContent = 'PDF готов.';
    } catch {
      if (txtPdfStatus) txtPdfStatus.textContent = 'Не удалось собрать PDF на этом устройстве. Можно распечатать листы А4 ниже.';
    }
  };

  selChetvert.addEventListener('change', () => { schitaem('dikt57'); obnovitSpisok(); });
  selTema.addEventListener('change', () => { schitaem('dikt57'); obnovitSpisok(); });
  if (selTip) selTip.addEventListener('change', () => { schitaem('dikt57'); obnovitSpisok(); });
  selSpisok.addEventListener('change', () => { schitaem('dikt57'); if (selSpisok.value) zagruzitDiktant(selSpisok.value); });
  chkPokaz.addEventListener('change', () => { schitaem('dikt57'); boxTekst.hidden = !chkPokaz.checked; });

  btnChitat.addEventListener('click', () => {
    if (!tekushchiy) return;
    schitaem('dikt57');
    chitatFrazu(0);
  });

  btnPovtor.addEventListener('click', () => {
    schitaem('dikt57');
    chitatFrazu(tekPredl);
  });

  if (btnDalshe) btnDalshe.addEventListener('click', () => {
    schitaem('dikt57');
    chitatFrazu(tekPredl + 1);
  });

  btnStop.addEventListener('click', ostanovitOzvuchku);

  btnProverit.addEventListener('click', () => {
    if (!tekushchiy) return;
    schitaem('dikt57');
    narisovatRazbor(proveritDiktant(tekushchiy.tekst, poleVvod.value));
  });

  btnPokazat.addEventListener('click', () => {
    if (!tekushchiy) return;
    schitaem('dikt57');
    chkPokaz.checked = true;
    boxTekst.hidden = false;
  });

  btnOchistit.addEventListener('click', () => {
    ostanovitOzvuchku();
    poleVvod.value = '';
    if (tekushchiy) {
      boxRez.innerHTML = `<p class="dktv-zhdem">Поле очищено. Впишите диктант «${esc(tekushchiy.nazv)}» заново и нажмите «Проверить».</p>`;
    }
  });

  if (btnPdf) btnPdf.addEventListener('click', sobratPdfDiktanta);

  obnovitSpisok();
  gotovo('dikt57');
}

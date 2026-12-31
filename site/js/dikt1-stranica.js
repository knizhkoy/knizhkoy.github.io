// Страница «Диктанты для 1 класса»: выбор четверти и орфограммы, озвучивание голосом, проверка, зрительный диктант.
import {
  ZRITELNYE,
  esc,
  naytiDiktant,
  podpisChetvert,
  podpisOrf,
  proveritDiktant,
  razbitPredlozheniya,
  sekSkl,
  obyom,
  vybratDiktanty,
} from './engine/dikt1.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('dikt1');
if (root) {
  const el = (id) => document.getElementById(`d1-${id}`);

  // Основные элементы диктанта
  const selChetvert = el('chetvert');
  const selOrf = el('orf');
  const selSpisok = el('spisok');
  const selTemp = el('temp');
  const chkPokaz = el('pokaz-tekst');
  const boxInfo = el('info');
  const boxTekst = el('tekst-bl');
  const boxGolos = el('golos-blok');
  const txtGolosInfo = el('golos-net');
  const btnChitat = el('chitat');
  const btnPovtor = el('povtor');
  const btnStop = el('stop');
  const poleVvod = el('vvod');
  const btnProverit = el('proverit');
  const btnPokazat = el('pokazat');
  const btnOchistit = el('ochistit');
  const boxRez = el('rezultat');

  // Состояние диктовки
  let tekushchiy = null;
  let predlSpisok = [];
  let tekPredl = 0;
  let dictating = false;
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
    if (ruVoice) {
      boxGolos.hidden = false;
      txtGolosInfo.hidden = true;
    } else {
      boxGolos.hidden = true;
      txtGolosInfo.hidden = false;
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

  const ostanovitOzvuchku = () => {
    dictating = false;
    if (pauseTimer) {
      clearTimeout(pauseTimer);
      pauseTimer = null;
    }
    if (synth) {
      try { synth.cancel(); } catch { /* ignore */ }
    }
    btnPovtor.hidden = true;
    btnStop.hidden = true;
  };

  const skazatPredlozhenie = (fraza, onDone) => {
    if (!synth || !ruVoice) return;
    const utt = new SpeechSynthesisUtterance(fraza);
    utt.voice = ruVoice;
    utt.lang = 'ru-RU';
    const temp = Number(selTemp.value) || 0.9;
    utt.rate = temp;
    utt.onend = () => { if (onDone) onDone(); };
    utt.onerror = () => { if (onDone) onDone(); };
    synth.speak(utt);
  };

  const diktovatDalshe = () => {
    if (!dictating || tekPredl >= predlSpisok.length) {
      dictating = false;
      btnStop.hidden = true;
      return;
    }
    const fraza = predlSpisok[tekPredl];
    btnPovtor.hidden = false;
    btnStop.hidden = false;
    skazatPredlozhenie(fraza, () => {
      if (!dictating) return;
      tekPredl += 1;
      if (tekPredl < predlSpisok.length) {
        const pauza = Math.round(3200 / (Number(selTemp.value) || 0.9));
        pauseTimer = setTimeout(diktovatDalshe, pauza);
      } else {
        dictating = false;
        btnStop.hidden = true;
      }
    });
  };

  const pokazatInfo = () => {
    if (!tekushchiy) return;
    const podsk = tekushchiy.podskazki
      ? `<p class="dktp-podsk"><b>Слова для подсказки (написать на доске):</b> ${esc(tekushchiy.podskazki)}.</p>`
      : '';
    boxInfo.innerHTML = `<p class="dktp-meta"><b>${esc(tekushchiy.nazv)}</b> · ${esc(podpisChetvert(tekushchiy.chetvert))} · ${esc(podpisOrf(tekushchiy.orf))} · ${obyom(tekushchiy)}</p>${podsk}`;
    boxTekst.innerHTML = `<p class="dktp-etalon">${esc(tekushchiy.tekst)}</p>`;
    boxTekst.hidden = !chkPokaz.checked;
  };

  const zagruzitDiktant = (id) => {
    ostanovitOzvuchku();
    tekushchiy = naytiDiktant(id);
    predlSpisok = razbitPredlozheniya(tekushchiy.tekst);
    tekPredl = 0;
    pokazatInfo();
    boxRez.innerHTML = `<p class="dktp-zhdem">Выбран диктант «${esc(tekushchiy.nazv)}» (${obyom(tekushchiy)}). Запишите его в тетради или в поле выше и нажмите «Проверить».</p>`;
  };

  const obnovitSpisok = () => {
    const spisok = vybratDiktanty({ chetvert: selChetvert.value, orf: selOrf.value });
    if (!spisok.length) {
      selSpisok.innerHTML = '<option value="">Нет диктантов по выбору</option>';
      boxInfo.innerHTML = '<p class="dktp-meta">По выбранному фильтру нет диктантов. Выберите «Все темы» или другую четверть.</p>';
      boxTekst.hidden = true;
      tekushchiy = null;
      return;
    }
    selSpisok.innerHTML = spisok
      .map((d) => `<option value="${esc(d.id)}">${esc(d.nazv)} (${obyom(d)})</option>`)
      .join('');
    zagruzitDiktant(spisok[0].id);
  };

  const narisovatRazbor = (res, target) => {
    if (res.pusto) {
      target.innerHTML = `<p class="sk-itog net">${esc(res.itog)}</p>`;
      return;
    }
    const slovaHtml = res.razbor
      .map((r) => {
        if (r.tip === 'ok') return `<span class="dktp-sl-ok">${esc(r.etalon)}</span>`;
        if (r.tip === 'propusk') return `<span class="dktp-sl-net" title="Пропущено">(${esc(r.etalon)})</span>`;
        if (r.tip === 'lishnee') return `<span class="dktp-sl-net" title="Лишнее">${esc(r.vvod)}</span>`;
        return `<span class="dktp-sl-net">${esc(r.vvod)} → <b>${esc(r.etalon)}</b></span>`;
      })
      .join(' ');
    const pravHtml = res.pravila.length
      ? `<div class="dktp-pravila"><p><b>Обратите внимание на правила:</b></p><ul>${res.pravila.map((p) => `<li><b>${esc(p.nazv)}:</b> ${esc(p.tekst)}</li>`).join('')}</ul></div>`
      : '';
    target.innerHTML = `<p class="sk-itog ${res.oshibok === 0 ? 'da' : 'net'}">${esc(res.itog)}</p><p class="dktp-razbor">${slovaHtml}</p>${pravHtml}`;
  };

  selChetvert.addEventListener('change', () => { schitaem('dikt1'); obnovitSpisok(); });
  selOrf.addEventListener('change', () => { schitaem('dikt1'); obnovitSpisok(); });
  selSpisok.addEventListener('change', () => { schitaem('dikt1'); if (selSpisok.value) zagruzitDiktant(selSpisok.value); });
  chkPokaz.addEventListener('change', () => { schitaem('dikt1'); boxTekst.hidden = !chkPokaz.checked; });

  btnChitat.addEventListener('click', () => {
    if (!tekushchiy) return;
    schitaem('dikt1');
    ostanovitOzvuchku();
    tekPredl = 0;
    dictating = true;
    diktovatDalshe();
  });

  btnPovtor.addEventListener('click', () => {
    if (!predlSpisok.length) return;
    schitaem('dikt1');
    const idx = Math.max(0, Math.min(tekPredl, predlSpisok.length - 1));
    skazatPredlozhenie(predlSpisok[idx]);
  });

  btnStop.addEventListener('click', () => {
    ostanovitOzvuchku();
  });

  btnProverit.addEventListener('click', () => {
    if (!tekushchiy) return;
    schitaem('dikt1');
    const res = proveritDiktant(tekushchiy.tekst, poleVvod.value);
    narisovatRazbor(res, boxRez);
  });

  btnPokazat.addEventListener('click', () => {
    if (!tekushchiy) return;
    schitaem('dikt1');
    chkPokaz.checked = true;
    boxTekst.hidden = false;
  });

  btnOchistit.addEventListener('click', () => {
    ostanovitOzvuchku();
    poleVvod.value = '';
    if (tekushchiy) {
      boxRez.innerHTML = `<p class="dktp-zhdem">Поле очищено. Запишите диктант «${esc(tekushchiy.nazv)}» заново и нажмите «Проверить».</p>`;
    }
  });

  // Зрительный диктант: 6 наборов по 6 предложений
  const selZritNabor = el('zrit-nabor');
  const selZritSek = el('zrit-sek');
  const btnZritStart = el('zrit-start');
  const btnZritPauza = el('zrit-pauza');
  const btnZritPovtor = el('zrit-povtor');
  const btnZritProverit = el('zrit-proverit');
  const boxZritEkran = el('zrit-ekran');
  const txtZritStatus = el('zrit-status');
  const poleZritVvod = el('zrit-vvod');
  const boxZritRez = el('zrit-rezultat');

  let zritTimer = null;
  let zritIdx = 0;
  let zritOstalos = 0;
  let zritPauza = false;
  let zritPokazano = false;

  const zritNabor = () => ZRITELNYE.find((x) => x.id === selZritNabor.value) || ZRITELNYE[0];

  const stopZritTimer = () => {
    if (zritTimer) {
      clearInterval(zritTimer);
      zritTimer = null;
    }
  };

  const obnovitZritInfo = () => {
    stopZritTimer();
    zritIdx = 0;
    zritPauza = false;
    zritPokazano = false;
    const n = zritNabor();
    boxZritEkran.textContent = n.predl[0];
    boxZritEkran.className = 'dktp-zrit-ekran dktp-zrit-vidno';
    txtZritStatus.textContent = `${n.nazv}. Предложение 1 из ${n.predl.length}. Нажмите «Показать на ${sekSkl(Number(selZritSek.value))}».`;
    btnZritPauza.hidden = true;
    btnZritPovtor.hidden = true;
    boxZritRez.innerHTML = '';
  };

  const zapustitZritPokaz = (indeks) => {
    stopZritTimer();
    const n = zritNabor();
    zritIdx = Math.max(0, Math.min(indeks, n.predl.length - 1));
    const sek = Number(selZritSek.value) || 5;
    zritOstalos = sek;
    zritPauza = false;
    zritPokazano = true;
    boxZritEkran.textContent = n.predl[zritIdx];
    boxZritEkran.className = 'dktp-zrit-ekran dktp-zrit-vidno';
    txtZritStatus.textContent = `Предложение ${zritIdx + 1} из ${n.predl.length}. Запомните! Скроется через ${sekSkl(zritOstalos)}.`;
    btnZritPauza.hidden = false;
    btnZritPauza.textContent = 'Пауза';
    btnZritPovtor.hidden = false;
    boxZritRez.innerHTML = '';

    zritTimer = setInterval(() => {
      if (zritPauza) return;
      zritOstalos -= 1;
      if (zritOstalos > 0) {
        txtZritStatus.textContent = `Предложение ${zritIdx + 1} из ${n.predl.length}. Запомните! Скроется через ${sekSkl(zritOstalos)}.`;
      } else {
        stopZritTimer();
        boxZritEkran.textContent = 'Предложение скрыто. Запишите его по памяти!';
        boxZritEkran.className = 'dktp-zrit-ekran dktp-zrit-skryto';
        txtZritStatus.textContent = `Предложение ${zritIdx + 1} из ${n.predl.length} скрыто. Запишите в поле ниже и нажмите «Проверить».`;
        btnZritPauza.hidden = true;
      }
    }, 1000);
  };

  selZritNabor.addEventListener('change', () => { schitaem('dikt1'); obnovitZritInfo(); });
  selZritSek.addEventListener('change', () => { schitaem('dikt1'); obnovitZritInfo(); });

  btnZritStart.addEventListener('click', () => {
    schitaem('dikt1');
    const n = zritNabor();
    if (!zritPokazano) {
      zapustitZritPokaz(0);
    } else if (zritIdx + 1 < n.predl.length) {
      poleZritVvod.value = '';
      zapustitZritPokaz(zritIdx + 1);
    } else {
      poleZritVvod.value = '';
      zapustitZritPokaz(0);
    }
  });

  btnZritPauza.addEventListener('click', () => {
    if (!zritTimer) return;
    zritPauza = !zritPauza;
    btnZritPauza.textContent = zritPauza ? 'Продолжить' : 'Пауза';
  });

  btnZritPovtor.addEventListener('click', () => {
    schitaem('dikt1');
    zapustitZritPokaz(zritIdx);
  });

  btnZritProverit.addEventListener('click', () => {
    schitaem('dikt1');
    const n = zritNabor();
    const etalon = n.predl[zritIdx];
    const res = proveritDiktant(etalon, poleZritVvod.value);
    narisovatRazbor(res, boxZritRez);
    boxZritEkran.textContent = etalon;
    boxZritEkran.className = 'dktp-zrit-ekran dktp-zrit-vidno';
  });

  // Первая инициализация
  obnovitSpisok();
  obnovitZritInfo();
  gotovo('dikt1');
}

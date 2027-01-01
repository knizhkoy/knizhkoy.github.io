// Страница «Изложения, N класс: подробные и сжатые».
// Один файл для 7 и 8 классов: класс берётся из атрибута data-klass на контейнере #izl78.

import {
  esc,
  naytiTekst,
  obrazcy,
  opisanieTeksta,
  proveritIzlozhenie,
  razbitPredlozheniya,
  schitatSlova,
  slovaSkl,
  stranicyIzlozheniya,
  trudnoeHtml,
  vybratTeksty,
} from './engine/izl78.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('izl78');
if (root) {
  const klass = Number(root.dataset.klass) === 8 ? 8 : 7;
  const el = (id) => document.getElementById(`iy-${id}`);

  const selVid = el('vid');
  const selTema = el('tema');
  const selTekst = el('tekst-vybor');
  const selSkorost = el('skorost');
  const chkPokaz = el('pokaz-tekst');
  const boxInfo = el('info');
  const boxTekst = el('tekst-bl');
  const boxPlan = el('plan-bl');
  const boxTrudnye = el('trudnye-bl');
  const boxVoprosy = el('voprosy-bl');
  const boxObrazec = el('obrazec-bl');
  const boxGolos = el('golos-blok');
  const txtGolosNet = el('golos-net');
  const btnChitat = el('chitat');
  const btnPauza = el('pauza');
  const btnStop = el('stop');
  const poleVvod = el('vvod');
  const txtSchet = el('schet-slov');
  const btnProverit = el('proverit');
  const btnOchistit = el('ochistit');
  const btnPdf = el('pdf');
  const txtPdfStatus = el('pdf-status');
  const boxRez = el('rezultat');

  let tekushchiy = null;
  let predlozheniya = [];
  let tekIndeks = 0;
  let chitaet = false;
  let naPauze = false;
  let seans = 0; // номер чтения: события от прошлых чтений не учитываются
  let ruVoice = null;
  const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

  const klyuchHr = (id) => `izl78-${klass}-${id}`;
  const prochitatHr = (id) => {
    try { return localStorage.getItem(klyuchHr(id)) || ''; } catch { return ''; }
  };
  const zapisatHr = (id, znach) => {
    try { localStorage.setItem(klyuchHr(id), znach); } catch { /* без сохранения в приватном режиме */ }
  };

  const naytiGolos = () => {
    if (!synth || !synth.getVoices) return null;
    const voices = synth.getVoices() || [];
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
    seans += 1;
    if (synth) {
      try { synth.cancel(); } catch { /* голоса нет */ }
    }
  };

  const ostanovit = () => {
    chitaet = false;
    naPauze = false;
    zamolchat();
    if (btnPauza) {
      btnPauza.hidden = true;
      btnPauza.textContent = 'Пауза';
    }
    if (btnStop) btnStop.hidden = true;
  };

  const chitatDalshe = () => {
    if (!chitaet || naPauze || !synth) return;
    if (tekIndeks >= predlozheniya.length) {
      ostanovit();
      return;
    }
    const moy = seans;
    const u = new SpeechSynthesisUtterance(predlozheniya[tekIndeks]);
    if (ruVoice) u.voice = ruVoice;
    u.lang = 'ru-RU';
    u.rate = Number(selSkorost?.value) || 0.95;
    u.onend = () => {
      if (moy !== seans) return;
      tekIndeks += 1;
      setTimeout(() => { if (moy === seans) chitatDalshe(); }, 350);
    };
    u.onerror = () => { if (moy === seans) ostanovit(); };
    try { synth.speak(u); } catch { ostanovit(); }
  };

  const obnovitSchetSlov = () => {
    if (!txtSchet || !poleVvod) return;
    const n = schitatSlova(poleVvod.value);
    const ishod = tekushchiy ? schitatSlova(tekushchiy.abzacy.join(' ')) : 0;
    txtSchet.textContent = `Написано: ${slovaSkl(n)}${ishod ? ` (в исходном тексте: ${slovaSkl(ishod)})` : ''}. Хранится только в этом браузере.`;
  };

  const narisovatTekst = (item) => {
    tekushchiy = item;
    predlozheniya = razbitPredlozheniya(item.abzacy.join(' '));
    if (boxInfo) boxInfo.innerHTML = `<b>${esc(item.nazv)}</b> · ${esc(opisanieTeksta(item))}`;

    if (boxTekst) {
      boxTekst.innerHTML = item.abzacy.map((a) => `<p>${esc(a)}</p>`).join('');
      boxTekst.hidden = chkPokaz ? !chkPokaz.checked : false;
    }

    if (boxPlan) {
      boxPlan.innerHTML = `<ol class="izst-plan">${item.plan.map((p) => `<li>${esc(p.mysl)} <small>(${p.opornye.map((o) => esc(o.slovo)).join(', ')})</small></li>`).join('')}</ol>`;
    }

    if (boxTrudnye) {
      boxTrudnye.innerHTML = `<ul class="izst-trudnye">${item.trudnye.map((x) => `<li>${trudnoeHtml(x)}</li>`).join('')}</ul>`;
    }

    if (boxVoprosy) {
      boxVoprosy.innerHTML = `<ol class="izst-voprosy-sp">${item.voprosy.map((v) =>
        `<li>${esc(v.vopros)}<details class="izst-det"><summary>Ответ</summary><div class="izst-det-telo"><p>${esc(v.otvet)} <small>(абзац ${v.abzac})</small></p></div></details></li>`
      ).join('')}</ol><p class="izst-meta"><b>Задание:</b> ${esc(item.tvorcheskoe)}</p>`;
    }

    if (boxObrazec) {
      boxObrazec.innerHTML = obrazcy(item).map(([nazv, abzacy]) =>
        `<details class="izst-det"><summary>${esc(nazv)} (${slovaSkl(schitatSlova(abzacy.join(' ')))})</summary><div class="izst-det-telo">${abzacy.map((p) => `<p>${esc(p)}</p>`).join('')}</div></details>`
      ).join('');
    }

    if (poleVvod) {
      poleVvod.value = prochitatHr(item.id);
      obnovitSchetSlov();
    }

    if (boxRez) {
      boxRez.innerHTML = `<p>Напишите изложение «${esc(item.nazv)}» и нажмите «Проверить». Это подсказка, а не оценка.</p>`;
    }
  };

  const narisovatRezultat = (res) => {
    if (!boxRez) return;
    if (res.pusto) {
      boxRez.innerHTML = `<p>${esc(res.sovet)}</p>`;
      return;
    }
    const chip = (kl) => (w) => `<span class="${kl}">${esc(w)}</span>`;
    const punkty = res.punkty.map((q) => `<li>${esc(q.mysl)}${q.est.length
      ? `<div class="izst-klyuchi">${q.est.map(chip('izst-chip-ok')).join('')}</div>`
      : `<div class="izst-klyuchi">${q.net.map(chip('izst-chip-net')).join('')}</div><small>Этих слов нет. Проверьте, не пропущена ли мысль. Если она передана другими словами, всё в порядке.</small>`}</li>`).join('');
    const bezSlov = res.punkty.filter((q) => !q.est.length).length;
    const vybor = tekushchiy.vid === 'vyborochnoe' ? '<p><small>Для выборочного изложения нужны не все пункты, а только те, что относятся к заданной теме.</small></p>' : '';
    const spisok = (zag, a) => (a.length ? `<p><b>${zag}</b> ${a.join('; ')}.</p>` : '');
    boxRez.innerHTML = `<p><b>${esc(res.sovet)}</b></p>
      <p>${bezSlov ? `Опорные слова нашлись к ${res.punkty.length - bezSlov} из ${res.punkty.length} пунктов плана.` : 'Опорные слова нашлись к каждому пункту плана.'}</p>${vybor}
      <ol class="izst-plan">${punkty}</ol>
      ${spisok('Проверьте имена:', res.imena.map((o) => (o.verno ? `${esc(o.vvod)} (в тексте <b>${esc(o.verno)}</b>)` : `${esc(o.vvod)} – такого имени в тексте нет`)))}
      ${spisok('Проверьте написание:', res.trudnye.map((o) => `${esc(o.vvod)} (в тексте <b>${esc(o.verno)}</b>)`))}
      ${spisok('Сверьте числа:', res.chisla.map((o) => `${esc(o.vvod)} (в тексте ${esc(o.verno.join(', '))})`))}
      <p><small>Программа ищет только слова. Смысл, запятые и остальные ошибки проверьте сами.</small></p>`;
  };

  // Темы, для которых в выбранном виде нет текстов, отключаем: пустого списка не бывает.
  const obnovitSpisok = () => {
    ostanovit();
    const vid = selVid ? selVid.value : 'vse';
    if (selTema) {
      for (const o of selTema.options) o.disabled = !vybratTeksty(klass, { vid, tema: o.value }).length;
      if (selTema.selectedOptions[0]?.disabled) selTema.value = 'vse';
    }
    const spisok = vybratTeksty(klass, { vid, tema: selTema ? selTema.value : 'vse' });
    if (selTekst) {
      selTekst.innerHTML = spisok.map((t) =>
        `<option value="${esc(t.id)}">${esc(t.nazv)} (${slovaSkl(schitatSlova(t.abzacy.join(' ')))})</option>`
      ).join('');
    }
    narisovatTekst(spisok[0]);
  };

  const sobratPdf = async () => {
    if (!tekushchiy) return;
    schitaem('izl78');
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
      const bytes = await listyPdf(
        stranicyIzlozheniya(klass, tekushchiy, poleVvod ? poleVvod.value : ''),
        shrifty,
        `Изложение ${klass} класс: ${tekushchiy.nazv}`,
      );
      savePdf(bytes, `izlozhenie-${klass}-${tekushchiy.id}.pdf`, btnPdf);
      if (txtPdfStatus) txtPdfStatus.textContent = 'PDF готов.';
    } catch {
      if (txtPdfStatus) txtPdfStatus.textContent = 'Не удалось собрать PDF на этом устройстве. Текст сохранён в браузере, попробуйте ещё раз.';
    }
  };

  if (selVid) selVid.addEventListener('change', () => { schitaem('izl78'); obnovitSpisok(); });
  if (selTema) selTema.addEventListener('change', () => { schitaem('izl78'); obnovitSpisok(); });
  if (selTekst) selTekst.addEventListener('change', () => {
    schitaem('izl78');
    ostanovit();
    const item = naytiTekst(klass, selTekst.value);
    if (item) narisovatTekst(item);
  });
  if (chkPokaz) chkPokaz.addEventListener('change', () => {
    schitaem('izl78');
    if (boxTekst) boxTekst.hidden = !chkPokaz.checked;
  });
  if (poleVvod) poleVvod.addEventListener('input', () => {
    if (tekushchiy) zapisatHr(tekushchiy.id, poleVvod.value);
    obnovitSchetSlov();
  });
  if (btnProverit) btnProverit.addEventListener('click', () => {
    if (!tekushchiy) return;
    schitaem('izl78');
    narisovatRezultat(proveritIzlozhenie(tekushchiy, poleVvod ? poleVvod.value : ''));
  });
  if (btnOchistit) btnOchistit.addEventListener('click', () => {
    if (!tekushchiy) return;
    if (poleVvod) poleVvod.value = '';
    zapisatHr(tekushchiy.id, '');
    obnovitSchetSlov();
    if (boxRez) boxRez.innerHTML = `<p>Черновик очищен. Можно написать изложение «${esc(tekushchiy.nazv)}» заново.</p>`;
  });
  if (btnChitat) btnChitat.addEventListener('click', () => {
    if (!tekushchiy || !ruVoice) return;
    schitaem('izl78');
    ostanovit();
    chitaet = true;
    naPauze = false;
    tekIndeks = 0;
    if (chkPokaz) {
      chkPokaz.checked = false;
      if (boxTekst) boxTekst.hidden = true;
    }
    if (btnPauza) {
      btnPauza.hidden = false;
      btnPauza.textContent = 'Пауза';
    }
    if (btnStop) btnStop.hidden = false;
    chitatDalshe();
  });
  if (btnPauza) btnPauza.addEventListener('click', () => {
    if (!chitaet || !synth) return;
    // Пауза через отмену: synth.pause() на части телефонов не возобновляется. Продолжаем с того же предложения.
    naPauze = !naPauze;
    btnPauza.textContent = naPauze ? 'Продолжить' : 'Пауза';
    zamolchat();
    if (!naPauze) chitatDalshe();
  });
  if (btnStop) btnStop.addEventListener('click', ostanovit);
  if (btnPdf) btnPdf.addEventListener('click', sobratPdf);

  window.addEventListener('pagehide', ostanovit);
  obnovitSpisok();
  gotovo('izl78');
}

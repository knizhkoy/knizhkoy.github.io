// Страница «Изложения, N класс: тексты с планом».
// Один скрипт для 5 и 6 классов: класс берётся из атрибута data-klass на контейнере #izl56.

import {
  esc,
  abzacy,
  naVy,
  naytiTekst,
  nazvZadaniya,
  podpisTipaRechi,
  podpisTemy,
  podpisVida,
  proveritIzlozhenie,
  punktovSkl,
  razbitPredlozheniya,
  schitatSlova,
  slovaSkl,
  stranicyIzlozheniya,
  vybratTeksty,
} from './engine/izl56.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('izl56');
if (root) {
  const klass = Number(root.dataset.klass) || 5;
  const el = (id) => document.getElementById(`ix-${id}`);

  const selVid = el('vid');
  const selTema = el('tema');
  const selTekst = el('tekst');
  const selTemp = el('temp');
  const chkPokaz = el('pokaz');
  const boxMetki = el('metki');
  const boxTekst = el('tekst-bl');
  const boxPlan = el('plan-bl');
  const boxSlova = el('slova-bl');
  const boxVoprosy = el('voprosy-bl');
  const boxTvor = el('tvor-bl');
  const zagTvor = el('tvor-zag');
  const boxObrazcy = el('obrazcy-bl');
  const boxGolos = el('golos-bl');
  const txtGolosNet = el('golos-net');
  const btnChitat = el('chitat');
  const btnPauza = el('pauza');
  const btnStop = el('stop');
  const poleVvod = el('vvod');
  const btnProverit = el('proverit');
  const btnOchistit = el('ochistit');
  const btnPdf = el('pdf');
  const txtPdfStatus = el('pdf-status');
  const boxRez = el('rezultat');

  // Черновики ученика хранятся только в памяти текущей вкладки браузера и никуда не отправляются.
  const chernoviki = new Map();
  let tekushchiy = null;
  let predlozheniya = [];
  let indeks = 0;
  let chitaet = false;
  let naPauze = false;
  let zapusk = 0; // номер запуска: события отменённого чтения не мешают новому

  const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  let ruVoice = null;

  const naytiGolos = () => {
    if (!synth || !synth.getVoices) return null;
    const voices = synth.getVoices();
    return voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ru')) || null;
  };

  const obnovitGolos = () => {
    ruVoice = naytiGolos();
    if (boxGolos && txtGolosNet) {
      boxGolos.hidden = !ruVoice;
      txtGolosNet.hidden = Boolean(ruVoice);
    }
  };

  if (synth) {
    obnovitGolos();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', obnovitGolos);
    }
  } else {
    obnovitGolos();
  }

  const ostanovit = () => {
    zapusk += 1;
    chitaet = false;
    naPauze = false;
    if (synth) {
      try { synth.cancel(); } catch { /* ignore */ }
    }
    if (btnPauza) {
      btnPauza.hidden = true;
      btnPauza.textContent = 'Пауза';
    }
    if (btnStop) btnStop.hidden = true;
  };

  const chitatDalshe = () => {
    if (!chitaet || naPauze || !synth || !ruVoice) return;
    if (indeks >= predlozheniya.length) {
      ostanovit();
      return;
    }
    const moy = zapusk;
    const utt = new SpeechSynthesisUtterance(predlozheniya[indeks]);
    utt.voice = ruVoice;
    utt.lang = 'ru-RU';
    utt.rate = Number(selTemp?.value) || 0.9;
    utt.onend = () => {
      if (moy !== zapusk || !chitaet || naPauze) return;
      indeks += 1;
      chitatDalshe();
    };
    utt.onerror = () => { if (moy === zapusk) ostanovit(); };
    synth.speak(utt);
  };

  const renderTeksta = (tekst) =>
    abzacy(tekst)
      .map((ab) => `<p>${esc(ab)}</p>`)
      .join('');

  const pokazatRezultat = (r) => {
    if (!boxRez) return;
    if (r.pusto) {
      boxRez.innerHTML = `<p>${esc(r.itog)}</p>`;
      return;
    }
    const chasti = [`<p><b>${esc(r.itog)}</b></p>`];
    if (r.naydeny.length) {
      chasti.push(`<p class="izsr-spisok-ok">Встретились опорные слова: ${esc(r.naydeny.join(', '))}.</p>`);
    }
    if (r.propushcheny.length) {
      chasti.push(`<p class="izsr-spisok-net">${r.chastichno ? 'Не встретились слова' : 'Проверьте, есть ли в пересказе мысли со словами'}: ${esc(r.propushcheny.join(', '))}.${r.chastichno ? ' В таком изложении нужны не все опорные слова.' : ''}</p>`);
    }
    if (r.imenaOshibki.length) {
      chasti.push(`<p class="izsr-spisok-net">Проверьте имена: ${esc(r.imenaOshibki.join('; '))}.</p>`);
    }
    if (r.trudnyeOshibki.length) {
      chasti.push(`<p class="izsr-spisok-net">Возможные опечатки в трудных словах: ${esc(r.trudnyeOshibki.join('; '))}.</p>`);
    }
    if (!r.propushcheny.length && !r.imenaOshibki.length && !r.trudnyeOshibki.length) {
      chasti.push('<p class="izsr-spisok-ok">Все опорные слова на месте, опечаток в трудных словах не замечено.</p>');
    }
    boxRez.innerHTML = chasti.join('');
  };

  const zagruzit = (id) => {
    if (tekushchiy && poleVvod) {
      chernoviki.set(tekushchiy.id, poleVvod.value);
    }
    ostanovit();
    tekushchiy = naytiTekst(klass, id);
    predlozheniya = razbitPredlozheniya(tekushchiy.tekst.replace(/\n+/g, ' '));
    indeks = 0;

    if (selTekst && selTekst.value !== tekushchiy.id) {
      selTekst.value = tekushchiy.id;
    }

    const slov = schitatSlova(tekushchiy.tekst);
    const szhSlov = schitatSlova(tekushchiy.obrazecSzhatoe);
    const metki = [
      podpisVida(tekushchiy.vid),
      podpisTipaRechi(tekushchiy.tipRechi),
      podpisTemy(klass, tekushchiy.tema),
      slovaSkl(slov),
      punktovSkl(tekushchiy.plan.length),
    ];
    if (tekushchiy.kontrolnyy === 'polugodie') metki.push('Контрольное: 1 полугодие');
    if (tekushchiy.kontrolnyy === 'god') metki.push('Контрольное: за год');

    if (boxMetki) {
      boxMetki.innerHTML = metki.map((m) => `<span class="izsr-metka">${esc(m)}</span>`).join('');
    }
    if (boxTekst) {
      boxTekst.innerHTML = renderTeksta(tekushchiy.tekst);
      boxTekst.hidden = chkPokaz ? !chkPokaz.checked : false;
    }
    if (boxPlan) {
      boxPlan.innerHTML = tekushchiy.plan.map((p) => `<li>${esc(p)}</li>`).join('');
    }
    if (boxSlova) {
      boxSlova.innerHTML = tekushchiy.trudnye.map(([w, o]) => `<li><b>${esc(w)}</b> – ${esc(o)}.</li>`).join('');
    }
    if (boxVoprosy) {
      boxVoprosy.innerHTML = tekushchiy.voprosy
        .map(
          ([v, pod, otv], i) =>
            `<details class="izsr-detali"><summary>${i + 1}. ${esc(naVy(v))}</summary><p><i>Подсказка:</i> ${esc(naVy(pod))}</p><p><b>Ответ:</b> ${esc(otv)}</p></details>`,
        )
        .join('');
    }
    if (boxTvor && tekushchiy.tvorcheskoe) {
      if (zagTvor) zagTvor.textContent = nazvZadaniya(tekushchiy);
      boxTvor.innerHTML = `<p>${esc(naVy(tekushchiy.tvorcheskoe.zadanie))}</p><details class="izsr-detali"><summary>Подсказка и самопроверка</summary><p><i>Подсказка:</i> ${esc(naVy(tekushchiy.tvorcheskoe.podskazka))}</p><p><i>Проверьте себя:</i> ${esc(naVy(tekushchiy.tvorcheskoe.samoproverka))}</p></details>`;
    }
    if (boxObrazcy) {
      boxObrazcy.innerHTML = [
        `<details class="izsr-detali"><summary>Образец подробного изложения (${slovaSkl(schitatSlova(tekushchiy.obrazecPodrobnoe))})</summary>${renderTeksta(tekushchiy.obrazecPodrobnoe)}</details>`,
        tekushchiy.obrazecVyborochnoe ? `<details class="izsr-detali"><summary>Образец выборочного изложения (${slovaSkl(schitatSlova(tekushchiy.obrazecVyborochnoe))})</summary>${renderTeksta(tekushchiy.obrazecVyborochnoe)}</details>` : '',
        `<details class="izsr-detali"><summary>Образец сжатого изложения (${slovaSkl(szhSlov)})</summary>${renderTeksta(tekushchiy.obrazecSzhatoe)}</details>`,
      ].join('');
    }
    if (poleVvod) {
      poleVvod.value = chernoviki.get(tekushchiy.id) || '';
    }
    if (boxRez) {
      boxRez.innerHTML = `<p>Выбран текст «${esc(tekushchiy.nazv)}» (${slovaSkl(slov)}). Прочитайте или прослушайте его, скройте текст и запишите пересказ.</p>`;
    }
    if (txtPdfStatus) txtPdfStatus.textContent = '';
  };

  const obnovitSpisok = () => {
    const spisok = vybratTeksty(klass, {
      vid: selVid?.value || 'vse',
      tema: selTema?.value || 'vse',
    });
    if (!selTekst) return;
    if (!spisok.length) {
      selTekst.innerHTML = '<option value="">Таких текстов нет</option>';
      if (boxRez) boxRez.innerHTML = '<p>Для такого вида и темы текста нет. Выберите другой вид или другую тему: на экране остался прежний текст.</p>';
      return;
    }
    selTekst.innerHTML = spisok
      .map((t) => `<option value="${esc(t.id)}">${esc(t.nazv)} (${slovaSkl(schitatSlova(t.tekst))})</option>`)
      .join('');
    const vybrany = spisok.find((t) => t.id === tekushchiy?.id) || spisok[0];
    zagruzit(vybrany.id);
  };

  const sobratPdf = async () => {
    if (!tekushchiy) return;
    schitaem('izl56');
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
      if (txtPdfStatus) txtPdfStatus.textContent = 'Не удалось собрать PDF на этом устройстве. Можно распечатать листы А4 ниже.';
    }
  };

  selVid?.addEventListener('change', () => { schitaem('izl56'); obnovitSpisok(); });
  selTema?.addEventListener('change', () => { schitaem('izl56'); obnovitSpisok(); });
  selTekst?.addEventListener('change', () => {
    schitaem('izl56');
    if (selTekst.value) zagruzit(selTekst.value);
  });
  chkPokaz?.addEventListener('change', () => {
    schitaem('izl56');
    if (boxTekst) boxTekst.hidden = !chkPokaz.checked;
  });

  btnChitat?.addEventListener('click', () => {
    if (!tekushchiy || !ruVoice) return;
    schitaem('izl56');
    ostanovit();
    indeks = 0;
    chitaet = true;
    naPauze = false;
    if (btnPauza) {
      btnPauza.hidden = false;
      btnPauza.textContent = 'Пауза';
    }
    if (btnStop) btnStop.hidden = false;
    chitatDalshe();
  });

  btnPauza?.addEventListener('click', () => {
    if (!synth || !chitaet) return;
    if (!naPauze) {
      naPauze = true;
      try { synth.pause(); } catch { /* ignore */ }
      btnPauza.textContent = 'Продолжить';
    } else {
      naPauze = false;
      try { synth.resume(); } catch { /* ignore */ }
      btnPauza.textContent = 'Пауза';
      if (!synth.speaking) chitatDalshe();
    }
  });

  btnStop?.addEventListener('click', ostanovit);
  selTemp?.addEventListener('change', ostanovit);
  window.addEventListener('pagehide', ostanovit);

  btnProverit?.addEventListener('click', () => {
    if (!tekushchiy || !poleVvod) return;
    schitaem('izl56');
    chernoviki.set(tekushchiy.id, poleVvod.value);
    pokazatRezultat(proveritIzlozhenie(tekushchiy, poleVvod.value));
  });

  btnOchistit?.addEventListener('click', () => {
    ostanovit();
    if (poleVvod) poleVvod.value = '';
    if (tekushchiy) chernoviki.delete(tekushchiy.id);
    if (boxRez && tekushchiy) {
      boxRez.innerHTML = `<p>Поле очищено. Напишите пересказ к тексту «${esc(tekushchiy.nazv)}» и нажмите «Проверить».</p>`;
    }
  });

  btnPdf?.addEventListener('click', sobratPdf);

  obnovitSpisok();
  gotovo('izl56');
}

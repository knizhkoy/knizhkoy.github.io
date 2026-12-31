// Скрипт страницы «Короткие сказки на ночь: читать и слушать».
import { SKAZKI, filtrSkazok, formatirovatDatu, listySkazkiData, naytiSkazku, razbitPredlozheniya, skazkaNaSegodnya, skazokChislom } from './engine/snoch.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const KEY = 'snoch';
const RAZMERY = 5;
const root = document.getElementById(KEY);

const vzyat = (k, inache) => { try { return JSON.parse(localStorage.getItem(k)) ?? inache; } catch { return inache; } };
const zapomnit = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* память браузера закрыта */ } };

if (root) {
  const q = (s) => root.querySelector(s);
  const qa = (s) => [...root.querySelectorAll(s)];
  const uslovie = () => ({ age: q('#sn-age').value, time: q('#sn-time').value });
  const karta = (id) => q(`.snch-karta[data-id="${id}"]`);

  /* ---------- Выбор ---------- */
  let segodnya = SKAZKI[0];
  const pokazat = () => {
    const vidno = new Set(filtrSkazok(uslovie()).map((s) => s.id));
    qa('.snch-karta').forEach((el) => { el.hidden = !vidno.has(el.dataset.id); });
    qa('.snch-gruppa').forEach((el) => { el.hidden = !el.querySelector('.snch-karta:not([hidden])'); });
    q('#sn-schet').textContent = vidno.size ? `Показано: ${skazokChislom(vidno.size)}` : 'Таких сказок нет';
    q('#sn-pusto').hidden = vidno.size > 0;
    segodnya = skazkaNaSegodnya(new Date(), uslovie());
    q('#sn-segodnya-data').textContent = `, ${formatirovatDatu(new Date())}`;
    q('#sn-segodnya-nazv').textContent = segodnya.title;
    q('#sn-segodnya-meta').textContent = `${segodnya.ageLabel}, ${segodnya.minutes} мин вслух`;
  };
  const otkryt = (id) => {
    const el = karta(id);
    if (!el) return;
    el.hidden = false;
    el.closest('.snch-gruppa').hidden = false;
    el.querySelector('details').open = true;
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };
  for (const s of ['#sn-age', '#sn-time']) q(s).addEventListener('change', () => { schitaem(KEY); pokazat(); });
  q('#sn-segodnya-open').addEventListener('click', () => { schitaem(KEY); otkryt(segodnya.id); });

  /* ---------- Вид: ночь и размер букв ---------- */
  const vid = { noch: false, razmer: 2, ...vzyat('snch-vid', {}) };
  const primenit = () => {
    vid.razmer = Math.max(1, Math.min(RAZMERY, Number(vid.razmer) || 2));
    root.classList.toggle('snch-noch', !!vid.noch);
    for (let i = 1; i <= RAZMERY; i++) root.classList.toggle(`snch-razm-${i}`, i === vid.razmer);
    q('#sn-noch').checked = !!vid.noch;
    q('[data-shrift="-1"]').disabled = vid.razmer === 1;
    q('[data-shrift="1"]').disabled = vid.razmer === RAZMERY;
    zapomnit('snch-vid', vid);
  };
  q('#sn-noch').addEventListener('change', (e) => { schitaem(KEY); vid.noch = e.target.checked; primenit(); });
  qa('[data-shrift]').forEach((b) => b.addEventListener('click', () => { schitaem(KEY); vid.razmer += Number(b.dataset.shrift); primenit(); }));

  /* ---------- Прочитанное ---------- */
  const prochitano = new Set([].concat(vzyat('snch-read-v1', [])).filter((id) => naytiSkazku(id)));
  const otmetki = () => {
    qa('[data-read]').forEach((el) => { el.checked = prochitano.has(el.dataset.read); });
    qa('[data-badge]').forEach((el) => { el.textContent = prochitano.has(el.dataset.badge) ? 'прочитали' : ''; });
  };
  root.addEventListener('change', (e) => {
    const id = e.target.dataset?.read;
    if (!id) return;
    schitaem(KEY);
    if (e.target.checked) prochitano.add(id); else prochitano.delete(id);
    zapomnit('snch-read-v1', [...prochitano]);
    otmetki();
  });

  /* ---------- Чтение голосом устройства ---------- */
  const synth = window.speechSynthesis;
  const soob = (t, id) => { q('#sn-audio-status').textContent = t; if (id) karta(id).querySelector('.snch-soob').textContent = t; };
  let nomer = 0; // номер запуска: ответы от прошлых запусков не слушаем
  let chto = null; // { sk, frazy, i, pauza }
  let konec = 0; // когда остановить по таймеру
  let fraza = null; // держим ссылку, иначе часть браузеров не присылает onend

  const knopki = () => {
    qa('[data-listen]').forEach((b) => { b.textContent = chto?.sk.id === b.dataset.listen ? 'Остановить' : 'Слушать'; });
    q('#sn-play').disabled = !!chto && !chto.pauza;
    q('#sn-play').textContent = chto?.pauza ? 'Продолжить' : 'Слушать';
    q('#sn-pause').disabled = !chto || chto.pauza;
    q('#sn-stop').disabled = !chto;
  };
  const stop = (t, id) => { nomer++; chto = null; synth?.cancel(); soob(t, id); knopki(); };
  const taymer = () => { const m = Number(q('#sn-timer').value); konec = m ? Date.now() + m * 60000 : 0; };
  const chitat = () => {
    if (konec && Date.now() >= konec) { stop('Время вышло, чтение остановлено.'); return; }
    if (chto.i >= chto.frazy.length) { stop(`Чтение закончено: «${chto.sk.title}».`); return; }
    const moy = ++nomer;
    const golos = synth.getVoices().find((v) => v.localService && /^ru/i.test(v.lang));
    fraza = new SpeechSynthesisUtterance(chto.frazy[chto.i]);
    fraza.lang = 'ru-RU';
    fraza.rate = Number(q('#sn-speed').value);
    if (golos) fraza.voice = golos;
    fraza.onend = () => { if (moy === nomer) { chto.i++; setTimeout(() => { if (moy === nomer) chitat(); }, 350); } };
    fraza.onerror = () => { if (moy === nomer) stop('Не получилось прочитать голосом устройства. Текст сказки остаётся на странице.', chto.sk.id); };
    soob(`Чтение: «${chto.sk.title}», ${chto.i + 1} из ${chto.frazy.length}`);
    synth.speak(fraza);
  };
  const nachat = (id) => {
    const golosa = synth?.getVoices() ?? [];
    if (!synth || (golosa.length && !golosa.some((v) => v.localService && /^ru/i.test(v.lang)))) {
      soob('Чтение недоступно: на этом устройстве нет русского голоса. Его можно добавить в настройках речи.', id);
      return;
    }
    stop('');
    const sk = naytiSkazku(id);
    chto = { sk, frazy: razbitPredlozheniya([`${sk.title}.`, ...sk.paragraphs]), i: 0, pauza: false };
    taymer();
    knopki();
    chitat();
  };
  q('#sn-play').addEventListener('click', () => {
    schitaem(KEY);
    if (chto?.pauza) { chto.pauza = false; knopki(); chitat(); return; }
    nachat(q('.snch-karta:not([hidden]) details[open]')?.closest('.snch-karta').dataset.id ?? segodnya.id);
  });
  // Пауза – остановка на текущем предложении: speechSynthesis.pause() на Android не работает.
  q('#sn-pause').addEventListener('click', () => { if (!chto) return; nomer++; synth.cancel(); chto.pauza = true; soob('Пауза. Чтение продолжится с этого же предложения.'); knopki(); });
  q('#sn-stop').addEventListener('click', () => stop('Чтение остановлено.'));
  q('#sn-timer').addEventListener('change', taymer);
  synth?.getVoices(); // просим браузер заранее подгрузить список голосов
  window.addEventListener('pagehide', () => synth?.cancel());

  /* ---------- PDF ---------- */
  const pdf = async (id, btn) => {
    const sk = naytiSkazku(id);
    const st = karta(id).querySelector('.snch-soob');
    btn.disabled = true;
    st.textContent = 'Готовим файл…';
    try {
      const [{ listyPdf }, { shrift }, { savePdf }] = await Promise.all([import('./engine/list-pdf.js'), import('./engine/holst.js'), import('./save-pdf.js')]);
      const shrifty = await Promise.all([shrift('Regular'), shrift('Bold')]);
      savePdf(await listyPdf(listySkazkiData(sk), shrifty, `Сказка на ночь: ${sk.title}`), `Сказка на ночь – ${sk.title.replace(/[«»?:]/g, '')}.pdf`, btn);
      st.textContent = 'Файл готов.';
    } catch {
      st.textContent = 'Не получилось собрать файл. Проверьте интернет и нажмите ещё раз.';
    } finally {
      btn.disabled = false;
    }
  };

  root.addEventListener('click', (e) => {
    const slushat = e.target.closest('[data-listen]');
    if (slushat) { schitaem(KEY); if (chto?.sk.id === slushat.dataset.listen) stop('Чтение остановлено.'); else nachat(slushat.dataset.listen); return; }
    const b = e.target.closest('[data-pdf]');
    if (b) { schitaem(KEY); pdf(b.dataset.pdf, b); }
  });

  const poAdresu = () => { const id = decodeURIComponent(location.hash.slice(1)); if (naytiSkazku(id)) otkryt(id); };
  window.addEventListener('hashchange', poAdresu);

  primenit();
  otmetki();
  pokazat();
  knopki();
  gotovo(KEY);
  poAdresu();
}

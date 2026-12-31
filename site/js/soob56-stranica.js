// Страницы «Сообщения» для 5 и 6 класса: конструктор по плану, фильтр готовых текстов, PDF и «Проверьте себя».
import {
  esc,
  listySoobshcheniya,
  slovSlovom,
  sobratSoobshchenie,
  VIKTORINA,
  VOPROSY_VIDOV
} from './engine/soob56.js';
import { shrift } from './engine/holst.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('soob56');
if (root) {
  const $ = (id) => document.getElementById(id);
  const klass = Number(root.dataset.klass) === 6 ? 6 : 5;

  // ---------- 1. Конструктор сообщения ----------
  const sVid = $('bv-vid');
  const sNazv = $('bv-nazvanie');
  const sAvtor = $('bv-avtor');
  const sPredmet = $('bv-predmet');
  const sPolya = $('bv-voprosy-bloki');
  const sItog = $('bv-itog');
  const sPdfBtn = $('bv-pdf-btn');
  const sClearBtn = $('bv-ochistit');
  const sStatus = $('bv-pdf-status');

  // Начальный пример при открытии (разный для 5 и 6 класса, чтобы сразу был виден готовый результат)
  const PRIMERY = {
    5: {
      nazvanie: 'Парфенон',
      predmet: 'История Древнего мира',
      vid: 'pamyatnik',
      otvety: {
        chto: 'Парфенон – главный мраморный храм Древних Афин на высоком холме Акрополь.',
        kogda: 'Его построили в 447–438 годах до нашей эры из светлого мрамора.',
        ustroystvo: 'Здание окружено сорока шестью колоннами, а внутри стояла статуя богини Афины.',
        fakt: 'Считают, что колонны чуть наклонили внутрь, чтобы с земли храм выглядел стройнее.',
        vyvod: 'Несмотря на века и разрушения, Парфенон остаётся одним из главных символов античной архитектуры.'
      }
    },
    6: {
      nazvanie: 'Фотосинтез',
      predmet: 'Биология',
      vid: 'yavlenie',
      otvety: {
        sut: 'Фотосинтез – это процесс, при котором зелёные растения на свету создают для себя пищу.',
        prichina: 'Для него нужны солнечный свет, вода из почвы, углекислый газ и зелёный хлорофилл.',
        kak: 'В хлоропластах листьев из воды и газа образуется сахар, а в воздух выделяется кислород.',
        fakt: 'Именно благодаря фотосинтезу за сотни миллионов лет в атмосфере накопился кислород.',
        vyvod: 'Поэтому зелёные леса и парки необходимо беречь: они поддерживают жизнь на планете.'
      }
    }
  };

  let tekSobrano = null;
  const sokhranOtvety = {};
  const initPrimer = PRIMERY[klass];
  sokhranOtvety[initPrimer.vid] = { ...initPrimer.otvety };
  if (sVid) sVid.value = initPrimer.vid;
  if (sNazv && !sNazv.value) sNazv.value = initPrimer.nazvanie;
  if (sPredmet && !sPredmet.value) sPredmet.value = initPrimer.predmet;

  function renderVoprosy() {
    if (!sPolya || !sVid) return;
    const vid = sVid.value;
    const list = VOPROSY_VIDOV[vid] ?? VOPROSY_VIDOV.istoriya;
    const cache = sokhranOtvety[vid] ?? {};
    sPolya.innerHTML = list.map((q, i) => {
      const val = cache[q.kl] ?? '';
      return `
        <div class="sbkv-vopros-blok">
          <label for="bv-q-${i}">${i + 1}. ${esc(q.vopros)}</label>
          <p class="hint sbkv-podsk">${esc(q.podskazka)}</p>
          <textarea id="bv-q-${i}" data-kl="${esc(q.kl)}" rows="2" maxlength="360" placeholder="Оставьте пустым, чтобы вписать ответ ручкой">${esc(val)}</textarea>
        </div>`;
    }).join('');
    sPolya.querySelectorAll('textarea').forEach((ta) => {
      ta.addEventListener('input', () => {
        schitaem('soob56');
        if (!sokhranOtvety[vid]) sokhranOtvety[vid] = {};
        sokhranOtvety[vid][ta.dataset.kl] = ta.value;
        obnovitSoobshchenie();
      });
    });
  }

  function poluchitOtvety() {
    const out = {};
    sPolya?.querySelectorAll('textarea').forEach((ta) => {
      out[ta.dataset.kl] = ta.value;
    });
    return out;
  }

  function obnovitSoobshchenie() {
    if (!sItog || !sVid) return;
    const s = sobratSoobshchenie({
      vid: sVid.value,
      klass,
      nazvanie: sNazv?.value ?? '',
      avtor: sAvtor?.value ?? '',
      predmet: sPredmet?.value ?? '',
      otvety: poluchitOtvety()
    });
    tekSobrano = s;

    const metka = s.zapolneno === 0
      ? 'Пока пусто: заполните поля выше или скачайте пустой бланк со строчками для ручки.'
      : `Заполнено пунктов: ${s.zapolneno} из ${s.vsego} · объём: ${slovSlovom(s.slov)} · читать вслух: около ${s.vremya.stroka}.`;

    const abzHtml = s.abzacy.map((b) => `
      <div class="sbkv-abzac">
        <p class="sbkv-abzac-zag">${esc(b.zag)}</p>
        ${b.stroki.map((st) => `<p>${esc(st)}</p>`).join('')}
      </div>`).join('');

    sItog.innerHTML = `
      <p class="sk-itogo"><span>${esc(s.nazvanie || 'Без названия')}</span></p>
      <p class="sbkv-meta">${esc(metka)}</p>
      ${abzHtml}
      <details class="sbkv-shpar-det">
        <summary>Карточка выступления для ответа у доски</summary>
        <ol class="sbkv-shpar-list">${s.opora.map((op) => `<li><strong>${esc(op.punkt)}:</strong> ${esc(op.tekst)}</li>`).join('')}</ol>
      </details>`;
  }

  renderVoprosy();
  obnovitSoobshchenie();

  sVid?.addEventListener('change', () => {
    schitaem('soob56');
    renderVoprosy();
    obnovitSoobshchenie();
  });
  [sNazv, sAvtor, sPredmet].forEach((el) => {
    el?.addEventListener('input', () => {
      schitaem('soob56');
      obnovitSoobshchenie();
    });
  });

  sClearBtn?.addEventListener('click', () => {
    schitaem('soob56');
    if (sNazv) sNazv.value = '';
    if (sAvtor) sAvtor.value = '';
    if (sPredmet) sPredmet.value = '';
    const vid = sVid?.value ?? 'istoriya';
    sokhranOtvety[vid] = {};
    renderVoprosy();
    obnovitSoobshchenie();
    if (sStatus) sStatus.textContent = 'Поля очищены. Можно готовить новое сообщение.';
  });

  sPdfBtn?.addEventListener('click', async () => {
    if (!tekSobrano) return;
    schitaem('soob56');
    sPdfBtn.disabled = true;
    if (sStatus) sStatus.textContent = 'Собираем PDF из 3 листов…';
    try {
      const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]);
      const { listyPdf } = await import('./engine/list-pdf.js');
      const l = listySoobshcheniya(tekSobrano);
      const bytes = await listyPdf(l, [new Uint8Array(reg), new Uint8Array(bold)], `Сообщение: ${tekSobrano.nazvanie || 'бланк'}`);
      savePdf(bytes, `soobshchenie-${tekSobrano.klass}-klass.pdf`, sPdfBtn);
      if (sStatus) sStatus.textContent = 'Готово! В файле 3 листа: титул, текст и карточка выступления.';
    } catch (e) {
      if (sStatus) sStatus.textContent = 'Не удалось собрать PDF. Проверьте, что страница открыта на сайте.';
      console.error(e);
    } finally {
      sPdfBtn.disabled = false;
    }
  });

  // ---------- 2. Отбор готовых сообщений по предмету ----------
  const oPred = $('bv-ob-predmet');
  const oSchet = $('bv-ob-schet');
  const oShowShort = $('bv-tolko-korotkiy');
  const obSpisok = $('bv-ob-spisok');

  function obnovitFiltr() {
    if (!obSpisok) return;
    const val = oPred?.value ?? 'all';
    const kor = Boolean(oShowShort?.checked);
    let n = 0;
    obSpisok.querySelectorAll('.sbkv-tema-karta').forEach((el) => {
      const ok = val === 'all' || el.dataset.predmet === val;
      el.hidden = !ok;
      if (ok) {
        n += 1;
        el.querySelectorAll('.sbkv-podrobnyy-blok').forEach((b) => { b.hidden = kor; });
      }
    });
    if (oSchet) oSchet.textContent = `Показано тем: ${n}`;
  }

  oPred?.addEventListener('change', () => { schitaem('soob56'); obnovitFiltr(); });
  oShowShort?.addEventListener('change', () => { schitaem('soob56'); obnovitFiltr(); });

  // ---------- 3. Проверьте себя (без процентов) ----------
  const quizBox = $('bv-quiz');
  let qIdx = 0;

  function renderQuiz() {
    if (!quizBox) return;
    const q = VIKTORINA[qIdx];
    const order = q.o.map((_, i) => (i + qIdx * 3 + 1) % q.o.length);
    quizBox.innerHTML = `
      <p class="sbkv-q-num">Вопрос ${qIdx + 1} из ${VIKTORINA.length}</p>
      <p class="sbkv-q-txt">${esc(q.v)}</p>
      <div class="sbkv-q-opts">${order.map((i) => `<button type="button" class="btn sbkv-q-btn" data-i="${i}">${esc(q.o[i])}</button>`).join('')}</div>
      <p id="bv-q-res" class="sbkv-q-res" role="status"></p>
      <p><button type="button" class="btn" id="bv-q-next">Следующий вопрос</button></p>`;
    const res = $('bv-q-res');
    quizBox.querySelectorAll('.sbkv-q-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        schitaem('soob56');
        const i = Number(btn.getAttribute('data-i'));
        const ok = i === q.prav;
        if (res) {
          res.textContent = ok ? `Верно! ${q.poyasn}` : `Не совсем. ${q.poyasn}`;
          res.className = `sbkv-q-res ${ok ? 'sbkv-da' : 'sbkv-net'}`;
        }
      });
    });
    $('bv-q-next')?.addEventListener('click', () => {
      schitaem('soob56');
      qIdx = (qIdx + 1) % VIKTORINA.length;
      renderQuiz();
    });
  }

  renderQuiz();
  gotovo('soob56');
}

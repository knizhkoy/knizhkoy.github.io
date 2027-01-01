// Страницы «Сообщения» для 7 и 8 класса: конструктор по плану, фильтр готовых текстов, PDF и «Проверьте себя».
import {
  esc,
  listySoobshcheniya,
  slovSlovom,
  sobratSoobshchenie,
  VIKTORINA,
  VOPROSY_VIDOV
} from './engine/soob78.js';
import { shrift } from './engine/holst.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('soob78');
if (root) {
  const $ = (id) => document.getElementById(id);
  const klass = Number(root.dataset.klass) === 8 ? 8 : 7;

  // ---------- 1. Конструктор сообщения ----------
  const sVid = $('sx-vid');
  const sNazv = $('sx-nazvanie');
  const sAvtor = $('sx-avtor');
  const sPredmet = $('sx-predmet');
  const sPolya = $('sx-voprosy-bloki');
  const sItog = $('sx-itog');
  const sPdfBtn = $('sx-pdf-btn');
  const sClearBtn = $('sx-ochistit');
  const sStatus = $('sx-pdf-status');

  const PRIMERY = {
    7: {
      nazvanie: 'Тихий океан',
      predmet: 'География',
      vid: 'geografiya',
      otvety: {
        gde: 'Тихий океан лежит между Азией, Австралией, Америкой и Антарктидой.',
        razmery: 'Его площадь с морями – около 178,7 миллиона квадратных километров, а в Марианском жёлобе до дна почти 11 километров.',
        osobennosti: 'На дне много подводных вулканов и глубоководных желобов, а вдоль берегов тянется Огненное кольцо.',
        fakt: 'В 1520–1521 годах европейцы впервые пересекли этот океан во время экспедиции Фернана Магеллана.',
        vyvod: 'Тихий он только по имени: здесь рождаются тайфуны и цунами.'
      }
    },
    8: {
      nazvanie: 'Озеро Байкал',
      predmet: 'География',
      vid: 'geografiya',
      otvety: {
        gde: 'Байкал лежит на юге Восточной Сибири, между Иркутской областью и Республикой Бурятия.',
        razmery: 'Он вытянулся на 636 километров, а глубина у него 1642 метра – больше, чем у любого другого озера.',
        osobennosti: 'В озеро впадает больше трёхсот рек и ручьёв, а вытекает одна Ангара. Вода такая прозрачная, что весной видно метров на сорок вглубь.',
        fakt: 'Байкалу примерно 25–35 миллионов лет, а в 1996 году его включили в список Всемирного наследия ЮНЕСКО.',
        vyvod: 'В Байкале примерно пятая часть всей пресной воды, которая есть в озёрах Земли, поэтому беречь его надо всем.'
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
    const list = VOPROSY_VIDOV[vid] ?? VOPROSY_VIDOV.geografiya;
    const cache = sokhranOtvety[vid] ?? {};
    sPolya.innerHTML = list.map((q, i) => {
      const val = cache[q.kl] ?? '';
      return `
        <div class="soss-vopros-blok">
          <label for="sx-q-${i}">${i + 1}. ${esc(q.vopros)}</label>
          <p class="hint soss-podsk">${esc(q.podskazka)}</p>
          <textarea id="sx-q-${i}" data-kl="${esc(q.kl)}" rows="2" maxlength="420" placeholder="Оставьте пустым, чтобы вписать ответ ручкой">${esc(val)}</textarea>
        </div>`;
    }).join('');
    sPolya.querySelectorAll('textarea').forEach((ta) => {
      ta.addEventListener('input', () => {
        schitaem('soob78');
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
      <div class="soss-abzac">
        <p class="soss-abzac-zag">${esc(b.zag)}</p>
        ${b.stroki.map((st) => `<p>${esc(st)}</p>`).join('')}
      </div>`).join('');

    sItog.innerHTML = `
      <p class="sk-itogo"><span>${esc(s.nazvanie || 'Без названия')}</span></p>
      <p class="soss-meta">${esc(metka)}</p>
      ${abzHtml}
      <details class="soss-shpar-det">
        <summary>Карточка выступления для ответа у доски</summary>
        <ol class="soss-shpar-list">${s.opora.map((op) => `<li><strong>${esc(op.punkt)}:</strong> ${esc(op.tekst)}</li>`).join('')}</ol>
      </details>`;
  }

  renderVoprosy();
  obnovitSoobshchenie();

  sVid?.addEventListener('change', () => {
    schitaem('soob78');
    renderVoprosy();
    obnovitSoobshchenie();
  });
  [sNazv, sAvtor, sPredmet].forEach((el) => {
    el?.addEventListener('input', () => {
      schitaem('soob78');
      obnovitSoobshchenie();
    });
  });

  sClearBtn?.addEventListener('click', () => {
    schitaem('soob78');
    if (sNazv) sNazv.value = '';
    if (sAvtor) sAvtor.value = '';
    if (sPredmet) sPredmet.value = '';
    const vid = sVid?.value ?? 'geografiya';
    sokhranOtvety[vid] = {};
    renderVoprosy();
    obnovitSoobshchenie();
    if (sStatus) sStatus.textContent = 'Поля очищены. Можно готовить новое сообщение.';
  });

  sPdfBtn?.addEventListener('click', async () => {
    if (!tekSobrano) return;
    schitaem('soob78');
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
  const oPred = $('sx-ob-predmet');
  const oSchet = $('sx-ob-schet');
  const oShowShort = $('sx-tolko-korotkiy');
  const obSpisok = $('sx-ob-spisok');

  function obnovitFiltr() {
    if (!obSpisok) return;
    const val = oPred?.value ?? 'all';
    const kor = Boolean(oShowShort?.checked);
    let n = 0;
    obSpisok.querySelectorAll('.soss-tema-karta').forEach((el) => {
      const ok = val === 'all' || el.dataset.predmet === val;
      el.hidden = !ok;
      if (ok) {
        n += 1;
        el.querySelectorAll('.soss-podrobnyy-blok').forEach((b) => { b.hidden = kor; });
      }
    });
    if (oSchet) oSchet.textContent = `Показано тем: ${n}`;
  }

  oPred?.addEventListener('change', () => { schitaem('soob78'); obnovitFiltr(); });
  oShowShort?.addEventListener('change', () => { schitaem('soob78'); obnovitFiltr(); });

  // ---------- 3. Проверьте себя (без процентов) ----------
  const quizBox = $('sx-quiz');
  let qIdx = 0;

  function renderQuiz() {
    if (!quizBox) return;
    const q = VIKTORINA[qIdx];
    const order = q.o.map((_, i) => (i + qIdx * 3 + 1) % q.o.length);
    quizBox.innerHTML = `
      <p class="soss-q-num">Вопрос ${qIdx + 1} из ${VIKTORINA.length}</p>
      <p class="soss-q-txt">${esc(q.v)}</p>
      <div class="soss-q-opts">${order.map((i) => `<button type="button" class="btn soss-q-btn" data-i="${i}">${esc(q.o[i])}</button>`).join('')}</div>
      <p id="sx-q-res" class="soss-q-res" role="status"></p>
      <p><button type="button" class="btn" id="sx-q-next">Следующий вопрос</button></p>`;
    const res = $('sx-q-res');
    quizBox.querySelectorAll('.soss-q-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        schitaem('soob78');
        const i = Number(btn.getAttribute('data-i'));
        const ok = i === q.prav;
        if (res) {
          res.textContent = ok ? `Верно! ${q.poyasn}` : `Не совсем. ${q.poyasn}`;
          res.className = `soss-q-res ${ok ? 'soss-da' : 'soss-net'}`;
        }
      });
    });
    $('sx-q-next')?.addEventListener('click', () => {
      schitaem('soob78');
      qIdx = (qIdx + 1) % VIKTORINA.length;
      renderQuiz();
    });
  }

  renderQuiz();
  gotovo('soob78');
}

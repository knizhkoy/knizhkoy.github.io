// Страницы «Сообщения» для 2, 3 и 4 класса: помощник по плану, отбор готовых текстов, PDF и «Проверьте себя».
import {
  esc,
  minutSlovom,
  slovSlovom,
  sobratSoobshchenie,
  VIKTORINA,
  VOPROSY_VIDOV,
  listySoobshcheniya
} from './engine/soobkl.js';
import { listyPdf } from './engine/list-pdf.js';
import { shrift } from './engine/holst.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('soobkl');
if (root) {
  const $ = (id) => document.getElementById(id);

  // ---------- 1. Помощник «Написать сообщение» ----------
  const sVid = $('sk-vid');
  const klass = Number(root.dataset.klass);
  const sNazv = $('sk-nazvanie');
  const sAvtor = $('sk-avtor');
  const sPolya = $('sk-voprosy-bloki');
  const sItog = $('sk-itog');
  const sPdfBtn = $('sk-pdf-btn');
  const sClearBtn = $('sk-ochistit');
  const sStatus = $('sk-pdf-status');

  // Начальный пример при открытии (чтобы сразу был виден живой результат), свой для каждого класса
  const PRIMERY = {
    2: {
      kto: 'Ёж живёт в лесах, парках и садах. Это небольшой зверёк.',
      vid: 'Спина у ежа покрыта колючими иголками, мордочка острая, лапки короткие.',
      eda: 'Ёж ест жуков, червей и улиток.',
      fakt: 'При опасности ёж сворачивается в клубок, а зимой спит в гнезде из листьев.',
      vyvod: 'Ёж полезен саду, поэтому его нельзя обижать и уносить домой.'
    },
    3: {
      kto: 'Обыкновенная белка живёт в лесах и парках. Это зверёк из отряда грызунов.',
      vid: 'Летом белка рыжая, а к зиме её мех становится серым. Пушистый хвост помогает ей прыгать с ветки на ветку.',
      eda: 'Белка питается семенами шишек, орехами, ягодами и грибами.',
      fakt: 'Осенью она прячет запасы в дуплах и под корнями, а грибы сушит на ветках.',
      vyvod: 'Забытые белкой орехи и семена прорастают, поэтому белка помогает лесу расти.'
    },
    4: {
      kto: 'Обыкновенный бобр живёт по берегам тихих лесных рек, прудов и озёр.',
      vid: 'Это крупный грызун длиной около метра с острыми резцами, перепонками на задних лапах и широким плоским хвостом.',
      eda: 'Бобр питается корой и ветками ивы, осины и берёзы, а летом ест прибрежную траву.',
      fakt: 'Осенью бобры строят хатки и плотины из веток и ила, чтобы вход в жилище оставался под водой.',
      vyvod: 'Бобры поддерживают уровень воды в небольших речках и создают дом для рыб, лягушек и птиц.'
    }
  };

  let tekSobrano = null;
  const sokhranOtvety = {};

  function renderVoprosy() {
    if (!sPolya || !sVid) return;
    const vid = sVid.value;
    const list = VOPROSY_VIDOV[vid] ?? VOPROSY_VIDOV.zhivotnoe;
    const cache = sokhranOtvety[vid] ?? {};
    sPolya.innerHTML = list.map((q, i) => {
      const val = cache[q.kl] ?? '';
      return `
        <div class="sbkl-vopros-blok">
          <label for="sk-q-${i}">${i + 1}. ${esc(q.vopros)}</label>
          <p class="hint sbkl-podsk">${esc(q.podskazka)}</p>
          <textarea id="sk-q-${i}" data-kl="${esc(q.kl)}" rows="2" maxlength="320" placeholder="Оставьте пустым, если хотите вписать ответ ручкой">${esc(val)}</textarea>
        </div>`;
    }).join('');
    sPolya.querySelectorAll('textarea').forEach((ta) => {
      ta.addEventListener('input', () => {
        schitaem('soobkl');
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
    const otvety = poluchitOtvety();
    const s = sobratSoobshchenie({
      vid: sVid.value,
      klass,
      nazvanie: sNazv?.value ?? '',
      avtor: sAvtor?.value ?? '',
      otvety
    });
    tekSobrano = s;

    const metka = s.zapolneno === 0
      ? 'Пока пусто: заполните вопросы выше или распечатайте шаблон со строчками для ручки.'
      : `Заполнено пунктов: ${s.zapolneno} из ${s.vsego} · объём: ${slovSlovom(s.slov)} · читать вслух: около ${s.vremya.stroka} (примерно ${minutSlovom(s.vremya.min)}).`;

    const abzHtml = s.abzacy.map((b) => `
      <div class="sbkl-abzac">
        <p class="sbkl-abzac-zag">${esc(b.zag)}</p>
        ${b.stroki.map((st) => `<p>${esc(st)}</p>`).join('')}
      </div>`).join('');

    sItog.innerHTML = `
      <p class="sk-itogo"><span>${esc(s.nazvanie || 'Без названия')}</span></p>
      <p class="sbkl-meta">${esc(metka)}</p>
      ${abzHtml}
      <details class="sbkl-shpar-det">
        <summary>Карточка-шпаргалка для ответа у доски</summary>
        <ol class="sbkl-shpar-list">${s.opora.map((op) => `<li><strong>${esc(op.punkt)}:</strong> ${esc(op.tekst)}</li>`).join('')}</ol>
      </details>`;
  }

  // Начальное заполнение
  sokhranOtvety.zhivotnoe = { ...PRIMERY[klass] };
  renderVoprosy();
  obnovitSoobshchenie();

  sVid?.addEventListener('change', () => {
    schitaem('soobkl');
    renderVoprosy();
    obnovitSoobshchenie();
  });
  [sNazv, sAvtor].forEach((el) => {
    el?.addEventListener(el?.tagName === 'SELECT' ? 'change' : 'input', () => {
      schitaem('soobkl');
      obnovitSoobshchenie();
    });
  });

  sClearBtn?.addEventListener('click', () => {
    schitaem('soobkl');
    if (sNazv) sNazv.value = '';
    if (sAvtor) sAvtor.value = '';
    const vid = sVid?.value ?? 'zhivotnoe';
    sokhranOtvety[vid] = {};
    renderVoprosy();
    obnovitSoobshchenie();
    if (sStatus) sStatus.textContent = 'Поля очищены. Можно писать новую тему.';
  });

  sPdfBtn?.addEventListener('click', async () => {
    if (!tekSobrano) return;
    schitaem('soobkl');
    sPdfBtn.disabled = true;
    if (sStatus) sStatus.textContent = 'Собираем PDF из 3 листов…';
    try {
      const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]);
      const l = listySoobshcheniya(tekSobrano);
      const bytes = await listyPdf(l, [new Uint8Array(reg), new Uint8Array(bold)], `Сообщение: ${tekSobrano.nazvanie || 'шаблон'}`);
      savePdf(bytes, `soobshchenie-${tekSobrano.klass}-klass.pdf`, sPdfBtn);
      if (sStatus) sStatus.textContent = 'Готово! В файле 3 листа: титул, текст сообщения и карточка-шпаргалка.';
    } catch (e) {
      if (sStatus) sStatus.textContent = 'Не удалось собрать PDF. Проверьте, что страница открыта на сайте.';
      console.error(e);
    } finally {
      sPdfBtn.disabled = false;
    }
  });

  // ---------- 2. Готовые тексты: отбор по виду темы ----------
  const oVid = $('sk-ob-vid');
  oVid?.addEventListener('change', () => {
    schitaem('soobkl');
    let n = 0;
    document.querySelectorAll('#sk-ob-spisok [data-vid]').forEach((el) => {
      el.hidden = oVid.value !== 'all' && el.dataset.vid !== oVid.value;
      if (!el.hidden) n += 1;
    });
    $('sk-ob-schet').textContent = `Показано текстов: ${n}`;
  });

  // ---------- 3. Проверьте себя (без процентов) ----------
  const quizBox = $('sk-quiz');
  let qIdx = 0;

  function renderQuiz() {
    if (!quizBox) return;
    const q = VIKTORINA[qIdx];
    quizBox.innerHTML = `
      <p class="sbkl-q-num">Вопрос ${qIdx + 1} из ${VIKTORINA.length}</p>
      <p class="sbkl-q-txt">${esc(q.v)}</p>
      <div class="sbkl-q-opts">${q.o.map((_, i) => (i + qIdx * 3 + 2) % q.o.length).map((i) => `<button type="button" class="btn sbkl-q-btn" data-i="${i}">${esc(q.o[i])}</button>`).join('')}</div>
      <p id="sk-q-res" class="sbkl-q-res" role="status"></p>
      <p><button type="button" class="btn" id="sk-q-next">Следующий вопрос</button></p>`;
    const res = $('sk-q-res');
    quizBox.querySelectorAll('.sbkl-q-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        schitaem('soobkl');
        const i = Number(btn.getAttribute('data-i'));
        const ok = i === q.prav;
        if (res) {
          res.textContent = ok ? `Верно! ${q.poyasn}` : `Не совсем. ${q.poyasn}`;
          res.className = `sbkl-q-res ${ok ? 'sbkl-da' : 'sbkl-net'}`;
        }
      });
    });
    $('sk-q-next')?.addEventListener('click', () => {
      schitaem('soobkl');
      qIdx = (qIdx + 1) % VIKTORINA.length;
      renderQuiz();
    });
  }

  renderQuiz();
  gotovo('soobkl');
}

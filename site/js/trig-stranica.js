// «Таблица синусов»: тригонометрический круг с движущейся точкой, значения угла по шагам, тренажёр.
import { FUNKCII, chislom, krugom, ostryy, priblizhenno, radiany, razbor, tochno, ugol, verno, vopros, znachenie } from './engine/trig.js';
import { esc } from './engine/schet.js';

if (typeof document !== 'undefined' && document.getElementById('trig')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js');
  const el = (id) => document.getElementById(`tr-${id}`);
  const page = document.getElementById('trig');
  const R = 100; const NS = 'http://www.w3.org/2000/svg';
  const xy = (d, r = R) => [r * Math.cos((d * Math.PI) / 180), -r * Math.sin((d * Math.PI) / 180)].map((q) => Math.round(q * 100) / 100);
  const l = (x1, y1, x2, y2, c, w, o = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${o}/>`;
  function krug(d) {
    const a = krugom(d); const [x, y] = xy(a); const [ax, ay] = xy(a, 26); const [tx, ty] = xy(a, 121);
    const t = (s, X, Y, c, r = 13, an = 'middle') => `<text x="${X}" y="${Y}" font-size="${r}" fill="${c}" text-anchor="${an}">${s}</text>`;
    const tochki = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330].map((u) => { const [X, Y] = xy(u); return `<circle cx="${X}" cy="${Y}" r="3" fill="#fff" stroke="#777"/>`; }).join('');
    el('krug').innerHTML = `<svg xmlns="${NS}" viewBox="-145 -140 290 280" role="img" aria-label="Тригонометрический круг, угол ${chislom(d)}°" style="display:block;width:100%;max-width:440px;margin:0 auto;touch-action:none;cursor:pointer">`
      + `${l(-132, 0, 132, 0, '#555', 1)}${l(0, 130, 0, -130, '#555', 1)}<path d="M132 0l-8-3.500v7ZM0-130l-3.500 8h7Z" fill="#555"/>${t('cos', 128, 17, '#1565c0')}${t('sin', 8, -120, '#b30062', 13, 'start')}`
      + `<circle r="${R}" fill="none" stroke="#222" stroke-width="1.600"/>${tochki}`
      + `${a ? `<path d="M26 0A26 26 0 ${a > 180 ? 1 : 0} 0 ${ax} ${ay}" fill="none" stroke="#a55d00" stroke-width="2.500"/>` : ''}`
      + `${l(x, y, x, 0, '#b30062', 1.2, ' stroke-dasharray="4 4"')}${l(x, y, 0, y, '#1565c0', 1.2, ' stroke-dasharray="4 4"')}${l(0, 0, x, y, '#222', 2)}${l(0, 0, x, 0, '#1565c0', 4.5)}${l(0, 0, 0, y, '#b30062', 4.5)}`
      + `<circle cx="${x}" cy="${y}" r="6.500" fill="#e5007d" stroke="#fff" stroke-width="1.500"/>${t(`${chislom(a, 1)}°`, tx, ty + 5, '#222', 14)}</svg>`;
  }
  function pokazat(d) {
    krug(d); el('polzunok').value = Math.round(krugom(d));
    const rad = radiany(d); el('out').innerHTML = `<p class="sk-itogo"><b>${chislom(d)}° = ${rad}${rad.includes('π') || rad === '0' ? '' : ' рад'}</b></p>`
      + `<p>${FUNKCII.map(([f]) => { const v = tochno(f, d); const x = priblizhenno(f, d); return `<b>${f} ${znachenie(f, d).startsWith('≈') || Number.isNaN(x) ? '' : '= '}${znachenie(f, d)}</b>${v && /√/.test(v) ? ` ≈ ${chislom(x)}` : ''}`; }).join('<br>')}</p>`
      + `<ol class="sk-shagi">${razbor(d).map((q) => `<li>${q}</li>`).join('')}</ol>`;
  }
  const schitat = () => { try { pokazat(ugol(el('ugol').value)); } catch (e) { el('out').innerHTML = `<p>${esc(e.message)}</p>`; } };
  const postavit = (d) => { schitaem('trig'); el('ugol').value = chislom(d).replace('−', '-'); schitat(); };
  el('ugol').addEventListener('input', () => { schitaem('trig'); schitat(); });
  el('polzunok').addEventListener('input', () => postavit(Number(el('polzunok').value)));
  el('primery').addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.t; if (v) { schitaem('trig'); el('ugol').value = v; schitat(); } });
  // Точку можно двигать пальцем: угол округляется до градуса, рядом с основным углом – прилипает к нему
  const vedi = (e) => {
    const b = el('krug').firstElementChild.getBoundingClientRect(); const k = 290 / b.width; const x = (e.clientX - b.left) * k - 145; const y = (e.clientY - b.top) * k - 140;
    let d = Math.round(krugom((Math.atan2(-y, x) * 180) / Math.PI)) % 360; for (const u of [0, 30, 45, 60, 90]) for (const q of [u, 180 - u, 180 + u, 360 - u]) if (Math.abs(d - q) <= 2) d = q % 360;
    postavit(d);
  };
  el('krug').addEventListener('pointerdown', (e) => { el('krug').setPointerCapture(e.pointerId); vedi(e); });
  el('krug').addEventListener('pointermove', (e) => { if (el('krug').hasPointerCapture(e.pointerId)) vedi(e); });
  page.querySelectorAll('[data-u]').forEach((b) => b.addEventListener('click', () => { postavit(Number(b.dataset.u)); document.getElementById('krug').scrollIntoView(); }));

  const novaya = zadachka(el('quiz'), 'trig', () => {
    const q = vopros(Math.random, Number(el('uroven').value));
    return { vopros: `<p>Найдите <b>${q.f} ${q.d}°</b>.</p>`, verno: (s) => verno(s, q.otvet), otvet: `${q.f} ${q.d}° = ${q.otvet}`, razbor: `<ol class="sk-shagi">${razbor(q.d).map((t) => `<li>${t}</li>`).join('')}</ol>${ostryy(q.d).ch > 1 ? '' : `<p>Для острых углов помогает ряд: √0/2, √1/2, √2/2, √3/2, √4/2 – это синусы 0°, 30°, 45°, 60°, 90°.</p>`}` };
  }, 'например 1/2, -1 или √3/2; корень можно писать словом');
  el('uroven').addEventListener('change', () => novaya());
  schitat();
  gotovo('trig');
}

// Развёртка на экране: плавно складывается и поворачивается пальцем, мышью или стрелками. Одна на конструктор и на игру.
const STRELKI = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };
/** risovat() зовётся при каждом изменении; t — от листа (0) до фигуры (1). */
export function skladyvanie(svg, risovat) {
  let kadr = 0;
  let tyanut = null;
  const s = {
    t: 0,
    yaw: -32,
    pitch: 24,
    stoy() { cancelAnimationFrame(kadr); },
    /** Плавно сложить (1) или развернуть (0). */
    dvigat(k) {
      s.stoy();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { s.t = k; risovat(); return; }
      const [ot, nachalo] = [s.t, performance.now()];
      const dlit = 1400 * Math.abs(k - ot) + 200;
      const shag = (now) => {
        const q = Math.min(1, (now - nachalo) / dlit);
        s.t = ot + (k - ot) * (q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2);
        risovat();
        if (q < 1) kadr = requestAnimationFrame(shag);
      };
      kadr = requestAnimationFrame(shag);
    },
  };
  const povernut = (dx, dy) => {
    s.yaw -= dx;
    s.pitch = Math.max(-85, Math.min(85, s.pitch + dy));
    risovat();
  };
  svg.addEventListener('pointerdown', (e) => { tyanut = [e.clientX, e.clientY]; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', (e) => {
    if (!tyanut) return;
    povernut((e.clientX - tyanut[0]) * 0.6, (e.clientY - tyanut[1]) * 0.6);
    tyanut = [e.clientX, e.clientY];
  });
  for (const imya of ['pointerup', 'pointercancel']) svg.addEventListener(imya, () => { tyanut = null; });
  svg.addEventListener('keydown', (e) => { if (STRELKI[e.key]) { e.preventDefault(); povernut(...STRELKI[e.key]); } });
  return s;
}
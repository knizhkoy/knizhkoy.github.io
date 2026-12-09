// fontkit (ES-сборка) импортирует библиотеку pako по имени, а pako 1.x бывает только
// обычным скриптом (кладёт себя в window.pako). Этот модуль подгружает его один раз —
// и только тогда, когда сайту действительно нужен шрифт.
if (!globalThis.pako) {
  await new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = new URL('./pako.min.js', import.meta.url).href;
    s.onload = resolve;
    s.onerror = () => reject(new Error('Не загрузилась библиотека pako'));
    document.head.append(s);
  });
}
export default globalThis.pako;

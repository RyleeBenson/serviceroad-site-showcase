/* Mount any stand-alone film on the page (solution, industry and AI pages). */
(() => {
  if (!window.SRK || !window.gsap) return;
  document.querySelectorAll('.film[data-auto][data-scene]').forEach(el => { const sc = SRScenes[el.dataset.scene]; if (sc) SRK.film(el, sc); });
})();

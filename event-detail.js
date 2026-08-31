/* ===========================================================
   Event detail pages — background zoom-on-scroll
   Standalone script (these pages deliberately don't load the
   homepage's main.js — its loader/hero/venue code all targets
   elements that don't exist here). Just a slight, continuous zoom
   on the background photo tied to scrolling through the whole
   .event-detail block, so the page doesn't feel flat while reading.
   Fails silently if GSAP/ScrollTrigger didn't load — the background
   still shows, just static instead of zooming.
   =========================================================== */
document.addEventListener('DOMContentLoaded', () => {
  if(typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  const bg = document.querySelector('.event-detail-bg');
  if(!bg) return;

  gsap.to(bg, {
    scale: 1.3,
    ease: 'none',
    scrollTrigger: {
      trigger: '.event-detail',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true
    }
  });
});

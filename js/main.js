/* ===========================================================
   Culture Events Music & Production — interactions
   =========================================================== */

document.getElementById('year').textContent = new Date().getFullYear();

/* Fallback: if the hero video file is missing (e.g. before you upload
   your own), fall back to showing the poster image as a background. */
(function heroVideoFallback(){
  const video = document.getElementById('hero-video');
  const hero = document.getElementById('hero');
  video.addEventListener('error', () => {
    video.style.display = 'none';
    hero.style.backgroundImage = `url(${video.poster})`;
    hero.style.backgroundSize = 'cover';
    hero.style.backgroundPosition = 'center';
  }, true);
})();

/* -----------------------------------------------------------
   1. LOADER — counts 0% -> 25% -> 100%, then reveals the site
----------------------------------------------------------- */
(function loader(){
  const loaderEl = document.getElementById('loader');
  const percentEl = document.getElementById('loader-percent');
  const steps = [0, 25, 100];
  let i = 0;
  let revealed = false;

  function reveal(){
    if(revealed) return; // never run twice
    revealed = true;
    loaderEl.classList.add('loader-hide'); // pure-CSS fade, no library dependency
    setTimeout(() => {
      loaderEl.classList.add('loader-done');
      loaderEl.style.display = 'none';
      document.body.classList.add('loaded');
      startHeroAnimation();
    }, 850); // matches the CSS transition duration below
  }

  // delay (ms) held on each step before moving to the next one
  const stepHoldTime = [900, 1500, 500];

  function tick(){
    if(i >= steps.length){
      setTimeout(reveal, 400); // brief pause at 100% before fading out
      return;
    }
    percentEl.textContent = steps[i] + '%';
    const hold = stepHoldTime[i];
    i++;
    setTimeout(tick, hold);
  }
  tick();

  // absolute safety net: if anything above stalls (e.g. a tab was
  // backgrounded), never leave the visitor stuck on the loader
  setTimeout(reveal, 9000);
})();

/* Kicks off the hero scroll animation, falling back gracefully if the
   GSAP CDN scripts didn't load (e.g. no internet, blocked, opened
   straight from disk without a local server). */
function startHeroAnimation(){
  if(typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined'){
    try{
      initHeroAnimation();
      return;
    }catch(e){
      console.warn('GSAP hero animation failed, using fallback:', e);
    }
  }
  initHeroAnimationFallback();
}

/* Fallback with no external dependencies: just reveal the nav and the
   video once the visitor scrolls a bit. No pin / shrink-to-corner
   effect, but nothing breaks and the site stays usable. */
function initHeroAnimationFallback(){
  const nav = document.getElementById('site-nav');
  const hero = document.getElementById('hero');
  const heroVideo = document.getElementById('hero-video');
  const heroCopy = document.getElementById('hero-copy');
  heroVideo.style.opacity = 0;
  heroCopy.style.transition = 'opacity .6s ease, transform .6s ease';
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY > 40;
    heroVideo.style.transition = 'opacity .6s ease';
    heroVideo.style.opacity = scrolled ? 1 : 0;
    // copy is visible on landing, then fades/lifts away once scrolling starts
    heroCopy.style.opacity = scrolled ? 0 : 1;
    heroCopy.style.transform = scrolled ? 'translateY(-24px)' : 'translateY(0)';
    const heroBottom = hero.getBoundingClientRect().bottom;
    nav.classList.toggle('nav-visible', heroBottom < window.innerHeight * 0.6);
  });
}

/* -----------------------------------------------------------
   2. MOBILE NAV TOGGLE
----------------------------------------------------------- */
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.querySelector('.nav-links');
if(navToggle){
  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('nav-open');
  });
}

/* -----------------------------------------------------------
   3. HERO LOGO: ONE continuous move from big/centered to the nav's
      top-left slot, where it "docks" (becomes fixed) and stays put
      for the rest of the page. Video is hidden on landing and only
      fades in once the visitor starts scrolling.
----------------------------------------------------------- */
let heroScrollTrigger = null;

function initHeroAnimation(){
  gsap.registerPlugin(ScrollTrigger);

  const nav = document.getElementById('site-nav');
  const logo = document.getElementById('hero-logo-img');
  const logoWrap = document.getElementById('hero-logo-wrap');
  const logoTarget = document.getElementById('logo-target');
  const heroVideo = document.getElementById('hero-video');
  const heroCopy = document.getElementById('hero-copy');

  logo.style.cursor = 'pointer';
  logo.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  let docked = false;
  let startRect = null; // natural "big, centered" rect, no transform applied
  let targetRect = null; // where it should end up, in the nav

  // Docking re-parents the logo straight into <body>. Two reasons:
  // 1) The scrub tween keeps re-applying its final x/y/scale to `logo` on
  //    every scroll tick even after progress is clamped at 1 — that's just
  //    how scrub works — so resetting x/y/scale to 0 on dock would cause
  //    the next re-application to stack its offset on top of the fixed
  //    left/top and shoot the logo off-screen. We leave x/y/scale alone.
  // 2) GSAP's pin can leave a transform on an ancestor briefly; a
  //    position:fixed descendant of a transformed ancestor is positioned
  //    relative to THAT ancestor, not the viewport, which silently breaks
  //    "fixed" placement. Moving the logo to be a direct child of <body>
  //    sidesteps that entirely — body never has a transform on it.
  function dockLogo(){
    if(docked || !startRect) return;
    docked = true;
    gsap.set(logo, {
      position: 'fixed',
      left: startRect.left,
      top: startRect.top,
      height: startRect.height,
      width: 'auto'
      // x / y / scale deliberately left untouched
    });
    document.body.appendChild(logo);
  }

  function undockLogo(){
    if(!docked) return;
    docked = false;
    logoWrap.appendChild(logo); // back where the scrub tween expects it
    gsap.set(logo, { clearProps: 'position,left,top,height,width' });
  }

  function build(){
    startRect = logo.getBoundingClientRect();
    targetRect = logoTarget.getBoundingClientRect();

    gsap.set(logo, { transformOrigin: '0% 0%', clearProps: 'position,left,top,height,width' });
    // scaled up a bit so the upward drift below never exposes an empty
    // edge at the bottom of the frame (standard parallax over-size trick)
    gsap.set(heroVideo, { opacity: 0, scale: 1.15, transformOrigin: 'center center' });
    gsap.set(heroCopy, { opacity: 1, y: 0 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 0.6,
        pin: true,
        pinSpacing: true,
        onUpdate: self => nav.classList.toggle('nav-visible', self.progress > 0.85),
        onLeave: dockLogo,       // scrolled past the hero, going down
        onEnterBack: undockLogo  // scrolled back up into the hero
      }
    });

    // single continuous move: translate + scale together, big center -> small top-left
    tl.to(logo, {
      x: targetRect.left - startRect.left,
      y: targetRect.top - startRect.top,
      scale: targetRect.height / startRect.height,
      ease: 'none',
      duration: 1
    }, 0)
    // video is hidden on landing, fades in as scrolling begins, and then
    // simply STAYS visible — no early cutoff, no blank gap before Events
    .fromTo(heroVideo, { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.35 }, 0)
    // headline + body are visible on landing, then lift and fade away
    // early so they're gone well before the logo finishes its journey
    .to(heroCopy, { opacity: 0, y: -30, ease: 'none', duration: 0.3 }, 0)
    // video drifts upward for a subtle parallax feel — but only kicks in
    // partway through the scroll, not from the very first pixel, and it
    // stays fully visible throughout (no fade to black at any point)
    .to(heroVideo, { y: -70, ease: 'none', duration: 0.5 }, 0.5);

    heroScrollTrigger = tl.scrollTrigger;
  }

  build();

  // rebuild on resize so the docked position/scale stay accurate
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if(heroScrollTrigger) heroScrollTrigger.kill();
      if(docked){ docked = false; logoWrap.appendChild(logo); }
      gsap.set(logo, { clearProps: 'all' });
      build();
      ScrollTrigger.refresh();
    }, 250);
  });
}

/* -----------------------------------------------------------
   4. SIMPLE SCROLL-REVEAL FOR SECTION HEADS & GRID ITEMS
----------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  const revealTargets = document.querySelectorAll(
    '.section-head, .event-card, .portfolio-item, .artist-card, .venue-content, .venue-media'
  );

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealTargets.forEach(el => {
    el.classList.add('reveal');
    io.observe(el);
  });
});

/* ===========================================================
   Culture Events Music & Production — interactions
   =========================================================== */

/* Two separate browser behaviors both cause the same symptom — landing
   back on this page mid-scroll, with the hero/logo animation out of
   sync — when you hit Back from another page:
   1) bfcache can restore the DOM/JS exactly as frozen (docked logo,
      ScrollTrigger state) without re-running any code below.
   2) independent of bfcache, browsers auto-restore the old scroll
      position on history navigation (history.scrollRestoration
      defaults to "auto") — the <script> in index.html's <head> already
      turns that off, but this pageshow handler is the belt-and-braces
      backstop: force back to the top, and if it was a bfcache restore,
      force a real reload so every animation re-initializes cleanly
      instead of relying on frozen state. */
window.addEventListener('pageshow', (e) => {
  if(e.persisted){
    location.reload();
    return;
  }
  window.scrollTo(0, 0);
});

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
    }catch(e){
      console.warn('GSAP hero animation failed, using fallback:', e);
      initHeroAnimationFallback();
      initVenueAnimationFallback();
      return;
    }
    try{
      initVenueAnimation();
    }catch(e){
      console.warn('GSAP venue animation failed, using fallback:', e);
      initVenueAnimationFallback();
    }
    try{
      initSectionParallax();
    }catch(e){
      console.warn('GSAP section parallax failed, skipping (backgrounds stay static):', e);
    }
    return;
  }
  initHeroAnimationFallback();
  initVenueAnimationFallback();
  // no JS fallback needed for section-bg parallax: the CSS default
  // (scale:1.15, no translate) already displays each photo full-bleed
  // and static — just without the scroll-driven drift/zoom.
}

/* Fallback with no external dependencies: the venue "blinds" wipe is a
   GSAP scroll-tied effect with no simple CSS equivalent, so if GSAP
   isn't available we just skip the animation entirely and show
   everything — better than a permanently black, un-openable section. */
function initVenueAnimationFallback(){
  const blinds = document.querySelectorAll('#venue-blinds .blind');
  const overlay = document.getElementById('venue-overlay');
  const introTitle = document.getElementById('venue-intro-title');
  const copy = document.getElementById('venue-copy');
  const cards = document.querySelectorAll('#venue-cards .venue-card');
  const cta = document.getElementById('venue-cta');

  blinds.forEach(b => { b.style.display = 'none'; });
  if(overlay) overlay.style.opacity = 1;
  if(introTitle) introTitle.style.display = 'none';
  if(copy) copy.style.opacity = 1;
  cards.forEach(c => { c.style.opacity = 1; });
  if(cta) cta.style.opacity = 1;
}

/* Fallback with no external dependencies: just reveal the nav and the
   video once the visitor scrolls a bit. No pin / shrink-to-corner
   effect, but nothing breaks and the site stays usable. */
function initHeroAnimationFallback(){
  const nav = document.getElementById('site-nav');
  const hero = document.getElementById('hero');
  const heroHeadline = document.getElementById('hero-headline');
  const heroBody = document.getElementById('hero-body');
  const heroCta = document.getElementById('hero-cta');
  heroBody.style.opacity = 0;
  heroCta.style.opacity = 0;
  heroHeadline.style.transition = 'opacity .6s ease, transform .6s ease';
  heroBody.style.transition = 'opacity .6s ease, transform .6s ease';
  heroCta.style.transition = 'opacity .6s ease, transform .6s ease';
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY > 40;
    // headline is visible on landing, then fades away once scrolling starts
    heroHeadline.style.opacity = scrolled ? 0 : 1;
    heroHeadline.style.transform = scrolled ? 'translateY(-20px)' : 'translateY(0)';
    // body + About Us button are hidden on landing, appear once scrolling starts
    heroBody.style.opacity = scrolled ? 1 : 0;
    heroBody.style.transform = scrolled ? 'translateY(0)' : 'translateY(20px)';
    heroCta.style.opacity = scrolled ? 1 : 0;
    heroCta.style.transform = scrolled ? 'translateY(0)' : 'translateY(20px)';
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
let heroTimeline = null;

// Set by initHeroAnimation once it's run, and called from ONE shared
// resize handler way below (search "COORDINATED RESIZE").
//
// IMPORTANT: this deliberately never kills/recreates a PINNED
// ScrollTrigger on resize anymore. An earlier version did (for both
// hero and venue), on the theory that fresh pixel measurements needed
// a fresh timeline — but killing a pin and creating a new one WHILE
// the page is scrolled away from the very top (e.g. maximize -> scroll
// down -> restore window -> scroll up) is exactly what caused the
// worse follow-up bug: a full black screen at the hero, because a
// freshly-created pin doesn't necessarily know how to correctly
// position itself relative to a scroll position that's already deep
// into its own range. GSAP's own ScrollTrigger.refresh() is what's
// actually designed to recalculate pin geometry safely at any scroll
// position, for a trigger that's never been killed.
//
// The ONLY thing that genuinely needs fresh numbers on resize is the
// logo's x/y/scale tween, since its target values are real measured
// pixel deltas (from the logo's natural spot to the nav's target slot)
// that shift with viewport size / breakpoints. Nothing else in the
// hero or venue timelines depends on measured rects — they're all
// relative offsets (opacity, xPercent, small fixed y nudges, a plain
// scale range) that stay correct at any viewport size on their own.
// So: remeasure and mutate just that ONE tween's vars + invalidate()
// it, then let ScrollTrigger.refresh() handle all pin geometry for
// every trigger on the page (hero, venue, the section-bg parallax
// tweens) without ever tearing any of them down.
let rebuildHero = null;
let syncHeroDock = null;
let heroLogoTween = null;

function initHeroAnimation(){
  gsap.registerPlugin(ScrollTrigger);

  const nav = document.getElementById('site-nav');
  const logo = document.getElementById('hero-logo-img');
  const logoWrap = document.getElementById('hero-logo-wrap');
  const logoTarget = document.getElementById('logo-target');
  const heroHeadline = document.getElementById('hero-headline');
  const heroBody = document.getElementById('hero-body');
  const heroCta = document.getElementById('hero-cta');
  const heroMosaicGrid = document.getElementById('hero-mosaic-grid');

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

  // dockLogo/undockLogo normally only fire from a scroll CROSSING the
  // pin boundary (onLeave/onEnterBack) — they never run just because
  // the page loaded already scrolled past the hero (e.g. the browser
  // restored a mid-page scroll position on load/reload), and a resize
  // rebuild resets `docked` to false unconditionally before rebuilding.
  // Either case leaves the logo in whatever state it last had instead
  // of the one that actually matches where the page is scrolled to —
  // that mismatch is the "logo jumps/isn't centered" bug. Call this
  // right after (re)building to force the correct state immediately,
  // with no dependency on a scroll event happening afterwards.
  //
  // Deliberately reads heroScrollTrigger.progress rather than
  // #hero.getBoundingClientRect(): while #hero is pinned, its rect
  // stays visually frozen at the top of the viewport for the entire
  // pinned scroll range (that's what "pinned" means), so a rect check
  // can't tell "just entered the pin" apart from "scrolled all the way
  // past it" — right after a resize rebuild that misjudgment reverted
  // the logo to its natural bottom-anchored .hero-logo-wrap spot
  // instead of re-docking it, i.e. the "logo drops to the bottom" bug.
  // ScrollTrigger's own .progress (0 = top of pin, 1 = fully past it)
  // doesn't have that ambiguity.
  function syncDockState(){
    if(!heroScrollTrigger) return;
    if(heroScrollTrigger.progress >= 1){
      // dockLogo() freezes the logo in place by adding fixed left/top
      // (from startRect) on top of whatever x/y/scale transform the
      // scrub tween has already rendered onto it — the two are only
      // guaranteed to add up to the correct nav position if that
      // transform reflects progress 1 *before* dockLogo reads it.
      // During normal scrolling that's already true by the time
      // onLeave fires, but right after a resize rebuild there's no
      // such guarantee — ScrollTrigger.refresh() recalculates
      // positions but rendering the tween itself can lag a tick,
      // which is exactly what left the logo "shrinking in place"
      // instead of moving: the fixed left/top was fresh, but the
      // transform sitting on top of it was stale. Force it to render
      // right now, synchronously, before docking.
      if(heroTimeline) heroTimeline.progress(1, true);
      dockLogo();
    } else {
      undockLogo();
    }
  }

  function build(){
    startRect = logo.getBoundingClientRect();
    targetRect = logoTarget.getBoundingClientRect();

    gsap.set(logo, { transformOrigin: '0% 0%', clearProps: 'position,left,top,height,width' });
    gsap.set(heroHeadline, { opacity: 1, filter: 'blur(0px)' });
    gsap.set(heroBody, { opacity: 0, y: 20 });
    gsap.set(heroCta, { opacity: 0, y: 20 });
    gsap.set(heroMosaicGrid, { scale: 3, transformOrigin: 'center center' });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        // trimmed back down from before — there's no longer a "hold"
        // stretch after body copy disappears, so the pin doesn't need as
        // much runway; once body copy is gone there's barely any scroll
        // left before it releases straight into Events
        end: '+=140%',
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
    // headline is visible on landing next to the logo, then dissolves
    // away in a blur early on so it's gone well before the logo finishes
    .to(heroHeadline, { opacity: 0, filter: 'blur(16px)', ease: 'none', duration: 0.2 }, 0)
    // --- BODY COPY / CTA appear right after the headline is gone... ---
    .fromTo(heroBody, { opacity: 0, y: 20 }, { opacity: 1, y: 0, ease: 'none', duration: 0.16 }, 0.22)
    // "About Us" button moves exactly in step with the body copy above it —
    // same start time, same offset, same duration
    .fromTo(heroCta, { opacity: 0, y: 20 }, { opacity: 1, y: 0, ease: 'none', duration: 0.16 }, 0.22)
    // --- ...at that exact same moment, the video zooms out revealing the
    // mosaic. Stops at scale:1 — its natural, unscaled size, where the
    // 3x3 grid exactly tiles the full hero with zero gaps around it —
    // but it doesn't need to actually GET there. It keeps zooming right
    // up to the end of the pin; whatever state it's in the moment the
    // pin releases just disappears behind Events as normal scrolling
    // carries it up and away — no requirement to sit fully revealed. ---
    .to(heroMosaicGrid, { scale: 1, ease: 'none', duration: 0.78 }, 0.22)
    // --- BODY COPY / CTA disappear, then there's only a short stretch of
    // scroll left before the pin releases — so continuing to scroll
    // right after they're gone leads straight into the video/mosaic
    // disappearing behind Events, with no dead gap in between ---
    .to(heroBody, { opacity: 0, y: -20, ease: 'none', duration: 0.13 }, 0.78)
    .to(heroCta, { opacity: 0, y: -20, ease: 'none', duration: 0.13 }, 0.78);

    // reference to just the logo's own tween, so a resize can update its
    // target x/y/scale numbers in place without touching the rest of the
    // timeline or the pin (see the big comment above initHeroAnimation)
    heroLogoTween = tl.getTweensOf(logo)[0];
    heroScrollTrigger = tl.scrollTrigger;
    heroTimeline = tl;
  }

  build();
  syncDockState();

  // Exposed for the single shared resize handler (see "COORDINATED
  // RESIZE" below). Does NOT kill/recreate the ScrollTrigger or pin —
  // just remeasures the logo's natural/target rects (undocking it
  // first if needed, since measuring it while docked would capture its
  // fixed nav position instead of its natural bottom-left one) and
  // feeds the fresh numbers into the existing tween via invalidate().
  // ScrollTrigger.refresh() (called centrally, after this) handles all
  // pin geometry; syncHeroDock (also called centrally, after that)
  // re-applies the correct docked/undocked state afterward.
  rebuildHero = () => {
    if(docked){
      docked = false;
      logoWrap.appendChild(logo);
      gsap.set(logo, { clearProps: 'position,left,top,height,width' });
    }
    startRect = logo.getBoundingClientRect();
    targetRect = logoTarget.getBoundingClientRect();
    if(heroLogoTween){
      heroLogoTween.vars.x = targetRect.left - startRect.left;
      heroLogoTween.vars.y = targetRect.top - startRect.top;
      heroLogoTween.vars.scale = targetRect.height / startRect.height;
      heroLogoTween.invalidate();
    }
  };
  syncHeroDock = syncDockState;
}

/* -----------------------------------------------------------
   3b. VENUE: black-screen "blinds" transition into Café du Vieux
       Conseil — Volt's green-screen wipe before "Projects", recreated
       in black. Pinned + scrubbed like the hero, extended to +180% so
       there's room for the extra staggered reveals: title fades away,
       horizontal black strips slide apart (staggered) to reveal the
       venue photo, a dark overlay fades in for legibility, headline +
       sub-headline fade up, then the 4 cards pop in one by one below
       them, then the "Plan Your Event" button.
----------------------------------------------------------- */
function initVenueAnimation(){
  const overlay = document.getElementById('venue-overlay');
  const blinds = document.querySelectorAll('#venue-blinds .blind');
  const introTitle = document.getElementById('venue-intro-title');
  const copy = document.getElementById('venue-copy');
  const cards = document.querySelectorAll('#venue-cards .venue-card');
  const cta = document.getElementById('venue-cta');

  if(!overlay || !blinds.length || !introTitle || !copy) return;

  // Built once, on load, and never killed/rebuilt again. None of this
  // timeline's values are measured pixel rects — they're all relative
  // (opacity, xPercent, small fixed y offsets) — so they stay correct
  // at any viewport size on their own. The pin's own start/end/spacer
  // geometry is what actually depends on viewport size, and that's
  // exactly what the shared ScrollTrigger.refresh() (see "COORDINATED
  // RESIZE" below) recalculates for every trigger on the page,
  // including this one, without needing to touch it directly.
  //
  // (An earlier version DID kill + rebuild this on resize, on the
  // theory that resize handling was missing entirely — but killing and
  // recreating a PINNED ScrollTrigger while the page is scrolled away
  // from its start is fragile and turned out to cause a worse bug
  // elsewhere: see the big comment above initHeroAnimation. Removed.)
  function build(){
    gsap.set(overlay, { opacity: 0 });
    gsap.set(copy, { opacity: 0, y: 30 });
    gsap.set(introTitle, { opacity: 1, y: 0 });
    gsap.set(blinds, { xPercent: 0 });
    gsap.set(cards, { opacity: 0, y: 20 });
    gsap.set(cta, { opacity: 0, y: 20 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#venue',
        start: 'top top',
        end: '+=180%', // extra scroll runway for the cards/button stagger below
        scrub: 0.6,
        pin: true,
        pinSpacing: true
      }
    });

    // 1. "Our Home. Our Story." is visible on entry, then lifts + fades away
    tl.to(introTitle, { opacity: 0, y: -40, ease: 'none', duration: 0.15 }, 0.05);

    // 2. blinds slide apart — alternating left/right, staggered — revealing
    //    the venue photo underneath
    blinds.forEach((blind, i) => {
      const dir = i % 2 === 0 ? -100 : 100;
      tl.to(blind, { xPercent: dir, ease: 'none', duration: 0.2 }, 0.15 + i * 0.015);
    });

    // 3. dark overlay fades in over the revealed photo for legibility
    tl.to(overlay, { opacity: 1, ease: 'none', duration: 0.15 }, 0.35);

    // 4. headline + sub-headline fade up into place
    tl.to(copy, { opacity: 1, y: 0, ease: 'none', duration: 0.15 }, 0.45);

    // 5. the 4 cards pop in one by one, just below the sub-headline
    cards.forEach((card, i) => {
      tl.to(card, { opacity: 1, y: 0, ease: 'none', duration: 0.15 }, 0.62 + i * 0.05);
    });

    // 6. "Plan Your Event" appears last, once all the cards are in
    if(cta){
      tl.fromTo(cta, { opacity: 0, y: 20 }, { opacity: 1, y: 0, ease: 'none', duration: 0.15 }, 0.85);
    }
  }

  build();
}

/* -----------------------------------------------------------
   COORDINATED RESIZE — a single resize handler for the whole page.
   Deliberately does NOT kill/recreate any pinned ScrollTrigger (hero or
   venue) — see the big comment above initHeroAnimation for why that
   turned out to be fragile (caused a full black screen at the hero
   after maximize -> scroll down -> restore window -> scroll up).
   Instead: update the logo's tween numbers in place, let
   ScrollTrigger.refresh() recalculate every trigger's pin geometry for
   the new viewport size (safe at any scroll position, for triggers
   that were never killed), then re-sync the logo's docked/undocked
   state against the now-settled layout.
----------------------------------------------------------- */
let heroResizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(heroResizeTimer);
  heroResizeTimer = setTimeout(() => {
    if(rebuildHero) rebuildHero();
    if(typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    if(syncHeroDock) syncHeroDock();
  }, 250);
});

/* -----------------------------------------------------------
   3c. SECTION BACKGROUND PARALLAX + ZOOM — the moody photos behind
       #events / #portfolio / #shop drift upward slower than the actual
       scroll (classic parallax) while slowly zooming in, so they read
       as alive rather than static wallpaper. Not pinned: each section
       scrolls through normally, the effect just tracks how far the
       section itself has moved through the viewport (scrub, no pin).
----------------------------------------------------------- */
function initSectionParallax(){
  document.querySelectorAll('[data-parallax-bg]').forEach(bg => {
    const section = bg.closest('section');
    if(!section) return;

    gsap.set(bg, { opacity: 0, yPercent: -8, scale: 1.15 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });

    // drift + zoom run continuously across the whole pass through the
    // section (unchanged from before)...
    tl.to(bg, { yPercent: 8, scale: 1.3, ease: 'none', duration: 1 }, 0)
      // ...but the photo itself now cross-fades: invisible at the very
      // top edge, materializes in over the first ~22% of the section,
      // holds fully visible through the middle, then dissolves back to
      // invisible over the last ~22% — so it emerges out of black and
      // sinks back into black instead of appearing/disappearing with a
      // hard cut at the section boundary.
      .to(bg, { opacity: 1, ease: 'none', duration: 0.22 }, 0)
      .to(bg, { opacity: 0, ease: 'none', duration: 0.22 }, 0.78);
  });
}

/* -----------------------------------------------------------
   4. SIMPLE SCROLL-REVEAL FOR SECTION HEADS & GRID ITEMS
----------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  const revealTargets = document.querySelectorAll(
    '.section-head, .event-card, .portfolio-item, .merch-card'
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

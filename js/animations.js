document.addEventListener('DOMContentLoaded', () => {
  gsap.registerPlugin(ScrollTrigger);

  // 1. Lenis Smooth Scroll + Synced Audio + Velocity Marquee + Progress Bar
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true
  });

  const progressBar = document.getElementById('scroll-progress-bar');
  const kineticTrack = document.getElementById('kinetic-track');
  let marqueeX = 0;
  let lastScrollPos = 0;

  lenis.on('scroll', (e) => {
    ScrollTrigger.update();
    const deltaY = e.scroll - lastScrollPos;
    lastScrollPos = e.scroll;

    // Bunyi roda gigi scroll mengikuti jarak perpindahan animasi
    if (window.soundEngine) {
      window.soundEngine.playScrollStep(deltaY, e.velocity);
    }

    if (progressBar && e.limit > 0) {
      progressBar.style.width = `${(e.scroll / e.limit) * 100}%`;
    }

    if (kineticTrack) {
      marqueeX -= (1.5 + e.velocity * 0.35);
      if (marqueeX <= -50) marqueeX = 0;
      if (marqueeX > 0) marqueeX = -50;
    }
  });

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
    if (kineticTrack) {
      marqueeX -= 0.035;
      if (marqueeX <= -50) marqueeX = 0;
      kineticTrack.style.transform = `translateX(${marqueeX}%)`;
    }
  });
  gsap.ticker.lagSmoothing(0);

  // Bunyi lembut saat memasuki setiap section utama
  gsap.utils.toArray('section').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 55%',
      onEnter: () => {
        if (window.soundEngine) window.soundEngine.playSectionLock();
      }
    });
  });

  // 2. Bessinski Cover Entrance & Scroll Parallax Zoom
  gsap.from('.giant-title', {
    y: 80,
    opacity: 0,
    duration: 1.1,
    ease: 'power4.out'
  });

  gsap.from('.cover-center-frame', {
    scale: 0.88,
    opacity: 0,
    duration: 1.2,
    ease: 'power3.out'
  });

  gsap.to('#cover-frame', {
    scale: 1.22,
    yPercent: 12,
    ease: 'none',
    scrollTrigger: {
      trigger: '.bessinski-cover',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    }
  });

  gsap.to('#cover-title', {
    yPercent: -35,
    ease: 'none',
    scrollTrigger: {
      trigger: '.bessinski-cover',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    }
  });

  // 3. Staff Pass Entrance
  gsap.from('.staff-pass-card', {
    y: 60,
    rotate: -2,
    opacity: 0,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.dossier-section',
      start: 'top 78%'
    }
  });

  // 4. Lagoon Park Style Stacking Cards Depth Effect + Sound Lock
  const stackCards = gsap.utils.toArray('.stack-card');
  stackCards.forEach((card, index) => {
    if (index < stackCards.length - 1 && window.innerWidth > 960) {
      gsap.to(card, {
        scale: 0.94,
        opacity: 0.65,
        ease: 'none',
        scrollTrigger: {
          trigger: stackCards[index + 1],
          start: 'top 80%',
          end: 'top 20%',
          scrub: true,
          onEnter: () => {
            if (window.soundEngine) window.soundEngine.playSectionLock();
          }
        }
      });
    }
  });
});

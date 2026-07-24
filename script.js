/* =========================================================================
   Mohammed & Naglaa — Wedding Invitation
   Vanilla JS: petals, envelope, reveals, countdown, gallery, RSVP, music
   ========================================================================= */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     1. Floating petals + ambient particles (canvas, 60fps target)
  --------------------------------------------------------------------- */
  const canvas = document.getElementById('petal-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, dpr;

  function resizeCanvas(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const PETAL_COLORS = ['#E9D6AE','#C6A15B','#F1E4D6','#E3C284','#FBF6EC'];
  const petalCount = prefersReducedMotion ? 0 : (window.innerWidth < 640 ? 12 : 22);

  class Petal{
    constructor(){ this.reset(true); }
    reset(initial){
      this.x = Math.random() * W;
      this.y = initial ? Math.random() * H : -20;
      this.size = 6 + Math.random() * 8;
      this.speedY = 0.35 + Math.random() * 0.6;
      this.speedX = (Math.random() - 0.5) * 0.6;
      this.sway = Math.random() * Math.PI * 2;
      this.swaySpeed = 0.008 + Math.random() * 0.012;
      this.rotation = Math.random() * 360;
      this.rotationSpeed = (Math.random() - 0.5) * 1.2;
      this.color = PETAL_COLORS[Math.floor(Math.random()*PETAL_COLORS.length)];
      this.opacity = 0.5 + Math.random() * 0.4;
    }
    update(){
      this.sway += this.swaySpeed;
      this.x += this.speedX + Math.sin(this.sway) * 0.6;
      this.y += this.speedY;
      this.rotation += this.rotationSpeed;
      if(this.y > H + 20) this.reset(false);
      if(this.x > W + 20) this.x = -20;
      if(this.x < -20) this.x = W + 20;
    }
    draw(){
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation * Math.PI/180);
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      // simple petal shape: teardrop
      ctx.moveTo(0, -this.size);
      ctx.quadraticCurveTo(this.size*0.8, 0, 0, this.size);
      ctx.quadraticCurveTo(-this.size*0.8, 0, 0, -this.size);
      ctx.fill();
      ctx.restore();
    }
  }

  const petals = Array.from({length: petalCount}, () => new Petal());

  function animatePetals(){
    ctx.clearRect(0,0,W,H);
    petals.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animatePetals);
  }
  if(petalCount > 0) requestAnimationFrame(animatePetals);

  /* ---------------------------------------------------------------------
     2. Envelope open interaction
  --------------------------------------------------------------------- */
  const envelope = document.getElementById('envelope');
  const skipBtn = document.getElementById('skip-btn');
  const scrollCue = document.getElementById('scroll-cue');
  const mainContent = document.getElementById('main-content');
  let envelopeOpened = false;

  function openEnvelope(){
    if(envelopeOpened) return;
    envelopeOpened = true;
    envelope.classList.add('is-open');
    setTimeout(() => {
      skipBtn.classList.add('visible');
      scrollCue.style.opacity = '1';
    }, 900);
  }

  envelope.addEventListener('click', openEnvelope);
  envelope.addEventListener('keydown', (e) => {
    if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openEnvelope(); }
  });

  function revealMainContent(){
    mainContent.classList.add('is-visible');
    document.querySelectorAll('.main-content .reveal').forEach(el => io.observe(el));
  }

  skipBtn.addEventListener('click', () => {
    revealMainContent();
    document.getElementById('main-content').scrollIntoView({behavior: prefersReducedMotion ? 'auto' : 'smooth'});
  });

  // Reveal main content on first scroll intent past hero too
  let contentRevealed = false;
  window.addEventListener('scroll', () => {
    if(!contentRevealed && window.scrollY > window.innerHeight * 0.4){
      contentRevealed = true;
      revealMainContent();
    }
    scrollCue.style.opacity = window.scrollY > 40 ? '0' : (envelopeOpened ? '1' : '0');
  }, { passive:true });

  /* ---------------------------------------------------------------------
     3. Scroll reveal system (IntersectionObserver)
  --------------------------------------------------------------------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  // hero reveals observe immediately
  document.querySelectorAll('.hero .reveal').forEach(el => io.observe(el));

  /* ---------------------------------------------------------------------
     4. Countdown timer -> 1 June 2027, 8:00 PM
  --------------------------------------------------------------------- */
  const WEDDING_DATE = new Date('2027-06-01T20:00:00');
  const elDays = document.getElementById('cd-days');
  const elHours = document.getElementById('cd-hours');
  const elMins = document.getElementById('cd-mins');
  const elSecs = document.getElementById('cd-secs');

  function pad(n){ return String(n).padStart(2,'0'); }

  function updateCountdown(){
    const now = new Date();
    let diff = WEDDING_DATE - now;
    if(diff < 0) diff = 0;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    elDays.textContent = pad(days);
    elHours.textContent = pad(hours);
    elMins.textContent = pad(mins);
    elSecs.textContent = pad(secs);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------------------------------------------------------------------
     5. Gallery lightbox
  --------------------------------------------------------------------- */
  const galleryItems = Array.from(document.querySelectorAll('.gallery__item'));
  const lightbox = document.getElementById('lightbox');
  const lightboxFrame = document.getElementById('lightbox-frame');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  let currentIndex = 0;

  function openLightbox(index){
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentIndex];
    lightboxFrame.innerHTML = item.innerHTML.replace('</i>','</i>'); // reuse icon
    lightboxFrame.style.background = `linear-gradient(155deg, ${getComputedStyle(item).getPropertyValue('--tint') || '#e8d3ad'}, var(--ivory))`;
    lightboxCaption.textContent = item.dataset.caption || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox(){
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  }

  galleryItems.forEach((item, i) => item.addEventListener('click', () => openLightbox(i)));
  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => openLightbox(currentIndex - 1));
  lightboxNext.addEventListener('click', () => openLightbox(currentIndex + 1));
  lightbox.addEventListener('click', (e) => { if(e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if(!lightbox.classList.contains('is-open')) return;
    if(e.key === 'Escape') closeLightbox();
    if(e.key === 'ArrowLeft') openLightbox(currentIndex - 1);
    if(e.key === 'ArrowRight') openLightbox(currentIndex + 1);
  });

  /* ---------------------------------------------------------------------
     6. RSVP form
  --------------------------------------------------------------------- */
  const rsvpForm = document.getElementById('rsvp-form');
  const rsvpSuccess = document.getElementById('rsvp-success');

  rsvpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if(!rsvpForm.checkValidity()){ rsvpForm.reportValidity(); return; }
    rsvpForm.classList.add('is-loading');

    // Simulated submit — replace with real endpoint (fetch/Formspree/EmailJS etc.)
    setTimeout(() => {
      rsvpForm.classList.remove('is-loading');
      rsvpForm.classList.add('is-hidden');
      rsvpSuccess.classList.add('visible');
    }, 1100);
  });

  /* ---------------------------------------------------------------------
     7. Background music toggle
  --------------------------------------------------------------------- */
  const musicBtn = document.getElementById('music-toggle');
  const bgMusic = document.getElementById('bg-music');
  let isPlaying = false;

  musicBtn.addEventListener('click', () => {
    if(isPlaying){
      bgMusic.pause();
      musicBtn.classList.remove('playing');
    } else {
      bgMusic.volume = 0.5;
      bgMusic.play().catch(() => { /* file missing or autoplay blocked — silently ignore */ });
      musicBtn.classList.add('playing');
    }
    isPlaying = !isPlaying;
  });

})();

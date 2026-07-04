(function () {
  'use strict';

  /* ============================================================
     STATE
     ============================================================ */
  const state = {
    data: null,
    musicPlaying: false,
    countdownInterval: null,
    particles: [],
    particleFrameId: null,
  };

  /* ============================================================
     DOM REFS
     ============================================================ */
  const $ = (id) => document.getElementById(id);

  const dom = {
    heroTitle: $('heroTitle'),
    heroSubtitle: $('heroSubtitle'),
    heroDescription: $('heroDescription'),
    destName: $('destName'),
    destDesc: $('destDesc'),
    destDate: $('destDate'),
    destTime: $('destTime'),
    destPlace: $('destPlace'),
    countDays: $('countDays'),
    countHours: $('countHours'),
    countMinutes: $('countMinutes'),
    countSeconds: $('countSeconds'),
    timeline: $('timeline'),
    packingGrid: $('packingGrid'),
    guestsGrid: $('guestsGrid'),
    guestsCount: $('guestsCount'),
    contactName: $('contactName'),
    contactNumber: $('contactNumber'),
    musicBtn: $('musicBtn'),
    bgMusic: $('bgMusic'),
    rsvpBtn: $('rsvpBtn'),
    heroRsvpBtn: $('heroRsvpBtn'),
    rsvpModal: $('rsvpModal'),
    modalClose: $('modalClose'),
    rsvpForm: $('rsvpForm'),
    rsvpSuccess: $('rsvpSuccess'),
    guestName: $('guestName'),
    guestStatus: $('guestStatus'),
    guestMessage: $('guestMessage'),
    canvas: $('particles'),
    hero: $('hero'),
    /* intro */
    introOverlay: $('introOverlay'),
    introBtn: $('introBtn'),
    introGreeting: $('introGreeting'),
    introTitle: $('introTitle'),
    introSub: $('introSub'),
    introDesc: $('introDesc'),
  };

  /* ============================================================
     GOLDEN SPARKLE PARTICLES (Canvas)
     ============================================================ */
  function initParticles() {
    const canvas = dom.canvas;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);

    const COUNT = 60;
    state.particles = [];

    for (let i = 0; i < COUNT; i++) {
      state.particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 2.5 + 0.5,
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.3 - 0.15,
        opacity: Math.random() * 0.6 + 0.1,
        pulseSpeed: Math.random() * 0.02 + 0.008,
        pulsePhase: Math.random() * Math.PI * 2,
        hue: Math.random() * 30 + 35,  /* 35-65: warm gold range */
        sat: Math.random() * 20 + 60,
        light: Math.random() * 20 + 55,
      });
    }

    function drawParticles() {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);

      for (let p of state.particles) {
        const pulse = Math.sin(Date.now() * p.pulseSpeed + p.pulsePhase) * 0.4 + 0.6;
        const alpha = p.opacity * pulse;
        const radius = p.size * (pulse * 0.4 + 0.6);

        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, ${p.sat}%, ${p.light}%, ${alpha})`;
        ctx.fill();

        if (radius > 1.2) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius * 0.4, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(45, 80%, 90%, ${alpha * 0.5})`;
          ctx.fill();
        }

        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;
      }

      state.particleFrameId = requestAnimationFrame(drawParticles);
    }

    drawParticles();
  }

  /* ============================================================
     LOAD JSON
     ============================================================ */
  async function loadData() {
    try {
      const res = await fetch('data.json');
      if (!res.ok) throw new Error('Failed to load data.json');
      state.data = await res.json();
      return state.data;
    } catch (err) {
      console.error(err);
      document.body.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:center;height:100vh;flex-direction:column;gap:16px;font-family:Inter,sans-serif;color:#FFF8E7;background:#0D0806;text-align:center;padding:20px">' +
        '<span style="font-size:3rem;opacity:0.5">&#x2726;</span>' +
        '<h2 style="font-weight:300;letter-spacing:2px">Could not load invitation data</h2>' +
        '<p style="color:rgba(255,248,231,0.5);font-size:0.85rem">Make sure <strong>data.json</strong> exists in the same folder</p>' +
        '</div>';
      return null;
    }
  }

  /* ============================================================
     RENDER
     ============================================================ */
  function renderIntro(data) {
    dom.introGreeting.textContent = 'You\'re Invited!';
    dom.introTitle.textContent = data.title;
    dom.introSub.textContent = data.subtitle;
    dom.introDesc.textContent = data.description;
  }

  function renderHero(data) {
    document.title = data.title;
    dom.heroTitle.textContent = data.title;
    dom.heroSubtitle.textContent = data.subtitle;
    dom.heroDescription.textContent = data.description;
  }

  function renderDestination(data) {
    dom.destName.textContent = data.destination;
    dom.destDesc.textContent = data.description;
    dom.destDate.textContent = data.travelDate;
    dom.destTime.textContent = data.meetingTime;
    dom.destPlace.textContent = data.meetingPlace;
  }

  function renderItinerary(data) {
    if (!data.itinerary || !data.itinerary.length) return;
    dom.timeline.innerHTML = '';
    data.itinerary.forEach((item, i) => {
      const el = document.createElement('div');
      el.className = 'timeline-item';
      el.style.transitionDelay = (i * 0.2) + 's';
      el.innerHTML =
        '<div class="timeline-dot"></div>' +
        '<div class="timeline-day">' + esc(item.day) + '</div>' +
        '<div class="timeline-title">' + esc(item.title || '') + '</div>' +
        '<div class="timeline-activities">' + esc(item.activities) + '</div>';
      dom.timeline.appendChild(el);
    });
  }

  function renderPacking(data) {
    if (!data.thingsToBring || !data.thingsToBring.length) return;
    dom.packingGrid.innerHTML = '';
    data.thingsToBring.forEach((item) => {
      const el = document.createElement('div');
      el.className = 'packing-item';
      el.innerHTML =
        '<div class="packing-check"></div>' +
        '<span class="packing-text">' + esc(item) + '</span>';
      el.addEventListener('click', function () {
        this.classList.toggle('checked');
        const check = this.querySelector('.packing-check');
        check.textContent = this.classList.contains('checked') ? '\u2713' : '';
      });
      dom.packingGrid.appendChild(el);
    });
  }

  function renderGuests(data) {
    if (!data.guests || !data.guests.length) return;
    dom.guestsGrid.innerHTML = '';
    data.guests.forEach((guest) => {
      const initials = guest.name
        .split(' ')
        .map(w => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
      const el = document.createElement('div');
      el.className = 'guest-card';
      el.innerHTML =
        '<div class="guest-avatar">' + esc(initials) + '</div>' +
        '<div class="guest-name">' + esc(guest.name) + '</div>';
      dom.guestsGrid.appendChild(el);
    });
    dom.guestsCount.textContent = data.guests.length + ' amazing people';
  }

  function renderContact(data) {
    dom.contactName.textContent = data.contactPerson;
    dom.contactNumber.textContent = data.contactNumber || '';
  }

  function renderPalms() {
    /* palms are inline SVG in HTML */
  }

  function esc(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  /* ============================================================
     COUNTDOWN
     ============================================================ */
  function startCountdown(dateStr) {
    let target = new Date(dateStr).getTime();
    if (isNaN(target)) {
      target = new Date(dateStr.replace(/-/g, '/')).getTime();
    }
    if (isNaN(target)) return;

    function update() {
      const now = Date.now();
      const diff = Math.max(0, target - now);

      dom.countDays.textContent   = String(Math.floor(diff / 86400000)).padStart(2, '0');
      dom.countHours.textContent  = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
      dom.countMinutes.textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      dom.countSeconds.textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');

      if (diff <= 0) {
        clearInterval(state.countdownInterval);
        ['countDays','countHours','countMinutes','countSeconds'].forEach(id => $(id).textContent = '00');
      }
    }

    update();
    state.countdownInterval = setInterval(update, 1000);
  }

  /* ============================================================
     MUSIC
     ============================================================ */
  function initMusic(src) {
    if (!src) {
      dom.musicBtn.style.display = 'none';
      return;
    }
    dom.bgMusic.src = src;
    dom.bgMusic.load();
  }

  async function toggleMusic() {
    try {
      if (state.musicPlaying) {
        dom.bgMusic.pause();
        state.musicPlaying = false;
        dom.musicBtn.classList.remove('playing');
        dom.musicBtn.querySelector('.music-label').textContent = 'Play';
      } else {
        if (dom.bgMusic.readyState === 0) dom.bgMusic.load();
        await dom.bgMusic.play();
        state.musicPlaying = true;
        dom.musicBtn.classList.add('playing');
        dom.musicBtn.querySelector('.music-label').textContent = 'Now Playing';
      }
    } catch (err) {
      console.warn('Music error:', err);
      state.musicPlaying = false;
      dom.musicBtn.classList.remove('playing');
      dom.musicBtn.querySelector('.music-label').textContent = 'Play';
    }
  }

  /* ============================================================
     RSVP MODAL
     ============================================================ */
  function openModal() {
    dom.rsvpModal.classList.add('active');
    dom.rsvpSuccess.classList.remove('active');
    dom.rsvpForm.style.display = 'block';
    dom.rsvpForm.reset();
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    dom.rsvpModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  function handleRsvpSubmit(e) {
    e.preventDefault();
    dom.rsvpForm.style.display = 'none';
    dom.rsvpSuccess.classList.add('active');
    setTimeout(closeModal, 2500);
  }

  /* ============================================================
     SCROLL ANIMATIONS
     ============================================================ */
  function initScrollAnimations() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    document.querySelectorAll('.fade-in').forEach((el) => observer.observe(el));
    document.querySelectorAll('.timeline-item').forEach((el) => observer.observe(el));
  }

  /* ============================================================
     HERO PARALLAX
     ============================================================ */
  function initParallax() {
    const hero = dom.hero;
    if (!hero) return;

    let ticking = false;

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrolled = window.pageYOffset;
          const maxScroll = window.innerHeight;

          if (scrolled <= maxScroll) {
            const progress = scrolled / maxScroll;

            const sunGlow = hero.querySelector('.sun-glow');
            const sunCore = hero.querySelector('.sun-core');
            const content = hero.querySelector('.hero-content');
            const palms = hero.querySelectorAll('.palm-left, .palm-right');

            if (sunGlow) sunGlow.style.transform = `translateX(-50%) translateY(${progress * 40}px) scale(${1 - progress * 0.15})`;
            if (sunCore) sunCore.style.transform = `translateX(-50%) translateY(${progress * 30}px) scale(${1 - progress * 0.1})`;
            if (content) content.style.opacity = 1 - progress * 1.2;
            palms.forEach(p => { p.style.transform = `translateY(${progress * 60}px)`; });
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ============================================================
     INTRO DISMISS
     ============================================================ */
  function dismissIntro() {
    const overlay = dom.introOverlay;
    if (!overlay || overlay.classList.contains('dismissing')) return;

    overlay.addEventListener('animationend', function onEnd(e) {
      if (e.animationName === 'introFadeOut') {
        overlay.removeEventListener('animationend', onEnd);
        overlay.classList.add('hidden');
        window.scrollTo(0, 0);
        document.body.style.overflow = '';
        /* auto-play music after intro */
        if (!state.musicPlaying && dom.bgMusic.src) {
          toggleMusic();
        }
        /* start lazy animations now */
        setTimeout(initScrollAnimations, 200);
        initParallax();
      }
    });

    overlay.classList.add('dismissing');
  }

  /* ============================================================
     INIT
     ============================================================ */
  async function init() {
    initParticles();

    const data = await loadData();
    if (!data) return;

    renderIntro(data);
    renderHero(data);
    renderDestination(data);
    renderItinerary(data);
    renderPacking(data);
    renderGuests(data);
    renderContact(data);
    renderPalms();

    startCountdown(data.countdownDate);
    initMusic(data.backgroundMusic);

    /* lock scroll while intro is visible */
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);

    /* events */
    dom.introBtn.addEventListener('click', dismissIntro);
    dom.musicBtn.addEventListener('click', toggleMusic);
    if (dom.heroRsvpBtn) dom.heroRsvpBtn.addEventListener('click', openModal);
    dom.rsvpBtn.addEventListener('click', openModal);
    dom.modalClose.addEventListener('click', closeModal);
    dom.rsvpModal.addEventListener('click', (e) => { if (e.target === dom.rsvpModal) closeModal(); });
    dom.rsvpForm.addEventListener('submit', handleRsvpSubmit);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

    /* pre-load scroll animations (will start after intro) */
    /* parallax and scroll animations are started after intro dismiss */
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

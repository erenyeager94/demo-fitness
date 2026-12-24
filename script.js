/* Demo Fitness — interactions */
(function () {
  'use strict';

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- WhatsApp contact (India, digits only + country code 91) ---- */
  const WHATSAPP_NUMBER = '919762701484';
  const WHATSAPP_MESSAGE = "Hi Demo Fitness, I'd like to know more about Demo One.";
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
  document.querySelectorAll('[data-whatsapp]').forEach((a) => { a.href = waHref; });

  /* ---- Header state & mobile menu ---- */
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.querySelector('.nav-links');

  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const closeMenu = () => {
    navLinks.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  };
  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  navLinks.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') closeMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', (e) => {
    if (navLinks.classList.contains('is-open') && !nav.contains(e.target)) closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 720) closeMenu();
  }, { passive: true });

  /* ---- Scroll reveal ---- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px 160px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---- Pointer spotlight on shine surfaces ---- */
  document.querySelectorAll('.shine-card, .dashboard').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ---- Hero light follows pointer + subtle scroll depth ---- */
  const heroStage = document.getElementById('heroStage');
  const stageLight = document.querySelector('.stage-light');
  const heroProduct = document.querySelector('.hero-product');

  if (heroStage && !reduced) {
    heroStage.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = heroStage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      stageLight.style.transform = `translate(calc(-50% + ${x * 70}px), calc(-50% + ${y * 40}px))`;
      heroProduct.style.transform = `translateY(${y * -8}px) rotate(${x * 0.6}deg)`;
    });
    heroStage.addEventListener('pointerleave', () => {
      stageLight.style.transform = 'translate(-50%, -50%)';
      heroProduct.style.transform = '';
    });
  }

  /* ---- Finish / accent switcher ---- */
  const hexToRgb = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  };
  const finishName = document.getElementById('finishName');
  const finishBadge = document.getElementById('finishBadge');

  document.querySelectorAll('.finish').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.finish').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const accent = btn.dataset.accent;
      const name = btn.dataset.name;
      root.style.setProperty('--accent', accent);
      root.style.setProperty('--accent-rgb', hexToRgb(accent));
      finishName.textContent = name;
      finishBadge.textContent = name.toUpperCase();
    });
  });

  /* ---- Animated stat counters ---- */
  const counters = document.querySelectorAll('[data-count]');
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    if (reduced) { el.textContent = target.toFixed(decimals); return; }
    const start = performance.now();
    const duration = 1400;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const countIO = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach((el) => countIO.observe(el));
  } else {
    counters.forEach((el) => { el.textContent = el.dataset.count; });
  }

  /* ---- Reservation form (demo, local only) ---- */
  const form = document.getElementById('reserveForm');
  const email = document.getElementById('email');
  const msg = document.getElementById('formMsg');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = email.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    msg.classList.remove('is-error', 'is-success');
    if (!valid) {
      msg.textContent = 'Please enter a valid email address.';
      msg.classList.add('is-error');
      email.focus();
      return;
    }
    msg.textContent = `You're on the list. We'll reach out to ${value} first.`;
    msg.classList.add('is-success');
    form.reset();
  });
})();

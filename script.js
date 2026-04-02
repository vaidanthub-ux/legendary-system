/* ═══════════════════════════════════════════════
   AURUM BAKERY — PREMIUM JAVASCRIPT
   ═══════════════════════════════════════════════ */

'use strict';

// ── Helpers ──
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const isMobile = () => window.innerWidth <= 768;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ════════════════════════════════════════
   1. PRELOADER
   ════════════════════════════════════════ */
(function initPreloader() {
  const loader = $('#preloader');
  if (!loader) return;

  const hide = () => {
    loader.classList.add('hidden');
    document.body.style.overflow = '';
    initReveal(); // start scroll observers after load
  };

  document.body.style.overflow = 'hidden';

  if (document.readyState === 'complete') {
    setTimeout(hide, 800);
  } else {
    window.addEventListener('load', () => setTimeout(hide, 800), { once: true });
  }
})();

/* ════════════════════════════════════════
   2. CUSTOM CURSOR
   ════════════════════════════════════════ */
(function initCursor() {
  if (isMobile() || window.matchMedia('(hover: none)').matches) return;

  const dot  = $('#cursor-dot');
  const ring = $('#cursor-ring');
  if (!dot || !ring) return;

  let mx = -100, my = -100, rx = -100, ry = -100;
  let rafId;

  const lerp = (a, b, t) => a + (b - a) * t;

  function animate() {
    rx = lerp(rx, mx, 0.18);
    ry = lerp(ry, my, 0.18);

    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';

    rafId = requestAnimationFrame(animate);
  }

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
  });

  // Hover state
  const hoverEls = 'a, button, .product-card, .filter-btn, .btn-order, .wa-float';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverEls)) document.body.classList.add('cursor-hover');
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverEls)) document.body.classList.remove('cursor-hover');
  });

  rafId = requestAnimationFrame(animate);
})();

/* ════════════════════════════════════════
   3. NAVBAR SCROLL
   ════════════════════════════════════════ */
(function initNavbar() {
  const nav = $('#navbar');
  if (!nav) return;

  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ════════════════════════════════════════
   4. MOBILE MENU
   ════════════════════════════════════════ */
(function initMobileMenu() {
  const toggle = $('.nav-toggle');
  const menu   = $('#mobileMenu');
  if (!toggle || !menu) return;

  let open = false;

  toggle.addEventListener('click', () => {
    open = !open;
    menu.classList.toggle('open', open);
    // Animate hamburger → X
    const spans = $$('span', toggle);
    if (open) {
      spans[0].style.transform = 'translateY(6.5px) rotate(45deg)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'translateY(-6.5px) rotate(-45deg)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  // Close on link click
  $$('.mob-link').forEach(a => {
    a.addEventListener('click', () => {
      open = false;
      menu.classList.remove('open');
      $$('span', toggle).forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });
})();

/* ════════════════════════════════════════
   5. PARTICLE CANVAS
   ════════════════════════════════════════ */
(function initParticles() {
  const canvas = $('#particleCanvas');
  if (!canvas || prefersReducedMotion) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles = [], rafId;

  const PARTICLE_COUNT = isMobile() ? 30 : 70;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 2 + 0.5,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -(Math.random() * 0.4 + 0.1),
      alpha: Math.random() * 0.5 + 0.1,
      life: Math.random(),
    };
  }

  function init() {
    particles = Array.from({ length: PARTICLE_COUNT }, createParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    particles.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life += 0.003;

      const a = p.alpha * Math.sin(p.life * Math.PI);

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201, 168, 76, ${a})`;
      ctx.fill();

      // Reset when off screen or life done
      if (p.y < -10 || p.life >= 1) {
        particles[i] = createParticle();
        particles[i].y = H + 10;
        particles[i].life = 0;
      }
    });

    rafId = requestAnimationFrame(draw);
  }

  resize();
  init();
  draw();

  window.addEventListener('resize', () => {
    resize();
    init();
  }, { passive: true });
})();

/* ════════════════════════════════════════
   6. HERO 3D MOUSE PARALLAX
   ════════════════════════════════════════ */
(function initHeroParallax() {
  if (isMobile() || prefersReducedMotion) return;

  const wrapper = $('#cakeWrapper');
  const hero    = $('#hero');
  if (!wrapper || !hero) return;

  let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
  let rafId;

  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;

    targetX = (e.clientY - cy) / rect.height * -18; // tilt X
    targetY = (e.clientX - cx) / rect.width  *  22; // tilt Y
  });

  hero.addEventListener('mouseleave', () => {
    targetX = 0;
    targetY = 0;
  });

  const lerp = (a, b, t) => a + (b - a) * t;

  function animate() {
    currentX = lerp(currentX, targetX, 0.06);
    currentY = lerp(currentY, targetY, 0.06);

    wrapper.style.transform = `rotateX(${8 + currentX}deg) rotateY(${currentY}deg)`;

    rafId = requestAnimationFrame(animate);
  }

  rafId = requestAnimationFrame(animate);
})();

/* ════════════════════════════════════════
   7. PRODUCT CARD 3D TILT
   ════════════════════════════════════════ */
(function initCardTilt() {
  if (isMobile() || prefersReducedMotion) return;

  $$('.product-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const rx = (e.clientY - cy) / (rect.height / 2) * -6;
      const ry = (e.clientX - cx) / (rect.width  / 2) *  6;

      card.style.transform = `translateY(-6px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ════════════════════════════════════════
   8. FILTER SYSTEM
   ════════════════════════════════════════ */
(function initFilter() {
  const btns  = $$('.filter-btn');
  const cards = $$('.product-card');
  if (!btns.length || !cards.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      cards.forEach((card, i) => {
        const cat   = card.dataset.cat;
        const match = filter === 'all' || cat === filter;

        if (match) {
          card.style.display = '';
          card.style.opacity = '0';
          card.style.transform = 'scale(0.94) translateY(10px)';
          setTimeout(() => {
            card.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
            card.style.opacity    = '1';
            card.style.transform  = '';
          }, i * 60);
        } else {
          card.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
          card.style.opacity    = '0';
          card.style.transform  = 'scale(0.94)';
          setTimeout(() => { card.style.display = 'none'; }, 220);
        }
      });
    });
  });
})();

/* ════════════════════════════════════════
   9. ORDER BUTTONS → WHATSAPP
   ════════════════════════════════════════ */
(function initOrders() {
  $$('.btn-order').forEach(btn => {
    btn.addEventListener('click', () => {
      const product = btn.dataset.product || 'your item';
      const msg     = encodeURIComponent(`Hi, I want to order ${product} from Aurum Bakery 🍰`);
      const url     = `https://wa.me/1234567890?text=${msg}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  });
})();

/* ════════════════════════════════════════
   10. SCROLL REVEAL (IntersectionObserver)
   ════════════════════════════════════════ */
function initReveal() {
  const els = $$('.reveal');
  if (!els.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => io.observe(el));
}

/* ════════════════════════════════════════
   11. ANIMATED STATS COUNTER
   ════════════════════════════════════════ */
(function initStats() {
  const nums = $$('.stat-num[data-target]');
  if (!nums.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = +el.dataset.target;
      const dur    = 1800;
      const start  = performance.now();

      const easeOut = t => 1 - Math.pow(1 - t, 3);

      function tick(now) {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.floor(easeOut(p) * target);
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      }

      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });

  nums.forEach(n => io.observe(n));
})();

/* ════════════════════════════════════════
   12. FLOATING WHATSAPP VISIBILITY
   ════════════════════════════════════════ */
(function initWaFloat() {
  const wa = $('#waFloat');
  if (!wa) return;

  const onScroll = () => {
    wa.classList.toggle('visible', window.scrollY > 400);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ════════════════════════════════════════
   13. SMOOTH SCROLL (Nav links)
   ════════════════════════════════════════ */
(function initSmoothScroll() {
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const target = $(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();

/* ════════════════════════════════════════
   14. PARALLAX FLOATING ITEMS
   ════════════════════════════════════════ */
(function initFloatParallax() {
  if (isMobile() || prefersReducedMotion) return;

  const items = $$('.float-item');
  if (!items.length) return;

  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    items.forEach((item, i) => {
      const speed = 0.04 + (i * 0.01);
      const dir   = i % 2 === 0 ? 1 : -1;
      item.style.transform = `translateY(${sy * speed * dir}px)`;
    });
  }, { passive: true });
})();

/* ════════════════════════════════════════
   15. BUTTON PRESS RIPPLE
   ════════════════════════════════════════ */
(function initRipple() {
  const rippleEls = $$('.btn, .btn-order, .filter-btn');

  rippleEls.forEach(el => {
    el.addEventListener('click', (e) => {
      const rect   = el.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const ripple = document.createElement('span');

      Object.assign(ripple.style, {
        position: 'absolute',
        left: x + 'px',
        top: y + 'px',
        width: '0',
        height: '0',
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.15)',
        transform: 'translate(-50%,-50%)',
        animation: 'rippleOut 0.6s ease forwards',
        pointerEvents: 'none',
      });

      const prevPos = el.style.position;
      if (!prevPos || prevPos === 'static') el.style.position = 'relative';
      el.style.overflow = 'hidden';
      el.appendChild(ripple);

      setTimeout(() => ripple.remove(), 650);
    });
  });

  // Inject keyframes
  const style = document.createElement('style');
  style.textContent = `
    @keyframes rippleOut {
      to { width: 200px; height: 200px; opacity: 0; }
    }
  `;
  document.head.appendChild(style);
})();

/* ════════════════════════════════════════
   16. HERO ENTRANCE — stagger sections
   ════════════════════════════════════════ */
(function initHeroStagger() {
  $$('.reveal-hero').forEach((el, i) => {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity 0.8s ease, transform 0.8s ease`;
    el.style.transitionDelay = `${0.3 + i * 0.18}s`;

    // Trigger after preloader
    const trigger = () => {
      setTimeout(() => {
        el.style.opacity   = '1';
        el.style.transform = 'translateY(0)';
      }, 900 + i * 150);
    };

    if (document.readyState === 'complete') trigger();
    else window.addEventListener('load', trigger, { once: true });
  });
})();

/* ════════════════════════════════════════
   17. NAVBAR ACTIVE LINK on scroll
   ════════════════════════════════════════ */
(function initActiveNav() {
  const sections = $$('section[id]');
  const links    = $$('.nav-links a');
  if (!sections.length || !links.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(l => l.style.color = '');
      const active = links.find(l => l.getAttribute('href') === `#${entry.target.id}`);
      if (active) active.style.color = 'var(--gold)';
    });
  }, { threshold: 0.4 });

  sections.forEach(s => io.observe(s));
})();

console.log('%c✦ Aurum Bakery — Crafted with precision', 'color:#c9a84c; font-family:Georgia,serif; font-size:14px;');

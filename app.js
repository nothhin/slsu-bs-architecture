/* ==========================================================================
   SLSU BS Architecture — Award-Style Motion & Interaction Engine (v4)
   ========================================================================== */

document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initLoader(reducedMotion);
  initCurtainTransitions(reducedMotion);
  initNavbarAndProgress();
  initCustomCursor(reducedMotion);
  initMagneticButtons(reducedMotion);
  initWordScrub();
  initScrollReveals(reducedMotion);
  initScrollLoop(reducedMotion);
  initOverviewTabs();
  initPillarHoverImages(reducedMotion);
  initApplyModal();
  initLogoSurfaceToggle();
  initLogoLightbox();
  initPhotoLightbox();
  initMobileMenu();
  initBackToTop();
});

/* --------------------------------------------------------------------------
   1. First-Visit Loader
   -------------------------------------------------------------------------- */
function initLoader(reducedMotion) {
  const loader = document.querySelector('.loader');
  if (!loader) return;

  if (reducedMotion || sessionStorage.getItem('slsu_loaded') || location.search.includes('noloader')) {
    loader.classList.add('skip');
    triggerHeroEntrance();
    return;
  }

  const countEl = loader.querySelector('.loader-count');
  const barEl = loader.querySelector('.loader-bar');
  let progress = 0;

  const tick = () => {
    progress += Math.floor(Math.random() * 14) + 6;
    if (progress >= 100) {
      progress = 100;
      if (countEl) countEl.textContent = '100';
      if (barEl) barEl.style.transform = 'scaleX(1)';
      sessionStorage.setItem('slsu_loaded', '1');
      setTimeout(() => {
        loader.classList.add('done');
        triggerHeroEntrance();
      }, 220);
      return;
    }
    if (countEl) countEl.textContent = String(progress).padStart(2, '0');
    if (barEl) barEl.style.transform = `scaleX(${progress / 100})`;
    setTimeout(tick, 45);
  };

  setTimeout(tick, 120);
}

function triggerHeroEntrance() {
  const hero = document.querySelector('.hero, .about-hero, .l-hero');
  if (hero) {
    requestAnimationFrame(() => hero.classList.add('is-in'));
  }
}

/* --------------------------------------------------------------------------
   2. Page Transition Curtain (index.html <-> about.html)
   -------------------------------------------------------------------------- */
function initCurtainTransitions(reducedMotion) {
  const curtain = document.querySelector('.curtain');
  if (!curtain || reducedMotion) return;

  if (sessionStorage.getItem('slsu_nav_curtain')) {
    sessionStorage.removeItem('slsu_nav_curtain');
    curtain.classList.add('instant');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        curtain.classList.remove('instant');
        curtain.classList.add('leave');
      });
    });
  }

  document.querySelectorAll('a[href]').forEach((link) => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || link.target === '_blank') return;

    link.addEventListener('click', (e) => {
      e.preventDefault();
      sessionStorage.setItem('slsu_nav_curtain', '1');
      curtain.classList.remove('leave');
      curtain.classList.add('cover');
      setTimeout(() => {
        window.location.href = href;
      }, 650);
    });
  });
}

/* --------------------------------------------------------------------------
   3. Smart Navbar & Scroll Progress
   -------------------------------------------------------------------------- */
function initNavbarAndProgress() {
  const nav = document.querySelector('.nav');
  const bar = document.querySelector('.progress');
  let lastY = window.scrollY;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (bar && maxScroll > 0) {
      bar.style.transform = `scaleX(${Math.min(1, y / maxScroll)})`;
    }
    if (nav) {
      nav.classList.toggle('scrolled', y > 24);
      if (y > 140 && y > lastY) {
        nav.classList.add('hidden');
      } else {
        nav.classList.remove('hidden');
      }
    }
    lastY = y;
  }, { passive: true });
}

/* --------------------------------------------------------------------------
   4. Custom Cursor
   -------------------------------------------------------------------------- */
function initCustomCursor(reducedMotion) {
  const cursor = document.querySelector('.cursor');
  if (!cursor || reducedMotion || window.matchMedia('(hover: none)').matches) return;

  let mx = -100, my = -100, cx = -100, cy = -100;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    cursor.classList.add('show');
  }, { passive: true });

  document.addEventListener('mouseleave', () => cursor.classList.remove('show'));

  const loop = () => {
    cx += (mx - cx) * 0.18;
    cy += (my - cy) * 0.18;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  document.querySelectorAll('a, button, .pillar').forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
  });

  document.querySelectorAll('[data-cursor="view"]').forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('view'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('view'));
  });
}

/* --------------------------------------------------------------------------
   5. Magnetic Buttons
   -------------------------------------------------------------------------- */
function initMagneticButtons(reducedMotion) {
  if (reducedMotion || window.matchMedia('(hover: none)').matches) return;

  document.querySelectorAll('.btn').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

/* --------------------------------------------------------------------------
   6. Word Scrub Setup
   -------------------------------------------------------------------------- */
function initWordScrub() {
  document.querySelectorAll('[data-scrub]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
  });
}

/* --------------------------------------------------------------------------
   7. IntersectionObserver Reveals + Animated Counters
   -------------------------------------------------------------------------- */
function initScrollReveals(reducedMotion) {
  const targets = document.querySelectorAll('[data-reveal], .line, .admit-list li');
  if (!targets.length) return;

  if (reducedMotion) {
    targets.forEach((t) => t.classList.add('is-in'));
    document.querySelectorAll('[data-count]').forEach((el) => {
      el.firstChild.textContent = el.getAttribute('data-count');
    });
    return;
  }

  const revealVisibleAndAbove = () => {
    const cutoff = window.innerHeight * 0.94;
    targets.forEach((el) => {
      if (el.classList.contains('is-in')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < cutoff) {
        el.classList.add('is-in');
        const counter = el.matches('[data-count]') ? el : el.querySelector('[data-count]');
        if (counter && !counter.dataset.counted) animateCounter(counter);
      }
    });
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');

      const counter = entry.target.matches('[data-count]')
        ? entry.target
        : entry.target.querySelector('[data-count]');
      if (counter && !counter.dataset.counted) {
        animateCounter(counter);
      }
      io.unobserve(entry.target);
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

  targets.forEach((el) => io.observe(el));
  document.querySelectorAll('[data-count]').forEach((el) => io.observe(el));

  revealVisibleAndAbove();
  window.addEventListener('hashchange', () => setTimeout(revealVisibleAndAbove, 60));
  window.addEventListener('scroll', revealVisibleAndAbove, { passive: true });
}

function animateCounter(el) {
  el.dataset.counted = '1';
  const target = parseInt(el.getAttribute('data-count'), 10);
  const sup = el.querySelector('sup') ? el.querySelector('sup').outerHTML : '';
  const start = performance.now();
  const duration = 1100;

  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(eased * target);
    el.innerHTML = `${val}${sup}`;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* --------------------------------------------------------------------------
   8. Continuous Scroll Loop (Word Scrub, Expanding Frame, Parallax)
   -------------------------------------------------------------------------- */
function initScrollLoop(reducedMotion) {
  if (reducedMotion) return;

  const scrubs = document.querySelectorAll('[data-scrub]');
  const expand = document.querySelector('.expand');
  const overviewImg = document.querySelector('.overview-media img');

  const update = () => {
    const vh = window.innerHeight;

    scrubs.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (vh * 0.85 - rect.top) / (vh * 0.55 + rect.height * 0.4)));
      const words = el.querySelectorAll('.w');
      const activeCount = Math.floor(progress * words.length);
      words.forEach((w, idx) => w.classList.toggle('on', idx <= activeCount));
    });

    if (expand) {
      const rect = expand.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (vh - rect.top) / (vh * 0.85)));
      const iy = (1 - p) * 14;
      const ix = (1 - p) * 22;
      const s = 1.25 - p * 0.25;
      const o = Math.max(0, (p - 0.55) / 0.45);
      expand.style.setProperty('--iy', `${iy.toFixed(2)}%`);
      expand.style.setProperty('--ix', `${ix.toFixed(2)}%`);
      expand.style.setProperty('--s', s.toFixed(3));
      expand.style.setProperty('--o', o.toFixed(2));
    }

    if (overviewImg) {
      const rect = overviewImg.parentElement.getBoundingClientRect();
      const p = Math.max(-1, Math.min(1, (vh / 2 - (rect.top + rect.height / 2)) / vh));
      overviewImg.style.transform = `translateY(${p * -36}px)`;
    }
  };

  window.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  update();
}

/* --------------------------------------------------------------------------
   9. Interactive Tabs with Sliding Ink Bar
   -------------------------------------------------------------------------- */
function initOverviewTabs() {
  const tabsWrap = document.querySelector('.tabs');
  if (!tabsWrap) return;

  const buttons = tabsWrap.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.tab-panel');
  const ink = tabsWrap.querySelector('.tab-ink');

  const moveInk = (btn) => {
    if (!ink || !btn) return;
    ink.style.width = `${btn.offsetWidth}px`;
    ink.style.transform = `translateX(${btn.offsetLeft}px)`;
  };

  const active = tabsWrap.querySelector('[aria-selected="true"]');
  if (active) moveInk(active);
  window.addEventListener('resize', () => moveInk(tabsWrap.querySelector('[aria-selected="true"]')));

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab-target');
      buttons.forEach((b) => b.setAttribute('aria-selected', 'false'));
      btn.setAttribute('aria-selected', 'true');
      moveInk(btn);

      panels.forEach((p) => {
        p.classList.toggle('is-active', p.getAttribute('data-tab-panel') === target);
      });
    });
  });
}

/* --------------------------------------------------------------------------
   10. Pillar Hover Image Preview
   -------------------------------------------------------------------------- */
function initPillarHoverImages(reducedMotion) {
  const box = document.querySelector('.hover-img');
  const rows = document.querySelectorAll('.pillar[data-img]');
  if (!box || !rows.length || reducedMotion || window.matchMedia('(hover: none)').matches) return;

  const imgs = box.querySelectorAll('img');
  let mx = 0, my = 0, bx = 0, by = 0;

  const follow = () => {
    bx += (mx - bx) * 0.14;
    by += (my - by) * 0.14;
    box.style.transform = `translate3d(${bx + 28}px, ${by - 180}px, 0)`;
    requestAnimationFrame(follow);
  };
  requestAnimationFrame(follow);

  rows.forEach((row) => {
    row.addEventListener('mouseenter', () => {
      const idx = parseInt(row.getAttribute('data-img'), 10);
      imgs.forEach((im, i) => im.classList.toggle('active', i === idx));
      box.classList.add('show');
    });
    row.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
    });
    row.addEventListener('mouseleave', () => {
      box.classList.remove('show');
    });
  });
}

/* --------------------------------------------------------------------------
   11. Apply Now Modal
   -------------------------------------------------------------------------- */
function initApplyModal() {
  const backdrop = document.getElementById('apply-modal');
  if (!backdrop) return;

  const openTriggers = document.querySelectorAll('[data-open-apply]');
  const closeTrigger = backdrop.querySelector('[data-close-apply]');
  const form = document.getElementById('apply-form');
  const formWrap = document.getElementById('apply-form-wrap');
  const successWrap = document.getElementById('apply-success-wrap');
  const resetBtn = document.getElementById('apply-reset-btn');

  const openModal = () => {
    backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    const first = backdrop.querySelector('input');
    if (first) setTimeout(() => first.focus(), 120);
  };

  const closeModal = () => {
    backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  openTriggers.forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  if (closeTrigger) closeTrigger.addEventListener('click', closeModal);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop.classList.contains('is-open')) closeModal();
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('applicant-name');
      const trackInput = document.getElementById('applicant-track');
      const confirmName = document.getElementById('confirm-applicant-name');
      const confirmTrack = document.getElementById('confirm-track-name');

      if (confirmName && nameInput) confirmName.textContent = nameInput.value.trim() || 'Applicant';
      if (confirmTrack && trackInput) confirmTrack.textContent = trackInput.value;

      if (formWrap && successWrap) {
        formWrap.hidden = true;
        successWrap.hidden = false;
      }
    });
  }

  if (resetBtn && form && formWrap && successWrap) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      successWrap.hidden = true;
      formWrap.hidden = false;
      closeModal();
    });
  }
}

/* --------------------------------------------------------------------------
   12. About Us Light / Dark Surface Toggle
   -------------------------------------------------------------------------- */
function initLogoSurfaceToggle() {
  const track = document.querySelector('.toggle-track');
  const btns = document.querySelectorAll('[data-surface-mode]');
  const tiles = document.querySelectorAll('.member .tile');
  if (!btns.length || !tiles.length) return;

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-surface-mode');
      btns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (track) track.classList.toggle('dark', mode === 'dark');
      tiles.forEach((tile) => tile.classList.toggle('is-dark', mode === 'dark'));
    });
  });
}

/* --------------------------------------------------------------------------
   13. Logo Lightbox on about.html ("VIEW" cursor action)
   -------------------------------------------------------------------------- */
function initLogoLightbox() {
  const modal = document.getElementById('logo-modal');
  const cards = document.querySelectorAll('.member');
  if (!modal || !cards.length) return;

  const imgEl = document.getElementById('logo-modal-img');
  const nameEl = document.getElementById('logo-modal-name');
  const roleEl = document.getElementById('logo-modal-role');
  const bioEl = document.getElementById('logo-modal-bio');
  const stage = document.getElementById('logo-modal-stage');
  const track = document.getElementById('modal-surface-track');
  const surfaceBtns = modal.querySelectorAll('[data-modal-surface]');
  const closeBtns = modal.querySelectorAll('[data-close-logo]');

  const close = () => {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  cards.forEach((card) => {
    const tile = card.querySelector('.tile');
    const thumb = card.querySelector('.tile img');
    if (!tile || !thumb) return;

    tile.style.cursor = 'pointer';
    tile.addEventListener('click', () => {
      imgEl.src = thumb.getAttribute('src');
      imgEl.alt = thumb.getAttribute('alt') || '';
      roleEl.textContent = card.querySelector('.member-role')?.textContent || '';
      nameEl.textContent = card.querySelector('h3')?.textContent || '';
      bioEl.textContent = card.querySelector('p:not(.member-role)')?.textContent || '';
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    });
  });

  surfaceBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const dark = btn.getAttribute('data-modal-surface') === 'dark';
      surfaceBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (track) track.classList.toggle('dark', dark);
      if (stage) stage.classList.toggle('is-dark', dark);
    });
  });

  closeBtns.forEach((b) => b.addEventListener('click', close));
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
  });
}

/* --------------------------------------------------------------------------
   13b. Architectural Photo Lightbox on index.html ("VIEW" cursor action)
   -------------------------------------------------------------------------- */
function initPhotoLightbox() {
  const modal = document.getElementById('photo-modal');
  if (!modal) return;

  const imgEl = document.getElementById('photo-modal-img');
  const titleEl = document.getElementById('photo-modal-title');
  const capEl = document.getElementById('photo-modal-caption');
  const closeBtns = modal.querySelectorAll('[data-close-photo]');

  const targets = [
    {
      el: document.querySelector('.expand'),
      title: 'Tropical Modernism',
      caption: 'Concept study: cantilevered concrete and hardwood louvers shaped for coastal climate.'
    },
    {
      el: document.querySelector('.overview-media figure'),
      title: 'Design & Tectonics Studio',
      caption: 'Handmade museum-board scale model fabrication at SLSU Main Campus.'
    }
  ];

  const close = () => {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  targets.forEach(({ el, title, caption }) => {
    if (!el) return;
    const srcImg = el.querySelector('img');
    if (!srcImg) return;
    el.style.cursor = 'pointer';
    el.addEventListener('click', () => {
      imgEl.src = srcImg.getAttribute('src');
      imgEl.alt = srcImg.getAttribute('alt') || title;
      titleEl.textContent = title;
      capEl.textContent = caption;
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    });
  });

  closeBtns.forEach((b) => b.addEventListener('click', close));
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
  });
}

/* --------------------------------------------------------------------------
   13b. Architectural Photo Lightbox on index.html ("VIEW" cursor action)
   -------------------------------------------------------------------------- */
function initPhotoLightbox() {
  const modal = document.getElementById('photo-modal');
  if (!modal) return;

  const imgEl = document.getElementById('photo-modal-img');
  const titleEl = document.getElementById('photo-modal-title');
  const capEl = document.getElementById('photo-modal-caption');
  const closeBtns = modal.querySelectorAll('[data-close-photo]');

  const targets = [
    {
      el: document.querySelector('.expand'),
      title: 'Tropical Modernism',
      caption: 'Concept study: cantilevered concrete and hardwood louvers shaped for coastal climate.'
    },
    {
      el: document.querySelector('.overview-media figure'),
      title: 'Design & Tectonics Studio',
      caption: 'Handmade museum-board scale model fabrication at SLSU Main Campus.'
    }
  ];

  const close = () => {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  targets.forEach(({ el, title, caption }) => {
    if (!el) return;
    const srcImg = el.querySelector('img');
    if (!srcImg) return;
    el.style.cursor = 'pointer';
    el.addEventListener('click', () => {
      imgEl.src = srcImg.getAttribute('src');
      imgEl.alt = srcImg.getAttribute('alt') || title;
      titleEl.textContent = title;
      capEl.textContent = caption;
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    });
  });

  closeBtns.forEach((b) => b.addEventListener('click', close));
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
  });
}

/* --------------------------------------------------------------------------
   14. Mobile Navigation Drawer
   -------------------------------------------------------------------------- */
function initMobileMenu() {
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.getElementById('mobile-menu');
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
  menu.querySelectorAll('a, button').forEach((el) => {
    el.addEventListener('click', () => setOpen(false));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) setOpen(false);
  });
}

/* --------------------------------------------------------------------------
   15. Back to Top
   -------------------------------------------------------------------------- */
function initBackToTop() {
  document.querySelectorAll('.to-top').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

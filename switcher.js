/* Shared 5-in-1 Prototype Switcher + Common Modal/Reveal Helper (Ponytail-lean) */

document.addEventListener('DOMContentLoaded', () => {
  initPrototypeSwitcher();
  initCommonApplyModal();
  initCommonReveals();
});

function initPrototypeSwitcher() {
  const routes = [
    { file: 'index.html', num: '01', label: 'Editorial' },
    { file: 'proto-formal.html', num: '02', label: 'Formal' },
    { file: 'proto-blueprint.html', num: '03', label: 'Blueprint' },
    { file: 'proto-campus.html', num: '04', label: 'Campus' },
    { file: 'proto-gallery.html', num: '05', label: 'Gallery' },
    { file: 'proto-studio.html', num: '06', label: 'Studio' }
  ];

  const path = window.location.pathname.split('/').pop() || 'index.html';
  const isAbout = path === 'about.html';

  if (!isAbout) {
    sessionStorage.setItem('slsu_active_proto', path);
  } else {
    const last = sessionStorage.getItem('slsu_active_proto');
    if (last && routes.some((r) => r.file === last)) {
      document.querySelectorAll('a[href="index.html"]').forEach((a) => {
        if (a.closest('.proto-dock')) return;
        a.setAttribute('href', last);
      });
    }
  }

  const nav = document.createElement('nav');
  nav.className = 'proto-dock';
  nav.setAttribute('aria-label', 'UI Prototype Switcher');

  const list = document.createElement('div');
  list.className = 'proto-dock-list';

  routes.forEach((r) => {
    const a = document.createElement('a');
    a.href = r.file;
    a.innerHTML = `<b>${r.num}</b><span>${r.label}</span>`;
    if (path === r.file) a.setAttribute('aria-current', 'page');
    list.appendChild(a);
  });

  const aboutLink = document.createElement('a');
  aboutLink.href = 'about.html';
  aboutLink.innerHTML = '<span>About Us</span>';
  if (isAbout) aboutLink.setAttribute('aria-current', 'page');
  list.appendChild(aboutLink);

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'proto-dock-toggle';
  toggle.setAttribute('aria-label', 'Collapse prototype switcher');
  toggle.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>';
  toggle.addEventListener('click', () => {
    const collapsed = nav.classList.toggle('is-collapsed');
    toggle.setAttribute('aria-label', collapsed ? 'Expand prototype switcher' : 'Collapse prototype switcher');
  });

  nav.appendChild(list);
  nav.appendChild(toggle);
  document.body.appendChild(nav);
}

/* Shared Apply Modal for prototypes 02-05 (skips if app.js already handles #apply-modal) */
function initCommonApplyModal() {
  if (document.documentElement.classList.contains('js')) return;
  const backdrop = document.getElementById('apply-modal');
  if (!backdrop) return;

  const form = document.getElementById('apply-form');
  const formWrap = document.getElementById('apply-form-wrap');
  const successWrap = document.getElementById('apply-success-wrap');
  const resetBtn = document.getElementById('apply-reset-btn');

  const open = () => {
    backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    const first = backdrop.querySelector('input');
    if (first) setTimeout(() => first.focus(), 80);
  };
  const close = () => {
    backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-open-apply]').forEach((btn) => {
    btn.addEventListener('click', (e) => { e.preventDefault(); open(); });
  });
  backdrop.querySelectorAll('[data-close-apply]').forEach((b) => b.addEventListener('click', close));
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && backdrop.classList.contains('is-open')) close(); });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameEl = document.getElementById('applicant-name');
      const trackEl = document.getElementById('applicant-track');
      const outName = document.getElementById('confirm-applicant-name');
      const outTrack = document.getElementById('confirm-track-name');
      if (outName && nameEl) outName.textContent = nameEl.value.trim() || 'Applicant';
      if (outTrack && trackEl) outTrack.textContent = trackEl.value;
      if (formWrap && successWrap) { formWrap.hidden = true; successWrap.hidden = false; }
    });
  }
  if (resetBtn && form && formWrap && successWrap) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      successWrap.hidden = true;
      formWrap.hidden = false;
      close();
    });
  }
}

/* Shared subtle scroll reveal for prototypes 02-05 */
function initCommonReveals() {
  if (document.documentElement.classList.contains('js')) return;
  const els = document.querySelectorAll('[data-anim]');
  if (!els.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  document.documentElement.classList.add('proto-js');
  const reveal = () => {
    const cut = window.innerHeight * 0.94;
    els.forEach((el) => {
      if (!el.classList.contains('is-visible') && el.getBoundingClientRect().top < cut) {
        el.classList.add('is-visible');
      }
    });
  };
  reveal();
  window.addEventListener('scroll', reveal, { passive: true });
}

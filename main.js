/**
 * SWEDI — site-wide behaviour.
 * ES6 module, loaded with <script type="module" src="js/main.js" defer>.
 * Every initialiser exits early when its markup is absent, so the same
 * bundle is safe on all four pages.
 */

/* -------------------------------------------------------------------------
 * 1. Mobile navigation
 * ---------------------------------------------------------------------- */
export function initNav() {
  const toggle = document.querySelector('[data-nav-toggle]');
  const menu = document.querySelector('[data-nav-menu]');
  if (!toggle || !menu) return;

  const close = () => {
    toggle.setAttribute('aria-expanded', 'false');
    menu.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
  };

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    menu.classList.toggle('is-open', !open);
    document.body.classList.toggle('no-scroll', !open);
  });

  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', close));
  window.addEventListener('keydown', (e) => e.key === 'Escape' && close());
  window.addEventListener('resize', () => window.innerWidth >= 960 && close());
}

/* -------------------------------------------------------------------------
 * 2. Sticky header shadow on scroll
 * ---------------------------------------------------------------------- */
export function initHeaderScroll() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  const sync = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
  sync();
  window.addEventListener('scroll', sync, { passive: true });
}

/* -------------------------------------------------------------------------
 * 3. Site search (static index, instant filtering)
 * ---------------------------------------------------------------------- */
const SEARCH_INDEX = [
  { title: 'Home', url: 'index.html', desc: 'Impact, focus pillars and success stories', keywords: 'home swedi sagamu women empowerment impact' },
  { title: 'About SWEDI', url: 'about.html', desc: 'History, mission, vision and leadership', keywords: 'about history mission vision board trustees governance IT 128140' },
  { title: 'Vocational Skills Academy', url: 'programs.html#vocational', desc: '12-week trade training with starter toolkits', keywords: 'vocational training tailoring catering cosmetology skills academy' },
  { title: 'Micro-finance & Grants', url: 'programs.html#microfinance', desc: 'Micro-grants, savings groups and business loans', keywords: 'micro finance grants loans savings cooperative capital' },
  { title: 'Advocacy & Rights', url: 'programs.html#advocacy', desc: 'Policy engagement and legal literacy in Ogun State', keywords: 'advocacy rights policy gender legal literacy ogun' },
  { title: 'Digital & Market Access', url: 'programs.html#digital', desc: 'Online selling, bookkeeping apps and market linkages', keywords: 'digital literacy market access online selling bookkeeping' },
  { title: 'Contact & Get Involved', url: 'contact.html', desc: 'Visit, call, email, partner or volunteer', keywords: 'contact address phone email volunteer partner donate ewusi makun' },
  { title: 'Partner With Us', url: 'contact.html#partner', desc: 'Corporate, NGO and government partnerships', keywords: 'partner sponsor csr collaboration funding' }
];

export function initSearch() {
  const panel = document.querySelector('[data-search-panel]');
  const openers = document.querySelectorAll('[data-search-open]');
  const closeBtn = document.querySelector('[data-search-close]');
  
  if (!panel || !openers.length) return;

  const input = panel.querySelector('input[type="search"]');
  const results = panel.querySelector('[data-search-results]');

  const render = (query) => {
    const q = query.trim().toLowerCase();
    const matches = q
      ? SEARCH_INDEX.filter((i) => `${i.title} ${i.desc} ${i.keywords}`.toLowerCase().includes(q))
      : SEARCH_INDEX;

    results.innerHTML = matches.length
      ? matches
          .map((i) => `<li><a href="${i.url}"><strong>${i.title}</strong><span>${i.desc}</span></a></li>`)
          .join('')
      : `<li class="search-empty">No pages match “${query}”. Try “grants”, “training” or “contact”.</li>`;
  };

  const open = () => {
    panel.classList.add('is-open');
    document.body.classList.add('no-scroll');
    render('');
    input.value = '';
    setTimeout(() => input.focus(), 120);
  };
  const close = () => {
    panel.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
  };

  openers.forEach((b) => b.addEventListener('click', open));
  panel.querySelectorAll('[data-search-close]').forEach((b) => b.addEventListener('click', close));
  panel.addEventListener('click', (e) => e.target === panel && close());
  input.addEventListener('input', (e) => render(e.target.value));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
}

/* -------------------------------------------------------------------------
 * 4. Scroll reveal
 * ---------------------------------------------------------------------- */
export function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px' }
  );
  items.forEach((el) => io.observe(el));
}

/* -------------------------------------------------------------------------
 * 5. Animated impact counters
 * ---------------------------------------------------------------------- */
export function initCounters() {
  const counters = document.querySelectorAll('[data-count-to]');
  if (!counters.length) return;

  const run = (el) => {
    const target = Number(el.dataset.countTo);
    const duration = Number(el.dataset.countDuration || 1600);
    const start = performance.now();

    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
      el.textContent = Math.round(target * eased).toLocaleString('en-NG');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach((el) => (el.textContent = Number(el.dataset.countTo).toLocaleString('en-NG')));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        run(entry.target);
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((el) => io.observe(el));
}

/* -------------------------------------------------------------------------
 * 6. Tab switchers (success stories, programme filters)
 * ---------------------------------------------------------------------- */
export function initTabs() {
  document.querySelectorAll('[data-tabs]').forEach((root) => {
    const buttons = [...root.querySelectorAll('[role="tab"]')];
    const panels = [...root.querySelectorAll('[role="tabpanel"]')];
    if (!buttons.length) return;

    const select = (index) => {
      buttons.forEach((b, i) => {
        b.setAttribute('aria-selected', String(i === index));
        b.tabIndex = i === index ? 0 : -1;
      });
      panels.forEach((p, i) => (p.hidden = i !== index));
    };

    buttons.forEach((btn, i) => {
      btn.addEventListener('click', () => select(i));
      btn.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
        select(next);
        buttons[next].focus();
      });
    });

    select(0);
  });
}

/* -------------------------------------------------------------------------
 * 7. Accordion
 * ---------------------------------------------------------------------- */
export function initAccordion() {
  const items = document.querySelectorAll('[data-accordion] .accordion__btn');
  if (!items.length) return;

  items.forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.style.maxHeight = open ? '0px' : `${panel.scrollHeight}px`;
    });
  });
}

/* -------------------------------------------------------------------------
 * 8. Modals
 * ---------------------------------------------------------------------- */
export function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add('is-open');
  document.body.classList.add('no-scroll');
  modal.querySelector('[data-modal-close]')?.focus();
}

export function closeModal(modal) {
  modal.classList.remove('is-open');
  document.body.classList.remove('no-scroll');
}

export function initModals() {
  const modals = document.querySelectorAll('[data-modal]');
  if (!modals.length) return;

  modals.forEach((modal) => {
    modal.querySelectorAll('[data-modal-close]').forEach((b) =>
      b.addEventListener('click', () => closeModal(modal))
    );
    modal.addEventListener('click', (e) => e.target === modal && closeModal(modal));
  });

  document.querySelectorAll('[data-modal-open]').forEach((btn) =>
    btn.addEventListener('click', () => openModal(btn.dataset.modalOpen))
  );

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.modal.is-open').forEach(closeModal);
  });
}

/* -------------------------------------------------------------------------
 * 9. Footer year
 * ---------------------------------------------------------------------- */
export function initYear() {
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
}

/* -------------------------------------------------------------------------
 * Boot
 * ---------------------------------------------------------------------- */
initNav();
initHeaderScroll();
initSearch();
initReveal();
initCounters();
initTabs();
initAccordion();
initModals();
initYear();

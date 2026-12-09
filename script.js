'use strict';

/* Edit this small project collection to add future work. Visual concepts live in index.html. */
const projects = {
  metromind: {
    name: 'MetroMind',
    description: 'An intelligent metro ticketing platform with a responsive React frontend, REST API integration, and a dual-backend architecture.',
    stack: ['React / Vite', 'Node.js / Express', 'Django REST', 'MongoDB', 'scikit-learn', 'Vercel'],
    features: [
      'Built responsive, component-based booking interfaces used end-to-end by test users.',
      'Diagnosed and fixed frontend rendering and state-management issues for consistent behavior across views.',
      'Integrated APIs from Node.js / Express and Django REST backends, separating presentation, business logic, and data layers.',
      'Deployed the live application on Vercel using a Git / GitHub workflow.'
    ],
    github: 'https://github.com/ronitparmar24/MetroMind',
    live: 'https://metro-mind-lemon.vercel.app/',
    screens: [
      { src: './assets/screens/metromind-home.webp', width: 1200, height: 510, alt: 'MetroMind home page with a live crowd-level card for Blue Line stations', caption: 'Home · live crowd levels per station' }
    ]
  },
  cinepulse: {
    name: 'CinePulse',
    description: 'A full-stack movie discovery and box-office prediction platform built with Next.js and TypeScript, powered by live TMDB data.',
    stack: ['Next.js', 'React', 'TypeScript', 'SQLite / Supabase PostgreSQL', 'PL/pgSQL', 'Python (model training)', 'TMDB API', 'Vercel'],
    features: [
      'Built a responsive discovery app with movie rooms, a diary, watchlists, and a mobile bottom-nav layout.',
      'Created a Taste DNA engine that profiles each user from their genres, eras, and rating patterns.',
      'Paired a rule-based cold-start engine with a trained ridge and logistic regression model to forecast box-office results, and logs every prediction to audit its accuracy.',
      'Designed a dual database layer: local SQLite with zero setup, or Supabase PostgreSQL with versioned SQL migrations.',
      'Added group features: shareable Movie Night rooms with consensus voting, and private Watch Circles.'
    ],
    github: 'https://github.com/ronitparmar24/Cinepulse',
    live: 'https://cinepulse-kohl.vercel.app/',
    screens: [
      { src: './assets/screens/cinepulse-accuracy.webp', width: 1200, height: 654, alt: 'CinePulse accuracy page showing Brier score, hit rate and error compared with simple baselines', caption: 'Accuracy · the model scored against 287 released films' },
      { src: './assets/screens/cinepulse-predictions.webp', width: 1200, height: 583, alt: 'CinePulse prediction desk with open markets and AI revenue predictions', caption: 'Prediction desk · open calls and AI forecasts' }
    ]
  },
  digikhata: {
    name: 'DigiKhata',
    description: 'A Python-based digital business ledger with a Streamlit interface and SQLite storage, designed to simplify everyday financial tracking for small and medium businesses.',
    stack: ['Python', 'Streamlit', 'SQLite', 'SMTP email alerts', 'CSV export'],
    features: [
      'Built a usable interface for tracking business credits and debits.',
      'Integrated inventory management into the digital ledger workflow.',
      'Implemented automated payment reminders and email alerts.',
      'Added analytics, charts, and CSV exports to support business record-keeping.'
    ],
    github: 'https://github.com/ronitparmar24/digiKhata'
  },
  lotline: {
    name: 'Lotline',
    description: 'A real-time auction platform that stays correct when many people bid on the same lot at the same moment.',
    stack: ['Node.js', 'Express', 'Socket.io', 'SQLite (node:sqlite)', 'HTML / CSS / JavaScript'],
    features: [
      'Processed every bid through a single writer per auction, so two bids can never both win.',
      'Added anti-sniping: a price-moving bid in the last 30 seconds extends the auction by 30 seconds.',
      'Pushed live prices, bid history, and countdowns to every watcher over Socket.io rooms.',
      'Built auto-bidding, hidden reserve prices, idempotent bid IDs, and per-bidder rate limiting.',
      'Persisted everything in SQLite so auctions survive a restart, and covered the engine with 30 automated tests and a 1,000-bid stress test.'
    ],
    github: 'https://github.com/ronitparmar24/Live-Auction'
  },
  carbonchain: {
    name: 'Carbon-Aware Supply Chain Dashboard',
    description: 'A HackOut’26 hackathon build that traces Scope 3 (supply chain) emissions from a simple supplier CSV.',
    stack: ['Next.js', 'Recharts', 'FastAPI', 'Pandas', 'scikit-learn', 'Supabase PostgreSQL', 'ReportLab'],
    features: [
      'Calculates CO₂e per supplier from energy, transport, and materials using official emission factors.',
      'Estimates missing values with a regression model trained on similar suppliers.',
      'Flags unusually polluting suppliers with Isolation Forest and groups them with KMeans clustering.',
      'Suggests similar but cleaner suppliers using cosine-similarity search.',
      'Exports a PDF audit report and an enriched CSV, and stores run history in Supabase.'
    ],
    github: 'https://github.com/ronitparmar24/Hackout26'
  }
};

const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
// Optional UI animations (theme reveal, filter glide, dialog morph, expanding lists) run
// only when the browser supports them and motion is allowed: not for reduced-motion
// users, and not after the visitor pauses motion with the on-page switch.
const canAnimate = () => !reducedMotion.matches && !root.classList.contains('motion-paused');
const supportsViewTransitions = typeof document.startViewTransition === 'function';
const themeButton = document.querySelector('.theme-toggle');
const themeIcon = themeButton.querySelector('use');
const themeColor = document.querySelector('meta[name="theme-color"]');
const systemTheme = window.matchMedia('(prefers-color-scheme: light)');
let customTheme = false;
try { customTheme = Boolean(localStorage.getItem('ronit-theme')); } catch (_) { /* Storage can be unavailable in embedded previews. */ }

function applyTheme(theme) {
  root.dataset.theme = theme;
  const next = theme === 'dark' ? 'light' : 'dark';
  themeButton.setAttribute('aria-label', `Switch to ${next} theme`);
  themeButton.title = `Switch to ${next} theme`;
  themeIcon.setAttribute('href', theme === 'dark' ? '#sun' : '#moon');
  themeColor.content = theme === 'dark' ? '#111212' : '#f8f9f4';
}
applyTheme(root.dataset.theme || 'dark');
themeButton.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  if (supportsViewTransitions && canAnimate()) {
    // The new theme grows out of the toggle in a circle; other browsers just swap.
    const box = themeButton.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('theme-transition');
    const transition = document.startViewTransition(() => applyTheme(next));
    transition.ready.then(() => root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)', pseudoElement: '::view-transition-new(root)' }
    )).catch(() => {});
    transition.finished.finally(() => root.classList.remove('theme-transition'));
  } else {
    applyTheme(next);
  }
  customTheme = true;
  try { localStorage.setItem('ronit-theme', next); } catch (_) { /* Theme still works without persistence. */ }
});
systemTheme.addEventListener('change', e => { if (!customTheme) applyTheme(e.matches ? 'light' : 'dark'); });

// Mobile navigation: disclosure semantics, Escape dismissal, no invisible tab stops.
const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');
function closeMenu(returnFocus = false) {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  mobileNav.hidden = true;
  if (returnFocus) menuButton.focus();
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  mobileNav.hidden = !open;
});
mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mobileNav.hidden) closeMenu(true); });
window.matchMedia('(min-width: 621px)').addEventListener('change', e => { if (e.matches) closeMenu(); });

// Section reveals are progressive enhancement: content is never hidden without JS.
if ('IntersectionObserver' in window) {
  const reveals = new IntersectionObserver(entries => {
    // Items that enter together (cards in a grid) fade in one after another, 80ms apart.
    let batchIndex = 0;
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = Math.min(batchIndex++, 4) * 80;
        if (delay && !root.classList.contains('motion-paused')) {
          entry.target.style.transitionDelay = `${delay}ms`;
          // Clear it afterwards so hover transitions on the card are not delayed.
          setTimeout(() => { entry.target.style.transitionDelay = ''; }, delay + 900);
        }
        entry.target.classList.add('is-visible');
        reveals.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => reveals.observe(el));
  if (!reducedMotion.matches) root.classList.add('js-motion');
  const sections = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      document.querySelectorAll('.desktop-nav a').forEach(link => {
        const active = link.hash === `#${entry.target.id}`;
        link.classList.toggle('current', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-15% 0px -55% 0px', threshold: 0 });
  document.querySelectorAll('main section[id]').forEach(el => sections.observe(el));
}

// A visible pause control supplements the OS reduced-motion preference.
const motionButton = document.createElement('button');
motionButton.className = 'motion-toggle';
motionButton.type = 'button';
document.querySelector('.site-footer').append(motionButton);
let motionPaused = reducedMotion.matches;
try { motionPaused = motionPaused || localStorage.getItem('ronit-motion') === 'paused'; } catch (_) {}
function applyMotion() {
  root.classList.toggle('motion-paused', motionPaused);
  motionButton.textContent = motionPaused ? 'Motion: off' : 'Motion: on';
  motionButton.setAttribute('aria-label', motionPaused ? 'Enable animations' : 'Pause animations');
  motionButton.setAttribute('aria-pressed', String(!motionPaused));
}
applyMotion();
motionButton.addEventListener('click', () => {
  motionPaused = !motionPaused;
  applyMotion();
  try { localStorage.setItem('ronit-motion', motionPaused ? 'paused' : 'on'); } catch (_) {}
});
reducedMotion.addEventListener('change', e => { motionPaused = e.matches; applyMotion(); });

// About stats count up once when they scroll into view (skipped when motion is off).
(function initStatCountUp() {
  const stats = document.querySelector('.about-stats');
  if (!stats || !('IntersectionObserver' in window) || motionPaused) return;
  const counters = [...stats.querySelectorAll('strong')]
    .map(strong => ({ node: strong.firstChild }))
    .filter(({ node }) => node && node.nodeType === Node.TEXT_NODE && Number.isFinite(parseFloat(node.textContent)))
    .map(({ node }) => ({ node, final: node.textContent, target: parseFloat(node.textContent), decimals: (node.textContent.split('.')[1] || '').length }));
  if (!counters.length) return;
  // The real numbers stay in the page at all times (for search engines, screen readers and
  // anyone without animation); they only count up briefly as the block scrolls into view.
  const showFinal = () => counters.forEach(c => { c.node.textContent = c.final; });
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (root.classList.contains('motion-paused') || document.hidden) return;
    counters.forEach(c => { c.node.textContent = (0).toFixed(c.decimals); });
    const start = performance.now(), duration = 1000;
    const step = now => {
      const t = Math.min(1, (now - start) / duration), eased = 1 - Math.pow(1 - t, 3);
      counters.forEach(c => { c.node.textContent = (c.target * eased).toFixed(c.decimals); });
      if (t < 1) requestAnimationFrame(step); else showFinal();
    };
    requestAnimationFrame(step);
  }, { rootMargin: '0px 0px -12% 0px' });
  observer.observe(stats);
  // Never leave a half-counted number behind if the tab is hidden mid-animation.
  document.addEventListener('visibilitychange', () => { if (document.hidden) showFinal(); });
  // If motion is switched off before the stats are reached, show the real numbers immediately.
  motionButton.addEventListener('click', () => { if (motionPaused) { observer.disconnect(); showFinal(); } });
})();

const cards = [...document.querySelectorAll('.project-card')];
const siteHeader = document.querySelector('.site-header');
function applyFilter(button) {
  document.querySelectorAll('[data-filter]').forEach(item => {
    const selected = button === item;
    item.classList.toggle('active', selected);
    item.setAttribute('aria-pressed', String(selected));
  });
  let shown = 0;
  cards.forEach(card => {
    const show = button.dataset.filter === 'all' || card.dataset.category.split(' ').includes(button.dataset.filter);
    card.hidden = !show;
    if (show) { shown++; card.classList.add('is-visible'); }
  });
  document.querySelector('#filter-status').textContent = `Showing ${shown} projects`;
}
document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    if (!supportsViewTransitions || !canAnimate()) return applyFilter(button);
    // Naming each card lets the browser glide it from its old place to its new one and
    // fade out the cards being hidden. The names are removed afterwards so other
    // transitions (the theme switch) treat the page as one picture. The header gets a
    // name too, so cards passing under it during the glide stay beneath it.
    cards.forEach((card, i) => { card.style.viewTransitionName = `project-card-${i}`; });
    siteHeader.style.viewTransitionName = 'site-header';
    root.classList.add('filter-transition');
    document.startViewTransition(() => applyFilter(button)).finished.finally(() => {
      cards.forEach(card => { card.style.viewTransitionName = ''; });
      siteHeader.style.viewTransitionName = '';
      root.classList.remove('filter-transition');
    });
  });
});

// Native dialog provides keyboard focus trapping and Escape support.
const dialog = document.querySelector('#project-dialog');
let projectTrigger = null;
let morphVisual = null; // the card visual the open dialog grew out of, if any
function addProjectLink(container, href, label, primary) {
  const link = document.createElement('a');
  link.className = `button ${primary ? 'button-primary' : 'button-outline'}`;
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = `${label} ↗`;
  container.append(link);
}
function openProject(id, trigger) {
  const project = projects[id];
  if (!project) return;
  projectTrigger = trigger;
  document.querySelector('#dialog-title').textContent = project.name;
  document.querySelector('#dialog-description').textContent = project.description;
  // Real screenshots from the live app, loaded only when the breakdown opens.
  const screens = document.querySelector('#dialog-screens');
  screens.replaceChildren();
  (project.screens || []).forEach(({ src, width, height, alt, caption }) => {
    const figure = document.createElement('figure');
    const img = document.createElement('img');
    Object.assign(img, { src, width, height, alt, loading: 'lazy', decoding: 'async' });
    const figcaption = document.createElement('figcaption');
    figcaption.textContent = caption;
    figure.append(img, figcaption);
    screens.append(figure);
  });
  screens.hidden = !project.screens?.length;
  const tags = document.querySelector('#dialog-tags');
  tags.replaceChildren();
  project.stack.forEach(tag => { const el = document.createElement('span'); el.textContent = tag; tags.append(el); });
  const features = document.querySelector('#dialog-features');
  features.replaceChildren();
  project.features.forEach(feature => { const el = document.createElement('li'); el.textContent = feature; features.append(el); });
  const links = document.querySelector('#dialog-links');
  links.replaceChildren();
  if (project.live) addProjectLink(links, project.live, 'Visit live project', true);
  addProjectLink(links, project.github, 'View source on GitHub', !project.live);
  const show = () => {
    dialog.showModal();
    dialog.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    document.querySelector('.dialog-close').focus({ preventScroll: true });
  };
  // Opened from a project card: the card's visual grows into the dialog (View
  // Transitions). Opened from elsewhere (the assistant), or without support or motion,
  // the dialog's own fade-in plays instead.
  morphVisual = trigger?.closest?.('.project-card')?.querySelector('.project-visual') || null;
  if (!morphVisual || !supportsViewTransitions || !canAnimate()) { morphVisual = null; return show(); }
  morphVisual.style.viewTransitionName = 'project-detail';
  dialog.dataset.morph = '';
  document.startViewTransition(() => {
    morphVisual.style.viewTransitionName = '';
    dialog.style.viewTransitionName = 'project-detail';
    show();
  }).finished.finally(() => { dialog.style.viewTransitionName = ''; });
}
// Closing mirrors opening: the dialog shrinks back into the card it came from, or, when
// it was not opened from a card, fades out over 0.2s instead of vanishing.
function closeProject() {
  if (!dialog.open || dialog.classList.contains('is-closing')) return;
  if (!canAnimate()) return dialog.close();
  if (morphVisual && supportsViewTransitions && morphVisual.isConnected) {
    const visual = morphVisual;
    dialog.style.viewTransitionName = 'project-detail';
    document.startViewTransition(() => {
      dialog.style.viewTransitionName = '';
      visual.style.viewTransitionName = 'project-detail';
      dialog.close();
    }).finished.finally(() => { visual.style.viewTransitionName = ''; });
    return;
  }
  dialog.classList.add('is-closing');
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    dialog.removeEventListener('animationend', onEnd);
    dialog.close();
  };
  const onEnd = e => { if (e.target === dialog && e.animationName === 'dialogOut') finish(); };
  dialog.addEventListener('animationend', onEnd);
  setTimeout(finish, 400); // safety net in case animationend never fires
}
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => openProject(button.dataset.project, button)));
document.querySelector('.dialog-close').addEventListener('click', closeProject);
dialog.addEventListener('click', e => {
  const bounds = dialog.getBoundingClientRect();
  if (e.target === dialog && (e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom)) closeProject();
});
// Escape: run the same closing animation. If the browser refuses to let the page hold
// the dialog open, it simply closes at once, which is fine.
dialog.addEventListener('cancel', e => { if (canAnimate()) { e.preventDefault(); closeProject(); } });
dialog.addEventListener('close', () => {
  dialog.classList.remove('is-closing');
  delete dialog.dataset.morph;
  morphVisual = null;
  document.body.style.overflow = '';
  projectTrigger?.focus({ preventScroll: true });
});

let toastTimer;
function toast(message) {
  const element = document.querySelector('.toast');
  element.textContent = message;
  element.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { element.hidden = true; }, 4500);
}
document.querySelector('.copy-email').addEventListener('click', async () => {
  const email = 'ronitparmar.work@gmail.com';
  try {
    await navigator.clipboard.writeText(email);
    toast('Email copied. Let’s make something good.');
  } catch (_) {
    const field = document.createElement('textarea');
    field.value = email;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (_) {}
    field.remove();
    toast(copied ? 'Email copied. Let’s make something good.' : `Copy this address: ${email}`);
  }
});
document.querySelector('#year').textContent = new Date().getFullYear();

/* --- Backend Integration: Contact Form & GitHub Repositories --- */
const API_BASE_URL =
  window.PORTFOLIO_API_URL ||
  (location.hostname === 'localhost' ||
  location.hostname === '127.0.0.1' ||
  location.protocol === 'file:'
    ? 'http://localhost:5000/api'
    : '/api');

/**
 * Wake up the API on page load so the first real request is not a cold start.
 */
function warmUpApi() {
  fetch(`${API_BASE_URL}/health`, { mode: 'cors' }).catch(() => {});
}

const contactForm = document.querySelector('#contact-form');
const contactStatus = document.querySelector('#contact-status');

if (contactForm) {
  warmUpApi();

  // Cloudflare Turnstile is loaded only when the form is about to be needed, and rendered
  // explicitly so it follows the site's own light/dark switch (not just the OS theme).
  const turnstileBox = contactForm.querySelector('#turnstile-box');
  let turnstileWidgetId = null;
  let turnstileRequested = false;
  const turnstileTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');
  const renderTurnstile = () => {
    if (!window.turnstile || !turnstileBox) return;
    if (turnstileWidgetId !== null) window.turnstile.remove(turnstileWidgetId);
    turnstileWidgetId = window.turnstile.render(turnstileBox, { sitekey: turnstileBox.dataset.sitekey, theme: turnstileTheme() });
  };
  window.onTurnstileLoad = renderTurnstile;
  const loadTurnstile = () => {
    if (turnstileRequested || !turnstileBox) return;
    turnstileRequested = true;
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad';
    script.async = true;
    document.head.append(script);
  };
  if ('IntersectionObserver' in window) {
    const nearForm = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { nearForm.disconnect(); loadTurnstile(); }
    }, { rootMargin: '800px 0px' });
    nearForm.observe(contactForm);
  } else {
    loadTurnstile();
  }
  contactForm.addEventListener('focusin', loadTurnstile, { once: true });
  const rerenderTurnstile = () => { if (turnstileWidgetId !== null) renderTurnstile(); };
  themeButton.addEventListener('click', rerenderTurnstile);
  systemTheme.addEventListener('change', rerenderTurnstile);

  const nameInput = contactForm.querySelector('#contact-name');
  const emailInput = contactForm.querySelector('#contact-email');
  const messageInput = contactForm.querySelector('#contact-message');
  const charCounter = contactForm.querySelector('#contact-char-counter');

  // Real-time character counter for message textarea
  if (messageInput && charCounter) {
    messageInput.addEventListener('input', () => {
      const len = messageInput.value.length;
      charCounter.textContent = `${len} / 3000`;
      charCounter.classList.toggle('is-limit', len > 2800);
    });
  }

  function validateField(input, testFn, errorMsg) {
    if (!input) return true;
    const errTarget = contactForm.querySelector(`[data-error-for="${input.name}"]`);
    const val = input.value.trim();
    const isValid = testFn(val);

    if (!isValid) {
      input.classList.add('is-invalid');
      input.classList.remove('is-valid');
      input.setAttribute('aria-invalid', 'true');
      if (errTarget) errTarget.textContent = errorMsg;
    } else {
      input.classList.remove('is-invalid');
      if (val.length > 0) input.classList.add('is-valid');
      input.setAttribute('aria-invalid', 'false');
      if (errTarget) errTarget.textContent = '';
    }
    return isValid;
  }

  const fieldValidators = {
    name: () => validateField(nameInput, (v) => v.length >= 2 && v.length <= 80, 'Name must be at least 2 characters'),
    email: () => validateField(emailInput, (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email address'),
    message: () => validateField(messageInput, (v) => v.length >= 10 && v.length <= 3000, 'Message must be at least 10 characters')
  };

  [nameInput, emailInput, messageInput].forEach((input) => {
    if (!input) return;
    input.addEventListener('blur', () => fieldValidators[input.name]?.());
    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) {
        fieldValidators[input.name]?.();
      }
    });
  });

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    // Client-side validation check before network request
    const isNameValid = fieldValidators.name();
    const isEmailValid = fieldValidators.email();
    const isMessageValid = fieldValidators.message();

    if (!isNameValid || !isEmailValid || !isMessageValid) {
      contactStatus.textContent = 'Please check the highlighted fields.';
      contactStatus.className = 'form-status is-error';
      const firstInvalid = contactForm.querySelector('.is-invalid');
      firstInvalid?.focus();
      return;
    }

    const submitButton = contactForm.querySelector('button[type="submit"]');
    const formData = new FormData(contactForm);

    // The site key only works on the real domain, so the widget cannot pass on localhost.
    const isLocalDev = ['localhost', '127.0.0.1'].includes(location.hostname) || location.protocol === 'file:';
    if (turnstileBox && !isLocalDev && !formData.get('cf-turnstile-response')) {
      loadTurnstile();
      contactStatus.textContent = turnstileWidgetId === null
        ? 'Loading the spam check. Please try again in a moment.'
        : 'Please complete the verification check above the button.';
      contactStatus.className = 'form-status is-error';
      return;
    }

    const payload = {
      name: formData.get('name')?.trim(),
      email: formData.get('email')?.trim(),
      subject: formData.get('subject')?.trim(),
      message: formData.get('message')?.trim(),
      website: formData.get('website') ?? '',
      turnstileToken: formData.get('cf-turnstile-response') ?? undefined
    };

    submitButton.disabled = true;
    const originalContent = submitButton.innerHTML;
    submitButton.textContent = 'Sending…';
    contactStatus.textContent = '';
    contactStatus.className = 'form-status';

    try {
      const response = await fetch(`${API_BASE_URL}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20000)
      });

      // A gateway error page is HTML, not JSON. Never surface a parser error to the visitor.
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (!result.message) {
          throw new Error(
            response.status === 429
              ? 'You have sent several messages already. Please try again later.'
              : 'Could not send your message right now. Please email ronitparmar.work@gmail.com directly.'
          );
        }
        if (result.errors) {
          Object.entries(result.errors).forEach(([field, messages]) => {
            const target = contactForm.querySelector(`[data-error-for="${field}"]`);
            const targetInput = contactForm.querySelector(`[name="${field}"]`);
            if (target) target.textContent = messages[0];
            if (targetInput) {
              targetInput.classList.add('is-invalid');
              targetInput.setAttribute('aria-invalid', 'true');
            }
          });
        }
        throw new Error(result.message || 'Could not send your message.');
      }

      contactStatus.textContent = result.message || 'Thanks, your message has been sent.';
      contactStatus.classList.add('is-success');
      contactForm.reset();
      contactForm.querySelectorAll('.is-valid, .is-invalid').forEach((el) => el.classList.remove('is-valid', 'is-invalid'));
      if (charCounter) charCounter.textContent = '0 / 3000';
      if (window.turnstile && turnstileWidgetId !== null) window.turnstile.reset(turnstileWidgetId);
    } catch (error) {
      contactStatus.textContent =
        error.name === 'TimeoutError'
          ? 'The server is waking up. Please try once more.'
          : error.name === 'TypeError'
            ? 'Could not reach the server. Check your connection, or email ronitparmar.work@gmail.com directly.'
            : error.message;
      contactStatus.classList.add('is-error');
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = originalContent;
    }
  });
}

/**
 * Render live GitHub repo cards from the portfolio backend.
 */
async function loadGithubRepositories() {
  const container = document.querySelector('#github-repos');
  if (!container) return;

  // Repos already featured or listed on the page should not be shown twice.
  const normalize = (url) => (url || '').toLowerCase().replace(/\/+$/, '');
  const alreadyShown = new Set(
    [...document.querySelectorAll('a[href^="https://github.com/ronitparmar24/"]')].map((a) => normalize(a.href))
  );

  try {
    const response = await fetch(`${API_BASE_URL}/github/repos?limit=20`);
    const result = await response.json();
    const freshRepos = Array.isArray(result.data)
      ? result.data.filter((repo) => !alreadyShown.has(normalize(repo.url))).slice(0, 4)
      : [];
    if (!result.success || freshRepos.length === 0) {
      throw new Error('No new repos to show');
    }

    container.replaceChildren(
      ...freshRepos.map((repo) => {
        const card = document.createElement('article');
        card.className = 'github-card';

        const title = document.createElement('h3');
        title.textContent = repo.name;

        const description = document.createElement('p');
        description.textContent = repo.description || 'Public repository on GitHub.';

        const meta = document.createElement('span');
        meta.className = 'github-meta';
        meta.textContent = `${repo.language || 'Mixed'} · ★ ${repo.stars}`;

        const link = document.createElement('a');
        link.href = repo.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = `View on GitHub ↗`;

        card.append(title, description, meta, link);
        return card;
      })
    );
  } catch (err) {
    // If backend isn't reachable or fails, remove the skeleton container gracefully
    container.remove();
  } finally {
    container?.removeAttribute?.('aria-busy');
  }
}

loadGithubRepositories();

/* ── More Builds toggle ─────────────────────────────── */
(function initMoreBuildsToggle() {
  const btn   = document.getElementById('more-builds-toggle');
  const body  = document.getElementById('more-builds-body');
  const label = btn?.querySelector('.toggle-label');
  if (!btn || !body) return;

  btn.addEventListener('click', () => {
    const isExpanded = btn.getAttribute('aria-expanded') === 'true';
    const next = !isExpanded;

    btn.setAttribute('aria-expanded', String(next));
    if (label) label.textContent = next ? 'Hide' : 'Show';
    // Grow open and fold shut instead of snapping (height can't transition from
    // display:none, so this uses the Web Animations API on the measured height).
    body.getAnimations().forEach(animation => animation.cancel());
    if (!canAnimate()) { body.classList.toggle('is-hidden', !next); return; }
    if (next) {
      body.classList.remove('is-hidden');
      body.animate([{ height: '0px', opacity: 0 }, { height: `${body.scrollHeight}px`, opacity: 1 }],
        { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    } else {
      const fold = body.animate([{ height: `${body.offsetHeight}px`, opacity: 1 }, { height: '0px', opacity: 0 }],
        { duration: 260, easing: 'cubic-bezier(.4,0,1,1)' });
      fold.onfinish = () => body.classList.add('is-hidden');
    }
  });
})();

/* ── "Ask about Ronit" assistant: loaded on demand ───────────────────────── */
// The chat code (assistant.js) is only fetched when a visitor shows interest in it:
// hovering, focusing or tapping the launcher. The first click then opens the panel.
(function initAssistantLoader() {
  const trigger = document.querySelector('#assistant-trigger');
  if (!trigger) return;
  const version = (document.querySelector('script[src*="script.js"]')?.src.split('v=')[1]) || '';
  let loading = null;
  const load = () => {
    loading ||= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `./assistant.js${version ? `?v=${version}` : ''}`;
      script.onload = resolve;
      script.onerror = () => { loading = null; reject(new Error('assistant failed to load')); };
      document.head.append(script);
    });
    return loading;
  };
  ['pointerenter', 'focus', 'touchstart'].forEach(type => trigger.addEventListener(type, () => load().catch(() => {}), { once: true, passive: true }));
  const openOnFirstClick = async () => {
    trigger.setAttribute('aria-busy', 'true');
    try {
      await load();
      window.portfolioAssistant?.open();
    } catch (_) {
      trigger.addEventListener('click', openOnFirstClick, { once: true });
      toast('The assistant could not load. Please check your connection and try again.');
    } finally {
      trigger.removeAttribute('aria-busy');
    }
  };
  trigger.addEventListener('click', openOnFirstClick, { once: true });
})();

// On phones the launcher shrinks to its round icon once the visitor scrolls, and steps
// aside while the contact form or footer is on screen, where it would cover fields and
// links. The classes only take effect inside the phone media query in motion.css.
(function initLauncherBehaviour() {
  const wrap = document.querySelector('.assistant-launcher-wrap');
  if (!wrap) return;
  let pending = false;
  const update = () => { pending = false; wrap.classList.toggle('is-compact', scrollY > 240); };
  addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(update); } }, { passive: true });
  update();
  if (!('IntersectionObserver' in window)) return;
  const onScreen = new Set();
  const watcher = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) onScreen.add(entry.target); else onScreen.delete(entry.target); });
    wrap.classList.toggle('is-tucked', onScreen.size > 0);
  });
  document.querySelectorAll('.contact-form, .site-footer').forEach(el => watcher.observe(el));
})();

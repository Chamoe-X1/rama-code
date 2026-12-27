/**
 * RAMA YAFIQ — Redesigned Script
 * Navigation · Dock · Clock · Tools Filter · Modal · Tabs
 */

// ── Navigation ──
const PAGE_ORDER = ['home', 'tools', 'tutorial', 'project'];
let currentPageId = 'home';
let scrollObserver = null;

function setupScrollReveal(section) {
  if (!section) return;
  const targets = section.querySelectorAll(
    '.hero-eyebrow, .hero-title, .hero-desc, .stats-row, .section-label, ' +
    '.social-chip, .creator-card, .sec-header, .search-wrap, .tool-card, ' +
    '.tut-header, .tut-filter-bar, .tut-result-row, .video-card, .store-card'
  );

  // Clean old observer for smooth re-trigger on every tab open
  if (scrollObserver) scrollObserver.disconnect();

  // Reset classes so animation plays again whenever entering a tab
  targets.forEach((el, idx) => {
    el.classList.remove('in-view');
    el.classList.add('scroll-reveal');
    el.style.setProperty('--sd', Math.min((idx % 6) * 65, 340) + 'ms');
  });

  // Fallback if IntersectionObserver isn't supported
  if (!('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('in-view'));
    return;
  }

  scrollObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  // Observe every target; force-reveal those already visible right away
  requestAnimationFrame(() => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    targets.forEach((el, idx) => {
      scrollObserver.observe(el);
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96 && rect.bottom > 0) {
        setTimeout(() => el.classList.add('in-view'), Math.min(idx * 55, 380));
      }
    });
  });
}

function updateScrollProgress() {
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
  bar.style.width = pct.toFixed(1) + '%';
}

function go(id, event) {
  if (event) event.preventDefault();
  if (id === currentPageId && document.getElementById(id)?.classList.contains('active')) {
    return;
  }

  const prevIdx = PAGE_ORDER.indexOf(currentPageId);
  const nextIdx = PAGE_ORDER.indexOf(id);
  const dirClass = nextIdx >= prevIdx ? 'slide-down' : 'slide-up';

  document.querySelectorAll('.page').forEach(p => {
    p.classList.remove('active', 'slide-down', 'slide-up', 'is-entering');
  });

  const target = document.getElementById(id);
  if (target) {
    void target.offsetWidth;
    target.classList.add('active', dirClass);
    setupScrollReveal(target);
  }

  currentPageId = id;

  document.querySelectorAll('.nav-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.nav === id)
  );
  document.querySelectorAll('.dock-btn').forEach(b => {
    const isActive = b.dataset.section === id;
    b.classList.remove('active');
    if (isActive) {
      void b.offsetWidth;
      b.classList.add('active');
    }
  });

  const activeTab = document.querySelector(`.dock-btn[data-section="${id}"]`);
  if (activeTab) updatePill(activeTab);

  window.scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(updateScrollProgress, 120);

  if (id === 'project' && typeof confetti === 'function') {
    confetti({ particleCount: 30, spread: 55, origin: { y: 0.88 }, colors: ['#06b6d4','#6366f1','#ec4899'] });
  }
}

// ── Side dock pill (vertical) ──
function updatePill(tab) {
  const pill = document.getElementById('dockPill');
  if (!pill || !tab) return;
  requestAnimationFrame(() => {
    pill.style.top    = tab.offsetTop + 'px';
    pill.style.height = tab.offsetHeight + 'px';
  });
}

// ── Tutorial search + category filter ──
function filterVideos() {
  const q   = (document.getElementById('vidSearch')?.value || '').toLowerCase().trim();
  const cat = document.getElementById('vidCat')?.value || 'all';
  const cards = document.querySelectorAll('#vidGrid .video-card');

  let visible = 0;
  cards.forEach(card => {
    const titleData = (card.dataset.title || '').toLowerCase();
    const cardCat   = card.dataset.cat || '';
    const matchCat  = cat === 'all' || cardCat === cat;
    const matchQ    = !q || titleData.includes(q);
    const show      = matchCat && matchQ;
    if (show) {
      if (card.style.display === 'none') {
        card.classList.remove('filter-in');
        void card.offsetWidth;
        card.classList.add('filter-in');
      }
      card.classList.add('in-view');
      card.style.display = '';
      visible++;
    } else {
      card.style.display = 'none';
    }
  });

  const total = cards.length;
  const showEl = document.getElementById('vidShowing');
  if (showEl) showEl.innerHTML = `Menampilkan <strong>${visible}</strong> dari ${total} tutorial`;

  const emptyEl = document.getElementById('vidEmpty');
  if (emptyEl) emptyEl.style.display = visible === 0 ? 'block' : 'none';
}

// ── Tool search ──
function filterTools(q) {
  const kw = q.toLowerCase().trim();
  document.querySelectorAll('#toolsGrid .tool-card').forEach(card => {
    const hay = (card.dataset.title || '') + ' ' + card.innerText.toLowerCase();
    card.style.display = hay.includes(kw) ? 'flex' : 'none';
  });
}

// ── Modals ──
function openModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.add('active'); document.body.style.overflow = 'hidden'; }
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.remove('active'); document.body.style.overflow = ''; }
}

function handleBackdrop(e, id) {
  if (e.target.id === id) closeModal(id);
}

// ── Clock ──
function updateClock() {
  const el = document.getElementById('clock');
  if (!el) return;
  const n = new Date();
  el.textContent = [n.getHours(), n.getMinutes(), n.getSeconds()]
    .map(v => String(v).padStart(2, '0')).join(':');
}

// ── Device ──
function detectDevice() {
  const ua = navigator.userAgent;
  let name = 'Desktop';
  if (/android/i.test(ua))          name = 'Android';
  else if (/iPad|iPhone|iPod/.test(ua)) name = 'iOS';
  else if (/Windows/i.test(ua))     name = 'Windows';
  else if (/Mac/i.test(ua))         name = 'Mac';
  else if (/Linux/i.test(ua))       name = 'Linux';
  const el = document.getElementById('deviceText');
  if (el) el.textContent = name + ' · Online';
}

// ── Music Dynamic Island (Spotify) ──
function toggleMusicIsland(event, forceState) {
  if (event) event.stopPropagation();
  const island = document.getElementById('musicIsland');
  const toggle = document.getElementById('miToggle');
  const panel = document.getElementById('miPanel');
  if (!island || !toggle || !panel) return;

  const willOpen = typeof forceState === 'boolean'
    ? forceState
    : !island.classList.contains('is-open');

  island.classList.toggle('is-open', willOpen);
  toggle.setAttribute('aria-expanded', String(willOpen));
  panel.setAttribute('aria-hidden', String(!willOpen));
}

document.addEventListener('click', e => {
  const island = document.getElementById('musicIsland');
  if (island && island.classList.contains('is-open') && !island.contains(e.target)) {
    toggleMusicIsland(null, false);
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const island = document.getElementById('musicIsland');
    if (island && island.classList.contains('is-open')) {
      toggleMusicIsland(null, false);
    }
  }
});

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  updateClock();
  setInterval(updateClock, 1000);
  detectDevice();

  const initTab = document.querySelector('.dock-btn.active');
  if (initTab) {
    setTimeout(() => updatePill(initTab), 60);
    setTimeout(() => updatePill(initTab), 300);
  }

  // Trigger scroll-reveal on initial active page
  const initPage = document.querySelector('.page.active');
  if (initPage) {
    currentPageId = initPage.id || 'home';
    setupScrollReveal(initPage);
  }

  updateScrollProgress();
  window.addEventListener('scroll', updateScrollProgress, { passive: true });

  const onResize = () => {
    const t = document.querySelector('.dock-btn.active');
    if (t) updatePill(t);
  };
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', () => setTimeout(onResize, 150));
});

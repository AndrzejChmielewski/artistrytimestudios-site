/**
 * Artistry Time Studios — Interactive Frontend Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  initStudioLinks();
  initMobileNav();
  initAmbientSparks();
  initScrollReveal();
  initHeroSmartwatch();
  initCatalog();
  initModal();
  initFaqAccordion();
  initSupportBuilder();
  initFooterYear();
});

/* ==========================================================================
   1. STUDIO LINKS & FOOTER YEAR
   ========================================================================== */

function initStudioLinks() {
  const links = window.STUDIO_CONFIG?.links || {};
  document.querySelectorAll('[data-studio-link]').forEach((el) => {
    const key = el.getAttribute('data-studio-link');
    if (links[key]) {
      el.setAttribute('href', links[key]);
    }
  });
}

function initFooterYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/* ==========================================================================
   2. MOBILE NAVIGATION
   ========================================================================== */

function initMobileNav() {
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('nav-links');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ==========================================================================
   3. AMBIENT 8-BIT PIXEL SPARKS
   ========================================================================== */

function initAmbientSparks() {
  const container = document.getElementById('pixel-sparks');
  if (!container) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const sparkCount = window.innerWidth < 720 ? 14 : 26;
  const palette = ['#F2B749', '#D99B26', '#19A974', '#22C55E'];

  const fragment = document.createDocumentFragment();
  for (let i = 0; i < sparkCount; i++) {
    const spark = document.createElement('span');
    spark.className = 'pixel-spark';
    const size = Math.random() > 0.65 ? 5 : 3;
    const color = palette[i % palette.length];
    spark.style.left = `${Math.random() * 100}%`;
    spark.style.top = `${15 + Math.random() * 85}%`;
    spark.style.setProperty('--size', `${size}px`);
    spark.style.setProperty('--color', color);
    spark.style.setProperty('--dur', `${10 + Math.random() * 14}s`);
    spark.style.setProperty('--delay', `${-Math.random() * 14}s`);
    spark.style.setProperty('--drift-x', `${(Math.random() - 0.5) * 44}px`);
    fragment.appendChild(spark);
  }
  container.appendChild(fragment);
}

/* ==========================================================================
   4. SCROLL REVEAL (IntersectionObserver)
   ========================================================================== */

function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   5. HERO INTERACTIVE SMARTWATCH PREVIEW + 3D TILT + AUTO PNG FALLBACK
   ========================================================================== */

function initHeroSmartwatch() {
  const watch = document.getElementById('hero-smartwatch');
  const stage = document.getElementById('hero-watch-stage');
  const pngLayer = document.getElementById('hero-watch-png');
  const liveLayer = document.getElementById('hero-watch-live');
  const slider = document.getElementById('step-speed-slider');
  const readout = document.getElementById('step-goal-readout');
  const formatBtn = document.getElementById('toggle-time-format');
  const sourceHint = document.getElementById('preview-source-hint');
  const topText = document.getElementById('wf-top-text');
  const bottomText = document.getElementById('wf-bottom-text');
  const hoursEl = document.getElementById('wf-hours');
  const minutesEl = document.getElementById('wf-minutes');
  const ampmEl = document.getElementById('wf-ampm');

  if (!watch) return;

  const state = {
    theme: 'mint',
    mode: 'active',
    is24h: true,
    stepsPct: 65,
    availablePngs: {}
  };

  // Silently probe optional real PNG screenshots in /assets/
  const assetMap = window.HERO_PREVIEW_ASSETS || {};
  Object.entries(assetMap).forEach(([key, path]) => {
    const probe = new Image();
    probe.onload = () => {
      state.availablePngs[key] = path;
      syncWatchView();
    };
    probe.src = path;
  });

  function updateClock() {
    const now = new Date();
    let h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    let suffix = '';

    if (!state.is24h) {
      suffix = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
    }

    if (hoursEl) hoursEl.textContent = String(h).padStart(2, '0');
    if (minutesEl) minutesEl.textContent = m;
    if (ampmEl) ampmEl.textContent = suffix;

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    if (bottomText) {
      bottomText.textContent = `${days[now.getDay()]} ${months[now.getMonth()]} ${now.getDate()}`;
    }
  }

  function updateStepSpeed() {
    const pct = state.stepsPct;
    const steps = Math.round(pct * 100);
    // Maps 0% -> 1.15s (idle/waddle) down to 100% -> 0.18s (sprint)
    const duration = (1.15 - (pct / 100) * 0.97).toFixed(2);
    document.documentElement.style.setProperty('--duck-step-duration', `${duration}s`);

    let paceLabel = 'Walking';
    if (pct === 0) paceLabel = 'Resting';
    else if (pct < 35) paceLabel = 'Waddling';
    else if (pct < 75) paceLabel = 'Jogging';
    else if (pct < 100) paceLabel = 'Sprinting';
    else paceLabel = 'Goal Hit!';

    if (readout) {
      readout.textContent = `${pct}% • ${steps.toLocaleString()} steps (${paceLabel})`;
    }
  }

  function syncThemeComplications() {
    if (!topText) return;
    if (state.theme === 'mint') topText.textContent = '21° Partly Cloudy';
    else if (state.theme === 'beige') topText.textContent = '11:00am: Workout';
    else topText.textContent = 'Battery: 92%';
  }

  function syncWatchView() {
    watch.setAttribute('data-theme', state.theme);
    watch.setAttribute('data-mode', state.mode);
    syncThemeComplications();

    const assetKey = state.mode === 'active' ? `${state.theme}-active` : state.mode;
    const pngPath = state.availablePngs[assetKey];

    // Use real PNG if present for AOD modes, or keep live SVG when user adjusts step speed in Active mode
    if (pngPath && state.mode !== 'active') {
      pngLayer.src = pngPath;
      pngLayer.hidden = false;
      liveLayer.hidden = true;
      if (sourceHint) sourceHint.textContent = 'Showing studio watch screenshot';
    } else {
      pngLayer.hidden = true;
      liveLayer.hidden = false;
      if (sourceHint) {
        sourceHint.textContent =
          state.mode === 'active'
            ? 'Live interactive 8-bit preview'
            : 'True-black AMOLED AOD simulation';
      }
    }
  }

  // Theme Toggle Buttons
  document.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.theme = btn.getAttribute('data-set-theme');
      if (state.mode !== 'active') {
        state.mode = 'active';
        document.querySelectorAll('[data-set-mode]').forEach((m) => {
          m.classList.toggle('is-active', m.getAttribute('data-set-mode') === 'active');
        });
      }
      document.querySelectorAll('[data-set-theme]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      syncWatchView();
    });
  });

  // Mode Toggle Buttons
  document.querySelectorAll('[data-set-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.getAttribute('data-set-mode');
      document.querySelectorAll('[data-set-mode]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      syncWatchView();
    });
  });

  // Step Goal Slider
  if (slider) {
    slider.addEventListener('input', (e) => {
      state.stepsPct = Number(e.target.value);
      if (state.mode !== 'active') {
        state.mode = 'active';
        document.querySelectorAll('[data-set-mode]').forEach((m) => {
          m.classList.toggle('is-active', m.getAttribute('data-set-mode') === 'active');
        });
      }
      updateStepSpeed();
      syncWatchView();
    });
  }

  // 12H / 24H Toggle
  if (formatBtn) {
    formatBtn.addEventListener('click', () => {
      state.is24h = !state.is24h;
      formatBtn.textContent = state.is24h ? 'Format: 24H' : 'Format: 12H';
      updateClock();
    });
  }

  // Subtle 3D Tilt on Pointer Move (Desktop)
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (stage && !prefersReduced) {
    stage.addEventListener('mousemove', (e) => {
      const rect = stage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      watch.style.animation = 'none';
      watch.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 14}deg)`;
    });

    stage.addEventListener('mouseleave', () => {
      watch.style.transform = '';
      watch.style.animation = '';
    });
  }

  updateClock();
  updateStepSpeed();
  syncWatchView();
  setInterval(updateClock, 15000);
}

/* ==========================================================================
   6. SVG FALLBACK ARTWORKS (ZERO BROKEN IMAGES OUT OF THE BOX)
   ========================================================================== */

function getFallbackSvgMarkup(key) {
  switch (key) {
    case 'duck-mint':
      return buildMiniWatchSvg('#7BD7D6', '#1D6E3E', '10', '08', 'Fri Sep 4', 'color');
    case 'duck-beige':
      return buildMiniWatchSvg('#E9DEC9', '#2E7D32', '18', '01', 'Oct 28 Mon', 'color');
    case 'duck-white':
      return buildMiniWatchSvg('#F9FAFB', '#6B5C2B', '02', '11', 'Battery: 92%', 'color');
    case 'duck-aod-outline':
      return buildMiniWatchSvg('#000000', '#FFFFFF', '04', '14', '', 'outline');
    case 'duck-aod-minimal':
      return buildMiniWatchSvg('#000000', '#FFFFFF', '18', '36', '', 'minimal');
    case 'seasonal-concept':
      return `
        <svg viewBox="0 0 320 200" width="100%" height="100%" aria-hidden="true">
          <defs>
            <radialGradient id="g-seas" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stop-color="#1A2C26"/>
              <stop offset="100%" stop-color="#070B12"/>
            </radialGradient>
          </defs>
          <rect width="320" height="200" fill="url(#g-seas)"/>
          <circle cx="160" cy="100" r="66" fill="#0B131D" stroke="#F2B749" stroke-width="3"/>
          <circle cx="160" cy="100" r="58" fill="#102029"/>
          <g shape-rendering="crispEdges">
            <rect x="132" y="74" width="10" height="10" fill="#22C55E"/>
            <rect x="122" y="84" width="30" height="10" fill="#19A974"/>
            <rect x="114" y="94" width="46" height="12" fill="#15803D"/>
            <rect x="132" y="106" width="10" height="14" fill="#92400E"/>
            <rect x="134" y="68" width="6" height="6" fill="#F2B749"/>
          </g>
          <text x="175" y="98" fill="#F8FAFC" font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="28">12</text>
          <text x="175" y="122" fill="#F2B749" font-family="Barlow Condensed, sans-serif" font-weight="700" font-size="24">25</text>
        </svg>`;
    case 'chrono-concept':
      return `
        <svg viewBox="0 0 320 200" width="100%" height="100%" aria-hidden="true">
          <rect width="320" height="200" fill="#070B12"/>
          <circle cx="160" cy="100" r="66" fill="#0A0F18" stroke="#19A974" stroke-width="3"/>
          <circle cx="160" cy="100" r="56" fill="#000000" stroke="#1E293B" stroke-width="2" stroke-dasharray="6 4"/>
          <text x="160" y="94" text-anchor="middle" fill="#F8FAFC" font-family="JetBrains Mono, monospace" font-weight="700" font-size="26">06:42</text>
          <text x="160" y="114" text-anchor="middle" fill="#22C55E" font-family="JetBrains Mono, monospace" font-size="10">10,420 STEPS</text>
          <rect x="126" y="122" width="68" height="4" rx="2" fill="#1E293B"/>
          <rect x="126" y="122" width="52" height="4" rx="2" fill="#F2B749"/>
        </svg>`;
    case 'duck-flagship':
    default:
      return `
        <svg viewBox="0 0 320 200" width="100%" height="100%" aria-hidden="true">
          <defs>
            <radialGradient id="g-flag" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stop-color="#19332C"/>
              <stop offset="100%" stop-color="#06090F"/>
            </radialGradient>
          </defs>
          <rect width="320" height="200" fill="url(#g-flag)"/>
          <circle cx="70" cy="52" r="24" fill="#F2B749" opacity="0.16"/>
          <circle cx="264" cy="150" r="32" fill="#19A974" opacity="0.18"/>
          <!-- Back Watch (Mint) -->
          <g transform="translate(115, 100)">
            <circle r="54" fill="#18212E" stroke="#3B4758" stroke-width="3"/>
            <circle r="46" fill="#7BD7D6"/>
            <text x="16" y="-2" text-anchor="middle" fill="#1D6E3E" font-family="Inter, sans-serif" font-weight="800" font-size="20">10</text>
            <text x="16" y="18" text-anchor="middle" fill="#1D6E3E" font-family="Inter, sans-serif" font-weight="500" font-size="19">08</text>
          </g>
          <!-- Front Watch (Crisp White) -->
          <g transform="translate(190, 104)">
            <circle r="60" fill="#161D28" stroke="#F2B749" stroke-width="3"/>
            <circle r="52" fill="#F9FAFB"/>
            <g transform="translate(-40, -24) scale(2.6)" shape-rendering="crispEdges">
              <rect x="7" y="1" width="4" height="4" fill="#2A623D"/>
              <rect x="11" y="3" width="4" height="2" fill="#F2B749"/>
              <rect x="5" y="6" width="7" height="5" fill="#8D6E63"/>
              <rect x="3" y="8" width="4" height="2" fill="#D7CCC8"/>
              <rect x="6" y="11" width="1" height="2" fill="#E65100"/>
              <rect x="9" y="11" width="1" height="2" fill="#E65100"/>
            </g>
            <text x="20" y="-2" text-anchor="middle" fill="#6B5C2B" font-family="Inter, sans-serif" font-weight="800" font-size="22">02</text>
            <text x="20" y="19" text-anchor="middle" fill="#6B5C2B" font-family="Inter, sans-serif" font-weight="400" font-size="21">11</text>
            <text x="0" y="40" text-anchor="middle" fill="#374151" font-family="Inter, sans-serif" font-size="8" font-weight="600">Oct 28 Mon</text>
          </g>
        </svg>`;
  }
}

function buildMiniWatchSvg(bg, timeColor, hh, mm, subtext, mode) {
  const duckMarkup =
    mode === 'minimal'
      ? ''
      : mode === 'outline'
        ? `<g transform="translate(-42, -24) scale(2.7)" shape-rendering="crispEdges">
             <path fill="#FFFFFF" d="M6 1h5v1H6zm-1 1h1v3H5zm6 0h1v1h-1zm1 1h3v1h-3zm3 1h1v1h-1zm-4 1h4v1h-4zm-6 0h1v1H5zm-2 1h2v1H3zm9 0h1v4h-1zM2 7h1v3H2zm1 3h1v2H3zm8 0h1v2h-1zm-7 2h7v1H4z"/>
           </g>`
        : `<g transform="translate(-42, -24) scale(2.7)" shape-rendering="crispEdges">
             <rect x="6" y="1" width="5" height="4" fill="#2A623D"/>
             <rect x="11" y="3" width="4" height="2" fill="#F2B749"/>
             <rect x="6" y="5" width="5" height="1" fill="#FFFFFF"/>
             <rect x="4" y="6" width="8" height="5" fill="#8D6E63"/>
             <rect x="3" y="8" width="4" height="2" fill="#D7CCC8"/>
             <rect x="5" y="11" width="1" height="2" fill="#E65100"/>
             <rect x="9" y="11" width="1" height="2" fill="#E65100"/>
           </g>`;

  return `
    <svg viewBox="0 0 320 200" width="100%" height="100%" aria-hidden="true">
      <rect width="320" height="200" fill="#070B12"/>
      <g transform="translate(160, 100)">
        <circle r="72" fill="#18202C" stroke="#F2B749" stroke-opacity="0.55" stroke-width="3"/>
        <circle r="63" fill="${bg}"/>
        ${duckMarkup}
        <text x="24" y="-3" text-anchor="middle" fill="${timeColor}" font-family="Inter, sans-serif" font-weight="800" font-size="26">${hh}</text>
        <text x="24" y="22" text-anchor="middle" fill="${timeColor}" font-family="Inter, sans-serif" font-weight="400" font-size="25">${mm}</text>
        ${subtext ? `<text x="0" y="48" text-anchor="middle" fill="${timeColor}" font-family="Inter, sans-serif" font-size="9" font-weight="600">${subtext}</text>` : ''}
      </g>
    </svg>`;
}

/**
 * Renders an image into `container` with automatic, zero-broken-icon SVG fallback
 */
function renderMediaWithFallback(container, imgPath, fallbackKey, altText) {
  container.innerHTML = getFallbackSvgMarkup(fallbackKey);
  if (!imgPath) return;

  const img = new Image();
  img.alt = altText;
  img.onload = () => {
    container.innerHTML = '';
    container.appendChild(img);
  };
  img.src = imgPath;
}

/* ==========================================================================
   7. WATCH FACE CATALOG & FILTER TABS
   ========================================================================== */

let activeModalFace = null;

function initCatalog() {
  const grid = document.getElementById('catalog-grid');
  const filterBar = document.getElementById('catalog-filters');
  if (!grid || !Array.isArray(window.WATCH_FACES)) return;

  function renderCards(filterKey) {
    const items =
      filterKey === 'all'
        ? window.WATCH_FACES
        : window.WATCH_FACES.filter((wf) => wf.categories.includes(filterKey));

    grid.innerHTML = '';

    items.forEach((wf) => {
      const card = document.createElement('article');
      card.className = 'wf-card glass-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `View details for ${wf.name}`);

      const statusClass = wf.status === 'released' ? 'flagship' : 'upcoming';

      card.innerHTML = `
        <div class="wf-card-media">
          <div class="wf-card-badges">
            <span class="status-badge ${statusClass}">${wf.badge}</span>
            <span class="price-badge">${wf.price}</span>
          </div>
          <div class="wf-media-slot" style="width:100%;height:100%;"></div>
        </div>
        <div class="wf-card-body">
          <h3 class="wf-card-title">${wf.name}</h3>
          <p class="wf-card-tagline">${wf.tagline}</p>
          <div class="wf-card-tags">
            ${wf.tags.map((t) => `<span class="mini-tag">${t}</span>`).join('')}
          </div>
          <div class="wf-card-footer">
            <span class="wf-card-link">Inspect Features →</span>
            ${
              wf.status === 'released' && wf.playStoreUrl
                ? `<a href="${wf.playStoreUrl}" class="btn btn-gold btn-sm card-play-btn" target="_blank" rel="noopener noreferrer">Google Play</a>`
                : `<span class="mini-tag">Stay Tuned</span>`
            }
          </div>
        </div>
      `;

      const mediaSlot = card.querySelector('.wf-media-slot');
      renderMediaWithFallback(mediaSlot, wf.coverImage, wf.fallbackVisual, wf.name);

      // Prevent Play Store button click from also triggering modal
      const playBtn = card.querySelector('.card-play-btn');
      if (playBtn) {
        playBtn.addEventListener('click', (e) => e.stopPropagation());
      }

      card.addEventListener('click', () => openWatchFaceModal(wf));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openWatchFaceModal(wf);
        }
      });

      grid.appendChild(card);
    });
  }

  if (filterBar) {
    filterBar.querySelectorAll('.filter-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        filterBar.querySelectorAll('.filter-tab').forEach((t) => {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
        renderCards(tab.getAttribute('data-filter'));
      });
    });
  }

  renderCards('all');
}

/* ==========================================================================
   8. WATCH FACE DETAIL MODAL & GALLERY SWITCHER
   ========================================================================== */

function initModal() {
  const backdrop = document.getElementById('watchface-modal');
  const closeBtn = document.getElementById('modal-close');
  if (!backdrop) return;

  function closeModal() {
    backdrop.hidden = true;
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    activeModalFace = null;
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !backdrop.hidden) closeModal();
  });
}

function openWatchFaceModal(wf) {
  const backdrop = document.getElementById('watchface-modal');
  const stage = document.getElementById('modal-stage');
  const thumbs = document.getElementById('modal-thumbs');
  const badges = document.getElementById('modal-badges');
  const title = document.getElementById('modal-title');
  const tagline = document.getElementById('modal-tagline');
  const description = document.getElementById('modal-description');
  const features = document.getElementById('modal-features');
  const compat = document.getElementById('modal-compat');
  const ctaRow = document.getElementById('modal-cta-row');

  if (!backdrop || !stage) return;
  activeModalFace = wf;

  const statusClass = wf.status === 'released' ? 'flagship' : 'upcoming';
  badges.innerHTML = `
    <span class="status-badge ${statusClass}">${wf.badge}</span>
    <span class="price-badge">${wf.price}</span>
  `;

  title.textContent = wf.name;
  tagline.textContent = wf.tagline;
  description.textContent = wf.description;

  features.innerHTML = wf.features.map((f) => `<li>${f}</li>`).join('');
  compat.innerHTML = wf.compatibility.map((c) => `<span class="mini-tag">${c}</span>`).join('');

  if (wf.status === 'released' && wf.playStoreUrl) {
    ctaRow.innerHTML = `
      <a href="${wf.playStoreUrl}" class="btn btn-gold" target="_blank" rel="noopener noreferrer">
        Get on Google Play ↗
      </a>
      <a href="#install-guide" class="btn btn-glass modal-jump-link">Install Guide</a>
    `;
  } else {
    ctaRow.innerHTML = `
      <button type="button" class="btn btn-disabled" disabled>Coming Soon to Google Play</button>
      <a href="#support" class="btn btn-glass modal-jump-link">Request Early Access</a>
    `;
  }

  ctaRow.querySelectorAll('.modal-jump-link').forEach((link) => {
    link.addEventListener('click', () => {
      backdrop.hidden = true;
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    });
  });

  // Render Gallery & Thumbnails
  const gallery = wf.gallery && wf.gallery.length
    ? wf.gallery
    : [{ label: 'Preview', image: wf.coverImage, fallback: wf.fallbackVisual }];

  thumbs.innerHTML = '';
  gallery.forEach((item, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `thumb-btn${index === 0 ? ' is-active' : ''}`;
    btn.textContent = item.label;
    btn.addEventListener('click', () => {
      thumbs.querySelectorAll('.thumb-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderMediaWithFallback(stage, item.image, item.fallback, `${wf.name} — ${item.label}`);
    });
    thumbs.appendChild(btn);
  });

  renderMediaWithFallback(stage, gallery[0].image, gallery[0].fallback, `${wf.name} — ${gallery[0].label}`);

  backdrop.hidden = false;
  backdrop.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

/* ==========================================================================
   9. FAQ ACCORDION
   ========================================================================== */

function initFaqAccordion() {
  const accordion = document.getElementById('faq-accordion');
  if (!accordion) return;

  accordion.querySelectorAll('.faq-item').forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      accordion.querySelectorAll('.faq-item').forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.faq-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });

      if (willOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* ==========================================================================
   10. SMART SUPPORT REQUEST BUILDER (MAILTO + CLIPBOARD FALLBACK)
   ========================================================================== */

function initSupportBuilder() {
  const form = document.getElementById('support-builder-form');
  const faceSelect = document.getElementById('support-watchface');
  const deviceSelect = document.getElementById('support-device');
  const issueSelect = document.getElementById('support-issue');
  const msgInput = document.getElementById('support-message');
  const copyBtn = document.getElementById('copy-support-btn');
  const statusEl = document.getElementById('support-status');

  if (!form || !faceSelect) return;

  // Populate Watch Face dropdown from catalog
  const faces = Array.isArray(window.WATCH_FACES) ? window.WATCH_FACES : [];
  faces.forEach((wf) => {
    const opt = document.createElement('option');
    opt.value = wf.name;
    opt.textContent = wf.name;
    faceSelect.appendChild(opt);
  });
  const generalOpt = document.createElement('option');
  generalOpt.value = 'General Studio Inquiry';
  generalOpt.textContent = 'General Studio Inquiry';
  faceSelect.appendChild(generalOpt);

  function buildPayload() {
    const email = window.STUDIO_CONFIG?.supportEmail || 'support@artistrytimestudios.com';
    const watchFace = faceSelect.value;
    const device = deviceSelect.value;
    const issue = issueSelect.value;
    const message = msgInput.value.trim() || '(Please add any extra details or screenshots here)';

    const subject = `[Support] ${watchFace} — ${issue}`;
    const body = [
      'Hi Artistry Time Studios,',
      '',
      `Watch Face: ${watchFace}`,
      `Smartwatch Model: ${device}`,
      `Issue Type: ${issue}`,
      '',
      'Details:',
      message,
      '',
      '---',
      'Sent via artistrytimestudios.com'
    ].join('\n');

    return { email, subject, body };
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { email, subject, body } = buildPayload();
    const mailto = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    if (statusEl) {
      statusEl.textContent = `Opening email draft to ${email}… If nothing opens, click "Copy Support Details".`;
    }
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const { email, subject, body } = buildPayload();
      const fullText = `To: ${email}\nSubject: ${subject}\n\n${body}`;

      try {
        await navigator.clipboard.writeText(fullText);
        if (statusEl) {
          statusEl.textContent = `Copied formatted support report to clipboard (send to ${email}).`;
        }
      } catch {
        if (statusEl) {
          statusEl.textContent = `Could not access clipboard automatically — email us directly at ${email}.`;
        }
      }
    });
  }
}
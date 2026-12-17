import { store } from './store.js';

const DEFAULT_ROUTE = '/home';

const ROUTES = {
  '/home': {
    title: 'Home',
    heading: 'Home Dashboard',
    description: 'Your active streaks, daily check-in, and focus timer will appear here.',
    status: 'Placeholder · /home',
    icon: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5" />
      </svg>
    `,
  },
  '/stats': {
    title: 'Stats',
    heading: 'Progress & Analytics',
    description: 'Clean days, relapse patterns, and milestone timelines will appear here.',
    status: 'Placeholder · /stats',
    icon: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M18 20V10" />
        <path d="M12 20V4" />
        <path d="M6 20v-6" />
      </svg>
    `,
  },
  '/sos': {
    title: 'SOS',
    heading: 'Urge Rescue Mode',
    description: 'Breathing exercises, grounding prompts, and emergency tools will appear here.',
    status: 'Placeholder · /sos',
    variant: 'sos',
    icon: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M12 8v4" />
        <path d="M12 16h.01" />
      </svg>
    `,
  },
  '/journal': {
    title: 'Journal',
    heading: 'Reflections & Triggers',
    description: 'Daily notes, trigger logs, and mindset check-ins will appear here.',
    status: 'Placeholder · /journal',
    icon: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    `,
  },
  '/settings': {
    title: 'Settings',
    heading: 'App Preferences',
    description: 'Habit configuration, reminders, backup/export, and privacy controls will appear here.',
    status: 'Placeholder · /settings',
    icon: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    `,
  },
};

const els = {
  main: document.getElementById('app-main'),
  title: document.getElementById('page-title'),
  meta: document.getElementById('header-meta'),
  navItems: Array.from(document.querySelectorAll('.nav-item')),
};

function parseRoute() {
  const raw = window.location.hash.replace(/^#/, '');
  const normalized = raw.startsWith('/') ? raw : `/${raw}`;
  return ROUTES[normalized] ? normalized : DEFAULT_ROUTE;
}

function renderPlaceholderScreen(routeConfig) {
  const iconClass =
    routeConfig.variant === 'sos'
      ? 'empty-state__icon empty-state__icon--sos'
      : 'empty-state__icon';

  return `
    <section class="screen">
      <div class="empty-state">
        <div class="${iconClass}">${routeConfig.icon}</div>
        <h2 class="empty-state__title">${routeConfig.heading}</h2>
        <p class="empty-state__desc">${routeConfig.description}</p>
        <span class="empty-state__pill">${routeConfig.status}</span>
      </div>
    </section>
  `;
}

function updateActiveNav(currentRoute) {
  for (const item of els.navItems) {
    const isActive = item.dataset.route === currentRoute;
    item.classList.toggle('active', isActive);
    if (isActive) {
      item.setAttribute('aria-current', 'page');
    } else {
      item.removeAttribute('aria-current');
    }
  }
}

function renderRoute() {
  const route = parseRoute();
  const config = ROUTES[route];

  if (window.location.hash !== `#${route}`) {
    window.history.replaceState(null, '', `#${route}`);
  }

  document.title = `${config.title} · WINNR`;
  els.title.textContent = config.title;
  els.main.innerHTML = renderPlaceholderScreen(config);
  updateActiveNav(route);

  if (store.get('meta.lastRoute') !== route) {
    store.set('meta.lastRoute', route);
  }
}

function updateHeaderMeta(state) {
  const habitCount = Array.isArray(state.habits) ? state.habits.length : 0;
  els.meta.textContent = `${habitCount} ${habitCount === 1 ? 'habit' : 'habits'}`;
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('[sw] Registration failed:', err);
      });
    });
  }
}

function init() {
  // Restore last route if no hash is present in the URL
  if (!window.location.hash) {
    const savedRoute = store.get('meta.lastRoute');
    const initialRoute = ROUTES[savedRoute] ? savedRoute : DEFAULT_ROUTE;
    window.history.replaceState(null, '', `#${initialRoute}`);
  }

  // Subscribe UI to store updates
  updateHeaderMeta(store.get());
  store.subscribe((nextState) => {
    updateHeaderMeta(nextState);
  });

  // Wire up hash router
  window.addEventListener('hashchange', renderRoute);
  renderRoute();

  // Register PWA service worker
  registerServiceWorker();
}

init();

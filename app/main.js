// DompetKeluarga — entry point: owns the state, the hash router and the
// render loop. Pages themselves live in views.js; charts in charts.js;
// the seed data in data.js. Everything the family changes is kept in
// localStorage under one key, so a reload never loses an edit.

import { buildSeedState } from './data.js';
import {
  renderBudget,
  renderDashboard,
  renderPlans,
  renderReports,
  renderTransactions,
  wireBudget,
  wirePlans,
  wireTransactions,
} from './views.js';

const STORAGE_KEY = 'dompetkeluarga-v1';

const ROUTES = ['dashboard', 'transactions', 'budget', 'reports', 'plans'];

const RENDERERS = {
  dashboard: renderDashboard,
  transactions: renderTransactions,
  budget: renderBudget,
  reports: renderReports,
  plans: renderPlans,
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildSeedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets) {
      return buildSeedState();
    }
    return parsed;
  } catch {
    return buildSeedState();
  }
}

const store = {
  state: loadState(),
  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Private mode or a full store: the site still works for the session.
    }
  },
  reset() {
    this.state = buildSeedState();
    this.save();
  },
  renderAll() {
    for (const route of ROUTES) RENDERERS[route](this.state);
  },
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (ROUTES.includes(hash)) return hash;
  // Coming back without a hash? Reopen the page the family was last on.
  try {
    const last = sessionStorage.getItem('dompetkeluarga-route');
    if (last && ROUTES.includes(last)) return last;
  } catch {
    // Storage unavailable: fall through to the dashboard.
  }
  return 'dashboard';
}

function showRoute() {
  const route = currentRoute();
  try {
    sessionStorage.setItem('dompetkeluarga-route', route);
  } catch {
    // Storage unavailable: the page still shows, just not remembered.
  }
  for (const name of ROUTES) {
    document.getElementById(`page-${name}`).hidden = name !== route;
  }
  document.querySelectorAll('.main-nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
    if (a.dataset.route === route) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  RENDERERS[route](store.state);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', showRoute);

wireTransactions(store);
wireBudget(store);
wirePlans(store);
store.renderAll();
showRoute();

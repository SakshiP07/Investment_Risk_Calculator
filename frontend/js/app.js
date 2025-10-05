window.App = (function () {
  const API_BASE = localStorage.getItem('API_BASE') || 'http://localhost:4000/api';

  function getToken() { return localStorage.getItem('token'); }
  function setAuth(token, user) {
    if (token) localStorage.setItem('token', token);
    if (user) localStorage.setItem('user', JSON.stringify(user));
  }
  function clearAuth() { localStorage.removeItem('token'); localStorage.removeItem('user'); }
  function getUser() { try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; } }

  async function request(path, { method = 'GET', body, headers = {} } = {}) {
    const url = API_BASE + path;
    const token = getToken();
    const opts = { method, headers: { ...headers } };
    if (body !== undefined) {
      opts.body = JSON.stringify(body);
      opts.headers['Content-Type'] = 'application/json';
    }
    if (token) opts.headers['Authorization'] = `Bearer ${token}`;

    try {
      const res = await fetch(url, opts);
      let data; try { data = await res.json(); } catch { data = null; }
      if (!res.ok) {
        // Do NOT mock auth endpoints
        if (!/^\/auth\//.test(path)) {
          const fb = devMock(path, method, body);
          if (fb) return fb;
        }
        const message = data && data.message ? data.message : `Request failed (${res.status})`;
        const err = new Error(message);
        err.status = res.status; err.body = data; throw err;
      }
      return data;
    } catch (networkErr) {
      // Do NOT mock auth endpoints
      if (!/^\/auth\//.test(path)) {
        const fb = devMock(path, method, body);
        if (fb) return fb;
      }
      throw networkErr;
    }
  }

  // Development fallback responses when API is unavailable
  function devMock(path, method, body = {}) {
    try {
      // Intentionally do not mock /auth endpoints (must hit real API)
      if (/^\/risk\/calculate$/.test(path) && method === 'POST') {
        const amt = Number(body.investmentAmount || 0);
        const tol = Number(body.riskTolerance || 50);
        const vol = Number(body.volatility || 20);
        const horizon = Number(body.timeHorizonYears || 5);
        // Simple pseudo calculation
        const riskScore = Math.max(1, Math.min(100, Math.round(tol * 0.6 + vol * 1.2 + horizon * -1 + (amt > 0 ? 5 : 0))));
        const category = riskScore < 35 ? 'Conservative' : riskScore < 70 ? 'Balanced' : 'Aggressive';
        const stocks = category === 'Aggressive' ? 70 : category === 'Balanced' ? 50 : 30;
        const bonds = category === 'Aggressive' ? 20 : category === 'Balanced' ? 35 : 50;
        const cash = 100 - stocks - bonds;
        return { riskScore, category, recommendedAllocation: { stocks, bonds, cash } };
      }
    } catch { /* ignore */ }
    return null;
  }

  function toast(message, type = 'info') {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.style.display = 'block';
    setTimeout(() => { el.style.display = 'none'; }, 2500);
  }

  function guardLoginRedirect(pathIfMissing = './login.html') {
    // Disable login guard for demo - allow access to all pages
    return true;
  }

  function renderAuthNav() {
    try {
      const navAuth = document.querySelector('.nav-auth');
      if (!navAuth) return;
      const user = getUser();
      const inPages = /\/pages\//.test(location.pathname);
      if (user && localStorage.getItem('token')) {
        // Replace with a circular account icon (well-structured)
        const wrapper = document.createElement('a');
        wrapper.href = '#';
        wrapper.style.textDecoration = 'none';
        const icon = document.createElement('span');
        icon.className = 'material-symbols-outlined account-icon';
        icon.textContent = 'account_circle';
        icon.title = (user.name || user.email || 'Account');
        wrapper.appendChild(icon);
        wrapper.addEventListener('click', (e) => {
          e.preventDefault();
          const target = inPages ? './account.html' : './pages/account.html';
          location.href = target;
        });
        navAuth.replaceChildren(wrapper);
      } else {
        // Not authed: show Login/Sign Up buttons again
        const loginHref = inPages ? './login.html?mode=login' : './pages/login.html?mode=login';
        const signupHref = inPages ? './login.html?mode=signup' : './pages/login.html?mode=signup';
        navAuth.innerHTML = `
          <a href="${loginHref}" class="login-link">Login</a>
          <a href="${signupHref}" class="signup-link">Sign Up</a>
        `;
      }
    } catch (e) {
      // ignore
    }

  }

  // Lightweight background only (no page fade to avoid blink)
  function initPageTransitions() {
    const path = location.pathname;
    const isAuthPage = /(\/|)(login|account)\.html$/.test(path);
    const prefersReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduce) return;
    if (!isAuthPage) {
      // Ensure no fade classes remain and just enable subtle background
      document.body.classList.remove('transition-enabled', 'is-exiting');
      document.body.classList.add('bg-invest');
    }
  }

  // Render on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { renderAuthNav(); initPageTransitions(); });
  } else {
    renderAuthNav();
    initPageTransitions();
  }

  return { API: { request }, Auth: { getUser, setAuth, clearAuth }, UI: { toast }, Guard: { login: guardLoginRedirect }, UIExtras: { renderAuthNav } };
})();

# InvestIQ — Smart Investment Risk Calculator

A full-stack app to assess portfolio risk and suggest allocations. The frontend is a modern, static site and the backend exposes REST APIs. The risk engine uses a binary-search-based allocator informed by inputs like volatility, horizon, and risk tolerance.

## Tech
- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT auth
- **Frontend**: Vanilla HTML/CSS/JS with Inter font + Material Symbols; animated UI and auth-aware navbar
- **Client API**: Fetch API via `window.App.API.request()` with `localStorage.API_BASE` (default `http://localhost:4000/api`)
- **Auth storage**: `localStorage` for `token` and `user` via `window.App.Auth`

## Setup
1. Install MongoDB locally and ensure it is running.
2. Backend install:
    ```bash
    cd backend
    npm install
    cp .env.example .env
    # edit .env if needed (MONGO_URI, JWT_SECRET, PORT)
    npm run dev
    ```
    Server: `http://localhost:4000` (API base: `http://localhost:4000/api`).
 
3. Frontend: Open `frontend/index.html` via Live Server or any static server.
    - Optional: set custom API base in browser console:
      ```js
      localStorage.setItem('API_BASE', 'http://localhost:4000/api')
      ```
    - Auth state is stored in the browser; to reset, clear `localStorage` keys `token` and `user`.

## API
- POST `/api/auth/register` { name, email, password }
- POST `/api/auth/login` { email, password }
- POST `/api/risk/calculate` { investmentAmount, riskTolerance, volatility, timeHorizonYears, userId? }
- GET `/api/risk/history/:userId`

Notes:
- Auth routes are never mocked. They must reach the backend.
- In development, if the backend is unavailable, the frontend will return a fallback result for `POST /api/risk/calculate` (see `frontend/js/app.js` `devMock()`), so the UI remains testable.

## Algorithm
Binary search for stock allocation that matches target risk tolerance; computes score using volatility, amount magnitude, and time horizon dampening.

## Notes
- History persists per user; login/register to save calculations.
- Dashboard shows latest result plus recent history.

## Features (Frontend)
- **Landing page** with hero, feature highlights, pricing, and FAQs (`frontend/index.html`).
- **Auth pages** for login and signup with validation (`frontend/pages/login.html`).
- **Account page** with profile display, inline name edit, quick stats, and logout (`frontend/pages/account.html`).
- **Auth-aware navbar** that switches Login/Sign Up to an account icon when signed in.
- **Toasts** for feedback and subtle background animations.

## Workflow / Integration
- The frontend includes `frontend/js/app.js` on all pages, providing `window.App` for API, auth, and nav rendering.
- `App.API.request()` prepends `API_BASE` and attaches the `Authorization: Bearer <token>` header when present.
- On successful login/register, `App.Auth.setAuth(token, user)` stores auth in `localStorage`, and the navbar updates via `renderAuthNav()`.
- The calculator (linked as `pages/calculator.html`) calls `POST /risk/calculate`; if the backend is down, `devMock()` in `app.js` supplies a deterministic mock response for demo/testing.

# PropVerse AI

PropVerse AI is a commercial real-estate discovery and analysis web app. Browse commercial listings, compare property information, view PropWire and PropGenius analysis, and save properties to an account wishlist.

## Features

- Browse commercial properties and filter by location, property type, sale or rent, price, area, and amenities.
- Open property details, image galleries, location maps, and property analysis.
- Create an account as a buyer/renter or property owner, sign in, and sign out.
- Save and remove properties with the heart button. Signed-in users can find their saved listings on their profile.
- Access the owner dashboard to view and manage sample listings.

Authentication, sessions, and wishlists are backed by SQLite. Property listings and the PropWire/PropGenius analyses currently use mock data in the frontend; owner listing changes are session-only and are not saved to SQLite.

## Requirements

- Node.js 22.13 or newer (the backend uses Node's built-in `node:sqlite` module).
- npm.

Check your versions:

```sh
node --version
npm --version
```

## Getting started

From the repository root, install the frontend and backend dependencies:

```sh
npm install
npm --prefix backend install
```

Start the application:

```sh
npm run dev
```

This command starts both the Vite frontend and the API. Open the frontend URL printed by Vite (by default, `http://localhost:5173`). Keep the terminal open while using the app; press Ctrl+C to stop both servers.

The backend creates its SQLite database automatically at `backend/data/auth.sqlite` the first time it starts. This database is ignored by Git.

### Windows PowerShell

Run the commands from the repository root:

```powershell
npm install
npm --prefix backend install
npm run dev
```

If your terminal is already in the `backend` directory, use `npm run dev` there to start only the API. Do not run `npm --prefix backend ...` from inside `backend`, because that would look for a nested `backend\backend` directory.

## Scripts

### Repository root

| Command | Description |
| --- | --- |
| `npm run dev` | Start the frontend and backend together. |
| `npm run dev:web` | Start only the Vite frontend. The backend must be started separately for authentication and wishlist requests. |
| `npm run build` | Create the production client and server build in `dist/`. |
| `npm run build:dev` | Create a development-mode build. |
| `npm run preview` | Preview a production build. |
| `npm run lint` | Run ESLint for the repository. |
| `npm run format` | Format repository files with Prettier. |
| `npx tsc --noEmit` | Type-check the TypeScript application. |

### Backend

Run these from the repository root with `--prefix backend`, or change into `backend` and omit the prefix.

| Command | Description |
| --- | --- |
| `npm --prefix backend run dev` | Start the API with Node watch mode. |
| `npm --prefix backend start` | Start the API without watch mode. |
| `npm --prefix backend test` | Run the backend API tests. |

The API listens on port `5000` by default.

## Configuration

The API reads optional settings from `backend/.env` (or its process environment):

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5000` | Port used by the Express API. |
| `AUTH_DB_PATH` | `backend/data/auth.sqlite` | SQLite database file path. Set to `:memory:` for a temporary in-memory database, mainly useful for tests. |
| `APP_ORIGIN` | `http://localhost:5173` | Allowed frontend origin for credentialed CORS requests. |
| `NODE_ENV` | — | When set to `production`, the session cookie is marked `Secure`; serve the app over HTTPS. |

For local development, Vite proxies `/api` requests to `http://localhost:5000`. To call a separately hosted API directly, set `VITE_API_BASE_URL` in the frontend environment to its base URL and configure the backend's `APP_ORIGIN` to the exact frontend origin. The browser must be able to reach both origins, and credentialed CORS must be enabled.

Do not commit `.env` files, production credentials, or the SQLite database.

## Authentication and wishlist API

All API routes use the `/api` prefix. Successful authentication sets an HTTP-only `pv_session` cookie that expires after seven days. The browser sends the cookie with credentialed requests.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check that the API is responding. |
| `POST` | `/api/auth/register` | Create an account and sign in. Accepts `name`, `email`, `password`, and `role` (`buyer` or `owner`). |
| `POST` | `/api/auth/login` | Sign in with `email` and `password`. |
| `GET` | `/api/auth/me` | Return the current session's user. |
| `POST` | `/api/auth/logout` | Revoke the current session and clear its cookie. |
| `GET` | `/api/wishlist` | Get saved property IDs for the current user. |
| `POST` | `/api/wishlist/:propertyId` | Save a property for the current user. |
| `DELETE` | `/api/wishlist/:propertyId` | Remove a property from the current user's wishlist. |

Passwords are hashed with Node.js `scrypt`; session tokens are random and only their hashes are stored in SQLite. Wishlist records are associated with the account and remain in the database across sessions.

## Application structure

```text
src/
  components/       Shared UI components and forms
  data/             Mock property and analysis data
  routes/           TanStack file-based application routes
  services/api.ts   Frontend data and API service layer
  styles.css        Global styles and design tokens
backend/
  server.js         Express API, SQLite setup, auth, sessions, wishlist
  test/             Backend API tests
scripts/
  dev.mjs           Starts the frontend and backend together
```

The frontend routes include `/`, `/properties`, `/property/:id`, `/propgenius`, `/propgenius/:propertyId`, `/propwire`, `/propwire/:propertyId`, `/dashboard`, `/profile`, `/login`, and `/register`.

Keep UI data access in `src/services/api.ts`; it is the intended boundary for backend integration.

## Development and testing

Run the backend tests:

```sh
npm --prefix backend test
```

Run the frontend type-check and production build:

```sh
npx tsc --noEmit
npm run build
```

Run the linter:

```sh
npm run lint
```

## Troubleshooting

- **Authentication service unavailable / proxy error:** Start the backend with `npm run dev` from the repository root. If you started only the frontend with `npm run dev:web`, start the API separately with `npm --prefix backend run dev`.
- **`ENOENT` for `backend\backend\package.json`:** You are already inside the `backend` directory. Run `npm run dev` there, or return to the repository root before using `npm --prefix backend run dev`.
- **Port 5000 is already in use:** Stop the other process using that port or set `PORT` to a free port in `backend/.env`. If changing the API port, update the `/api` proxy target in `vite.config.ts` to match.
- **Changes do not appear in the browser:** Confirm the dev command is still running, then refresh the page. Restart the dev server after changing environment variables.
- **SQLite module errors:** Confirm Node.js is version 22.13 or newer.
- **Saved properties are missing:** Wishlists are stored per account. Sign in with the same account used to save the properties, and ensure the backend is connected to the same SQLite database.

## Production notes

The combined `npm run dev` command is for local development. A production deployment must build and serve the frontend and run the backend as separate deployment processes (or configure an equivalent application host). Use persistent storage for the SQLite database, HTTPS, a correct `APP_ORIGIN`, and a secure deployment configuration. The Vite development proxy is not a production API proxy.

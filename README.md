# PropVerse AI

Commercial real estate intelligence for discovering properties and making smarter investment decisions.

## Development

You need Node.js 22.13+ and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm --prefix backend i
npm run dev
```

The development command starts both the frontend and API. Press Ctrl+C to stop them.

Signup and login use the SQLite database at `backend/data/auth.sqlite`. The database is created automatically and excluded from Git. Set `AUTH_DB_PATH` to use a different database file. For deployment, configure `APP_ORIGIN` to the frontend origin and serve the frontend and API on the same site so the secure session cookie is sent correctly.

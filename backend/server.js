const express = require("express");
const cors = require("cors");
const { scrypt, randomBytes, createHash, timingSafeEqual } = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");
const { mkdirSync } = require("node:fs");
const path = require("node:path");
require("dotenv").config();

const app = express();
const sessionDurationMs = 7 * 24 * 60 * 60 * 1000;
const databasePath = process.env.AUTH_DB_PATH || path.join(__dirname, "data", "auth.sqlite");

if (databasePath !== ":memory:") {
  mkdirSync(path.dirname(path.resolve(databasePath)), { recursive: true });
}

const db = new DatabaseSync(databasePath);
db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL COLLATE NOCASE UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('buyer', 'owner')),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS wishlists (
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        property_id TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, property_id)
    );
`);

app.use(
  cors({
    origin: process.env.APP_ORIGIN || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json({ limit: "10kb" }));

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function derivePassword(password, salt) {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = await derivePassword(password, salt);
  return `${salt}:${key.toString("hex")}`;
}

async function verifyPassword(password, storedHash) {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex || !/^[a-f0-9]{128}$/i.test(keyHex)) return false;
  const expected = Buffer.from(keyHex, "hex");
  const actual = await derivePassword(password, salt);
  return timingSafeEqual(actual, expected);
}

function setSessionCookie(res, token) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `pv_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${sessionDurationMs / 1000}${secure}`,
  );
}

function createSession(userId, res) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = Date.now() + sessionDurationMs;
  db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
  db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(
    hashToken(token),
    userId,
    expiresAt,
  );
  setSessionCookie(res, token);
}

function getSessionToken(req) {
  const cookie = (req.headers.cookie || "")
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("pv_session="));
  if (!cookie) return null;

  const token = cookie.slice("pv_session=".length);
  return /^[a-f0-9]{64}$/i.test(token) ? token : null;
}

function getUserFromRequest(req) {
  const token = getSessionToken(req);
  if (!token) return null;
  return (
    db
      .prepare(
        `
        SELECT users.id, users.name, users.email, users.role
        FROM sessions
        JOIN users ON users.id = sessions.user_id
        WHERE sessions.token_hash = ? AND sessions.expires_at > ?
    `,
      )
      .get(hashToken(token), Date.now()) || null
  );
}

function validRole(role) {
  return role === "buyer" || role === "owner";
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getWishlistIds(userId) {
  return db
    .prepare(
      "SELECT property_id FROM wishlists WHERE user_id = ? ORDER BY created_at DESC, rowid DESC",
    )
    .all(userId)
    .map((row) => row.property_id);
}

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PropVerse AI backend is healthy",
  });
});

app.get("/api/auth/me", (req, res) => {
  const user = getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "You are not signed in." });
  return res.status(200).json({ user });
});

app.post("/api/auth/logout", (req, res) => {
  const token = getSessionToken(req);
  if (token) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
  }
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", `pv_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`);
  return res.status(200).json({ success: true });
});

app.get("/api/wishlist", (req, res) => {
  const user = getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "You are not signed in." });

  return res.status(200).json({ propertyIds: getWishlistIds(user.id) });
});

app.post("/api/wishlist/:propertyId", (req, res) => {
  const user = getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "You are not signed in." });
  if (!/^[\w-]{1,100}$/.test(req.params.propertyId)) {
    return res.status(400).json({ error: "Invalid property ID." });
  }

  db.prepare(
    "INSERT INTO wishlists (user_id, property_id) VALUES (?, ?) ON CONFLICT DO NOTHING",
  ).run(user.id, req.params.propertyId);
  return res.status(200).json({ propertyIds: getWishlistIds(user.id) });
});

app.delete("/api/wishlist/:propertyId", (req, res) => {
  const user = getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "You are not signed in." });
  if (!/^[\w-]{1,100}$/.test(req.params.propertyId)) {
    return res.status(400).json({ error: "Invalid property ID." });
  }

  db.prepare("DELETE FROM wishlists WHERE user_id = ? AND property_id = ?").run(
    user.id,
    req.params.propertyId,
  );
  return res.status(200).json({ propertyIds: getWishlistIds(user.id) });
});

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password, role } = req.body || {};
  const normalizedName = typeof name === "string" ? name.trim() : "";
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (
    !normalizedName ||
    normalizedName.length > 120 ||
    !validEmail(normalizedEmail) ||
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 128 ||
    !validRole(role)
  ) {
    return res.status(400).json({ error: "Enter a valid name, email, password and account type." });
  }

  const passwordHash = await hashPassword(password);
  const result = db
    .prepare(
      `
        INSERT INTO users (name, email, password_hash, role)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(email) DO NOTHING
    `,
    )
    .run(normalizedName, normalizedEmail, passwordHash, role);

  if (result.changes === 0) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  const user = db
    .prepare("SELECT id, name, email, role FROM users WHERE email = ?")
    .get(normalizedEmail);
  createSession(user.id, res);
  return res.status(201).json({ user });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!validEmail(normalizedEmail) || typeof password !== "string" || !password) {
    return res.status(400).json({ error: "Enter a valid email and password." });
  }

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(normalizedEmail);
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return res.status(401).json({ error: "Email or password is incorrect." });
  }

  createSession(user.id, res);
  return res.status(200).json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`PropVerse AI backend running on port ${PORT}`);
  });
}

module.exports = { app, db };

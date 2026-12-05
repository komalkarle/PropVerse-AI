const assert = require("node:assert/strict");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const path = require("node:path");
const { after, before, test } = require("node:test");
const { once } = require("node:events");

const dataDirectory = mkdtempSync(path.join(tmpdir(), "propverse-auth-"));
process.env.AUTH_DB_PATH = path.join(dataDirectory, "auth.sqlite");
const { app, db } = require("../server");

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.close();
  await once(server, "close");
  db.close();
  rmSync(dataDirectory, { recursive: true, force: true });
  delete process.env.AUTH_DB_PATH;
});

test("registration creates a persistent user and an http-only session", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Owner",
      email: "OWNER@example.com",
      password: "a-secure-test-password",
      role: "owner",
    }),
  });
  const body = await response.json();

  assert.equal(response.status, 201);
  assert.deepEqual(body.user, {
    id: 1,
    name: "Test Owner",
    email: "owner@example.com",
    role: "owner",
  });
  assert.match(response.headers.get("set-cookie"), /HttpOnly/);
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM users").get().count, 1);
  assert.equal(
    db
      .prepare("SELECT password_hash FROM users WHERE id = 1")
      .get()
      .password_hash.includes("a-secure-test-password"),
    false,
  );

  const cookie = response.headers.get("set-cookie").split(";")[0];
  const sessionResponse = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: cookie },
  });
  assert.equal((await sessionResponse.json()).user.email, "owner@example.com");
});

test("wishlist requires a session and persists add/remove actions", async () => {
  const anonymousResponse = await fetch(`${baseUrl}/api/wishlist`);
  assert.equal(anonymousResponse.status, 401);

  const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "owner@example.com", password: "a-secure-test-password" }),
  });
  const cookie = loginResponse.headers.get("set-cookie").split(";")[0];

  const addResponse = await fetch(`${baseUrl}/api/wishlist/pv-101`, {
    method: "POST",
    headers: { Cookie: cookie },
  });
  assert.deepEqual((await addResponse.json()).propertyIds, ["pv-101"]);

  const listResponse = await fetch(`${baseUrl}/api/wishlist`, {
    headers: { Cookie: cookie },
  });
  assert.deepEqual((await listResponse.json()).propertyIds, ["pv-101"]);

  const removeResponse = await fetch(`${baseUrl}/api/wishlist/pv-101`, {
    method: "DELETE",
    headers: { Cookie: cookie },
  });
  assert.deepEqual((await removeResponse.json()).propertyIds, []);
});

test("registration rejects duplicate email addresses regardless of case", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Another Owner",
      email: "Owner@Example.com",
      password: "a-secure-test-password",
      role: "buyer",
    }),
  });

  assert.equal(response.status, 409);
  assert.equal((await response.json()).error, "An account with this email already exists.");
});

test("login verifies the password and issues a session", async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "owner@example.com", password: "a-secure-test-password" }),
  });

  assert.equal(response.status, 200);
  assert.equal((await response.json()).user.role, "owner");
  assert.match(response.headers.get("set-cookie"), /HttpOnly/);

  const cookie = response.headers.get("set-cookie").split(";")[0];
  const logoutResponse = await fetch(`${baseUrl}/api/auth/logout`, {
    method: "POST",
    headers: { Cookie: cookie },
  });
  assert.equal(logoutResponse.status, 200);
  const signedOutResponse = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: cookie },
  });
  assert.equal(signedOutResponse.status, 401);

  const invalidResponse = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "owner@example.com", password: "wrong-password" }),
  });
  assert.equal(invalidResponse.status, 401);
});

test("registration rejects invalid account data", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "No role", email: "not-an-email", password: "short" }),
  });
  assert.equal(response.status, 400);
});

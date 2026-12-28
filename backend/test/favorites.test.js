import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { createApp } from "../src/app.js";

let server, url;

before(async () => {
  const db = drizzle(new PGlite());
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  // Stand-in for Clerk: only these two tokens are real
  const users = { "asha-token": "asha", "ravi-token": "ravi" };
  const getUserId = async (token) => {
    if (!users[token]) throw new Error("bad token");
    return users[token];
  };
  server = createApp({ db, getUserId }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  url = `http://localhost:${server.address().port}/api/favorites`;
});
after(() => server.close());

const call = async (token, method = "GET", path = "", body) => {
  const response = await fetch(url + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: response.status, data: await response.json() };
};
const soup = { recipeId: 7, title: "Soup", image: "soup.jpg" };

test("no token or a wrong token is refused", async () => {
  assert.equal((await call()).status, 401);
  assert.equal((await call("made-up")).status, 401);
});

test("people see and delete only their own favorites", async () => {
  await call("asha-token", "POST", "", { ...soup, userId: "ravi" }); // the body cannot choose the user
  assert.deepEqual((await call("ravi-token")).data, []);
  await call("ravi-token", "DELETE", "/7");
  assert.equal((await call("asha-token")).data.length, 1);
  await call("asha-token", "DELETE", "/7");
  assert.deepEqual((await call("asha-token")).data, []);
});

test("saving twice keeps one copy", async () => {
  await call("ravi-token", "POST", "", soup);
  await call("ravi-token", "POST", "", soup);
  assert.equal((await call("ravi-token")).data.length, 1);
});

test("bad input gets a 400, not a crash", async () => {
  assert.equal((await call("ravi-token", "POST", "", { recipeId: "abc", title: "x" })).status, 400);
  assert.equal((await call("ravi-token", "DELETE", "/abc")).status, 400);
});

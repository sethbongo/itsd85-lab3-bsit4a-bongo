import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { app, add } from "../src/app.js";

let server;
let baseUrl;

before(async () => {
  server = app.listen(0); // 0 = any free port
  await once(server, "listening");
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test("add() sums two numbers", () => {
  assert.equal(add(2, 3), 5);
});

test("GET /health returns ok", async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, "ok");
});

test("GET /api/add rejects non-numbers", async () => {
  const res = await fetch(`${baseUrl}/api/add?a=x&b=2`);
  assert.equal(res.status, 400);
});

test("GET /api/add returns the sum", async () => {
  const res = await fetch(`${baseUrl}/api/add?a=2&b=3`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.result, 5);
});

test("GET /health reports the running version", async () => {
  const res = await fetch(`${baseUrl}/health`);
  const body = await res.json();
  assert.equal(typeof body.version, "string");
  assert.ok(body.version.length > 0);
});

test("GET / shows the deployed version", async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Deployed version:/);
});

test("unknown routes return 404", async () => {
  const res = await fetch(`${baseUrl}/does-not-exist`);
  assert.equal(res.status, 404);
});

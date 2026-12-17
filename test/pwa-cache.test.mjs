import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("../src/sw.js", import.meta.url), "utf8")
  .replace("__LIST__", JSON.stringify(["/", "/img/hero.webp", "/client.js"]))
  .replace("__VERSION__", "test");
const root = "https://local.test";
const offline = async () => { throw new Error("offline"); };
const live = { ok: true, type: "basic", clone: () => ({ copy: true }), text: () => "live" };
const stale = { text: () => "stale" };

function worker({ open, fetch = async () => live }) {
  const handlers = {};
  runInNewContext(source, {
    URL, Response, fetch, caches: { open },
    self: { location: { origin: root }, addEventListener: (name, fn) => { handlers[name] = fn; } },
  });
  const dispatch = (path = "/", method = "GET", referrer = "") => {
    let response;
    const tasks = [];
    handlers.fetch({
      request: { url: root + path, method, referrer },
      respondWith: value => { response = value; },
      waitUntil: value => { tasks.push(value); },
    });
    return { response, tasks };
  };
  return dispatch;
}

test("PWA: unavailable cache storage cannot block a valid live request", async () => {
  const dispatch = worker({ open: async () => { throw new Error("storage blocked"); } });
  assert.equal(await dispatch().response, live);
});

test("PWA: write failures never substitute stale data for a successful response", async () => {
  const dispatch = worker({ open: async () => ({
    match: async () => stale,
    put: async () => { throw new Error("quota exceeded"); },
  }) });
  const result = dispatch();
  assert.equal(await result.response, live);
  await Promise.all(result.tasks);
});

test("PWA: network response is available before background cache write completes", async () => {
  let finish;
  const pending = new Promise(resolve => { finish = resolve; });
  const dispatch = worker({ open: async () => ({ match: async () => undefined, put: () => pending }) });
  const result = dispatch();
  const response = await Promise.race([result.response, new Promise(resolve => setTimeout(() => resolve(null), 100))]);
  finish();
  assert.equal(response, live);
  await Promise.all(result.tasks);
});

test("PWA: offline fallback and cached image still work; failed cache reads fall back to network", async () => {
  const cache = { match: async () => stale, put: async () => {} };
  assert.equal(await worker({ open: async () => cache, fetch: offline })().response, stale);
  assert.equal(await worker({ open: async () => cache, fetch: offline })("/img/hero.webp").response, stale);
  const dispatch = worker({ open: async () => ({ match: async () => { throw new Error("cache read"); }, put: async () => {} }) });
  assert.equal(await dispatch("/img/hero.webp").response, live);
});

test("PWA: booking POST, API and admin navigation bypass the public cache", () => {
  const dispatch = worker({ open: async () => { throw new Error("must not open"); } });
  assert.equal(dispatch("/","POST").response, undefined);
  assert.equal(dispatch("/api/book","POST").response, undefined);
  assert.equal(dispatch("/quan-tri").response, undefined);
  assert.equal(dispatch("/client.js","GET",root + "/quan-tri").response, undefined);
});

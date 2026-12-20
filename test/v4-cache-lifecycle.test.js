import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const worker = await readFile(new URL("../sw.js", import.meta.url), "utf8");

function harness({failRequired = false, failOptional = false} = {}) {
  const handlers = new Map(), deleted = [], required = [], optional = [];
  let claimed = false, activeCache;
  const self = {
    location: {href: "https://example.test/Trophy-Collector/sw.js"},
    addEventListener(name, handler) { handlers.set(name, handler); },
    clients: {async claim() { claimed = true; }}
  };
  const caches = {
    async open(name) {
      activeCache = name;
      return {
        async addAll(requests) {
          required.push(...requests);
          if (failRequired) throw new Error("required asset unavailable");
        },
        async add(request) {
          optional.push(request);
          if (failOptional) throw new Error("optional asset unavailable");
        }
      };
    },
    async keys() { return [activeCache, "trophy-old-test", "unrelated-cache"]; },
    async delete(name) { deleted.push(name); return true; }
  };
  class Request {
    constructor(url, options) { this.url = url; this.cache = options.cache; }
  }
  vm.runInNewContext(worker, {self, caches, Request, URL});
  async function event(name) {
    let completion;
    handlers.get(name)({waitUntil(promise) { completion = promise; }});
    assert.ok(completion, name + " must wait for its asynchronous work");
    return completion;
  }
  return {event, required, optional, deleted, get claimed() { return claimed; }};
}

test("offline install reloads required assets and tolerates missing optional artwork", async () => {
  const h = harness({failOptional: true});
  await h.event("install");
  assert.ok(h.required.length > 0);
  for (const path of ["index.html", "src/app.js", "src/board.js", "src/story.js"]) {
    assert.ok(h.required.some(r => r.url === path), path + " must be cached");
  }
  assert.ok(h.required.every(r => r.cache === "reload"));
  assert.ok(h.optional.length > 0);
  assert.ok(h.optional.every(r => r.cache === "reload"));
});

test("offline install rejects an incomplete required cache", async () => {
  const h = harness({failRequired: true});
  await assert.rejects(h.event("install"), /required asset unavailable/);
  assert.equal(h.optional.length, 0);
});

test("activation deletes obsolete game caches but preserves unrelated caches", async () => {
  const h = harness();
  await h.event("install");
  await h.event("activate");
  assert.deepEqual(h.deleted, ["trophy-old-test"]);
  assert.equal(h.claimed, true);
});

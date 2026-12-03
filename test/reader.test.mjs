import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import worker from "../src/index.ts";
import { readerHash, parseReaderHash } from "../public/reader.js";

const origin = "https://mathsolver.test";
const env = {
  ASSETS: {
    async fetch(request) {
      try {
        const content = await readFile(`public${new URL(request.url).pathname}`);
        return new Response(request.method === "HEAD" ? null : content, {
          headers: { "Content-Type": "text/markdown", ETag: '"document-v1"' }
        });
      } catch {
        return new Response("Not found", { status: 404 });
      }
    }
  },
  AI: { async run() { assert.fail("Reading a document must not call AI"); } }
};

test("reader links preserve Vietnamese section names and round-trip safely", () => {
  const hash = readerHash("/knowledge/linear-algebra/vector.md", "Tích vô hướng và góc");
  assert.ok(hash.startsWith("#subjects/linear-algebra/vector.md?section="));
  assert.deepEqual(parseReaderHash(hash), {
    moduleId: "linear-algebra", file: "vector.md", section: "Tích vô hướng và góc"
  });
  assert.deepEqual(parseReaderHash(readerHash("/knowledge/calculus/derivatives.md")), {
    moduleId: "calculus", file: "derivatives.md", section: ""
  });
});

test("reader links reject external URLs, traversal, and unexpected file types", () => {
  for (const path of [
    "https://example.com/knowledge/calculus/derivatives.md",
    "//example.com/knowledge/calculus/derivatives.md",
    "/knowledge/../index.html", "/knowledge/calculus/../../index.md",
    "/knowledge/calculus/%2e%2e.md", "/knowledge/calculus/derivatives.html"
  ]) assert.equal(readerHash(path), null);
  assert.equal(parseReaderHash("#subjects"), null);
  assert.equal(parseReaderHash("#subjects/calculus/../derivatives.md"), null);
});

test("legacy browser document URLs redirect to the app reader in every module", async () => {
  for (const path of [
    "/knowledge/linear-algebra/vector.md", "/knowledge/probability/distributions.md",
    "/knowledge/optimization/constrained.md", "/knowledge/calculus/derivatives.md"
  ]) {
    const response = await worker.fetch(new Request(`${origin}${path}`, {
      headers: { "Sec-Fetch-Mode": "navigate", Accept: "text/html" }
    }), env);
    assert.equal(response.status, 302);
    assert.equal(response.headers.get("Location"), `${origin}/${readerHash(path)}`);
  }
});

test("document fetches retain raw Markdown with an explicit UTF-8 charset", async () => {
  const path = "/knowledge/linear-algebra/vector.md";
  const response = await worker.fetch(new Request(`${origin}${path}`), env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Content-Type"), "text/plain; charset=utf-8");
  assert.equal(response.headers.get("ETag"), '"document-v1"');
  assert.equal(response.headers.get("Location"), null);
  assert.equal(await response.text(), await readFile(`public${path}`, "utf8"));
});

test("HEAD supports the reader redirect and UTF-8 metadata without a response body", async () => {
  const url = `${origin}/knowledge/linear-algebra/vector.md`;
  const raw = await worker.fetch(new Request(url, { method: "HEAD" }), env);
  assert.equal(raw.status, 200);
  assert.match(raw.headers.get("Content-Type"), /charset=utf-8/);
  assert.equal(await raw.text(), "");
  const navigation = await worker.fetch(new Request(url, {
    method: "HEAD", headers: { "Sec-Fetch-Mode": "navigate" }
  }), env);
  assert.equal(navigation.status, 302);
});

test("missing documents keep their 404 status instead of redirecting", async () => {
  const response = await worker.fetch(new Request(`${origin}/knowledge/linear-algebra/missing.md`, {
    headers: { "Sec-Fetch-Mode": "navigate" }
  }), env);
  assert.equal(response.status, 404);
  assert.equal(response.headers.get("Location"), null);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { createReleaseLibrary } from "../src/release-library.ts";

const origin = "https://mathsolver.test";
const asset = (id = 42, extra = {}) => ({
  id, name: "linear-algebra__giao-trinh.pdf", label: "Giáo trình Đại số tuyến tính", size: 1234,
  state: "uploaded", updated_at: "2026-12-04T00:00:00Z",
  browser_download_url: "https://github.com/Ein05/MathSolver/releases/download/tai-lieu/linear-algebra__giao-trinh.pdf",
  ...extra
});
const request = (path = "/api/documents", init) => new Request(`${origin}${path}`, init);
const release = assets => Response.json({ draft: false, assets });

test("a missing document release is an honest empty library, cached between requests", async () => {
  let calls = 0;
  const library = createReleaseLibrary(async () => { calls++; return new Response(null, { status: 404 }); });
  for (let index = 0; index < 2; index++) {
    const response = await library.fetch(request());
    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()).documents, []);
  }
  assert.equal(calls, 1);
});

test("catalog exposes only uploaded PDFs in the configured repository and release", async () => {
  const library = createReleaseLibrary(async (url, init) => {
    assert.equal(url, "https://api.github.com/repos/Ein05/MathSolver/releases/tags/tai-lieu");
    assert.ok(init.headers["User-Agent"]);
    return release([
      asset(), asset(43, { name: "notes.zip" }), asset(44, { state: "new" }),
      asset(45, { browser_download_url: "https://example.com/private.pdf" }),
      asset(46, { browser_download_url: "https://github.com/Other/Repo/releases/download/tai-lieu/test.pdf" }),
      asset(47, { browser_download_url: "https://github.com/Ein05/MathSolver/releases/download/other/test.pdf" }),
      asset(48, { size: -1 }), asset(49, { browser_download_url: "https://token@github.com/Ein05/MathSolver/releases/download/tai-lieu/test.pdf" })
    ]);
  });
  const body = await (await library.fetch(request())).json();
  assert.equal(body.documents.length, 1);
  assert.equal(body.documents[0].title, "Giáo trình Đại số tuyến tính");
  assert.equal(body.documents[0].subject, "Đại số tuyến tính");
  assert.equal(body.documents[0].url, "/api/documents/42/file");
});

test("filename naming works without labels and includes general documents", async () => {
  const library = createReleaseLibrary(async () => release([
    asset(1, { label: null }), asset(2, { name: "de-cuong.PDF", label: "" })
  ]));
  const documents = (await (await library.fetch(request())).json()).documents;
  assert.ok(documents.some(item => item.title === "giao trinh" && item.subject === "Đại số tuyến tính"));
  assert.ok(documents.some(item => item.title === "de cuong" && item.subject === "Tài liệu chung"));
});

test("concurrent requests share one catalog lookup", async () => {
  let calls = 0;
  const library = createReleaseLibrary(async () => { calls++; await new Promise(resolve => setTimeout(resolve, 10)); return release([asset()]); });
  const responses = await Promise.all([library.fetch(request()), library.fetch(request()), library.fetch(request())]);
  assert.ok(responses.every(response => response.status === 200));
  assert.equal(calls, 1);
});

test("PDF proxy streams inline bytes and preserves ranges without forwarding visitor credentials", async () => {
  const bytes = new TextEncoder().encode("%PDF-example");
  let finish;
  const library = createReleaseLibrary(async (url, init) => {
    if (url.includes("api.github.com")) return release([asset()]);
    assert.equal(url, asset().browser_download_url);
    assert.equal(init.headers.get("Range"), "bytes=0-11");
    assert.equal(init.headers.get("Authorization"), null);
    assert.equal(init.headers.get("Cookie"), null);
    return new Response(new ReadableStream({ start(controller) {
      controller.enqueue(bytes);
      finish = () => controller.close();
    } }), { status: 206, headers: { "Content-Disposition": "attachment", "Content-Range": "bytes 0-11/1234", "Accept-Ranges": "bytes" } });
  });
  const response = await library.fetch(request("/api/documents/42/file", { headers: { Range: "bytes=0-11", Authorization: "visitor-secret", Cookie: "private" } }));
  assert.equal(response.status, 206);
  assert.equal(response.headers.get("Content-Type"), "application/pdf");
  assert.match(response.headers.get("Content-Disposition"), /^inline;/);
  assert.equal(response.headers.get("Content-Range"), "bytes 0-11/1234");
  const reader = response.body.getReader();
  assert.deepEqual((await reader.read()).value, bytes);
  finish();
  assert.equal((await reader.read()).done, true);
});

test("unknown assets, unsafe paths and unsupported methods cannot be used as a general proxy", async () => {
  let binaryCalls = 0;
  const library = createReleaseLibrary(async url => {
    if (url.includes("api.github.com")) return release([asset()]);
    binaryCalls++;
    return new Response("unexpected");
  });
  for (const path of ["/api/documents/999/file", "/api/documents/0/file", "/api/documents/https://example.com/file", "/api/documents/42/other"]) {
    assert.equal((await library.fetch(request(path))).status, 404);
  }
  assert.equal((await library.fetch(request("/api/documents", { method: "POST" }))).status, 405);
  assert.equal((await library.fetch(request("/api/documents/42/file", { headers: { Range: "bytes=0-1,4-5" } }))).status, 416);
  assert.equal(binaryCalls, 0);
});

test("HEAD and conditional responses keep metadata without a body", async () => {
  const library = createReleaseLibrary(async (url, init) => {
    if (url.includes("api.github.com")) return release([asset()]);
    assert.equal(init.headers.get("If-None-Match"), '"pdf-v1"');
    return new Response(null, { status: 304, headers: { ETag: '"pdf-v1"' } });
  });
  const head = await library.fetch(request("/api/documents", { method: "HEAD" }));
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");
  const conditional = await library.fetch(request("/api/documents/42/file", { headers: { "If-None-Match": '"pdf-v1"' } }));
  assert.equal(conditional.status, 304);
  assert.equal(conditional.headers.get("ETag"), '"pdf-v1"');
  assert.equal(await conditional.text(), "");
});

test("inline PDF filenames support Vietnamese and punctuation without malformed headers", async () => {
  const filename = "linear-algebra__Đại số (O'Reilly).pdf";
  const library = createReleaseLibrary(async url => url.includes("api.github.com") ? release([asset(42, { name: filename })]) : new Response("%PDF-example"));
  const response = await library.fetch(request("/api/documents/42/file"));
  const disposition = response.headers.get("Content-Disposition");
  assert.match(disposition, /^inline; filename="document-42.pdf";/);
  const encodedName = disposition.split("filename*=UTF-8''")[1];
  assert.equal(decodeURIComponent(encodedName), filename);
  assert.ok(encodedName.includes("%27"));
});

test("upstream failures are retryable and do not masquerade as an empty successful catalog", async () => {
  let calls = 0;
  const library = createReleaseLibrary(async () => ++calls === 1 ? new Response("rate limited", { status: 403 }) : release([asset()]));
  const failed = await library.fetch(request());
  assert.equal(failed.status, 503);
  assert.equal((await failed.json()).code, "github_http_403");
  assert.equal((await library.fetch(request())).status, 200);
});

test("draft releases are not exposed", async () => {
  const library = createReleaseLibrary(async () => Response.json({ draft: true, assets: [asset()] }));
  assert.deepEqual((await (await library.fetch(request())).json()).documents, []);
});

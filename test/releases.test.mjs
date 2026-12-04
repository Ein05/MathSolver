import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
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
const documentId = url => createHash("sha256").update(url).digest("hex").slice(0, 24);
const pdfId = documentId(asset().browser_download_url);
const pdfPath = `/api/documents/${pdfId}/file`;
const fragment = rows => new Response(`<div class="Box Box--condensed"><ul data-view-component="true">${rows}</ul></div>`, { headers: { "Content-Type": "text/html" } });
const sourceRow = '<li><a href="/Ein05/MathSolver/archive/refs/tags/tai-lieu.zip">Source code (zip)</a></li>';
const pdfRow = (path = asset().browser_download_url, label = asset().name) => `<li class="Box-row"><div><a href="${path}" rel="nofollow"><span class="text-bold">${label}</span></a></div><div><span class="color-fg-muted">1.21 MB</span><span><relative-time datetime="2026-12-04T00:00:00Z">today</relative-time></span></div></li>`;
const solution = (page, stem = "linear-algebra__giao-trinh", extra = {}) => {
  const name = `${stem}__loi-giai__${page}.jpg`;
  return asset(100 + Number(page), { name, label: null, browser_download_url: `https://github.com/Ein05/MathSolver/releases/download/tai-lieu/${encodeURIComponent(name)}`, ...extra });
};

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
  assert.equal(body.documents[0].url, pdfPath);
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
  const response = await library.fetch(request(pdfPath, { headers: { Range: "bytes=0-11", Authorization: "visitor-secret", Cookie: "private" } }));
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
  for (const path of ["/api/documents/0123456789abcdef01234567/file", "/api/documents/0/file", "/api/documents/https://example.com/file", "/api/documents/42/other"]) {
    assert.equal((await library.fetch(request(path))).status, 404);
  }
  assert.equal((await library.fetch(request("/api/documents", { method: "POST" }))).status, 405);
  assert.equal((await library.fetch(request(pdfPath, { headers: { Range: "bytes=0-1,4-5" } }))).status, 416);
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
  const conditional = await library.fetch(request(pdfPath, { headers: { "If-None-Match": '"pdf-v1"' } }));
  assert.equal(conditional.status, 304);
  assert.equal(conditional.headers.get("ETag"), '"pdf-v1"');
  assert.equal(await conditional.text(), "");
});

test("inline PDF filenames support Vietnamese and punctuation without malformed headers", async () => {
  const filename = "linear-algebra__Đại số (O'Reilly).pdf";
  const library = createReleaseLibrary(async url => url.includes("api.github.com") ? release([asset(42, { name: filename })]) : new Response("%PDF-example"));
  const response = await library.fetch(request(pdfPath));
  const disposition = response.headers.get("Content-Disposition");
  assert.ok(disposition.startsWith(`inline; filename="document-${pdfId}.pdf";`));
  const encodedName = disposition.split("filename*=UTF-8''")[1];
  assert.equal(decodeURIComponent(encodedName), filename);
  assert.ok(encodedName.includes("%27"));
});

test("upstream failures are retryable and do not masquerade as an empty successful catalog", async () => {
  let calls = 0;
  const library = createReleaseLibrary(async () => ++calls === 1 ? new Response("unavailable", { status: 500 }) : release([asset()]));
  const failed = await library.fetch(request());
  assert.equal(failed.status, 503);
  assert.equal((await failed.json()).code, "github_http_500");
  assert.equal((await library.fetch(request())).status, 200);
});

test("draft releases are not exposed", async () => {
  const library = createReleaseLibrary(async () => Response.json({ draft: true, assets: [asset()] }));
  assert.deepEqual((await (await library.fetch(request())).json()).documents, []);
});

test("403 and 429 use public release assets with the same document links as REST", async () => {
  for (const status of [403, 429]) {
    const calls = [];
    const library = createReleaseLibrary(async url => {
      calls.push(url);
      if (url.includes("api.github.com")) return new Response("rate limited", { status });
      assert.equal(url, "https://github.com/Ein05/MathSolver/releases/expanded_assets/tai-lieu");
      return fragment(pdfRow() + sourceRow);
    });
    const response = await library.fetch(request());
    assert.equal(response.status, 200);
    const documents = (await response.json()).documents;
    assert.equal(documents.length, 1);
    assert.equal(documents[0].id, pdfId);
    assert.equal(documents[0].url, pdfPath);
    assert.equal(documents[0].title, "giao trinh");
    assert.equal(documents[0].subject, "Đại số tuyến tính");
    assert.equal(documents[0].size, Math.round(1.21 * 1048576));
    assert.equal(calls.length, 2);
  }
});

test("public asset labels decode safely while PDF URLs stay restricted to this release", async () => {
  const filename = "calculus__Đạo-hàm.pdf";
  const path = `/Ein05/MathSolver/releases/download/tai-lieu/${encodeURIComponent(filename)}`;
  const library = createReleaseLibrary(async url => url.includes("api.github.com")
    ? new Response("limited", { status: 403 })
    : fragment([
      pdfRow(path, "Đạo hàm &amp; tích phân &#40;A&#41;"),
      pdfRow("https://evil.test/math.pdf"),
      pdfRow("/Other/Repo/releases/download/tai-lieu/math.pdf"),
      pdfRow("/Ein05/MathSolver/releases/download/other/math.pdf"),
      pdfRow("/Ein05/MathSolver/releases/download/tai-lieu/bad%2Fname.pdf"),
      pdfRow("/Ein05/MathSolver/releases/download/tai-lieu/math.zip"),
      sourceRow
    ].join("")));
  const documents = (await (await library.fetch(request())).json()).documents;
  assert.equal(documents.length, 1);
  assert.equal(documents[0].title, "Đạo hàm & tích phân (A)");
  assert.equal(documents[0].filename, filename);
  assert.equal(documents[0].subject, "Giải tích");
  assert.equal(documents[0].id, documentId(`https://github.com${path}`));
});

test("a published release without PDFs remains empty when REST is limited", async () => {
  const library = createReleaseLibrary(async url => url.includes("api.github.com")
    ? new Response("limited", { status: 403 }) : fragment(sourceRow));
  const response = await library.fetch(request());
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).documents, []);
});

test("blocked or unrecognized asset HTML fails visibly instead of hiding documents", async () => {
  for (const publicResponse of [new Response("blocked", { status: 503 }), new Response("<html>Sign in</html>")]) {
    const library = createReleaseLibrary(async url => url.includes("api.github.com")
      ? new Response("limited", { status: 403 }) : publicResponse);
    assert.equal((await library.fetch(request())).status, 503);
  }
});

test("GitHub retry time is honored after the catalog cache expires", async context => {
  let now = Date.now();
  context.mock.method(Date, "now", () => now);
  let apiCalls = 0;
  let pageCalls = 0;
  const library = createReleaseLibrary(async url => {
    if (url.includes("api.github.com")) {
      apiCalls++;
      return new Response("limited", { status: 403, headers: { "X-RateLimit-Reset": String(Math.ceil(now / 1000) + 3600) } });
    }
    pageCalls++;
    return fragment(pdfRow());
  });
  assert.equal((await library.fetch(request())).status, 200);
  now += 6 * 60000;
  assert.equal((await library.fetch(request())).status, 200);
  assert.equal(apiCalls, 1);
  assert.equal(pageCalls, 2);
});

test("unsatisfied PDF ranges preserve the exact upstream size, independent of rounded catalog sizes", async () => {
  const library = createReleaseLibrary(async url => {
    if (url.includes("api.github.com")) return new Response("limited", { status: 403 });
    if (url.includes("expanded_assets")) return fragment(pdfRow());
    return new Response(null, { status: 416, headers: { "Content-Range": "bytes */1269101" } });
  });
  const response = await library.fetch(request(pdfPath, { headers: { Range: "bytes=9999999-" } }));
  assert.equal(response.status, 416);
  assert.equal(response.headers.get("Content-Range"), "bytes */1269101");
});

test("each PDF gets only its own handwritten images, sorted by numeric page rather than upload order", async () => {
  const other = asset(43, { name: "calculus__bai-2.pdf", label: "Bài 2", browser_download_url: "https://github.com/Ein05/MathSolver/releases/download/tai-lieu/calculus__bai-2.pdf" });
  const library = createReleaseLibrary(async () => release([
    solution("10"), solution("02"), solution("01"), asset(), other,
    solution("01", "calculus__bai-2"), solution("01", "orphan"),
    solution("00"), solution("03", undefined, { state: "new" }),
    asset(500, { name: "unrelated-photo.jpg" })
  ]));
  const documents = (await (await library.fetch(request())).json()).documents;
  assert.equal(documents.length, 2);
  const first = documents.find(item => item.id === pdfId);
  assert.deepEqual(first.solutions.map(item => item.filename), [solution("01").name, solution("02").name, solution("10").name]);
  assert.equal(documents.find(item => item.id !== pdfId).solutions.length, 1);
  assert.equal(first.solutions[0].url, `/api/documents/${pdfId}/solutions/${documentId(solution("01").browser_download_url)}`);
});

test("REST and the public release page match the same JPEG solutions to the same PDF", async () => {
  const image = solution("01", "linear-algebra__giao-trinh", {
    name: "linear-algebra__giao-trinh__loi-giai__01.JPEG",
    browser_download_url: "https://github.com/Ein05/MathSolver/releases/download/tai-lieu/linear-algebra__giao-trinh__loi-giai__01.JPEG"
  });
  const api = createReleaseLibrary(async () => release([asset(), image]));
  const page = createReleaseLibrary(async url => url.includes("api.github.com")
    ? new Response("limited", { status: 403 }) : fragment(pdfRow(image.browser_download_url, image.name) + pdfRow() + sourceRow));
  const fromApi = (await (await api.fetch(request())).json()).documents[0];
  const fromPage = (await (await page.fetch(request())).json()).documents[0];
  assert.equal(fromApi.solutions.length, 1);
  assert.equal(fromPage.solutions.length, 1);
  assert.equal(fromApi.solutions[0].url, fromPage.solutions[0].url);
  assert.equal(fromApi.solutions[0].filename, fromPage.solutions[0].filename);
});

test("solution pairing supports Vietnamese names across Unicode forms", async () => {
  const filename = "calculus__Đạo-hàm.pdf";
  const library = createReleaseLibrary(async () => release([
    asset(42, { name: filename.normalize("NFD") }), solution("01", "calculus__Đạo-hàm")
  ]));
  const documents = (await (await library.fetch(request())).json()).documents;
  assert.equal(documents[0].solutions.length, 1);
});

test("solution bytes stream as inline JPEG and cannot be fetched through another PDF", async () => {
  const image = solution("01");
  const imageId = documentId(image.browser_download_url);
  const other = asset(44, { name: "other.pdf", browser_download_url: "https://github.com/Ein05/MathSolver/releases/download/tai-lieu/other.pdf" });
  const otherId = documentId(other.browser_download_url);
  let binaryCalls = 0;
  const bytes = new Uint8Array([255, 216, 255, 224, 1, 2, 255, 217]);
  const library = createReleaseLibrary(async (url, init) => {
    if (url.includes("api.github.com")) return release([asset(), image, other]);
    binaryCalls++;
    assert.equal(url, image.browser_download_url);
    assert.equal(init.headers.get("Authorization"), null);
    assert.equal(init.headers.get("Cookie"), null);
    return new Response(init.method === "HEAD" ? null : bytes, { headers: { "Content-Length": String(bytes.length) } });
  });
  assert.equal((await library.fetch(request(`/api/documents/${otherId}/solutions/${imageId}`))).status, 404);
  assert.equal((await library.fetch(request(`/api/documents/${pdfId}/solutions/${'a'.repeat(24)}`))).status, 404);
  assert.equal(binaryCalls, 0);
  const response = await library.fetch(request(`/api/documents/${pdfId}/solutions/${imageId}`, { headers: { Authorization: "secret", Cookie: "secret" } }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Content-Type"), "image/jpeg");
  assert.match(response.headers.get("Content-Disposition"), /^inline;/);
  assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
  assert.deepEqual(new Uint8Array(await response.arrayBuffer()), bytes);
  const head = await library.fetch(request(`/api/documents/${pdfId}/solutions/${imageId}`, { method: "HEAD" }));
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");
});

test("unmatched JPG uploads do not create standalone or empty exercise cards", async () => {
  const library = createReleaseLibrary(async () => release([solution("01", "missing-pdf")]));
  assert.deepEqual((await (await library.fetch(request())).json()).documents, []);
});

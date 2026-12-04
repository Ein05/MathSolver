// Run with npm run test:pdf-browser. Requires Chrome/Chromium/Edge and CDN access.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { access, readFile, mkdtemp } from "node:fs/promises";
import { join, resolve, extname, sep } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { samplePdf } from "../fixtures/pdf.mjs";

const root = fileURLToPath(new URL("../../public/", import.meta.url));
const candidates = [process.env.MATHSOLVER_BROWSER,
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean);
let executable;
for (const candidate of candidates) { try { await access(candidate); executable = candidate; break; } catch {} }
assert.ok(executable, "Set MATHSOLVER_BROWSER to your Chrome, Chromium or Edge executable.");
const directory = await mkdtemp(join(tmpdir(), "mathsolver-pdf-regression-"));
const bytes = samplePdf();
const id = "1234567890abcdef12345678";
const picture = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="300" height="400" fill="white"/><text x="20" y="40">Solution fixture</text></svg>');
const server = createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url, "http://localhost").pathname;
    if (pathname === "/api/documents") {
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ documents: [{ id, title: "PDF regression fixture", subject: "Test", filename: "test.pdf", size: bytes.length, downloadUrl: "/test.pdf", url: "/test.pdf", solutions: [{ id: "fixture", url: picture, downloadUrl: picture }] }] }));
      return;
    }
    if (pathname === "/test.pdf") { response.writeHead(200, { "Content-Type": "application/pdf", "Content-Length": bytes.length }); response.end(bytes); return; }
    const path = resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
    if (!path.startsWith(resolve(root) + sep)) throw new Error("Unsafe path");
    const content = await readFile(path);
    const type = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" }[extname(path)] || "text/plain";
    response.writeHead(200, { "Content-Type": type }); response.end(content);
  } catch { response.writeHead(404); response.end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const browser = spawn(executable, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--remote-debugging-port=0", `--user-data-dir=${join(directory, "profile")}`, "about:blank"], { windowsHide: true, stdio: "ignore" });
const pause = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
let socket; let nextId = 0; const pending = new Map(); const errors = [];
try {
  let devtools;
  for (let attempt = 0; attempt < 100; attempt++) {
    try { devtools = (await readFile(join(directory, "profile", "DevToolsActivePort"), "utf8")).split(/\r?\n/)[0]; break; }
    catch { await pause(100); }
  }
  assert.ok(devtools, "Browser did not start its debugging endpoint.");
  const pages = await (await fetch(`http://127.0.0.1:${devtools}/json/list`)).json();
  socket = new WebSocket(pages.find(page => page.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const entry = pending.get(message.id);
      if (entry) { pending.delete(message.id); clearTimeout(entry.timer); message.error ? entry.reject(new Error(JSON.stringify(message.error))) : entry.resolve(message.result); }
    } else if (message.method === "Runtime.exceptionThrown") errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
  };
  function call(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++nextId;
      const timer = setTimeout(() => { pending.delete(id); reject(new Error(method + " timed out")); }, 20000);
      pending.set(id, { resolve, reject, timer }); socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async function evaluate(expression) {
    const result = await call("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  }
  async function wait(expression, name) {
    for (let attempt = 0; attempt < 300; attempt++) { if (await evaluate(expression)) return; await pause(100); }
    throw new Error(`Timed out: ${name}; browser errors: ${JSON.stringify(errors)}`);
  }
  const ready = "!document.querySelector('#pdf-panel').hidden && !document.querySelector('#pdf-page').hidden && !!document.querySelector('#pdf-page canvas') && document.querySelector('#pdf-stage').getAttribute('aria-busy') === 'false'";
  async function settled(name) { await wait(ready, name); await pause(350); await wait(ready, name); }
  async function assertIdle() {
    const before = await evaluate("pdfMetrics.commits");
    await pause(900);
    assert.equal(await evaluate("pdfMetrics.commits"), before, "Idle PDF keeps redrawing as the scrollbar appears/disappears");
    assert.equal(await evaluate("pdfMetrics.blankFrames"), 0, "A previously visible PDF became blank while rendering");
  }
  await call("Runtime.enable"); await call("Page.enable");
  await call("Page.addScriptToEvaluateOnNewDocument", { source: `
    window.pdfMetrics = { commits: 0, blankFrames: 0 };
    addEventListener('DOMContentLoaded', () => {
      const page = document.querySelector('#pdf-page'), panel = document.querySelector('#pdf-panel');
      let hasShownPage = false;
      new MutationObserver(records => { for (const record of records) if (record.type === 'childList' && record.target === page && page.querySelector('canvas')) pdfMetrics.commits++; }).observe(page, {childList:true});
      function frame() { if (!panel.hidden && document.body.dataset.view === 'documents') { if (!page.hidden && page.querySelector('canvas')) hasShownPage = true; else if (hasShownPage) pdfMetrics.blankFrames++; } requestAnimationFrame(frame); }
      requestAnimationFrame(frame);
    });` });
  await call("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await call("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/#documents/${id}` });
  await wait("document.querySelector('#document-view-switch')?.hidden === false", "document loaded");
  await settled("initial PDF render");
  assert.equal(await evaluate("document.querySelector('#solution-gallery').hidden && document.querySelector('#document-pdf-button').getAttribute('aria-pressed') === 'true'"), true, "Open the PDF question before showing any solution images");
  assert.equal(await evaluate("document.querySelector('#pdf-page-count').textContent"), "/ 2");
  await assertIdle();

  const retainedOnZoom = await evaluate("document.querySelector('#pdf-stage').scrollTop = 100; window.oldCanvas = document.querySelector('#pdf-page canvas'); window.oldScrollRatio = document.querySelector('#pdf-stage').scrollTop / document.querySelector('#pdf-page').offsetHeight; document.querySelector('#pdf-zoom').value = '1.5'; document.querySelector('#pdf-zoom').dispatchEvent(new Event('change')); document.querySelector('#pdf-page canvas') === oldCanvas && !document.querySelector('#pdf-page').hidden");
  assert.equal(retainedOnZoom, true, "Keep the current canvas while the new scale renders");
  await wait(`${ready} && document.querySelector('#pdf-page canvas') !== oldCanvas`, "zoom replacement");
  assert.equal(await evaluate("Math.abs(document.querySelector('#pdf-stage').scrollTop - oldScrollRatio * document.querySelector('#pdf-page').offsetHeight) < 3"), true, "Zoom preserves the reader's scroll position");
  assert.equal(await evaluate("document.querySelector('#pdf-page .textLayer span').getBoundingClientRect().width > 0"), true, "Text selection layer remains usable");
  await assertIdle();

  const retainedOnNextPage = await evaluate("window.oldCanvas = document.querySelector('#pdf-page canvas'); document.querySelector('#pdf-next').click(); document.querySelector('#pdf-page canvas') === oldCanvas && !document.querySelector('#pdf-page').hidden");
  assert.equal(retainedOnNextPage, true);
  await wait(`${ready} && document.querySelector('#pdf-page .textLayer').textContent.includes('Second page')`, "page two");
  assert.equal(await evaluate("document.querySelector('#pdf-stage').scrollTop"), 0);
  await evaluate("window.retainedCanvas = document.querySelector('#pdf-page canvas'); document.querySelector('#document-solutions-button').click(); document.querySelector('#document-pdf-button').click()");
  await settled("return from JPG gallery");
  assert.equal(await evaluate("document.querySelector('#pdf-page canvas') === retainedCanvas"), true, "Opening an already rendered PDF should reuse it");

  for (const width of [390, 320, 1440]) {
    await call("Emulation.setDeviceMetricsOverride", { width, height: width === 1440 ? 1000 : 844, deviceScaleFactor: 1, mobile: width !== 1440 });
    await evaluate("document.querySelector('#pdf-zoom').value = 'fit'; document.querySelector('#pdf-zoom').dispatchEvent(new Event('change'))");
    await settled(`${width}px fit-to-width`);
    assert.equal(await evaluate("document.documentElement.scrollWidth <= innerWidth"), true, `${width}px page overflow`);
    assert.equal(await evaluate("document.querySelector('#pdf-page').offsetWidth <= document.querySelector('#pdf-stage').clientWidth"), true);
    await assertIdle();
  }
  assert.deepEqual(errors, []);
  console.log("PDF browser regression passed: question before solution images, stable idle rendering, no blank frames during zoom/page changes, text selection, scroll position, JPG/PDF switching, mobile 390/320 and desktop.");
} finally {
  socket?.close(); browser.kill(); await new Promise(resolve => server.close(resolve));
}

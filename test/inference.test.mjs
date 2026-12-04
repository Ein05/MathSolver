import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import worker from "../src/index.ts";
import { readEvents } from "../public/stream.js";

const assets = { async fetch(input) {
  const path = new URL(typeof input === "string" ? input : input.url).pathname;
  try { return new Response(await readFile(`public${path}`, "utf8")); }
  catch { return new Response("Not found", { status: 404 }); }
} };
const frame = data => new TextEncoder().encode(`data: ${typeof data === "string" ? data : JSON.stringify(data)}\n\n`);
async function ask(env, question, stream = false) {
  const response = await worker.fetch(new Request("https://mathsolver.test/api/ask", {
    method: "POST", headers: { "Content-Type": "application/json", Accept: stream ? "text/event-stream" : "application/json" },
    body: JSON.stringify({ question })
  }), env);
  assert.equal(response.status, 200);
  if (!stream) return response.json();
  for await (const event of readEvents(response.body)) {
    if (event.event === "done") return JSON.parse(event.data);
    assert.notEqual(event.event, "error");
  }
  assert.fail("Missing completed response");
}

test("the reported eigenvalue question retrieves the calculation section and uses the model's visible-answer mode", async () => {
  let calls = 0;
  const env = { ASSETS: assets, AI: { async run(_model, input) {
    calls++;
    assert.equal(input.chat_template_kwargs.enable_thinking, false);
    assert.ok(input.max_completion_tokens >= 1200);
    const content = "Hãy lập $A-\\lambda I$ trước. Bạn gửi ma trận A nhé. [1]";
    if (!input.stream) return { choices: [{ message: { content }, finish_reason: "stop" }] };
    return new ReadableStream({ start(controller) {
      controller.enqueue(frame({ choices: [{ delta: { content } }] }));
      controller.enqueue(frame({ choices: [{ delta: {}, finish_reason: "stop" }] }));
      controller.enqueue(frame("[DONE]"));
      controller.close();
    } });
  } } };
  for (const stream of [false, true]) {
    const body = await ask(env, `làm sao để tính trị riêng${stream ? "?" : ""}`, stream);
    assert.equal(body.limited, false);
    assert.equal(body.sources[0].section, "Cách tìm trị riêng");
    assert.match(body.answer, /A-\\lambda I/);
  }
  assert.equal(calls, 2);
});

test("eigenvalue fallback gives an authored first step instead of a generic reading instruction", async t => {
  t.mock.method(console, "warn", () => {});
  const env = { ASSETS: assets, AI: { async run() { throw new Error("quota 3033"); } } };
  for (const stream of [false, true]) {
    const body = await ask(env, "Làm sao để tính trị riêng khi cần gợi ý từ tài liệu?", stream);
    assert.equal(body.limited, true);
    assert.equal(body.limitedReason, "unavailable");
    assert.equal(body.sources[0].section, "Cách tìm trị riêng");
    assert.match(body.answer, /trừ.*đường chéo chính/);
    assert.match(body.answer, /A-\\lambda I/);
    assert.doesNotMatch(body.answer, /chưa thể tạo gợi ý riêng|chọn công thức hay áp dụng/);
  }
});

test("conceptual eigenvalue questions still retrieve the conceptual section", async () => {
  const env = { ASSETS: assets, AI: { async run() { return { response: "Trị riêng mô tả hệ số co giãn trên hướng riêng." }; } } };
  const body = await ask(env, "Trị riêng là gì?");
  assert.equal(body.sources[0].section, "Ý tưởng cốt lõi");
});

test("daily quota and temporary provider capacity produce distinct actionable diagnostics", async t => {
  t.mock.method(console, "warn", () => {});
  for (const [code, reason] of [["3036", "quota"], ["3040", "capacity"]]) {
    const env = { ASSETS: assets, AI: { async run() { throw new Error(`HTTP 429: AiError: ${code}: service limit`); } } };
    const body = await ask(env, `Cách tính trị riêng khi dịch vụ báo ${code}?`);
    assert.equal(body.limitedReason, reason);
    assert.match(body.answer, /A-\\lambda I/);
  }
});

test("a thinking-only stream is diagnosed without leaking internal reasoning", async t => {
  t.mock.method(console, "warn", () => {});
  const env = { ASSETS: assets, AI: { async run() {
    return new ReadableStream({ start(controller) {
      controller.enqueue(frame({ choices: [{ delta: { reasoning_content: "PRIVATE_THINKING" } }] }));
      controller.enqueue(frame({ choices: [{ delta: {}, finish_reason: "length" }] }));
      controller.close();
    } });
  } } };
  const body = await ask(env, "Cách tìm trị riêng khi phản hồi bị giới hạn?", true);
  assert.equal(body.limited, true);
  assert.equal(body.limitedReason, "length");
  assert.equal(body.interrupted, false);
  assert.match(body.answer, /A-\\lambda I/);
  assert.doesNotMatch(JSON.stringify(body), /PRIVATE_THINKING/);
});

test("a synchronous token limit marks visible text incomplete and does not cache it", async t => {
  t.mock.method(console, "warn", () => {});
  let calls = 0;
  const env = { ASSETS: assets, AI: { async run() {
    calls++;
    return { choices: [{ message: { content: "Bắt đầu với ma trận " }, finish_reason: "length" }] };
  } } };
  for (let turn = 0; turn < 2; turn++) {
    const body = await ask(env, "Ma trận và giới hạn phản hồi đồng bộ trong kiểm thử?");
    assert.equal(body.answer, "Bắt đầu với ma trận ");
    assert.equal(body.interrupted, true);
    assert.equal(body.limitedReason, "length");
  }
  assert.equal(calls, 2);
});

test("empty provider output has a distinct diagnostic and logs exclude question or attachment text", async t => {
  const logs = [];
  t.mock.method(console, "warn", (...args) => logs.push(args));
  const empty = { ASSETS: assets, AI: { async run() { return { choices: [{ message: { content: "" } }] }; } } };
  const body = await ask(empty, "Tìm trị riêng trong kiểm thử phản hồi rỗng?");
  assert.equal(body.limitedReason, "empty");
  const unavailable = { ASSETS: assets, AI: { async run() { throw new Error("3033 PRIVATE_USER_CONTENT"); } } };
  await ask(unavailable, "Tính trị riêng trong kiểm thử log riêng tư?");
  assert.equal(logs[1][1].providerCode, "3033");
  assert.doesNotMatch(JSON.stringify(logs), /PRIVATE_USER_CONTENT|kiểm thử/);
});

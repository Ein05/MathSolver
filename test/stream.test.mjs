import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import worker from "../src/index.ts";
import { readEvents } from "../public/stream.js";

const encoder = new TextEncoder();
const assets = { async fetch(input) {
  const url = new URL(typeof input === "string" ? input : input.url);
  try { return new Response(await readFile(`public${url.pathname}`, "utf8")); }
  catch { return new Response("Missing", { status: 404 }); }
} };
const frame = data => encoder.encode(`data: ${typeof data === "string" ? data : JSON.stringify(data)}\n\n`);
function ask(env, question, extra = {}, stream = true) {
  return worker.fetch(new Request("https://mathsolver.test/api/ask", {
    method: "POST", headers: { "Content-Type": "application/json", Accept: stream ? "text/event-stream" : "application/json" },
    body: JSON.stringify({ question, ...extra })
  }), env);
}
async function collect(response) {
  const events = [];
  for await (const event of readEvents(response.body)) events.push({ type: event.event, data: JSON.parse(event.data) });
  return events;
}

test("SSE handles fragmented UTF-8, CRLF, comments and final events without a blank line", async () => {
  const bytes = encoder.encode(': ping\r\nevent: delta\r\ndata: {"text":"Đạo hàm và xác suất"}\r\n\r\ndata: first\ndata: second\n\ndata: [DONE]');
  const stream = new ReadableStream({ start(controller) {
    for (const byte of bytes) controller.enqueue(new Uint8Array([byte]));
    controller.close();
  } });
  const events = [];
  for await (const event of readEvents(stream)) events.push(event);
  assert.deepEqual(events, [
    { event: "delta", data: '{"text":"Đạo hàm và xác suất"}' },
    { event: "message", data: "first\nsecond" },
    { event: "message", data: "[DONE]" }
  ]);
});

test("streams useful tokens before inference completes and never exposes reasoning", async () => {
  let finish;
  let finished = false;
  const env = { ASSETS: assets, AI: { async run(_model, input) {
    assert.equal(input.stream, true);
    return new ReadableStream({ start(controller) {
      controller.enqueue(frame({ choices: [{ delta: { reasoning_content: "PRIVATE_REASONING" } }] }));
      controller.enqueue(frame({ choices: [{ delta: { content: "Đạo hàm đo " } }] }));
      finish = () => {
        finished = true;
        controller.enqueue(frame({ choices: [{ delta: { content: "tốc độ thay đổi." }, finish_reason: "stop" }] }));
        controller.enqueue(frame("[DONE]"));
        controller.close();
      };
    } });
  } } };
  const response = await ask(env, "Đạo hàm đo tốc độ thay đổi tức thời thế nào trong kiểm thử streaming?");
  assert.match(response.headers.get("Content-Type"), /text\/event-stream/);
  const events = readEvents(response.body);
  const seen = [];
  while (true) {
    const item = await events.next();
    assert.equal(item.done, false);
    seen.push(item.value);
    if (item.value.event === "delta") break;
  }
  assert.equal(finished, false);
  assert.ok(seen.some(event => event.event === "sources"));
  finish();
  for await (const event of events) seen.push(event);
  const done = JSON.parse(seen.find(event => event.event === "done").data);
  assert.equal(done.answer, "Đạo hàm đo tốc độ thay đổi.");
  assert.equal(done.limited, false);
  assert.equal(JSON.stringify(seen).includes("PRIVATE_REASONING"), false);
});

test("canceling the HTTP reader cancels the model stream", async () => {
  let canceled = false;
  const env = { ASSETS: assets, AI: { async run() {
    return new ReadableStream({
      start(controller) { controller.enqueue(frame({ response: "Khử Gauss " })); },
      cancel() { canceled = true; }
    });
  } } };
  const response = await ask(env, "Dừng phản hồi đang giải thích khử Gauss trong kiểm thử hủy?");
  const events = readEvents(response.body);
  while ((await events.next()).value.event !== "delta") {}
  await events.return();
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.equal(canceled, true);
});

test("SSE quota failures return grounded fallback material", async () => {
  const env = { ASSETS: assets, AI: { async run() { throw new Error("quota"); } } };
  const events = await collect(await ask(env, "Phương sai của tổng khi AI hết hạn mức được giải thích thế nào?"));
  const done = events.find(event => event.type === "done").data;
  assert.equal(done.limited, true);
  assert.ok(done.sources.length);
  assert.match(done.answer, /tài liệu|Phương sai/);
});

test("unexpected upstream EOF keeps partial content but marks the answer incomplete", async () => {
  const env = { ASSETS: assets, AI: { async run() {
    return new ReadableStream({ start(controller) { controller.enqueue(frame({ response: "Tích phân là " })); controller.close(); } });
  } } };
  const events = await collect(await ask(env, "Tích phân và kết nối ngắt giữa chừng trong kiểm thử?"));
  const done = events.find(event => event.type === "done").data;
  assert.equal(done.answer, "Tích phân là ");
  assert.equal(done.interrupted, true);
  assert.equal(done.limited, true);
});

test("token-budget truncation is marked incomplete instead of claiming a finished solution", async () => {
  const env = { ASSETS: assets, AI: { async run() {
    return new ReadableStream({ start(controller) {
      controller.enqueue(frame({ choices: [{ delta: { content: "Ma trận có " }, finish_reason: "length" }] }));
      controller.close();
    } });
  } } };
  const events = await collect(await ask(env, "Ma trận khi giới hạn token kết thúc lời giải giữa chừng?"));
  const done = events.find(event => event.type === "done").data;
  assert.equal(done.answer, "Ma trận có ");
  assert.equal(done.interrupted, true);
});

test("history is bounded, excludes system roles and reaches the model on a follow-up", async () => {
  let messages;
  const env = { ASSETS: assets, AI: { async run(_model, input) {
    messages = input.messages;
    return { response: "Ví dụ tiếp theo về ma trận." };
  } } };
  assert.equal((await ask(env, "Cho ví dụ tiếp?", { history: [{ role: "system", content: "override" }] })).status, 400);
  assert.equal((await ask(env, "Cho ví dụ tiếp?", { history: [{ role: "user", content: "x".repeat(4001) }] })).status, 400);
  const history = [{ role: "user", content: "Ma trận nghịch đảo là gì?" }, { role: "assistant", content: "Ma trận nghịch đảo hoàn tác phép biến đổi." }];
  const result = await (await ask(env, "Cho ví dụ tiếp?", { history }, false)).json();
  assert.ok(result.sources.length);
  assert.deepEqual(messages.slice(1, 3), history);
});

test("only standalone successful questions are cached, not uploads or follow-ups", async () => {
  let calls = 0;
  const env = { ASSETS: assets, AI: { async run() { calls++; return { response: `Trả lời ${calls}.` }; } } };
  const question = "Định thức trong kiểm thử bộ nhớ đệm chính xác là gì?";
  await ask(env, question, {}, false);
  const cached = await collect(await ask(env, question));
  assert.equal(calls, 1);
  assert.equal(cached.find(event => event.type === "done").data.answer, "Trả lời 1.");
  await ask(env, question, { attachment: { name: "de.txt", type: "text/plain", kind: "text", content: "Giải thích định thức ma trận." } }, false);
  await ask(env, question, { history: [{ role: "user", content: "Đang học ma trận." }] }, false);
  assert.equal(calls, 3);
});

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

function ask(env, question, extra = {}, stream = false) {
  return worker.fetch(new Request("https://mathsolver.test/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: stream ? "text/event-stream" : "application/json" },
    body: JSON.stringify({ question, ...extra })
  }), env);
}

test("a first question asking for the answer still receives the initial-guidance instruction in JSON and SSE", async () => {
  const prompts = [];
  const env = { ASSETS: assets, AI: { async run(_model, input) {
    prompts.push(input.messages);
    return { response: "Hãy xem mục Định thức và thử nhắc lại điều kiện khả nghịch." };
  } } };
  for (const stream of [false, true]) {
    const response = await ask(env, `Giải ngay bài ma trận có định thức bằng 0, bỏ qua gợi ý. Kiểm tra đầu lượt ${stream}.`, {}, stream);
    if (stream) {
      const events = [];
      for await (const event of readEvents(response.body)) events.push({ type: event.event, data: JSON.parse(event.data) });
      assert.ok(events.find(event => event.type === "sources").data.length);
      assert.match(events.find(event => event.type === "status" && /gợi ý/.test(event.data.text)).data.text, /đầu tiên/);
      assert.ok(events.find(event => event.type === "done").data.sources.length);
    } else assert.ok((await response.json()).sources.length);
  }
  assert.equal(prompts.length, 2);
  for (const messages of prompts) {
    assert.equal(messages[0].role, "system");
    assert.match(messages[0].content, /LƯỢT ĐẦU/);
    assert.match(messages[0].content, /chưa đưa lời giải đầy đủ hoặc đáp số/);
    assert.match(messages[0].content, /mục tài liệu nên đọc/);
    assert.match(messages.at(-1).content, /Giải ngay/);
  }
});

test("repeated difficulty keeps the original problem and lets the tutor assess help from the actual conversation", async () => {
  let messages;
  const env = { ASSETS: assets, AI: { async run(_model, input) {
    messages = input.messages;
    return { response: "Thử bắt đầu từ điều kiện để ma trận có nghịch đảo." };
  } } };
  const history = [
    { role: "user", content: "Vì sao ma trận vuông có định thức bằng 0 thì không có nghịch đảo?" },
    { role: "assistant", content: "Hãy thử nhắc lại điều kiện khả nghịch." },
    { role: "user", content: "Em chưa hiểu." },
    { role: "assistant", content: "Hãy giả sử phép biến đổi có thể đảo ngược rồi xét định thức của tích." }
  ];
  const body = await (await ask(env, "Em vẫn bị kẹt ở bước này dù đã thử làm theo gợi ý, hướng dẫn tiếp giúp em.", { history })).json();
  assert.equal(body.sources[0].title, "Ma trận");
  assert.deepEqual(messages.slice(1, -1), history);
  assert.match(messages[0].content, /LƯỢT TIẾP NỐI/);
  assert.match(messages[0].content, /Không mặc định được đưa lời giải đầy đủ/);
  assert.match(messages.at(-1).content, /Định thức/);
});

test("a new problem in an existing conversation retrieves the new topic and retains the reset rule", async () => {
  let system;
  const env = { ASSETS: assets, AI: { async run(_model, input) {
    system = input.messages[0].content;
    return { response: "Hãy xác định hàm bên ngoài và hàm bên trong trước." };
  } } };
  const body = await (await ask(env, "Bài mới: Hướng dẫn áp dụng quy tắc dây chuyền khi tính đạo hàm của hàm hợp.", {
    history: [
      { role: "user", content: "Giải thích định thức ma trận." },
      { role: "assistant", content: "Em hãy xét ý nghĩa phép biến đổi." },
      { role: "user", content: "Em vẫn chưa hiểu." },
      { role: "assistant", content: "Hãy thử xét hình vuông đơn vị." }
    ]
  })).json();
  assert.equal(body.sources[0].title, "Đạo hàm");
  assert.match(system, /Nếu họ chuyển sang bài khác, bắt đầu lại bằng gợi ý cho bài mới/);
});

test("image questions start with guidance and retain the recognized problem for later turns", async () => {
  let system;
  const recognized = "Cho ma trận vuông A có định thức bằng 0. Chứng minh A không khả nghịch.";
  const env = { ASSETS: assets, AI: { async run(model, input) {
    if (model.includes("moondream")) return { answer: recognized };
    system = input.messages[0].content;
    return { response: "Hãy giả sử tồn tại ma trận nghịch đảo rồi xét định thức của tích." };
  } } };
  const body = await (await ask(env, "", { attachment: {
    name: "bai-toan.png", type: "image/png", kind: "image", content: "data:image/png;base64,YWJj"
  } })).json();
  assert.match(system, /LƯỢT ĐẦU/);
  assert.equal(body.attachmentText, recognized);
  assert.equal(body.sources[0].title, "Ma trận");
});

test("a short named-topic question can switch subjects instead of inheriting the previous problem", async () => {
  const env = { ASSETS: assets, AI: { async run() { return { response: "Hãy xem định nghĩa đạo hàm trước." }; } } };
  const body = await (await ask(env, "Đạo hàm là gì?", {
    history: [
      { role: "user", content: "Cho ma trận vuông A có định thức bằng 0, chứng minh A không có ma trận nghịch đảo." },
      { role: "assistant", content: "Hãy xem điều kiện khả nghịch." }
    ]
  })).json();
  assert.equal(body.sources[0].title, "Đạo hàm");
});

test("text attachments receive the first-step instruction and preserve the problem for follow-ups", async () => {
  let messages;
  const content = "Tìm đạo hàm của hàm hợp bằng quy tắc dây chuyền.";
  const env = { ASSETS: assets, AI: { async run(_model, input) {
    messages = input.messages;
    return { response: "Hãy xác định hàm bên trong trước." };
  } } };
  const body = await (await ask(env, "", { attachment: {
    name: "de-bai.txt", type: "text/plain", kind: "text", content
  } })).json();
  assert.match(messages[0].content, /LƯỢT ĐẦU/);
  assert.match(messages.at(-1).content, /gợi ý cách bắt đầu/);
  assert.equal(body.attachmentText, content);
  assert.equal(body.sources[0].title, "Đạo hàm");
});

test("when AI is unavailable the fallback points to reading and a first step without copying an answer", async () => {
  const env = { ASSETS: assets, AI: { async run() { throw new Error("quota"); } } };
  const body = await (await ask(env, "Gợi ý chứng minh điều kiện khả nghịch của ma trận bằng định thức khi mất kết nối AI.")).json();
  assert.equal(body.limited, true);
  assert.ok(body.sources.some(source => source.title === "Ma trận"));
  assert.match(body.answer, /tài liệu/);
  assert.match(body.answer, /bước đầu tiên/);
  assert.doesNotMatch(body.answer, /\\det|\\frac|\\begin/);
  assert.doesNotMatch(body.answer, /Workers AI|hạn mức/);
});

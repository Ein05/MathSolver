import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import worker from "../src/index.ts";

let lastPrompt = "";
const env = {
  ASSETS: {
    async fetch(input) {
      const pathname = new URL(typeof input === "string" ? input : input.url).pathname;
      try { return new Response(await readFile(`public${pathname}`, "utf8")); }
      catch { return new Response("Not found", { status: 404 }); }
    }
  },
  AI: {
    async run(_model, input) {
      lastPrompt = input.messages[1].content;
      return { response: "Giải thích thử nghiệm có dẫn nguồn." };
    }
  }
};

function ask(question) {
  return worker.fetch(new Request("https://mathsolver.test/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question })
  }), env);
}

test("từ chối câu hỏi quá ngắn", async () => {
  assert.equal((await ask("a")).status, 400);
});

test("truy xuất đúng tài liệu ma trận trước khi gọi AI", async () => {
  const response = await ask("Vì sao định thức bằng 0 thì ma trận không có nghịch đảo?");
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.sources[0].title, "Ma trận");
  assert.match(lastPrompt, /Định thức/);
  assert.match(lastPrompt, /CÂU HỎI/);
});

test("không gọi AI khi kho kiến thức không liên quan", async () => {
  lastPrompt = "";
  const body = await (await ask("blockchain ethereum bitcoin")).json();
  assert.deepEqual(body.sources, []);
  assert.equal(lastPrompt, "");
});

test("vẫn trả tài liệu khi Workers AI hết hạn mức", async () => {
  const offlineEnv = { ...env, AI: { async run() { throw new Error("quota"); } } };
  const response = await worker.fetch(new Request("https://mathsolver.test/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question: "Định thức có ý nghĩa gì?" })
  }), offlineEnv);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.limited, true);
  assert.match(body.answer, /Định thức/);
  assert.ok(body.sources.length > 0);
});

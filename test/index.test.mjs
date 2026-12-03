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
    async run(model, input) {
      if (model.includes("moondream")) return { answer: "Ảnh chứa bài toán ma trận và định thức bằng 0." };
      lastPrompt = input.messages[1].content;
      return { response: "Giải thích thử nghiệm có dẫn nguồn." };
    }
  }
};

function ask(question, attachment) {
  return worker.fetch(new Request("https://mathsolver.test/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, attachment })
  }), env);
}

test("chấp nhận tin nhắn 1 hoặc 2 ký tự", async () => {
  for (const question of ["a", "ok", "?"]) {
    assert.equal((await ask(question)).status, 200);
  }
});

test("vẫn từ chối nội dung trống khi không có tệp", async () => {
  assert.equal((await ask("   ")).status, 400);
});

test("vẫn giới hạn câu hỏi ở 1.000 ký tự", async () => {
  assert.equal((await ask("x".repeat(1001))).status, 400);
});

test("truy xuất đúng tài liệu ma trận trước khi gọi AI", async () => {
  const response = await ask("Vì sao định thức bằng 0 thì ma trận không có nghịch đảo?");
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.sources[0].title, "Ma trận");
  assert.match(lastPrompt, /Định thức/);
  assert.match(lastPrompt, /CÂU HỎI/);
});

test("truy xuất được tài liệu của ba module mới", async () => {
  const cases = [
    ["Giá trị p trong kiểm định giả thuyết có ý nghĩa gì?", "Suy luận thống kê"],
    ["Gradient descent cập nhật nghiệm và chọn tốc độ học thế nào?", "Các phương pháp gradient"],
    ["Quy tắc dây chuyền khi tính đạo hàm được dùng ra sao?", "Đạo hàm"]
  ];

  for (const [question, expectedTitle] of cases) {
    const response = await ask(question);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.sources[0].title, expectedTitle);
  }
});

test("không gọi AI khi kho kiến thức không liên quan", async () => {
  lastPrompt = "";
  const body = await (await ask("blockchain ethereum bitcoin")).json();
  assert.deepEqual(body.sources, []);
  assert.equal(lastPrompt, "");
});

test("chấp nhận tệp văn bản làm nội dung câu hỏi", async () => {
  const response = await ask("", {
    name: "de-bai.md",
    type: "text/plain",
    kind: "text",
    content: "Cho ma trận vuông có định thức bằng 0. Giải thích vì sao ma trận không khả nghịch."
  });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.sources[0].title, "Ma trận");
  assert.match(lastPrompt, /TỆP ĐÍNH KÈM/);
});

test("đọc ảnh trước khi truy xuất và giải thích", async () => {
  const response = await ask("Giải thích bài trong ảnh", {
    name: "de-bai.png",
    type: "image/png",
    kind: "image",
    content: "data:image/png;base64,YWJj"
  });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.sources[0].title, "Ma trận");
  assert.match(lastPrompt, /Ảnh chứa bài toán ma trận/);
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

interface Env {
  ASSETS: { fetch(request: Request | string): Promise<Response> };
  AI: { run(model: string, input: unknown): Promise<unknown> };
}

type Chunk = { title: string; section: string; text: string; url: string };

const MODEL = "@cf/zai-org/glm-4.7-flash";
const documents = [
  ["Vector và hình học", "vector.md"],
  ["Ma trận", "matrix.md"],
  ["Hệ phương trình tuyến tính", "linear-systems.md"],
  ["Không gian vector", "vector-spaces.md"],
  ["Ánh xạ tuyến tính", "linear-maps.md"],
  ["Trị riêng và vector riêng", "eigenvalues.md"]
] as const;

let knowledge: Promise<Chunk[]> | undefined;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/ask" && request.method === "POST") return answer(request, env);
    if (url.pathname.startsWith("/api/")) return json({ error: "Không tìm thấy API." }, 404);
    return env.ASSETS.fetch(request);
  }
};

async function answer(request: Request, env: Env): Promise<Response> {
  try {
    const body = (await request.json()) as { question?: unknown };
    const question = typeof body.question === "string" ? body.question.trim() : "";
    if (question.length < 3 || question.length > 1000)
      return json({ error: "Câu hỏi cần từ 3 đến 1.000 ký tự." }, 400);

    const chunks = await (knowledge ??= loadKnowledge(env));
    const sources = retrieve(question, chunks).slice(0, 4);
    if (!sources.length)
      return json({
        answer: "Mình chưa tìm thấy phần kiến thức phù hợp trong tài liệu Đại số tuyến tính. Hãy thử nêu rõ khái niệm, ví dụ: “vì sao định thức bằng 0 thì ma trận không khả nghịch?”",
        sources: []
      });

    const context = sources.map((s, i) => `[${i + 1}] ${s.title} — ${s.section}\n${s.text}`).join("\n\n");
    let generated = "";
    let limited = false;
    try {
      const result = await env.AI.run(MODEL, {
      messages: [
        {
          role: "system",
          content: "Bạn là gia sư Đại số tuyến tính. Chỉ dùng NGỮ CẢNH được cung cấp. Giải thích bằng tiếng Việt, ưu tiên trực giác trước công thức; dẫn dắt từng bước; có ví dụ ngắn và một câu tự kiểm tra. Không bịa kiến thức ngoài tài liệu. Nếu ngữ cảnh thiếu, nói rõ phần còn thiếu. Dùng Markdown và LaTeX dạng $...$ hoặc $$...$$. Không đưa đáp số đơn độc."
        },
        { role: "user", content: `NGỮ CẢNH:\n${context}\n\nCÂU HỎI: ${question}` }
      ],
      temperature: 0.25,
      max_completion_tokens: 900
      }) as { response?: string; choices?: Array<{ message?: { content?: string } }> };
      generated = result.response ?? result.choices?.[0]?.message?.content ?? "";
    } catch {
      limited = true;
    }
    return json({
      answer: generated || fallbackAnswer(question, sources),
      sources: sources.map(({ title, section, url }) => ({ title, section, url })),
      limited
    });
  } catch (error) {
    console.error(error);
    return json({ error: "Không thể tạo câu trả lời lúc này. Vui lòng thử lại sau." }, 500);
  }
}

async function loadKnowledge(env: Env): Promise<Chunk[]> {
  const loaded = await Promise.all(documents.map(async ([title, file]) => {
    const url = `/knowledge/linear-algebra/${file}`;
    const response = await env.ASSETS.fetch(`https://assets.local${url}`);
    if (!response.ok) throw new Error(`Không đọc được ${url}`);
    return splitMarkdown(title, url, await response.text());
  }));
  return loaded.flat();
}

function splitMarkdown(title: string, url: string, markdown: string): Chunk[] {
  return markdown.split(/^## /m).slice(1).map(part => {
    const newline = part.indexOf("\n");
    const section = part.slice(0, newline).trim();
    return { title, section, text: part.slice(newline + 1).trim(), url };
  }).filter(chunk => chunk.text.length > 40);
}

function retrieve(question: string, chunks: Chunk[]): Chunk[] {
  const query = normalize(question);
  const terms = [...new Set(query.split(" ").filter(word => word.length > 1 && !stopWords.has(word)))];
  return chunks.map(chunk => {
    const heading = normalize(`${chunk.title} ${chunk.section}`);
    const text = normalize(chunk.text);
    const score = terms.reduce((sum, term) =>
      sum + (heading.includes(term) ? 5 : 0) + Math.min(text.split(term).length - 1, 4), 0
    ) + (text.includes(query) ? 8 : 0);
    return { chunk, score };
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score).map(item => item.chunk);
}

function normalize(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();
}

const stopWords = new Set("la va cua co cho trong mot nhung voi nhu nao tai sao hay ve duoc thi khi gi de tu den".split(" "));

function fallbackAnswer(question: string, sources: Chunk[]): string {
  return `> Workers AI đang tạm bận hoặc đã hết hạn mức miễn phí. Dưới đây là phần tài liệu gần nhất với câu hỏi **${question}**.\n\n## ${sources[0].section}\n\n${sources[0].text.slice(0, 1200)}`;
}

function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export interface RagEnv {
  ASSETS: { fetch(request: Request | string): Promise<Response> };
  AI: { run(model: string, input: unknown): Promise<unknown> };
}

export interface KnowledgeChunk {
  title: string;
  section: string;
  text: string;
  hint?: string;
  url: string;
  heading: string;
  searchable: string;
}

export type RetrievalMode = "keyword" | "rag";

export interface RetrievalHit {
  rank: number;
  id: string;
  title: string;
  section: string;
  url: string;
  score: number;
  text: string;
}

export interface RetrievalResult {
  mode: RetrievalMode;
  query: string;
  topK: number;
  latencyMs: number;
  embedLatencyMs?: number;
  hits: RetrievalHit[];
}

interface StoredEmbeddingRecord {
  id: string;
  url: string;
  title: string;
  section: string;
  embedding: number[];
}

export interface RagIndexFile {
  model: string;
  createdAt: string;
  chunkCount: number;
  dimensions: number;
  items: StoredEmbeddingRecord[];
}

// Thay bằng ID model embedding đa ngôn ngữ (hỗ trợ tiếng Việt)
// từ trang tài liệu / dashboard Cloudflare Workers AI hiện tại.
export const EMBEDDING_MODEL = "@cf/baai/bge-m3";
export const RAG_INDEX_PATH = "/rag-embeddings.json";
const BATCH_SIZE = 16;

let cachedIndex: Promise<RagIndexFile> | undefined;

export function resetRagIndexCache(): void {
  cachedIndex = undefined;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function assignChunkIds(chunks: KnowledgeChunk[]): Array<{ id: string; chunk: KnowledgeChunk }> {
  const seen = new Set<string>();
  return chunks.map(chunk => {
    const baseId = `${chunk.url}#${slugify(chunk.section)}`;
    let id = baseId;
    let suffix = 2;
    while (seen.has(id)) {
      id = `${baseId}-${suffix++}`;
    }
    seen.add(id);
    return { id, chunk };
  });
}

function buildEmbeddingText(chunk: Pick<KnowledgeChunk, "title" | "section" | "text">): string {
  return `${chunk.title} — ${chunk.section}\n${chunk.text}`;
}

function assertModelConfigured(): void {
  if (!EMBEDDING_MODEL || EMBEDDING_MODEL.includes("<")) {
    throw new Error("Chưa cấu hình EMBEDDING_MODEL trong src/rag-retrieval.ts.");
  }
}

function extractVectors(raw: unknown): number[][] {
  if (!raw || typeof raw !== "object") {
    throw new Error("Phản hồi embedding không hợp lệ.");
  }
  const data = (raw as { data?: unknown }).data;
  if (
    !Array.isArray(data) ||
    !data.every(vec => Array.isArray(vec) && vec.every(n => typeof n === "number" && Number.isFinite(n)))
  ) {
    throw new Error("Không đọc được mảng vector từ trường data của model embedding.");
  }
  return data as number[][];
}

async function embedTexts(texts: string[], env: RagEnv): Promise<number[][]> {
  assertModelConfigured();
  const raw = await env.AI.run(EMBEDDING_MODEL, { text: texts });
  const vectors = extractVectors(raw);
  if (vectors.length !== texts.length) {
    throw new Error(`Số vector trả về (${vectors.length}) không khớp số đầu vào (${texts.length}).`);
  }
  return vectors;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function buildRagIndex(chunks: KnowledgeChunk[], env: RagEnv): Promise<RagIndexFile> {
  assertModelConfigured();
  const identified = assignChunkIds(chunks);
  const items: StoredEmbeddingRecord[] = [];
  let dimensions = 0;

  for (let start = 0; start < identified.length; start += BATCH_SIZE) {
    const batch = identified.slice(start, start + BATCH_SIZE);
    const vectors = await embedTexts(
      batch.map(({ chunk }) => buildEmbeddingText(chunk)),
      env
    );

    for (let i = 0; i < batch.length; i++) {
      const { id, chunk } = batch[i];
      // Làm tròn 6 chữ số thập phân để giảm dung lượng tệp JSON
      const embedding = vectors[i].map(v => Math.round(v * 1e6) / 1e6);
      if (dimensions === 0) dimensions = embedding.length;
      if (embedding.length !== dimensions) {
        throw new Error(`Chiều vector không đồng nhất tại chunk ${id}.`);
      }
      items.push({ id, url: chunk.url, title: chunk.title, section: chunk.section, embedding });
    }
  }

  return {
    model: EMBEDDING_MODEL,
    createdAt: new Date().toISOString(),
    chunkCount: items.length,
    dimensions,
    items
  };
}

async function loadRagIndex(env: RagEnv): Promise<RagIndexFile> {
  const response = await env.ASSETS.fetch(`https://assets.local${RAG_INDEX_PATH}`);
  if (!response.ok) {
    throw new Error(`Chưa có ${RAG_INDEX_PATH}. Hãy chạy bước tạo index vector trước khi dùng mode RAG.`);
  }
  const index = (await response.json()) as RagIndexFile;
  if (!Array.isArray(index.items) || !index.items.length) {
    throw new Error(`Tệp ${RAG_INDEX_PATH} rỗng hoặc sai định dạng.`);
  }
  if (!Number.isInteger(index.dimensions) || index.dimensions <= 0) {
    throw new Error(`Tệp ${RAG_INDEX_PATH} có trường dimensions không hợp lệ.`);
  }
  if (index.model !== EMBEDDING_MODEL) {
    throw new Error(`Model trong index (${index.model}) khác EMBEDDING_MODEL (${EMBEDDING_MODEL}). Hãy tạo lại index.`);
  }
  return index;
}

export async function retrieveRagScored(
  query: string,
  chunks: KnowledgeChunk[],
  env: RagEnv,
  topK = 4,
  minScore?: number
): Promise<{ hits: RetrievalHit[]; chunks: KnowledgeChunk[]; latencyMs: number; embedLatencyMs: number }> {
  const totalStart = performance.now();
  const trimmed = query.trim();
  if (!trimmed) {
    return { hits: [], chunks: [], latencyMs: 0, embedLatencyMs: 0 };
  }

  const index = await (cachedIndex ??= loadRagIndex(env).catch(error => {
    cachedIndex = undefined;
    throw error;
  }));

  const chunkById = new Map(assignChunkIds(chunks).map(({ id, chunk }) => [id, chunk]));

  const embedStart = performance.now();
  const [queryVector] = await embedTexts([trimmed], env);
  const embedLatencyMs = Math.round((performance.now() - embedStart) * 100) / 100;

  if (queryVector.length !== index.dimensions) {
    throw new Error(`Chiều vector câu hỏi (${queryVector.length}) khác chiều index (${index.dimensions}).`);
  }

  const scored = index.items
    .map(item => {
      const chunk = chunkById.get(item.id);
      if (!chunk) return undefined;
      return { id: item.id, chunk, score: cosineSimilarity(queryVector, item.embedding) };
    })
    .filter((entry): entry is { id: string; chunk: KnowledgeChunk; score: number } => Boolean(entry))
    .filter(entry => minScore === undefined || entry.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, topK));

  const latencyMs = Math.round((performance.now() - totalStart) * 100) / 100;
  const hits: RetrievalHit[] = scored.map((entry, idx) => ({
    rank: idx + 1,
    id: entry.id,
    title: entry.chunk.title,
    section: entry.chunk.section,
    url: entry.chunk.url,
    score: Math.round(entry.score * 10000) / 10000,
    text: entry.chunk.text
  }));

  return { hits, chunks: scored.map(entry => entry.chunk), latencyMs, embedLatencyMs };
}

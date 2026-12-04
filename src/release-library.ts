const REPOSITORY = "Ein05/MathSolver";
const RELEASE_TAG = "tai-lieu";
const RELEASE_API = `https://api.github.com/repos/${REPOSITORY}/releases/tags/${RELEASE_TAG}`;
const RELEASE_URL = `https://github.com/${REPOSITORY}/releases/tag/${RELEASE_TAG}`;
const SUBJECTS: Record<string, string> = {
  "linear-algebra": "Đại số tuyến tính", probability: "Xác suất thống kê",
  optimization: "Tối ưu hóa", calculus: "Giải tích"
};

type ReleaseAsset = { id: number; name: string; label?: string | null; size: number; state: string; browser_download_url: string; updated_at?: string };
type Document = { id: string; title: string; subject: string; filename: string; size: number; updatedAt: string; url: string; downloadUrl: string };
type Catalog = { documents: Document[]; releaseUrl: string };

/** Only public PDFs published in this project's document release are served. */
export function createReleaseLibrary(fetcher: typeof fetch = globalThis.fetch.bind(globalThis)) {
  let cached: { catalog: Catalog; expires: number } | undefined;
  let pending: Promise<Catalog> | undefined;

  async function catalog(): Promise<Catalog> {
    if (cached && cached.expires > Date.now()) return cached.catalog;
    pending ??= (async () => {
      const response = await fetcher(RELEASE_API, {
        headers: { Accept: "application/vnd.github+json", "User-Agent": "MathSolver-Document-Library", "X-GitHub-Api-Version": "2022-11-28" },
        signal: AbortSignal.timeout(15000)
      });
      let documents: Document[] = [];
      if (response.status !== 404) {
        if (!response.ok) throw new LibraryError(`github_http_${response.status}`);
        const release = await response.json() as { draft?: boolean; assets?: ReleaseAsset[] };
        if (!Array.isArray(release.assets)) throw new LibraryError("invalid_catalog");
        if (!release.draft) documents = release.assets.flatMap(asset => {
          if (!Number.isSafeInteger(asset.id) || asset.id <= 0 || typeof asset.name !== "string" || !/\.pdf$/i.test(asset.name) || asset.state !== "uploaded" || !Number.isSafeInteger(asset.size) || asset.size <= 0) return [];
          let download: URL;
          try { download = new URL(asset.browser_download_url); } catch { return []; }
          if (download.protocol !== "https:" || download.hostname !== "github.com" || download.username || download.password || !download.pathname.startsWith(`/${REPOSITORY}/releases/download/${RELEASE_TAG}/`) || download.search || download.hash) return [];
          const name = asset.name.replace(/\.pdf$/i, "");
          const [prefix, ...parts] = name.split("__");
          const subject = parts.length ? SUBJECTS[prefix] || "Tài liệu chung" : "Tài liệu chung";
          const filenameTitle = (parts.length && SUBJECTS[prefix] ? parts.join(" ") : name).replace(/[_-]+/g, " ").trim();
          const title = asset.label?.trim() || filenameTitle || asset.name;
          return [{ id: String(asset.id), title, subject, filename: asset.name, size: asset.size, updatedAt: asset.updated_at || "", url: `/api/documents/${asset.id}/file`, downloadUrl: download.href }];
        }).sort((a, b) => a.title.localeCompare(b.title, "vi"));
      }
      const result = { documents, releaseUrl: RELEASE_URL };
      cached = { catalog: result, expires: Date.now() + (documents.length ? 300000 : 60000) };
      return result;
    })().finally(() => { pending = undefined; });
    return pending;
  }

  return {
    async fetch(request: Request): Promise<Response> {
      const path = new URL(request.url).pathname;
      const fileMatch = /^\/api\/documents\/([1-9]\d{0,15})\/file$/.exec(path);
      if (path !== "/api/documents" && !fileMatch) return json({ error: "Không tìm thấy tài liệu." }, 404);
      if (request.method !== "GET" && request.method !== "HEAD") return json({ error: "Thao tác không được hỗ trợ." }, 405, { Allow: "GET, HEAD" });
      try {
        const data = await catalog();
        if (!fileMatch) {
          const response = json(data, 200, { "Cache-Control": "public, max-age=60" });
          return request.method === "HEAD" ? new Response(null, { headers: response.headers }) : response;
        }
        const document = data.documents.find(item => item.id === fileMatch[1]);
        if (!document) return json({ error: "Tài liệu này chưa có trong thư viện." }, 404);
        const range = request.headers.get("Range");
        if (range && !/^bytes=(?:\d+-\d*|-\d+)$/.test(range)) return json({ error: "Khoảng trang tải không hợp lệ." }, 416);
        const upstreamHeaders = new Headers();
        for (const name of ["Range", "If-None-Match", "If-Modified-Since"]) {
          const value = request.headers.get(name);
          if (value) upstreamHeaders.set(name, value);
        }
        const upstream = await fetcher(document.downloadUrl, { method: request.method, headers: upstreamHeaders, redirect: "follow", signal: request.signal });
        if (upstream.status === 416) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${document.size}` } });
        if (![200, 206, 304].includes(upstream.status)) return json({ error: "Chưa tải được PDF. Bạn có thể thử lại hoặc tải bản gốc." }, upstream.status === 404 ? 404 : 503);
        const headers = new Headers({
          "Content-Type": "application/pdf", "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=3600",
          "Content-Disposition": `inline; filename="document-${document.id}.pdf"; filename*=UTF-8''${encodeURIComponent(document.filename).replace(/['()*]/g, character => `%${character.charCodeAt(0).toString(16).toUpperCase()}`)}`
        });
        for (const name of ["Content-Length", "Content-Range", "Accept-Ranges", "ETag", "Last-Modified"]) {
          const value = upstream.headers.get(name);
          if (value) headers.set(name, value);
        }
        return new Response(request.method === "HEAD" || upstream.status === 304 ? null : upstream.body, { status: upstream.status, headers });
      } catch (error) {
        const reason = error instanceof LibraryError ? error.code
          : error instanceof Error && /illegal invocation/i.test(error.message) ? "fetch_binding"
          : error instanceof Error && /timeout|timed out/i.test(error.message) ? "source_timeout"
          : "source_connection";
        console.warn("mathsolver.library_failure", { reason });
        return json({ error: "Thư viện đang tạm gián đoạn. Bạn thử tải lại sau nhé.", code: reason }, 503);
      }
    }
  };
}

class LibraryError extends Error {
  readonly code: string;
  constructor(code: string) { super(code); this.code = code; }
}

function json(data: unknown, status: number, headers: Record<string, string> = {}): Response {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

const REPOSITORY = "Ein05/MathSolver";
const RELEASE_TAG = "tai-lieu";
const RELEASE_API = `https://api.github.com/repos/${REPOSITORY}/releases/tags/${RELEASE_TAG}`;
const RELEASE_URL = `https://github.com/${REPOSITORY}/releases/tag/${RELEASE_TAG}`;
const RELEASE_ASSETS = `https://github.com/${REPOSITORY}/releases/expanded_assets/${RELEASE_TAG}`;
const DOWNLOAD_PATH = `/${REPOSITORY}/releases/download/${RELEASE_TAG}/`;
const SUBJECTS: Record<string, string> = {
  "linear-algebra": "Đại số tuyến tính", probability: "Xác suất thống kê",
  optimization: "Tối ưu hóa", calculus: "Giải tích"
};

type ReleaseAsset = { id: number; name: string; label?: string | null; size: number; state: string; browser_download_url: string; updated_at?: string };
type LibraryFile = { id: string; filename: string; label: string; size: number; updatedAt: string; downloadUrl: string };
type SolutionImage = Omit<LibraryFile, "label"> & { url: string };
type Document = SolutionImage & { title: string; subject: string; solutions: SolutionImage[] };
type Catalog = { documents: Document[]; releaseUrl: string };

/** Only published PDFs and their matched handwritten JPGs are served. */
export function createReleaseLibrary(fetcher: typeof fetch = globalThis.fetch.bind(globalThis)) {
  let cached: { catalog: Catalog; expires: number } | undefined;
  let pending: Promise<Catalog> | undefined;
  let apiRetryAt = 0;

  async function publicAssets(): Promise<LibraryFile[]> {
    const response = await fetcher(RELEASE_ASSETS, {
      headers: { Accept: "text/html", "User-Agent": "MathSolver-Document-Library" },
      signal: AbortSignal.timeout(15000)
    });
    if (response.status === 404) return [];
    if (!response.ok) throw new LibraryError(`github_page_http_${response.status}`);
    const html = await response.text();
    const files: LibraryFile[] = [];
    let hasReleaseAsset = false;
    // GitHub's public asset fragment contains one <li> per download. Do not
    // accept arbitrary links from the release notes or an unexpected error page.
    for (const row of html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)) {
      const link = /<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i.exec(row[1]);
      if (!link) continue;
      const download = downloadUrl(decodeHtml(link[1]));
      if (!download) continue;
      hasReleaseAsset = true;
      let filename: string;
      try { filename = decodeURIComponent(download.pathname.slice(DOWNLOAD_PATH.length)); } catch { continue; }
      if (!/\.(pdf|jpe?g)$/i.test(filename) || /[/\\\u0000-\u001f]/.test(filename)) continue;
      const label = decodeHtml(link[2].replace(/<[^>]*>/g, "")).trim();
      const size = />\s*([\d,.]+)\s*(Bytes|B|KB|MB|GB)\s*<\/span>/i.exec(row[1]);
      const unit = size ? ({ bytes: 1, b: 1, kb: 1024, mb: 1048576, gb: 1073741824 }[size[2].toLowerCase()] || 1) : 1;
      const updatedAt = /<relative-time\b[^>]*datetime="([^"]+)"/i.exec(row[1])?.[1] || "";
      files.push(await makeFile(download, filename, label === filename ? "" : label, size ? Math.round(Number(size[1].replace(/,/g, "")) * unit) : 0, updatedAt));
    }
    if (!/<ul\b/i.test(html) || (!hasReleaseAsset && !html.includes(`/${REPOSITORY}/archive/refs/tags/${RELEASE_TAG}.zip`))) throw new LibraryError("invalid_catalog");
    return files;
  }

  async function catalog(): Promise<Catalog> {
    if (cached && cached.expires > Date.now()) return cached.catalog;
    pending ??= (async () => {
      let files: LibraryFile[] = [];
      if (apiRetryAt > Date.now()) {
        files = await publicAssets();
      } else {
        const response = await fetcher(RELEASE_API, {
          headers: { Accept: "application/vnd.github+json", "User-Agent": "MathSolver-Document-Library", "X-GitHub-Api-Version": "2022-11-28" },
          signal: AbortSignal.timeout(15000)
        });
        if (response.status === 403 || response.status === 429) {
          // Shared Cloudflare egress can exhaust GitHub's anonymous REST quota.
          // Honor its backoff while reading the same public release page.
          const resetAt = Number(response.headers.get("X-RateLimit-Reset")) * 1000;
          const retryAfter = Number(response.headers.get("Retry-After")) * 1000;
          apiRetryAt = Math.max(Date.now() + Math.max(retryAfter, 60000), resetAt);
          files = await publicAssets();
        } else if (response.status !== 404) {
          if (!response.ok) throw new LibraryError(`github_http_${response.status}`);
          const release = await response.json() as { draft?: boolean; assets?: ReleaseAsset[] };
          if (!Array.isArray(release.assets)) throw new LibraryError("invalid_catalog");
          if (!release.draft) {
            for (const asset of release.assets) {
              if (!Number.isSafeInteger(asset.id) || asset.id <= 0 || typeof asset.name !== "string" || !/\.(pdf|jpe?g)$/i.test(asset.name) || asset.state !== "uploaded" || !Number.isSafeInteger(asset.size) || asset.size <= 0) continue;
              const download = downloadUrl(asset.browser_download_url);
              if (download) files.push(await makeFile(download, asset.name, asset.label || "", asset.size, asset.updated_at || ""));
            }
          }
        }
      }
      const documents = buildDocuments(files);
      const result = { documents, releaseUrl: RELEASE_URL };
      cached = { catalog: result, expires: Date.now() + (documents.length ? 300000 : 60000) };
      return result;
    })().finally(() => { pending = undefined; });
    return pending;
  }

  return {
    async fetch(request: Request): Promise<Response> {
      const path = new URL(request.url).pathname;
      const fileMatch = /^\/api\/documents\/([a-f0-9]{24})\/file$/.exec(path);
      const imageMatch = /^\/api\/documents\/([a-f0-9]{24})\/solutions\/([a-f0-9]{24})$/.exec(path);
      if (path !== "/api/documents" && !fileMatch && !imageMatch) return json({ error: "Không tìm thấy tài liệu." }, 404);
      if (request.method !== "GET" && request.method !== "HEAD") return json({ error: "Thao tác không được hỗ trợ." }, 405, { Allow: "GET, HEAD" });
      try {
        const data = await catalog();
        if (!fileMatch && !imageMatch) {
          const response = json(data, 200, { "Cache-Control": "public, max-age=60" });
          return request.method === "HEAD" ? new Response(null, { headers: response.headers }) : response;
        }
        const document = data.documents.find(item => item.id === (fileMatch || imageMatch)![1]);
        if (!document) return json({ error: "Tài liệu này chưa có trong thư viện." }, 404);
        const file = imageMatch ? document.solutions.find(item => item.id === imageMatch[2]) : document;
        if (!file) return json({ error: "Ảnh lời giải này không thuộc bài tập đã chọn." }, 404);
        const range = request.headers.get("Range");
        if (range && !/^bytes=(?:\d+-\d*|-\d+)$/.test(range)) return json({ error: "Khoảng trang tải không hợp lệ." }, 416);
        const upstreamHeaders = new Headers();
        for (const name of ["Range", "If-None-Match", "If-Modified-Since"]) {
          const value = request.headers.get(name);
          if (value) upstreamHeaders.set(name, value);
        }
        const upstream = await fetcher(file.downloadUrl, { method: request.method, headers: upstreamHeaders, redirect: "follow", signal: request.signal });
        if (upstream.status === 416) {
          const contentRange = upstream.headers.get("Content-Range");
          return new Response(null, { status: 416, headers: contentRange ? { "Content-Range": contentRange } : {} });
        }
        if (![200, 206, 304].includes(upstream.status)) return json({ error: "Chưa tải được tài liệu. Bạn có thể thử lại hoặc tải bản gốc." }, upstream.status === 404 ? 404 : 503);
        const headers = new Headers({
          "Content-Type": imageMatch ? "image/jpeg" : "application/pdf", "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=3600",
          "Content-Disposition": `inline; filename="document-${file.id}.${imageMatch ? "jpg" : "pdf"}"; filename*=UTF-8''${encodeURIComponent(file.filename).replace(/['()*]/g, character => `%${character.charCodeAt(0).toString(16).toUpperCase()}`)}`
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

function downloadUrl(value: string): URL | undefined {
  let url: URL;
  try { url = new URL(value, "https://github.com"); } catch { return; }
  if (url.protocol !== "https:" || url.hostname !== "github.com" || url.port || url.username || url.password || !url.pathname.startsWith(DOWNLOAD_PATH) || url.search || url.hash) return;
  const filename = url.pathname.slice(DOWNLOAD_PATH.length);
  if (!filename || filename.includes("/")) return;
  return url;
}

async function makeFile(download: URL, filename: string, label: string, size: number, updatedAt: string): Promise<LibraryFile> {
  // Stable IDs keep links usable when different isolates use the API or page.
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(download.href));
  const id = [...new Uint8Array(digest).slice(0, 12)].map(byte => byte.toString(16).padStart(2, "0")).join("");
  return { id, filename, label, size, updatedAt, downloadUrl: download.href };
}

function buildDocuments(files: LibraryFile[]): Document[] {
  const solutions = new Map<string, { file: LibraryFile; order: number }[]>();
  const key = (name: string) => name.normalize("NFC").toLocaleLowerCase("vi");
  for (const file of files) {
    const match = /^(.*?)__loi-giai__(\d{1,5})\.jpe?g$/i.exec(file.filename);
    if (!match || Number(match[2]) < 1) continue;
    const stem = key(match[1]);
    const images = solutions.get(stem) || [];
    images.push({ file, order: Number(match[2]) });
    solutions.set(stem, images);
  }
  return files.filter(file => /\.pdf$/i.test(file.filename)).map(({ label, ...file }) => {
    const name = file.filename.replace(/\.pdf$/i, "");
    const [prefix, ...parts] = name.split("__");
    const subject = parts.length ? SUBJECTS[prefix] || "Tài liệu chung" : "Tài liệu chung";
    const filenameTitle = (parts.length && SUBJECTS[prefix] ? parts.join(" ") : name).replace(/[_-]+/g, " ").trim();
    const images = (solutions.get(key(name)) || []).sort((a, b) => a.order - b.order || a.file.filename.localeCompare(b.file.filename, "vi"));
    return {
      ...file, title: label.trim() || filenameTitle || file.filename, subject, url: `/api/documents/${file.id}/file`,
      solutions: images.map(({ file: { label: _label, ...image } }) => ({ ...image, url: `/api/documents/${file.id}/solutions/${image.id}` }))
    };
  }).sort((a, b) => a.title.localeCompare(b.title, "vi", { numeric: true }));
}

function decodeHtml(value: string): string {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt);/gi, (entity, code: string) => {
    if (code.startsWith("#")) {
      const point = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : entity;
    }
    return ({ amp: "&", quot: '"', apos: "'", lt: "<", gt: ">" }[code.toLowerCase()] || entity);
  });
}

class LibraryError extends Error {
  readonly code: string;
  constructor(code: string) { super(code); this.code = code; }
}

function json(data: unknown, status: number, headers: Record<string, string> = {}): Response {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

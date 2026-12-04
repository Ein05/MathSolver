import { createSolutionGallery } from "./solution-gallery.js?v=20261205-1";

const PDFJS_BASE = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/";
let pdfLibrary;

async function loadPdfLibrary() {
  pdfLibrary ??= (async () => {
    const library = await import(`${PDFJS_BASE}build/pdf.mjs`);
    library.GlobalWorkerOptions.workerSrc = `${PDFJS_BASE}build/pdf.worker.mjs`;
    return library;
  })().catch(error => { pdfLibrary = undefined; throw error; });
  return pdfLibrary;
}

export function createDocumentsView(onSelect) {
  const byId = id => document.getElementById(id);
  const workspace = byId("pdf-workspace");
  const list = byId("pdf-document-list");
  const filters = byId("pdf-filters");
  const search = byId("pdf-search");
  const subject = byId("pdf-subject");
  const catalogStatus = byId("pdf-catalog-status");
  const empty = byId("pdf-library-empty");
  const retryCatalog = byId("pdf-catalog-retry");
  const title = byId("pdf-title");
  const info = byId("pdf-info");
  const download = byId("pdf-download");
  const stage = byId("pdf-stage");
  const pageContainer = byId("pdf-page");
  const feedback = byId("pdf-feedback");
  const retryPdf = byId("pdf-retry");
  const previous = byId("pdf-previous");
  const next = byId("pdf-next");
  const pageInput = byId("pdf-page-number");
  const pageCount = byId("pdf-page-count");
  const zoom = byId("pdf-zoom");
  const pdfPanel = byId("pdf-panel");
  const galleryPanel = byId("solution-gallery");
  const viewSwitch = byId("document-view-switch");
  const solutionsButton = byId("document-solutions-button");
  const pdfButton = byId("document-pdf-button");
  const gallery = createSolutionGallery();
  let catalog;
  let catalogRequest;
  let selected;
  let pdf;
  let loadingTask;
  let pdfLoading = false;
  let renderTask;
  let pageNumber = 1;
  let loadVersion = 0;
  let renderVersion = 0;
  let openVersion = 0;
  let visible = false;
  let rendering = false;
  let resizeTimer;
  let lastStageWidth = 0;
  let renderedWidth = 0;
  let mode = "pdf";

  function showMode(nextMode) {
    mode = nextMode;
    gallery.close();
    pdfPanel.hidden = mode !== "pdf";
    galleryPanel.hidden = mode !== "solutions";
    solutionsButton.setAttribute("aria-pressed", String(mode === "solutions"));
    pdfButton.setAttribute("aria-pressed", String(mode === "pdf"));
    if (mode === "solutions") gallery.open(selected);
    else if (pdf) { if (pageContainer.hidden || (zoom.value === "fit" && renderedWidth !== stage.clientWidth)) void renderPage(true); }
    else if (!pdfLoading) void loadPdf(selected);
  }

  function updateControls() {
    const disabled = !pdf || rendering;
    previous.disabled = disabled || pageNumber <= 1;
    next.disabled = disabled || pageNumber >= pdf.numPages;
    pageInput.disabled = disabled;
    zoom.disabled = !pdf;
    pageInput.value = String(pageNumber);
    pageInput.max = String(pdf?.numPages || 1);
    pageCount.textContent = `/ ${pdf?.numPages || "—"}`;
  }

  function setFeedback(text, failed = false, keepPage = false) {
    const hasPage = keepPage && pageContainer.childElementCount > 0;
    feedback.textContent = text;
    feedback.hidden = hasPage && !failed;
    retryPdf.hidden = !failed || !selected;
    pageContainer.hidden = !hasPage;
    stage.classList.toggle("has-pdf-page", hasPage);
    stage.setAttribute("aria-busy", failed ? "false" : "true");
  }

  function renderList() {
    const focusedId = list.contains(document.activeElement) ? document.activeElement.dataset.documentId : undefined;
    const scrollTop = list.scrollTop;
    const term = normalize(search.value);
    const documents = catalog.documents.filter(item => (!subject.value || item.subject === subject.value) && normalize(`${item.title} ${item.subject} ${item.filename}`).includes(term));
    list.replaceChildren(...documents.map(item => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pdf-document";
      button.classList.toggle("active", item.id === selected?.id);
      button.setAttribute("aria-pressed", String(item.id === selected?.id));
      button.dataset.documentId = item.id;
      const label = document.createElement("strong");
      label.textContent = item.title;
      const detail = document.createElement("span");
      detail.textContent = `${item.subject} · ${fileSize(item.size)}`;
      button.append(label, detail);
      if (item.solutions?.length) {
        const badge = document.createElement("small");
        badge.className = "solution-count";
        badge.textContent = `${item.solutions.length} ảnh lời giải tay`;
        button.append(badge);
      }
      button.addEventListener("click", () => onSelect(item.id));
      return button;
    }));
    if (!documents.length) {
      const message = document.createElement("p");
      message.className = "pdf-no-results";
      message.textContent = "Chưa có tài liệu khớp với tìm kiếm. Bạn thử từ khóa khác nhé.";
      list.append(message);
    }
    list.scrollTop = scrollTop;
    if (focusedId) [...list.querySelectorAll("button")].find(button => button.dataset.documentId === focusedId)?.focus({ preventScroll: true });
  }

  async function loadCatalog() {
    if (catalog) return catalog;
    catalogRequest ??= (async () => {
      catalogStatus.hidden = false;
      catalogStatus.textContent = "Đang tải thư viện tài liệu…";
      retryCatalog.hidden = true;
      const response = await fetch("/api/documents");
      if (!response.ok) throw new Error("Catalog unavailable");
      const data = await response.json();
      if (!Array.isArray(data.documents)) throw new Error("Invalid catalog");
      catalog = data;
      subject.replaceChildren(new Option("Tất cả môn học", ""), ...[...new Set(data.documents.map(item => item.subject))].map(name => new Option(name, name)));
      return data;
    })().finally(() => { catalogRequest = undefined; });
    return catalogRequest;
  }

  async function renderPage(preservePosition = false) {
    if (!pdf || !visible || mode !== "pdf") return;
    const stageWidth = stage.clientWidth;
    if (!stageWidth) return;
    const version = ++renderVersion;
    const currentPdf = pdf;
    const currentPage = pageNumber;
    lastStageWidth = stageWidth;
    clearTimeout(resizeTimer);
    const previousScroll = { top: stage.scrollTop / (pageContainer.offsetHeight || 1), left: stage.scrollLeft / (pageContainer.offsetWidth || 1) };
    renderTask?.cancel();
    rendering = true;
    updateControls();
    setFeedback(`Đang mở trang ${currentPage}…`, false, true);
    try {
      const page = await currentPdf.getPage(currentPage);
      if (version !== renderVersion || !visible) return;
      const original = page.getViewport({ scale: 1 });
      const scale = zoom.value === "fit" ? Math.max(0.1, (stageWidth - 32) / original.width) : Number(zoom.value);
      const viewport = page.getViewport({ scale });
      const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(12000000 / (viewport.width * viewport.height)));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(viewport.width * ratio));
      canvas.height = Math.max(1, Math.floor(viewport.height * ratio));
      canvas.style.width = `${viewport.width}px`;
      canvas.style.height = `${viewport.height}px`;
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", `Trang ${currentPage} của ${selected.title}`);
      const context = canvas.getContext("2d");
      renderTask = page.render({ canvas, canvasContext: context, viewport, transform: ratio === 1 ? null : [ratio, 0, 0, ratio, 0, 0] });
      await renderTask.promise;
      if (version !== renderVersion || !visible) return;
      const contents = [canvas];
      const library = await loadPdfLibrary();
      if (library.TextLayer) {
        const layer = document.createElement("div");
        layer.className = "textLayer";
        layer.style.setProperty("--scale-factor", String(scale));
        layer.style.setProperty("--total-scale-factor", String(scale * (page.userUnit || 1)));
        const text = await page.getTextContent();
        if (version !== renderVersion || !visible) return;
        await new library.TextLayer({ textContentSource: text, container: layer, viewport }).render();
        contents.push(layer);
      }
      if (version !== renderVersion || !visible) return;
      // Keep the current canvas visible until its full replacement is ready.
      pageContainer.style.width = `${viewport.width}px`;
      pageContainer.style.height = `${viewport.height}px`;
      pageContainer.style.setProperty("--scale-factor", String(scale));
      pageContainer.style.setProperty("--total-scale-factor", String(scale * (page.userUnit || 1)));
      pageContainer.replaceChildren(...contents);
      renderedWidth = stageWidth;
      feedback.hidden = true;
      retryPdf.hidden = true;
      pageContainer.hidden = false;
      stage.classList.add("has-pdf-page");
      stage.setAttribute("aria-busy", "false");
      stage.scrollTo({ top: preservePosition ? previousScroll.top * viewport.height : 0, left: preservePosition ? previousScroll.left * viewport.width : 0, behavior: "instant" });
    } catch (error) {
      if (version !== renderVersion || !visible || error.name === "RenderingCancelledException") return;
      setFeedback("Chưa hiển thị được trang PDF. Bạn thử lại hoặc tải bản gốc nhé.", true, true);
    } finally {
      if (version === renderVersion) { rendering = false; updateControls(); }
    }
  }

  async function selectDocument(item) {
    if (selected?.id === item.id) { renderList(); showMode(mode); return; }
    ++loadVersion;
    ++renderVersion;
    renderTask?.cancel();
    destroyTask(loadingTask);
    destroyTask(pdf?.loadingTask);
    pdf = undefined;
    loadingTask = undefined;
    pdfLoading = false;
    rendering = false;
    renderedWidth = 0;
    pageContainer.replaceChildren();
    pageContainer.hidden = true;
    stage.classList.remove("has-pdf-page");
    selected = item;
    gallery.clear();
    pageNumber = 1;
    zoom.value = "fit";
    title.textContent = item.title;
    info.textContent = `${item.subject} · PDF · ${fileSize(item.size)}${item.solutions?.length ? "" : " · Chưa có ảnh lời giải tay"}`;
    download.href = item.downloadUrl;
    download.hidden = false;
    renderList();
    updateControls();
    viewSwitch.hidden = false;
    solutionsButton.disabled = !item.solutions?.length;
    solutionsButton.textContent = item.solutions?.length ? `Lời giải tay (${item.solutions.length})` : "Chưa có lời giải tay";
    showMode(item.solutions?.length ? "solutions" : "pdf");
  }

  async function loadPdf(item) {
    if (!item) return;
    const version = ++loadVersion;
    setFeedback("Đang mở tài liệu…");
    pdfLoading = true;
    try {
      const library = await loadPdfLibrary();
      if (version !== loadVersion || !visible) return;
      const task = library.getDocument({
        url: item.url, cMapUrl: `${PDFJS_BASE}cmaps/`, cMapPacked: true,
        standardFontDataUrl: `${PDFJS_BASE}standard_fonts/`, wasmUrl: `${PDFJS_BASE}wasm/`,
        disableStream: true, disableAutoFetch: true, rangeChunkSize: 262144, enableXfa: false
      });
      loadingTask = task;
      const result = await task.promise;
      if (version !== loadVersion || !visible) { destroyTask(result.loadingTask); return; }
      loadingTask = undefined;
      pdf = result;
      if (mode === "pdf") void renderPage();
    } catch {
      if (version !== loadVersion || !visible) return;
      loadingTask = undefined;
      updateControls();
      setFeedback("Chưa mở được PDF. Bạn thử lại hoặc dùng nút Tải PDF để đọc bản gốc nhé.", true);
    } finally {
      if (version === loadVersion) pdfLoading = false;
    }
  }

  async function open(id) {
    visible = true;
    const version = ++openVersion;
    try {
      const data = await loadCatalog();
      if (!visible || version !== openVersion) return;
      catalogStatus.hidden = true;
      empty.hidden = data.documents.length > 0;
      filters.hidden = data.documents.length === 0;
      workspace.hidden = data.documents.length === 0;
      if (!data.documents.length) return;
      renderList();
      const item = id ? data.documents.find(item => item.id === id) : selected || data.documents[0];
      if (!item) {
        ++loadVersion;
        ++renderVersion;
        renderTask?.cancel();
        destroyTask(loadingTask);
        loadingTask = undefined;
        pdfLoading = false;
        destroyTask(pdf?.loadingTask);
        pdf = undefined;
        selected = undefined;
        gallery.clear();
        galleryPanel.hidden = true;
        pdfPanel.hidden = false;
        viewSwitch.hidden = true;
        rendering = false;
        updateControls();
        renderList();
        download.hidden = true;
        title.textContent = "Tài liệu không còn trong thư viện";
        info.textContent = "Bạn chọn một tài liệu khác ở danh sách bên cạnh nhé.";
        setFeedback("Tài liệu này đã được thay đổi hoặc gỡ xuống.", true);
        return;
      }
      void selectDocument(item);
    } catch {
      if (!visible || version !== openVersion) return;
      catalogStatus.hidden = false;
      catalogStatus.textContent = "Chưa tải được thư viện. Bạn thử lại sau nhé.";
      retryCatalog.hidden = false;
      workspace.hidden = true;
      filters.hidden = true;
      empty.hidden = true;
    }
  }

  search.addEventListener("input", () => { if (catalog) renderList(); });
  subject.addEventListener("change", () => { if (catalog) renderList(); });
  retryCatalog.addEventListener("click", () => { catalog = undefined; void open(selected?.id); });
  retryPdf.addEventListener("click", () => { if (selected) { if (pdf) void renderPage(); else void loadPdf(selected); } });
  solutionsButton.addEventListener("click", () => { if (selected?.solutions?.length) showMode("solutions"); });
  pdfButton.addEventListener("click", () => { if (selected) showMode("pdf"); });
  previous.addEventListener("click", () => { if (pdf && pageNumber > 1) { pageNumber--; void renderPage(); } });
  next.addEventListener("click", () => { if (pdf && pageNumber < pdf.numPages) { pageNumber++; void renderPage(); } });
  pageInput.addEventListener("change", () => {
    if (!pdf) return;
    const value = Number(pageInput.value);
    if (!Number.isInteger(value) || value < 1 || value > pdf.numPages) { pageInput.value = String(pageNumber); return; }
    pageNumber = value;
    void renderPage();
  });
  zoom.addEventListener("change", () => { void renderPage(true); });
  new ResizeObserver(() => {
    const width = stage.clientWidth;
    if (!width || width === lastStageWidth) return;
    lastStageWidth = width;
    clearTimeout(resizeTimer);
    if (visible && mode === "pdf" && pdf && zoom.value === "fit") resizeTimer = setTimeout(() => { void renderPage(true); }, 120);
  }).observe(stage);
  updateControls();
  return {
    open,
    close() {
      visible = false;
      gallery.close();
      ++openVersion;
      ++loadVersion;
      ++renderVersion;
      renderTask?.cancel();
      destroyTask(loadingTask);
      loadingTask = undefined;
      pdfLoading = false;
      rendering = false;
      clearTimeout(resizeTimer);
    }
  };
}

function normalize(value) { return value.toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); }
function fileSize(bytes) { return !bytes ? "Chưa rõ dung lượng" : bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`; }
function destroyTask(task) { if (task && !task.destroyed) void task.destroy().catch(() => {}); }

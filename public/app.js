import { readEvents } from "./stream.js?v=20261203-7";
import { readerHash, parseReaderHash } from "./reader.js?v=20261203-13";
import { createDocumentsView } from "./documents.js?v=20261204-4";

const form = document.querySelector("#ask-form");
const input = document.querySelector("#question");
const homeView = document.querySelector("#home");
const solverView = document.querySelector("#solver");
const subjectsView = document.querySelector("#subjects");
const documentsView = document.querySelector("#documents");
const chatMessages = document.querySelector("#chat-messages");
const chatEmpty = document.querySelector("#chat-empty");
const chatStatus = document.querySelector("#chat-status");
const submit = form.querySelector("button[type=submit]");
const library = document.querySelector("#library");
const libraryTitle = document.querySelector("#library-title");
const libraryDescription = document.querySelector("#library-description");
const libraryLayout = document.querySelector("#library-layout");
const libraryEmpty = document.querySelector("#library-empty");
const documentList = document.querySelector("#document-list");
const documentContent = document.querySelector("#document-content");
const fileInput = document.querySelector("#attachment-input");
const attachmentPreview = document.querySelector("#attachment-preview");
const attachmentThumbnail = document.querySelector("#attachment-thumbnail");
const attachmentFileIcon = document.querySelector("#attachment-file-icon");
const attachmentName = document.querySelector("#attachment-name");
const attachmentMeta = document.querySelector("#attachment-meta");
const attachmentError = document.querySelector("#attachment-error");
const primaryLinks = [...document.querySelectorAll(".primary-link")];
let selectedAttachment = null;
let documentLoadId = 0;
let activeRequest;
let followLatest = true;
let mathReady;
const history = [];
let renderedRoute;
const routeHashes = { home: "#home", subjects: "#subjects", documents: "#documents", solver: "#ai-solver" };

function setActiveNavigation(section) {
  primaryLinks.forEach(link => {
    const active = link.dataset.nav === section;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function showHomeView() {
  documentsView.hidden = true;
  documentLibrary.close();
  subjectsView.hidden = true;
  library.hidden = true;
  solverView.hidden = true;
  homeView.hidden = false;
  document.body.dataset.view = "home";
}

function showSubjectsView(documentRoute) {
  documentsView.hidden = true;
  documentLibrary.close();
  homeView.hidden = true;
  solverView.hidden = true;
  subjectsView.hidden = false;
  document.body.dataset.view = "subjects";
  const activeModule = documentRoute?.moduleId || document.querySelector(".module-tab.active")?.dataset.module || "linear-algebra";
  openModule(activeModule, documentRoute?.file, documentRoute?.section);
}

function showSolverView() {
  documentsView.hidden = true;
  documentLibrary.close();
  subjectsView.hidden = true;
  library.hidden = true;
  homeView.hidden = true;
  solverView.hidden = false;
  document.body.dataset.view = "solver";
}

function showDocumentsView(id) {
  homeView.hidden = true;
  subjectsView.hidden = true;
  library.hidden = true;
  solverView.hidden = true;
  documentsView.hidden = false;
  document.body.dataset.view = "documents";
  void documentLibrary.open(id);
}

function navigate(view) {
  const hash = routeHashes[view];
  if (!hash) return;
  if (window.location.hash !== hash) window.history.pushState(null, "", hash);
  renderRoute();
}

function renderRoute() {
  const routes = { "#home": "home", "#subjects": "subjects", "#library": "subjects", "#documents": "documents", "#ai-solver": "solver", "#solver": "solver" };
  const documentRoute = parseReaderHash(window.location.hash);
  const validDocument = documentRoute && modules[documentRoute.moduleId]?.documents.some(([, file]) => file === documentRoute.file);
  const pdfId = /^#documents\/([1-9]\d{0,15})$/.exec(window.location.hash)?.[1];
  const view = validDocument ? "subjects" : pdfId ? "documents" : routes[window.location.hash] || "home";
  const routeKey = validDocument || pdfId ? window.location.hash : view;
  if (renderedRoute === routeKey) return;
  const previousView = document.body.dataset.view;
  renderedRoute = routeKey;
  if (view === "home") showHomeView();
  if (view === "subjects") showSubjectsView(validDocument ? documentRoute : undefined);
  if (view === "solver") showSolverView();
  if (view === "documents") showDocumentsView(pdfId);
  setActiveNavigation(view);
  document.title = `${{ home: "Trang chủ", subjects: "Các môn học", documents: "Tài liệu", solver: "Giải bài với AI" }[view]} · MathSolver`;
  if (previousView !== view) window.scrollTo({ top: 0, behavior: "instant" });
}

function openReader(moduleId, file, section = "") {
  const hash = readerHash(`/knowledge/${moduleId}/${file}`, section);
  if (!hash || !modules[moduleId]?.documents.some(([, candidate]) => candidate === file)) return;
  if (window.location.hash !== hash) window.history.pushState(null, "", hash);
  renderRoute();
}

const modules = {
  "linear-algebra": {
    title: "Đại số tuyến tính",
    description: "Khám phá vector, ma trận và các phép biến đổi tuyến tính.",
    path: "/knowledge/linear-algebra/",
    documents: [
      ["Vector và hình học", "vector.md"],
      ["Ma trận", "matrix.md"],
      ["Hệ phương trình tuyến tính", "linear-systems.md"],
      ["Không gian vector", "vector-spaces.md"],
      ["Ánh xạ tuyến tính", "linear-maps.md"],
      ["Trị riêng và vector riêng", "eigenvalues.md"]
    ]
  },
  probability: {
    title: "Xác suất thống kê",
    description: "Từ xác suất cơ bản đến các phương pháp suy luận thống kê.",
    path: "/knowledge/probability/",
    documents: [
      ["Xác suất cơ bản", "probability-basics.md"],
      ["Biến ngẫu nhiên", "random-variables.md"],
      ["Kỳ vọng và phương sai", "expectation-variance.md"],
      ["Các phân phối thường gặp", "distributions.md"],
      ["Thống kê mô tả", "descriptive-statistics.md"],
      ["Suy luận thống kê", "statistical-inference.md"]
    ]
  },
  optimization: {
    title: "Tối ưu hóa",
    description: "Tìm hiểu mô hình tối ưu và các phương pháp tìm nghiệm.",
    path: "/knowledge/optimization/",
    documents: [
      ["Nhập môn tối ưu hóa", "optimization-foundations.md"],
      ["Tối ưu một biến", "one-variable.md"],
      ["Tối ưu nhiều biến", "multivariable.md"],
      ["Tối ưu có ràng buộc", "constrained.md"],
      ["Quy hoạch tuyến tính", "linear-programming.md"],
      ["Các phương pháp gradient", "gradient-methods.md"]
    ]
  },
  calculus: {
    title: "Giải tích",
    description: "Khám phá giới hạn, đạo hàm, tích phân và sự hội tụ.",
    path: "/knowledge/calculus/",
    documents: [
      ["Hàm số, giới hạn và liên tục", "limits-continuity.md"],
      ["Đạo hàm", "derivatives.md"],
      ["Ứng dụng của đạo hàm", "derivative-applications.md"],
      ["Nguyên hàm và tích phân", "integrals.md"],
      ["Ứng dụng của tích phân", "integral-applications.md"],
      ["Dãy số và chuỗi", "sequences-series.md"]
    ]
  }
};

document.querySelectorAll(".module-tab").forEach(tab => tab.addEventListener("click", () => {
  const selected = modules[tab.dataset.module];
  if (selected?.documents[0]) openReader(tab.dataset.module, selected.documents[0][1]);
}));

document.querySelectorAll("[data-nav], [data-route]").forEach(link => link.addEventListener("click", event => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(link.dataset.route || link.dataset.nav);
}));

document.querySelector("#library-close").addEventListener("click", () => navigate("home"));
const documentLibrary = createDocumentsView(id => {
  const hash = `#documents/${id}`;
  if (window.location.hash !== hash) window.history.pushState(null, "", hash);
  renderRoute();
});
window.addEventListener("popstate", renderRoute);
window.addEventListener("hashchange", renderRoute);
renderRoute();

function openModule(moduleId, selectedFile, section) {
  const selected = modules[moduleId];
  if (!selected) return;

  library.hidden = false;
  libraryTitle.textContent = selected.title;
  libraryDescription.textContent = selected.description;
  libraryLayout.hidden = selected.documents.length === 0;
  libraryEmpty.hidden = selected.documents.length > 0;

  document.querySelectorAll(".module-tab").forEach(tab => {
    const active = tab.dataset.module === moduleId;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-pressed", String(active));
  });

  const initialFile = selectedFile || selected.documents[0]?.[1];
  if (documentList.dataset.module !== moduleId) {
    const buttons = selected.documents.map(([title, file]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = title;
      button.dataset.file = file;
      button.addEventListener("click", () => openReader(moduleId, file));
      return button;
    });
    documentList.replaceChildren(...buttons);
    documentList.dataset.module = moduleId;
  }
  const button = [...documentList.children].find(item => item.dataset.file === initialFile);
  if (button) loadDocument(selected, initialFile, button, section);
}

async function loadDocument(module, file, button, section) {
  const loadId = ++documentLoadId;
  documentList.querySelectorAll("button").forEach(item => item.classList.toggle("active", item === button));
  // Keep the page height stable while the next document and its formulas load.
  documentContent.style.minHeight = `${documentContent.getBoundingClientRect().height}px`;
  documentContent.className = "document-content loading";
  documentContent.innerHTML = "";

  try {
    const response = await fetch(`${module.path}${file}`);
    if (!response.ok) throw new Error("Không thể tải tài liệu này.");
    const markdown = await response.text();
    if (loadId !== documentLoadId) return;
    documentContent.className = "document-content";
    documentContent.innerHTML = renderMarkdown(markdown);
    await typesetMath(documentContent);
    if (loadId !== documentLoadId) return;
    documentContent.style.minHeight = "";
    if (subjectsView.hidden || !section) return;
    const heading = [...documentContent.querySelectorAll("h2, h3")].find(item => item.textContent.trim() === section.trim());
    if (heading) {
      heading.classList.add("source-heading");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: "start", behavior: "instant" });
    }
  } catch (error) {
    if (loadId !== documentLoadId) return;
    documentContent.style.minHeight = "";
    documentContent.className = "document-content";
    documentContent.innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`;
  }
}

document.querySelector("#attachment-label").addEventListener("keydown", event => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    fileInput.click();
  }
});

fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  if (!file) return;
  clearAttachmentError();

  try {
    selectedAttachment = await prepareAttachment(file);
    attachmentName.textContent = file.name;
    attachmentMeta.textContent = `${formatFileSize(file.size)} · ${selectedAttachment.kind === "image" ? "Ảnh đề bài" : "Tài liệu văn bản"}`;
    const isImage = selectedAttachment.kind === "image";
    attachmentThumbnail.hidden = !isImage;
    attachmentFileIcon.hidden = isImage;
    if (isImage) attachmentThumbnail.src = selectedAttachment.content;
    attachmentPreview.hidden = false;
  } catch (error) {
    clearAttachment();
    showAttachmentError(error.message);
  } finally {
    fileInput.value = "";
  }
});

document.querySelector("#attachment-remove").addEventListener("click", clearAttachment);

async function prepareAttachment(file) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  const isImage = ["image/png", "image/jpeg", "image/webp"].includes(file.type);
  const isText = file.type === "text/plain" || file.type === "text/markdown" || ["txt", "md"].includes(extension);

  if (!isImage && !isText) throw new Error("Chỉ hỗ trợ PNG, JPG, WebP, TXT và Markdown.");
  if (isImage && file.size > 5 * 1024 * 1024) throw new Error("Ảnh cần nhỏ hơn 5 MB.");
  if (isText && file.size > 50 * 1024) throw new Error("Tệp văn bản cần nhỏ hơn 50 KB.");

  return {
    name: file.name.slice(0, 120),
    type: isImage ? file.type : "text/plain",
    kind: isImage ? "image" : "text",
    content: await readFile(file, isImage ? "data-url" : "text")
  };
}

function readFile(file, mode) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Không thể đọc tệp đã chọn."));
    if (mode === "data-url") reader.readAsDataURL(file);
    else reader.readAsText(file, "UTF-8");
  });
}

function clearAttachment() {
  selectedAttachment = null;
  fileInput.value = "";
  attachmentPreview.hidden = true;
  attachmentThumbnail.hidden = true;
  attachmentThumbnail.removeAttribute("src");
  clearAttachmentError();
}

function showAttachmentError(message) {
  attachmentError.textContent = message;
  attachmentError.hidden = false;
}

function clearAttachmentError() {
  attachmentError.textContent = "";
  attachmentError.hidden = true;
}

function formatFileSize(bytes) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

document.querySelectorAll(".suggestions button").forEach(button => button.addEventListener("click", () => {
  if (activeRequest) return;
  input.value = button.dataset.question || button.textContent;
  form.requestSubmit();
}));

input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    if (!activeRequest) form.requestSubmit();
  }
});

chatMessages.addEventListener("scroll", () => {
  followLatest = chatMessages.scrollHeight - chatMessages.scrollTop - chatMessages.clientHeight < 64;
});

document.querySelector("#new-chat").addEventListener("click", () => {
  activeRequest?.abort();
  activeRequest = undefined;
  history.length = 0;
  chatMessages.replaceChildren(chatEmpty);
  chatEmpty.hidden = false;
  followLatest = true;
  input.value = "";
  resizeInput();
  clearAttachment();
  setBusy(false);
  chatStatus.textContent = "Sẵn sàng cùng bạn học toán";
  input.focus({ preventScroll: true });
});

function scrollChat() {
  if (followLatest) chatMessages.scrollTop = chatMessages.scrollHeight;
}

function setBusy(busy) {
  submit.textContent = busy ? "Dừng" : "Gửi";
  submit.classList.toggle("is-stop", busy);
  submit.setAttribute("aria-label", busy ? "Dừng phản hồi" : "Gửi tin nhắn");
  fileInput.disabled = busy;
  document.querySelector("#attachment-label").setAttribute("aria-disabled", String(busy));
  document.querySelectorAll(".suggestions button").forEach(button => { button.disabled = busy; });
}

function addMessage(role, text) {
  const message = document.createElement("section");
  message.className = `chat-message message-${role}`;
  const label = document.createElement("strong");
  label.className = "message-label";
  if (role === "assistant") {
    const avatar = document.createElement("img");
    avatar.src = document.querySelector(".brand-mark").src;
    avatar.alt = "";
    avatar.width = 21;
    avatar.height = 21;
    label.append(avatar, document.createTextNode("MathSolver"));
  } else {
    label.textContent = "Bạn";
  }
  const content = document.createElement("div");
  content.className = role === "user" ? "message-content" : "message-content answer-card";
  content.textContent = text;
  message.append(label, content);
  const sources = document.createElement("div");
  sources.className = "source-list";
  const note = document.createElement("p");
  note.className = "message-note";
  note.hidden = true;
  if (role === "assistant") message.append(sources, note);
  chatMessages.append(message);
  scrollChat();
  return { message, content, sources, note };
}

function showSources(container, sources = []) {
  container.replaceChildren();
  for (const [index, source] of sources.entries()) {
    if (typeof source.url !== "string") continue;
    const hash = readerHash(source.url, typeof source.section === "string" ? source.section : "");
    const route = hash && parseReaderHash(hash);
    if (!route || !modules[route.moduleId]?.documents.some(([, file]) => file === route.file)) continue;
    const link = document.createElement("a");
    link.href = hash;
    link.textContent = `[${index + 1}] ${source.title} · ${source.section}`;
    link.addEventListener("click", event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openReader(route.moduleId, route.file, route.section);
    });
    container.append(link);
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (activeRequest) { activeRequest.abort(); return; }
  const question = input.value.trim();
  if (!question && !selectedAttachment) {
    showAttachmentError("Hãy nhập câu hỏi hoặc đính kèm một tệp đề bài.");
    input.focus();
    return;
  }
  clearAttachmentError();
  const attachment = selectedAttachment;
  const displayQuestion = [question, attachment ? `Tệp: ${attachment.name}` : ""].filter(Boolean).join("\n");
  const previousMessages = history.slice(-6).map(message => ({ ...message, content: message.content.slice(0, 1800) }));
  const controller = new AbortController();
  activeRequest = controller;
  chatEmpty.hidden = true;
  followLatest = true;
  addMessage("user", displayQuestion);
  const reply = addMessage("assistant", "Đang chuẩn bị hướng dẫn…");
  reply.content.setAttribute("aria-busy", "true");
  reply.message.classList.add("is-pending");
  input.value = "";
  resizeInput();
  clearAttachment();
  setBusy(true);
  chatStatus.textContent = attachment?.kind === "image" ? "Đang đọc ảnh đề bài…" : "Đang tìm tài liệu…";
  let answer = "";
  let completed = false;
  let finalResult;
  let paintTimer;
  const paint = () => {
    paintTimer = undefined;
    reply.message.classList.remove("is-pending");
    reply.content.classList.add("is-streaming");
    reply.content.textContent = answer;
    scrollChat();
  };
  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "text/event-stream" },
      body: JSON.stringify({ question, attachment, history: previousMessages }),
      signal: controller.signal
    });
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Không thể tạo hướng dẫn lúc này.");
    }
    if (response.headers.get("Content-Type")?.includes("text/event-stream")) {
      if (!response.body) throw new Error("Không nhận được phản hồi.");
      for await (const event of readEvents(response.body, controller.signal)) {
        const data = JSON.parse(event.data);
        if (event.event === "error") throw new Error(data.error || "Kết nối bị gián đoạn.");
        if (event.event === "status") {
          chatStatus.textContent = data.text;
          if (!answer) reply.content.textContent = data.text;
        }
        if (event.event === "sources") showSources(reply.sources, data);
        if (event.event === "delta") {
          answer += data.text;
          chatStatus.textContent = "Đang trả lời…";
          if (!paintTimer) paintTimer = window.setTimeout(paint, 50);
        }
        if (event.event === "done") { finalResult = data; completed = true; break; }
      }
      if (!completed) throw new Error("Kết nối bị gián đoạn trước khi hoàn tất phản hồi.");
    } else {
      finalResult = await response.json();
      completed = true;
    }
    controller.signal.throwIfAborted();
    answer = finalResult.answer || answer;
    showSources(reply.sources, finalResult.sources);
    if (finalResult.interrupted) {
      reply.note.textContent = "Phản hồi chưa hoàn tất do kết nối AI bị gián đoạn. Bạn có thể gửi lại câu hỏi.";
      reply.note.hidden = false;
    } else {
      if (finalResult.limited) {
        reply.note.textContent = finalResult.limitedReason === "quota"
          ? "AI đã hết lượt phục vụ · Bạn vẫn có thể học theo gợi ý từ tài liệu."
          : finalResult.limitedReason === "capacity"
            ? "AI đang bận · Mình dùng gợi ý từ tài liệu để bạn tiếp tục."
            : "Gợi ý từ tài liệu · AI đang tạm gián đoạn.";
        reply.note.hidden = false;
      }
      const attachmentText = typeof finalResult.attachmentText === "string" ? finalResult.attachmentText : attachment?.kind === "text" ? attachment.content : "";
      const userContent = attachmentText ? `${question}\nĐề bài từ tệp: ${attachmentText.slice(0, 1800)}`.trim() : displayQuestion;
      history.push({ role: "user", content: userContent }, { role: "assistant", content: answer });
      if (history.length > 6) history.splice(0, history.length - 6);
    }
    if (activeRequest === controller) chatStatus.textContent = finalResult.interrupted ? "Phản hồi bị gián đoạn" : finalResult.limited ? "Đang dùng gợi ý từ tài liệu" : "Đã trả lời · Bạn có thể hỏi tiếp";
  } catch (error) {
    const stopped = controller.signal.aborted;
    reply.note.textContent = stopped ? "Đã dừng phản hồi."
      : error instanceof SyntaxError ? "Phản hồi chưa hợp lệ. Hãy thử gửi lại câu hỏi."
      : error instanceof TypeError ? "Không thể kết nối lúc này. Hãy kiểm tra mạng và thử gửi lại."
      : error.message;
    reply.note.hidden = false;
    if (!answer) answer = stopped ? "Bạn có thể gửi một câu hỏi khác khi sẵn sàng." : "Chưa thể nhận hướng dẫn. Hãy thử gửi lại câu hỏi.";
    if (activeRequest === controller) chatStatus.textContent = stopped ? "Đã dừng" : "Chưa thể trả lời";
  } finally {
    window.clearTimeout(paintTimer);
    reply.message.classList.remove("is-pending");
    reply.content.classList.remove("is-streaming");
    reply.content.innerHTML = renderMarkdown(answer);
    reply.content.setAttribute("aria-busy", "false");
    scrollChat();
    void typesetMath(reply.content).then(scrollChat);
    if (activeRequest === controller) { activeRequest = undefined; setBusy(false); }
  }
});

function resizeInput() {
  input.style.height = "auto";
  const style = window.getComputedStyle(input);
  input.style.height = `${Math.min(Math.max(input.scrollHeight, parseFloat(style.minHeight)), parseFloat(style.maxHeight))}px`;
}

input.addEventListener("input", resizeInput);

async function typesetMath(element) {
  if (!/[\$]|\\\(|\\\[/.test(element.textContent)) return;
  try {
    if (!window.MathJax?.typesetPromise) {
      mathReady ??= new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js";
        script.async = true;
        script.onload = resolve;
        script.onerror = () => { script.remove(); mathReady = undefined; reject(new Error("Math renderer unavailable")); };
        document.head.append(script);
      });
      await mathReady;
    }
    await window.MathJax?.startup?.promise;
    if (element.isConnected) await window.MathJax?.typesetPromise?.([element]);
  } catch {
    // A failed CDN request must not prevent reading or sending messages.
  }
}

function renderMarkdown(markdown) {
  const safe = escapeHtml(markdown).replace(/\$\$([\s\S]+?)\$\$/g, (_, math) => `§§${btoa(unescape(encodeURIComponent(math)))}§§`);
  const html = safe
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^&gt; (.+)$/gm, "<blockquote>$1</blockquote>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`(.+?)`/g, "<code>$1</code>")
    .replace(/^[-*] (.+)$/gm, "<li>$1</li>")
    .split(/\n{2,}/).map(block => block.startsWith("<h") || block.startsWith("<blockquote") ? block : block.includes("<li>") ? `<ul>${block}</ul>` : `<p>${block.replace(/\n/g, "<br>")}</p>`).join("");
  return html.replace(/§§(.+?)§§/g, (_, value) => `$$${decodeURIComponent(escape(atob(value)))}$$`);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]);
}

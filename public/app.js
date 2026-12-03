const form = document.querySelector("#ask-form");
const input = document.querySelector("#question");
const hero = document.querySelector("#home");
const subjectsView = document.querySelector("#subjects");
const answerSection = document.querySelector("#answer-section");
const answerBox = document.querySelector("#answer");
const sourceBox = document.querySelector("#sources");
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

function setActiveNavigation(section) {
  primaryLinks.forEach(link => {
    const active = link.dataset.nav === section;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function showHomeView() {
  subjectsView.hidden = true;
  library.hidden = true;
  answerSection.hidden = true;
  hero.hidden = false;
  updateHero("home");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showSubjectsView() {
  hero.hidden = true;
  answerSection.hidden = true;
  subjectsView.hidden = false;
  document.body.dataset.view = "subjects";
  const activeModule = document.querySelector(".module-tab.active")?.dataset.module || "linear-algebra";
  openModule(activeModule);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showSolverView() {
  subjectsView.hidden = true;
  library.hidden = true;
  answerSection.hidden = true;
  hero.hidden = false;
  updateHero("solver");
  form.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => {
    if (!hero.hidden && document.body.dataset.view === "solver") input.focus({ preventScroll: true });
  }, 450);
}

function updateHero(view) {
  document.body.dataset.view = view;
  const solver = view === "solver";
  document.querySelector("#hero-eyebrow").textContent = solver ? "Cùng gỡ một bài toán" : "Một góc nhỏ để hiểu toán";
  document.querySelector("#hero-title").innerHTML = solver
    ? "Bạn đưa đề bài.<br><em>Mình cùng tìm cách giải.</em>"
    : "Đừng chỉ tìm đáp án.<br><em>Hãy hiểu vì sao.</em>";
  document.querySelector("#hero-description").textContent = solver
    ? "Nhập câu hỏi hoặc gửi ảnh đề bài để nhận hướng dẫn từng bước, kèm tài liệu tham khảo."
    : "Từ một câu hỏi nhỏ đến một khái niệm khó. Cùng tìm cách hiểu, từng bước một.";
}

const modules = {
  "linear-algebra": {
    title: "Đại số tuyến tính",
    description: "6 chuyên đề từ vector, ma trận đến trị riêng.",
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
    description: "6 chuyên đề từ xác suất cơ bản đến suy luận thống kê.",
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
    description: "6 chuyên đề từ mô hình tối ưu đến các phương pháp gradient.",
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
    description: "6 chuyên đề từ giới hạn, đạo hàm đến tích phân và chuỗi.",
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
  setActiveNavigation("subjects");
  openModule(tab.dataset.module);
}));

primaryLinks.forEach(link => link.addEventListener("click", event => {
  const destination = link.dataset.nav;
  setActiveNavigation(destination);

  if (destination === "home") {
    event.preventDefault();
    showHomeView();
  }

  if (destination === "subjects") {
    event.preventDefault();
    showSubjectsView();
  }

  if (destination === "solver") {
    event.preventDefault();
    showSolverView();
  }
}));

document.querySelector(".sidebar .brand").addEventListener("click", event => {
  event.preventDefault();
  setActiveNavigation("home");
  showHomeView();
});

document.querySelector("#library-close").addEventListener("click", () => {
  setActiveNavigation("home");
  showHomeView();
});

function openModule(moduleId) {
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

  documentList.innerHTML = "";
  selected.documents.forEach(([title, file], index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = title;
    button.addEventListener("click", () => loadDocument(selected, file, button));
    documentList.append(button);
    if (index === 0) loadDocument(selected, file, button);
  });
}

async function loadDocument(module, file, button) {
  const loadId = ++documentLoadId;
  documentList.querySelectorAll("button").forEach(item => item.classList.toggle("active", item === button));
  documentContent.className = "document-content loading";
  documentContent.innerHTML = "";

  try {
    const response = await fetch(`${module.path}${file}`);
    if (!response.ok) throw new Error("Không thể tải tài liệu này.");
    const markdown = await response.text();
    if (loadId !== documentLoadId) return;
    documentContent.className = "document-content";
    documentContent.innerHTML = renderMarkdown(markdown);
    window.MathJax?.typesetPromise?.([documentContent]);
  } catch (error) {
    if (loadId !== documentLoadId) return;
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
  input.value = button.textContent;
  form.requestSubmit();
}));

input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); form.requestSubmit(); }
});

document.querySelector("#ask-another").addEventListener("click", () => {
  setActiveNavigation("solver");
  window.scrollTo({ top: 0, behavior: "smooth" });
  input.focus();
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  setActiveNavigation("solver");
  const question = input.value.trim();
  if (!question && !selectedAttachment) {
    showAttachmentError("Hãy nhập câu hỏi hoặc đính kèm một tệp đề bài.");
    input.focus();
    return;
  }
  if (question && question.length < 3) {
    showAttachmentError("Câu hỏi cần ít nhất 3 ký tự.");
    input.focus();
    return;
  }
  clearAttachmentError();
  document.querySelector("#answer-question").textContent = question || `Bài toán trong ${selectedAttachment.name}`;
  answerSection.hidden = false;
  answerBox.className = "answer-card loading";
  answerBox.innerHTML = "";
  sourceBox.innerHTML = "";
  submit.disabled = true;
  submit.textContent = selectedAttachment ? "Đang đọc tệp…" : "Đang tìm tài liệu…";
  answerSection.scrollIntoView({ behavior: "smooth", block: "start" });

  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, attachment: selectedAttachment })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Có lỗi xảy ra.");
    answerBox.className = "answer-card";
    answerBox.innerHTML = renderMarkdown(data.answer);
    sourceBox.innerHTML = data.sources.map(source => `<a href="${escapeHtml(source.url)}" target="_blank" rel="noreferrer">${escapeHtml(source.title)} · ${escapeHtml(source.section)}</a>`).join("") || "<span>Chưa có nguồn phù hợp.</span>";
    window.MathJax?.typesetPromise?.([answerBox]);
  } catch (error) {
    answerBox.className = "answer-card";
    answerBox.innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`;
  } finally {
    submit.disabled = false;
    submit.textContent = "Giải thích cho mình";
  }
});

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

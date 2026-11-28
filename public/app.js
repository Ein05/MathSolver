const form = document.querySelector("#ask-form");
const input = document.querySelector("#question");
const answerSection = document.querySelector("#answer-section");
const answerBox = document.querySelector("#answer");
const sourceBox = document.querySelector("#sources");
const submit = form.querySelector("button[type=submit]");

document.querySelectorAll(".suggestions button").forEach(button => button.addEventListener("click", () => {
  input.value = button.textContent;
  form.requestSubmit();
}));

input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); form.requestSubmit(); }
});

document.querySelector("#ask-another").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  input.focus();
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const question = input.value.trim();
  if (!question) return;
  document.querySelector("#answer-question").textContent = question;
  answerSection.hidden = false;
  answerBox.className = "answer-card loading";
  answerBox.innerHTML = "";
  sourceBox.innerHTML = "";
  submit.disabled = true;
  submit.textContent = "Đang tìm tài liệu…";
  answerSection.scrollIntoView({ behavior: "smooth", block: "start" });

  try {
    const response = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question }) });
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

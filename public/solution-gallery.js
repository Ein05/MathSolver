export function createSolutionGallery() {
  const byId = id => document.getElementById(id);
  const gallery = byId("solution-gallery");
  const dialog = byId("solution-dialog");
  const title = byId("solution-dialog-title");
  const counter = byId("solution-dialog-counter");
  const viewport = byId("solution-dialog-viewport");
  const image = byId("solution-dialog-image");
  const feedback = byId("solution-dialog-feedback");
  const retry = byId("solution-dialog-retry");
  const zoom = byId("solution-dialog-zoom");
  const previous = byId("solution-dialog-previous");
  const next = byId("solution-dialog-next");
  const download = byId("solution-dialog-download");
  let selected;
  let images = [];
  let index = 0;

  function sizeImage() {
    image.style.width = zoom.value === "fit" ? "100%" : `${Math.round(image.naturalWidth * Number(zoom.value))}px`;
    image.style.maxWidth = zoom.value === "fit" ? "100%" : "none";
  }

  function loadImage(reload = false) {
    const item = images[index];
    if (!item) return;
    title.textContent = selected.title;
    counter.textContent = `Ảnh ${index + 1} / ${images.length} · Lời giải tay`;
    previous.disabled = index === 0;
    next.disabled = index === images.length - 1;
    download.href = item.downloadUrl;
    feedback.textContent = "Đang tải ảnh lời giải…";
    feedback.hidden = false;
    retry.hidden = true;
    image.hidden = true;
    image.alt = `Lời giải tay của ${selected.title}, ảnh ${index + 1}`;
    viewport.setAttribute("aria-busy", "true");
    zoom.value = "fit";
    image.src = item.url + (reload ? `?retry=${Date.now()}` : "");
    viewport.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }

  function openImage(position) {
    index = position;
    loadImage();
    if (!dialog.open) dialog.showModal();
  }

  image.addEventListener("load", () => {
    sizeImage();
    image.hidden = false;
    feedback.hidden = true;
    viewport.setAttribute("aria-busy", "false");
  });
  image.addEventListener("error", () => {
    feedback.textContent = "Chưa tải được ảnh. Bạn thử lại hoặc tải ảnh gốc nhé.";
    feedback.hidden = false;
    image.hidden = true;
    retry.hidden = false;
    viewport.setAttribute("aria-busy", "false");
  });
  retry.addEventListener("click", () => loadImage(true));
  zoom.addEventListener("change", sizeImage);
  previous.addEventListener("click", () => { if (index > 0) openImage(index - 1); });
  next.addEventListener("click", () => { if (index + 1 < images.length) openImage(index + 1); });
  byId("solution-dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("keydown", event => {
    if (["SELECT", "INPUT"].includes(event.target.tagName)) return;
    if (event.key === "ArrowLeft" && index > 0) { event.preventDefault(); openImage(index - 1); }
    if (event.key === "ArrowRight" && index + 1 < images.length) { event.preventDefault(); openImage(index + 1); }
  });

  return {
    open(item) {
      if (selected?.id === item.id) return;
      if (dialog.open) dialog.close();
      selected = item;
      images = item.solutions || [];
      const note = document.createElement("p");
      note.className = "solution-gallery-note";
      note.textContent = `${images.length} ảnh lời giải tay · Bấm vào ảnh để phóng to`;
      const cards = images.map((item, position) => {
        const figure = document.createElement("figure");
        figure.className = "solution-card";
        const caption = document.createElement("figcaption");
        caption.textContent = `Ảnh ${position + 1}`;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "solution-image-button";
        button.setAttribute("aria-label", `Phóng to ảnh ${position + 1} lời giải tay của ${selected.title}`);
        button.setAttribute("aria-haspopup", "dialog");
        const photo = document.createElement("img");
        photo.alt = `Lời giải tay của ${selected.title}, ảnh ${position + 1}`;
        photo.loading = position === 0 ? "eager" : "lazy";
        photo.decoding = "async";
        const status = document.createElement("p");
        status.className = "solution-image-status";
        status.textContent = "Đang tải ảnh lời giải…";
        const reload = document.createElement("button");
        reload.type = "button";
        reload.className = "quiet-button";
        reload.textContent = "Thử tải lại";
        reload.hidden = true;
        photo.addEventListener("load", () => { status.hidden = true; reload.hidden = true; photo.hidden = false; });
        photo.addEventListener("error", () => { status.textContent = "Chưa tải được ảnh lời giải."; status.hidden = false; photo.hidden = true; reload.hidden = false; });
        reload.addEventListener("click", () => { status.textContent = "Đang tải lại ảnh…"; reload.hidden = true; photo.src = `${item.url}?retry=${Date.now()}`; });
        photo.src = item.url;
        button.append(photo);
        button.addEventListener("click", () => openImage(position));
        figure.append(caption, button, status, reload);
        return figure;
      });
      gallery.replaceChildren(note, ...cards);
      gallery.scrollTop = 0;
    },
    close() { if (dialog.open) dialog.close(); },
    clear() { if (dialog.open) dialog.close(); selected = undefined; images = []; gallery.replaceChildren(); }
  };
}

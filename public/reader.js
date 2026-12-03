/**
 * Build a local reader link while rejecting external URLs and path traversal.
 * @param {string} path
 * @param {string} [section]
 */
export function readerHash(path, section = "") {
  const match = /^\/knowledge\/([a-z0-9-]+)\/([a-z0-9-]+\.md)$/.exec(path);
  if (!match) return null;
  return `#subjects/${match[1]}/${match[2]}${section ? `?section=${encodeURIComponent(section)}` : ""}`;
}

/** @param {string} hash */
export function parseReaderHash(hash) {
  const match = /^#subjects\/([a-z0-9-]+)\/([a-z0-9-]+\.md)(?:\?(.*))?$/.exec(hash);
  if (!match) return null;
  return { moduleId: match[1], file: match[2], section: new URLSearchParams(match[3] || "").get("section") || "" };
}

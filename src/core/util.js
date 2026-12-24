/* Kleine, allgemeine Helfer ohne Fachlogik. */

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

export function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[char]));
}

export function attr(value) {
  return esc(value).replace(/`/g, "&#96;");
}

export function uid(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function clamp(number, min, max) {
  return Math.min(max, Math.max(min, Number(number) || 0));
}

export function debounce(fn, wait = 180) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

export function groupBy(list, keyFn) {
  return list.reduce((groups, item) => {
    const key = keyFn(item);
    (groups[key] ||= []).push(item);
    return groups;
  }, {});
}

export function sortBy(list, keyFn, direction = 1) {
  return list.slice().sort((a, b) => {
    const av = keyFn(a);
    const bv = keyFn(b);
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    return (av > bv ? 1 : av < bv ? -1 : 0) * direction;
  });
}

export function sum(list, keyFn = (x) => x) {
  return list.reduce((total, item) => total + (Number(keyFn(item)) || 0), 0);
}

export function unique(list) {
  return [...new Set(list)];
}

export function initials(name) {
  return String(name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function colorFor(seed) {
  const palette = ["#bf3a1f", "#3f7a55", "#3b6b98", "#6b4f9e", "#c98a1e", "#8b5e3c", "#2f7d7a", "#a3405c"];
  let hash = 0;
  for (const char of String(seed || "")) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return palette[hash % palette.length];
}

export function parseList(value, separator = ",") {
  return String(value || "")
    .split(separator)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function formValues(form) {
  const values = {};
  new FormData(form).forEach((value, key) => {
    if (key.endsWith("[]")) {
      const clean = key.slice(0, -2);
      (values[clean] ||= []).push(value);
    } else if (values[key] !== undefined) {
      values[key] = [].concat(values[key], value);
    } else {
      values[key] = value;
    }
  });
  return values;
}

export function checkedValues(form, name) {
  return $$(`input[name="${name}"]:checked`, form).map((input) => input.value);
}

export function downloadFile(filename, content, type = "application/json") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function fileSize(bytes) {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function highlight(text, query) {
  const source = String(text || "");
  if (!query || query.length < 2) return esc(source);
  const regex = new RegExp(`(${escapeRegExp(query)})`, "i");
  return source.split(regex).map((part, index) => (index % 2 === 1 ? `<mark>${esc(part)}</mark>` : esc(part))).join("");
}

export function csvCell(value) {
  const text = value == null ? "" : String(value);
  return /[";\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows) {
  return "\uFEFF" + rows.map((row) => row.map(csvCell).join(";")).join("\r\n");
}

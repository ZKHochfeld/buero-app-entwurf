/* Kleine Meldungen mit optionalem „Rückgängig“. */

import { icon } from "../ui/icons.js";

export function toast(message, { tone = "", iconName = "check", undoId = null, duration = 4200 } = {}) {
  const root = document.getElementById("toast-root");
  if (!root) return;
  const element = document.createElement("div");
  element.className = `toast ${tone}`;
  element.setAttribute("role", tone === "crit" ? "alert" : "status");
  element.innerHTML = `${icon(iconName)}
    <span class="toast-text">${message}</span>
    ${undoId ? `<button type="button" data-action="undo" data-id="${undoId}">Rückgängig</button>` : ""}
    <button type="button" class="toast-close" aria-label="Meldung schließen">${icon("close")}</button>`;
  element.querySelector(".toast-close")?.addEventListener("click", () => element.remove());
  root.appendChild(element);
  const timer = setTimeout(() => element.remove(), duration);
  element.addEventListener("mouseenter", () => clearTimeout(timer), { once: true });
  return element;
}

export function clearToasts() {
  const root = document.getElementById("toast-root");
  if (root) root.innerHTML = "";
}

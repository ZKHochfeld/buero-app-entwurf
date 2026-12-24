/* Modale und Bestätigungsdialoge. Direktes DOM, damit ein Modal nicht die
   gesamte Seite neu zeichnet (Formulareingaben bleiben erhalten). */

import { icon } from "../ui/icons.js";
import { esc, attr } from "./util.js";

let active = null;
let confirmResolver = null;

export function showModal({
  title, subtitle = "", body = "", footer = "", size = "",
  labelledBy = "modal-title", onMount = null, onClose = null,
}) {
  const opener = document.activeElement;
  closeModal();
  const root = document.getElementById("modal-root");
  if (!root) return null;
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.dataset.modalBackdrop = "1";
  backdrop.innerHTML = `<div class="modal ${size}" role="dialog" aria-modal="true" aria-labelledby="${attr(labelledBy)}">
    <div class="modal-head">
      <div>
        <h2 id="${attr(labelledBy)}">${esc(title)}</h2>
        ${subtitle ? `<p>${subtitle}</p>` : ""}
      </div>
      <button type="button" class="icon-btn modal-close" data-action="modal-close" aria-label="Fenster schließen">${icon("close")}</button>
    </div>
    <div class="modal-body">${body}</div>
    ${footer ? `<div class="modal-foot">${footer}</div>` : ""}
  </div>`;
  root.appendChild(backdrop);
  document.body.classList.add("modal-open");
  active = { backdrop, onClose, opener };

  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) closeModal();
  });
  document.addEventListener("keydown", onKeydown);
  if (typeof onMount === "function") onMount(backdrop);

  requestAnimationFrame(() => {
    const focusTarget = backdrop.querySelector(".modal-body input:not([type=hidden])")
      || backdrop.querySelector(".modal-body select, .modal-body textarea, .modal-body button")
      || backdrop.querySelector(".modal-foot button")
      || backdrop.querySelector(".modal-head button");
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  });
  return backdrop;
}

function onKeydown(event) {
  if (!active) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeModal();
    return;
  }
  if (event.key === "Tab") {
    const focusable = [...active.backdrop.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((element) => element.offsetWidth > 0 || element.offsetHeight > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

export function closeModal() {
  if (!active) return;
  const { backdrop, onClose, opener } = active;
  document.removeEventListener("keydown", onKeydown);
  backdrop.remove();
  document.body.classList.remove("modal-open");
  active = null;
  if (confirmResolver) {
    const resolve = confirmResolver;
    confirmResolver = null;
    resolve(false);
  }
  if (typeof onClose === "function") onClose();
  if (opener && opener.isConnected && typeof opener.focus === "function") {
    opener.focus({ preventScroll: true });
  }
}

export function isModalOpen() {
  return Boolean(active);
}

export function confirmDialog({
  title = "Sicher?",
  message = "",
  details = "",
  confirmLabel = "Bestätigen",
  cancelLabel = "Abbrechen",
  tone = "primary",
  iconName = "alert",
} = {}) {
  return new Promise((resolve) => {
    const footer = `<button type="button" class="btn btn-ghost" data-modal-cancel="1">${esc(cancelLabel)}</button>
      <button type="button" class="btn ${tone === "danger" ? "btn-danger" : "btn-primary"}" data-modal-confirm="1">${esc(confirmLabel)}</button>`;
    const backdrop = showModal({
      title,
      size: "narrow",
      body: `<div class="notice ${tone === "danger" ? "crit" : "warn"}">${icon(iconName)}<div><strong>${esc(message)}</strong>${details ? `<div class="small" style="margin-top:4px">${details}</div>` : ""}</div></div>`,
      footer,
      onClose: () => {
        if (confirmResolver) {
          const done = confirmResolver;
          confirmResolver = null;
          done(false);
        }
      },
    });
    if (!backdrop) return;
    confirmResolver = resolve;
    backdrop.querySelector("[data-modal-confirm]")?.addEventListener("click", () => {
      const done = confirmResolver;
      confirmResolver = null;
      closeModal();
      done?.(true);
    });
    backdrop.querySelector("[data-modal-cancel]")?.addEventListener("click", () => {
      const done = confirmResolver;
      confirmResolver = null;
      closeModal();
      done?.(false);
    });
  });
}

export function alertDialog({ title = "Hinweis", message = "", tone = "info", iconName = "info" } = {}) {
  return new Promise((resolve) => {
    showModal({
      title,
      size: "narrow",
      body: `<div class="notice ${tone}">${icon(iconName)}<div>${message}</div></div>`,
      footer: `<button type="button" class="btn btn-primary" data-modal-alert-ok="1">Okay</button>`,
      onMount: (backdrop) => {
        backdrop.querySelector("[data-modal-alert-ok]")?.addEventListener("click", () => {
          closeModal();
          resolve(true);
        });
      },
      onClose: () => resolve(false),
    });
  });
}

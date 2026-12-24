/* Nachrichten: Eingang, Detail, Bestätigung und Schreiben. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { can, canSeeMessage } from "../../core/permissions.js";
import { formatDate, formatDateLong, formatTimestamp, todayISO, addDays } from "../../core/format.js";
import {
  avatar, emptyState, notice, field, textareaField, checkboxField, personOptions,
  areaName, personName, sectionHead,
} from "../../ui/components.js";
import { forbiddenPage, notFoundPage } from "../shared.js";
import { showModal } from "../../core/modal.js";

function recipients(message) {
  const parts = [];
  if (message.audience.all) parts.push("Alle");
  (message.audience.areaIds || []).forEach((areaId) => parts.push(areaName(areaId)));
  (message.audience.personIds || []).forEach((personId) => parts.push(personName(personId)));
  return parts.join(", ") || "niemand";
}

function isUnread(message, person) {
  return !(message.readBy || []).includes(person.id);
}

function needsAck(message, person) {
  return message.requiresAck && !(message.ackedBy || []).includes(person.id);
}

export function renderMessages() {
  const person = user();
  if (!can("messages.view", { person })) return forbiddenPage("Nachrichten nicht sichtbar");
  const messages = store.db.messages
    .filter((message) => canSeeMessage(message, person))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const unread = messages.filter((message) => isUnread(message, person));
  const ack = messages.filter((message) => needsAck(message, person));

  return {
    html: `<div class="page">
      <header class="page-header"><div><div class="page-kicker">Nachrichten</div><h1>Post für dich</h1><p>An alle, an einen Bereich oder an einzelne Personen. Wichtige Nachrichten lassen sich bestätigen.</p></div><div class="page-actions"><button type="button" class="btn btn-primary" data-action="compose-message">${icon("send")}Nachricht</button></div></header>
      ${ack.length ? notice(`<strong>${ack.length} Nachricht${ack.length === 1 ? "" : "en"} zu bestätigen.</strong> Bitte lesen und mit „Gelesen“ bestätigen.`, "warn", "mail") : ""}
      <div class="split">
        <section class="card card-pad">
          <div class="card-head"><h2>An dich</h2><span class="chip">${messages.length}</span></div>
          ${messages.length ? messages.map((message) => `<a class="message-row ${isUnread(message, person) ? "unread" : ""}" href="#/messages/${attr(message.id)}" style="text-decoration:none;color:inherit">
            ${isUnread(message, person) ? `<span class="unread-dot"></span>` : ""}
            <div class="main"><div class="subject">${esc(message.subject)}</div><div class="sub">von ${esc(personName(message.fromId))} · ${esc(formatDate(message.createdAt.slice(0, 10)))} · an ${esc(recipients(message))}</div></div>
            <div class="row">${message.requiresAck ? (needsAck(message, person) ? `<span class="chip warn">bestätigen</span>` : `<span class="chip ok">bestätigt</span>`) : ""}${isUnread(message, person) ? `<span class="chip brand">neu</span>` : ""}</div>
          </a>`).join("") : emptyState("mail", "Keine Nachrichten", "Sobald jemand etwas teilt, erscheint es hier.")}
        </section>
        <div class="stack">
          <section class="card card-pad"><h2 style="margin-bottom:8px">Ungelesen</h2><p class="stat-value sm">${unread.length}</p><p class="small muted">Nachrichten, die du noch nicht geöffnet hast.</p></section>
          <section class="card card-pad"><h2 style="margin-bottom:8px">Zu bestätigen</h2><p class="stat-value sm">${ack.length}</p><p class="small muted">Nachrichten mit Lesebestätigung.</p></section>
        </div>
      </div>
    </div>`,
    title: "Nachrichten",
    crumbs: [{ label: "Nachrichten" }],
  };
}

export function renderMessage({ params = {} } = {}) {
  const person = user();
  const message = store.db.messages.find((entry) => entry.id === params.id);
  if (!message) return notFoundPage("Nachricht");
  if (!canSeeMessage(message, person)) return forbiddenPage("Nachricht nicht sichtbar");
  const recipientsList = [];
  if (message.audience.all) recipientsList.push("Alle");
  (message.audience.areaIds || []).forEach((areaId) => recipientsList.push(areaName(areaId)));
  (message.audience.personIds || []).forEach((personId) => recipientsList.push(personName(personId)));
  const read = message.readBy || [];
  const acked = message.ackedBy || [];
  const audiencePeople = store.db.people.filter((entry) => {
    if (message.audience.all) return true;
    if ((message.audience.personIds || []).includes(entry.id)) return true;
    const areaIds = store.db.memberships.filter((membership) => membership.personId === entry.id && membership.status === "active").map((membership) => membership.areaId);
    return (message.audience.areaIds || []).some((areaId) => areaIds.includes(areaId));
  });

  return {
    html: `<div class="page">
      <div class="row" style="margin-bottom:14px"><a class="link small" href="#/messages">← Alle Nachrichten</a></div>
      <div class="split">
        <article class="card card-pad">
          <div class="row" style="gap:6px;margin-bottom:8px">${message.requiresAck ? (needsAck(message, person) ? `<span class="chip warn">Bitte bestätigen</span>` : `<span class="chip ok">Bestätigt</span>`) : `<span class="chip">Nachricht</span>`}${isUnread(message, person) ? `<span class="chip brand">neu</span>` : ""}</div>
          <h1>${esc(message.subject)}</h1>
          <p class="small muted">Von ${esc(personName(message.fromId))} · ${esc(formatTimestamp(message.createdAt))} · an ${esc(recipientsList.join(", ") || "niemand")}</p>
          <div class="divider"></div>
          <div class="message-body">${esc(message.body)}</div>
          ${message.attachment ? `<p style="margin-top:14px"><span class="chip">${icon("paperclip")}${esc(message.attachment)}</span></p>` : ""}
          ${message.requiresAck && needsAck(message, person) ? `<div class="form-actions"><button type="button" class="btn btn-primary" data-action="ack-message" data-id="${attr(message.id)}">${icon("check")}Gelesen</button></div>` : ""}
          ${message.requiresAck && !needsAck(message, person) ? notice(`Du hast am ${esc(formatDate(acked.includes(person.id) ? todayISO() : message.createdAt.slice(0, 10)))} bestätigt, dass du die Nachricht gelesen hast.`, "ok", "check-circle") : ""}
          <div class="row" style="margin-top:14px"><button type="button" class="btn btn-sm" data-action="compose-message" data-person="${attr(message.fromId)}">Antworten</button></div>
        </article>
        <div class="stack">
          <section class="card card-pad"><h2 style="margin-bottom:8px">Gelesen</h2><p class="small muted">${read.length} von ${audiencePeople.length} haben geöffnet.</p><div class="stack-sm">${audiencePeople.map((entry) => `<div class="row" style="gap:8px">${avatar(entry, "avatar-sm")}<span class="small" style="flex:1">${esc(entry.name)}</span>${read.includes(entry.id) ? `<span class="chip ok">gelesen</span>` : `<span class="chip outline">offen</span>`}</div>`).join("")}</div></section>
          ${message.requiresAck ? `<section class="card card-pad"><h2 style="margin-bottom:8px">Bestätigt</h2><p class="small muted">${acked.length} von ${audiencePeople.length}</p><div class="stack-sm">${audiencePeople.map((entry) => `<div class="row" style="gap:8px">${avatar(entry, "avatar-sm")}<span class="small" style="flex:1">${esc(entry.name)}</span>${acked.includes(entry.id) ? `<span class="chip ok">✓</span>` : `<span class="chip warn">offen</span>`}</div>`).join("")}</div></section>` : ""}
        </div>
      </div>
    </div>`,
    title: message.subject,
    crumbs: [{ label: "Nachrichten", to: "/messages" }, { label: message.subject }],
  };
}

export function openComposeModal(prefill = {}) {
  const person = user();
  if (!can("messages.send", { person })) return;
  const areas = store.db.areas.filter((area) => !area.archived);
  const people = store.db.people.filter((entry) => entry.active !== false && entry.id !== person.id);
  const body = `<form data-form="message-send">
    <fieldset style="margin-bottom:12px"><legend>An wen?</legend>
      <div class="stack-sm">
        ${checkboxField({ label: "Alle (ganzes Team)", name: "all", checked: !prefill.personId && !prefill.areaId })}
        <div><div class="label" style="margin:8px 0 4px">Bereiche</div><div class="row" style="gap:6px 14px">${areas.map((area) => `<label class="checkbox"><input type="checkbox" name="areas" value="${attr(area.id)}" ${prefill.areaId === area.id ? "checked" : ""}> ${esc(area.name)}</label>`).join("")}</div></div>
        <div><div class="label" style="margin:8px 0 4px">Einzelne Personen</div><div class="row" style="gap:6px 14px">${people.map((entry) => `<label class="checkbox"><input type="checkbox" name="people" value="${attr(entry.id)}" ${prefill.personId === entry.id ? "checked" : ""}> ${esc(entry.name)}</label>`).join("")}</div></div>
      </div>
    </fieldset>
    ${field({ label: "Betreff", name: "subject", required: true, placeholder: "z. B. Neue Hygieneregeln an der Theke" })}
    ${textareaField({ label: "Text", name: "body", rows: 7, required: true, placeholder: "Was sollen die anderen wissen?" })}
    <div class="form-grid" style="margin-top:10px">
      ${field({ label: "Datei (Dateiname, optional)", name: "attachment", placeholder: "z. B. hygieneplan.pdf" })}
      ${field({ label: "Frist zum Bestätigen", name: "dueDate", type: "date", value: addDays(todayISO(), 7) })}
    </div>
    ${checkboxField({ label: "Lesen bestätigen lassen", name: "requiresAck" })}
    <div class="form-actions"><button type="submit" class="btn btn-primary">Schicken</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: "Nachricht schreiben", body, size: "wide" });
}

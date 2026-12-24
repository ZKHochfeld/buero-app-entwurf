/* Zentrale Aktionssteuerung. Jeder Knopf mit data-action landet hier.
   Die eigentliche Fachlogik bleibt klein und nachvollziehbar; die Views liefern nur HTML. */

import {
  store, user, commit, setUI, setFilter, setTheme, login, logout, resetDemo,
  pushUndo, undoById, logActivity, replaceDatabase, resolveTheme,
} from "./store.js";
import { navigate } from "./router.js";
import { openCommand, closeCommand } from "./command.js";
import { closeModal, confirmDialog, showModal } from "./modal.js";
import { toast } from "./toast.js";
import {
  can, canSeeTask, canSeeEvent, canSeeReceipt, currentPerson, isAdmin, isLead,
  activeMembership, areaRole, homeRoute,
} from "./permissions.js";
import {
  todayISO, addDays, addMonths, monthKey, monthLabel, parseEuro, formatEuro,
  formatDate, formatDateLong, formatTimestamp, eventEndDate, eventsOverlap,
  isOvernight, formatTimeRange, minutesOf,
} from "./format.js";
import { downloadFile, copyText, parseList, toCsv, uid } from "./util.js";
import { openQuickAdd, openTaskForm, openEventForm, openReceiptForm, openShoppingForm } from "../features/quickadd/index.js";
import { openBookingModal, openCashCountModal, openReceiptModal, exportFinanceCsv, exportEventFinanceCsv } from "../features/finance/view.js";
import { openBuyModal } from "../features/shopping/view.js";
import { openInventoryForm, openReserveModal, openReportModal } from "../features/inventory/view.js";
import { openPersonForm, openAccessModal } from "../features/people/view.js";
import { openComposeModal } from "../features/messages/view.js";
import { openTimeEntryModal } from "../features/time/view.js";
import { openFundingForm, openPositionForm, exportFundingCsv } from "../features/funding/view.js";
import { openGemaModal } from "../features/gema/view.js";
import { openFoodtruckItemModal } from "../features/foodtruck/view.js";
import { openDayModal } from "../features/calendar/view.js";
import { openTemplateForm, openStartTemplate } from "../features/templates/view.js";
import { openMemberForm } from "../features/members/view.js";
import { exportData, parseImport } from "../data/repository.js";

const findTask = (id) => store.db.tasks.find((task) => task.id === id);
const findEvent = (id) => store.db.events.find((event) => event.id === id);
const findPerson = (id) => store.db.people.find((person) => person.id === id);
const nowIso = () => new Date().toISOString();

function history(task, text) {
  task.history = task.history || [];
  task.history.unshift({ at: nowIso(), personId: user()?.id || "system", text });
  task.updatedAt = nowIso();
}

function activity(text, entityType = "", entityId = "") {
  if (user()) logActivity(user().id, text, entityType, entityId);
}

function snapshot(task) {
  return JSON.parse(JSON.stringify(task));
}

function restore(task, snap) {
  Object.keys(task).forEach((key) => delete task[key]);
  Object.assign(task, snap);
}

function taskUndo(task, snap, label) {
  return pushUndo(label, () => {
    restore(task, snap);
    store.db.meta.updatedAt = nowIso();
  });
}

function openBlockModal(taskId) {
  const task = findTask(taskId);
  if (!task) return;
  showModal({
    title: "Aufgabe blockiert",
    subtitle: task.title,
    body: `<form data-form="task-block" data-id="${taskId}">
      <p class="small muted">Die Aufgabe bleibt bei dir. Die anderen sehen, dass sie hängt und warum – ohne private Details.</p>
      ${`<label class="field"><span>Was hält dich auf?</span><textarea name="reason" rows="3" required placeholder="z. B. Warte auf Rückmeldung der Band"></textarea></label>`}
      <div class="form-actions"><button type="submit" class="btn btn-primary">Als blockiert markieren</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
    </form>`,
  });
}

function openClarifyModal(receiptId) {
  const receipt = store.db.receipts.find((entry) => entry.id === receiptId);
  if (!receipt) return;
  showModal({
    title: "Rückfrage zum Beleg",
    subtitle: receipt.vendor,
    body: `<form data-form="receipt-clarify" data-id="${receiptId}">
      <label class="field"><span>Was ist zu klären?</span><textarea name="reason" rows="3" required placeholder="z. B. Betrag passt nicht zur Rechnung"></textarea></label>
      <div class="form-actions"><button type="submit" class="btn btn-primary">Rückfrage stellen</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
    </form>`,
  });
}

function openTimesheetRejectModal(sheetId) {
  const sheet = store.db.timesheets.find((entry) => entry.id === sheetId);
  if (!sheet) return;
  showModal({
    title: "Stundenzettel zurückgeben",
    subtitle: `${findPerson(sheet.personId)?.name || ""} · ${monthLabel(sheet.month)}`,
    body: `<form data-form="timesheet-reject" data-id="${sheetId}">
      <label class="field"><span>Was stimmt nicht?</span><textarea name="reason" rows="3" required placeholder="z. B. Am 24.10. warst du schon um 18:30 da."></textarea></label>
      <div class="form-actions"><button type="submit" class="btn btn-primary">Zurückgeben</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
    </form>`,
  });
}

async function copyContract(eventId) {
  const event = findEvent(eventId);
  if (!event) return;
  const deal = store.db.deals.find((entry) => entry.eventId === eventId);
  const d = deal || {};
  const text = `${event.rental ? "Mietvertrag / Nutzungsvereinbarung" : "Auftrittsvertrag"} (Entwurf)

Veranstaltung: ${event.title}
Datum: ${formatDateLong(event.date)}
Ort: ${event.room || store.db.settings.venue}
${d.artist ? `Partner: ${d.artist}${d.contact ? ` (${d.contact})` : ""}` : ""}
${d.fee ? `Gage: ${formatEuro(d.fee)}` : ""}
${d.notes ? `Absprachen: ${d.notes}` : ""}
${d.techRider ? `Technik: ${d.techRider}` : ""}

Vor der Verwendung rechtlich prüfen lassen.`;
  const ok = await copyText(text);
  toast(ok ? "Vertragstext kopiert." : "Kopieren ging nicht. Bitte Text manuell markieren.", { tone: ok ? "ok" : "crit" });
}

export async function handleAction(action, data, element) {
  const person = user();
  if (!person && action !== "login" && action !== "cycle-theme") return;

  switch (action) {
    case "login": {
      if (login(data.person)) {
        navigate(homeRoute(findPerson(data.person)), { replace: true });
      }
      return;
    }
    case "logout":
      closeModal();
      logout();
      navigate("/login", { replace: true });
      return;
    case "cycle-theme": {
      const order = ["system", "light", "dark"];
      const current = store.db?.settings?.theme || "system";
      const next = order[(order.indexOf(current) + 1) % order.length];
      if (store.db) setTheme(next);
      else {
        document.documentElement.dataset.theme = resolveTheme(next === "system" ? "system" : next);
      }
      toast(`Darstellung: ${next === "system" ? "System" : next === "light" ? "Hell" : "Dunkel"}`);
      return;
    }
    case "theme-change": {
      setTheme(data.value || element?.value || "system");
      toast("Darstellung gespeichert.");
      return;
    }
    case "open-sidebar":
      setUI({ sidebarOpen: true, notificationsOpen: false, profileMenuOpen: false });
      return;
    case "close-sidebar":
      setUI({ sidebarOpen: false });
      return;
    case "toggle-notifications":
      setUI({ notificationsOpen: !store.ui.notificationsOpen, profileMenuOpen: false });
      return;
    case "close-notifications":
      setUI({ notificationsOpen: false });
      return;
    case "toggle-profile-menu":
      setUI({ profileMenuOpen: !store.ui.profileMenuOpen, notificationsOpen: false, sidebarOpen: false });
      return;
    case "notification-go":
      setUI({ notificationsOpen: false });
      return;
    case "open-command":
      openCommand();
      return;
    case "modal-close":
      closeModal();
      return;
    case "print":
      window.print();
      return;
    case "undo": {
      const label = undoById(data.id);
      if (label) toast(`Rückgängig: ${label}`, { tone: "ok" });
      else toast("Das ist schon rückgängig gemacht.", { tone: "crit" });
      return;
    }
    case "tab": {
      if (data.group === "tasks") setFilter("tasks", { tab: data.value });
      return;
    }
    case "quick-add": {
      const options = {
        eventId: data.event || undefined,
        areaId: data.area || data.areaId || undefined,
        kind: data.kind || undefined,
        date: data.date || undefined,
      };
      openQuickAdd(data.type || "", options);
      return;
    }
    case "open-reset":
    case "data-reset": {
      const ok = await confirmDialog({
        title: "Demo zurücksetzen?",
        message: "Alle lokalen Änderungen werden verworfen.",
        details: "Die App startet wieder mit den Beispieldaten. Ein Export vorher ist möglich.",
        confirmLabel: "Zurücksetzen",
        tone: "danger",
      });
      if (!ok) return;
      resetDemo();
      closeModal();
      navigate("/dashboard");
      toast("Demo-Daten wiederhergestellt.", { tone: "ok" });
      return;
    }
    case "data-export": {
      downloadFile(`buero-app-export-${todayISO()}.json`, exportData(store.db));
      toast("Export gespeichert.", { tone: "ok" });
      return;
    }
    case "data-import": {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "application/json,.json";
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        try {
          const imported = parseImport(await file.text());
          const ok = await confirmDialog({
            title: "Daten importieren?",
            message: `Die Datei enthält ${imported.people.length} Personen, ${imported.tasks.length} Aufgaben und ${imported.events.length} Termine.`,
            details: "Die aktuellen lokalen Daten werden ersetzt.",
            confirmLabel: "Importieren",
            tone: "danger",
          });
          if (!ok) return;
          replaceDatabase(imported);
          navigate("/dashboard");
          toast("Daten importiert.", { tone: "ok" });
        } catch (error) {
          toast(`Import fehlgeschlagen: ${error.message}`, { tone: "crit", iconName: "alert" });
        }
      };
      input.click();
      return;
    }
    case "claim-task": {
      const task = findTask(data.id);
      if (!task || !canSeeTask(task, person)) return;
      const before = snapshot(task);
      commit(() => {
        task.assigneeId = person.id;
        if (task.kind === "shift") {
          task.request = "accepted";
          task.status = "open";
        } else if (task.status === "open") {
          task.status = "doing";
        }
        history(task, "Übernommen");
        activity(`hat „${task.title}“ übernommen`, "task", task.id);
      });
      const undoId = taskUndo(task, before, `Übernommen: ${task.title}`);
      toast("Übernommen. Steht jetzt unter „Meine Aufgaben“.", { tone: "ok", undoId });
      return;
    }
    case "toggle-task": {
      const task = findTask(data.id);
      if (!task || !canSeeTask(task, person)) return;
      return handleAction(task.status === "done" ? "reopen-task" : "complete-task", data, element);
    }
    case "complete-task": {
      const task = findTask(data.id);
      if (!task || !canSeeTask(task, person)) return;
      const before = snapshot(task);
      commit(() => {
        task.status = "done";
        task.completedAt = nowIso();
        task.completedBy = person.id;
        history(task, "Erledigt");
        activity(`hat „${task.title}“ erledigt`, "task", task.id);
        if (task.recurrence) {
          const next = JSON.parse(JSON.stringify(task));
          next.id = uid("task");
          next.status = "open";
          next.completedAt = null;
          next.completedBy = null;
          next.createdAt = nowIso();
          next.updatedAt = nowIso();
          next.history = [{ at: nowIso(), personId: person.id, text: "Wiederkehrende Aufgabe neu angelegt" }];
          next.dueDate = addDays(task.dueDate || todayISO(), task.recurrence === "monthly" ? 30 : 7);
          next.date = task.date ? addDays(task.date, task.recurrence === "monthly" ? 30 : 7) : null;
          store.db.tasks.push(next);
        }
      });
      const undoId = taskUndo(task, before, `Erledigt: ${task.title}`);
      toast("Erledigt. Gut gemacht.", { tone: "ok", undoId });
      return;
    }
    case "reopen-task": {
      const task = findTask(data.id);
      if (!task || !canSeeTask(task, person)) return;
      const before = snapshot(task);
      commit(() => {
        task.status = "open";
        task.completedAt = null;
        task.completedBy = null;
        history(task, "Wieder geöffnet");
      });
      toast("Wieder geöffnet.", { tone: "ok", undoId: taskUndo(task, before, `Wieder geöffnet: ${task.title}`) });
      return;
    }
    case "respond-task": {
      const task = findTask(data.id);
      if (!task || task.assigneeId !== person.id) return;
      const before = snapshot(task);
      const accepted = data.response === "accepted";
      commit(() => {
        if (accepted) {
          task.request = "accepted";
          task.status = "doing";
          history(task, "Zugesagt");
          activity(`hat „${task.title}“ zugesagt`, "task", task.id);
        } else {
          task.request = null;
          task.assigneeId = null;
          task.status = "open";
          history(task, "Abgesagt");
          activity(`hat „${task.title}“ abgesagt`, "task", task.id);
        }
      });
      const undoId = taskUndo(task, before, accepted ? `Zugesagt: ${task.title}` : `Abgesagt: ${task.title}`);
      toast(accepted ? "Zugesagt. Danke!" : "Abgesagt. Die Aufgabe ist wieder frei.", { tone: accepted ? "ok" : "", undoId });
      return;
    }
    case "toggle-block": {
      const task = findTask(data.id);
      if (!task || task.assigneeId !== person.id) return;
      if (task.blocked) {
        const before = snapshot(task);
        commit(() => {
          task.blocked = null;
          history(task, "Blockade aufgehoben");
        });
        toast("Geht wieder weiter.", { tone: "ok", undoId: taskUndo(task, before, `Blockade aufgehoben: ${task.title}`) });
      } else {
        openBlockModal(task.id);
      }
      return;
    }
    case "open-task-edit": {
      const task = findTask(data.id);
      if (!task || !canSeeTask(task, person)) return;
      if (!(task.assigneeId === person.id || can("tasks.assign", { person, areaId: task.areaId }) || isAdmin(person))) return;
      openTaskForm(task.id);
      return;
    }
    case "delete-task": {
      const task = findTask(data.id);
      if (!task || !can("tasks.delete", { person, task })) return;
      const ok = await confirmDialog({ title: "Aufgabe löschen?", message: task.title, details: "Die Aufgabe wird aus allen Listen entfernt. Der Verlauf bleibt in der Aktivität.", confirmLabel: "Löschen", tone: "danger" });
      if (!ok) return;
      const index = store.db.tasks.indexOf(task);
      const snap = snapshot(task);
      commit(() => {
        store.db.tasks.splice(index, 1);
        activity(`hat „${task.title}“ gelöscht`, "task", task.id);
      });
      const undoId = pushUndo(`Gelöscht: ${task.title}`, () => {
        store.db.tasks.splice(Math.min(index, store.db.tasks.length), 0, Object.assign(task, snap));
      });
      toast("Aufgabe gelöscht.", { tone: "", undoId });
      return;
    }
    case "open-event-edit": {
      const event = findEvent(data.id);
      if (!event || !can("events.manage", { person, event })) return;
      openEventForm(event.id);
      return;
    }
    case "toggle-publish": {
      const event = findEvent(data.id);
      if (!event || !can("events.publish", { person })) return;
      commit(() => {
        event.published = !event.published;
        event.updatedAt = nowIso();
        activity(event.published ? `hat „${event.title}“ für die Webseite freigegeben` : `hat „${event.title}“ von der Webseite genommen`, "event", event.id);
      });
      toast(event.published ? "Für die Webseite freigegeben." : "Von der Webseite genommen.", { tone: event.published ? "ok" : "" });
      return;
    }
    case "copy-contract":
      await copyContract(data.event);
      return;
    case "open-booking":
      openBookingModal(data.event || "");
      return;
    case "open-cash-count":
      openCashCountModal(data.event || "");
      return;
    case "delete-booking": {
      const booking = store.db.bookings.find((entry) => entry.id === data.id);
      if (!booking || !can("finance.manage", { person })) return;
      const ok = await confirmDialog({ title: "Buchung löschen?", message: `${booking.description} · ${formatEuro(booking.amount)}`, confirmLabel: "Löschen", tone: "danger" });
      if (!ok) return;
      const index = store.db.bookings.indexOf(booking);
      commit(() => store.db.bookings.splice(index, 1));
      const undoId = pushUndo(`Buchung gelöscht: ${booking.description}`, () => store.db.bookings.splice(Math.min(index, store.db.bookings.length), 0, booking));
      toast("Buchung gelöscht.", { tone: "", undoId });
      return;
    }
    case "open-receipt":
      openReceiptModal(data.id);
      return;
    case "receipt-clarify":
      openClarifyModal(data.id);
      return;
    case "receipt-reimburse": {
      const receipt = store.db.receipts.find((entry) => entry.id === data.id);
      if (!receipt || !can("finance.manage", { person }) || receipt.status !== "approved") return;
      const ok = await confirmDialog({ title: "Als erstattet markieren?", message: `${receipt.vendor} · ${formatEuro(receipt.amount)}`, details: "Der Beleg gilt danach als bezahlt bzw. erstattet.", confirmLabel: "Bestätigen" });
      if (!ok) return;
      commit(() => {
        receipt.status = "reimbursed";
        receipt.reimbursedAt = nowIso();
        receipt.history.push({ at: nowIso(), personId: person.id, text: "Als erstattet/überwiesen markiert" });
        activity(`hat den Beleg „${receipt.vendor}“ als erstattet markiert`, "receipt", receipt.id);
      });
      closeModal();
      toast("Als erstattet markiert.", { tone: "ok" });
      return;
    }
    case "export-finance":
      exportFinanceCsv();
      return;
    case "export-event-finance":
      exportEventFinanceCsv(data.event);
      return;
    case "buy-shopping":
      openBuyModal(data.id);
      return;
    case "drop-shopping": {
      const item = store.db.shopping.find((entry) => entry.id === data.id);
      if (!item) return;
      const ok = await confirmDialog({ title: "Nicht mehr nötig?", message: item.title, confirmLabel: "Streichen" });
      if (!ok) return;
      commit(() => {
        item.status = "dropped";
        item.boughtAt = nowIso();
        item.boughtBy = person.id;
      });
      toast("Gestrichen.", { tone: "" });
      return;
    }
    case "toggle-done-shopping":
      setFilter("shopping", { showDone: !store.ui.filters.shopping.showDone });
      return;
    case "inventory-new":
      openInventoryForm();
      return;
    case "inventory-edit":
      openInventoryForm(data.id);
      return;
    case "inventory-reserve":
      openReserveModal(data.id);
      return;
    case "inventory-report":
      openReportModal(data.id);
      return;
    case "inventory-filter":
      setFilter("inventory", { [data.key]: data.value });
      return;
    case "person-new":
      openPersonForm();
      return;
    case "person-edit":
      openPersonForm(data.id);
      return;
    case "person-access":
      openAccessModal(data.id);
      return;
    case "approve-membership": {
      const membership = store.db.memberships.find((entry) => entry.id === data.id);
      const area = membership ? store.db.areas.find((entry) => entry.id === membership.areaId) : null;
      if (!membership || !area) return;
      if (area.sensitive && !isAdmin(person)) return;
      if (!(isAdmin(person) || isLead(membership.areaId, person.id))) return;
      commit(() => {
        membership.status = "active";
        membership.since = membership.since || todayISO();
        activity(`hat den Beitritt von ${findPerson(membership.personId)?.name || "jemandem"} zu ${store.db.areas.find((area) => area.id === membership.areaId)?.name || "einem Bereich"} bestätigt`, "membership", membership.id);
      });
      toast("Beitritt bestätigt.", { tone: "ok" });
      return;
    }
    case "decline-membership": {
      const membership = store.db.memberships.find((entry) => entry.id === data.id);
      const area = membership ? store.db.areas.find((entry) => entry.id === membership.areaId) : null;
      if (!membership || !area) return;
      if (area.sensitive && !isAdmin(person)) return;
      if (!(isAdmin(person) || isLead(membership.areaId, person.id))) return;
      const ok = await confirmDialog({ title: "Anfrage ablehnen?", message: `${findPerson(membership.personId)?.name || "Person"} → ${store.db.areas.find((area) => area.id === membership.areaId)?.name || "Bereich"}`, confirmLabel: "Ablehnen", tone: "danger" });
      if (!ok) return;
      commit(() => {
        membership.status = "declined";
      });
      toast("Anfrage abgelehnt.");
      return;
    }
    case "join-area": {
      const area = store.db.areas.find((entry) => entry.id === data.id);
      if (!area || person.access !== "team" || activeMembership(area.id, person.id)) return;
      commit(() => {
        store.db.memberships.push({
          id: uid("member"),
          areaId: area.id,
          personId: person.id,
          role: "member",
          status: area.sensitive ? "requested" : "active",
          since: todayISO(),
        });
      });
      toast(area.sensitive ? "Beitritt angefragt. Ein Admin bestätigt ihn." : `Du bist jetzt Teil von ${area.name}.`, { tone: area.sensitive ? "" : "ok" });
      return;
    }
    case "leave-area": {
      const area = store.db.areas.find((entry) => entry.id === data.id);
      const membership = activeMembership(data.id, person.id);
      if (!area || !membership) return;
      const ok = await confirmDialog({ title: `Bereich „${area.name}“ verlassen?`, message: "Deine offenen Aufgaben in diesem Bereich werden frei.", details: "Du kannst jederzeit wieder beitreten.", confirmLabel: "Verlassen", tone: "danger" });
      if (!ok) return;
      commit(() => {
        store.db.memberships = store.db.memberships.filter((entry) => entry !== membership);
        store.db.tasks.forEach((task) => {
          if (task.areaId === area.id && task.assigneeId === person.id && (task.status === "open" || task.status === "doing")) {
            task.assigneeId = null;
            task.request = null;
            task.status = "open";
            history(task, "Frei geworden, weil die Person den Bereich verlassen hat");
          }
        });
        activity(`hat ${area.name} verlassen`, "area", area.id);
      });
      toast("Bereich verlassen.", { tone: "" });
      return;
    }
    case "archive-area": {
      const area = store.db.areas.find((entry) => entry.id === data.id);
      if (!area || !can("areas.manage", { person })) return;
      const ok = await confirmDialog({ title: "Bereich archivieren?", message: area.name, details: "Aufgaben und Verlauf bleiben erhalten, der Bereich verschwindet aus den Listen.", confirmLabel: "Archivieren", tone: "danger" });
      if (!ok) return;
      commit(() => {
        area.archived = true;
      });
      navigate("/areas");
      toast("Bereich archiviert.");
      return;
    }
    case "compose-message":
      openComposeModal({ personId: data.person || "" });
      return;
    case "ack-message": {
      const message = store.db.messages.find((entry) => entry.id === data.id);
      if (!message) return;
      commit(() => {
        message.readBy = message.readBy || [];
        message.ackedBy = message.ackedBy || [];
        if (!message.readBy.includes(person.id)) message.readBy.push(person.id);
        if (!message.ackedBy.includes(person.id)) message.ackedBy.push(person.id);
      });
      toast("Danke, bestätigt.", { tone: "ok" });
      return;
    }
    case "time-month": {
      const current = store.ui.filters.time?.month || monthKey(todayISO());
      const [year, month] = current.split("-").map(Number);
      const next = addMonths(year, month - 1, Number(data.delta) || 0);
      setFilter("time", { month: `${next.year}-${String(next.month + 1).padStart(2, "0")}` });
      return;
    }
    case "time-add":
      openTimeEntryModal();
      return;
    case "time-edit": {
      const entry = store.db.timeEntries.find((item) => item.id === data.id);
      if (!entry || entry.personId !== person.id) return;
      openTimeEntryModal(entry.id);
      return;
    }
    case "time-delete": {
      const entry = store.db.timeEntries.find((item) => item.id === data.id);
      if (!entry || entry.personId !== person.id) return;
      const ok = await confirmDialog({ title: "Zeit löschen?", message: `${formatDate(entry.date)} · ${entry.start}–${entry.end}`, confirmLabel: "Löschen", tone: "danger" });
      if (!ok) return;
      const index = store.db.timeEntries.indexOf(entry);
      commit(() => store.db.timeEntries.splice(index, 1));
      const undoId = pushUndo("Zeit gelöscht", () => store.db.timeEntries.splice(Math.min(index, store.db.timeEntries.length), 0, entry));
      toast("Zeit gelöscht.", { tone: "", undoId });
      return;
    }
    case "time-print":
      navigate("/print/timesheet");
      return;
    case "timesheet-submit": {
      const month = data.month || store.ui.filters.time?.month || monthKey(todayISO());
      const existing = store.db.timesheets.find((sheet) => sheet.personId === person.id && sheet.month === month);
      commit(() => {
        if (existing) {
          existing.status = "submitted";
          existing.submittedAt = nowIso();
          existing.note = "";
        } else {
          store.db.timesheets.push({ id: uid("ts"), personId: person.id, month, status: "submitted", submittedAt: nowIso(), approvedBy: null, approvedAt: null, note: "" });
        }
        activity(`hat den Stundenzettel ${monthLabel(month)} eingereicht`, "timesheet", month);
      });
      toast("Stundenzettel an Personal geschickt.", { tone: "ok" });
      return;
    }
    case "timesheet-approve": {
      const sheet = store.db.timesheets.find((entry) => entry.id === data.id);
      if (!sheet || !can("time.manage", { person })) return;
      commit(() => {
        sheet.status = "approved";
        sheet.approvedBy = person.id;
        sheet.approvedAt = nowIso();
        activity(`hat den Stundenzettel von ${findPerson(sheet.personId)?.name || "jemandem"} bestätigt`, "timesheet", sheet.id);
      });
      toast("Stundenzettel bestätigt.", { tone: "ok" });
      return;
    }
    case "timesheet-reject":
      openTimesheetRejectModal(data.id);
      return;
    case "calendar-shift": {
      const f = store.ui.filters.calendar;
      const delta = Number(data.delta) || 0;
      if (f.view === "week") {
        setFilter("calendar", { date: addDays(f.date || todayISO(), delta * 7) });
      } else {
        const next = addMonths(f.year, f.month, delta);
        setFilter("calendar", { year: next.year, month: next.month });
      }
      return;
    }
    case "calendar-today":
      setFilter("calendar", { date: todayISO(), year: new Date().getFullYear(), month: new Date().getMonth() });
      return;
    case "calendar-view":
      setFilter("calendar", { view: data.value });
      return;
    case "calendar-day":
      openDayModal(data.date);
      return;
    case "calendar-clear-filters":
      setFilter("calendar", { room: "", area: "" });
      return;
    case "calendar-filter":
      setFilter("calendar", { [data.key]: data.value });
      return;
    case "calendar-toggle":
      setFilter("calendar", { calendars: { ...store.ui.filters.calendar.calendars, [data.calendar]: element.checked } });
      return;
    case "toggle-checklist": {
      const task = findTask(data.task);
      if (!task || !canSeeTask(task, person)) return;
      const index = Number(data.index);
      if (!task.checklist?.[index]) return;
      commit(() => {
        task.checklist[index].done = Boolean(data.value);
        history(task, `${task.checklist[index].done ? "Checkliste abgehakt" : "Checkliste wieder offen"}: ${task.checklist[index].text}`);
      });
      return;
    }
    case "task-filter":
      setFilter("tasks", { [data.key]: data.value });
      return;
    case "shopping-filter":
      setFilter("shopping", { [data.key]: data.value });
      return;
    case "finance-filter":
      setFilter("finance", { [data.key]: data.value });
      return;
    case "people-filter":
      setFilter("people", { [data.key]: data.value });
      return;
    case "area-role": {
      const membership = store.db.memberships.find((entry) => entry.id === data.member);
      const area = membership ? store.db.areas.find((entry) => entry.id === membership.areaId) : null;
      if (!membership || !area) return;
      if (area.sensitive && !isAdmin(person)) return;
      if (!(isAdmin(person) || isLead(membership.areaId, person.id))) return;
      const nextRole = element.value;
      if (membership.role === "lead" && nextRole !== "lead") {
        const otherLead = store.db.memberships.some((entry) => entry.areaId === membership.areaId && entry.status === "active" && entry.role === "lead" && entry.id !== membership.id);
        if (!otherLead) {
          toast("Der Bereich braucht mindestens eine zuständige Person.", { tone: "crit", iconName: "alert" });
          element.value = membership.role;
          return;
        }
      }
      if (!nextRole) {
        const ok = await confirmDialog({ title: "Aus dem Bereich entfernen?", message: findPerson(membership.personId)?.name, confirmLabel: "Entfernen", tone: "danger" });
        if (!ok) {
          element.value = membership.role;
          return;
        }
        commit(() => {
          store.db.memberships = store.db.memberships.filter((entry) => entry !== membership);
        });
        toast("Aus dem Bereich entfernt.");
        return;
      }
      commit(() => {
        membership.role = nextRole;
      });
      toast("Rolle geändert.", { tone: "ok" });
      return;
    }
    case "template-new":
      openTemplateForm();
      return;
    case "template-edit":
      openTemplateForm(data.id);
      return;
    case "start-template":
      openStartTemplate(data.template, data.event || "");
      return;
    case "template-delete": {
      const template = store.db.templates.find((entry) => entry.id === data.id);
      if (!template || !(isAdmin(person) || isLead(template.areaId, person.id))) return;
      const ok = await confirmDialog({ title: "Ablauf löschen?", message: template.name, details: "Bereits angelegte Aufgaben bleiben erhalten.", confirmLabel: "Löschen", tone: "danger" });
      if (!ok) return;
      commit(() => {
        store.db.templates = store.db.templates.filter((entry) => entry !== template);
      });
      toast("Ablauf gelöscht.");
      return;
    }
    case "member-new":
      openMemberForm();
      return;
    case "member-edit":
      openMemberForm(data.id);
      return;
    case "members-search":
      setFilter("members", { search: data.value });
      return;
    case "members-filter":
      setFilter("members", { [data.key]: data.value });
      return;
    case "gema-edit":
      openGemaModal(data.id);
      return;
    case "funding-new":
      openFundingForm();
      return;
    case "funding-position":
      openPositionForm(data.id);
      return;
    case "funding-export":
      exportFundingCsv(data.id);
      return;
    case "foodtruck-item":
      openFoodtruckItemModal(data.event);
      return;
    case "foodtruck-shopping": {
      const event = findEvent(data.event);
      const menu = store.db.foodtruck.find((entry) => entry.eventId === data.event);
      if (!event || !menu) return;
      const existing = store.db.shopping.filter((item) => item.eventId === event.id && item.areaId === "ft");
      if (existing.length) {
        toast("Für diesen Einsatz steht schon eine Einkaufsliste bereit.", { tone: "warn" });
        return;
      }
      commit(() => {
        menu.items.forEach((item) => {
          store.db.shopping.push({
            id: uid("shop"),
            title: `Zutaten: ${item.name}`,
            quantity: item.portions,
            unit: "Portionen",
            areaId: "ft",
            eventId: event.id,
            purpose: event.title,
            dueDate: addDays(event.date, -1),
            status: "open",
            createdBy: person.id,
            createdAt: nowIso(),
          });
        });
      });
      navigate("/shopping");
      toast(`${menu.items.length} Artikel auf die Einkaufsliste gesetzt.`, { tone: "ok" });
      return;
    }
    case "inventory-search":
      setFilter("inventory", { search: data.value });
      return;
    case "people-search":
      setFilter("people", { search: data.value });
      return;
    case "search-query":
      if (location.hash.startsWith("#/search")) {
        history.replaceState(null, "", `#/search?q=${encodeURIComponent(data.value)}`);
      }
      setFilter("search", { q: data.value });
      return;
    default:
      console.warn("Unbekannte Aktion", action, data);
  }
}

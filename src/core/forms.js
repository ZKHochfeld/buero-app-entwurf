/* Formulare: alle data-form-Werte werden hier verarbeitet.
   Die Regeln werden vor jeder Änderung erneut geprüft – nicht nur im HTML. */

import { store, user, commit, pushUndo, logActivity } from "./store.js";
import { can, isAdmin, isLead, activeMembership, areaRole, personById, canSeeTask, canSeeArea } from "./permissions.js";
import { todayISO, addDays, formatEuro, parseEuro, formatDate, eventsOverlap, eventEndDate } from "./format.js";
import { formValues, parseList, uid } from "./util.js";
import { toast } from "./toast.js";
import { closeModal, confirmDialog } from "./modal.js";

const now = () => new Date().toISOString();
const valuesOf = (form) => formValues(form);
const text = (data, key, fallback = "") => String(data[key] ?? fallback).trim();
const num = (data, key, fallback = 0) => {
  const value = Number.parseFloat(String(data[key] ?? "").replace(",", "."));
  return Number.isFinite(value) ? value : fallback;
};
const list = (value) => (Array.isArray(value) ? value : value ? [value] : []);
const checked = (form, name) => Boolean(form.querySelector(`[name="${name}"]`)?.checked);

function historyFor(entity, textValue) {
  entity.history = entity.history || [];
  entity.history.unshift({ at: now(), personId: user()?.id || "system", text: textValue });
  entity.updatedAt = now();
}

function activity(textValue, type = "", id = "") {
  if (user()) logActivity(user().id, textValue, type, id);
}

function slugId(name, prefix) {
  const base = String(name || "").toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || prefix;
  let id = `${prefix}_${base}`;
  let counter = 2;
  while (store.db.people.some((person) => person.id === id) || store.db.areas.some((area) => area.id === id)) {
    id = `${prefix}_${base}_${counter++}`;
  }
  return id;
}

function roomConflict(event, ignoreId = null) {
  if (!event.room || !event.start || !event.end) return [];
  return store.db.events.filter((other) => (
    other.id !== ignoreId
    && other.room === event.room
    && other.calendar !== "vacation"
    && other.status !== "cancelled"
    && eventsOverlap(event, other)
  ));
}

export async function handleForm(form, submitter) {
  const data = valuesOf(form);
  const meta = form.dataset;
  const person = user();
  if (!person) return;
  const formName = meta.form;

  switch (formName) {
    case "quick-task": {
      const id = meta.id || "";
      const existing = id ? store.db.tasks.find((task) => task.id === id) : null;
      if (!existing && !can("tasks.create", { person })) return;
      if (existing && !(existing.assigneeId === person.id || can("tasks.assign", { person, areaId: existing.areaId }) || isAdmin(person))) return;
      const title = text(data, "title");
      const areaId = text(data, "areaId");
      if (!title || !areaId) {
        toast("Bitte Titel und Bereich ausfüllen.", { tone: "crit" });
        return;
      }
      if (!canSeeArea(areaId, person)) {
        toast("Dieser Bereich ist für dich nicht sichtbar.", { tone: "crit", iconName: "lock" });
        return;
      }
      const kind = text(data, "kind", "task");
      const eventId = text(data, "eventId");
      const event = store.db.events.find((entry) => entry.id === eventId);
      const plan = event ? store.db.plans.find((entry) => entry.eventId === event.id) : null;
      if (kind === "shift" && !text(data, "date")) {
        toast("Einsätze brauchen ein Datum.", { tone: "crit" });
        return;
      }
      const payload = {
        title,
        areaId,
        kind,
        assigneeId: person.access === "project" ? person.id : (text(data, "assigneeId") || null),
        dueDate: text(data, "dueDate") || null,
        date: kind === "shift" ? text(data, "date") || null : null,
        start: kind === "shift" ? text(data, "start") || null : null,
        end: kind === "shift" ? text(data, "end") || null : null,
        priority: text(data, "priority", "normal"),
        eventId: eventId || null,
        planId: plan?.id || null,
        description: text(data, "description"),
        tags: parseList(text(data, "tags")),
        updatedAt: now(),
      };
      if (existing) {
        commit(() => {
          Object.assign(existing, payload);
          historyFor(existing, "Bearbeitet");
          activity(`hat „${existing.title}“ bearbeitet`, "task", existing.id);
        });
        closeModal();
        toast("Aufgabe gespeichert.", { tone: "ok" });
      } else {
        const created = {
          id: uid("task"),
          ...payload,
          status: "open",
          checklist: [],
          comments: [],
          createdBy: person.id,
          createdAt: now(),
          blocked: null,
          request: null,
          recurrence: null,
          history: [{ at: now(), personId: person.id, text: "Angelegt" }],
        };
        commit(() => {
          store.db.tasks.push(created);
          activity(`hat „${created.title}“ angelegt`, "task", created.id);
        });
        closeModal();
        toast("Aufgabe angelegt.", { tone: "ok" });
      }
      return;
    }

    case "quick-event": {
      const id = meta.id || "";
      const existing = id ? store.db.events.find((event) => event.id === id) : null;
      if (!existing && !can("events.create", { person })) return;
      if (existing && !can("events.manage", { person, event: existing })) return;
      const title = text(data, "title");
      const date = text(data, "date");
      const start = text(data, "start") || null;
      const end = text(data, "end") || null;
      if (!title || !date) {
        toast("Bitte Titel und Datum ausfüllen.", { tone: "crit" });
        return;
      }
      if (start && end && start === end) {
        toast("„Bis“ darf nicht gleich „Von“ sein. Für über Mitternacht z. B. 20:00–02:00.", { tone: "crit" });
        return;
      }
      const calendar = text(data, "calendar", "events");
      const targetArea = text(data, "areaId", "va");
      if (!canSeeArea(targetArea, person)) {
        toast("Dieser Bereich ist für dich nicht sichtbar.", { tone: "crit", iconName: "lock" });
        return;
      }
      const event = {
        id: existing?.id || uid("event"),
        calendar,
        title,
        date,
        start,
        end,
        room: text(data, "room"),
        areaId: targetArea,
        status: text(data, "status", "planned"),
        description: text(data, "description"),
        entrance: text(data, "entrance"),
        accessibility: text(data, "accessibility"),
        imageNote: existing?.imageNote || "",
        published: existing?.published || false,
        rental: checked(form, "rental") || existing?.rental || (calendar === "room" && /miet|vermiet/i.test(title)),
        planId: existing?.planId || null,
        createdBy: existing?.createdBy || person.id,
        createdAt: existing?.createdAt || now(),
        updatedAt: now(),
        notes: existing?.notes || "",
      };
      if (event.room && event.start && event.end) {
        const conflicts = roomConflict(event, existing?.id);
        if (conflicts.length) {
          const ok = await confirmDialog({
            title: "Raum schon belegt",
            message: `Der Raum „${event.room}“ ist zu dieser Zeit bereits belegt.`,
            details: conflicts.map((conflict) => `${formatDate(conflict.date)}: ${conflict.title}`).join("<br>") + "<br><br>Trotzdem eintragen? Bitte mit den Beteiligten absprechen.",
            confirmLabel: "Trotzdem eintragen",
            tone: "danger",
          });
          if (!ok) return;
        }
      }
      if (existing) {
        commit(() => {
          Object.assign(existing, event);
          activity(`hat „${existing.title}“ bearbeitet`, "event", existing.id);
        });
        closeModal();
        toast("Termin gespeichert.", { tone: "ok" });
      } else {
        let plan = null;
        if (calendar === "events") {
          plan = { id: uid("plan"), eventId: event.id, title: `Planung: ${title}`, areaId: event.areaId, ownerId: person.id, status: "active", notes: "", createdAt: now() };
          event.planId = plan.id;
        }
        commit(() => {
          store.db.events.push(event);
          if (plan) store.db.plans.push(plan);
          activity(`hat „${event.title}“ angelegt`, "event", event.id);
        });
        closeModal();
        toast("Termin angelegt. Jetzt Aufgaben planen.", { tone: "ok" });
        location.hash = `#/events/${event.id}`;
      }
      return;
    }

    case "quick-shopping": {
      if (!can("shopping.manage", { person })) return;
      const title = text(data, "title");
      if (!title) return;
      const shoppingArea = text(data, "areaId") || null;
      if (person.access === "project" && shoppingArea && shoppingArea !== "fm") return;
      commit(() => {
        store.db.shopping.push({
          id: uid("shop"),
          title,
          quantity: Math.max(1, num(data, "quantity", 1)),
          unit: text(data, "unit", "Stück"),
          areaId: shoppingArea,
          eventId: text(data, "eventId") || null,
          purpose: text(data, "purpose"),
          dueDate: text(data, "dueDate") || null,
          status: "open",
          createdBy: person.id,
          createdAt: now(),
        });
      });
      closeModal();
      toast("Auf die Einkaufsliste gesetzt.", { tone: "ok" });
      return;
    }

    case "quick-receipt": {
      if (person.access === "shift") return;
      const amount = num(data, "amount");
      if (!text(data, "vendor") || !(amount > 0)) {
        toast("Bitte Händler und Betrag ausfüllen.", { tone: "crit" });
        return;
      }
      const receipt = {
        id: uid("receipt"),
        vendor: text(data, "vendor"),
        amount,
        date: text(data, "date") || todayISO(),
        category: text(data, "category", "Sonstige Kosten"),
        areaId: person.access === "project" ? "fm" : (text(data, "areaId") || null),
        eventId: text(data, "eventId") || null,
        payment: text(data, "payment", "card"),
        status: "submitted",
        note: text(data, "note"),
        file: text(data, "file"),
        submittedBy: person.id,
        submittedAt: now(),
        approvedBy: null,
        approvedAt: null,
        reimbursedAt: null,
        clarifyNote: "",
        history: [{ at: now(), personId: person.id, text: "Beleg eingereicht" }],
      };
      commit(() => {
        store.db.receipts.push(receipt);
        activity(`hat einen Beleg bei ${receipt.vendor} eingereicht`, "receipt", receipt.id);
      });
      closeModal();
      toast("Beleg an Finanzen geschickt.", { tone: "ok" });
      return;
    }

    case "event-deal": {
      const eventId = meta.event;
      const event = store.db.events.find((entry) => entry.id === eventId);
      if (!event || !can("events.manage", { person, event })) return;
      if (!text(data, "artist")) {
        toast("Bitte Band bzw. Mieter*in eintragen.", { tone: "crit" });
        return;
      }
      const existing = store.db.deals.find((entry) => entry.eventId === eventId);
      const payload = {
        eventId,
        artist: text(data, "artist"),
        contact: text(data, "contact"),
        feeType: text(data, "feeType", "none"),
        fee: num(data, "fee", 0),
        splitPercent: num(data, "splitPercent", 0),
        contractStatus: text(data, "contractStatus", "none"),
        contractNumber: text(data, "contractNumber"),
        notes: text(data, "notes"),
        techRider: text(data, "techRider"),
        updatedAt: now(),
      };
      if (existing) {
        commit(() => Object.assign(existing, payload));
      } else {
        commit(() => store.db.deals.push({ id: uid("deal"), ...payload, createdAt: now() }));
      }
      toast("Deal gespeichert.", { tone: "ok" });
      return;
    }

    case "event-website": {
      const event = store.db.events.find((entry) => entry.id === meta.event);
      if (!event || !can("events.manage", { person, event })) return;
      commit(() => {
        event.description = text(data, "description");
        event.category = text(data, "category");
        event.entrance = text(data, "entrance");
        event.accessibility = text(data, "accessibility");
        event.imageNote = text(data, "imageNote");
        event.updatedAt = now();
      });
      toast("Webseiten-Angaben gespeichert.", { tone: "ok" });
      return;
    }

    case "receipt-approve": {
      if (!can("finance.approve", { person })) return;
      const receipt = store.db.receipts.find((entry) => entry.id === meta.id);
      if (!receipt || receipt.status !== "submitted") return;
      const category = text(data, "category", receipt.category);
      if (!category) {
        toast("Bitte eine Kategorie wählen.", { tone: "crit" });
        return;
      }
      const eventId = text(data, "eventId") || null;
      const areaId = text(data, "areaId") || receipt.areaId;
      commit(() => {
        receipt.category = category;
        receipt.eventId = eventId;
        receipt.areaId = areaId;
        receipt.status = "approved";
        receipt.approvedBy = person.id;
        receipt.approvedAt = now();
        receipt.history.push({ at: now(), personId: person.id, text: "Geprüft und freigegeben" });
        store.db.bookings.push({
          id: uid("booking"),
          type: "expense",
          category,
          description: receipt.vendor,
          amount: receipt.amount,
          date: receipt.date,
          areaId,
          eventId,
          receiptId: receipt.id,
          createdBy: person.id,
          createdAt: now(),
        });
        activity(`hat den Beleg „${receipt.vendor}“ freigegeben`, "receipt", receipt.id);
      });
      closeModal();
      toast("Beleg freigegeben und gebucht.", { tone: "ok" });
      return;
    }

    case "receipt-resolve": {
      if (!can("finance.approve", { person })) return;
      const receipt = store.db.receipts.find((entry) => entry.id === meta.id);
      if (!receipt || receipt.status !== "clarify") return;
      commit(() => {
        receipt.status = "submitted";
        receipt.clarifyNote = "";
        receipt.history.push({ at: now(), personId: person.id, text: `Geklärt: ${text(data, "note")}` });
      });
      closeModal();
      toast("Geklärt. Der Beleg ist wieder bei „zu prüfen“.", { tone: "ok" });
      return;
    }

    case "receipt-clarify": {
      if (!can("finance.approve", { person })) return;
      const receipt = store.db.receipts.find((entry) => entry.id === meta.id);
      if (!receipt) return;
      const reason = text(data, "reason");
      if (!reason) return;
      commit(() => {
        receipt.status = "clarify";
        receipt.clarifyNote = reason;
        receipt.history.push({ at: now(), personId: person.id, text: `Rückfrage: ${reason}` });
        activity(`hat eine Rückfrage zu „${receipt.vendor}“ gestellt`, "receipt", receipt.id);
      });
      closeModal();
      toast("Rückfrage gestellt.", { tone: "" });
      return;
    }

    case "booking-create": {
      if (!can("finance.manage", { person })) return;
      const amount = num(data, "amount");
      if (!(amount > 0) || !text(data, "description")) {
        toast("Bitte Beschreibung und Betrag ausfüllen.", { tone: "crit" });
        return;
      }
      commit(() => {
        store.db.bookings.push({
          id: uid("booking"),
          type: text(data, "type", "expense"),
          category: text(data, "category", "Sonstige Kosten"),
          description: text(data, "description"),
          amount,
          date: text(data, "date") || todayISO(),
          areaId: text(data, "areaId") || null,
          eventId: text(data, "eventId") || null,
          receiptId: null,
          createdBy: person.id,
          createdAt: now(),
        });
      });
      closeModal();
      toast("Buchung gespeichert.", { tone: "ok" });
      return;
    }

    case "cash-count": {
      if (!can("finance.manage", { person })) return;
      const eventId = meta.event || null;
      const denominations = {};
      Object.keys(data).filter((key) => key.startsWith("d_")).forEach((key) => {
        const value = Number(key.slice(2).replace("_", "."));
        denominations[value] = num(data, key);
      });
      const existing = store.db.cashCounts.find((entry) => entry.eventId === eventId);
      const payload = {
        eventId,
        date: text(data, "date") || todayISO(),
        denominations,
        card: num(data, "card"),
        expenses: num(data, "expenses"),
        note: text(data, "note"),
        countedBy: text(data, "countedBy", person.id),
        createdAt: existing?.createdAt || now(),
      };
      commit(() => {
        if (existing) Object.assign(existing, payload);
        else store.db.cashCounts.push({ id: uid("cash"), ...payload });
      });
      closeModal();
      toast("Kasse gespeichert.", { tone: "ok" });
      return;
    }

    case "shopping-buy": {
      if (!can("shopping.view", { person })) return;
      const item = store.db.shopping.find((entry) => entry.id === meta.id);
      if (!item) return;
      const amount = num(data, "amount");
      if (!(amount > 0)) {
        toast("Bitte einen Betrag eintragen.", { tone: "crit" });
        return;
      }
      const receipt = {
        id: uid("receipt"),
        vendor: text(data, "vendor") || item.title,
        amount,
        date: text(data, "date") || todayISO(),
        category: text(data, "category", "Verbrauchsmaterial"),
        areaId: item.areaId,
        eventId: item.eventId,
        payment: text(data, "payment", "card"),
        status: "submitted",
        note: `Einkauf: ${item.title}`,
        file: text(data, "file"),
        submittedBy: person.id,
        submittedAt: now(),
        approvedBy: null,
        approvedAt: null,
        reimbursedAt: null,
        clarifyNote: "",
        history: [{ at: now(), personId: person.id, text: "Beleg eingereicht" }],
      };
      commit(() => {
        item.status = "bought";
        item.boughtBy = person.id;
        item.boughtAt = now();
        item.price = amount;
        store.db.receipts.push(receipt);
        activity(`hat „${item.title}“ gekauft`, "shopping", item.id);
      });
      closeModal();
      toast("Gekauft. Beleg ist bei Finanzen.", { tone: "ok" });
      return;
    }

    case "inventory-save": {
      if (!can("inventory.manage", { person })) return;
      const id = meta.id;
      const existing = id ? store.db.inventory.find((item) => item.id === id) : null;
      const payload = {
        name: text(data, "name"),
        category: text(data, "category", "Sonstiges"),
        quantity: Math.max(0, num(data, "quantity", 1)),
        minQuantity: Math.max(0, num(data, "minQuantity", 0)),
        location: text(data, "location") || "noch festlegen",
        condition: text(data, "condition", "ok"),
        nextCheck: text(data, "nextCheck") || null,
        notes: text(data, "notes"),
      };
      if (!payload.name) return;
      if (existing?.isAdmin && !payload.isAdmin && store.db.people.filter((entry) => entry.isAdmin).length <= 1) {
        toast("Es muss mindestens eine Admin-Person geben.", { tone: "crit", iconName: "alert" });
        return;
      }
      commit(() => {
        if (existing) Object.assign(existing, payload);
        else store.db.inventory.push({ id: uid("item"), ...payload, reservations: [] });
      });
      closeModal();
      toast("Gegenstand gespeichert.", { tone: "ok" });
      return;
    }

    case "inventory-reserve": {
      if (!can("inventory.reserve", { person })) return;
      const item = store.db.inventory.find((entry) => entry.id === meta.id);
      if (!item) return;
      const date = text(data, "date");
      const quantity = Math.max(1, num(data, "quantity", 1));
      const reserved = (item.reservations || []).filter((reservation) => reservation.date === date).reduce((sum, reservation) => sum + Number(reservation.quantity || 1), 0);
      if (reserved + quantity > item.quantity) {
        toast(`Nur noch ${Math.max(0, item.quantity - reserved)} verfügbar.`, { tone: "crit" });
        return;
      }
      commit(() => {
        item.reservations = item.reservations || [];
        item.reservations.push({ id: uid("res"), date, quantity, eventId: text(data, "eventId") || null, note: text(data, "note"), personId: person.id });
        activity(`hat ${item.name} reserviert`, "inventory", item.id);
      });
      closeModal();
      toast("Reserviert.", { tone: "ok" });
      return;
    }

    case "inventory-report": {
      if (!can("inventory.view", { person })) return;
      const item = store.db.inventory.find((entry) => entry.id === meta.id);
      if (!item) return;
      const condition = text(data, "condition", "repair");
      const note = text(data, "note");
      if (!note) return;
      commit(() => {
        item.condition = condition;
        item.notes = item.notes ? `${item.notes}\n${note}` : note;
        activity(`hat ${item.name} als „${condition === "broken" ? "defekt" : "in Reparatur"}“ gemeldet`, "inventory", item.id);
      });
      closeModal();
      toast("Gemeldet. Haus & Technik sieht es.", { tone: "ok" });
      return;
    }

    case "person-save": {
      if (!(can("people.manage", { person }) || isAdmin(person))) return;
      const id = meta.id;
      const existing = id ? store.db.people.find((entry) => entry.id === id) : null;
      const payload = {
        name: text(data, "name"),
        role: text(data, "role"),
        email: text(data, "email"),
        phone: text(data, "phone"),
        access: isAdmin(user()) ? text(data, "access", existing?.access || "team") : (existing?.access || "team"),
        skills: parseList(text(data, "skills")),
        hourlyRate: data.hourlyRate === "" ? null : num(data, "hourlyRate"),
        payout: text(data, "payout", "transfer"),
        iban: text(data, "iban"),
        note: text(data, "note"),
        isAdmin: isAdmin(user()) ? checked(form, "isAdmin") : Boolean(existing?.isAdmin),
      };
      if (!payload.name) return;
      if (existing?.isAdmin && !payload.isAdmin && store.db.people.filter((entry) => entry.isAdmin).length <= 1) {
        toast("Es muss mindestens eine Admin-Person geben.", { tone: "crit", iconName: "alert" });
        return;
      }
      commit(() => {
        if (existing) Object.assign(existing, payload);
        else {
          const newId = slugId(payload.name, "person");
          store.db.people.push({ id: newId, active: true, joinedAt: todayISO(), color: "#8b5e3c", projects: [], ...payload });
        }
      });
      closeModal();
      toast(existing ? "Person gespeichert." : "Person angelegt.", { tone: "ok" });
      return;
    }

    case "person-access": {
      if (!isAdmin(person)) return;
      const target = store.db.people.find((entry) => entry.id === meta.id);
      if (!target) return;
      if (target.isAdmin && !checked(form, "isAdmin") && store.db.people.filter((entry) => entry.isAdmin).length <= 1) {
        toast("Es muss mindestens eine Admin-Person geben.", { tone: "crit", iconName: "alert" });
        return;
      }
      commit(() => {
        target.access = text(data, "access", target.access);
        if (isAdmin(user())) target.isAdmin = checked(form, "isAdmin");
        store.db.areas.forEach((area) => {
          const role = data[`area_${area.id}`] || "";
          const membership = store.db.memberships.find((entry) => entry.areaId === area.id && entry.personId === target.id);
          if (role && !membership) {
            store.db.memberships.push({ id: uid("member"), areaId: area.id, personId: target.id, role, status: area.sensitive && !isAdmin(user()) ? "requested" : "active", since: todayISO() });
          } else if (role && membership) {
            if (area.sensitive && !isAdmin(user())) return;
            if (membership.role === "lead" && role !== "lead") {
              const otherLead = store.db.memberships.some((entry) => entry.areaId === area.id && entry.role === "lead" && entry.status === "active" && entry.id !== membership.id);
              if (!otherLead) return;
            }
            membership.role = role;
            membership.status = "active";
          } else if (!role && membership) {
            if (area.sensitive && !isAdmin(user())) return;
            if (membership.role === "lead") {
              const otherLead = store.db.memberships.some((entry) => entry.areaId === area.id && entry.role === "lead" && entry.status === "active" && entry.id !== membership.id);
              if (!otherLead) return;
            }
            store.db.memberships = store.db.memberships.filter((entry) => entry !== membership);
          }
        });
        activity(`hat den Zugang von ${target.name} geändert`, "person", target.id);
      });
      closeModal();
      toast("Zugang gespeichert.", { tone: "ok" });
      return;
    }

    case "message-send": {
      if (!can("messages.send", { person })) return;
      const subject = text(data, "subject");
      const body = text(data, "body");
      if (!subject || !body) {
        toast("Bitte Betreff und Text ausfüllen.", { tone: "crit" });
        return;
      }
      const all = checked(form, "all");
      const audience = { all, areaIds: all ? [] : list(data.areas), personIds: all ? [] : list(data.people) };
      if (!audience.all && !audience.areaIds.length && !audience.personIds.length) {
        toast("Bitte wählen, an wen die Nachricht geht.", { tone: "crit" });
        return;
      }
      const requiresAck = checked(form, "requiresAck");
      const message = {
        id: uid("msg"),
        subject,
        body,
        fromId: person.id,
        audience,
        requiresAck,
        dueDate: requiresAck ? text(data, "dueDate") || null : null,
        createdAt: now(),
        readBy: [person.id],
        ackedBy: [person.id],
        attachment: text(data, "attachment"),
      };
      commit(() => {
        store.db.messages.unshift(message);
        activity(`hat „${subject}“ geschrieben`, "message", message.id);
      });
      closeModal();
      toast("Nachricht geschickt.", { tone: "ok" });
      return;
    }

    case "task-comment": {
      const task = store.db.tasks.find((entry) => entry.id === meta.task);
      if (!task || !can("tasks.view", { person })) return;
      if (!canSeeTask(task, person)) return;
      const comment = text(data, "text");
      if (!comment) return;
      commit(() => {
        task.comments = task.comments || [];
        task.comments.push({ id: uid("comment"), personId: person.id, text: comment, at: now() });
        historyFor(task, "Kommentar geschrieben");
      });
      toast("Kommentar gespeichert.", { tone: "ok" });
      return;
    }

    case "time-save": {
      if (!can("time.view", { person })) return;
      const id = meta.id;
      const existing = id ? store.db.timeEntries.find((entry) => entry.id === id) : null;
      if (existing && existing.personId !== person.id) return;
      const date = text(data, "date");
      const start = text(data, "start");
      const end = text(data, "end");
      if (!date || !start || !end) {
        toast("Bitte Datum, Beginn und Ende ausfüllen.", { tone: "crit" });
        return;
      }
      commit(() => {
        if (existing) {
          Object.assign(existing, { date, start, end, breakMinutes: num(data, "breakMinutes"), note: text(data, "note") });
        } else {
          store.db.timeEntries.push({ id: uid("time"), personId: person.id, date, start, end, breakMinutes: num(data, "breakMinutes"), note: text(data, "note"), taskId: null, eventId: null });
        }
        activity(`hat eine Zeit eingetragen`, "time", date);
      });
      closeModal();
      toast("Zeit gespeichert.", { tone: "ok" });
      return;
    }

    case "profile-save": {
      const target = user();
      if (!target) return;
      commit(() => {
        target.name = text(data, "name", target.name);
        target.role = text(data, "role", target.role);
        target.email = text(data, "email", target.email);
        target.phone = text(data, "phone", target.phone);
        target.skills = parseList(text(data, "skills"));
        target.note = text(data, "note");
      });
      toast("Profil gespeichert.", { tone: "ok" });
      return;
    }

    case "settings-org": {
      if (!can("settings.manage", { person })) return;
      commit(() => {
        store.db.settings.orgName = text(data, "orgName");
        store.db.settings.venue = text(data, "venue");
        store.db.settings.address = text(data, "address");
        store.db.settings.email = text(data, "email");
        store.db.settings.phone = text(data, "phone");
        store.db.settings.website = text(data, "website");
        store.db.settings.rooms = parseList(text(data, "rooms"));
        store.db.settings.categories = parseList(text(data, "categories"));
      });
      toast("Organisation gespeichert.", { tone: "ok" });
      return;
    }

    case "area-create": {
      if (!can("settings.manage", { person })) return;
      const name = text(data, "name");
      const short = text(data, "short").toUpperCase();
      if (!name || !short) return;
      commit(() => {
        store.db.areas.push({ id: slugId(short.toLowerCase(), "area"), name, short, description: "", sensitive: false, archived: false, color: "#8b5e3c" });
      });
      toast("Bereich angelegt.", { tone: "ok" });
      return;
    }

    case "area-save": {
      if (!can("settings.manage", { person })) return;
      const area = store.db.areas.find((entry) => entry.id === meta.area);
      if (!area) return;
      commit(() => {
        area.name = text(data, "name", area.name);
        area.short = text(data, "short", area.short).toUpperCase();
        area.description = text(data, "description", area.description);
        area.color = text(data, "color", area.color);
        area.sensitive = checked(form, "sensitive");
      });
      toast("Bereich gespeichert.", { tone: "ok" });
      return;
    }

    case "area-add-member": {
      const area = store.db.areas.find((entry) => entry.id === meta.area);
      if (!area || !(isAdmin(person) || isLead(area.id, person.id))) return;
      const personId = text(data, "personId");
      const role = text(data, "role", "member");
      if (!personId) return;
      if (store.db.memberships.some((entry) => entry.areaId === area.id && entry.personId === personId)) return;
      commit(() => {
        store.db.memberships.push({ id: uid("member"), areaId: area.id, personId, role, status: area.sensitive && !isAdmin(user()) ? "requested" : "active", since: todayISO() });
      });
      closeModal();
      toast(area.sensitive ? "Anfrage gestellt. Ein Admin bestätigt." : "Person aufgenommen.", { tone: "ok" });
      return;
    }

    case "funding-save": {
      if (!can("funding.manage", { person })) return;
      const name = text(data, "name");
      if (!name) return;
      commit(() => {
        store.db.funding.push({
          id: uid("funding"),
          name,
          funder: text(data, "funder"),
          program: text(data, "program"),
          budget: num(data, "budget"),
          spent: 0,
          deadline: text(data, "deadline") || null,
          status: "active",
          managerId: person.id,
          positions: [],
          notes: text(data, "notes"),
        });
      });
      closeModal();
      toast("Förderprojekt angelegt.", { tone: "ok" });
      return;
    }

    case "funding-position": {
      if (!can("funding.manage", { person })) return;
      const project = store.db.funding.find((entry) => entry.id === meta.id);
      if (!project) return;
      const name = text(data, "name");
      if (!name) return;
      commit(() => {
        project.positions = project.positions || [];
        project.positions.push({ name, budget: num(data, "budget"), spent: num(data, "spent") });
      });
      closeModal();
      toast("Position hinzugefügt.", { tone: "ok" });
      return;
    }

    case "gema-save": {
      if (!can("gema.manage", { person })) return;
      const eventId = meta.event;
      const existing = store.db.gema.find((entry) => entry.eventId === eventId);
      const payload = {
        eventId,
        registered: text(data, "registered") === "1",
        setlistStatus: text(data, "setlistStatus", "open"),
        audience: data.audience === "" ? null : num(data, "audience"),
        fee: data.fee === "" ? 0 : num(data, "fee"),
        notes: text(data, "notes"),
      };
      commit(() => {
        if (existing) Object.assign(existing, payload);
        else store.db.gema.push({ id: uid("gema"), ...payload });
      });
      closeModal();
      toast("GEMA-Angaben gespeichert.", { tone: "ok" });
      return;
    }

    case "template-save": {
      if (!can("tasks.create", { person })) return;
      const id = meta.id;
      const existing = id ? store.db.templates.find((entry) => entry.id === id) : null;
      const name = text(data, "name");
      const areaId = text(data, "areaId");
      if (!name || !areaId) {
        toast("Bitte Name und Bereich ausfüllen.", { tone: "crit" });
        return;
      }
      const parsedTasks = String(data.tasks || "").split(/\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
        const [title, offset, kind, start, end] = line.split("|").map((part) => part.trim());
        return {
          title,
          dueOffset: Number.parseInt(offset || "0", 10) || 0,
          kind: ["task", "shift", "purchase"].includes(kind) ? kind : "task",
          start: start || (kind === "shift" ? "18:00" : ""),
          end: end || (kind === "shift" ? "22:00" : ""),
        };
      }).filter((task) => task.title);
      commit(() => {
        if (existing) {
          Object.assign(existing, { name, areaId, description: text(data, "description"), tasks: parsedTasks });
        } else {
          store.db.templates.push({ id: uid("tpl"), name, areaId, description: text(data, "description"), tasks: parsedTasks, createdAt: now() });
        }
      });
      closeModal();
      toast("Ablauf gespeichert.", { tone: "ok" });
      return;
    }

    case "template-start": {
      if (!can("tasks.create", { person })) return;
      const template = store.db.templates.find((entry) => entry.id === meta.template);
      const event = store.db.events.find((entry) => entry.id === text(data, "eventId"));
      const baseDate = event?.date || text(data, "date") || todayISO();
      if (!template) return;
      let plan = null;
      if (event) {
        plan = store.db.plans.find((entry) => entry.id === event.planId);
        if (!plan) {
          plan = { id: uid("plan"), eventId: event.id, title: `Planung: ${event.title}`, areaId: event.areaId, ownerId: person.id, status: "active", notes: "", createdAt: now() };
          event.planId = plan.id;
          store.db.plans.push(plan);
        }
      }
      if (!event && !text(data, "date")) {
        toast("Bitte einen Termin oder ein Datum wählen.", { tone: "crit" });
        return;
      }
      let created = 0;
      commit(() => {
        if (plan && !store.db.plans.includes(plan)) store.db.plans.push(plan);
        template.tasks.forEach((entry) => {
          const rawDue = addDays(baseDate, Number(entry.dueOffset) || 0);
          const dueDate = rawDue < todayISO() ? todayISO() : rawDue;
          if (event && plan && store.db.tasks.some((task) => task.planId === plan.id && task.title === entry.title)) return;
          if (!event && store.db.tasks.some((task) => task.areaId === template.areaId && task.title === entry.title && task.createdAt?.slice(0, 10) === todayISO())) return;
          const kind = entry.kind || "task";
          store.db.tasks.push({
            id: uid("task"),
            title: entry.title,
            description: "",
            areaId: template.areaId,
            planId: plan?.id || null,
            eventId: event?.id || null,
            assigneeId: null,
            status: "open",
            priority: "normal",
            dueDate,
            date: kind === "shift" ? baseDate : null,
            start: kind === "shift" ? (entry.start || "18:00") : null,
            end: kind === "shift" ? (entry.end || "22:00") : null,
            kind,
            checklist: [],
            tags: [],
            createdBy: person.id,
            createdAt: now(),
            updatedAt: now(),
            completedAt: null,
            completedBy: null,
            blocked: null,
            request: null,
            recurrence: null,
            comments: [],
            history: [{ at: now(), personId: person.id, text: `Aus Ablauf „${template.name}“ angelegt` }],
          });
          created += 1;
        });
        activity(`hat ${created} Aufgaben aus „${template.name}“ angelegt`, "template", template.id);
      });
      closeModal();
      toast(`${created} Aufgaben angelegt.`, { tone: "ok" });
      if (event) location.hash = `#/events/${event.id}?tab=tasks`;
      return;
    }

    case "member-save": {
      const me = user();
      const allowed = store.db.memberships.some((entry) => entry.areaId === "mi" && entry.personId === me.id && entry.status === "active") || isAdmin(me);
      if (!allowed) return;
      const id = meta.id;
      const existing = id ? store.db.members.find((entry) => entry.id === id) : null;
      const status = text(data, "status", "active");
      const payload = {
        name: text(data, "name"),
        type: text(data, "type", "verein"),
        since: text(data, "since") || todayISO(),
        email: text(data, "email"),
        address: text(data, "address"),
        fee: num(data, "fee"),
        interval: text(data, "interval", "yearly"),
        status,
        ended: status === "ended" ? (text(data, "ended") || todayISO()) : "",
        note: text(data, "note"),
      };
      if (!payload.name) return;
      commit(() => {
        if (existing) Object.assign(existing, payload);
        else store.db.members.push({ id: uid("member"), ...payload });
      });
      closeModal();
      toast("Mitglied gespeichert.", { tone: "ok" });
      return;
    }

    case "foodtruck-item": {
      const eventId = meta.event;
      const allowed = store.db.memberships.some((entry) => entry.areaId === "ft" && entry.personId === person.id && entry.status === "active") || can("inventory.manage", { person }) || isAdmin(person);
      if (!allowed) return;
      const name = text(data, "name");
      if (!name) return;
      let menu = store.db.foodtruck.find((entry) => entry.eventId === eventId);
      commit(() => {
        if (!menu) {
          menu = { id: uid("ftmenu"), eventId, items: [], notes: "" };
          store.db.foodtruck.push(menu);
        }
        menu.items.push({ id: uid("ftitem"), name, price: num(data, "price"), portions: num(data, "portions"), cost: num(data, "cost") });
      });
      closeModal();
      toast("Gericht hinzugefügt.", { tone: "ok" });
      return;
    }

    case "task-block": {
      const task = store.db.tasks.find((entry) => entry.id === meta.id);
      if (!task || task.assigneeId !== person.id) return;
      const reason = text(data, "reason");
      if (!reason) return;
      commit(() => {
        task.blocked = { reason, by: person.id, at: now() };
        historyFor(task, `Blockiert: ${reason}`);
      });
      closeModal();
      toast("Als blockiert markiert.", { tone: "" });
      return;
    }

    case "timesheet-reject": {
      if (!can("time.manage", { person })) return;
      const sheet = store.db.timesheets.find((entry) => entry.id === meta.id);
      if (!sheet) return;
      const reason = text(data, "reason");
      if (!reason) return;
      commit(() => {
        sheet.status = "rejected";
        sheet.note = reason;
        sheet.approvedBy = person.id;
        sheet.approvedAt = now();
      });
      closeModal();
      toast("Stundenzettel zurückgegeben.", { tone: "" });
      return;
    }

    default:
      console.warn("Unbekanntes Formular", formName);
  }
}

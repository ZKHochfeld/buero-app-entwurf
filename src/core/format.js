/* Deutsche Datums-, Zeit- und Geldformate inklusive Termine über Mitternacht. */

export const MONTHS = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];
export const WEEKDAYS_SHORT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
export const WEEKDAYS_LONG = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

export function toISODate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function todayISO() {
  return toISODate(new Date());
}

export function fromISO(iso) {
  const [year, month, day] = String(iso || "").slice(0, 10).split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1, 12, 0, 0, 0);
}

export function addDays(iso, days) {
  const date = fromISO(iso);
  date.setDate(date.getDate() + Number(days || 0));
  return toISODate(date);
}

export function addMonths(year, month, delta) {
  const date = new Date(year, month + delta, 1, 12);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function diffDays(fromIso, toIso) {
  const from = fromISO(fromIso);
  const to = fromISO(toIso);
  return Math.round((to - from) / 86400000);
}

export function isoWeekday(iso) {
  return (fromISO(iso).getDay() + 6) % 7; // 0 = Montag
}

export function isWeekend(iso) {
  return isoWeekday(iso) >= 5;
}

export function formatDate(iso, options = {}) {
  if (!iso) return "–";
  const { weekday = false, year = false, short = false } = options;
  const date = fromISO(iso);
  const day = short ? String(date.getDate()) : String(date.getDate()).padStart(2, "0");
  const month = short ? String(date.getMonth() + 1) : String(date.getMonth() + 1).padStart(2, "0");
  const base = year ? `${day}.${month}.${date.getFullYear()}` : `${day}.${month}.`;
  return `${weekday ? `${WEEKDAYS_LONG[(date.getDay() + 6) % 7]}, ` : ""}${base}`;
}

export function formatDateLong(iso) {
  return iso ? `${WEEKDAYS_LONG[isoWeekday(iso)]}, ${formatDate(iso, { year: true })}` : "–";
}

export function formatDateNumeric(iso) {
  return iso ? formatDate(iso, { year: true }) : "–";
}

export function formatMonthYear(year, month) {
  return `${MONTHS[month]} ${year}`;
}

export function monthKey(iso) {
  return String(iso || todayISO()).slice(0, 7);
}

export function monthLabel(key) {
  const [year, month] = String(key).split("-").map(Number);
  return `${MONTHS[(month || 1) - 1]} ${year}`;
}

export function formatTime(time) {
  return time ? String(time).slice(0, 5) : "";
}

export function formatTimeRange(start, end, overnight = false) {
  if (!start && !end) return "ganztägig";
  const base = `${formatTime(start) || "?"}–${formatTime(end) || "?"}`;
  return overnight ? `${base} (nächster Tag)` : base;
}

export function minutesOf(time) {
  if (!time) return 0;
  const [hours, minutes] = String(time).split(":").map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function timeFromMinutes(total) {
  const normalized = ((Math.round(total) % 1440) + 1440) % 1440;
  return `${String(Math.floor(normalized / 60)).padStart(2, "0")}:${String(normalized % 60).padStart(2, "0")}`;
}

export function durationMinutes(start, end) {
  let duration = minutesOf(end) - minutesOf(start);
  if (duration < 0) duration += 1440;
  return duration;
}

export function isOvernight(start, end) {
  return Boolean(start && end && minutesOf(end) <= minutesOf(start));
}

export function eventEndDate(event) {
  if (!event) return "";
  if (event.endDate) return event.endDate;
  return isOvernight(event.start, event.end) ? addDays(event.date, 1) : event.date;
}

export function eventStartMinutes(event) {
  return diffDays("1970-01-01", event.date) * 1440 + minutesOf(event.start);
}

export function eventEndMinutes(event) {
  return diffDays("1970-01-01", eventEndDate(event)) * 1440 + (minutesOf(event.end) || minutesOf(event.start) + 60);
}

export function eventsOverlap(first, second) {
  if (!first || !second) return false;
  if (!first.date || !second.date) return false;
  const aStart = eventStartMinutes(first);
  const aEnd = eventEndMinutes(first);
  const bStart = eventStartMinutes(second);
  const bEnd = eventEndMinutes(second);
  return aStart < bEnd && bStart < aEnd;
}

export function eventIsPast(event, now = new Date()) {
  if (!event) return false;
  const end = eventEndDate(event);
  if (end < toISODate(now)) return true;
  if (end > toISODate(now)) return false;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return currentMinutes >= (minutesOf(event.end) || 24 * 60);
}

export function eventIsToday(event, iso = todayISO()) {
  return event?.date === iso;
}

export function eventDateRange(event) {
  if (!event) return "–";
  const end = eventEndDate(event);
  return end !== event.date ? `${formatDate(event.date, { weekday: true })} bis ${formatDate(end, { weekday: true })}` : formatDate(event.date, { weekday: true });
}

export function relativeDue(iso, today = todayISO()) {
  if (!iso) return { text: "ohne Frist", tone: "muted", days: null };
  const days = diffDays(today, iso);
  if (days < 0) return { text: days === -1 ? "seit gestern überfällig" : `${Math.abs(days)} Tage überfällig`, tone: "crit", days };
  if (days === 0) return { text: "heute fällig", tone: "warn", days };
  if (days === 1) return { text: "morgen fällig", tone: "warn", days };
  if (days <= 3) return { text: `in ${days} Tagen`, tone: "warn", days };
  if (days <= 14) return { text: `in ${days} Tagen`, tone: "muted", days };
  return { text: formatDate(iso), tone: "muted", days };
}

export function formatEuro(value) {
  const number = Number(value);
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(Number.isFinite(number) ? number : 0);
}

export function formatNumber(value, digits = 0) {
  return new Intl.NumberFormat("de-DE", { maximumFractionDigits: digits }).format(Number(value) || 0);
}

export function parseEuro(value) {
  const text = String(value || "").trim();
  const normalized = text.includes(",")
    ? text.replace(/\./g, "").replace(",", ".")
    : text.replace(/[^\d.-]/g, "");
  return Math.round((Number.parseFloat(normalized) || 0) * 100) / 100;
}

export function formatDuration(minutes) {
  const total = Math.max(0, Math.round(Number(minutes) || 0));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")} Std.`;
}

export function formatTimestamp(timestamp) {
  if (!timestamp) return "–";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return String(timestamp);
  const isToday = toISODate(date) === todayISO();
  return isToday
    ? `heute, ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`
    : `${formatDate(toISODate(date))}, ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function monthMatrix(year, month) {
  const first = new Date(year, month, 1, 12);
  const lead = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < lead; i += 1) {
    const date = new Date(year, month, 1 - (lead - i), 12);
    cells.push({ iso: toISODate(date), day: date.getDate(), outside: true });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ iso: `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`, day, outside: false });
  }
  while (cells.length % 7 !== 0) {
    const last = fromISO(cells[cells.length - 1].iso);
    last.setDate(last.getDate() + 1);
    cells.push({ iso: toISODate(last), day: last.getDate(), outside: true });
  }
  return cells;
}

export function startOfWeek(iso) {
  return addDays(iso, -isoWeekday(iso));
}

export function weekDays(iso) {
  const start = startOfWeek(iso);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

export function currentWeekStart() {
  return startOfWeek(todayISO());
}

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 11) return "Guten Morgen";
  if (hour < 18) return "Guten Tag";
  return "Guten Abend";
}

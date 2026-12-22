export type VisitType = "in_clinic" | "video";

export const SLOT_GROUPS = [
  { id: "morning", label: "Morning", note: "8:00 AM – 12:00 PM" },
  { id: "afternoon", label: "Afternoon", note: "12:00 PM – 1:00 PM & 2:00 PM – 4:00 PM" },
  { id: "evening", label: "Evening", note: "4:00 PM – 7:00 PM" },
] as const;

export type SlotGroupId = (typeof SLOT_GROUPS)[number]["id"];

export function getSlotGroup(istHour: number): SlotGroupId {
  if (istHour < 12) return "morning";
  if (istHour < 16) return "afternoon";
  return "evening";
}

// IST helpers (display only; DB stores UTC)
export function toISTParts(date: Date) {
  const ist = new Date(date.getTime() + 330 * 60 * 1000);
  return {
    year: ist.getUTCFullYear(),
    month: ist.getUTCMonth(),
    day: ist.getUTCDate(),
    hour: ist.getUTCHours(),
    minute: ist.getUTCMinutes(),
    weekday: ist.getUTCDay(),
  };
}

export function formatISTTime(date: Date) {
  const p = toISTParts(date);
  const h12 = p.hour % 12 === 0 ? 12 : p.hour % 12;
  const ampm = p.hour < 12 ? "AM" : "PM";
  return `${h12}:${String(p.minute).padStart(2, "0")} ${ampm}`;
}

export function formatISTDateLong(date: Date) {
  const p = toISTParts(date);
  const d = new Date(Date.UTC(p.year, p.month, p.day));
  return d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export function formatISTDateShort(date: Date) {
  const p = toISTParts(date);
  const d = new Date(Date.UTC(p.year, p.month, p.day));
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}

export function istDateKey(date: Date) {
  const p = toISTParts(date);
  return `${p.year}-${String(p.month + 1).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

export function makeRef(prefix: "BAMC" | "BAMO") {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${n}`;
}

export function isValidMobile(m: string) {
  return /^[6-9]\d{9}$/.test(m.replace(/[\s\-+]/g, "").replace(/^91/, ""));
}

export function normalizeMobile(m: string) {
  const digits = m.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  return digits.slice(-10);
}

// Client-side demo session (NOT authentication or security).
// Staff role only filters visible menu items; no tokens/passwords/sessions.

export type DemoRole = "admin" | "reception" | "doctor" | "store" | "patient";
export type FamilyProfile = { id: string; name: string; age: string; gender: string; relation: string };

export const DEFAULT_FAMILY: FamilyProfile[] = [
  { id: "sample-1", name: "Sample Patient (Demo)", age: "42", gender: "Female", relation: "Self" },
  { id: "sample-2", name: "Sample Family Member (Demo)", age: "68", gender: "Male", relation: "Family" },
];

const ROLE_KEY = "biyyam-demo-role";
const FAMILY_KEY = "biyyam-demo-family";
const ACTIVE_KEY = "biyyam-demo-active-profile";

export function getDemoRole(): DemoRole | null {
  if (typeof window === "undefined") return null;
  const v = localStorage.getItem(ROLE_KEY);
  return (["admin", "reception", "doctor", "store", "patient"].includes(v || "") ? v : null) as DemoRole | null;
}
export function setDemoRole(role: DemoRole | null) {
  if (typeof window === "undefined") return;
  if (role) localStorage.setItem(ROLE_KEY, role); else localStorage.removeItem(ROLE_KEY);
}
export function getFamilyProfiles(): FamilyProfile[] {
  if (typeof window === "undefined") return DEFAULT_FAMILY;
  try {
    const raw = localStorage.getItem(FAMILY_KEY);
    if (!raw) return DEFAULT_FAMILY;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_FAMILY;
  } catch { return DEFAULT_FAMILY; }
}
export function setFamilyProfiles(list: FamilyProfile[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(FAMILY_KEY, JSON.stringify(list));
}
export function getActiveProfileId(): string {
  if (typeof window === "undefined") return DEFAULT_FAMILY[0].id;
  return localStorage.getItem(ACTIVE_KEY) || DEFAULT_FAMILY[0].id;
}
export function setActiveProfileId(id: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACTIVE_KEY, id);
}

// Menu visibility per PRD section 7 (demo only; not security)
export const ROLE_MENU: Record<DemoRole, string[]> = {
  admin: ["dashboard", "bookings", "doctors", "patients", "products", "orders", "inquiries", "content", "staff"],
  reception: ["dashboard", "bookings", "doctors", "patients", "inquiries"],
  doctor: ["dashboard", "bookings", "doctors", "patients"],
  store: ["dashboard", "products", "orders"],
  patient: [],
};

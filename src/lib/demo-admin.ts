import { NextResponse } from "next/server";
import { DEMO_PRODUCTS, type StoreProduct } from "@/lib/store-data";

// In-memory DEMO admin state (no authentication, no real staff/patient data).
// Shared with public APIs so edits made in the staff portal are visible immediately.

export type DemoInquiry = {
  id: string;
  name: string;
  mobile: string;
  branch: string | null;
  message: string;
  status: "new" | "resolved";
  createdAt: string;
};

export type DemoStaffMember = {
  id: string;
  name: string;
  mobile: string;
  role: "admin" | "reception" | "doctor" | "store";
  branch: string;
  status: "active" | "inactive";
};

export type DemoLeave = {
  id: string;
  doctorId: string; // "all" = hospital holiday
  doctorName: string;
  date: string; // YYYY-MM-DD (IST)
  note: string;
  createdAt: string;
};

export type DemoContentRow = {
  key: string;
  section: string;
  en: string;
  ml: string;
  ta: string;
};

export type DemoDoctorSchedule = {
  id: string;
  name: string;
  qualification: string;
  registration: string;
  experience: string; // kept blank until confirmed by the hospital
  branches: string;
  days: string;
  maxSlots: number;
  status: string;
};

const g = globalThis as unknown as {
  __biyyamDemoCatalog?: StoreProduct[];
  __biyyamDemoInquiries?: DemoInquiry[];
  __biyyamDemoStaff?: DemoStaffMember[];
  __biyyamDemoLeaves?: DemoLeave[];
  __biyyamDemoContent?: DemoContentRow[];
};

export function demoCatalog(): StoreProduct[] {
  if (!g.__biyyamDemoCatalog) g.__biyyamDemoCatalog = DEMO_PRODUCTS.map((p) => ({ ...p }));
  return g.__biyyamDemoCatalog;
}

function seedInquiries(): DemoInquiry[] {
  return [
    {
      id: "INQ-401",
      name: "Dummy Caller A",
      mobile: "9000000011",
      branch: "Edappal",
      message: "Enquiring about inpatient stay availability next month. (Sample inquiry)",
      status: "new",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "INQ-400",
      name: "Dummy Caller B",
      mobile: "9000000012",
      branch: "Video consultation",
      message: "Requested afternoon consultation timings. (Sample inquiry)",
      status: "new",
      createdAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "INQ-399",
      name: "Dummy Caller C",
      mobile: "9000000013",
      branch: "Store",
      message: "Asked whether PIN 679576 supports Cash on Delivery. (Sample inquiry)",
      status: "resolved",
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

export function demoInquiries(): DemoInquiry[] {
  if (!g.__biyyamDemoInquiries) g.__biyyamDemoInquiries = seedInquiries();
  return g.__biyyamDemoInquiries;
}

export function demoInquiryId() {
  const used = new Set(demoInquiries().map((i) => i.id));
  let n = 402;
  while (used.has(`INQ-${n}`)) n++;
  return `INQ-${n}`;
}

export function demoStaff(): DemoStaffMember[] {
  if (!g.__biyyamDemoStaff) {
    g.__biyyamDemoStaff = [
      { id: "ST-001", name: "Dummy Admin User", mobile: "9847000101", role: "admin", branch: "All branches", status: "active" },
      { id: "ST-002", name: "Dummy Receptionist", mobile: "9847000102", role: "reception", branch: "Edappal", status: "active" },
      { id: "ST-003", name: "Dr. Zainuddin Al Ameen", mobile: "9847000103", role: "doctor", branch: "Edappal", status: "active" },
      { id: "ST-004", name: "Dummy Store Manager", mobile: "9847000104", role: "store", branch: "Edappal", status: "active" },
    ];
  }
  return g.__biyyamDemoStaff;
}

export function demoLeaves(): DemoLeave[] {
  if (!g.__biyyamDemoLeaves) g.__biyyamDemoLeaves = [];
  return g.__biyyamDemoLeaves;
}

// Sample text from the screen designs. Translations are P1 placeholders until the hospital confirms them.
export const SEED_CONTENT: DemoContentRow[] = [
  {
    key: "hero.headline",
    section: "Home — Hero & Quick Actions",
    en: "Trusted Ayurveda, Marma & Unani Care in Edappal",
    ml: "എടപ്പാളിലെ വിശ്വസ്ത ആയുർവേദ, മർമ്മ, യുനാനി ചികിത്സ",
    ta: "எடப்பாளில் நம்பகமான ஆயுர்வேத, மர்ம மற்றும் யுனானி சிகிச்சை",
  },
  {
    key: "cta.book",
    section: "Home — Hero & Quick Actions",
    en: "Book Appointment",
    ml: "അപ്പോയിന്റ്മെന്റ് ബുക്ക് ചെയ്യുക",
    ta: "சந்திப்பை முன்பதிவு செய்யவும்",
  },
  {
    key: "hours.daily",
    section: "Footer — Address & Hours",
    en: "8:00 AM – 7:00 PM",
    ml: "രാവിലെ 8:00 – വൈകുന്നേരം 7:00",
    ta: "காலை 8:00 – மாலை 7:00",
  },
  {
    key: "booking.notice",
    section: "Booking — Visit & Confirmation",
    en: "Demo mode: no OTP or real patient records.",
    ml: "ഡെമോ മോഡ്: OTP ഇല്ല, യഥാർത്ഥ രോഗി വിവരങ്ങളും ഇല്ല.",
    ta: "டெமோ முறை: OTP இல்லை, உண்மையான நோயாளி தகவல்களும் இல்லை.",
  },
];

export function demoContentRows(): DemoContentRow[] {
  if (!g.__biyyamDemoContent) g.__biyyamDemoContent = SEED_CONTENT.map((r) => ({ ...r }));
  return g.__biyyamDemoContent;
}

export const DEMO_DOCTORS: DemoDoctorSchedule[] = [
  {
    id: "demo-doc-1",
    name: "Dr. Zainuddin Al Ameen",
    qualification: "BAMS",
    registration: "Reg. 10263",
    experience: "",
    branches: "Edappal",
    days: "Mon–Sat",
    maxSlots: 12,
    status: "Active",
  },
  {
    id: "demo-doc-2",
    name: "Dr. Mufeeda P",
    qualification: "BAMS",
    registration: "Reg. 38757",
    experience: "",
    branches: "Edappal, Video consultation",
    days: "Mon–Fri",
    maxSlots: 10,
    status: "Active",
  },
  {
    id: "demo-doc-3",
    name: "Dr. Shajahan TKV",
    qualification: "Qualification to be confirmed",
    registration: "Registration to be confirmed",
    experience: "",
    branches: "Alathiyur",
    days: "Tue, Thu, Sat",
    maxSlots: 8,
    status: "Active",
  },
];

export const ROLE_ACCESS_MATRIX = [
  { role: "Admin", menu: "All 9 modules", detail: "Full access to dashboard, bookings, doctors, patients, products, orders, inquiries, content and staff." },
  { role: "Reception", menu: "Dashboard, Bookings, Doctors, Patients, Inquiries", detail: "Basic patient details only; no clinical reports, store or settings." },
  { role: "Doctor", menu: "Dashboard, Bookings, Doctors, Patients", detail: "Own schedule and own assigned patients; clinical reports visible." },
  { role: "Store", menu: "Dashboard, Products, Orders", detail: "Store figures, stock, orders and prescriptions only." },
];

// Shared preview controls for the design's Data / Load / Empty / Err states.
export function previewState(state?: string | null): "normal" | "empty" | "error" | "loading" {
  return state === "empty" || state === "error" || state === "loading" ? state : "normal";
}

export function listResponse<T>(state: string | null, data: T[], label: string) {
  const mode = previewState(state);
  if (mode === "error") return NextResponse.json({ error: `Could not load ${label}. Please retry.` }, { status: 503 });
  if (mode === "empty" || mode === "loading") return NextResponse.json({ items: [], demo: true, preview: mode });
  return NextResponse.json({ items: data, demo: true });
}

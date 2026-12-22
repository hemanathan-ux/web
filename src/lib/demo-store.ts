import type { VisitType } from "@/lib/booking";

// In-memory DEMO fallback when DATABASE_URL is not configured.
// Fictional slots and bookings only. No real patient data.

export type DemoSlot = {
  id: string;
  doctorId: string;
  doctorName: string;
  qualification: string;
  departmentId: string;
  departmentName: string;
  branchId: string | null;
  branchName: string;
  startsAt: string;
  group: "morning" | "afternoon" | "evening";
  capacity: number;
  taken: number;
  available: number;
};

export type DemoBooking = {
  id: string;
  refNo: string;
  createdAt: string;
  visitType: VisitType;
  branchId: string | null;
  branchName: string;
  departmentId: string;
  departmentName: string;
  doctorId: string;
  doctorName: string;
  slotId: string;
  startsAt: string;
  patientName: string;
  age: string;
  gender: string;
  mobile: string;
  symptoms: string;
  fileName: string | null;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  notificationNote: string;
};

const doctors = [
  { id: "demo-doc-1", name: "Dr. Zainuddin Al Ameen", qualification: "BAMS", departmentId: "spine-neck-care", departmentName: "Spine & Neck Care" },
  { id: "demo-doc-2", name: "Dr. Mufeeda P", qualification: "BAMS", departmentId: "marma-orthopedic", departmentName: "Marma & Orthopedic" },
  { id: "demo-doc-3", name: "Dr. Shajahan TKV", qualification: "Qualification to be confirmed", departmentId: "liver-care", departmentName: "Liver Care" },
];

const g = globalThis as unknown as {
  __biyyamDemoSlots?: DemoSlot[];
  __biyyamDemoBookings?: DemoBooking[];
};

function buildSlots(): DemoSlot[] {
  const out: DemoSlot[] = [];
  const now = new Date();
  const todayIST = new Date(now.getTime() + 330 * 60 * 1000);
  const y = todayIST.getUTCFullYear(), m = todayIST.getUTCMonth(), d = todayIST.getUTCDate();
  for (let day = 0; day < 7; day++) {
    for (let hour = 8; hour < 19; hour++) {
      if (hour === 13) continue; // break 1-2 PM
      for (const minute of [0, 30]) {
        const utcMs = Date.UTC(y, m, d + day, 0, hour * 60 + minute - 330, 0);
        if (utcMs < now.getTime() + 15 * 60 * 1000) continue;
        const group = hour < 12 ? "morning" : hour < 16 ? "afternoon" : "evening";
        for (const doc of doctors) {
          for (const branch of [{ id: "demo-branch-edappal", name: "Edappal" }, { id: null, name: "Video consultation" }]) {
            out.push({
              id: `demo-slot-${day}-${hour}-${minute}-${doc.id}-${branch.id || "video"}`,
              doctorId: doc.id,
              doctorName: doc.name,
              qualification: doc.qualification,
              departmentId: doc.departmentId,
              departmentName: doc.departmentName,
              branchId: branch.id,
              branchName: branch.name,
              startsAt: new Date(utcMs).toISOString(),
              group,
              capacity: 1,
              taken: 0,
              available: 1,
            });
          }
        }
      }
    }
  }
  return out;
}

export function demoSlots(): DemoSlot[] {
  if (!g.__biyyamDemoSlots) g.__biyyamDemoSlots = buildSlots();
  return g.__biyyamDemoSlots;
}

export function demoBookings(): DemoBooking[] {
  if (!g.__biyyamDemoBookings) g.__biyyamDemoBookings = [];
  return g.__biyyamDemoBookings;
}

export function demoRefNo() {
  let n = Math.floor(1000 + Math.random() * 9000);
  const existing = new Set(demoBookings().map((b) => b.refNo));
  while (existing.has(`BAMC-${n}`)) n = Math.floor(1000 + Math.random() * 9000);
  return `BAMC-${n}`;
}

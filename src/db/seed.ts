import { config } from "dotenv";
config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { and, eq, sql } from "drizzle-orm";
import * as schema from "./schema";
import { SEED_BRANCHES, SEED_DEPARTMENTS, SEED_DOCTORS, SEED_PRODUCTS, SEED_SHIPPING_RULES, SEED_TREATMENTS } from "./seed-data";

function moneyRs(paise: number) { return paise; }

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Set it in web/.env.local (Neon Postgres).");
  const db = drizzle(neon(url), { schema });

  console.log("Seeding demo data (fictional only)...");

  // branches
  const branchIds: Record<string, string> = {};
  for (const b of SEED_BRANCHES) {
    const existing = await db.select().from(schema.branches).where(eq(schema.branches.name, b.name)).limit(1);
    if (existing[0]) { branchIds[b.name] = existing[0].id; }
    else {
      const [row] = await db.insert(schema.branches).values(b).returning();
      branchIds[b.name] = row.id;
    }
  }

  // departments
  const deptIds: Record<string, string> = {};
  for (const d of SEED_DEPARTMENTS) {
    const existing = await db.select().from(schema.departments).where(eq(schema.departments.slug, d.slug)).limit(1);
    if (existing[0]) { deptIds[d.slug] = existing[0].id; }
    else { const [row] = await db.insert(schema.departments).values(d).returning(); deptIds[d.slug] = row.id; }
  }

  // treatments
  for (const t of SEED_TREATMENTS) {
    const existing = await db.select().from(schema.treatments).where(eq(schema.treatments.slug, t.slug)).limit(1);
    if (!existing[0]) {
      await db.insert(schema.treatments).values({
        slug: t.slug,
        departmentId: deptIds[t.departmentSlug],
        translations: t.translations,
      });
    }
  }

  // doctor users + doctors
  const doctorIds: Record<string, string> = {};
  for (const [i, d] of SEED_DOCTORS.entries()) {
    const mobile = `900000000${i + 1}`;
    let user = (await db.select().from(schema.users).where(eq(schema.users.mobile, mobile)).limit(1))[0];
    if (!user) [user] = await db.insert(schema.users).values({ mobile, role: "doctor", active: true }).returning();
    const existing = await db.select().from(schema.doctors).where(eq(schema.doctors.name, d.name)).limit(1);
    if (existing[0]) { doctorIds[d.name] = existing[0].id; }
    else {
      const [row] = await db.insert(schema.doctors).values({
        userId: user.id,
        departmentId: deptIds[d.departmentSlug],
        name: d.name,
        qualification: d.qualification,
        specialization: d.specialization,
        regNo: d.regNo,
        experienceYears: d.experienceYears,
        photoKey: d.photoKey,
        active: true,
      }).returning();
      doctorIds[d.name] = row.id;
    }
  }

  // demo staff/admin users (fictional)
  const staff = [
    { mobile: "9000000011", role: "admin" as const },
    { mobile: "9000000012", role: "reception" as const },
    { mobile: "9000000013", role: "store" as const },
  ];
  for (const s of staff) {
    const exists = await db.select().from(schema.users).where(eq(schema.users.mobile, s.mobile)).limit(1);
    if (!exists[0]) await db.insert(schema.users).values({ ...s, active: true });
  }

  // slots: next 7 days, 8am-7pm, break 1-2pm, 30-min slots, capacity 2 per doctor
  const now = new Date();
  const startDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0));
  for (const doc of Object.values(doctorIds)) {
    for (let day = 0; day < 7; day++) {
      for (let hour = 8; hour < 19; hour++) {
        if (hour === 13) continue; // 1-2 PM break
        for (const minute of [0, 30]) {
          // Create IST-based slots by constructing UTC equivalent for IST (UTC+5:30)
          // 08:00 IST = 02:30 UTC
          const istMinutes = hour * 60 + minute;
          const utcMs = Date.UTC(startDay.getUTCFullYear(), startDay.getUTCMonth(), startDay.getUTCDate() + day, 0, istMinutes - 330, 0);
          const startsAt = new Date(utcMs);
          if (startsAt < new Date(now.getTime() - 60 * 60 * 1000)) continue; // skip past
          const exists = await db.select({ id: schema.slots.id }).from(schema.slots)
            .where(and(eq(schema.slots.doctorId, doc), eq(schema.slots.startsAt, startsAt))).limit(1);
          if (!exists[0]) {
            await db.insert(schema.slots).values({
              doctorId: doc,
              branchId: branchIds["Edappal"],
              startsAt,
              capacity: 2,
            });
          }
        }
      }
    }
  }

  // products
  for (const p of SEED_PRODUCTS) {
    const existing = await db.select().from(schema.products).where(eq(schema.products.slug, p.slug)).limit(1);
    if (!existing[0]) {
      await db.insert(schema.products).values({
        slug: p.slug,
        category: p.category,
        translations: { en: { name: p.name, description: p.description, ingredients: p.ingredients, dosage: p.dosage, safety: p.safety } },
        packSize: p.packSize,
        weightG: p.weightG,
        price: moneyRs(p.price),
        gstRate: p.gstRate,
        stock: p.stock,
        prescriptionRequired: p.prescriptionRequired,
        active: true,
      });
    }
  }

  // shipping rules
  for (const r of SEED_SHIPPING_RULES) {
    const exists = await db.select().from(schema.shippingRules).where(eq(schema.shippingRules.pinPrefix, r.pinPrefix)).limit(1);
    if (!exists[0]) await db.insert(schema.shippingRules).values(r);
  }

  // fictional sample patient + user
  const sampleMobile = "9999900001";
  let sampleUser = (await db.select().from(schema.users).where(eq(schema.users.mobile, sampleMobile)).limit(1))[0];
  if (!sampleUser) [sampleUser] = await db.insert(schema.users).values({ mobile: sampleMobile, role: "patient", active: true }).returning();
  let samplePatient = (await db.select().from(schema.patients).where(eq(schema.patients.userId, sampleUser.id)).limit(1))[0];
  if (!samplePatient) {
    [samplePatient] = await db.insert(schema.patients).values({ userId: sampleUser.id, name: "Sample Patient (Demo)", age: 42, gender: "Female", consentAt: new Date() }).returning();
  }

  // sample appointment (pending) if none
  const apptCount = await db.select({ c: sql<number>`count(*)` }).from(schema.appointments);
  if (Number(apptCount[0].c) === 0) {
    const firstSlot = (await db.select().from(schema.slots).orderBy(schema.slots.startsAt).limit(1))[0];
    const firstDoc = Object.values(doctorIds)[0];
    const spineDept = deptIds["spine-neck-care"];
    if (firstSlot && samplePatient) {
      await db.insert(schema.appointments).values({
        refNo: "BAMC-1001",
        patientId: samplePatient.id,
        slotId: firstSlot.id,
        departmentId: spineDept,
        visitType: "in_clinic",
        status: "pending",
        symptoms: "Demo sample booking (fictional).",
        branchId: branchIds["Edappal"],
        doctorId: firstDoc,
      });
    }
  }

  // sample inquiry
  const inqCount = await db.select({ c: sql<number>`count(*)` }).from(schema.inquiries);
  if (Number(inqCount[0].c) === 0) {
    await db.insert(schema.inquiries).values({ name: "Sample Enquiry (Demo)", mobile: "9999900002", message: "Demo enquiry: I would like to know clinic timings.", status: "new", branch: "Edappal" });
  }

  // gallery placeholders (keys reference real clinic photos to be uploaded later)
  const galCount = await db.select({ c: sql<number>`count(*)` }).from(schema.galleryImages);
  if (Number(galCount[0].c) === 0) {
    const cats = ["Campus","Therapy Rooms","Pharmacy","Women's Section"];
    let pos = 0;
    for (const c of cats) {
      for (let i = 1; i <= 2; i++) {
        await db.insert(schema.galleryImages).values({ category: c, imageKey: `gallery/${c.toLowerCase().replace(/[^a-z]+/g,'-')}-${i}.jpg`, caption: `${c} photo ${i} (replace with real clinic photo)`, position: pos++ });
      }
    }
  }

  // content keys
  const contentKeys = [
    { key: "clinic.phone", translations: { en: "0494 266 9806" } },
    { key: "clinic.email", translations: { en: "biyyamayurvedahospital@gmail.com" } },
    { key: "clinic.hours", translations: { en: "8:00 AM – 7:00 PM (Daily)" } },
  ];
  for (const c of contentKeys) {
    const exists = await db.select().from(schema.content).where(eq(schema.content.key, c.key)).limit(1);
    if (!exists[0]) await db.insert(schema.content).values(c);
  }

  console.log("Seed complete.");
  console.log({ branches: Object.keys(branchIds), departments: Object.keys(deptIds), doctors: Object.keys(doctorIds) });
}

main().catch((e) => { console.error(e); process.exit(1); });

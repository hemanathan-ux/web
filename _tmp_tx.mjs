import dotenv from 'dotenv';
dotenv.config({path:'.env.local'});
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { and, eq, sql } from 'drizzle-orm';
import { appointments, doctors, patients, slots, users } from './src/db/schema.ts';

const db = drizzle(neon(process.env.DATABASE_URL));

async function run() {
  const slotId = (await db.select({id: slots.id, doctorId: slots.doctorId, branchId: slots.branchId, startsAt: slots.startsAt, capacity: slots.capacity}).from(slots).limit(1))[0];
  console.log('slot', slotId);
  try {
    const result = await db.transaction(async (tx) => {
      const [slot] = await tx.select().from(slots).where(eq(slots.id, slotId.id)).limit(1);
      const [countRow] = await tx.select({ c: sql`count(*)::int` }).from(appointments).where(and(eq(appointments.slotId, slotId.id), sql`${appointments.status} in ('pending','confirmed','completed')`));
      return {slot: !!slot, taken: countRow?.c};
    });
    console.log('tx ok', result);
  } catch(e) {
    console.error('TX ERR', e.message);
    console.error(e.cause?.message || '');
  }
}
run().catch(e=>{ console.error('ERR', e.message); process.exit(1); });

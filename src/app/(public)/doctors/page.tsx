import Image from "next/image";
import Link from "next/link";
import { CalendarDays, BadgeCheck, Building2 } from "lucide-react";
import { DOCTORS } from "@/lib/site-data";

export const metadata = { title: "Our Doctors & Heritage" };

const pillars = [
  { title: "Authentic Tradition", text: "Rooted in Ayurveda Marma Chikitsa and Unani practice, guided by respect for classical knowledge." },
  { title: "Practitioner-Led Care", text: "Every plan is based on consultation and assessment by qualified practitioners." },
  { title: "Community Trust", text: "Serving families near Edappal with accessible, respectful care." },
];

const facilities = [
  { name: "Treatment Rooms", text: "Clean, calm spaces for consultations and therapies." },
  { name: "Pharmacy", text: "In-house pharmacy for traditional formulations (availability as confirmed by hospital)." },
  { name: "Women's Section", text: "A dedicated area for women patients." },
];

export default function DoctorsPage() {
  return (
    <>
      <section className="bg-surface border-b border-border">
        <div className="container-page py-10 lg:py-14">
          <p className="text-[14px] font-semibold text-primary mb-2">Our People & Heritage</p>
          <h1 className="font-headline text-on-background mb-3">Our Doctors &amp; Heritage</h1>
          <p className="text-[17px] text-muted max-w-[760px] leading-[1.8]">
            Biyyam Ayurveda Marma Chikitsalayam &amp; Unani Hospital brings together traditional care and a patient-first approach for the community near Edappal, Kerala.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-page grid gap-8 lg:grid-cols-2 items-start">
          <div>
            <h2 className="font-headline text-on-background mb-3">Our Heritage</h2>
            <p className="text-[16px] text-muted leading-[1.8] mb-4">
              Biyyam Ayurveda Marma Chikitsalayam &amp; Unani Hospital serves patients with traditional Ayurveda Marma Chikitsa and Unani care. The hospital’s focus is practical, respectful treatment guided by qualified practitioners.
            </p>
            <p className="text-[16px] text-muted leading-[1.8]">
              Located near Biyyam Regulator Cum Bridge, Edappal, the hospital welcomes local families and visiting patients. (Full heritage story to be confirmed by the hospital.)
            </p>
          </div>
          <div className="grid gap-3">
            {pillars.map((p) => (
              <div key={p.title} className="card-surface p-4 bg-surface-subtle">
                <h3 className="font-headline text-[17px] mb-1">{p.title}</h3>
                <p className="text-[14px] text-muted leading-[1.7]">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad bg-surface-subtle border-y border-border">
        <div className="container-page">
          <div className="mb-6">
            <h2 className="font-headline text-on-background mb-2">Our Doctors</h2>
            <p className="text-muted">Qualified practitioners. Profile details shown as confirmed by the hospital.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {DOCTORS.map((d) => (
              <article key={d.name} className="card-surface bg-white overflow-hidden flex flex-col">
                <div className="relative aspect-[4/4.5] bg-[#e8efe9]">
                  <Image src={d.photo} alt={`${d.name} (photo placeholder from design assets)`} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                </div>
                <div className="p-5 flex flex-col gap-3 flex-1">
                  <div>
                    <h3 className="font-headline text-[20px] text-on-background">{d.name}</h3>
                    <p className="text-[14px] text-primary font-medium">{d.specialization}</p>
                  </div>
                  <p className="text-[14px] text-muted leading-[1.7]">{d.bio}</p>
                  <dl className="grid gap-2 text-[14px]">
                    <div className="flex gap-2"><dt className="text-muted min-w-[100px]">Qualification</dt><dd className="text-on-background font-medium">{d.qualification}</dd></div>
                    <div className="flex gap-2"><dt className="text-muted min-w-[100px]">Registration</dt><dd className="text-on-background font-medium">{d.regNo}</dd></div>
                    <div className="flex gap-2"><dt className="text-muted min-w-[100px]">Experience</dt><dd className="text-on-background font-medium">{d.experience ?? "To be confirmed"}</dd></div>
                  </dl>
                  <div className="mt-auto pt-2">
                    <div className="inline-flex items-center gap-2 text-[12px] text-muted mb-3">
                      <BadgeCheck size={15} className="text-primary" aria-hidden="true" />
                      <span>Credentials shown as provided. Confirm before publishing.</span>
                    </div>
                    <Link href="/book" className="inline-flex w-full items-center justify-center gap-2 min-h-[48px] px-5 rounded-[8px] bg-primary text-on-primary font-semibold hover:bg-[#124f3a]">
                      <CalendarDays size={16} aria-hidden="true" /> Book appointment
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-page">
          <h2 className="font-headline text-on-background mb-2">Facilities</h2>
          <p className="text-muted mb-6">Spaces designed for calm, practical care.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {facilities.map((f) => (
              <div key={f.name} className="card-surface p-5">
                <Building2 size={24} className="text-primary mb-3" aria-hidden="true" />
                <h3 className="font-headline text-[18px] mb-2">{f.name}</h3>
                <p className="text-[14px] text-muted leading-[1.7]">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

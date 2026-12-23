"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, ChevronRight, Leaf } from "lucide-react";
import { DOCTORS, TREATMENTS } from "@/lib/site-data";

type Category = "all" | "spine" | "marma" | "liver" | "urinary" | "panchakarma";

const FILTERS: { key: Category; label: string }[] = [
  { key: "all", label: "All" },
  { key: "spine", label: "Spine & Neck" },
  { key: "marma", label: "Marma & Orthopedic" },
  { key: "liver", label: "Liver Care" },
  { key: "urinary", label: "Urinary Health" },
  { key: "panchakarma", label: "Panchakarma" },
];

const CATEGORY_BY_SLUG: Record<string, Exclude<Category, "all">> = {
  "spine-neck-care": "spine",
  "marma-orthopedic": "marma",
  "liver-care": "liver",
  "urinary-health": "urinary",
  panchakarma: "panchakarma",
};

const BLOCKS: Record<string, { badge: string; title: string; description: string; expect: [string, string]; typical: string }> = {
  "spine-neck-care": {
    badge: "Spine & Neck",
    title: "Spine & Neck Care",
    description:
      "Classical external therapies and supportive rehabilitation for neck stiffness, lower back discomfort, and related mobility concerns, guided by physician assessment.",
    expect: [
      "Detailed consultation and physical assessment by a physician",
      "Personalised plan; therapies such as warm oil applications may be advised",
    ],
    typical: "Typical visit: ~30 min consultation • Session plan decided after assessment • OP care",
  },
  "marma-orthopedic": {
    badge: "Marma & Orthopedic",
    title: "Marma & Joint Care",
    description:
      "Traditional Kerala Marma Chikitsa techniques combined with supportive therapies to help joint comfort, posture, and everyday movement.",
    expect: [
      "Review of symptoms and prior reports/scans if available",
      "Targeted Marma or supportive therapy only as advised after assessment",
    ],
    typical: "Typical visit: ~30 min consultation • Care plan after assessment • OP care",
  },
  "liver-care": {
    badge: "Liver Care",
    title: "Liver Wellness",
    description:
      "Integrated Ayurveda and Unani internal regimens focused on digestive balance, metabolic support, and practical dietary guidance under practitioner supervision.",
    expect: [
      "Evaluation of history, diet, and recent lab reports if available",
      "Personalised herbal/diet regimen prescribed only when appropriate",
    ],
    typical: "Typical visit: ~25–30 min consultation • Follow-up as advised • OP care",
  },
  "urinary-health": {
    badge: "Urinary Health",
    title: "Urinary Health",
    description:
      "Gentle, physician-monitored herbal and Unani supportive care for urinary comfort and related concerns, with confidential consultation.",
    expect: [
      "Confidential one-on-one review of symptoms and medical history",
      "Personalised hydration, diet, and herbal regimen as advised",
    ],
    typical: "Typical visit: ~25 min consultation • Confidential OP care",
  },
  panchakarma: {
    badge: "Panchakarma",
    title: "Panchakarma",
    description:
      "Structured classical cleansing and restorative procedures administered by trained therapists under physician supervision, planned only after suitability assessment.",
    expect: [
      "Pre-therapy evaluation to confirm suitability and readiness",
      "Step-by-step schedule with post-therapy diet and after-care guidance",
    ],
    typical: "Typical plan: duration decided by doctor after assessment • Supervised sessions",
  },
};

const CONSULT_STEPS = [
  { n: "1", title: "Physician Evaluation", text: "Meet a registered doctor to review your health history, concerns, and reports." },
  { n: "2", title: "Personalized Care Plan", text: "Receive a clear plan for therapies, medicines, and diet guidance as advised." },
  { n: "3", title: "Guided Follow-up", text: "Continue with at-home care or in-hospital sessions with regular check-ins." },
];

export function TreatmentsView() {
  const [filter, setFilter] = useState<Category>("all");

  const visible = useMemo(
    () => TREATMENTS.filter((t) => filter === "all" || CATEGORY_BY_SLUG[t.slug] === filter),
    [filter],
  );

  return (
    <>
      <section className="bg-surface border-b border-border">
        <div className="container-page py-10 lg:py-14">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[14px] text-muted mb-4">
            <Link href="/" className="text-primary font-medium hover:underline underline-offset-4">Home</Link>
            <ChevronRight size={14} aria-hidden="true" className="text-muted" />
            <span aria-current="page" className="text-on-background">Treatments &amp; Specialties</span>
          </nav>
          <h1 className="font-headline text-on-background mb-3">Treatments &amp; Specialties</h1>
          <p className="text-[17px] text-muted max-w-[760px] leading-[1.8]">
            Structured Kerala Ayurveda, Marma Chikitsa, and Unani care guided by registered physicians at Biyyam Ayurveda Hospital, Edappal.
          </p>
        </div>
      </section>

      <div className="sticky top-[113px] z-20 bg-background/95 backdrop-blur border-b border-border">
        <div className="container-page py-3 overflow-x-auto">
          <div className="flex gap-2 min-w-max" role="tablist" aria-label="Treatment categories">
            {FILTERS.map((f) => {
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f.key)}
                  className={`min-h-[44px] px-4 inline-flex items-center rounded-full border text-[14px] font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? "bg-primary text-on-primary border-primary"
                      : "bg-surface text-on-background border-border hover:border-primary/40 hover:bg-surface-subtle"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <section className="section-pad" aria-label="Treatment details">
        <div className="container-page grid gap-6">
          {visible.map((t, idx) => {
            const block = BLOCKS[t.slug];
            const imageLeft = idx % 2 === 0;
            return (
              <article
                key={t.slug}
                id={t.slug}
                className="card-surface bg-surface overflow-hidden scroll-mt-[190px]"
              >
                <div className={`grid md:grid-cols-2 gap-0 items-stretch ${!imageLeft ? "md:[&>*:first-child]:order-2" : ""}`}>
                  <div className="relative min-h-[260px] md:min-h-[360px] bg-[#e8efe9]">
                    <Image
                      src={t.image}
                      alt={`${block.title} - Biyyam Ayurveda`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </div>
                  <div className="p-6 md:p-8 flex flex-col justify-center gap-4">
                    <span className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full bg-primary-container/50 text-on-primary-container border border-primary/10">
                      <Leaf size={14} className="text-primary" aria-hidden="true" />
                      <span className="text-[13px] font-semibold">{block.badge}</span>
                    </span>
                    <div>
                      <h2 className="font-headline text-[26px] text-on-background mb-2">{block.title}</h2>
                      <p className="text-[16px] text-muted leading-[1.8]">{block.description}</p>
                    </div>
                    <div className="bg-surface-subtle border border-border rounded-[10px] p-4">
                      <h3 className="font-headline text-[16px] text-on-background mb-3">What to expect</h3>
                      <ul className="space-y-2">
                        {block.expect.map((item) => (
                          <li key={item} className="flex gap-2.5 text-[14px] text-on-background leading-[1.7]">
                            <CheckCircle2 size={17} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <p className="text-[13px] text-muted leading-[1.7]">{block.typical}</p>
                    <div className="flex flex-wrap gap-3 pt-1">
                      <Link
                        href={`/book?department=${encodeURIComponent(t.slug)}`}
                        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-full bg-primary text-on-primary font-semibold hover:bg-[#124f3a]"
                      >
                        <CalendarDays size={16} aria-hidden="true" /> Consult for this Treatment
                      </Link>
                      <Link
                        href={`/treatments/${t.slug}`}
                        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-full border border-primary text-primary font-semibold hover:bg-primary-container/30"
                      >
                        Learn more
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section-pad bg-surface-subtle border-y border-border" aria-labelledby="consult-steps-heading">
        <div className="container-page">
          <h2 id="consult-steps-heading" className="font-headline text-on-background mb-6">How a Consultation Works</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {CONSULT_STEPS.map((s) => (
              <li key={s.n} className="card-surface bg-white p-5 flex gap-4 items-start">
                <span className="h-9 w-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold shrink-0">{s.n}</span>
                <div>
                  <h3 className="font-headline text-[18px] text-on-background mb-1">{s.title}</h3>
                  <p className="text-[14px] text-muted leading-[1.7]">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="doctors" className="section-pad" aria-labelledby="doctors-heading">
        <div className="container-page">
          <div className="flex items-end justify-between gap-4 mb-6 flex-wrap">
            <div>
              <h2 id="doctors-heading" className="font-headline text-on-background mb-2">Doctors for Consultation</h2>
              <p className="text-muted">Consult with our registered practitioners. Details shown are as provided by the hospital.</p>
            </div>
            <Link href="/doctors" className="inline-flex items-center gap-2 min-h-[48px] text-primary font-semibold hover:underline">
              View all doctors <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {DOCTORS.map((doc) => (
              <article key={doc.name} className="card-surface bg-surface p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="relative w-20 h-20 rounded-[10px] overflow-hidden border border-border bg-surface-subtle shrink-0">
                    <Image src={doc.photo} alt={`Portrait of ${doc.name}`} fill className="object-cover" sizes="80px" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-headline text-[18px] text-on-background leading-snug mb-1">{doc.name}</h3>
                    <p className="text-[14px] text-muted leading-[1.6]">
                      {doc.qualification}
                      {doc.experience ? ` • Experience: ${doc.experience}` : ""}
                    </p>
                    <p className="text-[13px] text-muted mt-1">{doc.specialization}</p>
                    <span className="inline-flex items-center mt-2 px-2.5 py-1 rounded-[6px] bg-[#eef3ff] text-[#1a3d7a] text-[12px] font-medium border border-[#d7e2fb]">
                      Reg. No. {doc.regNo}
                    </span>
                  </div>
                </div>
                <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
                  <span className="text-[13px] text-muted">By appointment</span>
                  <Link
                    href="/book"
                    className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full border-2 border-primary text-primary font-semibold hover:bg-primary-container/30"
                  >
                    Book
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <p className="text-[12px] text-muted mt-4">Doctor availability, experience, and registration details should be confirmed by the hospital before publishing as final.</p>
        </div>
      </section>
    </>
  );
}

import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { TREATMENTS } from "@/lib/site-data";
import { SITE } from "@/lib/utils";

export const metadata = { title: "Treatments & Specialties" };

const steps = [
  { n: "1", title: "Consultation", text: "Meet a practitioner and share your concerns and history." },
  { n: "2", title: "Personalised plan", text: "Receive a care plan suited to your assessment." },
  { n: "3", title: "Follow-up", text: "Get guidance and follow-up as advised." },
];

const faqs = [
  { q: "Do I need to book before visiting?", a: "Booking is recommended so you can choose a convenient slot. You can also call the hospital for help." },
  { q: "Do you offer video consultations?", a: "Video consultation can be selected during booking (availability depends on slots). The consultation link/process will be confirmed by the hospital." },
  { q: "What should I bring to my first visit?", a: "Bring any previous reports or prescriptions, a list of current medicines, and arrive a little early." },
  { q: "Are treatments the same for everyone?", a: "No. Care is decided by the practitioner after consultation and assessment." },
];

export default function TreatmentsPage() {
  return (
    <>
      <section className="bg-surface border-b border-border">
        <div className="container-page py-10 lg:py-14">
          <p className="text-[14px] font-semibold text-primary mb-2">Care & Specialties</p>
          <h1 className="font-headline text-on-background mb-3">Treatments &amp; Specialties</h1>
          <p className="text-[17px] text-muted max-w-[720px] leading-[1.8]">
            Focused traditional care across five departments. Each plan is advised by a qualified practitioner after consultation.
          </p>
        </div>
      </section>

      {/* Sticky filter tabs */}
      <div className="sticky top-[113px] z-20 bg-background/95 backdrop-blur border-b border-border">
        <div className="container-page py-3 overflow-x-auto">
          <div className="flex gap-2 min-w-max">
            {TREATMENTS.map((t, i) => (
              <a key={t.slug} href={`#${t.slug}`} className={`min-h-[44px] px-4 inline-flex items-center rounded-full border text-[14px] font-semibold whitespace-nowrap ${i === 0 ? "bg-primary text-on-primary border-primary" : "bg-surface text-on-background border-border hover:border-primary/40"}`}>
                {t.name}
              </a>
            ))}
          </div>
        </div>
      </div>

      <section className="section-pad">
        <div className="container-page grid gap-5">
          {TREATMENTS.map((t) => (
            <article id={t.slug} key={t.slug} className="card-surface p-5 md:p-6 scroll-mt-[190px]">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="max-w-[760px]">
                  <p className="text-[13px] font-semibold text-primary mb-1">Department</p>
                  <h2 className="font-headline text-[24px] text-on-background mb-2">{t.name}</h2>
                  <p className="text-[16px] text-muted leading-[1.8] mb-4">{t.short}</p>
                  <div className="flex flex-wrap gap-3">
                    <Link href={`/treatments/${t.slug}`} className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-[8px] border border-primary text-primary font-semibold hover:bg-primary-container/30">
                      Learn more <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                    <Link href={`/book?department=${encodeURIComponent(t.slug)}`} className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-[8px] bg-primary text-on-primary font-semibold hover:bg-[#124f3a]">
                      <CalendarDays size={16} aria-hidden="true" /> Book consultation
                    </Link>
                  </div>
                </div>
                <div className="shrink-0 bg-surface-subtle border border-border rounded-[12px] p-4 md:w-[260px]">
                  <p className="text-[13px] font-semibold text-on-background mb-1">Consultation-led care</p>
                  <p className="text-[13px] text-muted leading-[1.7]">Treatment plans are personalised after assessment by a qualified practitioner.</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section-pad bg-surface-subtle border-y border-border">
        <div className="container-page">
          <h2 className="font-headline text-on-background mb-2">How a consultation works</h2>
          <p className="text-muted mb-6">Simple, clear steps for your visit.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="card-surface bg-white p-5">
                <div className="h-9 w-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold mb-3">{s.n}</div>
                <h3 className="font-headline text-[18px] mb-2">{s.title}</h3>
                <p className="text-[14px] text-muted leading-[1.7]">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_360px]">
          <div>
            <h2 className="font-headline text-on-background mb-4">Frequently asked questions</h2>
            <div className="space-y-3">
              {faqs.map((f) => (
                <details key={f.q} className="card-surface p-4 group">
                  <summary className="cursor-pointer list-none font-semibold text-on-background flex items-center justify-between gap-4 min-h-[28px]">
                    <span>{f.q}</span>
                    <span className="text-primary text-[20px] leading-none group-open:rotate-45 transition-transform" aria-hidden="true">+</span>
                  </summary>
                  <p className="text-[14px] text-muted leading-[1.8] mt-3 pr-6">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <aside className="card-surface p-5 bg-white h-fit">
            <h3 className="font-headline text-[20px] mb-2">Need help choosing?</h3>
            <p className="text-[14px] text-muted leading-[1.7] mb-4">Call us and our team will guide you to the right department.</p>
            <a href={`tel:${SITE.phoneTel}`} className="inline-flex w-full items-center justify-center min-h-[48px] px-5 rounded-[8px] bg-primary text-on-primary font-semibold hover:bg-[#124f3a] mb-2">Call {SITE.phone}</a>
            <Link href="/book" className="inline-flex w-full items-center justify-center min-h-[48px] px-5 rounded-[8px] border border-primary text-primary font-semibold hover:bg-primary-container/30">Book appointment</Link>
          </aside>
        </div>
      </section>
    </>
  );
}

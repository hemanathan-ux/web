import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, CheckCircle2, Clock, Phone } from "lucide-react";
import { TREATMENT_DETAILS, TREATMENTS } from "@/lib/site-data";
import { SITE } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return TREATMENTS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const t = TREATMENT_DETAILS[slug as keyof typeof TREATMENT_DETAILS];
  return { title: t ? `${t.name} | Treatments` : "Treatment" };
}

export default async function TreatmentDetailPage({ params }: Props) {
  const { slug } = await params;
  const t = TREATMENT_DETAILS[slug as keyof typeof TREATMENT_DETAILS];
  if (!t) notFound();

  return (
    <>
      <section className="bg-surface border-b border-border">
        <div className="container-page py-10 lg:py-14 grid gap-8 lg:grid-cols-[1fr_420px] items-center">
          <div>
            <p className="text-[14px] text-muted mb-3"><Link href="/treatments" className="hover:text-primary underline-offset-4 hover:underline">Treatments</Link> <span aria-hidden="true">/</span> <span className="text-on-background">{t.name}</span></p>
            <p className="text-[14px] font-semibold text-primary mb-2">Department</p>
            <h1 className="font-headline text-on-background mb-3">{t.name}</h1>
            <p className="text-[17px] text-muted max-w-[760px] leading-[1.8]">{t.summary}</p>
          </div>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] border border-border bg-[#e8efe9]">
            <Image
              src={TREATMENTS.find((x) => x.slug === slug)?.image ?? "/images/gallery-1.png"}
              alt={`${t.name} (clinic photo)`}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 420px"
            />
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-8">
            <div>
              <h2 className="font-headline text-[24px] mb-3">Overview</h2>
              <p className="text-[16px] text-muted leading-[1.8]">{t.overview}</p>
            </div>
            <div>
              <h2 className="font-headline text-[24px] mb-3">Who should consult</h2>
              <ul className="space-y-2">
                {t.who.map((item) => (
                  <li key={item} className="flex gap-3 text-[15px] text-on-background leading-[1.7]">
                    <CheckCircle2 size={18} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-headline text-[24px] mb-3">Therapies &amp; approach</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {t.therapies.map((item) => (
                  <div key={item} className="card-surface p-4 bg-surface-subtle">
                    <p className="text-[14px] text-on-background leading-[1.7]">{item}</p>
                  </div>
                ))}
              </div>
              <p className="text-[13px] text-muted mt-3">Therapies are advised only after practitioner assessment.</p>
            </div>
            <div>
              <h2 className="font-headline text-[24px] mb-3">What to expect</h2>
              <ol className="space-y-3">
                {t.expect.map((item, i) => (
                  <li key={item} className="flex gap-3 text-[15px] text-on-background leading-[1.7]">
                    <span className="h-7 w-7 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center text-[13px] font-bold shrink-0">{i + 1}</span>
                    <span className="pt-0.5">{item}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h2 className="font-headline text-[24px] mb-3">Before your visit</h2>
              <ul className="space-y-2">
                {t.prepare.map((item) => (
                  <li key={item} className="flex gap-3 text-[15px] text-muted leading-[1.7]">
                    <Clock size={18} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-[12px] bg-[#fffaf5] border border-[#f0dfcf] text-[14px] text-[#6a3d1f] leading-[1.7]">
              <strong>Important:</strong> Information on this page is general. Diagnosis and treatment are decided by a qualified practitioner after consultation. For emergencies, seek immediate medical care.
            </div>
          </div>

          <aside className="lg:sticky lg:top-[130px] h-fit space-y-4">
            <div className="card-surface p-5 bg-white">
              <h3 className="font-headline text-[20px] mb-2">Book a consultation</h3>
              <p className="text-[14px] text-muted leading-[1.7] mb-4">Choose a convenient slot for {t.name.toLowerCase()}.</p>
              <Link href={`/book?department=${encodeURIComponent(slug)}`} className="inline-flex w-full items-center justify-center gap-2 min-h-[48px] px-5 rounded-[8px] bg-primary text-on-primary font-semibold hover:bg-[#124f3a] mb-2">
                <CalendarDays size={18} aria-hidden="true" /> Book Appointment
              </Link>
              <a href={`tel:${SITE.phoneTel}`} className="inline-flex w-full items-center justify-center gap-2 min-h-[48px] px-5 rounded-[8px] border border-primary text-primary font-semibold hover:bg-primary-container/30">
                <Phone size={18} aria-hidden="true" /> Call {SITE.phone}
              </a>
              <p className="text-[12px] text-muted mt-3">No online payment required to request an appointment.</p>
            </div>
            <div className="card-surface p-5 bg-surface-subtle">
              <p className="text-[13px] font-semibold text-on-background mb-2">Other departments</p>
              <ul className="space-y-1">
                {TREATMENTS.filter((x) => x.slug !== slug).map((x) => (
                  <li key={x.slug}><Link href={`/treatments/${x.slug}`} className="min-h-[40px] inline-flex items-center text-[14px] text-primary hover:underline underline-offset-4">{x.name}</Link></li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

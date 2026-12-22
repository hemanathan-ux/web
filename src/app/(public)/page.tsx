import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Phone, MapPin, Clock, ShieldCheck, HeartPulse, Leaf, ArrowRight } from "lucide-react";
import { SITE } from "@/lib/utils";
import { TREATMENTS } from "@/lib/site-data";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-surface border-b border-border">
        <div className="container-page py-10 lg:py-16 grid gap-8 lg:grid-cols-2 items-center">
          <div>
            <p className="inline-flex items-center gap-2 text-[14px] font-semibold text-primary mb-4">
              <Leaf size={16} aria-hidden="true" /> Trusted traditional care near Edappal
            </p>
            <h1 className="font-headline text-on-background mb-4 max-w-[720px]">
              Authentic Ayurveda &amp; Unani Care in Kerala
            </h1>
            <p className="text-[17px] text-muted leading-[1.8] max-w-[640px] mb-6">
              Traditional Marma Chikitsa and Unani healing, delivered with care by experienced practitioners at Biyyam Ayurveda Marma Chikitsalayam &amp; Unani Hospital.
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              <Link href="/book" className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-[8px] bg-primary text-on-primary font-semibold hover:bg-[#124f3a]">
                <CalendarDays size={18} aria-hidden="true" /> Book Appointment
              </Link>
              <a href={`tel:${SITE.phoneTel}`} className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-[8px] border border-primary text-primary font-semibold hover:bg-primary-container/30">
                <Phone size={18} aria-hidden="true" /> Call Hospital
              </a>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-muted">
              <span className="inline-flex items-center gap-2"><MapPin size={16} className="text-primary" aria-hidden="true" />Edappal, Malappuram</span>
              <span className="inline-flex items-center gap-2"><Clock size={16} className="text-primary" aria-hidden="true" />8:00 AM – 7:00 PM, Daily</span>
            </div>
          </div>
          <div className="card-surface bg-surface-subtle p-3 sm:p-4 lg:p-5">
            <div className="relative aspect-video w-full overflow-hidden rounded-[12px] bg-[#e8efe9]">
              <Image
                src="/images/hero-1.png"
                alt="Biyyam Ayurveda Hospital"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Quick booking (desktop bar / mobile entry) */}
      <section className="bg-background">
        <div className="container-page -mt-0 py-6">
          <div className="card-surface p-4 md:p-5">
            <div className="flex flex-col lg:flex-row lg:items-end gap-4">
              <div className="flex-1">
                <h2 className="font-headline text-[20px] text-on-background mb-1">Quick Book</h2>
                <p className="text-[14px] text-muted">Choose visit details and continue to select a slot.</p>
              </div>
              <form action="/book" method="GET" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 flex-[2]">
                <label className="block">
                  <span className="block text-[13px] font-medium text-muted mb-1">Visit type</span>
                  <select name="visitType" className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white text-on-background">
                    <option value="in_clinic">In-clinic</option>
                    <option value="video">Video consult</option>
                  </select>
                </label>
                <label className="block">
                  <span className="block text-[13px] font-medium text-muted mb-1">Branch</span>
                  <select name="branch" className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white text-on-background">
                    <option value="edappal">Edappal</option>
                    <option value="alathiyur">Alathiyur (details to confirm)</option>
                  </select>
                </label>
                <label className="block">
                  <span className="block text-[13px] font-medium text-muted mb-1">Department</span>
                  <select name="department" className="w-full min-h-[48px] px-3 rounded-[8px] border border-border bg-white text-on-background">
                    {TREATMENTS.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
                  </select>
                </label>
                <div className="flex items-end">
                  <button type="submit" className="w-full inline-flex items-center justify-center min-h-[48px] px-5 rounded-[8px] bg-primary text-on-primary font-semibold hover:bg-[#124f3a]">
                    Find slots
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Specialties */}
      <section className="section-pad">
        <div className="container-page">
          <div className="flex items-end justify-between gap-4 mb-6 flex-wrap">
            <div>
              <h2 className="font-headline text-on-background mb-2">Our Specialties</h2>
              <p className="text-muted">Focused care rooted in tradition.</p>
            </div>
            <Link href="/treatments" className="inline-flex items-center gap-2 min-h-[48px] text-primary font-semibold hover:underline">
              View all <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {TREATMENTS.map((t) => (
              <Link key={t.slug} href={`/treatments/${t.slug}`} className="card-surface p-5 hover:border-primary/40 hover:shadow-sm transition-shadow">
                <div className="h-10 w-10 rounded-full bg-primary-container flex items-center justify-center text-primary mb-4">
                  <HeartPulse size={20} aria-hidden="true" />
                </div>
                <h3 className="font-headline text-[17px] mb-2 text-on-background">{t.name}</h3>
                <p className="text-[14px] text-muted leading-[1.7]">{t.short}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="section-pad bg-surface-subtle border-y border-border">
        <div className="container-page">
          <h2 className="font-headline text-on-background mb-2">Why Choose Biyyam</h2>
          <p className="text-muted mb-6">Trusted care for you and your family.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { title: "Traditional Expertise", text: "Ayurveda Marma Chikitsa and Unani care guided by qualified practitioners." },
              { title: "Patient-First Care", text: "Clear guidance, respectful care, and support for every age group." },
              { title: "Easy to Reach", text: "Book online, call, or message on WhatsApp. Two branches to serve you." },
            ].map((item) => (
              <div key={item.title} className="card-surface p-5 bg-white">
                <ShieldCheck size={24} className="text-primary mb-3" aria-hidden="true" />
                <h3 className="font-headline text-[18px] mb-2">{item.title}</h3>
                <p className="text-[14px] text-muted leading-[1.7]">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking steps */}
      <section className="section-pad">
        <div className="container-page">
          <h2 className="font-headline text-on-background mb-2">Book in 3 Simple Steps</h2>
          <p className="text-muted mb-6">A clear, mobile-friendly booking flow.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { n: "1", title: "Choose visit & slot", text: "Select visit type, branch, department, and an available time." },
              { n: "2", title: "Share details", text: "Enter patient details and review your booking." },
              { n: "3", title: "Get confirmation", text: "Receive a booking reference and arrival details." },
            ].map((s) => (
              <div key={s.n} className="card-surface p-5">
                <div className="h-9 w-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold mb-3">{s.n}</div>
                <h3 className="font-headline text-[18px] mb-2">{s.title}</h3>
                <p className="text-[14px] text-muted leading-[1.7]">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-12">
        <div className="container-page">
          <div className="rounded-[16px] bg-primary text-on-primary p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div>
              <h2 className="font-headline text-white mb-2">Ready to book your visit?</h2>
              <p className="text-[#d7ebe3] max-w-[560px]">Choose a convenient time. No online payment required to request an appointment.</p>
            </div>
            <Link href="/book" className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-[8px] bg-white text-primary font-semibold hover:bg-[#f2f8f5] shrink-0">
              Book Appointment
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

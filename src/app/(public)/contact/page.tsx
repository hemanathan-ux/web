import { Phone, Mail, MapPin, Clock, MessageCircle, Navigation } from "lucide-react";
import { BRANCHES, SITE } from "@/lib/utils";
import { ContactForm } from "@/components/public/contact-form";

export const metadata = { title: "Contact Us" };

export default function ContactPage() {
  const wa = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hello, I would like to enquire about Biyyam Ayurveda Hospital.")}`;
  return (
    <>
      <section className="bg-surface border-b border-border">
        <div className="container-page py-10 lg:py-14">
          <p className="text-[14px] font-semibold text-primary mb-2">Get in touch</p>
          <h1 className="font-headline text-on-background mb-3">Contact Us</h1>
          <p className="text-[17px] text-muted max-w-[720px] leading-[1.8]">Call, message, or visit us. We’re here to help you book an appointment or answer general questions.</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-page grid gap-6 lg:grid-cols-[1fr_420px]">
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <a href={`tel:${SITE.phoneTel}`} className="card-surface p-5 hover:border-primary/40 transition-colors">
                <Phone className="text-primary mb-3" aria-hidden="true" />
                <h2 className="font-headline text-[18px] mb-1">Call</h2>
                <p className="text-[15px] text-on-background font-medium">{SITE.phone}</p>
                <p className="text-[13px] text-muted mt-1">Tap to call</p>
              </a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="card-surface p-5 hover:border-primary/40 transition-colors">
                <MessageCircle className="text-[#1a7a43] mb-3" aria-hidden="true" />
                <h2 className="font-headline text-[18px] mb-1">WhatsApp</h2>
                <p className="text-[15px] text-on-background font-medium">Message us</p>
                <p className="text-[13px] text-muted mt-1">Opens WhatsApp</p>
              </a>
              <a href={`mailto:${SITE.email}`} className="card-surface p-5 hover:border-primary/40 transition-colors">
                <Mail className="text-primary mb-3" aria-hidden="true" />
                <h2 className="font-headline text-[18px] mb-1">Email</h2>
                <p className="text-[15px] text-on-background font-medium break-all">{SITE.email}</p>
              </a>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Biyyam Regulator Cum Bridge Edappal Malappuram")}`} target="_blank" rel="noopener noreferrer" className="card-surface p-5 hover:border-primary/40 transition-colors">
                <Navigation className="text-primary mb-3" aria-hidden="true" />
                <h2 className="font-headline text-[18px] mb-1">Directions</h2>
                <p className="text-[15px] text-on-background font-medium">Open in Google Maps</p>
                <p className="text-[13px] text-muted mt-1">Edappal branch</p>
              </a>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {BRANCHES.map((b) => (
                <div key={b.id} className="card-surface p-5">
                  <h2 className="font-headline text-[20px] mb-3">{b.name} Branch</h2>
                  <ul className="space-y-3 text-[14px]">
                    <li className="flex gap-3"><MapPin size={18} className="text-primary shrink-0 mt-0.5" aria-hidden="true" /><span className="text-muted leading-[1.7]">{b.address}</span></li>
                    <li className="flex gap-3"><Clock size={18} className="text-primary shrink-0 mt-0.5" aria-hidden="true" /><span className="text-muted"><span className="font-medium text-on-background">Hours:</span> {b.hours}</span></li>
                  </ul>
                </div>
              ))}
            </div>

            <div className="card-surface overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-[18px]">Location</h2>
                  <p className="text-[13px] text-muted">Near Biyyam Regulator Cum Bridge, Edappal</p>
                </div>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Biyyam Regulator Cum Bridge Edappal Malappuram")}`} target="_blank" rel="noopener noreferrer" className="text-[14px] font-semibold text-primary hover:underline min-h-[44px] inline-flex items-center">Open map</a>
              </div>
              <div className="bg-[#e8efe9] aspect-[16/9] md:aspect-[21/9] flex items-center justify-center text-muted text-[14px] p-6 text-center">
                <div>
                  <MapPin className="mx-auto mb-2 text-primary" aria-hidden="true" />
                  <p className="font-medium text-on-background">Map embed placeholder (demo)</p>
                  <p className="text-[13px] mt-1">Use “Open map” for directions. A live embed can be added with a confirmed Maps key/config.</p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="font-headline text-[22px] mb-4">Common questions</h2>
              <div className="space-y-3">
                {[
                  { q: "Do I need an appointment?", a: "Booking is recommended to get a convenient slot. You can also call us." },
                  { q: "What are the clinic hours?", a: "Edappal: 8:00 AM – 7:00 PM, daily (as provided). Alathiyur timings to be confirmed." },
                  { q: "Do you offer video consultations?", a: "Video consult can be requested during booking. The hospital will confirm the process/link." },
                ].map((f) => (
                  <details key={f.q} className="card-surface p-4 group">
                    <summary className="cursor-pointer list-none font-semibold text-on-background flex items-center justify-between gap-4 min-h-[28px]">
                      <span>{f.q}</span><span className="text-primary text-[20px] leading-none group-open:rotate-45 transition-transform" aria-hidden="true">+</span>
                    </summary>
                    <p className="text-[14px] text-muted leading-[1.8] mt-3 pr-6">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>

          <div>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}

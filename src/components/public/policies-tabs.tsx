import Link from "next/link";
import { SITE } from "@/lib/utils";

export const POLICY_TABS = [
  { slug: "privacy", label: "Privacy Policy" },
  { slug: "terms", label: "Terms of Use" },
  { slug: "shipping", label: "Shipping Policy" },
  { slug: "refunds", label: "Refund & Cancellation Policy" },
] as const;

export type PolicySlug = (typeof POLICY_TABS)[number]["slug"];

const CONTENT: Record<PolicySlug, { title: string; intro: string; sections: { heading: string; body: string }[] }> = {
  privacy: {
    title: "Privacy Policy",
    intro: "This is a draft framework for legal review. Biyyam Ayurveda does not collect real patient data in demo mode.",
    sections: [
      { heading: "Information we collect", body: "Appointment requests, contact enquiries, and order details (name, age, gender, mobile number, delivery address, and any sample files you choose to upload)." },
      { heading: "How we use it", body: "To respond to enquiries, manage appointments and orders, and arrange delivery or pickup. Medical information is used only for the care and prescription review you request." },
      { heading: "Sharing", body: "We do not sell your data. Delivery and payment partners receive only the information needed to complete a transaction (once live integrations are enabled)." },
      { heading: "Your rights", body: "Under India's data protection law, you may request access, correction, or deletion of your information. Contact us at " + SITE.email + " or call " + SITE.phone + "." },
      { heading: "Demo notice", body: "DEMO_MODE is on: all patients, appointments, and uploads shown are fictional or sample-only. Do not enter real personal or health information." },
    ],
  },
  terms: {
    title: "Terms of Use",
    intro: "Draft framework for legal review before public launch.",
    sections: [
      { heading: "General information", body: "Content on this website is general information about our hospital, departments, and products. It is not medical advice, diagnosis, or a substitute for consultation with a qualified practitioner." },
      { heading: "Appointments", body: "Booking a slot reserves a place subject to availability and hospital confirmation. Arrival details are provided with the confirmed booking. Consultation fees, if any, and refund rules are to be confirmed by the hospital." },
      { heading: "Product information", body: "Product details, prices, and availability shown in demo mode are placeholders. Use Ayurvedic and Unani products only as directed by a qualified practitioner." },
      { heading: "Emergency care", body: "For emergencies, contact local emergency services or a hospital immediately. Do not rely on online information or appointment booking for urgent care." },
    ],
  },
  shipping: {
    title: "Shipping Policy",
    intro: "Draft framework for legal review; shipping rates in demo mode are sample values.",
    sections: [
      { heading: "Delivery area", body: "We ship within India. International shipping is not included in Phase 1." },
      { heading: "Charges", body: "Flat or weight-based shipping is calculated at checkout based on PIN code and order weight. Hospital Pickup orders have no shipping charge." },
      { heading: "Prescription items", body: "Products marked prescription-required are never dispatched unless a valid prescription is approved by the hospital review team." },
      { heading: "Tracking", body: "A courier tracking number is shown on order tracking for delivered/dispatch orders. Pickup orders have no courier number and move from Packed to Delivered (collected)." },
    ],
  },
  refunds: {
    title: "Refund & Cancellation Policy",
    intro: "Draft framework for legal review; final terms to be confirmed by the hospital.",
    sections: [
      { heading: "Order cancellation", body: "If you cancel an order after payment, a refund is processed to the original payment method in demo mode (mock payment). Timelines for real payments are to be confirmed." },
      { heading: "Prescription rejection", body: "If your prescription is rejected, you may re-upload or cancel for a refund. Prescription items are not dispatched without approval." },
      { heading: "Appointment cancellation", body: "Reschedule or cancel by secure link is planned as P1. Until enabled, please call the hospital to change a booking." },
      { heading: "Failed payments", body: "A failed payment keeps your cart intact so you can retry. If payment is taken but no order is created, staff reconcile and alert the team." },
    ],
  },
};

export function PoliciesView({ active }: { active: PolicySlug }) {
  const doc = CONTENT[active];
  return (
    <>
      <section className="bg-surface border-b border-border">
        <div className="container-page py-10 lg:py-14">
          <p className="text-[14px] font-semibold text-primary mb-2">Policies</p>
          <h1 className="font-headline text-on-background mb-3">{doc.title}</h1>
          <p className="text-[16px] text-muted max-w-[760px] leading-[1.8]">{doc.intro}</p>
        </div>
      </section>
      <div className="sticky top-[113px] z-20 bg-background/95 backdrop-blur border-b border-border">
        <div className="container-page py-3 overflow-x-auto">
          <div className="flex gap-2 min-w-max" role="tablist" aria-label="Policies">
            {POLICY_TABS.map((tab) => {
              const isActive = tab.slug === active;
              return (
                <Link key={tab.slug} href={`/${tab.slug}`} role="tab" aria-selected={isActive} className={`min-h-[44px] px-4 inline-flex items-center rounded-full border text-[14px] font-semibold whitespace-nowrap ${isActive ? "bg-primary text-on-primary border-primary" : "bg-surface text-on-background border-border hover:border-primary/40"}`}>
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
      <section className="section-pad">
        <div className="container-page max-w-[860px] space-y-6">
          {doc.sections.map((s) => (
            <div key={s.heading} className="card-surface p-5 bg-white">
              <h2 className="font-headline text-[20px] mb-2">{s.heading}</h2>
              <p className="text-[15px] text-muted leading-[1.8]">{s.body}</p>
            </div>
          ))}
          <div className="p-4 rounded-[10px] bg-[#fffaf5] border border-[#f0dfcf] text-[14px] text-[#6a3d1f]">
            <strong>Review required:</strong> These drafts must be reviewed by a legal adviser before launch (advertising claims, medicine sales rules, and data protection compliance).
          </div>
        </div>
      </section>
    </>
  );
}

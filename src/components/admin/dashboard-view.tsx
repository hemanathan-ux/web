"use client";

import Link from "next/link";
import { CalendarDays, ClipboardList, Package, ShoppingBag, ArrowRight } from "lucide-react";
import { AdminHeader, AdminNotice, StateBox, StatePreviewBar, StatusChip, useAdminList } from "@/components/admin/admin-ui";
import { useAdminRole } from "@/components/layout/admin-shell";
import { formatPaise } from "@/lib/store-data";
import type { DemoBooking } from "@/lib/demo-store";
import type { DemoOrder } from "@/lib/demo-orders";
import type { StoreProduct } from "@/lib/store-data";

type Overview = {
  metrics: { appointments: number; edappal: number; alathiyur: number; pendingRx: number; newOrders: number; lowStock: number; newInquiries: number };
  nextPatients: DemoBooking[];
  pharmacyAlerts: DemoOrder[];
  lowStockItems: StoreProduct[];
};

const fmtTime = (s: string) => new Date(s).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export function DashboardView() {
  const role = useAdminRole();
  const { items, loading, error, preview, setPreview, refresh } = useAdminList<Overview>("/api/admin/overview");
  const data = items[0];

  const showAppointments = role === "admin" || role === "reception" || role === "doctor";
  const showStore = role === "admin" || role === "store";
  const showInquiries = role === "admin" || role === "reception";

  return (
    <div>
      <AdminHeader
        title={role === "store" ? "Store Overview" : role === "doctor" ? "My Schedule" : role === "reception" ? "Today's Work" : "Hospital Overview"}
        subtitle="Demo mode — sample appointments, orders and stock only. Role controls the dashboard figures shown (not security)."
        actions={<StatePreviewBar value={preview} onChange={setPreview} />}
      />
      {loading ? <StateBox state="loading" label="today's hospital metrics" /> :
       error ? <StateBox state="error" label="today's metrics" onRetry={refresh} /> : !data ? <StateBox state="empty" label="summary items" /> : (
        <>
          <AdminNotice text="No real patient data. Values update when you book, order or edit stock in demo mode." />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            {showAppointments && (
              <Link href="/admin/bookings" className="card-surface bg-white p-4 hover:border-primary/40">
                <CalendarDays size={20} className="text-primary mb-2" aria-hidden="true" />
                <p className="text-[13px] text-muted">Today&apos;s Appointments</p>
                <p className="font-headline text-[28px] leading-tight">{data.metrics.appointments}</p>
                <p className="text-[12px] text-muted">{data.metrics.edappal} Edappal • {data.metrics.alathiyur} Alathiyur</p>
              </Link>
            )}
            {showStore && (
              <Link href="/admin/orders" className="card-surface bg-white p-4 hover:border-primary/40">
                <ClipboardList size={20} className="text-accent mb-2" aria-hidden="true" />
                <p className="text-[13px] text-muted">Prescriptions to Review</p>
                <p className="font-headline text-[28px] leading-tight">{data.metrics.pendingRx}</p>
                <p className="text-[12px] text-muted">Action required before dispatch</p>
              </Link>
            )}
            {showStore && (
              <Link href="/admin/orders" className="card-surface bg-white p-4 hover:border-primary/40">
                <ShoppingBag size={20} className="text-info mb-2" aria-hidden="true" />
                <p className="text-[13px] text-muted">New Orders</p>
                <p className="font-headline text-[28px] leading-tight">{data.metrics.newOrders}</p>
                <p className="text-[12px] text-muted">Ready for packing</p>
              </Link>
            )}
            {showStore && (
              <Link href="/admin/products" className="card-surface bg-white p-4 hover:border-primary/40">
                <Package size={20} className="text-error mb-2" aria-hidden="true" />
                <p className="text-[13px] text-muted">Low Stock Alerts</p>
                <p className="font-headline text-[28px] leading-tight">{data.metrics.lowStock}</p>
                <p className="text-[12px] text-muted">Below 10 units</p>
              </Link>
            )}
            {showInquiries && (
              <Link href="/admin/inquiries" className="card-surface bg-white p-4 hover:border-primary/40">
                <ShoppingBag size={20} className="text-primary mb-2" aria-hidden="true" />
                <p className="text-[13px] text-muted">New Inquiries</p>
                <p className="font-headline text-[28px] leading-tight">{data.metrics.newInquiries}</p>
                <p className="text-[12px] text-muted">Callback queue</p>
              </Link>
            )}
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            {showAppointments && (
              <section className="card-surface bg-white p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="font-headline text-[18px]">Next Patients</h2>
                  <Link href="/admin/bookings" className="text-[13px] text-primary font-semibold inline-flex items-center gap-1">View all <ArrowRight size={14} /></Link>
                </div>
                {data.nextPatients.length === 0 ? <p className="text-[14px] text-muted py-4">No appointments today.</p> : (
                  <div className="grid gap-2">
                    {data.nextPatients.map((b) => (
                      <Link key={b.id} href={`/admin/bookings/${b.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-border p-3 hover:border-primary/40">
                        <div>
                          <p className="font-semibold text-[14px]">{b.patientName} <span className="text-muted font-normal">• {b.refNo}</span></p>
                          <p className="text-[12px] text-muted">{fmtTime(b.startsAt)} • {b.doctorName} • {b.branchName}</p>
                        </div>
                        <StatusChip status={b.status} />
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            )}

            {showStore && (
              <section className="card-surface bg-white p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="font-headline text-[18px]">Pharmacy Alerts</h2>
                  <Link href="/admin/orders" className="text-[13px] text-primary font-semibold inline-flex items-center gap-1">Review orders <ArrowRight size={14} /></Link>
                </div>
                {data.pharmacyAlerts.length === 0 && data.lowStockItems.length === 0 ? (
                  <p className="text-[14px] text-muted py-4">No pending prescriptions or low stock alerts.</p>
                ) : (
                  <div className="grid gap-2">
                    {data.pharmacyAlerts.map((o) => (
                      <Link key={o.id} href="/admin/orders" className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-border p-3 hover:border-primary/40">
                        <div>
                          <p className="font-semibold text-[14px]">{o.refNo} • {o.customerName}</p>
                          <p className="text-[12px] text-muted">{o.prescription?.fileName} • {formatPaise(o.total)}</p>
                        </div>
                        <StatusChip status="pending review" />
                      </Link>
                    ))}
                    {data.lowStockItems.map((p) => (
                      <Link key={p.slug} href="/admin/products" className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-border p-3 hover:border-primary/40">
                        <div>
                          <p className="font-semibold text-[14px]">{p.name}</p>
                          <p className="text-[12px] text-muted">{p.packSize} • {p.stock} units left</p>
                        </div>
                        <StatusChip status={p.stock === 0 ? "out of stock" : "low stock"} />
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        </>
      )}
    </div>
  );
}

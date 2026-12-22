// In-memory DEMO fallback for store orders (no real customer data).

export type DemoOrder = {
  id: string;
  refNo: string;
  createdAt: string;
  fulfilment: "delivery" | "pickup";
  pickupBranch?: string | null;
  status: "placed" | "rx_review" | "packed" | "shipped" | "delivered" | "rejected" | "cancelled";
  address?: string | null;
  pinCode?: string | null;
  subtotal: number; // paise
  gst: number;
  shipping: number;
  total: number;
  trackingNo: string | null;
  customerName: string;
  customerMobile: string;
  items: { slug: string; name: string; quantity: number; price: number; prescriptionRequired: boolean }[];
  prescription?: { fileName: string; status: "pending" | "approved" | "rejected"; reason?: string } | null;
  paymentMethod: string;
  paymentStatus: "paid" | "failed" | "refunded";
};

const g = globalThis as unknown as { __biyyamDemoOrders?: DemoOrder[] };
export function demoOrders(): DemoOrder[] {
  if (!g.__biyyamDemoOrders) g.__biyyamDemoOrders = [];
  return g.__biyyamDemoOrders;
}
export function demoOrderRef() {
  let n = Math.floor(1000 + Math.random() * 9000);
  const existing = new Set(demoOrders().map((o) => o.refNo));
  while (existing.has(`BAMO-${n}`)) n = Math.floor(1000 + Math.random() * 9000);
  return `BAMO-${n}`;
}

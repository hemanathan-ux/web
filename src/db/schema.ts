import {
  pgTable, text, timestamp, uuid, integer, boolean, pgEnum, date, jsonb, index, uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const roleEnum = pgEnum("role", ["admin", "reception", "doctor", "store", "patient"]);
export const bookingStatusEnum = pgEnum("booking_status", ["pending", "confirmed", "completed", "cancelled"]);
export const orderStatusEnum = pgEnum("order_status", ["placed", "rx_review", "packed", "shipped", "delivered", "rejected", "cancelled"]);
export const visitTypeEnum = pgEnum("visit_type", ["in_clinic", "video"]);
export const fulfilmentEnum = pgEnum("fulfilment", ["delivery", "pickup"]);
export const prescriptionStatusEnum = pgEnum("prescription_status", ["pending", "approved", "rejected"]);
export const paymentStatusEnum = pgEnum("payment_status", ["pending", "paid", "failed", "refunded"]);
export const inquiryStatusEnum = pgEnum("inquiry_status", ["new", "resolved"]);

const id = uuid("id").defaultRandom().primaryKey();
const createdAt = timestamp("created_at", { withTimezone: true }).defaultNow().notNull();

export const users = pgTable("users", {
  id,
  createdAt,
  mobile: text("mobile").notNull().unique(),
  role: roleEnum("role").notNull().default("patient"),
  active: boolean("active").notNull().default(true),
});

export const patients = pgTable("patients", {
  id,
  createdAt,
  userId: uuid("user_id").references(() => users.id),
  name: text("name").notNull(),
  age: integer("age"),
  gender: text("gender"),
  consentAt: timestamp("consent_at", { withTimezone: true }),
});

export const branches = pgTable("branches", {
  id,
  createdAt,
  name: text("name").notNull(),
  address: text("address").notNull(),
  phone: text("phone"),
  hours: text("hours").notNull(),
});

export const departments = pgTable("departments", {
  id,
  createdAt,
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
});

export const doctors = pgTable("doctors", {
  id,
  createdAt,
  userId: uuid("user_id").references(() => users.id),
  departmentId: uuid("department_id").references(() => departments.id),
  name: text("name").notNull(),
  qualification: text("qualification").notNull(),
  specialization: text("specialization").notNull(),
  regNo: text("reg_no").notNull(),
  experienceYears: integer("experience_years"), // optional; null until confirmed
  photoKey: text("photo_key"),
  active: boolean("active").notNull().default(true),
});

export const treatments = pgTable("treatments", {
  id,
  createdAt,
  departmentId: uuid("department_id").references(() => departments.id),
  slug: text("slug").notNull().unique(),
  translations: jsonb("translations").$type<{ en: { name: string; summary: string; overview: string; who: string[]; therapies: string[]; expect: string[]; prepare: string[] }; ml?: Record<string, unknown>; ta?: Record<string, unknown> }>().notNull(),
});

export const slots = pgTable("slots", {
  id,
  createdAt,
  doctorId: uuid("doctor_id").notNull().references(() => doctors.id),
  branchId: uuid("branch_id").references(() => branches.id), // empty for video
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  capacity: integer("capacity").notNull().default(1),
}, (t) => [index("slots_starts_at_idx").on(t.startsAt), index("slots_doctor_idx").on(t.doctorId)]);

export const leaves = pgTable("leaves", {
  id,
  createdAt,
  doctorId: uuid("doctor_id").references(() => doctors.id), // empty for holiday
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  reason: text("reason"),
});

export const appointments = pgTable("appointments", {
  id,
  createdAt,
  refNo: text("ref_no").notNull().unique(),
  patientId: uuid("patient_id").notNull().references(() => patients.id),
  slotId: uuid("slot_id").notNull().references(() => slots.id),
  departmentId: uuid("department_id").references(() => departments.id),
  visitType: visitTypeEnum("visit_type").notNull(),
  status: bookingStatusEnum("status").notNull().default("pending"),
  symptoms: text("symptoms"),
  branchId: uuid("branch_id").references(() => branches.id),
  doctorId: uuid("doctor_id").references(() => doctors.id),
}, (t) => [index("appointments_slot_idx").on(t.slotId), index("appointments_patient_idx").on(t.patientId)]);

export const reports = pgTable("reports", {
  id,
  createdAt,
  appointmentId: uuid("appointment_id").notNull().references(() => appointments.id),
  fileKey: text("file_key").notNull(),
  fileName: text("file_name"),
});

export const products = pgTable("products", {
  id,
  createdAt,
  slug: text("slug").notNull().unique(),
  category: text("category").notNull(),
  translations: jsonb("translations").$type<{ en: { name: string; description: string; ingredients?: string; dosage?: string; safety?: string }; ml?: Record<string, unknown>; ta?: Record<string, unknown> }>().notNull(),
  packSize: text("pack_size").notNull(),
  weightG: integer("weight_g").notNull().default(0),
  price: integer("price").notNull(), // paise
  gstRate: integer("gst_rate").notNull().default(0), // basis points e.g. 1200 = 12%
  stock: integer("stock").notNull().default(0),
  prescriptionRequired: boolean("prescription_required").notNull().default(false),
  active: boolean("active").notNull().default(true),
});

export const productImages = pgTable("product_images", {
  id,
  createdAt,
  productId: uuid("product_id").notNull().references(() => products.id),
  imageKey: text("image_key").notNull(),
  position: integer("position").notNull().default(0),
});

export const orders = pgTable("orders", {
  id,
  createdAt,
  refNo: text("ref_no").notNull().unique(),
  patientId: uuid("patient_id").references(() => patients.id),
  fulfilment: fulfilmentEnum("fulfilment").notNull(),
  pickupBranchId: uuid("pickup_branch_id").references(() => branches.id),
  status: orderStatusEnum("status").notNull().default("placed"),
  address: text("address"),
  pinCode: text("pin_code"),
  subtotal: integer("subtotal").notNull().default(0),
  gst: integer("gst").notNull().default(0),
  shipping: integer("shipping").notNull().default(0),
  total: integer("total").notNull().default(0),
  trackingNo: text("tracking_no"),
  customerName: text("customer_name"),
  customerMobile: text("customer_mobile"),
});

export const orderItems = pgTable("order_items", {
  id,
  createdAt,
  orderId: uuid("order_id").notNull().references(() => orders.id),
  productId: uuid("product_id").notNull().references(() => products.id),
  quantity: integer("quantity").notNull(),
  price: integer("price").notNull(), // paise at time of order
});

export const prescriptions = pgTable("prescriptions", {
  id,
  createdAt,
  orderId: uuid("order_id").notNull().references(() => orders.id),
  fileKey: text("file_key").notNull(),
  fileName: text("file_name"),
  status: prescriptionStatusEnum("status").notNull().default("pending"),
  reason: text("reason"),
  reviewedBy: uuid("reviewed_by").references(() => users.id),
});

export const payments = pgTable("payments", {
  id,
  createdAt,
  orderId: uuid("order_id").references(() => orders.id),
  method: text("method").notNull(),
  gatewayRef: text("gateway_ref"),
  status: paymentStatusEnum("status").notNull().default("pending"),
  amount: integer("amount").notNull().default(0),
});

export const shippingRules = pgTable("shipping_rules", {
  id,
  createdAt,
  pinPrefix: text("pin_prefix").notNull(),
  rate: integer("rate").notNull(), // paise
  weightLimitG: integer("weight_limit_g").notNull().default(1000),
  codAllowed: boolean("cod_allowed").notNull().default(false),
});

export const inquiries = pgTable("inquiries", {
  id,
  createdAt,
  name: text("name").notNull(),
  mobile: text("mobile").notNull(),
  message: text("message").notNull(),
  status: inquiryStatusEnum("status").notNull().default("new"),
  branch: text("branch"),
});

export const galleryImages = pgTable("gallery_images", {
  id,
  createdAt,
  category: text("category").notNull(),
  imageKey: text("image_key").notNull(),
  caption: text("caption"),
  position: integer("position").notNull().default(0),
});

export const content = pgTable("content", {
  id,
  createdAt,
  key: text("key").notNull().unique(),
  translations: jsonb("translations").$type<Record<string, unknown>>().notNull(),
});

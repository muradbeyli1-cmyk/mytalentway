import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  numeric,
  varchar,
} from "drizzle-orm/pg-core";

export const schools = pgTable("schools", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull(),
  fatherName: text("father_name").default(""),
  phone: text("phone").default(""),
  birthDate: text("birth_date").default(""),
  grade: integer("grade"),
  schoolId: integer("school_id"),
  schoolName: text("school_name").default(""),
  extra: jsonb("extra").$type<Record<string, string>>().default({}),
  status: varchar("status", { length: 20 }).notNull().default("active"),
  consentAt: timestamp("consent_at"),
  deletedAt: timestamp("deleted_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const tests = pgTable("tests", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 50 }).notNull().unique(),
  name: text("name").notNull(),
  gradeGroup: varchar("grade_group", { length: 10 }).notNull(), // "8-9" | "10-11"
  description: text("description").default(""),
  price: numeric("price", { precision: 10, scale: 2 }).notNull().default("0"),
  promoPrice: numeric("promo_price", { precision: 10, scale: 2 }),
  status: varchar("status", { length: 20 }).notNull().default("active"), // active | stopped | disabled
  sortOrder: integer("sort_order").notNull().default(0),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  ref: varchar("ref", { length: 60 }).notNull().unique(),
  userId: integer("user_id").notNull(),
  testId: integer("test_id").notNull(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull().default("0"),
  standardPrice: numeric("standard_price", { precision: 10, scale: 2 }).notNull().default("0"),
  promoPrice: numeric("promo_price", { precision: 10, scale: 2 }),
  method: varchar("method", { length: 30 }).notNull().default("card"),
  gateway: varchar("gateway", { length: 30 }).notNull().default("payriff"),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending | paid | failed | refunded
  isFree: boolean("is_free").notNull().default(false),
  freeReason: text("free_reason").default(""),
  refunded: boolean("refunded").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const attempts = pgTable("attempts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  testId: integer("test_id").notNull(),
  paymentId: integer("payment_id").notNull().unique(),
  status: varchar("status", { length: 20 }).notNull().default("new"), // new | in_progress | completed
  raw: jsonb("raw").$type<Record<string, unknown>>().default({}),
  report: jsonb("report").$type<Record<string, unknown> | null>(),
  topField: text("top_field"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  direction: varchar("direction", { length: 10 }).notNull(), // inbox | outbox
  name: text("name").default(""),
  email: text("email").default(""),
  phone: text("phone").default(""),
  topic: text("topic").default(""),
  body: text("body").default(""),
  isRead: boolean("is_read").notNull().default(false),
  parentId: integer("parent_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const visits = pgTable("visits", {
  id: serial("id").primaryKey(),
  visitorId: varchar("visitor_id", { length: 64 }).notNull(),
  path: text("path").notNull(),
  isNew: boolean("is_new").notNull().default(false),
  day: varchar("day", { length: 10 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const logs = pgTable("logs", {
  id: serial("id").primaryKey(),
  category: varchar("category", { length: 30 }).notNull(),
  level: varchar("level", { length: 10 }).notNull().default("info"),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const roles = pgTable("roles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  permissions: jsonb("permissions").$type<Record<string, "view" | "edit">>().notNull().default({}),
  isSuper: boolean("is_super").notNull().default(false),
});

export const staff = pgTable("staff", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  login: varchar("login", { length: 100 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  roleId: integer("role_id").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("active"),
  schoolIds: jsonb("school_ids").$type<number[]>().notNull().default([]),
  isSuper: boolean("is_super").notNull().default(false),
});

export const settings = pgTable("settings", {
  key: varchar("key", { length: 100 }).primaryKey(),
  value: text("value").notNull().default(""),
});

export const faqs = pgTable("faqs", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  category: text("category").default("Ümumi"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const banners = pgTable("banners", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  text: text("text").default(""),
  link: text("link").default(""),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const regFields = pgTable("reg_fields", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 60 }).notNull().unique(),
  label: text("label").notNull(),
  type: varchar("type", { length: 20 }).notNull().default("text"),
  visible: boolean("visible").notNull().default(true),
  required: boolean("required").notNull().default(false),
  locked: boolean("locked").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const pages = pgTable("pages", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  title: text("title").notNull(),
  icon: text("icon").default(""),
  hero: text("hero").default(""),
  subtitle: text("subtitle").default(""),
  content: text("content").default(""),
  active: boolean("active").notNull().default(true),
});

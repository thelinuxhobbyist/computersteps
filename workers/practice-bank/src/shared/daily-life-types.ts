/** Shared types for Daily Life sessions, tasks, and activity events. */

export type DailyLifeCategory =
  | "shopping"
  | "banking"
  | "bills"
  | "bookings"
  | "email"
  | "travel"
  | "deliveries"
  | "admin"
  | "safety";

export const DAILY_LIFE_CATEGORY_LABELS: Record<DailyLifeCategory, string> = {
  shopping: "Shopping",
  banking: "Banking & Payments",
  bills: "Bills & Utilities",
  bookings: "Bookings & Health",
  email: "Email & Messages",
  travel: "Travel",
  deliveries: "Deliveries",
  admin: "Documents & Admin",
  safety: "Online Safety",
};

export type DailyLifeTaskStatus = "pending" | "waiting" | "needs_attention" | "completed";

export type DailyLifeTaskView = {
  id: number;
  taskId: string;
  position: number;
  category: DailyLifeCategory;
  categoryLabel: string;
  title: string;
  description: string;
  siteId: string;
  siteName: string;
  href: string;
  dependsOnTaskId: string | null;
  dependsOnTitle: string | null;
  status: DailyLifeTaskStatus;
  statusNote: string | null;
  completedAt: string | null;
  /** Step-by-step help for this task. The level is fixed for the whole session. */
  guidance: DailyLifeGuidanceView;
};

export type DailyLifeGuidanceView = {
  level: 1 | 2 | 3;
  label: string;
  steps: string[];
};

export type DailyLifeSessionView = {
  id: string;
  situationId: string;
  headline: string;
  intro: string;
  status: "active" | "completed";
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  username: string;
  fullName: string;
  firstName: string;
  taskCount: number;
  completedCount: number;
  tasks: DailyLifeTaskView[];
};

export type ClientActivityEventInput =
  | { eventType: "bank.transaction_inspected"; transactionId: number; description: string; amountPence?: number; reference?: string | null }
  | { eventType: "bank.statement_downloaded"; statementKey: string; title: string; fileName: string }
  | { eventType: "energy.bill_inspected"; reference: string; amountPence: number; status: string }
  | { eventType: "deliveries.parcel_tracked"; code: string; parcelStatus: string }
  | { eventType: "council.parking_reviewed"; permitNumber: string }
  | { eventType: "council.bins_checked"; nextDate: string; binType: string }
  | { eventType: "jobs.safety_reviewed" };

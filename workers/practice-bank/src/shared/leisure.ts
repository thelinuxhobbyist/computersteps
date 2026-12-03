/** Westford Leisure — pretend community leisure centre shared by Worker and website. */

export const LEISURE = {
  name: "Westford Leisure",
  phone: "0306 999 0810",
  email: "bookings@westfordleisure.practice",
  address: "Westford Leisure Centre, Park Road, Westford, WE1 4LP",
} as const;

export type LeisureCategory = "swimming" | "fitness" | "courts";

export type LeisureActivity = {
  id: string;
  name: string;
  category: LeisureCategory;
  durationMinutes: number;
  pricePence: number;
  location: string;
  level: string;
  summary: string;
  days: string[];
  slots: string[];
};

export const LEISURE_CATEGORIES: { id: "all" | LeisureCategory; label: string }[] = [
  { id: "all", label: "All activities" },
  { id: "swimming", label: "Swimming" },
  { id: "fitness", label: "Fitness & classes" },
  { id: "courts", label: "Courts & sports" },
];

export const LEISURE_ACTIVITIES: LeisureActivity[] = [
  {
    id: "swim-beginner",
    name: "Adult Beginner Swimming Lesson",
    category: "swimming",
    durationMinutes: 45,
    pricePence: 950,
    location: "Teaching Pool",
    level: "Beginner friendly",
    summary: "A small, supportive group lesson focusing on water confidence and basic strokes.",
    days: ["Tuesday", "Thursday", "Saturday"],
    slots: ["09:30", "11:00", "18:00"],
  },
  {
    id: "swim-improver",
    name: "Adult Improver Swimming Lesson",
    category: "swimming",
    durationMinutes: 45,
    pricePence: 950,
    location: "Main Pool (Lanes 1–2)",
    level: "Improver",
    summary: "Build stamina and refine breathing and technique with a qualified swim teacher.",
    days: ["Monday", "Wednesday", "Saturday"],
    slots: ["10:00", "17:30", "19:00"],
  },
  {
    id: "lane-swim",
    name: "Lane Swimming Session",
    category: "swimming",
    durationMinutes: 50,
    pricePence: 550,
    location: "Main Pool",
    level: "All abilities",
    summary: "Slow, medium and fast lanes available for swimming at your own pace.",
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    slots: ["07:30", "12:15", "18:30"],
  },
  {
    id: "aqua-aerobics",
    name: "Aqua Aerobics",
    category: "swimming",
    durationMinutes: 45,
    pricePence: 700,
    location: "Main Pool (Shallow End)",
    level: "Low impact",
    summary: "Gentle water-based exercise set to music, easy on joints.",
    days: ["Tuesday", "Thursday", "Friday"],
    slots: ["10:30", "14:00"],
  },
  {
    id: "gym-induction",
    name: "Gym Induction",
    category: "fitness",
    durationMinutes: 45,
    pricePence: 500,
    location: "Fitness Suite",
    level: "Beginners welcome",
    summary: "A one-to-one tour of the gym equipment with an instructor who sets up a simple plan.",
    days: ["Monday", "Wednesday", "Friday", "Saturday"],
    slots: ["09:00", "13:00", "17:00"],
  },
  {
    id: "morning-yoga",
    name: "Morning Yoga Class",
    category: "fitness",
    durationMinutes: 60,
    pricePence: 800,
    location: "Studio 1",
    level: "All abilities",
    summary: "Calm stretching, posture and breathing exercises. Mats are provided.",
    days: ["Monday", "Wednesday", "Friday"],
    slots: ["09:15", "10:45"],
  },
  {
    id: "gentle-pilates",
    name: "Gentle Pilates",
    category: "fitness",
    durationMinutes: 50,
    pricePence: 800,
    location: "Studio 2",
    level: "All abilities",
    summary: "Controlled core strength and flexibility exercises at a steady pace.",
    days: ["Tuesday", "Thursday"],
    slots: ["10:00", "18:15"],
  },
  {
    id: "indoor-cycling",
    name: "Indoor Cycling Class",
    category: "fitness",
    durationMinutes: 45,
    pricePence: 750,
    location: "Cycle Studio",
    level: "Adjustable pace",
    summary: "Stationary bike workout where you control your own resistance level.",
    days: ["Monday", "Wednesday", "Thursday"],
    slots: ["12:30", "18:00"],
  },
  {
    id: "badminton-court",
    name: "Badminton Court Hire",
    category: "courts",
    durationMinutes: 60,
    pricePence: 1100,
    location: "Sports Hall — Court 2",
    level: "Casual play",
    summary: "One hour of court hire. Rackets and shuttlecocks can be borrowed at reception.",
    days: ["Tuesday", "Thursday", "Saturday", "Sunday"],
    slots: ["11:00", "15:00", "19:00"],
  },
  {
    id: "table-tennis",
    name: "Table Tennis Table",
    category: "courts",
    durationMinutes: 45,
    pricePence: 600,
    location: "Activity Room",
    level: "Casual play",
    summary: "Book a table for 45 minutes. Bats and balls are available at the front desk.",
    days: ["Monday", "Wednesday", "Friday", "Sunday"],
    slots: ["11:30", "14:30", "17:30"],
  },
  {
    id: "squash-court",
    name: "Squash Court Hire",
    category: "courts",
    durationMinutes: 45,
    pricePence: 1000,
    location: "Squash Court 1",
    level: "All abilities",
    summary: "45-minute booking for Squash Court 1. Non-marking shoes required.",
    days: ["Tuesday", "Thursday", "Saturday"],
    slots: ["12:00", "17:00", "18:30"],
  },
];

export function findLeisureActivity(id: string): LeisureActivity | undefined {
  return LEISURE_ACTIVITIES.find((activity) => activity.id === id);
}

export type LeisureBookingView = {
  reference: string;
  activityId: string;
  activityName: string;
  category: LeisureCategory;
  dayLabel: string;
  slotTime: string;
  pricePence: number;
  status: "confirmed" | "cancelled";
  paymentReference: string | null;
  createdAt: string;
  cancelledAt: string | null;
};
